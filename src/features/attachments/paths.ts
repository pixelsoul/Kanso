export const uploadPath = (cardId: string) => `/api/cards/${cardId}/attachments`

export const attachmentPath = (attachmentId: string) => `/api/attachments/${attachmentId}`

/** Saves the file, even one the browser could show. */
export const downloadPath = (attachmentId: string) => `${attachmentPath(attachmentId)}?download`

/** Carries the encoded name of an upload. Other sites can't send it, so they can't upload either. */
export const FILE_NAME_HEADER = "X-File-Name"
