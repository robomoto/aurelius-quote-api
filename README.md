# Aurelius Quote API

Free JSON API for Marcus Aurelius quotes from the Meditations. Runs on Cloudflare Workers — zero cost, sub-50ms edge responses.

## API

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/quote` | Random quote. Optional `?author=` filter |
| `GET` | `/api/quotes` | All quotes. Optional `?author=`, `?source=`, `?section=` filters |
| `GET` | `/api/quote/:id` | Quote by ID (1–497) |
| `GET` | `/` | Landing page with docs |

### Response shape

```json
// Single quote
{ "quote": { "id": 1, "text": "...", "author": "Marcus Aurelius", ... } }

// List
{ "quotes": [ ... ], "count": 42 }
```

All responses include CORS headers (`Access-Control-Allow-Origin: *`).

## Development

```bash
npm install
npm run dev
# → http://localhost:8787
```

## Deploy

```bash
npm run deploy
```

Requires [Wrangler](https://developers.cloudflare.com/workers/wrangler/) and a Cloudflare account.

## Data

497 quotes from the Meditations (Books 1–12), George Long translation. Stored as a static JSON bundle — no database needed.
