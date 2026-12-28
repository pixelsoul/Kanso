const ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
}

/** Makes text safe to put in HTML, also inside quotes. */
export const escape = (text: string) => text.replace(/[&<>"']/g, (character) => ENTITIES[character])
