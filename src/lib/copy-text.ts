/** Whether it worked. */
export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Browsers only offer that on https or localhost, and home servers often use plain http.
    return copyTheOldWay(text)
  }
}

function copyTheOldWay(text: string) {
  let isCopied = false
  function handleCopy(event: ClipboardEvent) {
    event.preventDefault()
    // Before anything else on the page handles it, such as a text editor.
    event.stopImmediatePropagation()
    event.clipboardData?.setData("text/plain", text)
    isCopied = event.clipboardData !== null
  }
  document.addEventListener("copy", handleCopy, { capture: true })
  try {
    return document.execCommand("copy") && isCopied
  } finally {
    document.removeEventListener("copy", handleCopy, { capture: true })
  }
}
