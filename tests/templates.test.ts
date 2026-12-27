import { eq } from "drizzle-orm"
import { beforeEach, expect, it, vi } from "vitest"
import { db } from "@/db"
import { activity, boardTemplate, label, project, user } from "@/db/schema"
import { getBoard } from "@/features/boards/queries"
import { createBoardSchema } from "@/features/boards/schemas"
import { createBoard, deleteBoard, updateBoard } from "@/features/boards/service"
import { createCard } from "@/features/cards/service"
import { createColumn, deleteColumn } from "@/features/columns/service"
import { createLabel, createLabelOnCard } from "@/features/labels/service"
import { createProject } from "@/features/projects/service"
import { BUILT_IN_IDS, BUILT_IN_TEMPLATES } from "@/features/templates/built-in"
import { listTemplates } from "@/features/templates/queries"
import { deleteTemplate, saveTemplate, updateTemplate } from "@/features/templates/service"

vi.mock("@/db", async () => {
  const { createTestDatabase } = await import("./database")
  return { db: await createTestDatabase() }
})

vi.mock("@/lib/env", () => ({
  env: { UPLOADS_DIR: "unused-by-these-tests", MAX_UPLOAD_MB: 1 },
}))

const OWNER = "owner"
const OTHER = "other"

beforeEach(async () => {
  await db.delete(project)
  await db.delete(user)
  await db
    .insert(user)
    .values([OWNER, OTHER].map((id) => ({ id, name: id, email: `${id}@example.com` })))
})

/** A board with an extra column and one card that uses one of the project's two labels. */
async function setUp() {
  const { id: projectId } = await createProject(OWNER, { name: "Source", key: "SRC" })
  const { id: boardId } = await createBoard(OWNER, { projectId, name: "Features" })
  await updateBoard(OWNER, { boardId, showDescriptions: false })
  await createColumn(OWNER, { boardId, name: "Later" })
  const [todo] = (await getBoard(boardId))!.columns
  const { id: cardId } = await createCard(OWNER, { columnId: todo.id, title: "Secret plan" })
  await createLabelOnCard(OWNER, { cardId, name: "Idea", color: "pink" })
  await createLabel(OWNER, { projectId, name: "Unused", color: "blue" })
  return { projectId, boardId }
}

const save = (boardId: string, changes = {}) =>
  saveTemplate(OWNER, { boardId, name: "Mine", isShared: false, replace: false, ...changes })

const shape = async (boardId: string) =>
  (await getBoard(boardId))!.columns.map(({ name, color, isDone }) => ({ name, color, isDone }))

const labelsOf = async (projectId: string) =>
  (await db.query.label.findMany({ where: eq(label.projectId, projectId) }))
    .map(({ name, color }) => `${name} ${color}`)
    .toSorted()

it("sets up a board in another project the same way, even after the first is deleted", async () => {
  const { boardId } = await setUp()
  await save(boardId)
  const before = await shape(boardId)
  await deleteBoard(OWNER, { boardId })
  const [template] = await listTemplates(OWNER)

  const { id: projectId } = await createProject(OWNER, { name: "Target", key: "TGT" })
  const { id } = await createBoard(OWNER, { projectId, name: "New", templateId: template.id })
  expect(await shape(id)).toEqual(before)
  const created = (await getBoard(id))!
  expect(created).toMatchObject({ name: "New", showDescriptions: false })
  expect(created.columns.flatMap(({ cards }) => cards)).toEqual([])
  expect(await labelsOf(projectId)).toEqual(["Idea pink"])
  expect(JSON.stringify(template)).not.toContain("Secret plan")
})

it("keeps a label the project already has, and records only the new ones", async () => {
  const { id: projectId } = await createProject(OWNER, { name: "Target", key: "TGT" })
  await createLabel(OWNER, { projectId, name: "new FEATURE", color: "gray" })
  await db.delete(activity)
  await createBoard(OWNER, { projectId, name: "New", templateId: "features" })
  expect(await labelsOf(projectId)).toEqual(["Improvement blue", "new FEATURE gray"])
  const events = await db.query.activity.findMany({ orderBy: activity.id })
  expect(events.map(({ event }) => event)).toEqual([
    { type: "board.created" },
    { type: "label.created", name: "Improvement" },
  ])
})

it.each(BUILT_IN_IDS)("sets up the ready-made template %s", async (templateId) => {
  const { id: projectId } = await createProject(OWNER, { name: "Target", key: "TGT" })
  const { id } = await createBoard(OWNER, { projectId, name: "New", templateId })
  expect(await shape(id)).toEqual(BUILT_IN_TEMPLATES[templateId].setup.columns)
})

it("shows a template to others only while it is shared, and never lets them change it", async () => {
  const { boardId } = await setUp()
  await save(boardId)
  const [{ id: templateId }] = await listTemplates(OWNER)
  const { id: projectId } = await createProject(OTHER, { name: "Theirs", key: "TH" })
  const use = () => createBoard(OTHER, { projectId, name: "New", templateId })

  expect(await listTemplates(OTHER)).toEqual([])
  await expect(use()).rejects.toThrow("Template not found.")

  await updateTemplate(OWNER, { templateId, isShared: true })
  expect(await listTemplates(OTHER)).toMatchObject([{ isOwn: false, ownerName: OWNER }])
  await use()
  await expect(updateTemplate(OTHER, { templateId, name: "Taken" })).rejects.toThrow("not found")
  await expect(deleteTemplate(OTHER, { templateId })).rejects.toThrow("not found")

  await deleteTemplate(OWNER, { templateId })
  expect(await listTemplates(OWNER)).toEqual([])
})

it("replaces a template with the same name only when asked to", async () => {
  const { boardId } = await setUp()
  await save(boardId)
  await createColumn(OWNER, { boardId, name: "Extra" })
  await expect(save(boardId, { name: "MINE" })).rejects.toThrow("already have a template")
  await save(boardId, { name: "MINE", replace: true })
  const templates = await listTemplates(OWNER)
  expect(templates).toHaveLength(1)
  expect(templates[0].name).toBe("MINE")
  expect(templates[0].setup.columns.at(-1)?.name).toBe("Extra")

  await save(boardId, { name: "Second", replace: true })
  const second = (await listTemplates(OWNER)).find(({ name }) => name === "Second")!
  await expect(updateTemplate(OWNER, { templateId: second.id, name: "mine" })).rejects.toThrow(
    'You already have a template called "mine".',
  )
})

it("leaves someone else's template with the same name alone", async () => {
  const { boardId } = await setUp()
  await save(boardId, { isShared: true })
  const { id: projectId } = await createProject(OTHER, { name: "Theirs", key: "TH" })
  const { id } = await createBoard(OTHER, { projectId, name: "Board" })
  await saveTemplate(OTHER, { boardId: id, name: "Mine", isShared: false, replace: true })
  expect(await db.$count(boardTemplate)).toBe(2)
})

it("can't be made from a board the user can't see, or one without columns", async () => {
  const { boardId } = await setUp()
  await expect(
    saveTemplate(OTHER, { boardId, name: "Mine", isShared: false, replace: false }),
  ).rejects.toThrow("Board not found.")
  for (const { id: columnId } of (await getBoard(boardId))!.columns) {
    await deleteColumn(OWNER, { columnId })
  }
  await expect(save(boardId)).rejects.toThrow("Add a column")
})

it("accepts only known or saved templates", () => {
  const parse = (templateId?: string) =>
    createBoardSchema.safeParse({ projectId: crypto.randomUUID(), name: "New", templateId }).success
  expect([undefined, "bugs", crypto.randomUUID()].map(parse)).toEqual([true, true, true])
  expect(["toString", ""].map(parse)).toEqual([false, false])
})
