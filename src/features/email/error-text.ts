const MAX_LENGTH = 500

/** What a mail server or service answered, for admins. */
export const errorText = (error: unknown) =>
  (error instanceof Error && error.message ? error.message : "Unknown error").slice(0, MAX_LENGTH)
