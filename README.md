# Kanso

A self-hosted Kanban board. Projects hold boards, and every board in a project shares its labels.

Built with Next.js, Tailwind CSS, shadcn/ui, Better Auth, Drizzle and PostgreSQL.

## Run it with Docker

1. Copy `.env.example` to `.env`, then set `BETTER_AUTH_SECRET`, `POSTGRES_PASSWORD` and `APP_URL`.
   `APP_URL` must match the address in your browser, or signing in is refused.
2. Run `docker compose up -d --build`.
3. Open the address and create your account. Then set `DISABLE_SIGNUPS=true` and run
   `docker compose up -d` again if nobody else should sign up.

To update, get the new code and repeat step 2. Database changes are applied on start.

To back up: `docker compose exec kanban-db pg_dump -U kanban kanban > backup.sql`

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

## Forgotten passwords

There is no email service, so a person has to help. The first account on a server is its server
admin, who has **People** in the menu under their avatar. **Reset password** there makes a link that
works once, for 24 hours, and lets that person choose a new password. Project admins can't do this.

If you are the server admin and locked out, make a link for yourself on the server:

```
docker compose exec app node --no-warnings scripts/reset-link.mjs you@example.com
```

With Dokploy, open the terminal of the `app` container and run the part from `node` on. In
development, use `npm run reset-link you@example.com` while the database runs.

## Export and import

Export a project from its **Settings**, or a board from its **…** menu:

- **Full copy**: everything on the boards, as a ZIP archive with the data in `data.json`.
- **Template**: only columns and labels, as a JSON file.

Import a project from the home page and a board from the project it should go in. Importing always
adds something new. Only cards assigned to, and comments by, someone with your own name become
yours; other comments keep their author's name, and other cards are left unassigned. Card creators
and members aren't included, so an export doesn't replace backing up the database.

## Calendar

**Calendar** in the header shows cards with a due date from all your projects. Its **Subscribe**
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
in `actions.ts` → call it from a component with `useAction`.

Good to know: the board page loads its cards in full, so cards open instantly. If boards grow to
thousands of cards, move descriptions and comments into their own query.
