import { describe, expect, it } from "vitest"
import { activityPath, parseFilter } from "./filter"

const ID = "11111111-1111-4111-8111-111111111111"

describe("activity filter", () => {
  it("reads back what it puts in the address", () => {
    const filter = { boardId: ID, cardId: ID, actorId: "me", kind: "deleted", before: 12 } as const
    const { search } = new URL(activityPath("p", filter), "http://kanban.test")
    expect(parseFilter(Object.fromEntries(new URLSearchParams(search)))).toEqual(filter)
    expect(activityPath("p")).toBe("/projects/p/activity")
  })

  it("leaves out what makes no sense", () => {
    const params = { board: "x", card: [ID, ID], person: "", kind: "toString", before: "-1" }
    expect(Object.values(parseFilter(params)).filter(Boolean)).toEqual([])
  })
})
