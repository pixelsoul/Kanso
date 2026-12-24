import { describe, expect, it } from "vitest"
import { photoType } from "./photo"

const bytes = (text: string) => Uint8Array.from(text, (character) => character.charCodeAt(0))

describe("photoType", () => {
  it.each([
    ["RIFF\0\0\0\0WEBPVP8 ", "image/webp"],
    ["\x89PNG\r\n\x1a\n\0\0", "image/png"],
    ["RIFF\0\0\0\0WAVEfmt ", null],
    ["<svg onload=alert(1)>", null],
    ["<!doctype html>", null],
    ["", null],
  ])("recognizes %j as %s", (content, type) => {
    expect(photoType(bytes(content))).toBe(type)
  })
})
