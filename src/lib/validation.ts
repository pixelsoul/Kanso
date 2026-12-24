import { z } from "zod"

/** Required, trimmed text with readable messages, such as "Name is required." */
export const requiredText = (field: string, max: number) =>
  z
    .string()
    .trim()
    .min(1, `${field} is required.`)
    .max(max, `${field} can be at most ${max} characters.`)

export const isUuid = (value: string) => z.uuid().safeParse(value).success
