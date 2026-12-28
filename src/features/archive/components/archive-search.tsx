import { Search } from "lucide-react"
import Form from "next/form"
import { Input } from "@/components/ui/input"
import { archivePath, TEXT_PARAM } from "../archive-path"

/** Searches when submitted, as the server does the looking. */
export function ArchiveSearch({ boardId, text }: { boardId: string; text?: string }) {
  return (
    <Form
      action={archivePath(boardId)}
      role="search"
      scroll={false}
      className="relative w-full sm:w-72"
    >
      <Search className="absolute top-3 left-3 size-4 text-muted-foreground" />
      <Input
        key={text}
        type="search"
        name={TEXT_PARAM}
        aria-label="Search the archive"
        placeholder="Search the archive"
        className="pl-9"
        defaultValue={text}
      />
    </Form>
  )
}
