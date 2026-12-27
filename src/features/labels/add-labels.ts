import type { Transaction } from "@/db"
import { label } from "@/db/schema"
import type { LabelColor } from "./colors"

/** Adds the labels the project doesn't have yet by name, and returns the names of those. */
export async function addLabels(
  tx: Transaction,
  projectId: string,
  labels: { name: string; color: LabelColor }[],
) {
  if (labels.length === 0) return []
  const added = await tx
    .insert(label)
    .values(labels.map((fields) => ({ ...fields, projectId })))
    .onConflictDoNothing()
    .returning({ name: label.name })
  return added.map(({ name }) => name)
}
