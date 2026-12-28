import { z } from "zod"
import { isTimeZone } from "@/lib/time-zone"

export const updateServerSettingsSchema = z
  .object({
    assignCardsToCreator: z.boolean(),
    timeZone: z.string().max(100).refine(isTimeZone, "Unknown time zone."),
  })
  .partial()
