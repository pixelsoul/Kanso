import { FILE_NAME_HEADER, uploadPath } from "./paths"

/** Rejects with a message to show. Uses an older browser feature, as `fetch` can't report progress. */
export function uploadFile(cardId: string, file: File, onProgress: (percent: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const request = new XMLHttpRequest()
    request.open("POST", uploadPath(cardId))
    request.setRequestHeader(FILE_NAME_HEADER, encodeURIComponent(file.name.toWellFormed()))
    request.upload.onprogress = ({ loaded, total }) =>
      onProgress(total > 0 ? Math.round((loaded / total) * 100) : 0)
    request.onload = () => (request.status === 201 ? resolve() : reject(new Error(reason(request))))
    request.onerror = () => reject(new Error("Couldn't reach the server. Please try again."))
    request.send(file)
  })
}

function reason({ status, responseText }: XMLHttpRequest) {
  try {
    const { error } = JSON.parse(responseText)
    if (typeof error === "string") return error
  } catch {
    // Not from this app, but from a proxy in front of it.
  }
  return status === 413
    ? "That file is too large for this server."
    : "Something went wrong. Please try again."
}
