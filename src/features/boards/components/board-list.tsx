import type { BoardSummary } from "../queries"
import { BoardTile } from "./board-tile"
import { NewBoardTile } from "./new-board-tile"

type BoardListProps = { projectId: string; boards: BoardSummary[] }

/** A project's boards, ending with a way to add one. */
export function BoardList({ projectId, boards }: BoardListProps) {
  return (
    <ul
      aria-label="Boards"
      className="grid grid-cols-1 gap-5 sm:grid-cols-[repeat(auto-fill,minmax(18rem,1fr))] 2xl:grid-cols-[repeat(auto-fill,minmax(22rem,1fr))]"
    >
      {boards.map((board) => (
        <li key={board.id}>
          <BoardTile board={board} />
        </li>
      ))}
      <li>
        <NewBoardTile projectId={projectId} />
      </li>
    </ul>
  )
}
