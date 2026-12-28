import { useState } from "react"

/** A list of things without an id of their own, with keys that stay with them while it changes. */
export function useKeyedList<T>(initial: T[]) {
  const [items, setItems] = useState(() => initial.map((value, key) => ({ key, value })))
  return {
    items,
    values: items.map(({ value }) => value),
    add: (value: T) =>
      setItems([...items, { key: Math.max(-1, ...items.map(({ key }) => key)) + 1, value }]),
    change: (key: number, value: T) =>
      setItems(items.map((item) => (item.key === key ? { key, value } : item))),
    remove: (key: number) => setItems(items.filter((item) => item.key !== key)),
  }
}
