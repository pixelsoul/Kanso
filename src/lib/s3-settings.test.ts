import { expect, it } from "vitest"
import { z } from "zod"
import { readS3Settings, s3Fields } from "./s3-settings"

const schema = z.object(s3Fields).transform(readS3Settings)
const REQUIRED = { S3_BUCKET: "files", S3_ACCESS_KEY_ID: "id", S3_SECRET_ACCESS_KEY: "secret" }

it("uses S3 only when it is set up", () => {
  expect(schema.parse({})).toBeNull()
  expect(schema.parse({ S3_BUCKET: "", S3_ENDPOINT: "", S3_REGION: "" })).toBeNull()
  expect(schema.parse({ ...REQUIRED, S3_ENDPOINT: "" })).toEqual({
    bucket: "files",
    accessKeyId: "id",
    secretAccessKey: "secret",
    region: "us-east-1",
    endpoint: undefined,
  })
})

it("refuses settings that are only partly filled in or wrong", () => {
  const { error } = schema.safeParse({ S3_BUCKET: "files", S3_ACCESS_KEY_ID: "id" })
  expect(error?.issues.map((issue) => issue.path)).toEqual([["S3_SECRET_ACCESS_KEY"]])
  expect(schema.safeParse({ S3_REGION: "auto" }).success).toBe(false)
  expect(schema.safeParse({ ...REQUIRED, S3_ENDPOINT: "minio:9000" }).success).toBe(false)
})
