import type { LabelColor } from "@/features/labels/colors"
import type { BoardSetup } from "./board-setup"

type Entry = [name: string, color: LabelColor]

/** The last column is where cards are done. */
const setup = (columns: Entry[], labels: Entry[] = []): BoardSetup => ({
  showDescriptions: true,
  columns: columns.map(([name, color], i) => ({ name, color, isDone: i === columns.length - 1 })),
  labels: labels.map(([name, color]) => ({ name, color })),
})

export const BUILT_IN_IDS = ["basic", "features", "bugs", "content"] as const
export type BuiltInId = (typeof BUILT_IN_IDS)[number]

export const DEFAULT_TEMPLATE: BuiltInId = "basic"

/** Templates every server has. */
export const BUILT_IN_TEMPLATES: Record<BuiltInId, { name: string; setup: BoardSetup }> = {
  basic: {
    name: "Basic",
    setup: setup([
      ["To do", "blue"],
      ["In progress", "amber"],
      ["Done", "green"],
    ]),
  },
  features: {
    name: "Features",
    setup: setup(
      [
        ["Ideas", "purple"],
        ["Planned", "blue"],
        ["Building", "amber"],
        ["Testing", "orange"],
        ["Shipped", "green"],
      ],
      [
        ["New feature", "purple"],
        ["Improvement", "blue"],
      ],
    ),
  },
  bugs: {
    name: "Bug tracking",
    setup: setup(
      [
        ["Reported", "red"],
        ["Confirmed", "orange"],
        ["Fixing", "amber"],
        ["Testing", "purple"],
        ["Fixed", "green"],
      ],
      [
        ["Crash", "red"],
        ["Looks wrong", "pink"],
        ["Slow", "amber"],
      ],
    ),
  },
  content: {
    name: "Content planning",
    setup: setup(
      [
        ["Ideas", "purple"],
        ["Writing", "blue"],
        ["Editing", "amber"],
        ["Scheduled", "teal"],
        ["Published", "green"],
      ],
      [
        ["Article", "blue"],
        ["Video", "red"],
        ["Social", "pink"],
      ],
    ),
  },
}

export const isBuiltIn = (id: string): id is BuiltInId => id in BUILT_IN_TEMPLATES
