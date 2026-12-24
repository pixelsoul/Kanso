import { describe, expect, it } from "vitest"
import { avatarColor, initials } from "./appearance"

describe("initials", () => {
  it.each([
    ["Ana Maria Silva", "AS"],
    ["  sam  ", "S"],
    ["émile zola", "ÉZ"],
    ["🌱 Garden", "🌱G"],
    ["", ""],
  ])("turns %j into %j", (name, expected) => {
    expect(initials(name)).toBe(expected)
  })
})

describe("avatarColor", () => {
  const automatic = (id: string) => avatarColor({ id, avatar: null })

  it("uses the chosen color, if there is one", () => {
    expect(avatarColor({ id: "a", avatar: { color: "pink", photoId: null } })).toBe("pink")
    expect(avatarColor({ id: "a", avatar: { color: null, photoId: null } })).toBe(automatic("a"))
  })

  it("is stable, varied and never gray", () => {
    const colors = Array.from({ length: 200 }, (_, index) => automatic(`user-${index}`))
    expect(automatic("user-1")).toBe(colors[1])
    expect(new Set(colors).size).toBe(9)
    expect(colors).not.toContain("gray")
  })
})
