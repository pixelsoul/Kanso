import { randomBytes } from "node:crypto"

// scripts/reset-link.mjs loads this file without a build step, so it can't import other app code.

const VALID_HOURS = 24

/** Better Auth looks for a reset token under this name in the `verification` table. */
const IDENTIFIER_PREFIX = "reset-password:"

export const resetIdentifier = (token: string) => IDENTIFIER_PREFIX + token

export const resetPath = (token: string) => `/reset-password/${token}`

export const resetUrl = (token: string, appUrl: string) => new URL(resetPath(token), appUrl).href

export function newResetToken() {
  const token = randomBytes(32).toString("base64url")
  return {
    token,
    identifier: resetIdentifier(token),
    expiresAt: new Date(Date.now() + VALID_HOURS * 60 * 60 * 1000),
  }
}
