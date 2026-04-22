## Why

The existing codebase is the official Payload CMS Website Template—a content-focused site with Pages, Posts, Categories, Media, and Users. To build an MVP e-commerce store we need a product catalog with variants, pricing, inventory, and faceted filtering. None of these capabilities exist today.

## What Changes

- Add five new Payload collections: `Products`, `ProductVariants`, `ProductCategories`, `ProductAttributes`, and `ProductAttributeValues`.
- Add `beforeChange` / `afterChange` hooks for auto-generating default variants, managing category display order, and auto-generating slugs.
- Extend the existing `Media` collection with a `relatedProduct` field for product-scoped media filtering.
- Register all new collections in `payload.config.ts`.
- Replace the template's MongoDB-based `docker-compose.yml` with a PostgreSQL-based production compose file and add a new `docker-compose.local.yml` for local development.

## Capabilities

### New Capabilities
- `product-catalog`: Product, variant, category, attribute, and attribute-value collections with relationships, hooks, and admin configuration.
- `docker-infrastructure`: PostgreSQL-based Docker Compose files for both local development and production deployment on Hetzner VPS.

### Modified Capabilities
_(none — no existing spec-level requirements are changing)_

## Impact

- **Collections:** Five new files in `src/collections/`, one modified (`Media.ts`).
- **Config:** `payload.config.ts` updated with new collection imports and registrations.
- **Database:** New PostgreSQL tables and junction tables created by Payload migrations.
- **Infrastructure:** `docker-compose.yml` rewritten for PostgreSQL; new `docker-compose.local.yml` added.
- **Dependencies:** No new npm packages required (Postgres adapter already installed).
