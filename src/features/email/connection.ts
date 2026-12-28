export const ENCRYPTIONS = ["starttls", "tls", "none"] as const
export type Encryption = (typeof ENCRYPTIONS)[number]

/** What reaches the service that sends the emails, apart from its password or API key. */
export type Connection =
  | { provider: "resend" }
  | {
      provider: "smtp"
      host: string
      port: number
      encryption: Encryption
      /** Empty for mail servers that don't ask for one. */
      username: string
    }

export type Provider = Connection["provider"]

/** Whether a saved password was meant for this connection too. */
export function isSameAccount(a: Connection, b: Connection) {
  if (a.provider !== "smtp" || b.provider !== "smtp") return a.provider === b.provider
  return a.host === b.host && a.port === b.port && a.username === b.username
}
