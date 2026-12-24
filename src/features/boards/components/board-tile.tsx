import Link from "next/link"
import type { BoardSummary } from "../queries"
import { BoardPreview } from "./board-preview"

export function BoardTile({ board }: { board: BoardSummary }) {
  const openCards = board.columns
    .filter((column) => !column.isDone)
    .reduce((sum, column) => sum + column.cardCount, 0)

  return (
    <Link
      href={`/boards/${board.id}`}
      className="grid h-full grid-cols-1 content-start gap-4 rounded-xl border bg-background p-4 transition-colors hover:bg-muted"
    >
      <BoardPreview columns={board.columns} />
      <span className="grid grid-cols-1 gap-0.5 px-1 pb-1">
        <span className="truncate font-medium">{board.name}</span>
        <span className="text-xs text-muted-foreground">
          {openCards === 0 ? "No" : openCards} open {openCards === 1 ? "card" : "cards"}
        </span>
      </span>
    </Link>
  )
}
