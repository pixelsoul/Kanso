import { startRepeating } from "@/lib/repeat"
import { runTimedAutomations } from "./run-timed"

/** Looks for cards whose time has come. Several servers can do so at once. */
export const startAutomationWorker = () =>
  startRepeating("automations", 60_000, runTimedAutomations)
