import { createTransport } from "nodemailer"
import type { Connection } from "./connection"
import type { Mail } from "./send"

const SECOND = 1000

export async function sendWithSmtp(
  connection: Extract<Connection, { provider: "smtp" }>,
  password: string | null,
  { from, ...mail }: Mail,
) {
  const { host, port, encryption, username } = connection
  const transport = createTransport({
    host,
    port,
    secure: encryption === "tls",
    // Without this, a password could go out unencrypted when a server doesn't offer encryption.
    requireTLS: encryption === "starttls",
    ignoreTLS: encryption === "none",
    auth: username ? { user: username, pass: password ?? "" } : undefined,
    dnsTimeout: 10 * SECOND,
    connectionTimeout: 10 * SECOND,
    greetingTimeout: 10 * SECOND,
    socketTimeout: 20 * SECOND,
  })
  await transport.sendMail({ ...mail, from: { name: from.name, address: from.address } })
}
