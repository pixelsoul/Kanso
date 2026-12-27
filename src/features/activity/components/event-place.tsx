import Link from "next/link"
import { cardPath } from "@/features/cards/card-path"
import type { ActivityEntry } from "../queries"

const LINK = "hover:text-foreground hover:underline"

type EventPlaceProps = { entry: ActivityEntry; projectKey: string }

/** The card and board something happened to, linked while they exist. */
export function EventPlace({ entry, projectKey }: EventPlaceProps) {
  const { board, boardId, boardName, card, cardId, cardNumber, cardTitle } = entry
  if (!boardId) return null
  const code = `${projectKey}-${cardNumber}`

  return (
    <p className="text-sm break-words text-muted-foreground">
      {cardId && (
        <>
          {card ? (
            <Link href={cardPath(boardId, cardId)} className={LINK}>
              {code} {card.title}
            </Link>
          ) : (
            <>
              {code} {cardTitle} (deleted)
            </>
          )}
          <span aria-hidden className="mx-2">
            ·
          </span>
        </>
      )}
      {board ? (
        <Link href={`/boards/${boardId}`} className={LINK}>
          {board.name}
        </Link>
      ) : (
        <>{boardName} (deleted)</>
      )}
    </p>
  )
}
