import type { LabelColor } from "@/features/labels/colors"

/**
 * What a new board starts with. Templates store this, so keep reading the earlier ones when
 * changing it.
 */
export type BoardSetup = {
  showDescriptions: boolean
  columns: { name: string; color: LabelColor; isDone: boolean }[]
  /** Added to the project, unless it already has one with the same name. */
  labels: { name: string; color: LabelColor }[]
}
