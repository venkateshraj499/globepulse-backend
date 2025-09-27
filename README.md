# GlobePulse API Service

Node.js + Express backend that surfaces GlobePulse news feeds mapped to the project requirements. Stories are sourced from the free-to-use [GDELT 2.0 APIs](https://www.gdeltproject.org/) and enriched with geo metadata for the interactive globe experience.

## Prerequisites
- Node.js 18+
- npm 9+

## Getting Started
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy the sample environment file and adjust secrets as needed:
   ```bash
   cp .env.example .env
   ```
   - `JWT_SECRET` is currently unused while auth is disabled for development but keep it populated for future use.
3. Build or run the service:
   - Development (watch mode):
     ```bash
     npm run dev
     ```
   - Production build:
     ```bash
     npm run build
     npm start
     ```
4. Hit the health check to verify:
   ```bash
   curl http://localhost:3000/healthz
   ```

## API Surface
All endpoints are versioned under `/api/v1`. Authentication is temporarily disabled for development to simplify local integration; re-introduce the JWT guard before promotion to staging/production.

| Method | Endpoint | Purpose |
|--------|----------|---------|
| `GET` | `/news/categories` | Category taxonomy |
| `GET` | `/news/cities` | Active city list with optional `category` filter |
| `GET` | `/news/stories` | Story feed with `category`, `limit`, `includeDescription`, `since` query params |
| `GET` | `/news/stories/{id}` | Story detail for modal/share deep links |
| `GET` | `/news/stories/highlights` | Spotlight story ids by category |
| `GET` | `/news/stories/flash` | Lightweight "Quick 10 Headlines" feed |
| `POST` | `/news/stories/feedback` | Capture feedback/bookmark events (queued)

Metrics are exposed on `/metrics` (no auth) and a readiness probe is available at `/healthz`.

## Implementation Notes
- **Auth**: JWT verification is currently bypassed while we develop locally. Restore the guard (see `src/middleware/auth.ts`) before deploying beyond dev.
- **Rate limiting**: 120 requests/min per token via `express-rate-limit`.
- **Caching headers**: Standard `Cache-Control` values applied per endpoint; Express emits ETags by default.
- **GDELT integration**: Combines Doc API (article metadata) and Geo API (location signals). Queries are keyword-based per category, with downstream filtering to English-language sources, and fall back to empty responses when the upstream feed errors out.
- **Observability**: Prometheus metrics for request counts/durations plus structured request logs (`morgan`).

## Known Gaps & Follow-Ups
- GDELT sometimes returns country-level locations; consider geocoding for city-level precision or richer upstream filters.
- `/news/stories/{id}` falls back to cached list data—direct lookups may lack coordinates without a preceding feed call.
- Feedback queue is in-memory; replace with durable storage or message broker when platform infrastructure is ready.
- No automated tests yet. Add Supertest integration coverage and contract snapshots once endpoints stabilize.
- Re-enable authentication & integrate with real JWT issuer/keys for production.
