/** Runs once before the server takes requests, so upgrading is just starting the new version. */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return
  const { runMigrations } = await import("./db/migrate")
  await runMigrations()
  const { startEmailWorker } = await import("./features/email/worker")
  startEmailWorker()
  const { startAutomationWorker } = await import("./features/automations/worker")
  startAutomationWorker()
}
