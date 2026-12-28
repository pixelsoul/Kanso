import { asc, eq, sql } from "drizzle-orm"
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest"
import { db } from "@/db"
import {
  boardColumn,
  emailOutbox,
  emailSettings,
  notificationRule,
  project,
  serverAdmin,
  user,
} from "@/db/schema"
import { createBoard } from "@/features/boards/service"
import { createComment } from "@/features/cards/comment-service"
import { createCard, moveCard, updateCard } from "@/features/cards/service"
import { deliverEmails } from "@/features/email/deliver"
import { MAX_ATTEMPTS } from "@/features/email/outbox"
import { getEmailSetup } from "@/features/email/queries"
import { saveEmailSettingsSchema } from "@/features/email/schemas"
import {
  deleteEmailSettings,
  saveEmailSettings,
  sendTestEmail,
  setEmailEnabled,
} from "@/features/email/service"
import { addMember } from "@/features/members/add-member"
import { createInvite, joinProject } from "@/features/members/invite-service"
import { getInvite } from "@/features/members/queries"
import { removeMember } from "@/features/members/service"
import { listNotificationChoices } from "@/features/notifications/queries"
import { setNotificationChoice, setNotificationRule } from "@/features/notifications/service"
import { createProject } from "@/features/projects/service"
import { startFakeSmtp } from "./fake-smtp"

vi.mock("@/db", async () => {
  const { createTestDatabase } = await import("./database")
  return { db: await createTestDatabase() }
})

vi.mock("@/lib/env", () => ({
  env: {
    APP_URL: "http://kanban.test",
    BETTER_AUTH_SECRET: "only-for-these-tests-0123456789abcdef",
    UPLOADS_DIR: "unused-by-these-tests",
    MAX_UPLOAD_MB: 1,
  },
}))

const [ANNA, BEN, CLEO] = ["Anna", "Ben", "Cleo"]
const smtp = await startFakeSmtp()
afterAll(() => smtp.stop())

const settings = (changes: object = {}) =>
  saveEmailSettingsSchema.parse({
    provider: "smtp",
    host: "127.0.0.1",
    port: String(smtp.port),
    encryption: "none",
    username: "kanso",
    secret: "right",
    fromName: "Kanso",
    fromAddress: "kanso@example.com",
    ...changes,
  })

/** Who would be told what. */
async function queued() {
  const rows = await db.select().from(emailOutbox).orderBy(asc(emailOutbox.id))
  return rows.map(({ userId, message }) => `${userId}: ${message.heading}`).sort()
}
const clear = () => db.delete(emailOutbox)

/** Anna runs the server and the project. */
async function setUp() {
  const { id: projectId } = await createProject(ANNA, { name: "Home Lab", key: "HL" })
  await db.transaction(async (tx) => {
    for (const userId of [BEN, CLEO]) await addMember(tx, { projectId, userId, role: "member" })
  })
  const { id: boardId } = await createBoard(ANNA, { projectId, name: "Servers" })
  const columns = await db.query.boardColumn.findMany({
    where: eq(boardColumn.boardId, boardId),
    orderBy: asc(boardColumn.position),
  })
  const newCard = (assigneeId: string | null, by = ANNA) =>
    createCard(by, { columnId: columns[0].id, title: "Fix <router>", assigneeId })
  return { projectId, boardId, columns, newCard, done: columns.find(({ isDone }) => isDone)! }
}

beforeEach(async () => {
  await db.delete(project)
  await db.delete(user)
  await db.delete(emailSettings)
  await db.delete(notificationRule)
  smtp.received.length = 0
  await db
    .insert(user)
    .values([ANNA, BEN, CLEO].map((id) => ({ id, name: id, email: `${id}@example.com` })))
  await db.insert(serverAdmin).values({ userId: ANNA })
  await saveEmailSettings(ANNA, settings())
})

describe("who is told", () => {
  it("tells people about cards others assign to them", async () => {
    const { newCard } = await setUp()
    const card = await newCard(BEN)
    await newCard(ANNA)
    expect(await queued()).toEqual(["Ben: Anna assigned HL-1 to you"])
    await clear()
    await updateCard(BEN, { cardId: card.id, assigneeId: CLEO })
    await updateCard(BEN, { cardId: card.id, assigneeId: null })
    expect(await queued()).toEqual(["Cleo: Ben assigned HL-1 to you"])
  })

  it("tells the creator, the assignee and earlier commenters about a comment", async () => {
    const { newCard } = await setUp()
    const card = await newCard(BEN)
    await clear()
    await createComment(CLEO, { cardId: card.id, body: "Hi" })
    expect(await queued()).toEqual(["Anna: Cleo commented on HL-1", "Ben: Cleo commented on HL-1"])
    await clear()
    await createComment(ANNA, { cardId: card.id, body: "Hello" })
    expect(await queued()).toEqual(["Ben: Anna commented on HL-1", "Cleo: Anna commented on HL-1"])
  })

  it("tells about finished cards and due dates, but not about every move", async () => {
    const { newCard, columns, done } = await setUp()
    const { id: cardId } = await newCard(null)
    await updateCard(BEN, { cardId, dueDate: "2027-01-05" })
    await updateCard(BEN, { cardId, title: "Fix it", dueDate: "2027-01-05" })
    await moveCard(BEN, { cardId, columnId: columns[1].id, beforeCardId: null })
    await moveCard(BEN, { cardId, columnId: done.id, beforeCardId: null })
    await moveCard(BEN, { cardId, columnId: done.id, beforeCardId: null })
    expect(await queued()).toEqual([
      `Anna: Ben moved HL-1 to ${done.name}`,
      "Anna: Ben set the due date of HL-1 to January 5, 2027",
    ])
  })

  it("tells project admins about someone who joins", async () => {
    const { projectId } = await setUp()
    await db.insert(user).values({ id: "Dan", name: "Dan", email: "dan@example.com" })
    await createInvite(ANNA, { projectId })
    const { token } = (await getInvite(projectId))!
    await joinProject("Dan", { token })
    await joinProject("Dan", { token })
    expect(await queued()).toEqual(["Anna: Dan joined Home Lab"])
  })

  it("tells nobody while email is off or not set up", async () => {
    const { newCard } = await setUp()
    await newCard(BEN)
    await setEmailEnabled(ANNA, { isEnabled: false })
    await newCard(BEN)
    expect(await queued()).toEqual([])
    await deleteEmailSettings(ANNA)
    await newCard(BEN)
    expect(await queued()).toEqual([])
  })
})

describe("who decides", () => {
  it("lets people change the default for themselves", async () => {
    const { newCard, columns } = await setUp()
    await setNotificationChoice(BEN, { kind: "assigned", isOn: false })
    await setNotificationChoice(BEN, { kind: "moved", isOn: true })
    const { id: cardId } = await newCard(BEN)
    await moveCard(ANNA, { cardId, columnId: columns[1].id, beforeCardId: null })
    expect(await queued()).toEqual([`Ben: Anna moved HL-1 to ${columns[1].name}`])
  })

  it("lets admins rule out a kind for everyone", async () => {
    const { newCard } = await setUp()
    await setNotificationChoice(BEN, { kind: "assigned", isOn: true })
    await setNotificationRule(ANNA, { kind: "assigned", rule: "never" })
    await newCard(BEN)
    expect(await queued()).toEqual([])
    const offered = (await listNotificationChoices(BEN)).map(({ kind }) => kind)
    expect(offered).not.toContain("assigned")
    expect(offered).toContain("commented")
  })

  it("lets admins turn a kind off for those who didn't choose it", async () => {
    const { newCard } = await setUp()
    await setNotificationChoice(BEN, { kind: "assigned", isOn: true })
    await setNotificationRule(ANNA, { kind: "assigned", rule: "off" })
    await newCard(BEN)
    await newCard(CLEO)
    expect(await queued()).toEqual(["Ben: Anna assigned HL-1 to you"])
  })

  it("keeps everyone else out of the settings", async () => {
    const refusal = "Only a server admin can do that."
    await expect(saveEmailSettings(BEN, settings())).rejects.toThrow(refusal)
    await expect(setEmailEnabled(BEN, { isEnabled: false })).rejects.toThrow(refusal)
    await expect(deleteEmailSettings(BEN)).rejects.toThrow(refusal)
    await expect(sendTestEmail(BEN)).rejects.toThrow(refusal)
    await expect(setNotificationRule(BEN, { kind: "moved", rule: "on" })).rejects.toThrow(refusal)
  })
})

describe("sending", () => {
  it("sends what is waiting, once", async () => {
    const { newCard } = await setUp()
    await newCard(BEN)
    await deliverEmails()
    await deliverEmails()
    expect(smtp.received).toHaveLength(1)
    const [{ from, to, content }] = smtp.received
    expect(from).toContain("kanso@example.com")
    expect(to).toContain("Ben@example.com")
    expect(content).toContain("Subject: Anna assigned HL-1 to you: Fix <router>")
    expect(content).toContain("Fix &lt;router&gt;")
    expect(content.replace(/=\r\n/g, "")).toContain("http://kanban.test/boards/")
    expect(await queued()).toEqual([])
  })

  it("tries again later, and right away once the settings change", async () => {
    const { newCard } = await setUp()
    await saveEmailSettings(ANNA, settings({ secret: "wrong" }))
    await newCard(BEN)
    await deliverEmails()
    await deliverEmails()
    const [failed] = await db.select().from(emailOutbox)
    expect(failed.attempts).toBe(1)
    expect((await getEmailSetup())?.failures).toMatchObject({
      count: 1,
      error: expect.stringContaining("wrong password"),
    })
    await saveEmailSettings(ANNA, settings())
    await deliverEmails()
    expect(smtp.received).toHaveLength(1)
  })

  it("gives up after a number of attempts", async () => {
    const { newCard } = await setUp()
    await newCard(BEN)
    await db.update(emailOutbox).set({ attempts: MAX_ATTEMPTS })
    await deliverEmails()
    expect(smtp.received).toEqual([])
    await db.update(emailOutbox).set({ createdAt: sql`now() - interval '4 days'` })
    await deliverEmails()
    expect(await queued()).toEqual([])
  })

  it("doesn't tell people who left the project in the meantime", async () => {
    const { newCard, projectId } = await setUp()
    await newCard(BEN)
    await removeMember(ANNA, { projectId, memberId: BEN })
    await deliverEmails()
    expect(smtp.received).toEqual([])
  })

  it("sends a test to the admin and shows what went wrong", async () => {
    await expect(sendTestEmail(ANNA)).resolves.toEqual({ email: "Anna@example.com" })
    expect(smtp.received).toHaveLength(1)
    await saveEmailSettings(ANNA, settings({ secret: "wrong" }))
    await expect(sendTestEmail(ANNA)).rejects.toThrow("535 wrong password")
  })

  it("refuses to send a password when encryption was asked for and isn't offered", async () => {
    await saveEmailSettings(ANNA, settings({ encryption: "starttls" }))
    await expect(sendTestEmail(ANNA)).rejects.toThrow("The test email wasn't sent.")
    expect(smtp.received).toEqual([])
  })

  it("sends through Resend", async () => {
    const calls: [string, RequestInit][] = []
    const answers = [
      Response.json({ id: "1" }),
      Response.json({ message: "The example.com domain is not verified." }, { status: 403 }),
    ]
    vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
      calls.push([url, init])
      return answers[calls.length - 1]
    })
    try {
      const { fromAddress } = settings()
      await saveEmailSettings(ANNA, {
        provider: "resend",
        secret: "re_test",
        fromName: "Kanso <3",
        fromAddress,
      })
      await sendTestEmail(ANNA)
      const [url, init] = calls[0]
      expect(url).toBe("https://api.resend.com/emails")
      expect(new Headers(init.headers).get("authorization")).toBe("Bearer re_test")
      expect(JSON.parse(String(init.body))).toMatchObject({
        from: "Kanso 3 <kanso@example.com>",
        to: "Anna@example.com",
        subject: "Kanso can send email",
      })
      await expect(sendTestEmail(ANNA)).rejects.toThrow("domain is not verified")
    } finally {
      vi.unstubAllGlobals()
    }
  })
})

describe("the saved password", () => {
  it("is encrypted, and never part of what the page gets", async () => {
    const saved = await db.query.emailSettings.findFirst()
    expect(saved?.secret).toBeTruthy()
    expect(saved?.secret).not.toContain("right")
    const setup = await getEmailSetup()
    expect(setup).toMatchObject({ hasSecret: true })
    expect(JSON.stringify(setup)).not.toContain(saved!.secret!)
  })

  it("is kept when left empty, but not for another server", async () => {
    await saveEmailSettings(ANNA, settings({ secret: "", fromName: "Boards" }))
    await sendTestEmail(ANNA)
    expect(smtp.received).toHaveLength(1)
    await expect(
      saveEmailSettings(ANNA, settings({ secret: "", host: "other.example.com" })),
    ).rejects.toThrow("Enter the password.")
  })
})
