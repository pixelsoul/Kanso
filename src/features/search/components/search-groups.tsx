import { Archive, Folder, SquareKanban, StickyNote } from "lucide-react"
import { CommandGroup, CommandItem } from "@/components/ui/command"
import type { SearchGroup, SearchItem } from "../to-groups"

const ICONS = { card: StickyNote, board: SquareKanban, project: Folder }

type SearchGroupsProps = { groups: SearchGroup[]; onOpen: (href: string) => void }

export function SearchGroups({ groups, onOpen }: SearchGroupsProps) {
  return groups.map(({ heading, items }) => (
    <CommandGroup key={heading} heading={heading}>
      {items.map((item) => (
        <CommandItem key={item.href} value={item.href} onSelect={() => onOpen(item.href)}>
          <SearchRow item={item} />
        </CommandItem>
      ))}
    </CommandGroup>
  ))
}

function SearchRow({ item }: { item: SearchItem }) {
  const Icon = item.isArchived ? Archive : ICONS[item.kind]
  return (
    <>
      <Icon className="text-muted-foreground" />
      <div className="grid min-w-0 flex-1 gap-0.5">
        <span className="truncate font-medium">{item.title}</span>
        {item.place && (
          <span className="truncate text-sm text-muted-foreground">
            {item.isArchived && "Archived · "}
            {item.place}
          </span>
        )}
      </div>
      {item.code && <span className="shrink-0 text-sm text-muted-foreground">{item.code}</span>}
    </>
  )
}
