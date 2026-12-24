import { expect, it } from "vitest"
import { buildCalendar } from "./ics"

const event = {
  id: "card-1",
  day: "2026-12-31",
  title: "Pay rent",
  description: "Home",
  url: "http://localhost:3000/boards/b?card=card-1",
  updatedAt: new Date("2026-12-24T10:20:30.456Z"),
}
const unfold = (calendar: string) => calendar.replaceAll("\r\n ", "").split("\r\n")

it("writes an all-day event that ends the next day", () => {
  const lines = unfold(buildCalendar("Kanban", [event]))
  expect(lines).toContain("DTSTART;VALUE=DATE:20261231")
  expect(lines).toContain("DTEND;VALUE=DATE:20270101")
  expect(lines).toContain("DTSTAMP:20261224T102030Z")
})

it("escapes text, so a title can't add lines of its own", () => {
  const title = "a, b; c\\d\r\nEND:VEVENT"
  const lines = unfold(buildCalendar("Kanban", [{ ...event, title }]))
  expect(lines).toContain("SUMMARY:a\\, b\\; c\\\\d\\nEND:VEVENT")
  expect(lines.filter((line) => line === "END:VEVENT")).toHaveLength(1)
})

it("folds long lines by bytes without breaking characters", () => {
  const title = "🎄é".repeat(60)
  const calendar = buildCalendar("Kanban", [{ ...event, title }])
  for (const line of calendar.split("\r\n")) expect(Buffer.byteLength(line)).toBeLessThanOrEqual(75)
  expect(unfold(calendar)).toContain(`SUMMARY:${title}`)
})
