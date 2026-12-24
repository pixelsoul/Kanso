import { refresh } from "next/cache"
import { z } from "zod"
import { AppError } from "./errors"
import { getSession } from "./session"

export type ActionResult<T> = { ok: true; data: T } | { ok: false; error: string }

const failure = (error: string) => ({ ok: false, error }) as const

/**
 * Turns a service function into a server action. Every action gets the same treatment: the user
 * must be signed in, the input must be valid, and unexpected errors are logged but not shown.
 */
export function authedAction<Schema extends z.ZodType, Result>(
  schema: Schema,
  service: (userId: string, input: z.output<Schema>) => Promise<Result>,
) {
  return async (input: z.input<Schema>): Promise<ActionResult<Result>> => {
    const session = await getSession()
    if (!session) return failure("Your session has ended. Please sign in again.")

    const parsed = schema.safeParse(input)
    if (!parsed.success) return failure(parsed.error.issues[0].message)

    try {
      const data = await service(session.user.id, parsed.data)
      refresh()
      return { ok: true, data }
    } catch (error) {
      if (error instanceof AppError) return failure(error.message)
      console.error("[action]", error)
      return failure("Something went wrong. Please try again.")
    }
  }
}
