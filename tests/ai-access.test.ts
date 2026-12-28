import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client"
import { asc, eq } from "drizzle-orm"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { db } from "@/db"
import { accessKey, boardColumn, card, comment, project, projectMember, user } from "@/db/schema"
import { listActivity } from "@/features/activity/queries"
import { handleRequest } from "@/features/ai-access/mcp/handle-request"
import { listAccessKeys } from "@/features/ai-access/queries"
import { createAccessKey, deleteAccessKey } from "@/features/ai-access/service"
import { createBoard } from "@/features/boards/service"
import { createCard } from "@/features/cards/service"
import { createProject } from "@/features/projects/service"

vi.mock("@/db", async () => {
  const { createTestDatabase } = await import("./database")
  return { db: await createTestDatabase() }
})
vi.mock("@/lib/env", () => ({
  env: { APP_URL: "http://kanban.test", UPLOADS_DIR: "unused", MAX_UPLOAD_MB: 1 },
}))

const ANNA = "anna"
const BEN = "ben"
const READ_TOOLS = ["find_cards", "get_card", "list_activity", "list_projects"]

const clients: Client[] = []

beforeEach(async () => {
  await db.delete(project)
  await db.delete(user)
  await db
    .insert(user)
    .values([ANNA, BEN].map((id) => ({ id, name: id, email: `${id}@example.com` })))
})

afterEach(async () => {
  await Promise.all(clients.splice(0).map((client) => client.close()))
})

async function setUp(owner: string, name: string) {
  const { id: projectId } = await createProject(owner, { name, key: name.toUpperCase() })
  const { id: boardId } = await createBoard(owner, { projectId, name: "Work" })
  const columns = await db.query.boardColumn.findMany({
    where: eq(boardColumn.boardId, boardId),
    orderBy: asc(boardColumn.position),
  })
  return { projectId, boardId, columnId: columns[0].id, done: columns.find((c) => c.isDone)! }
}

const newKey = (userId: string, canWrite = true) =>
  createAccessKey(userId, { name: "Claude", canWrite })

/** Connects a real MCP client, whose requests go straight to our handler. */
async function connect({ key, url }: { key: string; url: string }) {
  const client = new Client({ name: "test", version: "1" })
  await client.connect(
    new StreamableHTTPClientTransport(new URL(url), {
      requestInit: { headers: { Authorization: `Bearer ${key}` } },
      fetch: (input, init) => handleRequest(new Request(input, init)),
    }),
  )
  clients.push(client)
  return async (name: string, input: Record<string, unknown> = {}) => {
    const { content, isError } = await client.callTool({ name, arguments: input })
    const [{ text }] = content as { text: string }[]
    return isError ? { error: text } : JSON.parse(text)
  }
}

const toolNames = async () => {
  const { tools } = await clients.at(-1)!.listTools()
  return tools.map((tool) => tool.name).sort()
}

it("turns away requests without a working key", async () => {
  const { key, url } = await newKey(ANNA)
  const ask = (headers: Record<string, string>) =>
    handleRequest(new Request(url, { method: "POST", headers }))
  expect((await ask({})).status).toBe(401)
  expect((await ask({ Authorization: "Bearer kanso_wrong" })).status).toBe(401)
  expect((await ask({ Cookie: `better-auth.session_token=${key}` })).status).toBe(401)

  const [{ id }] = await listAccessKeys(ANNA)
  await deleteAccessKey(BEN, { keyId: id })
  await connect({ key, url })
  expect((await listAccessKeys(ANNA))[0].lastUsedAt).not.toBeNull()
  await deleteAccessKey(ANNA, { keyId: id })
  expect((await ask({ Authorization: `Bearer ${key}` })).status).toBe(401)
})

it("keeps only a hash of the key", async () => {
  const { key } = await newKey(ANNA)
  expect(JSON.stringify(await db.select().from(accessKey))).not.toContain(key)
  expect(JSON.stringify(await listAccessKeys(ANNA))).not.toContain("Hash")
})

it("offers changes only to keys that may make them, and never deleting", async () => {
  const { columnId } = await setUp(ANNA, "Home")
  const call = await connect(await newKey(ANNA, false))
  expect(await toolNames()).toEqual(READ_TOOLS)
  await call("create_card", { columnId, title: "No" }).catch(() => {})
  expect(await db.$count(card)).toBe(0)

  await connect(await newKey(ANNA))
  const all = await toolNames()
  expect(all).toEqual(expect.arrayContaining([...READ_TOOLS, "create_card", "move_card"]))
  expect(all.filter((name) => /delete|remove/.test(name))).toEqual([])
})

it("works on cards and records what it was done through", async () => {
  const { projectId, columnId, done } = await setUp(ANNA, "Home")
  const call = await connect(await newKey(ANNA))
  const outline = await call("list_projects")
  expect(outline.you).toEqual({ id: ANNA, name: ANNA })
  expect(outline.projects[0]).toMatchObject({ key: "HOME", members: [{ id: ANNA, name: ANNA }] })

  const label = await call("create_label", { projectId, name: "Bug", color: "red" })
  const created = await call("create_card", { columnId, title: "Fix it", labelIds: [label.id] })
  expect(created).toMatchObject({ code: "HOME-1", labels: ["Bug"], doneAt: null })
  expect(created.url).toContain(`card=${created.id}`)
  const cardId = created.id

  expect(
    await call("update_card", { cardId, priority: "high", dueDate: "2026-01-02" }),
  ).toMatchObject({ priority: "high", dueDate: "2026-01-02", title: "Fix it" })
  await call("add_comment", { cardId, body: "On it" })
  await call("add_subtask", { cardId, title: "Look" })
  const [subtask] = (await call("get_card", { cardId })).subtasks
  await call("set_subtask_done", { subtaskId: subtask.id, isDone: true })
  const moved = await call("move_card", { cardId, columnId: done.id, beforeCardId: null })
  expect(moved.doneAt).not.toBeNull()

  const read = await call("get_card", { cardId })
  expect(read.subtasks).toMatchObject([{ title: "Look", isDone: true }])
  expect(read.comments).toMatchObject([{ author: ANNA, via: "Claude", body: "On it" }])

  const { entries } = await listActivity(projectId, { cardId })
  expect(entries.length).toBeGreaterThan(5)
  expect(entries.every((entry) => entry.via === "Claude" && entry.actorId === ANNA)).toBe(true)
  expect((await call("list_activity", { projectId })).entries[0]).toMatchObject({
    who: ANNA,
    through: "Claude",
    type: "card.moved",
  })
  // What people do themselves stays unmarked.
  await createCard(ANNA, { columnId, title: "By hand" })
  expect((await listActivity(projectId)).entries[0].via).toBeNull()
})

it("finds cards", async () => {
  const { projectId, columnId, done } = await setUp(ANNA, "Home")
  await db.insert(projectMember).values({ projectId, userId: BEN, role: "member", position: "a0" })
  const add = (title: string, more = {}) => createCard(ANNA, { columnId, title, ...more })
  await add("Late", { dueDate: "2026-01-01", assigneeId: BEN })
  await add("Later", { dueDate: "2026-03-01", assigneeId: null, description: "**100%** sure" })
  await createCard(ANNA, { columnId: done.id, title: "Old", dueDate: "2025-01-01" })
  const call = await connect(await newKey(ANNA))
  const find = async (filter: object) =>
    (await call("find_cards", { ...filter })).cards.map((found: { title: string }) => found.title)

  expect(await find({})).toEqual(["Late", "Later", "Old"])
  expect(await find({ dueTo: "2026-02-01", isDone: false })).toEqual(["Late"])
  expect(await find({ text: "home-2" })).toEqual(["Later"])
  expect(await find({ text: "0% SURE" })).toEqual(["Later"])
  expect(await find({ assigneeId: BEN })).toEqual(["Late"])
  expect(await find({ assigneeId: null })).toEqual(["Later"])
  expect(await find({ skip: 2 })).toEqual(["Old"])
})

it("reaches nothing of projects its person isn't in", async () => {
  const theirs = await setUp(BEN, "Secret")
  const { columnId } = await setUp(ANNA, "Home")
  const { id: cardId } = await createCard(BEN, { columnId: theirs.columnId, title: "Plan" })
  const call = await connect(await newKey(ANNA))
  expect((await call("list_projects")).projects).toHaveLength(1)
  expect((await call("find_cards", { projectId: theirs.projectId })).cards).toEqual([])
  const notFound = { error: "Card not found." }
  expect(await call("get_card", { cardId })).toEqual(notFound)
  expect(await call("update_card", { cardId, title: "Mine" })).toEqual(notFound)
  expect(await call("move_card", { cardId, columnId, beforeCardId: null })).toEqual(notFound)
  expect(await call("add_comment", { cardId, body: "Hi" })).toEqual(notFound)
  expect(await call("list_activity", { projectId: theirs.projectId })).toEqual({
    error: "Project not found.",
  })
  expect(await db.$count(comment)).toBe(0)
})

it("explains wrong input, and hides unexpected errors", async () => {
  const { columnId } = await setUp(ANNA, "Home")
  const call = await connect(await newKey(ANNA))
  const { error } = await call("create_card", { columnId, title: "Hi", assignee: "Ben" })
  expect(error).toContain("assignee")

  const log = vi.spyOn(console, "error").mockImplementation(() => {})
  const broken = vi.spyOn(db, "transaction").mockRejectedValue(new Error("secret detail"))
  expect(await call("create_card", { columnId, title: "Hi" })).toEqual({
    error: "Something went wrong. Please try again.",
  })
  broken.mockRestore()
  log.mockRestore()
})
