"use client"

import { useSyncExternalStore } from "react"
import { format } from "date-fns"

const subscribe = () => () => {}
const getToday = () => format(new Date(), "yyyy-MM-dd")

/**
 * Today in the browser's time zone, like 2027-01-31. It is null while the page is rendered on the
 * server, whose time zone may differ.
 */
export const useToday = () => useSyncExternalStore(subscribe, getToday, () => null)
