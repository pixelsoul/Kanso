import type { Mail } from "./send"

const TIMEOUT_MS = 20_000

export async function sendWithResend(apiKey: string | null, { from, ...mail }: Mail) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    // These characters would end the name early.
    body: JSON.stringify({
      ...mail,
      from: `${from.name.replace(/[<>"\\,;]/g, "")} <${from.address}>`,
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  if (response.ok) return
  const problem = await response.json().catch(() => null)
  throw new Error(problem?.message ?? `Resend answered with status ${response.status}.`)
}
