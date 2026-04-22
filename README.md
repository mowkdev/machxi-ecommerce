# MachXI E-Commerce

MVP e-commerce store built on the [Payload CMS v3 Website Template](https://github.com/payloadcms/payload/blob/main/templates/website) with Next.js App Router and PostgreSQL.

## Tech Stack

- **Framework:** Next.js 16 (App Router) + Payload CMS 3
- **Database:** PostgreSQL 15 (via Payload Postgres Adapter)
- **Language:** TypeScript
- **Styling:** Tailwind CSS 4 + shadcn/ui
- **Package Manager:** pnpm

## Project Structure

```
src/
├── collections/
│   ├── Users/                    # Auth-enabled users (template)
│   ├── Pages/                    # CMS pages with layout builder (template)
│   ├── Posts/                    # Blog posts (template)
│   ├── Categories.ts             # Blog categories (template)
│   ├── Media.ts                  # Uploads with product association
│   ├── Products.ts               # Product catalog (marketing shell)
│   ├── ProductVariants.ts        # Sellable units (SKU, price, stock)
│   ├── ProductCategories.ts      # Nested product taxonomy
│   ├── ProductAttributes.ts      # Filter groups (Color, Size, etc.)
│   └── ProductAttributeValues.ts # Filter options (Red, XL, etc.)
├── app/
│   ├── (frontend)/               # Public pages and routes
│   └── (payload)/                # Admin panel and API routes
├── payload.config.ts             # Payload configuration
└── payload-types.ts              # Auto-generated types
```

## Quick Start

### Prerequisites

- Node.js >= 20.9.0
- pnpm >= 9
- Docker (for PostgreSQL)

### Setup

```bash
# 1. Install dependencies
pnpm install

# 2. Copy environment file
cp .env.example .env

# 3. Start PostgreSQL
pnpm docker:dev

# 4. Start the dev server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) and follow the on-screen instructions to create your first admin user. The admin panel is at [http://localhost:3000/admin](http://localhost:3000/admin).

### Stopping the Database

```bash
pnpm docker:dev:down
```

## E-Commerce Data Model

The product catalog uses a normalized relational schema optimized for PostgreSQL:

- **Products** — the marketing shell holding title, description, SEO, and categories. Each product is either `simple` (one variant auto-created) or `variable` (multiple manually managed variants).
- **Product Variants** — the sellable unit with SKU, price, stock, images, and attribute links. Junction tables in Postgres enable fast exact-match filtering.
- **Product Categories** — hierarchical taxonomy with parent references and display ordering.
- **Product Attributes** — filter groups (e.g., "Color", "Size").
- **Product Attribute Values** — filter options (e.g., "Red", "XL") linked to their attribute group.

## Available Scripts


| Script                        | Description                         |
| ----------------------------- | ----------------------------------- |
| `pnpm dev`                    | Start Next.js dev server            |
| `pnpm build`                  | Production build                    |
| `pnpm start`                  | Start production server             |
| `pnpm docker:dev`             | Start local PostgreSQL container    |
| `pnpm docker:dev:down`        | Stop local PostgreSQL container     |
| `pnpm generate:types`         | Regenerate Payload TypeScript types |
| `pnpm generate:importmap`     | Regenerate Payload import map       |
| `pnpm payload migrate:create` | Create a database migration         |
| `pnpm payload migrate`        | Run pending migrations              |
| `pnpm lint`                   | Run ESLint                          |
| `pnpm test`                   | Run all tests (integration + e2e)   |


## Working with PostgreSQL

### Local Development

The Postgres adapter has `push: true` for development, so schema changes are applied automatically without migrations. The `docker-compose.local.yml` runs a PostgreSQL 15 container with credentials matching `.env`.

### Migrations

For production deploys, create and run migrations:

```bash
# Create migration after schema changes
pnpm payload migrate:create

# Run migrations on the server (after build, before start)
pnpm payload migrate
```

## Docker

### Local Development

`docker-compose.local.yml` runs PostgreSQL only, exposing port 5432 to the host.

```bash
pnpm docker:dev
```

### Production

`docker-compose.yml` is configured for deployment (e.g., Hetzner VPS) with two services:

- **web** — builds the Next.js app from `Dockerfile`, exposes port 3000, mounts media volume
- **postgres** — PostgreSQL 15 on an internal network only (port 5432 not exposed to host)

```bash
docker compose up -d
```

## Seed

To seed the database with sample pages and posts, click the "seed database" link from the admin panel. This creates a demo user:

- Email: `demo-author@payloadcms.com`
- Password: `password`

> Seeding is destructive — it drops the current database. Only run on a fresh setup.

## Deployment

### Self-Hosting (Hetzner VPS)

1. Build: `pnpm build`
2. Run migrations: `pnpm payload migrate`
3. Start: `docker compose up -d`

### Vercel

See [Payload Vercel deployment docs](https://payloadcms.com/docs/production/deployment) for using `@payloadcms/db-vercel-postgres` and Vercel Blob storage.