/** An error whose message is safe and useful to show to the person using the app. */
export class AppError extends Error {}

/** Used both when something is missing and when the user may not see it, so neither is revealed. */
export class NotFoundError extends AppError {
  constructor(what: string) {
    super(`${what} not found.`)
  }
}

const UNIQUE_VIOLATION = "23505"

export function isUniqueViolation(error: unknown): boolean {
  if (typeof error !== "object" || error === null) return false
  if ("code" in error && error.code === UNIQUE_VIOLATION) return true
  return "cause" in error && isUniqueViolation(error.cause)
}
