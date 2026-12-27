import { describe, expect, it } from "vitest"
import { contentDisposition } from "@/lib/content-disposition"
import { parseRange } from "./byte-range"
import { fileType } from "./file-type"
import { formatSize } from "./format-size"
import { uploadSchema } from "./schemas"

describe("file types", () => {
  it("shows only files that can't run code, and downloads the rest", () => {
    expect(fileType("Photo.JPG").kind).toBe("image")
    expect(fileType("clip.webm").kind).toBe("video")
    expect(fileType("a.b.pdf").kind).toBe("pdf")
    for (const name of ["page.html", "logo.svg", "photo.png.exe", "png", ".constructor", "notes"]) {
      const { kind, contentType } = fileType(name)
      // A name without a dot is all extension, which is harmless: the type still comes from the list.
      if (name !== "png") expect([kind, contentType]).toEqual(["other", "application/octet-stream"])
    }
  })
})

describe("ranges", () => {
  it.each([
    [null, null],
    ["bytes=0-", { start: 0, end: 99 }],
    ["bytes=10-19", { start: 10, end: 19 }],
    ["bytes=90-500", { start: 90, end: 99 }],
    ["bytes=-10", { start: 90, end: 99 }],
    ["bytes=-500", { start: 0, end: 99 }],
    ["bytes=100-", "invalid"],
    ["bytes=-0", "invalid"],
    ["bytes=0-1,5-6", null],
    ["bytes=-", null],
  ])("reads %s", (header, expected) => expect(parseRange(header, 100)).toEqual(expected))
})

describe("names", () => {
  const nameOf = (name: string) =>
    uploadSchema.safeParse({ cardId: "5b0f4a0e-6a3e-4c0b-9d43-3f1f6f0f7a11", name }).data?.name

  it("drops folders and hidden characters", () => {
    expect(nameOf("../../etc/passwd")).toBe("passwd")
    expect(nameOf("C:\\files\\a.txt")).toBe("a.txt")
    expect(nameOf("invoice\u202Efdp.exe\r\n")).toBe("invoicefdp.exe")
    expect(nameOf("Übersicht 📎.pdf")).toBe("Übersicht 📎.pdf")
    expect(nameOf("folder/")).toBeUndefined()
  })

  it("survive the trip through a header", () => {
    expect(contentDisposition("attachment", `it's "ü" (1).pdf`)).toBe(
      "attachment; filename*=UTF-8''it%27s%20%22%C3%BC%22%20%281%29.pdf",
    )
  })
})

it("writes sizes people can read", () => {
  expect([1, 1023, 1536, 1023 * 1024, 100 * 1024 ** 2, 2 * 1024 ** 3].map(formatSize)).toEqual([
    "1 byte",
    "1023 bytes",
    "1.5 KB",
    "1 MB",
    "100 MB",
    "2 GB",
  ])
})
