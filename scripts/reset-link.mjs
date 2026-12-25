import { randomUUID } from "node:crypto"
import pg from "pg"
import { newResetToken, resetIdentifier, resetUrl } from "../src/features/people/reset-token.ts"

// For when nobody can sign in to make a reset link; see "Forgotten passwords" in README.md.
// Whoever can run this can already read the whole database, so it asks for nothing else.

const email = process.argv[2]?.trim().toLowerCase()
if (!email) {
  console.error("Add the account's email address: node scripts/reset-link.mjs you@example.com")
  process.exit(1)
}

const client = new pg.Client(process.env.DATABASE_URL)
await client.connect()
try {
  const { rows } = await client.query('select id from "user" where lower(email) = $1', [email])
  if (rows.length === 0) {
    console.error(`No account uses ${email}.`)
    process.exitCode = 1
  } else {
    const [{ id }] = rows
    const { token, identifier, expiresAt } = newResetToken()
    await client.query("begin")
    await client.query("delete from verification where value = $1 and identifier like $2", [
      id,
      resetIdentifier("%"),
    ])
    await client.query(
      "insert into verification (id, identifier, value, expires_at) values ($1, $2, $3, $4)",
      [randomUUID(), identifier, id, expiresAt],
    )
    await client.query("commit")
    console.log("Open this link to choose a new password. It works once, for 24 hours:\n")
    console.log(resetUrl(token, process.env.APP_URL || "http://localhost:3000"))
  }
} finally {
  await client.end()
}
