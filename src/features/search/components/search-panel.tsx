"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Command, CommandInput, CommandList } from "@/components/ui/command"
import { MAX_TEXT } from "../request"
import { toGroups } from "../to-groups"
import { useSearchResults } from "../use-search-results"
import { SearchGroups } from "./search-groups"

export function SearchPanel({ onClose }: { onClose: () => void }) {
  const router = useRouter()
  const [input, setInput] = useState("")
  const text = input.trim()
  const { loaded, isLoading } = useSearchResults(text)
  const groups = loaded?.results ? toGroups(loaded.results, loaded.text === "") : []

  // Starts at the first result again whenever new ones arrive.
  const [selection, setSelection] = useState({ in: loaded, value: "" })
  const selected = selection.in === loaded ? selection.value : (groups[0]?.items[0].href ?? "")

  function open(href: string) {
    onClose()
    router.push(href)
  }

  return (
    <Command
      shouldFilter={false}
      // They include Ctrl+K, which closes the window here.
      vimBindings={false}
      label="Search"
      value={selected}
      onValueChange={(value) => setSelection({ in: loaded, value })}
      onKeyDown={(event) => {
        // The results still belong to an earlier text, so this would open the wrong one.
        if (event.key === "Enter" && isLoading) event.preventDefault()
      }}
    >
      <CommandInput
        placeholder="Search cards, boards and projects"
        maxLength={MAX_TEXT}
        value={input}
        onValueChange={setInput}
      />
      <CommandList aria-busy={isLoading}>
        <SearchGroups groups={groups} onOpen={open} />
      </CommandList>
      {loaded && groups.length === 0 && (
        <p role="status" className="px-6 py-10 text-center text-muted-foreground">
          {emptyMessage(loaded)}
        </p>
      )}
    </Command>
  )
}

function emptyMessage({ text, results }: { text: string; results: unknown }) {
  if (!results) return "Search didn't work. Reload the page and try again."
  if (text) return `Nothing found for “${text}”.`
  return "Type to search. Cards and boards you view will show up here."
}
