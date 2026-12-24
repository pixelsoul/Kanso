import { spawn } from "node:child_process"
import { createRequire } from "node:module"
import { startDevDatabase } from "./dev-db.mjs"

// "npm run dev": the development database and Next.js together. Ctrl+C stops both.

const stopDatabase = await startDevDatabase()
const next = createRequire(import.meta.url).resolve("next/dist/bin/next")
const app = spawn(process.execPath, [next, "dev", ...process.argv.slice(2)], { stdio: "inherit" })

app.on("exit", async (code) => {
  await stopDatabase()
  process.exit(code ?? 0)
})
