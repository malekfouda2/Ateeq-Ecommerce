# Ateeq — عتيق

A premium ecommerce website for Ateeq, an Egypt-based antiques and vintage homeware brand. Sells curated antique plates, mugs, tableware, decorative objects, brass pieces, ceramics, textiles, and similar vintage/heritage home pieces — exclusively to customers in Egypt.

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
- **Language context**: `artifacts/ateeq/src/contexts/language.tsx` — EN/AR toggle, all UI translations
- **Logo component**: `artifacts/ateeq/src/components/logo.tsx` — SVG wordmark, light/dark/size variants
- **Product images**: `attached_assets/generated_images/` (served at `/api/assets/`)

## Architecture decisions

- **Language system**: Single-language display at a time (no bilingual mixing). Language context (`useLang()`) in `contexts/language.tsx` provides `t` (translations), `lang`, `toggle`, `isRTL`. Arabic is RTL (`dir="rtl"` on `<html>`), English is LTR. Stored in `localStorage` under `ateeq_lang`.
- **Logo**: React component `<Logo>` in `components/logo.tsx` — renders عتيق / ATEEQ wordmark in Amiri + Inter. Props: `variant="default|light"`, `size="sm|md|lg|xl"`.
- Session-based cart using a UUID stored in `localStorage` (key: `ateeq_session_id`) — no auth required.
- Product images served as static files from `attached_assets/` via `/api/assets/` Express static middleware.
- Prices stored as PostgreSQL `numeric(10,2)` and displayed in EGP.
- Payment methods: cash on delivery and bank transfer (Egypt-appropriate, no payment gateway).
- Static file path: `path.resolve(process.cwd(), '../../attached_assets')` — server runs from `artifacts/api-server/`.

## Product

- **Homepage**: Split hero (product image grid + wordmark + tagline), featured products grid, brand story section
- **Catalog** (`/catalog`): Filterable product grid with category sidebar and search (single language)
- **Product Detail** (`/product/:id`): Editorial product photography, single-language name/description, heritage metadata (era, origin, material, condition, dimensions), Add to Cart
- **Cart** (`/cart`): Cart with quantity management
- **Checkout** (`/checkout`): Egypt-specific checkout with all 27 governorates (AR or EN labels per language), cash on delivery / bank transfer payment
- **Order Confirmation** (`/order-confirmation/:id`): Post-purchase confirmation in selected language

## User preferences

- Arabic-first branding: عتيق (primary) / ATEEQ (secondary)
- General antiques & vintage homeware brand — NOT ancient Egyptian / pharaonic
- Egypt-only, EGP currency
- Museum boutique aesthetic — quiet luxury, not a bazaar
- Single language display at a time (no mixed bilingual)

## Gotchas

- Run `pnpm --filter @workspace/api-spec run codegen` after any OpenAPI spec change before writing routes or frontend code.
- The `Order` type from the API does NOT have `paymentMethod` — use `order.status` to infer payment method.
- Cart session ID must be passed as `sessionId` query param to `GET /api/cart` and in body for `POST /api/cart`.
- All generated hooks (useGetCart, useGetProduct, etc.) require `queryKey` in the query options — always pass `queryKey: getGet*QueryKey(params)` alongside `enabled`.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
