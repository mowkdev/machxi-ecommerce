## Context

The codebase is the official Payload CMS v3 Website Template running Next.js App Router with PostgreSQL. It ships with five collections (Pages, Posts, Media, Categories, Users) and two globals (Header, Footer). The existing `docker-compose.yml` is a leftover template artifact that provisions MongoDB—misaligned with the actual Postgres adapter already configured in `payload.config.ts`.

We need to add a product catalog data model (products, variants, categories, attributes) without disturbing the existing content collections or routing.

## Goals / Non-Goals

**Goals:**
- Define a normalized relational product schema optimized for PostgreSQL exact-match filtering via junction tables.
- Keep the catalog admin-manageable through Payload's built-in admin panel (no custom admin UI).
- Provide Docker infrastructure that matches the actual Postgres stack.
- Automatically create a "Default" variant for simple products to guarantee every product has at least one sellable unit.

**Non-Goals:**
- No storefront frontend (pages, cart, checkout) in this change—schema only.
- No payment integration, order management, or shipping.
- No search indexing, Algolia/Meilisearch integration, or custom API endpoints.
- No modifications to existing Pages, Posts, or site routing.
- No CI/CD pipeline configuration.

## Decisions

### 1. Separate ProductCategories vs reusing existing Categories

**Decision:** Create a new `product-categories` collection instead of reusing the template's `categories` (slug: `categories`).

**Rationale:** The existing `categories` collection is used by Posts and has no `parent`, `displayOrder`, or product-specific semantics. Mixing blog categories with product taxonomy would couple unrelated concerns and complicate access control. A dedicated collection keeps the e-commerce domain self-contained.

**Alternative considered:** Adding fields to the existing Categories collection—rejected because it would pollute the blog taxonomy and require conditional logic throughout.

### 2. Attribute/Value normalization (two collections)

**Decision:** Two separate collections—`product-attributes` (the groups like "Color", "Size") and `product-attribute-values` (the options like "Red", "XL")—instead of a single collection with nested arrays.

**Rationale:** This creates strict PostgreSQL foreign keys and junction tables on `product-variants.attributes`, enabling exact-match filtering without scanning JSON arrays. It also provides a single source of truth for all filter options across the admin panel.

**Alternative considered:** Storing attributes as a JSON array field on variants—rejected because it prevents relational indexing and makes faceted filtering slow at scale.

### 3. Simple/Variable product type with auto-generated default variant

**Decision:** Products have a `productType` select field (`simple` | `variable`). An `afterChange` hook on Products auto-creates a "Default" variant when a simple product is created.

**Rationale:** Every product must have at least one sellable unit (variant) for consistent cart/order logic downstream. Auto-generating the default variant removes admin friction for simple products.

### 4. Media extension via relatedProduct field

**Decision:** Add a `relatedProduct` relationship field to the existing Media collection rather than using filesystem folders per SKU.

**Rationale:** The template already has a well-configured Media collection with image sizes and folders. A relationship field is the lightest-touch modification and lets admins filter the media library by product in the admin panel without altering the upload pipeline.

### 5. Docker infrastructure alignment

**Decision:** Rewrite `docker-compose.yml` for production (PostgreSQL + web service, no exposed DB port) and add `docker-compose.local.yml` for local development (PostgreSQL only, exposed port 5432).

**Rationale:** The current `docker-compose.yml` provisions MongoDB with Yarn—completely misaligned with the Postgres adapter and pnpm package manager. Splitting local and production configs follows standard practice and matches the tech spec.

### 6. Slug generation strategy

**Decision:** Use Payload's built-in `slugField()` helper (from `@/fields/slug`) where the template already uses it. For new collections (ProductCategories, ProductAttributes, ProductAttributeValues), implement slug fields with the same pattern.

**Rationale:** Consistent with the existing codebase. The template already has a working `slugField` utility that generates slugs from title fields.

## Risks / Trade-offs

- **[Risk] afterChange hook for auto-creating variants could loop** → Mitigation: Use `req.context` flag (`skipVariantCreation`) and check `operation === 'create'` to ensure the hook fires only once.
- **[Risk] displayOrder hook complexity** → Mitigation: Keep it simple—default to 0 and only re-order when explicitly set. No automatic gap-filling or rebalancing in the MVP.
- **[Risk] Orphaned variants if a product is deleted** → Mitigation: Out of scope for MVP; Payload's admin shows related docs. Can add cascading deletes in a future change.
- **[Trade-off] No frontend in this change** → Acceptable for MVP: schema-first approach lets us validate the data model in the admin panel before building storefront pages.
- **[Trade-off] No composite unique constraint on variant attributes** → Payload doesn't natively support multi-column unique constraints. Uniqueness of attribute combinations per product will be enforced at the application level in a future iteration.
