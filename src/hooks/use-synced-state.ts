"use client"

import { useState } from "react"

/**
 * Data from the server that can be changed ahead of saving. The server's version takes over again
 * once everything is saved, so an earlier save finishing doesn't briefly undo a later one.
 */
export function useSyncedState<T>(serverValue: T, isSaving: boolean) {
  const [value, setValue] = useState(serverValue)
  const [syncedWith, setSyncedWith] = useState(serverValue)

  if (!isSaving && syncedWith !== serverValue) {
    setSyncedWith(serverValue)
    setValue(serverValue)
  }

  return [value, setValue] as const
}
