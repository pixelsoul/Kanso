"use client"

import { ArchiveRestore } from "lucide-react"
import Link from "next/link"
import { LocalTime } from "@/components/shared/local-time"
import { Button } from "@/components/ui/button"
import { useArchiving } from "@/features/cards/use-archiving"
import type { ArchivedCardItem } from "../queries"

export function ArchivedCardRow({ card, href }: { card: ArchivedCardItem; href: string }) {
  const { restore, isPending } = useArchiving(card)
  return (
    <li className="flex items-center gap-4 p-5">
      <div className="grid min-w-0 flex-1 gap-1">
        <Link href={href} scroll={false} className="font-medium break-words hover:underline">
          {card.title}
        </Link>
        <p className="flex flex-wrap gap-x-3 text-sm text-muted-foreground">
          <span>{card.code}</span>
          <span>{card.column}</span>
          {card.archivedAt && (
            <span>
              Archived <LocalTime date={card.archivedAt} />
            </span>
          )}
        </p>
      </div>
      <Button variant="outline" disabled={isPending} onClick={() => restore()}>
        <ArchiveRestore /> Restore
      </Button>
    </li>
  )
}
