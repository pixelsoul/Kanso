import { startRepeating } from "@/lib/repeat"
import { runDueAutomations } from "./run-due"

/** Looks for cards whose due date has come. Several servers can do so at once. */
export const startAutomationWorker = () => startRepeating("automations", 60_000, runDueAutomations)
