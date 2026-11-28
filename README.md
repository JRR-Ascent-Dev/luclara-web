# LuClara (web)

LuClara reads a dating profile the way a seasoned, wise big sister would, over coffee at her kitchen table.

Owned by **LuClara Technology LLC**.

## Stack

- **Next.js** (App Router, TypeScript), hosted on **Vercel**
- **Supabase** (Postgres + Auth)
- **Paddle** (merchant of record), stubbed until approval (see ADR-0003)

## Run locally (Windows PowerShell)

```
npm install
npm run dev
```

Then open http://localhost:3000

## Repository layout

| Path | What's there |
|---|---|
| `app/` | Pages and UI |
| `docs/adr/` | Architecture Decision Records: why things are the way they are |
| `docs/specs/` | Frozen v1.0 spec baseline |
| `docs/V2-ideas.md` | Ideas parked until after V1 ships (see ADR-0002) |
| `CHANGELOG.md` | What changed, by version |

## Rules of the road

- **V1.0 scope is frozen** (ADR-0002). New ideas go in `docs/V2-ideas.md`.
- **Never commit secrets.** API keys and passwords go in environment variables (Vercel settings, or a local `.env.local`, which git ignores), never in code.
