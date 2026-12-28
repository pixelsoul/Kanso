import { toPlainText } from "@/features/rich-text/plain-text"
import { APP_NAME } from "@/lib/app"
import { env } from "@/lib/env"
import { escape } from "./escape"
import { markdownToHtml } from "./markdown-to-html"
import type { Message } from "./message"

const ACCOUNT_PATH = "/account"
const FOOTER = `You can choose which emails ${APP_NAME} sends you`

const link = (path: string) => new URL(path, env.APP_URL).href

export function renderText({
  heading,
  title,
  place,
  text,
  quote,
  button,
  isAboutAccount,
}: Message) {
  const paragraphs = [
    heading,
    [title, place?.join(" / ")].filter(Boolean).join("\n"),
    text,
    quote && toPlainText(quote).replace(/^/gm, "> "),
    `${button.label}: ${link(button.path)}`,
    !isAboutAccount && `--\n${FOOTER}: ${link(ACCOUNT_PATH)}`,
  ]
  return paragraphs.filter(Boolean).join("\n\n")
}

const paragraph = (style: string, text: string | undefined) =>
  text ? `<p style="margin:0;${style}">${escape(text)}</p>` : ""

const quoted = (markdown: string | undefined) =>
  markdown
    ? `<div style="margin-top:20px;padding:2px 0 2px 16px;border-left:3px solid #d4d4d8;overflow-wrap:anywhere">${markdownToHtml(markdown)}</div>`
    : ""

const footer = () =>
  `<p style="max-width:520px;margin:20px auto 0;text-align:center;font-size:13px;color:#71717a">${escape(FOOTER)} <a href="${escape(link(ACCOUNT_PATH))}" style="color:#71717a">in your account</a>.</p>`

/** Mail apps ignore style sheets and most modern CSS, so this is plain on purpose. */
export function renderHtml(message: Message) {
  const { heading, title, place, text, quote, button, isAboutAccount } = message
  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;padding:32px 16px;background:#f4f4f5;color:#27272a;font:16px/1.6 system-ui,sans-serif">
<div style="max-width:520px;margin:0 auto;padding:32px;background:#ffffff;border:1px solid #e4e4e7;border-radius:12px">
${paragraph("font-size:18px;font-weight:600", heading)}
${paragraph("padding-top:20px", title)}
${paragraph("padding-top:2px;font-size:14px;color:#71717a", place?.join(" / "))}
${paragraph("padding-top:20px;overflow-wrap:anywhere", text)}
${quoted(quote)}
<p style="margin:0;padding-top:28px"><a href="${escape(link(button.path))}" style="display:inline-block;padding:10px 18px;border-radius:8px;background:#27272a;color:#ffffff;font-weight:600;text-decoration:none">${escape(button.label)}</a></p>
</div>
${isAboutAccount ? "" : footer()}
</body>
</html>`
}
