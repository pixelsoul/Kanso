import { symmetricDecrypt, symmetricEncrypt } from "better-auth/crypto"
import { env } from "@/lib/env"
import { AppError } from "@/lib/errors"

/** Keeps the password out of database backups. */
export const encryptSecret = (data: string) =>
  symmetricEncrypt({ key: env.BETTER_AUTH_SECRET, data })

export async function decryptSecret(data: string) {
  try {
    return await symmetricDecrypt({ key: env.BETTER_AUTH_SECRET, data })
  } catch {
    // It was encrypted with another BETTER_AUTH_SECRET.
    throw new AppError("The saved password or API key can't be read any more. Enter it again.")
  }
}
