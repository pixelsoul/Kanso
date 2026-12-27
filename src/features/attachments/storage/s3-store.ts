import type { Readable } from "node:stream"
import { DeleteObjectCommand, GetObjectCommand, NoSuchKey, S3Client } from "@aws-sdk/client-s3"
import { Upload } from "@aws-sdk/lib-storage"
import { NotFoundError } from "@/lib/errors"
import type { S3Settings } from "@/lib/s3-settings"
import { type FileStore, MISSING_FILE } from "./file-store"

/** Keeps files in a bucket of Amazon S3 or a service that works the same way. */
export function s3Store({ bucket, region, endpoint, ...credentials }: S3Settings): FileStore {
  const client = new S3Client({
    region,
    endpoint,
    credentials,
    // Other services don't always have an address per bucket, or know Amazon's newer checksums.
    forcePathStyle: endpoint !== undefined,
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
  })
  const object = (id: string) => ({ Bucket: bucket, Key: id })

  return {
    /** In parts, because the size isn't known until the end. An unfinished upload is thrown away. */
    async save(id, content) {
      await new Upload({ client, params: { ...object(id), Body: content } }).done()
    },
    async read(id, range) {
      const Range = range ? `bytes=${range.start}-${range.end}` : undefined
      try {
        const { Body } = await client.send(new GetObjectCommand({ ...object(id), Range }))
        return Body as Readable
      } catch (error) {
        throw error instanceof NoSuchKey ? new NotFoundError(MISSING_FILE) : error
      }
    },
    async remove(id) {
      await client.send(new DeleteObjectCommand(object(id)))
    },
  }
}
