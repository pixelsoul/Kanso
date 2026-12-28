import { refresh } from "next/cache"
import { z } from "zod"
import { AppError } from "./errors"
import { getSession } from "./session"

export type ActionResult<T> = { ok: true; data: T } | { ok: false; error: string }

const failure = (error: string) => ({ ok: false, error }) as const

/** The input must be valid, and unexpected errors are logged but not shown. */
async function runAction<Schema extends z.ZodType, Result>(
  schema: Schema,
  input: unknown,
  service: (input: z.output<Schema>) => Promise<Result>,
): Promise<ActionResult<Result>> {
  const parsed = schema.safeParse(input)
  if (!parsed.success) return failure(parsed.error.issues[0].message)
  try {
    return { ok: true, data: await service(parsed.data) }
  } catch (error) {
    if (error instanceof AppError) return failure(error.message)
    console.error("[action]", error)
    return failure("Something went wrong. Please try again.")
  }
}

/**
 * Turns a service function into a server action. Every action gets the same treatment: the user
 * must be signed in, and afterwards the page shows the new state.
 */
export function authedAction<Schema extends z.ZodType, Result>(
  schema: Schema,
  service: (userId: string, input: z.output<Schema>) => Promise<Result>,
) {
  return async (input: z.input<Schema>): Promise<ActionResult<Result>> => {
    const session = await getSession()
    if (!session) return failure("Your session has ended. Please sign in again.")

    const result = await runAction(schema, input, (valid) => service(session.user.id, valid))
    if (result.ok) refresh()
    return result
  }
}

/** For the few things people can do without signing in. The service has to check a secret instead. */
export const openAction =
  <Schema extends z.ZodType, Result>(
    schema: Schema,
    service: (input: z.output<Schema>) => Promise<Result>,
  ) =>
  (input: z.input<Schema>) =>
    runAction(schema, input, service)
