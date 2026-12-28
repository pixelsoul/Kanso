import { randomBytes, randomUUID } from "node:crypto"
import { mkdtempSync } from "node:fs"
import { rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import { Readable } from "node:stream"
import { buffer } from "node:stream/consumers"
import { afterAll, describe, expect, it, vi } from "vitest"
import { folderStore } from "@/features/attachments/storage/folder-store"
import { s3Store } from "@/features/attachments/storage/s3-store"
import { NotFoundError } from "@/lib/errors"
import { startFakeS3 } from "./fake-s3"

const folder = mkdtempSync(path.join(tmpdir(), "file-stores-test-"))
const s3 = await startFakeS3()
afterAll(async () => {
  s3.stop()
  await rm(folder, { recursive: true })
})

// Large files take a while when all the other tests start at the same time.
vi.setConfig({ testTimeout: 30_000 })

const stores = {
  folder: folderStore(path.join(folder, "made", "when needed")),
  S3: s3Store({
    bucket: "files",
    region: "us-east-1",
    endpoint: s3.endpoint,
    accessKeyId: "test",
    secretAccessKey: "test",
  }),
}

// S3 gets files over 5 MB in parts.
const LARGE = 12 * 1024 * 1024

function inChunks(content: Buffer) {
  const size = 64 * 1024
  return Readable.from(
    (function* () {
      for (let start = 0; start < content.length; start += size) {
        yield content.subarray(start, start + size)
      }
    })(),
    { objectMode: false },
  )
}

describe.each(Object.entries(stores))("keeping files in %s", (_name, store) => {
  it.each([5, LARGE])("gives back a file of %i bytes, whole or a part of it", async (size) => {
    const id = randomUUID()
    const content = randomBytes(size)
    await store.save(id, inChunks(content))

    expect(content.equals(await buffer(await store.read(id, null)))).toBe(true)
    const range = { start: 1, end: size - 2 }
    expect(content.subarray(1, -1).equals(await buffer(await store.read(id, range)))).toBe(true)
  })

  it("deletes a file, and doesn't mind when it is already gone", async () => {
    const id = randomUUID()
    await store.save(id, inChunks(randomBytes(5)))
    await store.remove(id)
    await store.remove(id)
    await expect(store.read(id, null)).rejects.toThrow(NotFoundError)
  })
})

it("throws away what S3 already got when a file breaks off", async () => {
  const objectsBefore = s3.objects.size
  const breaksOff = Readable.from(
    (function* () {
      yield* inChunkList(randomBytes(LARGE))
      throw new Error("connection lost")
    })(),
    { objectMode: false },
  )
  await expect(stores.S3.save(randomUUID(), breaksOff)).rejects.toThrow("connection lost")
  expect(s3.objects.size).toBe(objectsBefore)
  expect(s3.unfinished.size).toBe(0)
})

const inChunkList = (content: Buffer) =>
  Array.from({ length: 12 }, (_, index) =>
    content.subarray((index * LARGE) / 12, ((index + 1) * LARGE) / 12),
  )
