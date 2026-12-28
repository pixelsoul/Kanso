import { AsyncLocalStorage } from "node:async_hooks"

type Acting = { app: string } | "automation"

/** Who acts instead of the person, so not every service has to pass it on. */
const storage = new AsyncLocalStorage<Acting>()

/** Runs something that an app does for a person, so the activity can name the app. */
export const actVia = <T>(app: string, run: () => Promise<T>) => storage.run({ app }, run)

/** Runs something that a rule of a board does, whoever set it off. */
export const actAutomatically = <T>(run: () => Promise<T>) => storage.run("automation", run)

/** The app that is acting for someone right now, or null when they do it themselves. */
export function currentVia() {
  const acting = storage.getStore()
  return typeof acting === "object" ? acting.app : null
}

export const isAutomatic = () => storage.getStore() === "automation"
