import { eq, sql } from "drizzle-orm"
import { beforeEach, expect, it, vi } from "vitest"
import { db } from "@/db"
import { emailConfirmation, emailOutbox, emailSettings, user, verification } from "@/db/schema"
import { changeEmailSchema } from "@/features/auth/schemas"
import {
  changeEmail,
  confirmEmail,
  resendConfirmation,
} from "@/features/auth/email-address-service"
import { findConfirmation, getUnconfirmedEmail } from "@/features/auth/queries"
import { takeNextEmail } from "@/features/email/outbox"
import { renderHtml, renderText } from "@/features/email/render"
import { findResetPerson } from "@/features/people/queries"
import { auth } from "@/lib/auth"

vi.mock("@/db", async () => {
  const { createTestDatabase } = await import("./database")
  return { db: await createTestDatabase() }
})

vi.mock("@/lib/env", () => ({
  env: {
    APP_URL: "http://kanban.test",
    BETTER_AUTH_SECRET: "only-for-tests-only-for-tests-only",
    TRUSTED_ORIGINS: [],
    DISABLE_SIGNUPS: false,
  },
}))

const PASSWORD = "old password"
const OLD = "anna@example.com"
const NEW = "anna@new.example"

const turnEmailOn = () =>
  db.insert(emailSettings).values({
    connection: { provider: "resend" },
    fromName: "Kanso",
    fromAddress: "kanso@example.com",
  })

const signUp = async (email: string) =>
  (await auth.api.signUpEmail({ body: { name: "Anna", email, password: PASSWORD } })).user.id

/** Takes the only email that is waiting, with the token in its link. */
async function onlyEmail() {
  const email = await takeNextEmail()
  expect(await db.select().from(emailOutbox)).toHaveLength(1)
  await db.delete(emailOutbox)
  const { heading, button } = email!.message
  return { to: email!.to, heading, token: button.path.split("/").at(-1)!, message: email!.message }
}

/** As if the last link was sent a while ago. */
const waitAMinute = () =>
  db.update(emailConfirmation).set({ updatedAt: sql`now() - interval '61 seconds'` })

const change = (userId: string, email: string, password = PASSWORD) =>
  changeEmail(userId, changeEmailSchema.parse({ email, password }))

const accountOf = (userId: string) => db.query.user.findFirst({ where: eq(user.id, userId) })

beforeEach(async () => {
  await db.delete(user)
  await db.delete(verification)
  await db.delete(emailSettings)
})

it("asks new accounts to confirm their address, once", async () => {
  await turnEmailOn()
  const anna = await signUp(OLD)
  const { to, heading, token } = await onlyEmail()
  expect([to, heading]).toEqual([OLD, "Confirm your email address"])
  expect(await getUnconfirmedEmail(anna)).toEqual({ email: OLD, isNew: false })
  expect(await findConfirmation(token)).toEqual({ email: OLD })

  await confirmEmail({ token })
  expect(await accountOf(anna)).toMatchObject({ email: OLD, emailVerified: true })
  expect(await getUnconfirmedEmail(anna)).toBeNull()
  expect(await db.select().from(emailOutbox)).toEqual([])
  await expect(confirmEmail({ token })).rejects.toThrow("doesn't work any more")
  await expect(resendConfirmation(anna)).rejects.toThrow("already confirmed")
})

it("sends another link after a minute, which replaces the first", async () => {
  await turnEmailOn()
  const anna = await signUp(OLD)
  const first = await onlyEmail()
  await expect(resendConfirmation(anna)).rejects.toThrow("Wait a minute")
  await waitAMinute()
  await resendConfirmation(anna)
  const second = await onlyEmail()
  expect(await findConfirmation(first.token)).toBeNull()
  expect(await findConfirmation(second.token)).not.toBeNull()

  await db.update(emailConfirmation).set({ expiresAt: sql`now()` })
  await expect(confirmEmail({ token: second.token })).rejects.toThrow("doesn't work any more")
})

it("changes an address only once the new one is confirmed, and tells the old one", async () => {
  const anna = await signUp(OLD)
  await turnEmailOn()
  await auth.api.requestPasswordReset({ body: { email: OLD } })
  const reset = await onlyEmail()

  await change(anna, " Anna@New.example ")
  const { to, token } = await onlyEmail()
  expect(to).toBe(NEW)
  expect(await accountOf(anna)).toMatchObject({ email: OLD })
  expect(await getUnconfirmedEmail(anna)).toEqual({ email: NEW, isNew: true })

  await confirmEmail({ token })
  expect(await accountOf(anna)).toMatchObject({ email: NEW, emailVerified: true })
  const notice = await onlyEmail()
  expect([notice.to, notice.heading]).toEqual([OLD, "Your Kanso account has a new email address"])
  // The earlier mailbox may be someone else's by now.
  expect(await findResetPerson(reset.token)).toBeNull()
  const signedIn = await auth.api.signInEmail({ body: { email: NEW, password: PASSWORD } })
  expect(signedIn.user.id).toBe(anna)
})

it("refuses a wrong password and an address that is taken", async () => {
  const anna = await signUp(OLD)
  await signUp("ben@example.com")
  await expect(change(anna, NEW)).rejects.toThrow("doesn't send email")
  await turnEmailOn()
  await expect(change(anna, NEW, "wrong")).rejects.toThrow("password isn't right")
  await expect(change(anna, "ben@example.com")).rejects.toThrow("already uses this address")
  await expect(change(anna, OLD)).rejects.toThrow("your address already")

  await change(anna, NEW)
  const { token } = await onlyEmail()
  await signUp(NEW)
  await expect(confirmEmail({ token })).rejects.toThrow("already uses this address")
  expect(await accountOf(anna)).toMatchObject({ email: OLD, emailVerified: false })
})

it("emails a reset link, and gives the same answer for unknown addresses", async () => {
  const anna = await signUp(OLD)
  await turnEmailOn()
  const unknown = await auth.api.requestPasswordReset({ body: { email: "nobody@example.com" } })
  expect(await db.select().from(emailOutbox)).toEqual([])
  const known = await auth.api.requestPasswordReset({ body: { email: OLD } })
  expect(known).toEqual(unknown)

  const { to, token, message } = await onlyEmail()
  expect(to).toBe(OLD)
  expect(await findResetPerson(token)).toEqual({ email: OLD })
  for (const render of [renderText, renderHtml]) {
    expect(render(message)).toContain(`http://kanban.test/reset-password/${token}`)
    expect(render(message)).not.toContain("choose which emails")
  }
  await auth.api.resetPassword({ body: { token, newPassword: "new password" } })
  const signedIn = await auth.api.signInEmail({ body: { email: OLD, password: "new password" } })
  expect(signedIn.user.id).toBe(anna)
})

it("doesn't send a link that has expired in the meantime", async () => {
  await signUp(OLD)
  await turnEmailOn()
  await auth.api.requestPasswordReset({ body: { email: OLD } })
  await db.update(emailOutbox).set({ expiresAt: sql`now()` })
  expect(await takeNextEmail()).toBeNull()
})

it("sends nothing while email is off", async () => {
  const anna = await signUp(OLD)
  await auth.api.requestPasswordReset({ body: { email: OLD } })
  await expect(resendConfirmation(anna)).rejects.toThrow("doesn't send email")
  expect(await db.select().from(emailOutbox)).toEqual([])
})
