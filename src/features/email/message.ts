/** What an email says. How it looks is up to `render.ts`. */
export type Message = {
  /** What happened, in one sentence. */
  heading: string
  /** What it happened to, such as the title of a card. */
  title?: string
  /** Where that is, from large to small. */
  place?: string[]
  /** What else there is to say. */
  text?: string
  /** What someone wrote, in Markdown. */
  quote?: string
  button: { label: string; path: string }
  /** About their account, so not something they can turn off. */
  isAboutAccount?: boolean
}

export const subjectOf = ({ heading, title }: Message) =>
  // A subject is a single line.
  (title ? `${heading}: ${title}` : heading).replace(/\s+/g, " ")
