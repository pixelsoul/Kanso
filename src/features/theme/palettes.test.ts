import { readFileSync } from "node:fs"
import { expect, it } from "vitest"
import { PALETTES } from "./palettes"

it("has colors for exactly the palettes on offer", () => {
  const css = readFileSync("src/app/themes.css", "utf8")
  const styled = [...css.matchAll(/\[data-palette="(\w+)"\]/g)].map((match) => match[1])
  expect(styled).toEqual(PALETTES.map((palette) => palette.id))
})
