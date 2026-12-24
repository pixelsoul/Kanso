/** The largest file that can be imported. Also set in next.config.ts, with room for the request. */
export const MAX_FILE_BYTES = 10 * 1024 * 1024
/** The largest its data can be once unpacked, so a small file can't fill the server's memory. */
export const MAX_DATA_BYTES = 50 * 1024 * 1024
