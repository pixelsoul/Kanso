import type { Readable } from "node:stream"
import type { ByteRange } from "../byte-range"

/**
 * A place that keeps files, each under the id of its attachment. The names people gave them are in
 * the database, so they never decide where a file goes.
 */
export type FileStore = {
  /** Leaves nothing behind, or something `remove` can clean up, when the content breaks off. */
  save(id: string, content: Readable): Promise<void>
  /** Fails with a NotFoundError when the file isn't there. */
  read(id: string, range: ByteRange | null): Promise<Readable>
  /** Fine when there is no such file. */
  remove(id: string): Promise<void>
}

/** Happens after switching to another place without copying the files, or restoring only part of a backup. */
export const MISSING_FILE = "File"
