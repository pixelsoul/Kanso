import Link from "next/link"
import type { BoardSummary } from "../queries"
import { BoardProgress } from "./board-progress"

export function BoardTile({ board }: { board: BoardSummary }) {
  return (
    <Link
      href={`/boards/${board.id}`}
      className="grid h-full min-h-40 grid-cols-1 content-between gap-8 rounded-2xl border bg-card p-6 transition-colors hover:bg-muted"
    >
      <span className="truncate text-lg font-medium">{board.name}</span>
      <BoardProgress columns={board.columns} />
    </Link>
  )
}
