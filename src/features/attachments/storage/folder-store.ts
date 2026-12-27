import { createWriteStream } from "node:fs"
import { mkdir, open, rm } from "node:fs/promises"
import path from "node:path"
import { pipeline } from "node:stream/promises"
import { NotFoundError } from "@/lib/errors"
import { type FileStore, MISSING_FILE } from "./file-store"

/** Keeps files in a folder on the server. */
export function folderStore(folder: string): FileStore {
  const root = path.resolve(/* turbopackIgnore: true */ folder)
  const pathOf = (id: string) => path.join(root, id)

  return {
    async save(id, content) {
      await mkdir(root, { recursive: true })
      await pipeline(content, createWriteStream(pathOf(id)))
    },
    async read(id, range) {
      const file = await open(pathOf(id)).catch((error) => {
        throw error.code === "ENOENT" ? new NotFoundError(MISSING_FILE) : error
      })
      return file.createReadStream(range ?? {})
    },
    remove: (id) => rm(pathOf(id), { force: true }),
  }
}
