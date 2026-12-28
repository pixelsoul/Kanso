import { deliverEmails } from "./deliver"

const PAUSE_MS = 10_000

const globalForWorker = globalThis as unknown as { isEmailWorkerRunning?: boolean }

/** Looks for emails to send for as long as the server runs. Several servers can do so at once. */
export function startEmailWorker() {
  if (globalForWorker.isEmailWorkerRunning) return
  globalForWorker.isEmailWorkerRunning = true

  async function run() {
    try {
      await deliverEmails()
    } catch (error) {
      console.error("[email]", error)
    }
    // Doesn't keep the server from stopping.
    setTimeout(run, PAUSE_MS).unref()
  }
  void run()
}
