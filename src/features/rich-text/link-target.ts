/** What someone typed as the address of a link. People leave out the https:// of websites. */
export function toLinkTarget(typed: string) {
  const address = typed.trim()
  if (!address) return null
  if (/^(https?:\/\/|mailto:)/i.test(address)) return address
  // Never `javascript:` or the like, which would run when clicked.
  if (/^[a-z][a-z\d+.-]*:(?!\d)/i.test(address)) return null
  return /^[^\s/@]+@[^\s/@]+$/.test(address) ? `mailto:${address}` : `https://${address}`
}
