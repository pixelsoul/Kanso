import { existsSync } from "node:fs"
import { connect } from "node:net"
import EmbeddedPostgres from "embedded-postgres"

// A PostgreSQL server for development, so neither Docker nor an installed database is needed.
// Its data stays in .dev-db; delete that folder to start over.

const DATA_DIR = ".dev-db"
const NAME = "kanban"
const PORT = 5433

function isRunning() {
  return new Promise((resolve) => {
    const socket = connect(PORT, "localhost")
    socket.once("connect", () => resolve(true)).once("error", () => resolve(false))
    socket.once("connect", () => socket.destroy())
  })
}

/** Starts the database, or uses the one already running. Returns a function that stops it. */
export async function startDevDatabase() {
  if (await isRunning()) {
    console.log(`Using the database already running on port ${PORT}.`)
    return async () => {}
  }

  const log = []
  const server = new EmbeddedPostgres({
    databaseDir: DATA_DIR,
    user: NAME,
    password: NAME,
    port: PORT,
    persistent: true,
    initdbFlags: ["--encoding=UTF8", "--locale=C"],
    postgresFlags: ["-c", "listen_addresses=localhost"],
    onLog: (message) => log.push(message),
    onError: (message) => log.push(message),
  })
  try {
    const isNew = !existsSync(`${DATA_DIR}/PG_VERSION`)
    if (isNew) await server.initialise()
    await server.start()
    if (isNew) await server.createDatabase(NAME)
  } catch (error) {
    console.error(log.join("\n"))
    throw new Error("The development database didn't start; see its log above.", { cause: error })
  }
  console.log(`Development database ready on port ${PORT}.`)
  return () => server.stop()
}
