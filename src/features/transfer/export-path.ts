import type { Content, Transfer } from "./format"

export const exportPath = (kind: Transfer["kind"], id: string, content: Content) =>
  `/api/export/${kind}/${id}?content=${content}`

/** Such as "home-lab-template.json" or "home-lab-2026-12-24.zip". */
export function fileName(name: string, content: Content, extension: string, now = new Date()) {
  const slug = name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "export"
  return `${slug}-${content === "template" ? content : now.toISOString().slice(0, 10)}.${extension}`
}
