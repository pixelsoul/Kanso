export const CARD_PARAM = "card"

/** The board with this card open. */
export const cardPath = (boardId: string, cardId: string) =>
  `/boards/${boardId}?${CARD_PARAM}=${cardId}`
