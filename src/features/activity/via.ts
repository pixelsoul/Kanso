import { AsyncLocalStorage } from "node:async_hooks"

const storage = new AsyncLocalStorage<string>()

/**
 * Runs something that an app does for a person, so the activity can name the app. This spares every
 * service from passing it on.
 */
export const actVia = <T>(app: string, run: () => Promise<T>) => storage.run(app, run)

/** The app that is acting for someone right now, or null when they do it themselves. */
export const currentVia = () => storage.getStore() ?? null
