# Security

## Report a problem

Please don't open a public issue for a security problem. On this repository's **Security** tab, choose
**Report a vulnerability**. Only the maintainer can see what you write there.

Say what someone could do with it, how to reproduce it, and which version or commit you used.

Kanso is a hobby project, so there is no promised response time and no reward. Reports are read and
taken seriously all the same.

## Versions

Only the latest release gets fixes.

## Before you put a server on the internet

Kanso is young, and nobody outside the project has reviewed its security. Running it on a home network
or behind a VPN is the careful choice. If it can be reached from the internet:

- Use https, through a reverse proxy.
- Set `DISABLE_SIGNUPS=true` once everyone has an account.
- Choose a long random `BETTER_AUTH_SECRET` and `POSTGRES_PASSWORD`, and keep `.env` to yourself.
- Install updates, and keep backups.
