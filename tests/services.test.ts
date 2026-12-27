import { asc, eq } from "drizzle-orm"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { db } from "@/db"
import {
  boardColumn,
  card,
  cardLabel,
  label,
  project,
  projectInvite,
  serverAdmin,
  serverSettings,
  user,
} from "@/db/schema"
import { renameUserSchema } from "@/features/auth/schemas"
import { renameUser } from "@/features/auth/service"
import { getAvatar, getPhoto } from "@/features/avatars/queries"
import { deleteAvatarPhoto, setAvatarColor, setAvatarPhoto } from "@/features/avatars/service"
import { getFeed } from "@/features/calendar/feed"
import { getFeedToken, listCardsDueBetween } from "@/features/calendar/queries"
import { createFeedLink, deleteFeedLink } from "@/features/calendar/service"
import { createBoard, updateBoard } from "@/features/boards/service"
import { getBoard } from "@/features/boards/queries"
import { createComment, deleteComment } from "@/features/cards/comment-service"
import { listAssignedCards } from "@/features/cards/queries"
import { createCard, markCardsSeen, moveCard, updateCard } from "@/features/cards/service"
import { createSubtask } from "@/features/cards/subtask-service"
import { createColumn, updateColumn } from "@/features/columns/service"
import { createLabel, createLabelOnCard, setCardLabel, updateLabel } from "@/features/labels/service"
import { addMember } from "@/features/members/add-member"
import { createInvite, deleteInvite, joinProject } from "@/features/members/invite-service"
import { findInvitedProject, getInvite, listMembers } from "@/features/members/queries"
import { removeMember, setMemberRole } from "@/features/members/service"
import { listNavProjects, listProjects } from "@/features/projects/queries"
import {
  createProject,
  deleteProject,
  moveProject,
  setFavorite,
} from "@/features/projects/service"
import { updateServerSettings } from "@/features/server-settings/service"

vi.mock("@/db", async () => {
  const { createTestDatabase } = await import("./database")
  return { db: await createTestDatabase() }
})

vi.mock("@/lib/env", () => ({
  env: { APP_URL: "http://kanban.test", UPLOADS_DIR: "unused-by-these-tests", MAX_UPLOAD_MB: 1 },
}))

const OWNER = "owner"
const STRANGER = "stranger"

async function setUp() {
  const project = await createProject(OWNER, { name: "Home Lab", key: "HL" })
  const board = await createBoard(OWNER, { projectId: project.id, name: "Servers" })
  const columns = await db.query.boardColumn.findMany({
    where: eq(boardColumn.boardId, board.id),
    orderBy: asc(boardColumn.position),
  })
  const addCard = (title: string, column = columns[0]) =>
    createCard(OWNER, { columnId: column.id, title })
  return { project, board, columns, addCard }
}

async function titlesIn(columnId: string) {
  const cards = await db.query.card.findMany({
    where: eq(card.columnId, columnId),
    orderBy: asc(card.position),
  })
  return cards.map((found) => found.title)
}

beforeEach(async () => {
  await db.delete(project)
  await db.delete(user)
  await db.delete(serverSettings)
  await db.insert(user).values(
    [OWNER, STRANGER].map((id) => ({ id, name: id, email: `${id}@example.com` })),
  )
})

describe("accounts", () => {
  it("renames only the person asking, and refuses an empty name", async () => {
    await renameUser(OWNER, renameUserSchema.parse({ name: "  New Name " }))
    const people = await db.query.user.findMany({ orderBy: asc(user.id) })
    expect(people.map((person) => person.name)).toEqual(["New Name", STRANGER])
    expect(renameUserSchema.safeParse({ name: "  " }).success).toBe(false)
  })
})

describe("boards and cards", () => {
  it("starts a board with ordered columns and numbers cards across the project", async () => {
    const { project, board, columns, addCard } = await setUp()
    const second = await createBoard(OWNER, { projectId: project.id, name: "Other" })
    const secondBoard = await getBoard(second.id)
    await addCard("a")
    await createCard(OWNER, { columnId: secondBoard!.columns[0].id, title: "b" })
    await addCard("c")

    expect(columns.map((column) => column.name)).toEqual(["To do", "In progress", "Done"])
    const cards = (await getBoard(board.id))!.columns[0].cards
    expect(cards.map((found) => found.number)).toEqual([1, 3])
  })

  it("creates a card with its details, but never with another project's label", async () => {
    const { project, columns } = await setUp()
    const own = await createLabel(OWNER, { projectId: project.id, name: "Own", color: "red" })
    const elsewhere = await createProject(OWNER, { name: "Else", key: "E" })
    const foreign = await createLabel(OWNER, { projectId: elsewhere.id, name: "X", color: "red" })
    const fields = {
      columnId: columns[0].id,
      title: "a",
      description: "First line\nSecond line",
      priority: "high",
      dueDate: "2027-01-02",
    } as const

    const { id } = await createCard(OWNER, { ...fields, labelIds: [own.id, own.id] })
    const found = await db.query.card.findFirst({
      where: eq(card.id, id),
      with: { cardLabels: true },
    })
    expect(found).toMatchObject({ ...fields, cardLabels: [{ labelId: own.id }] })

    const attempt = createCard(OWNER, { ...fields, labelIds: [own.id, foreign.id] })
    await expect(attempt).rejects.toThrow("Label not found.")
    expect(await titlesIn(columns[0].id)).toEqual(["a"])
  })

  it("assigns new cards to their creator, unless they choose or the server says otherwise", async () => {
    const { addCard, columns } = await setUp()
    const assigneeOf = async ({ id }: { id: string }) =>
      (await db.query.card.findFirst({ where: eq(card.id, id) }))?.assigneeId
    const unassigned = { columnId: columns[0].id, title: "nobody", assigneeId: null }

    expect(await assigneeOf(await addCard("mine"))).toBe(OWNER)
    expect(await assigneeOf(await createCard(OWNER, unassigned))).toBeNull()

    const turnOff = { assignCardsToCreator: false }
    await expect(updateServerSettings(OWNER, turnOff)).rejects.toThrow("Only a server admin")
    await db.insert(serverAdmin).values({ userId: OWNER })
    await updateServerSettings(OWNER, turnOff)
    expect(await assigneeOf(await addCard("left open"))).toBeNull()

    await updateServerSettings(OWNER, { assignCardsToCreator: true })
    expect(await assigneeOf(await addCard("mine again"))).toBe(OWNER)
  })

  it("lists the unfinished cards assigned to someone, who must be a project member", async () => {
    const { project, columns } = await setUp()
    const fields = { columnId: columns[0].id, assigneeId: OWNER }
    await createCard(OWNER, { ...fields, assigneeId: null, title: "unassigned" })
    await createCard(OWNER, { ...fields, title: "whenever" })
    await createCard(OWNER, { ...fields, title: "later", dueDate: "2027-02-01" })
    await createCard(OWNER, { ...fields, title: "first", dueDate: "2027-01-01" })
    const { id } = await createCard(OWNER, { ...fields, title: "finished" })
    await moveCard(OWNER, { cardId: id, columnId: columns[2].id, beforeCardId: null })
    const titles = async (userId: string) =>
      (await listAssignedCards(userId)).map((found) => found.title)
    expect(await titles(OWNER)).toEqual(["first", "later", "whenever"])

    const toStranger = { assigneeId: STRANGER }
    await expect(updateCard(OWNER, { cardId: id, ...toStranger })).rejects.toThrow("not found")
    await expect(createCard(OWNER, { ...fields, title: "x", ...toStranger })).rejects.toThrow("not found")
    await db.transaction((tx) => addMember(tx, { projectId: project.id, userId: STRANGER }))
    await updateCard(OWNER, { cardId: id, ...toStranger })
    await moveCard(OWNER, { cardId: id, columnId: columns[0].id, beforeCardId: null })
    expect(await titles(STRANGER)).toEqual(["finished"])
    await updateCard(OWNER, { cardId: id, assigneeId: null })
    expect(await titles(STRANGER)).toEqual([])
  })

  it("marks cards as new until the assignee has seen them, unless they assigned them", async () => {
    const { project, columns } = await setUp()
    await db.transaction((tx) => addMember(tx, { projectId: project.id, userId: STRANGER }))
    const add = (title: string, assigneeId?: string) =>
      createCard(OWNER, { columnId: columns[0].id, title, assigneeId })
    const newTitles = async (userId: string) =>
      (await listAssignedCards(userId)).filter((found) => found.isNew).map((found) => found.title)

    const { id } = await add("a", STRANGER)
    const { id: later } = await add("b")
    await add("own", OWNER)
    await updateCard(OWNER, { cardId: later, assigneeId: STRANGER })
    expect(await newTitles(OWNER)).toEqual([])
    expect(await newTitles(STRANGER)).toEqual(["a", "b"])

    // Not by anyone else, and other changes to the card make no difference.
    await markCardsSeen(OWNER, { cardIds: [id] })
    await updateCard(OWNER, { cardId: id, priority: "high" })
    expect(await newTitles(STRANGER)).toEqual(["a", "b"])

    const [before] = await listAssignedCards(STRANGER)
    await markCardsSeen(STRANGER, { cardIds: [id] })
    const [after] = await listAssignedCards(STRANGER)
    expect(after).toEqual({ ...before, isNew: false })
    expect(await newTitles(STRANGER)).toEqual(["b"])
  })

  it("lists only the user's projects, with how full each board column is", async () => {
    const { board, columns, addCard } = await setUp()
    await addCard("a")
    await addCard("b")
    await addCard("c", columns[2])
    expect(await listProjects(STRANGER)).toEqual([])
    const [found] = await listProjects(OWNER)
    expect(found.members.map((member) => member.name)).toEqual([OWNER])
    expect(found.boards.map(({ id }) => id)).toEqual([board.id])
    expect(found.boards[0].columns.map((column) => column.cardCount)).toEqual([2, 0, 1])
  })

  it("keeps each person's own project order, new ones first and favorites on top", async () => {
    const ids: Record<string, string> = {}
    for (const name of ["a", "b", "c"]) {
      ids[name] = (await createProject(OWNER, { name, key: "K" })).id
      await db.transaction((tx) => addMember(tx, { projectId: ids[name], userId: STRANGER }))
    }
    const names = async (userId: string) =>
      (await listProjects(userId)).map((found) => found.name).join("")
    expect(await names(OWNER)).toBe("cba")

    await moveProject(OWNER, { projectId: ids.a, beforeProjectId: ids.b })
    expect(await names(OWNER)).toBe("cab")
    await moveProject(OWNER, { projectId: ids.c, beforeProjectId: null })
    expect(await names(OWNER)).toBe("abc")

    await setFavorite(OWNER, { projectId: ids.b, isFavorite: true })
    await setFavorite(OWNER, { projectId: ids.c, isFavorite: true })
    expect(await names(OWNER)).toBe("bca")
    await moveProject(OWNER, { projectId: ids.c, beforeProjectId: ids.b })
    expect(await names(OWNER)).toBe("cba")
    await setFavorite(OWNER, { projectId: ids.b, isFavorite: false })
    expect(await names(OWNER)).toBe("cab")
    expect(await names(STRANGER)).toBe("cba")
    const inNav = await listNavProjects(OWNER)
    expect(inNav.map((found) => found.name).join("")).toBe("cab")

    const { id } = await createProject(STRANGER, { name: "private", key: "P" })
    const hidden = { projectId: id, beforeProjectId: null, isFavorite: true }
    await expect(moveProject(OWNER, hidden)).rejects.toThrow("not found")
    await expect(setFavorite(OWNER, hidden)).rejects.toThrow("not found")
  })

  it("adds cards to the bottom, or to the top when asked", async () => {
    const { columns, addCard } = await setUp()
    const addOnTop = (title: string) =>
      createCard(OWNER, { columnId: columns[0].id, title, place: "top" })
    await addOnTop("a")
    await addCard("b")
    await addOnTop("c")
    expect(await titlesIn(columns[0].id)).toEqual(["c", "a", "b"])
  })

  it("gives a new column a color that isn't on the board yet", async () => {
    const { board, columns } = await setUp()
    expect(columns.map((column) => column.color)).toEqual(["blue", "amber", "green"])
    const { id } = await createColumn(OWNER, { boardId: board.id, name: "Review" })
    const color = async () =>
      (await db.query.boardColumn.findFirst({ where: eq(boardColumn.id, id) }))?.color
    expect(await color()).toBe("purple")
    await updateColumn(OWNER, { columnId: id, color: "pink" })
    expect(await color()).toBe("pink")
  })

  it("moves cards within and between columns", async () => {
    const { columns, addCard } = await setUp()
    const [a, , c] = [await addCard("a"), await addCard("b"), await addCard("c")]

    await moveCard(OWNER, { cardId: c.id, columnId: columns[0].id, beforeCardId: a.id })
    expect(await titlesIn(columns[0].id)).toEqual(["c", "a", "b"])

    await moveCard(OWNER, { cardId: a.id, columnId: columns[1].id, beforeCardId: null })
    expect(await titlesIn(columns[0].id)).toEqual(["c", "b"])
    expect(await titlesIn(columns[1].id)).toEqual(["a"])
  })

  it("keeps when a card was done until it is no longer done", async () => {
    const { board, columns, addCard } = await setUp()
    const [todo, , done] = columns
    const doneAt = async ({ id }: { id: string }) =>
      (await db.query.card.findFirst({ where: eq(card.id, id) }))!.doneAt
    const move = (found: { id: string }, columnId: string) =>
      moveCard(OWNER, { cardId: found.id, columnId, beforeCardId: null })
    const long = new Date("2026-01-02T03:04:05Z")

    const moved = await addCard("moved")
    expect(await doneAt(moved)).toBeNull()
    expect(await doneAt(await addCard("added as done", done))).toBeInstanceOf(Date)
    await move(moved, done.id)
    expect(await doneAt(moved)).toBeInstanceOf(Date)

    await db.update(card).set({ doneAt: long }).where(eq(card.id, moved.id))
    const { id: shipped } = await createColumn(OWNER, { boardId: board.id, name: "Shipped" })
    await updateColumn(OWNER, { columnId: shipped, isDone: true })
    await move(moved, shipped)
    expect(await doneAt(moved)).toEqual(long)

    const waiting = await addCard("waiting", { ...todo, id: shipped })
    await db.update(card).set({ doneAt: null }).where(eq(card.id, waiting.id))
    await updateColumn(OWNER, { columnId: shipped, isDone: true })
    expect(await doneAt(waiting)).toBeNull()
    await updateColumn(OWNER, { columnId: shipped, isDone: false })
    await updateColumn(OWNER, { columnId: shipped, isDone: true })
    expect(await doneAt(waiting)).toBeInstanceOf(Date)
    expect(await doneAt(moved)).toEqual(long)

    await updateColumn(OWNER, { columnId: shipped, isDone: false })
    await move(moved, done.id)
    expect((await doneAt(moved))!.getTime()).toBeGreaterThan(long.getTime())
    await move(moved, todo.id)
    expect(await doneAt(moved)).toBeNull()
  })

  it("shows descriptions on a board until someone turns them off", async () => {
    const { board } = await setUp()
    expect(await getBoard(board.id)).toMatchObject({ showDescriptions: true })
    await updateBoard(OWNER, { boardId: board.id, showDescriptions: false })
    expect(await getBoard(board.id)).toMatchObject({ name: "Servers", showDescriptions: false })
    await expect(
      updateBoard(STRANGER, { boardId: board.id, showDescriptions: true }),
    ).rejects.toThrow()
  })

  it("only changes the fields it is given", async () => {
    const { addCard } = await setUp()
    const { id } = await addCard("a")
    await updateCard(OWNER, { cardId: id, priority: "high", dueDate: "2027-01-02" })
    await updateCard(OWNER, { cardId: id, title: "renamed" })
    const found = await db.query.card.findFirst({ where: eq(card.id, id) })
    expect(found).toMatchObject({ title: "renamed", priority: "high", dueDate: "2027-01-02" })
  })
})

describe("labels", () => {
  it("creates a label from a card and shares it with the project's other boards", async () => {
    const { project, addCard } = await setUp()
    const { id: cardId } = await addCard("a")
    const created = await createLabelOnCard(OWNER, { cardId, name: "Urgent", color: "red" })

    const other = await createBoard(OWNER, { projectId: project.id, name: "Other" })
    expect((await getBoard(other.id))!.project.labels).toEqual([
      { id: created.id, name: "Urgent", color: "red" },
    ])
    expect(await db.query.cardLabel.findMany()).toEqual([{ cardId, labelId: created.id }])
  })

  it("rejects duplicate names whatever their case, and leaves nothing behind", async () => {
    const { project, addCard } = await setUp()
    const { id: cardId } = await addCard("a")
    await createLabel(OWNER, { projectId: project.id, name: "Bug", color: "red" })
    const other = await createLabel(OWNER, { projectId: project.id, name: "Idea", color: "blue" })

    const message = /already has a label called/
    await expect(createLabelOnCard(OWNER, { cardId, name: "bug", color: "red" })).rejects.toThrow(message)
    await expect(updateLabel(OWNER, { labelId: other.id, name: "BUG", color: "red" })).rejects.toThrow(message)
    expect(await db.query.label.findMany()).toHaveLength(2)
    expect(await db.query.cardLabel.findMany()).toHaveLength(0)
  })

  it("can be put on and taken off, but not across projects", async () => {
    const { project, addCard } = await setUp()
    const { id: cardId } = await addCard("a")
    const own = await createLabel(OWNER, { projectId: project.id, name: "Own", color: "red" })
    await setCardLabel(OWNER, { cardId, labelId: own.id, attached: true })
    await setCardLabel(OWNER, { cardId, labelId: own.id, attached: true })
    expect(await db.select().from(cardLabel)).toHaveLength(1)
    await setCardLabel(OWNER, { cardId, labelId: own.id, attached: false })
    expect(await db.select().from(cardLabel)).toHaveLength(0)

    const elsewhere = await createProject(OWNER, { name: "Else", key: "E" })
    const foreign = await createLabel(OWNER, { projectId: elsewhere.id, name: "X", color: "red" })
    await expect(
      setCardLabel(OWNER, { cardId, labelId: foreign.id, attached: true }),
    ).rejects.toThrow("Label not found.")
  })
})

describe("calendar", () => {
  const addDueCard = async (
    { addCard }: Awaited<ReturnType<typeof setUp>>,
    title: string,
    dueDate: string,
    column?: typeof boardColumn.$inferSelect,
  ) => updateCard(OWNER, { cardId: (await addCard(title, column)).id, dueDate })

  it("lists cards due in a period, first and last day included, to members only", async () => {
    const context = await setUp()
    await context.addCard("undated")
    for (const day of ["2027-01-31", "2026-12-31", "2027-01-01", "2027-02-01"]) {
      await addDueCard(context, day, day)
    }
    const listTitles = async (userId: string) =>
      (await listCardsDueBetween(userId, "2027-01-01", "2027-01-31")).map((found) => found.title)

    expect(await listTitles(OWNER)).toEqual(["2027-01-01", "2027-01-31"])
    expect(await listTitles(STRANGER)).toEqual([])
  })

  it("lists what is still to do on a day before what is done", async () => {
    const context = await setUp()
    await addDueCard(context, "finished", "2027-01-01", context.columns[2])
    await addDueCard(context, "open", "2027-01-01")
    const cards = await listCardsDueBetween(OWNER, "2027-01-01", "2027-01-01")

    expect(cards.map((found) => found.title)).toEqual(["open", "finished"])
  })

  it("feeds only the link owner's unfinished cards", async () => {
    const context = await setUp()
    await addDueCard(context, "open", "2027-01-01")
    await addDueCard(context, "finished", "2027-01-01", context.columns[2])
    await createFeedLink(OWNER)
    await createFeedLink(STRANGER)

    const feed = await getFeed((await getFeedToken(OWNER))!)
    expect(feed).toContain("SUMMARY:open")
    expect(feed).toContain(`URL:http://kanban.test/boards/${context.board.id}`)
    expect(feed).not.toContain("finished")
    expect(await getFeed((await getFeedToken(STRANGER))!)).not.toContain("VEVENT")
  })

  it("stops serving a link once it is replaced or turned off", async () => {
    await createFeedLink(OWNER)
    const first = (await getFeedToken(OWNER))!
    await createFeedLink(OWNER)
    const second = (await getFeedToken(OWNER))!
    expect(await getFeed(first)).toBeNull()
    expect(await getFeed(second)).not.toBeNull()

    await deleteFeedLink(OWNER)
    expect(await getFeed(second)).toBeNull()
  })
})

describe("access", () => {
  it("hides everything from people outside the project", async () => {
    const { project, columns, addCard } = await setUp()
    const { id: cardId } = await addCard("a")
    const { id: labelId } = await createLabel(OWNER, { projectId: project.id, name: "L", color: "red" })

    const attempts = [
      createBoard(STRANGER, { projectId: project.id, name: "x" }),
      createCard(STRANGER, { columnId: columns[0].id, title: "x" }),
      updateCard(STRANGER, { cardId, title: "x" }),
      moveCard(STRANGER, { cardId, columnId: columns[1].id, beforeCardId: null }),
      createSubtask(STRANGER, { cardId, title: "x" }),
      createComment(STRANGER, { cardId, body: "x" }),
      createLabelOnCard(STRANGER, { cardId, name: "x", color: "red" }),
      setCardLabel(STRANGER, { cardId, labelId, attached: true }),
      deleteProject(STRANGER, { projectId: project.id }),
    ]
    for (const attempt of attempts) await expect(attempt).rejects.toThrow("not found")
    expect(await db.select().from(label)).toHaveLength(1)
  })

  it("keeps project deletion to admins and comment deletion to authors", async () => {
    const { project, addCard } = await setUp()
    const { id: cardId } = await addCard("a")
    await db.transaction((tx) => addMember(tx, { projectId: project.id, userId: STRANGER }))
    await createComment(OWNER, { cardId, body: "mine" })
    const comment = (await db.query.comment.findFirst())!

    await expect(deleteProject(STRANGER, { projectId: project.id })).rejects.toThrow("admins")
    await expect(deleteComment(STRANGER, { commentId: comment.id })).rejects.toThrow("your own")
  })
})

describe("members", () => {
  async function invite() {
    const context = await setUp()
    const projectId = context.project.id
    await createInvite(OWNER, { projectId })
    const { token } = (await getInvite(projectId))!
    return { ...context, projectId, token }
  }
  const rolesIn = async (projectId: string) =>
    Object.fromEntries((await listMembers(projectId)).map(({ id, role }) => [id, role]))

  it("lets someone with the link join as a member, and never changes an existing role", async () => {
    const { projectId, token } = await invite()
    expect(await findInvitedProject(token)).toEqual({ id: projectId, name: "Home Lab" })
    for (const userId of [STRANGER, STRANGER, OWNER]) await joinProject(userId, { token })
    expect(await rolesIn(projectId)).toEqual({ [OWNER]: "admin", [STRANGER]: "member" })
  })

  it("refuses links that were replaced, turned off or have expired", async () => {
    const { projectId, token } = await invite()
    const refuse = async (oldToken: string) => {
      expect(await findInvitedProject(oldToken)).toBeNull()
      const attempt = joinProject(STRANGER, { token: oldToken })
      await expect(attempt).rejects.toThrow("doesn't work any more")
    }
    await createInvite(OWNER, { projectId })
    await refuse(token)
    const second = (await getInvite(projectId))!.token
    await db.update(projectInvite).set({ expiresAt: new Date(Date.now() - 1000) })
    expect(await getInvite(projectId)).toBeNull()
    await refuse(second)
    await createInvite(OWNER, { projectId })
    const third = (await getInvite(projectId))!.token
    await deleteInvite(OWNER, { projectId })
    await refuse(third)
    expect(await rolesIn(projectId)).toEqual({ [OWNER]: "admin" })
  })

  it("leaves inviting, roles and removing others to admins", async () => {
    const { projectId, token } = await invite()
    const attempts = () => [
      createInvite(STRANGER, { projectId }),
      deleteInvite(STRANGER, { projectId }),
      setMemberRole(STRANGER, { projectId, memberId: STRANGER, role: "admin" }),
      removeMember(STRANGER, { projectId, memberId: OWNER }),
    ]
    for (const attempt of attempts()) await expect(attempt).rejects.toThrow("Project not found.")
    await joinProject(STRANGER, { token })
    for (const attempt of attempts()) await expect(attempt).rejects.toThrow("Only project admins")
    expect(await rolesIn(projectId)).toEqual({ [OWNER]: "admin", [STRANGER]: "member" })
  })

  it("always keeps an admin", async () => {
    const { projectId, token } = await invite()
    await joinProject(STRANGER, { token })
    const owner = { projectId, memberId: OWNER }
    await expect(removeMember(OWNER, owner)).rejects.toThrow("needs an admin")
    await expect(setMemberRole(OWNER, { ...owner, role: "member" })).rejects.toThrow("needs an admin")
    await setMemberRole(OWNER, { projectId, memberId: STRANGER, role: "admin" })
    await removeMember(OWNER, owner)
    expect(await rolesIn(projectId)).toEqual({ [STRANGER]: "admin" })
    // Leaving on your own doesn't break the link for others.
    expect(await getInvite(projectId)).not.toBeNull()
  })

  it("takes a removed person off their cards and turns off the link they may still have", async () => {
    const { projectId, token, columns, addCard } = await invite()
    await joinProject(STRANGER, { token })
    const { id: theirs } = await addCard("theirs")
    const { id: own } = await addCard("own")
    await updateCard(OWNER, { cardId: theirs, assigneeId: STRANGER })
    await updateCard(OWNER, { cardId: own, assigneeId: OWNER })
    await removeMember(OWNER, { projectId, memberId: STRANGER })

    const cards = await db.query.card.findMany({
      where: eq(card.columnId, columns[0].id),
      orderBy: asc(card.position),
    })
    expect(cards.map((found) => found.assigneeId)).toEqual([null, OWNER])
    await expect(joinProject(STRANGER, { token })).rejects.toThrow("doesn't work any more")
    expect(await listProjects(STRANGER)).toEqual([])
  })
})

describe("avatars", () => {
  const PNG = "\x89PNG\r\n\x1a\n picture"
  const photo = (content: string) =>
    new File([Uint8Array.from(content, (character) => character.charCodeAt(0))], "avatar")

  it("keeps the color and photo apart, and gives every photo a new address", async () => {
    await setAvatarColor(OWNER, { color: "pink" })
    await setAvatarPhoto(OWNER, { photo: photo(PNG) })
    const first = await getAvatar(OWNER)
    expect(first?.color).toBe("pink")
    expect(await getPhoto(first!.photoId!)).toHaveLength(PNG.length)

    await setAvatarPhoto(OWNER, { photo: photo(PNG) })
    expect((await getAvatar(OWNER))?.photoId).not.toBe(first?.photoId)
    expect(await getPhoto(first!.photoId!)).toBeNull()

    await deleteAvatarPhoto(OWNER)
    expect(await getAvatar(OWNER)).toEqual({ color: "pink", photoId: null })
    expect(await getAvatar(STRANGER)).toBeNull()
  })

  it("refuses files that aren't pictures", async () => {
    const attempt = setAvatarPhoto(OWNER, { photo: photo("<svg onload=alert(1)>") })
    await expect(attempt).rejects.toThrow("isn't a picture")
    expect(await getAvatar(OWNER)).toBeNull()
  })

  it("includes people's avatars with cards and comments, without the photo itself", async () => {
    const { board, addCard } = await setUp()
    const { id } = await addCard("a")
    await setAvatarColor(OWNER, { color: "teal" })
    await createComment(OWNER, { cardId: id, body: "Hi" })
    const found = await getBoard(board.id)
    const owner = { id: OWNER, name: OWNER, avatar: { color: "teal", photoId: null } }
    expect(found!.columns[0].cards[0].comments[0].author).toEqual(owner)
    expect(found!.columns[0].cards[0].createdBy).toEqual(owner)
  })
})
