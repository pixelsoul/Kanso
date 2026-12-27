import { z } from "zod"

export const updateServerSettingsSchema = z.object({ assignCardsToCreator: z.boolean() }).partial()
