const globalForJobs = globalThis as unknown as { runningJobs?: Set<string> }

/** Does something again and again for as long as the server runs. It is logged when it fails. */
export function startRepeating(name: string, pauseMs: number, job: () => Promise<unknown>) {
  // Hot reloading runs this again; the one that is running goes on.
  const running = (globalForJobs.runningJobs ??= new Set())
  if (running.has(name)) return
  running.add(name)

  async function run() {
    try {
      await job()
    } catch (error) {
      console.error(`[${name}]`, error)
    }
    // Doesn't keep the server from stopping.
    setTimeout(run, pauseMs).unref()
  }
  void run()
}
