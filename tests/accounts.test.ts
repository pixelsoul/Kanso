import { eq } from "drizzle-orm"
import { beforeEach, expect, it, vi } from "vitest"
import { db } from "@/db"
import { session, user, verification } from "@/db/schema"
import { findResetPerson, listPeople } from "@/features/people/queries"
import { createResetLink } from "@/features/people/service"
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

const OLD = "old password"
const NEW = "new password"

async function signUp(name: string) {
  const body = { name, email: `${name}@example.com`, password: OLD }
  return (await auth.api.signUpEmail({ body })).user.id
}

const signIn = (name: string, password: string) =>
  auth.api.signInEmail({ body: { email: `${name}@example.com`, password } })

async function resetToken(adminId: string, personId: string) {
  const { url } = await createResetLink(adminId, { personId })
  return url.replace("http://kanban.test/reset-password/", "")
}

let admin: string
let member: string

beforeEach(async () => {
  await db.delete(user)
  await db.delete(verification)
  admin = await signUp("first")
  member = await signUp("second")
})

it("makes only the first account a server admin", async () => {
  const people = await listPeople()
  expect(people.map((person) => [person.name, person.isServerAdmin])).toEqual([
    ["first", true],
    ["second", false],
  ])
})

it("lets only a server admin make a reset link, and not for themselves", async () => {
  await expect(createResetLink(member, { personId: admin })).rejects.toThrow("server admin")
  await expect(createResetLink(admin, { personId: admin })).rejects.toThrow("your own password")
  await expect(createResetLink(admin, { personId: "nobody" })).rejects.toThrow("not found")
})

it("resets a password once and signs the person out everywhere", async () => {
  const token = await resetToken(admin, member)
  expect(await findResetPerson(token)).toEqual({ email: "second@example.com" })
  await signIn("second", OLD)

  await auth.api.resetPassword({ body: { token, newPassword: NEW } })
  expect(await db.query.session.findMany({ where: eq(session.userId, member) })).toEqual([])
  await expect(signIn("second", OLD)).rejects.toThrow()
  expect((await signIn("second", NEW)).user.id).toBe(member)

  expect(await findResetPerson(token)).toBeNull()
  await expect(auth.api.resetPassword({ body: { token, newPassword: OLD } })).rejects.toThrow()
})

it("stops accepting links that are replaced or expired", async () => {
  const replaced = await resetToken(admin, member)
  const latest = await resetToken(admin, member)
  expect(await findResetPerson(replaced)).toBeNull()
  expect(await findResetPerson(latest)).not.toBeNull()

  await db.update(verification).set({ expiresAt: new Date(Date.now() - 1000) })
  expect(await findResetPerson(latest)).toBeNull()
  await expect(
    auth.api.resetPassword({ body: { token: latest, newPassword: NEW } }),
  ).rejects.toThrow()
})
