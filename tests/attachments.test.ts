import { mkdtempSync } from "node:fs"
import { readdir, readFile, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import { afterAll, beforeEach, expect, it, vi } from "vitest"
import { db } from "@/db"
import { project, user } from "@/db/schema"
import { createAttachment, deleteAttachment } from "@/features/attachments/service"
import { getBoard } from "@/features/boards/queries"
import { createBoard, deleteBoard } from "@/features/boards/service"
import { createCard, deleteCard } from "@/features/cards/service"
import { deleteColumn } from "@/features/columns/service"
import { requireAttachment } from "@/features/projects/access"
import { createProject, deleteProject } from "@/features/projects/service"

const { env } = vi.hoisted(() => ({
  env: { APP_URL: "http://kanban.test", UPLOADS_DIR: "", MAX_UPLOAD_MB: 1, S3: null },
}))
vi.mock("@/lib/env", () => ({ env }))
vi.mock("@/db", async () => {
  const { createTestDatabase } = await import("./database")
  return { db: await createTestDatabase() }
})

const OWNER = "owner"
const STRANGER = "stranger"
const MEGABYTE = 1024 * 1024

env.UPLOADS_DIR = mkdtempSync(path.join(tmpdir(), "attachments-test-"))
const storedFiles = () => readdir(env.UPLOADS_DIR)
const bodyOf = (content: BlobPart) => new Blob([content]).stream()

async function setUp() {
  const { id: projectId } = await createProject(OWNER, { name: "Home", key: "H" })
  const { id: boardId } = await createBoard(OWNER, { projectId, name: "Garden" })
  const columnId = (await getBoard(boardId))!.columns[0].id
  const { id: cardId } = await createCard(OWNER, { columnId, title: "Card" })
  const attachments = async () => (await getBoard(boardId))!.columns[0].cards[0].attachments
  return { projectId, boardId, columnId, cardId, attachments }
}

beforeEach(async () => {
  await db.delete(project)
  await db.delete(user)
  await db
    .insert(user)
    .values([OWNER, STRANGER].map((id) => ({ id, name: id, email: `${id}@example.com` })))
  await Promise.all((await storedFiles()).map((file) => rm(path.join(env.UPLOADS_DIR, file))))
})
afterAll(() => rm(env.UPLOADS_DIR, { recursive: true }))

it("keeps a file and lists it on its card", async () => {
  const { cardId, attachments } = await setUp()
  await createAttachment(OWNER, { cardId, name: "a.txt" }, bodyOf("hello"))

  const [found] = await attachments()
  expect(found).toMatchObject({ name: "a.txt", size: 5 })
  expect(await readFile(path.join(env.UPLOADS_DIR, found.id), "utf8")).toBe("hello")
})

it("lets only members of the project add, open or delete files", async () => {
  const { cardId, attachments } = await setUp()
  await createAttachment(OWNER, { cardId, name: "a.txt" }, bodyOf("hello"))
  const [{ id }] = await attachments()

  const upload = createAttachment(STRANGER, { cardId, name: "b.txt" }, bodyOf("hello"))
  await expect(upload).rejects.toThrow("Card not found.")
  await expect(requireAttachment(STRANGER, id)).rejects.toThrow("Attachment not found.")
  await expect(deleteAttachment(STRANGER, { attachmentId: id })).rejects.toThrow("not found")
  expect(await storedFiles()).toEqual([id])

  await deleteAttachment(OWNER, { attachmentId: id })
  expect(await attachments()).toEqual([])
  expect(await storedFiles()).toEqual([])
})

it("leaves nothing behind when a file is empty, too large or cut off", async () => {
  const { cardId, attachments } = await setUp()
  const add = (body: ReadableStream<Uint8Array>) =>
    createAttachment(OWNER, { cardId, name: "a.bin" }, body)
  const cutOff = new ReadableStream<Uint8Array>({
    start: (controller) => controller.enqueue(new Uint8Array(10)),
    pull: (controller) => controller.error(new Error("connection lost")),
  })

  await expect(add(bodyOf(""))).rejects.toThrow("That file is empty.")
  await expect(add(bodyOf(new Uint8Array(MEGABYTE + 1)))).rejects.toThrow("at most 1 MB")
  await expect(add(cutOff)).rejects.toThrow("connection lost")
  expect(await attachments()).toEqual([])
  expect(await storedFiles()).toEqual([])

  await add(bodyOf(new Uint8Array(MEGABYTE)))
  expect(await attachments()).toMatchObject([{ size: MEGABYTE }])
})

it("deletes the files along with their card, column, board or project, and no others", async () => {
  const kept = await setUp()
  await createAttachment(OWNER, { cardId: kept.cardId, name: "kept" }, bodyOf("kept"))
  const [{ id: keptId }] = await kept.attachments()
  type Ids = Awaited<ReturnType<typeof setUp>>
  const deletions = [
    ({ cardId }: Ids) => deleteCard(OWNER, { cardId }),
    ({ columnId }: Ids) => deleteColumn(OWNER, { columnId }),
    ({ boardId }: Ids) => deleteBoard(OWNER, { boardId }),
    ({ projectId }: Ids) => deleteProject(OWNER, { projectId }),
  ]

  for (const remove of deletions) {
    const ids = await setUp()
    await createAttachment(OWNER, { cardId: ids.cardId, name: "a" }, bodyOf("a"))
    expect(await storedFiles()).toHaveLength(2)
    await remove(ids)
    expect(await storedFiles()).toEqual([keptId])
  }
})
