# SSESA Dinner & Award Night 2026 — Voting Portal

A voting site with a real backend:
- `/` — the public ballot, gated by matric number verification
- `/admin` — password-protected live results, ballot editor, and matric roster manager

Votes are stored in a Redis database (via Vercel's Marketplace Storage), so results
persist and are visible to everyone with the admin password. See the setup guide
in the chat for the full step-by-step deployment walkthrough.

## Matric number gating

Only matric numbers uploaded to the roster (via `/admin`) can vote. Each matric
number can submit exactly one ballot — this is enforced atomically in the database,
not just in the browser, so it can't be bypassed by clearing cookies or using a
different device. Paste or upload your list of 525 matric numbers on the admin
dashboard before sharing the voting link.

## Local development

```
npm install
npm run dev
```

Without a database connected, `/` will still load with the seed ballot, but
`/api/vote` and `/admin` won't work until `ADMIN_PASSWORD` and the Redis
environment variables are set (see `.env.example`).

## Environment variables

| Variable | Where it comes from |
|---|---|
| `ADMIN_PASSWORD` | You choose it, set manually in Vercel project settings |
| `KV_REST_API_URL` / `KV_REST_API_TOKEN` | Added automatically when you attach a Redis database in Vercel |
