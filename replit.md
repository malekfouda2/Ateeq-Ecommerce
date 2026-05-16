# Ateeq — عتيق

A premium ecommerce website for Ateeq, an Egypt-based antiques and heritage objects brand. Sells curated Egyptian heritage pieces — brass, ceramics, woodwork, coins, textiles, and calligraphy art — exclusively to customers in Egypt.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/ateeq run dev` — run the frontend (port from PORT env)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Tailwind CSS, shadcn/ui, framer-motion, wouter
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- **OpenAPI spec**: `lib/api-spec/openapi.yaml`
- **DB schema**: `lib/db/src/schema/` (categories, products, carts, orders)
- **API routes**: `artifacts/api-server/src/routes/` (products, categories, store, cart, orders)
- **Frontend pages**: `artifacts/ateeq/src/pages/`
- **Theme/CSS**: `artifacts/ateeq/src/index.css`
- **Product images**: `attached_assets/generated_images/` (served at `/api/assets/`)

## Architecture decisions

- Arabic-first UI — Arabic text is the primary language, English is secondary. No RTL direction on the whole page; Arabic text renders correctly in LTR.
- Session-based cart using a UUID stored in `localStorage` (key: `ateeq_session_id`) — no auth required for shopping.
- Product images served as static files from `attached_assets/` via `/api/assets/` Express static middleware.
- Prices stored as PostgreSQL `numeric(10,2)` and displayed in EGP.
- Payment methods: cash on delivery and bank transfer (Egypt-appropriate, no payment gateway).

## Product

- **Homepage**: Full-screen hero with brand wordmark, featured products grid, brand story, category showcase
- **Catalog** (`/catalog`): Filterable product grid with category sidebar and search
- **Product Detail** (`/product/:id`): Editorial product photography, bilingual names/descriptions, heritage metadata (era, origin, material, condition, dimensions), Add to Cart
- **Cart** (`/cart`): Cart with quantity management
- **Checkout** (`/checkout`): Egypt-specific checkout with all 27 governorates, cash on delivery / bank transfer payment
- **Order Confirmation** (`/order-confirmation/:id`): Post-purchase confirmation in Arabic and English

## User preferences

- Arabic-first branding: عتيق (primary) / ATEEQ (secondary)
- Egypt-only, EGP currency
- Museum boutique aesthetic — not a bazaar

## Gotchas

- Run `pnpm --filter @workspace/api-spec run codegen` after any OpenAPI spec change before writing routes or frontend code.
- The API server's static file serving path is `path.resolve(process.cwd(), '../../attached_assets')` — the server runs from `artifacts/api-server/`.
- Cart session ID must be passed as `sessionId` query param to `GET /api/cart` and in body for `POST /api/cart`.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
