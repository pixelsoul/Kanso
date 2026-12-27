/** Tells the browser whether to show or save a file, and under which name. Works for any language. */
export function contentDisposition(type: "inline" | "attachment", name: string) {
  const encoded = encodeURIComponent(name.toWellFormed()).replace(
    /['()*]/g,
    (character) => `%${character.charCodeAt(0).toString(16).toUpperCase()}`,
  )
  return `${type}; filename*=UTF-8''${encoded}`
}
