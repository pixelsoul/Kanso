import { addDays, format, parseISO } from "date-fns"

export type IcsEvent = {
  id: string
  /** A plain day like 2027-01-31. */
  day: string
  title: string
  description: string
  url: string
  updatedAt: Date
}

const MAX_LINE_BYTES = 75

const escapeText = (text: string) =>
  text
    .replace(/\r\n?/g, "\n")
    .replace(/[\\;,]/g, (character) => `\\${character}`)
    .replace(/\n/g, "\\n")

const toDate = (date: Date) => format(date, "yyyyMMdd")
const toUtcTimestamp = (date: Date) => date.toISOString().replace(/[-:]|\.\d{3}/g, "")

/** Long lines continue on the next one after a space. The limit counts bytes, not characters. */
function foldLine(line: string): string {
  const parts = [""]
  let bytes = 0
  for (const character of line) {
    const size = Buffer.byteLength(character)
    if (bytes + size > MAX_LINE_BYTES) {
      parts.push("")
      bytes = 1
    }
    parts[parts.length - 1] += character
    bytes += size
  }
  return parts.join("\r\n ")
}

function toEventLines({ id, day, title, description, url, updatedAt }: IcsEvent): string[] {
  const start = parseISO(day)
  return [
    "BEGIN:VEVENT",
    `UID:${id}`,
    `DTSTAMP:${toUtcTimestamp(updatedAt)}`,
    `DTSTART;VALUE=DATE:${toDate(start)}`,
    `DTEND;VALUE=DATE:${toDate(addDays(start, 1))}`,
    `SUMMARY:${escapeText(title)}`,
    `DESCRIPTION:${escapeText(description)}`,
    `URL:${url}`,
    // Something being due doesn't make the whole day busy.
    "TRANSP:TRANSPARENT",
    "END:VEVENT",
  ]
}

/** Writes all-day events in the iCalendar format (RFC 5545) that calendar apps subscribe to. */
export function buildCalendar(name: string, events: IcsEvent[]): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    `PRODID:-//${escapeText(name)}//EN`,
    `X-WR-CALNAME:${escapeText(name)}`,
    "REFRESH-INTERVAL;VALUE=DURATION:PT1H",
    "X-PUBLISHED-TTL:PT1H",
    ...events.flatMap(toEventLines),
    "END:VCALENDAR",
  ]
  return lines.map((line) => `${foldLine(line)}\r\n`).join("")
}
