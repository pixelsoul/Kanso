import { z } from "zod"
import { readS3Settings, s3Fields } from "./s3-settings"

const flag = z
  .enum(["true", "false"])
  .default("false")
  .transform((value) => value === "true")

const settingsSchema = z.object({
  DATABASE_URL: z.string().min(1),
  BETTER_AUTH_SECRET: z.string().min(32, "must be at least 32 characters"),
  /** The address people type into their browser. */
  APP_URL: z.url().default("http://localhost:3000"),
  /** Other addresses the app is reached at, separated by commas. */
  TRUSTED_ORIGINS: z
    .string()
    .default("")
    .transform((value) =>
      value
        .split(",")
        .map((origin) => origin.trim())
        .filter(Boolean),
    ),
  DISABLE_SIGNUPS: flag,
  /** Where attachments are kept, unless S3 is set up. */
  UPLOADS_DIR: z.string().min(1).default("uploads"),
  /** How large one attachment can be. */
  MAX_UPLOAD_MB: z.coerce.number().int().positive().default(100),
  ...s3Fields,
})

const envSchema = settingsSchema.transform((settings, context) => ({
  ...settings,
  /** Where attachments are kept instead of on this server, or null. */
  S3: readS3Settings(settings, context),
}))

const parsed = envSchema.safeParse(process.env)
if (!parsed.success) {
  throw new Error(`Invalid environment variables:\n${z.prettifyError(parsed.error)}`)
}

export const env = parsed.data
