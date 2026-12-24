import { expect, it } from "vitest"
import { inviteFrom, withInvite } from "./invite-path"

it("keeps an invite through signing in, but nothing that could lead elsewhere", () => {
  const read = (path: string) => inviteFrom(new URL(path, "http://kanban.test").searchParams)
  expect(read(withInvite("/sign-in", "a_B-9"))).toBe("a_B-9")
  expect(withInvite("/sign-in", null)).toBe("/sign-in")
  for (const value of ["", "../boards", "//evil.test", "a?b", "a%2Fb"]) {
    expect(read(`/sign-in?invite=${value}`)).toBeNull()
  }
})
