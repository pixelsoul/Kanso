import { notFound } from "next/navigation"
import { NotFoundError } from "./errors"
import { isUuid } from "./validation"

/** Runs an access check for a page and shows the 404 page when it fails or the id is malformed. */
export async function orNotFound<T>(id: string, check: () => Promise<T>): Promise<T> {
  if (!isUuid(id)) notFound()
  try {
    return await check()
  } catch (error) {
    if (error instanceof NotFoundError) notFound()
    throw error
  }
}
