import { closestCenter, type CollisionDetection } from "@dnd-kit/core"

const distanceToRange = (value: number, start: number, end: number) =>
  Math.max(start - value, 0, value - end)

/**
 * The project under the pointer, or the nearest one from the margins and gaps. Projects differ a lot
 * in height, so comparing their middles would mean dragging a long way past a tall one.
 */
export const nearestToPointer: CollisionDetection = (args) => {
  const { pointerCoordinates: pointer, droppableContainers, droppableRects } = args
  // The keyboard has no pointer.
  if (!pointer) return closestCenter(args)

  return droppableContainers
    .flatMap((droppableContainer) => {
      const { id } = droppableContainer
      const rect = droppableRects.get(id)
      if (!rect) return []
      const value = Math.hypot(
        distanceToRange(pointer.x, rect.left, rect.right),
        distanceToRange(pointer.y, rect.top, rect.bottom),
      )
      return [{ id, data: { droppableContainer, value } }]
    })
    .sort((a, b) => a.data.value - b.data.value)
}
