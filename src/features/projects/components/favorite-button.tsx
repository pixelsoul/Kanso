"use client"

import { Star } from "lucide-react"
import { Hint } from "@/components/shared/hint"
import { Button } from "@/components/ui/button"
import { useAction } from "@/hooks/use-action"
import { cn } from "@/lib/utils"
import { setFavorite } from "../actions"
import type { ProjectSummary } from "../queries"

type FavoriteButtonProps = { project: Pick<ProjectSummary, "id" | "name" | "isFavorite"> }

export function FavoriteButton({ project: { id, name, isFavorite } }: FavoriteButtonProps) {
  const { run, isPending } = useAction(setFavorite)
  return (
    <Hint text={isFavorite ? "Remove from favorites" : "Keep at the top"}>
      <Button
        variant="ghost"
        size="icon"
        className="text-muted-foreground"
        aria-label={`Favorite ${name}`}
        aria-pressed={isFavorite}
        disabled={isPending}
        onClick={() => run({ projectId: id, isFavorite: !isFavorite })}
      >
        <Star className={cn(isFavorite && "fill-amber-400 text-amber-400")} />
      </Button>
    </Hint>
  )
}
