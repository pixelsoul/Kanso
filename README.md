# Kanso

A calm Kanban board that you host yourself, for your own projects or a small team.

<picture>
  <source media="(prefers-color-scheme: light)" srcset="docs/images/board-light.webp">
  <img alt="A board with columns, and cards with labels, due dates and assignees" src="docs/images/board-dark.webp">
</picture>

> [!NOTE]
> Kanso is an early version and a hobby project. It has automated tests, but things can still
> change, and nobody outside the project has reviewed its security. Keep
> [backups](#run-it-with-docker), and read [SECURITY.md](SECURITY.md) before you put it on the internet.

## What it does

- **Boards** you arrange by dragging, with colored columns, labels, priorities, due dates and subtasks
- **Cards** with formatted text, code snippets, comments and attached files
- **Projects** that hold boards with the same labels, shared through an invite link, with a log of who
  did what
- **[Search](#search)** across everything with Ctrl+K, and [right-click menus](#right-click-menus)
- **[Calendar](#calendar)** of all due dates, which your own calendar app can subscribe to
- **[Automations](#automations)**, such as "when a card moves to Review, assign it to Anna"
- **[Statistics](#statistics)**, [board templates](#board-templates), an [archive](#archive), and
  [export and import](#export-and-import)
- **[Email](#email)** notifications through your own mail server, if you want them
- **[AI apps](#ai-apps)** such as Claude can work with your boards, if you let them
- **Themes**, each light and dark

| | |
| --- | --- |
| ![An open card with its description, subtasks and details](docs/images/card.webp) | ![The calendar with due dates](docs/images/calendar.webp) |
| ![Search results for "repair"](docs/images/search.webp) | <picture><source media="(prefers-color-scheme: light)" srcset="docs/images/board-dark.webp"><img alt="The same board in the other mode" src="docs/images/board-light.webp"></picture> |

## Run it with Docker

1. Copy `.env.example` to `.env`, then set `BETTER_AUTH_SECRET`, `POSTGRES_PASSWORD` and `APP_URL`.
   `APP_URL` must match the address in your browser, or signing in is refused.
2. Run `docker compose up -d --build`.
3. Open the address and create your account. Then set `DISABLE_SIGNUPS=true` and run
   `docker compose up -d` again if nobody else should sign up.

To update, get the new code and repeat step 2. Database changes are applied on start.

To back up, save both the database and the files people attached to cards:

```
docker compose exec kanban-db pg_dump -U kanban kanban > backup.sql
docker compose cp app:/app/uploads ./uploads-backup
```

If you keep files in S3, back up the bucket instead of the second command.

## Run it with Dokploy

1. Create a **Compose** service of type **Docker Compose**, choose this repository and its `main`
   branch, and set the compose path to `./compose.yaml`.
2. Under **Environment**, set `BETTER_AUTH_SECRET`, `POSTGRES_PASSWORD`, `APP_URL` and `PORT`.
   Dokploy's own panel uses port 3000, so pick another one, such as `3010`.
3. Deploy, then open `APP_URL`.

To use a domain, add it under **Domains** for the service `app` with container port `3000`, set
`APP_URL` to that address, and deploy again.

The database comes with the compose file. Choose `POSTGRES_PASSWORD` before the first deploy:
changing it later doesn't change the password of a database that already exists.

## Share a project

In a project's **Settings**, an admin can create an invite link under **Members** and send it to
people. It works for 7 days, starts with `APP_URL`, and lets anyone who has it join. People without
an account can create one on the way, unless `DISABLE_SIGNUPS` is `true`.

## Search

**Search** in the sidebar, or Ctrl+K (Cmd+K on a Mac) on any page, finds cards, boards and projects you
are a member of. It looks in titles, descriptions and card codes such as SHOP-12, and lists archived
cards last. Before you type, it shows what you viewed last in this browser. To narrow down one board,
use **Filter cards** at its top.

## Right-click menus

On a computer, right-click a card to move, assign, label, archive or delete it without opening it, or a
column's header for the same options as its "…" button.

## Formatted text

Descriptions and comments can have headings, lists, links and code snippets with colors. Click the text
to write, and use the buttons or type Markdown: `**bold**`, `- ` for a list, three backticks for code.
Pasted Markdown is turned into formatted text too. Ctrl+Enter (or Cmd+Enter) saves.

It is all stored as Markdown, so search, exports and AI apps can read it. The editor shows tables as
their Markdown source. HTML is shown as text and never run, and pictures from other websites become
links, so those sites can't see who opens a card.

## Activity

Each project keeps a log of who did what: every change to its boards, columns, cards, labels and
members, including what was deleted. All members can read it under **Activity** on the project's
page, or for one board or card from its menu. Comments and descriptions are logged as changed, without
their text. The log is deleted along with the project, and is not part of exports.

## Archive

Archived cards leave the board, the calendar and everyone's work, but keep everything on them. Archive
one card from the card itself, or a whole column from its menu. **Archive** in a board's menu lists
them, latest first, to search, open, restore or delete. A restored card is back in its old column.

Nothing is archived by itself until you turn that on. The button on that page adds an automation that
archives cards 14 days after they were finished, which you can change like any other.

Finished cards still count in the statistics once archived; unfinished ones don't. Deleting a column
or board also deletes its archived cards.

## Automations

**Automations** in a board's menu are rules that work on its cards by themselves, such as "When a card
moves to Review, assign it to Anna". All members can manage them, and turn one off without deleting it.

- **When**: a card is added, moves, enters or leaves a column, or brings a column over a number of cards;
  it is finished or reopened; it gets or loses a label; its priority, assignee or due date changes; all
  its subtasks are finished; someone comments; its due date comes up, on the day itself or before; or it
  has been finished for some days.
- **Only if**, which you can leave out: the column, label, priority, assignee, due date, unfinished
  subtasks, or who did it. All conditions must be met.
- **Then**, in up to 10 steps: move the card, to the top or bottom; archive it; assign or unassign it;
  set the priority; add or remove a label; set, move or remove the due date; add or finish subtasks;
  write a comment; or email its assignee a reminder, or anyone in the project a message.

What a rule does never sets off another rule, so they can't go round in circles, and which rules run
is decided before the first of them changes the card. It makes no difference whether a person or an AI app
set off the rule. The activity log shows what was done by **An automation**.
If a column, label or member a rule uses is gone, it skips that step and the page says so.

Rules about due dates run as the day begins in the **Time zone** under **Server settings**. Set it, as
servers often run in UTC. Each rule runs once for every due date of a card, leaves finished cards alone,
and catches up on up to 7 days if the server was off. Rules about cards finished some days ago run at
the same time, also for cards finished before the rule was there. Archived cards set off no rules.
Automations are not part of exports and templates.

## Statistics

**Statistics** on a project's page, or in a board's menu, shows how the work is going: how many cards
are open, overdue and finished, how long they typically take, a burndown chart, cards added against
cards finished, and who has how much to do. Choose one board or all of them, and a period of 30 days,
12 weeks or 12 months. All members can see it.

The history comes from the cards that exist now. Deleted cards aren't in it, and a card that was
moved back out of a done column counts as open the whole time.

## Server settings

The first account on a server is its server admin, who has **Server settings** at the bottom of the
sidebar. **Assign new cards to their creator** is on by default. It fills in the person creating a
card as its assignee, and they can still choose someone else or nobody. **Time zone** decides when a day
begins for automations.

## AI apps

AI apps such as Claude can work with your boards: "Which cards are overdue, and who has them?" or "Add
these five bugs to the Features board". The app talks to Kanso through the
[Model Context Protocol](https://modelcontextprotocol.io). Kanso itself contains no AI and sends
nothing out on its own; what an app reads goes to that app.

Under **AI apps** in your account, choose **Connect app** and follow what it shows. This makes an access
key, which is shown only once:

- It reaches exactly what you can reach, and no more. Choose whether it can only read or also make
  changes.
- It can add, change, move, archive, label and comment on cards, and check off subtasks. It can't delete
  anything, and can't change boards, columns, members or settings.
- The activity log, comments and emails show what was done through it, such as "Anna through Claude".
- **Remove** stops it right away.

The address is `APP_URL` followed by `/api/mcp`, with the key as a bearer token. Apps on your own
computer, such as Claude Code, can use a server on your home network. AI websites connect from the
internet, so they only work if your server can be reached from there, and many of them ask for a
sign-in that Kanso doesn't offer yet. Use https outside your home network, as the key is sent with every
request.

People can write anything on a card, including text meant to mislead an AI. Kanso tells the app to
treat it as information, but look over what an app wants to do before you let it, above all on boards
you share with people you don't know well.

## Email

Kanso can send emails through any SMTP server, or through [Resend](https://resend.com). A server
admin sets this up under **Email** in **Server settings**, without a restart. **Send a test email**
there shows whether it works and, if not, what the mail server said. Most services only accept a
sender address of a domain you verified with them.

### Notifications

These can be sent. Nobody gets an email about what they did themselves:

| What | Who gets it | At first |
| --- | --- | --- |
| A card is assigned | Its new assignee | On |
| A new comment | The card's creator, its assignee, and everyone who commented on it | On |
| A card is finished | Its creator and assignee | On |
| A due date changes | The card's creator and assignee | On |
| A card moves to another column | Its creator and assignee | Off |
| Someone joins a project | The project's admins | On |

For each one, a server admin decides whether it is on by default, off by default or never sent.
Apart from what is never sent, people choose for themselves in their account.

If the mail server can't
be reached, they are tried again for about half a day. Links in them start with `APP_URL`. The
password or API key is encrypted with `BETTER_AUTH_SECRET`, so enter it again if you change that.

### Accounts

With email set up, people can also:

- get a link to choose a new password, with **Forgot your password?** on the sign-in page
- confirm that their address is right. New accounts get a link for that by themselves, and others are
  reminded on the home page. Nobody is locked out until they do
- change their address in their account. It changes once they open the link sent to the new one, and
  the old address gets a notice

These aren't notifications, so nobody can turn them off. Only turning off **Send email** in
**Server settings** stops them.

## Forgotten passwords

With [email](#email) set up, people can help themselves. Without it, a person has to help. The server
admin has **People** at the bottom of the sidebar. **Reset password** there makes a link that works
once, for 24 hours, and lets that person choose a new password. Project admins can't do this.

If you are the server admin and locked out, make a link for yourself on the server:

```
docker compose exec app node --no-warnings scripts/reset-link.mjs you@example.com
```

With Dokploy, open the terminal of the `app` container and run the part from `node` on. In
development, use `npm run reset-link you@example.com` while the database runs.

## Attachments

People can add files of up to 100 MB to a card. Set `MAX_UPLOAD_MB` to change that. If there is a
reverse proxy in front of the app, it has to allow requests of that size too. An upload that takes
longer than 5 minutes is stopped.

Only members of the project can open its files.

### Where files are kept

Files aren't in the database. Choose one of these places in `.env`:

- **A Docker volume** called `uploads`. This is the default and needs no setup.
- **A folder on the host**, such as a larger drive. Set `UPLOADS_DIR` to its full path. The app runs
  as user 1000, which needs to own the folder: `sudo chown -R 1000:1000 /mnt/storage/kanso`.
  Without Docker, `UPLOADS_DIR` works the same way and is `./uploads` by default.
- **S3**, or a service that works like it. Set `S3_BUCKET`, `S3_ACCESS_KEY_ID` and
  `S3_SECRET_ACCESS_KEY`. The key has to be allowed to read, write and delete objects, and to abort
  multipart uploads. For Amazon, also set `S3_REGION`. For other services, such as Cloudflare R2,
  Backblaze B2 or MinIO, set `S3_ENDPOINT` to the address they give you, and `S3_REGION` if they
  name one (`auto` for R2). Keep the bucket private: the app checks who may open a file and passes
  it on itself.

Changing the place later doesn't move files that are already there, so copy them over yourself. They
have the same names everywhere. If you skip that, older attachments can't be opened.

## Board templates

A new board can start from a template, which sets up its columns and adds its labels to the project.
A few are ready-made. To add your own, set up a board the way you like and choose **Save as
template** in its **…** menu. A template keeps the columns and the labels in use, not the cards.
Saving again under the same name replaces it.

Your templates work in all your projects. Only you see them, unless you share them with everyone on
the server. Rename, share or delete them in the **New board** window.

## Export and import

Export a project from its **Settings**, or a board from its **…** menu:

- **Full copy**: everything on the boards and in their archives except attached files, as a ZIP archive
  with the data in `data.json`.
- **Template**: only columns and labels, as a JSON file.

Import a project from the home page and a board from the project it should go in. Importing always
adds something new. Only cards assigned to, and comments by, someone with your own name become
yours; other comments keep their author's name, and other cards are left unassigned. Card creators,
members and attached files aren't included, so an export doesn't replace a backup.

## Calendar

**Calendar** in the sidebar shows cards with a due date from all your projects. Its **Subscribe**
button gives you a private link for your calendar app. Google Calendar and Outlook on the web fetch
that link from the internet, so they only work if your server can be reached from there; apps that
fetch it from your own device work on your home network too. Calendar apps decide how often to
refresh, which can take hours.

## Develop

Needs Node 22. Run `npm install`, copy `.env.example` to `.env.local` and set `BETTER_AUTH_SECRET`.
Then `npm run dev` starts a development database and the app together:

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the database (kept in `.dev-db`) and the app with live reload |
| `npm run dev:app` | Start only the app, to use a database of your own |
| `npm test` | Run the tests (no database server needed) |
| `npm run typecheck` / `npm run lint` | Check types / code style |
| `npm run db:generate` | Create a migration after changing `src/db/schema` |

## How the code is organized

- `src/app`: routes only. Pages check access, load data and hand it to a feature.
- `src/features/<name>`: everything about one thing. `schemas.ts` validates input, `service.ts` holds
  the rules, `actions.ts` exposes services to the browser, `queries.ts` reads, `components/` shows.
- `src/features/projects/access.ts`: the only place that decides who can reach what.
- `src/components/shared`: building blocks used by several features. `src/components/ui`: shadcn/ui.
- `src/app/themes.css`: every color. A theme is a few values there plus a name in
  `src/features/theme/palettes.ts`.
- `src/db`: schema and migrations.

To add something a user can do: schema → service (starting with a `require…` access check) → one line
in `actions.ts` → call it from a component with `useAction`. If it changes a project, `record` it in
the same transaction, with a new kind of event in `src/features/activity/events.ts` if needed.

Changes to a card itself live in `src/features/cards/change-card.ts`, which people and automations share.
To let automations do something new, add it to `schemas.ts` in `src/features/automations`; TypeScript then
shows every place that has to know about it.

To let AI apps do it too, add it to `src/features/ai-access/mcp/write-tools.ts`, using the same schema and
service.

Formatted text is Markdown everywhere but in the editor. `to-doc.ts` and `to-markdown.ts` in
`src/features/rich-text` translate; something new in the editor needs a line in both. Use `Markdown` to
show such text and `toPlainText` where only words fit.

To tell people about something new, add a kind to `src/features/notifications/kinds.ts` and call
`notify…` from `src/features/notifications/notify.ts` in the same transaction. It only puts emails in
the outbox; `src/features/email/worker.ts` sends them.

Good to know: the board page loads its cards in full, so cards open instantly. If boards grow to
thousands of cards, move descriptions and comments into their own query.

## Contribute

Bug reports and ideas are welcome as issues. For anything bigger than a small fix, open an issue before
you write code, so we can agree on it first. This is a hobby project, so an answer can take a while.

Work happens on the `dev` branch, so start from it and send pull requests to it. `main` holds the
latest release. Each push runs the linter, type check and tests, and builds the Docker image.

## License and thanks

[MIT](LICENSE). Built with Next.js, Tailwind CSS, shadcn/ui, Better Auth, Drizzle and PostgreSQL.
