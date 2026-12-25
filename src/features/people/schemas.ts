import { z } from "zod"

export const createResetLinkSchema = z.object({ personId: z.string().min(1) })
