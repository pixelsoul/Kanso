import { useEffect, useState } from "react"
import type { SearchResults } from "./queries"
import { searchUrl } from "./request"
import { readViewed, type Viewed } from "./viewed"

const TYPING_PAUSE_MS = 150

type Loaded = { text: string; results: SearchResults | null }

/** Keeps the last results until the next ones are there. Results are null if it didn't work. */
export function useSearchResults(text: string) {
  const [loaded, setLoaded] = useState<Loaded | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    const timer = setTimeout(
      async () => {
        const results = await load(text, controller.signal)
        if (!controller.signal.aborted) setLoaded({ text, results })
      },
      text ? TYPING_PAUSE_MS : 0,
    )
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [text])

  return { loaded, isLoading: loaded?.text !== text }
}

async function load(text: string, signal: AbortSignal): Promise<SearchResults | null> {
  try {
    const response = await fetch(searchUrl(text, otherPages(readViewed())), { signal })
    return response.ok ? await response.json() : null
  } catch {
    return null
  }
}

/** What is on screen already needs no link. */
function otherPages({ cards, boards }: Viewed): Viewed {
  const isElsewhere = (id: string) => !window.location.href.includes(id)
  return { cards: cards.filter(isElsewhere), boards: boards.filter(isElsewhere) }
}
