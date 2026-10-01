# CA Local Lead-Gen API

Self-hosted Express + TypeScript API that discovers **plumbers** and **electricians** in California via the **official Google Places API** (Text Search + Place Details — no Maps HTML scraping), scores each business with an explainable opportunity model, deduplicates against your Google Sheet, and appends only new leads in one batch write.

Sheet owner/share target: `csaga2043@gmail.com` (share the sheet with your service account — see setup).

## Endpoints

| Method | Path                         | Auth   | Description                               |
| ------ | ---------------------------- | ------ | ----------------------------------------- |
| `GET`  | `/health`                    | no     | Liveness probe                            |
| `GET`  | `/docs`                      | no     | Swagger UI (interactive docs)             |
| `GET`  | `/openapi.json`              | no     | Raw OpenAPI 3.1 specification             |
| `GET`  | `/api/leads/config`          | Bearer | Supported niches, limits                  |
| `POST` | `/api/leads/search-and-save` | Bearer | Search Places → qualify → dedupe → append |
| `GET`  | `/api/leads/stats`           | Bearer | Row counts from the sheet                 |
| `GET`  | `/api/recordings`            | Bearer | List browser recordings (opt-in feature)  |
| `POST` | `/api/recordings/start`      | Bearer | Start a Playwright recording (opt-in)     |
| `POST` | `/api/recordings/stop`       | Bearer | Stop the active recording (opt-in)        |

Auth: `Authorization: Bearer <API_SECRET>`.

## Documentation (Swagger / OpenAPI)

- Interactive docs: [http://localhost:3000/docs](http://localhost:3000/docs) — click **Authorize**, paste your `API_SECRET`, then try protected endpoints in the browser.
- Raw spec: [http://localhost:3000/openapi.json](http://localhost:3000/openapi.json).
- The spec lives in `src/docs/openapi.ts` (no secrets in examples — enforced). Keep it in sync:
  ```bash
  npm run openapi:check   # validates routes, $refs, security, secret leaks
  ```
  `tests/openapi.test.ts` asserts the same guarantees in CI.

## Requirements

- Node.js ≥ 20, npm ≥ 10
- A Google Cloud project with billing enabled
- Enabled APIs: **Places API** (legacy Text Search + Place Details) and **Google Sheets API**
- A service-account JSON key with no extra roles needed (sheet shared as Editor)
- A Google Sheet shared with the service-account email

## Google Cloud setup

1. Create/select a project at [console.cloud.google.com](https://console.cloud.google.com).
2. **APIs & Services → Library**: enable `Places API` and `Google Sheets API`.
3. **APIs & Services → Credentials → Create Credentials → API key** — restrict it to _Places API_ (and optionally by IP). This is `GOOGLE_MAPS_API_KEY`.
4. **IAM & Admin → Service Accounts → Create**: name e.g. `leadgen-writer`. **Keys → Add key → JSON** — download it. Note its `client_email` (looks like `xxx@yyy.iam.gserviceaccount.com`).
5. Create a Google Sheet (as `csaga2043@gmail.com` or any account), click **Share**, add the service-account email as **Editor**. Copy the spreadsheet ID from the URL (`.../d/<SPREADSHEET_ID>/edit`).

## Sheet configuration

- Set `GOOGLE_SHEET_ID` to the ID above, `GOOGLE_SHEET_NAME=Leads` (or your tab name).
- The app creates the header row on first run if missing:
  `Business Name, Niche, City, State, Address, Postal Code, Phone, Website, Google Rating, Review Count, Website Status, Opportunity Score, Opportunity Reason, Place ID, Source, Collected At`.

## Auth configuration (pick one)

- **A. File (recommended locally):** save the JSON key outside git (e.g. `./secrets/service-account.json`) and set `GOOGLE_APPLICATION_CREDENTIALS=./secrets/service-account.json`.
- **B. Inline JSON:** set `GOOGLE_SERVICE_ACCOUNT_JSON='{"type":"service_account",...}'`.
- **C. Split fields:** set `GOOGLE_SERVICE_ACCOUNT_EMAIL` + `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` (preserve `\n` newlines).

## Environment variables

See `.env.example`. Required before the first live request:

| Var                                           | Meaning                                                     |
| --------------------------------------------- | ----------------------------------------------------------- |
| `API_SECRET`                                  | Bearer token for your own API (min 8 chars, use 32+ random) |
| `GOOGLE_MAPS_API_KEY`                         | Maps Platform key with Places API enabled                   |
| `GOOGLE_SHEET_ID`                             | Target spreadsheet ID                                       |
| `GOOGLE_SHEET_NAME`                           | Tab name (default `Leads`)                                  |
| `GOOGLE_APPLICATION_CREDENTIALS` or B/C above | Service-account auth                                        |
| `PORT`, `NODE_ENV`, `LOG_LEVEL`               | Runtime tuning                                              |
| `BROWSER_RECORDING_ENABLED` (default `false`) | Enable Playwright session recording                         |
| `BROWSER_WIDTH` / `BROWSER_HEIGHT`            | Recording viewport (default 1440×900)                       |
| `BROWSER_HEADLESS` (default `true`)           | `false` locally to watch the browser                        |
| `LIVE_MODE` (default `false`)                 | `false` = tests use mocked Google services, never live APIs |

Never commit `.env` or key files. Never log secrets — the logger redacts auth material.

## Installation / development / production

```bash
cd leadgen-api
cp .env.example .env   # then fill in real values
npm install
npx playwright install chromium   # only needed for browser recording / e2e test
npm run dev            # tsx watch, http://localhost:3000/health
npm run verify         # typecheck + lint + format + openapi check + unit tests
npm run test:e2e       # Playwright Swagger UI test (records video to recordings/)
npm run build && npm start
```

## API authentication

All `/api/*` routes require `Authorization: Bearer <API_SECRET>`.

## Example requests

```bash
curl http://localhost:3000/health

curl http://localhost:3000/api/leads/config \
  -H "Authorization: Bearer YOUR_API_SECRET"

curl -X POST http://localhost:3000/api/leads/search-and-save \
  -H "Authorization: Bearer YOUR_API_SECRET" \
  -H "Content-Type: application/json" \
  -d '{
    "state": "California",
    "cities": ["Los Angeles"],
    "niches": ["plumber", "electrician"],
    "limit_per_niche": 50
  }'

curl http://localhost:3000/api/leads/stats \
  -H "Authorization: Bearer YOUR_API_SECRET"
```

Full brief example (5 cities × 2 niches × 100):

```bash
curl -X POST http://localhost:3000/api/leads/search-and-save \
  -H "Authorization: Bearer YOUR_API_SECRET" \
  -H "Content-Type: application/json" \
  -d '{
    "state": "California",
    "cities": ["Los Angeles","San Diego","San Jose","San Francisco","Sacramento"],
    "niches": ["plumber","electrician"],
    "limit_per_niche": 100
  }'
```

## Example responses

Success:

```json
{
  "success": true,
  "summary": { "searched": 200, "newLeads": 145, "duplicates": 55, "saved": 145 },
  "errors": []
}
```

Failure:

```json
{
  "success": false,
  "error": {
    "code": "GOOGLE_SHEETS_AUTH_ERROR",
    "message": "Unable to authenticate with Google Sheets."
  }
}
```

Validation failure (`400`): `{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "Invalid request: ..." } }`.

## Niche normalization

`plumber/plumbers/plumbing` → `plumber`; `electrician/electricians/electrical contractor(s)` → `electrician`. Add future niches in `src/utils/normalization.ts` (`NICHE_ALIASES`) — no core changes needed.

## Opportunity scoring

`src/services/leadQualificationService.ts` scores 0–100 from: missing/unreachable website (+), phone present (+), review volume, rating. Output is an explainable sentence, e.g. `"Business has a listed phone number but no website detected."` — a signal, not a guarantee.

## Rate limiting & quotas

- Inbound: 300 req/15 min globally; `POST /api/leads/search-and-save` additionally capped at 20/10 min.
- Outbound to Google: 250 ms between calls (tunable via `PLACES_RATE_LIMIT_MS`), 2 s pause before `next_page_token` use, max 3 pages/query, exponential backoff on 429/5xx, hard stop with `GOOGLE_PLACES_QUOTA_ERROR` on `OVER_QUERY_LIMIT`.
- Places Text Search returns up to 20 results/page (60 max/query); `limit_per_niche: 100` therefore yields ≤60 per city×niche — by design, not a bug. Sheets appends are a single batch call.
- Website probes are one HEAD (fallback GET), 6 s timeout, concurrency 5, non-fatal.

## Browser recording (optional, disabled by default)

Playwright-based session recorder for **auditing permitted workflows only** (Swagger UI testing, local dashboard activity). It is never used for Maps scraping — the Places API remains the only business-data source, and navigation to Google Maps is refused.

```bash
BROWSER_RECORDING_ENABLED=true
BROWSER_HEADLESS=false   # watch locally; keep true in production
```

```bash
curl -X POST http://localhost:3000/api/recordings/start \
  -H "Authorization: Bearer YOUR_API_SECRET" \
  -H "Content-Type: application/json" \
  -d '{"label":"lead-search","url":"http://localhost:3000/docs"}'

curl http://localhost:3000/api/recordings \
  -H "Authorization: Bearer YOUR_API_SECRET"

curl -X POST http://localhost:3000/api/recordings/stop \
  -H "Authorization: Bearer YOUR_API_SECRET" \
  -H "Content-Type: application/json" -d '{}'
```

Videos land in `recordings/` as `<label>-<timestamp>.webm` (git-ignored). Only server-generated ids/filenames are returned — never filesystem paths.

## Live vs mock mode

- `LIVE_MODE=false` (default): unit/integration/e2e tests use **mocked** Google Places + Sheets services. The Playwright Swagger test executes only docs + `GET /health` — it never runs a lead search.
- `LIVE_MODE=true`: the app may call real Google APIs, but only with valid credentials configured. Never enable live mode in automated tests without explicit opt-in.

## Docker

```bash
cd leadgen-api
docker build -t ca-leadgen-api .
docker run --rm -p 3000:3000 --env-file .env ca-leadgen-api
```

The image is based on the official Playwright image, so Node, Chromium and its OS dependencies are all present. Then open:

- [http://localhost:3000/health](http://localhost:3000/health)
- [http://localhost:3000/docs](http://localhost:3000/docs)
- [http://localhost:3000/openapi.json](http://localhost:3000/openapi.json)

## Troubleshooting

| Symptom                                            | Fix                                                                                           |
| -------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `REQUEST_DENIED`                                   | Key lacks Places API enablement or is over-restricted; check Cloud Console                    |
| `OVER_QUERY_LIMIT` / 429                           | Quota exhausted — lower `limit_per_niche`, fewer cities, retry later                          |
| `GOOGLE_SHEETS_AUTH_ERROR`                         | Sheet not shared with service-account email as Editor; wrong `GOOGLE_SHEET_ID`; malformed key |
| `ZERO_RESULTS` with `errors: []` but `searched: 0` | Query too narrow — check city spelling                                                        |
| `VALIDATION_ERROR`                                 | See message; `limit_per_niche` ≤ 100, ≤ 25 cities, supported niches only                      |

> Live Google functionality was verified structurally (cold start + validation + auth paths) but **not** executed against real Google credentials here — no keys were available in this environment. Configure the env vars above before the first live request.
