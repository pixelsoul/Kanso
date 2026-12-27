import { env } from "@/lib/env"

export const maxFileBytes = () => env.MAX_UPLOAD_MB * 1024 * 1024
