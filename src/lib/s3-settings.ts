import { z } from "zod"

/** Docker Compose passes settings nobody filled in as empty text. */
const optional = <Schema extends z.ZodType>(schema: Schema) =>
  z.preprocess((value) => value || undefined, schema.optional())

export const s3Fields = {
  S3_BUCKET: optional(z.string()),
  S3_ACCESS_KEY_ID: optional(z.string()),
  S3_SECRET_ACCESS_KEY: optional(z.string()),
  S3_REGION: optional(z.string()),
  /** Only for services other than Amazon's own. */
  S3_ENDPOINT: optional(z.url({ protocol: /^https?$/ })),
}

export type S3Settings = {
  bucket: string
  accessKeyId: string
  secretAccessKey: string
  region: string
  endpoint?: string
}

const REQUIRED = ["S3_BUCKET", "S3_ACCESS_KEY_ID", "S3_SECRET_ACCESS_KEY"] as const

/**
 * Null when S3 isn't used. Refuses settings that are only partly filled in: files would quietly go
 * to the folder instead, and be out of reach once the mistake is fixed.
 */
export function readS3Settings(
  fields: z.output<z.ZodObject<typeof s3Fields>>,
  context: z.RefinementCtx,
): S3Settings | null {
  if (Object.keys(s3Fields).every((name) => !fields[name as keyof typeof s3Fields])) return null

  const { S3_BUCKET, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY, S3_REGION, S3_ENDPOINT } = fields
  if (!S3_BUCKET || !S3_ACCESS_KEY_ID || !S3_SECRET_ACCESS_KEY) {
    for (const name of REQUIRED.filter((name) => !fields[name])) {
      context.addIssue({ code: "custom", path: [name], message: "is needed to use S3" })
    }
    return z.NEVER
  }
  return {
    bucket: S3_BUCKET,
    accessKeyId: S3_ACCESS_KEY_ID,
    secretAccessKey: S3_SECRET_ACCESS_KEY,
    region: S3_REGION ?? "us-east-1",
    endpoint: S3_ENDPOINT,
  }
}
