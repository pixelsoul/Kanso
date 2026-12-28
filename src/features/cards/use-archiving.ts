import { toast } from "sonner"
import { useAction } from "@/hooks/use-action"
import { setCardArchived } from "./actions"

/** Archives or restores a card, and says so. */
export function useArchiving({ id: cardId, title }: { id: string; title: string }) {
  const { run, isPending } = useAction(setCardArchived)
  const restore = (onSuccess?: () => void) =>
    run(
      { cardId, isArchived: false },
      {
        onSuccess: () => {
          toast.success(`"${title}" is back on the board.`)
          onSuccess?.()
        },
      },
    )
  const archive = (onSuccess?: () => void) =>
    run(
      { cardId, isArchived: true },
      {
        onSuccess: () => {
          toast.success(`"${title}" is archived.`, {
            action: { label: "Undo", onClick: () => restore() },
          })
          onSuccess?.()
        },
      },
    )
  return { archive, restore, isPending }
}
