import { getServerSettings } from "./queries"

/** Who a card this person creates is for, as long as they don't say so themselves. */
export async function defaultAssignee(creatorId: string) {
  const { assignCardsToCreator } = await getServerSettings()
  return assignCardsToCreator ? creatorId : null
}
