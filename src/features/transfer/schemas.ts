import { z } from "zod"
import { MAX_FILE_BYTES } from "./limits"

const file = z.file().max(MAX_FILE_BYTES, "That file is too large to import.")

export const importProjectSchema = z.object({ file })
export const importBoardSchema = z.object({ projectId: z.uuid(), file })
