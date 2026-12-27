import { Readable } from "node:stream"
import type { ReadableStream as NodeReadableStream } from "node:stream/web"
import { env } from "@/lib/env"
import type { ByteRange } from "../byte-range"
import type { FileStore } from "./file-store"
import { folderStore } from "./folder-store"

let store: Promise<FileStore> | undefined

/** Where the settings say files go. Servers that don't use S3 don't load its library. */
const getStore = () => (store ??= openStore())

async function openStore() {
  if (!env.S3) return folderStore(env.UPLOADS_DIR)
  const { s3Store } = await import("./s3-store")
  return s3Store(env.S3)
}

type SizeLimit = { bytes: number; error: () => Error }

/** Passes a file on as it comes in, without holding it in memory, and returns its size. */
export async function saveFile(id: string, body: ReadableStream<Uint8Array>, limit: SizeLimit) {
  let size = 0
  async function* measure() {
    for await (const chunk of body as NodeReadableStream<Uint8Array>) {
      size += chunk.length
      if (size > limit.bytes) throw limit.error()
      yield chunk
    }
  }

  const content = Readable.from(measure(), { objectMode: false })
  try {
    await (await getStore()).save(id, content)
  } catch (error) {
    // Stops reading when it was the store that failed.
    content.destroy()
    await deleteFiles([id])
    throw error
  }
  return size
}

export async function readFile(id: string, range: ByteRange | null) {
  const content = await (await getStore()).read(id, range)
  return Readable.toWeb(content) as ReadableStream<Uint8Array>
}

/** A file that can't be deleted only takes up space, so it is logged and doesn't stop the user. */
export async function deleteFiles(ids: string[]) {
  const { remove } = await getStore()
  const results = await Promise.allSettled(ids.map(remove))
  for (const result of results) {
    if (result.status === "rejected") console.error("[attachments]", result.reason)
  }
}
