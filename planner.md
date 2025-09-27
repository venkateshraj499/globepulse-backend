# GlobePulse API Planner

## Scope
- Backend built with Node.js + Express, versioned under `/api/v1`
- Authentication middleware (JWT) assumed globally; login/refresh/logout excluded per instructions
- Responses JSON encoded, include `ETag`, `Cache-Control`, and standard error envelope

## API Inventory (7 endpoints)
1. `GET /api/v1/news/categories` — fixed taxonomy feed for navigation rail
2. `GET /api/v1/news/cities` — active city list with optional category filter
3. `GET /api/v1/news/stories` — primary story feed with filtering, pagination, spotlight flags
4. `GET /api/v1/news/stories/:id` — full detail for a single story including related items
5. `GET /api/v1/news/stories/highlights` — per-category spotlight mapping for hero modules
6. `GET /api/v1/news/stories/flash` — "Quick 10 Headlines" lightweight feed
7. `POST /api/v1/news/stories/feedback` — capture bookmark/feedback actions (async queued response)

## Cross-Cutting Workstreams
- Shared middleware: auth guard, rate limiting (≥120 req/min), request logging, locale handling
- Response utilities: caching headers, pagination cursors, consistent error formatter
- Data layer abstraction for stories, categories, cities, highlights, feedback queue/stub
- Observability: structured logs + Prometheus metrics per endpoint

## Next Steps
- Define data contracts (TypeScript interfaces / validation schemas)
- Outline service + repository layer responsibilities
- Set up testing approach (integration with supertest, contract snapshots)
