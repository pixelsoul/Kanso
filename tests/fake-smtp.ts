import { createServer, type AddressInfo, type Socket } from "node:net"

/** Just enough of a mail server to take emails in. It has one account: user "kanso", password "right". */
export async function startFakeSmtp() {
  const received: { from: string; to: string; content: string }[] = []
  const login = Buffer.from("\0kanso\0right").toString("base64")

  const server = createServer((socket: Socket) => {
    let buffer = ""
    let mail = { from: "", to: "", content: "" }
    let isContent = false
    const say = (line: string) => socket.write(`${line}\r\n`)
    say("220 fake ready")
    socket.on("error", () => {})
    socket.on("data", (chunk) => {
      buffer += chunk
      while (true) {
        const end = isContent ? "\r\n.\r\n" : "\r\n"
        const at = buffer.indexOf(end)
        if (at < 0) return
        const line = buffer.slice(0, at)
        buffer = buffer.slice(at + end.length)
        if (isContent) {
          received.push({ ...mail, content: line })
          isContent = false
          say("250 taken")
        } else if (/^EHLO/i.test(line)) say("250-fake\r\n250 AUTH PLAIN")
        else if (/^AUTH PLAIN/i.test(line)) {
          say(line.endsWith(login) ? "235 welcome" : "535 wrong password")
        } else if (/^MAIL FROM/i.test(line)) {
          mail = { from: line, to: "", content: "" }
          say("250 ok")
        } else if (/^RCPT TO/i.test(line)) {
          mail.to = line
          say("250 ok")
        } else if (/^DATA/i.test(line)) {
          isContent = true
          say("354 go on")
        } else if (/^QUIT/i.test(line)) {
          say("221 bye")
          socket.end()
        } else if (/^STARTTLS/i.test(line)) say("502 not here")
        else say("250 ok")
      }
    })
  })
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve))
  return { port: (server.address() as AddressInfo).port, received, stop: () => server.close() }
}
