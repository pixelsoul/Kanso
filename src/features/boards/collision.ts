import {
  closestCenter,
  closestCorners,
  pointerWithin,
  type CollisionDetection,
} from "@dnd-kit/core"

export type DragData = { type: "column" } | { type: "card"; columnId: string }

/**
 * Columns only collide with columns. For cards, the column under the pointer is picked first and
 * then the nearest card in it; otherwise tall neighbouring columns would win over empty ones.
 */
export const boardCollision: CollisionDetection = (args) => {
  const dataOf = (container: (typeof args.droppableContainers)[number]) =>
    container.data.current as DragData | undefined
  const columns = {
    ...args,
    droppableContainers: args.droppableContainers.filter((c) => dataOf(c)?.type === "column"),
  }
  if ((args.active.data.current as DragData | undefined)?.type === "column") {
    return closestCenter(columns)
  }

  const [column] = [...pointerWithin(columns), ...closestCorners(columns)]
  if (!column) return []
  const cards = args.droppableContainers.filter((container) => {
    const data = dataOf(container)
    return data?.type === "card" && data.columnId === column.id
  })
  return cards.length > 0 ? closestCorners({ ...args, droppableContainers: cards }) : [column]
}
