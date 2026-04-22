## 1. Product Attributes & Attribute Values Collections

- [x] 1.1 Create `src/collections/ProductAttributes.ts` with fields: `name` (text, required, unique), `slug` (text, unique, indexed); admin `useAsTitle: 'name'`; use `slugField()` pattern from existing codebase
- [x] 1.2 Create `src/collections/ProductAttributeValues.ts` with fields: `attribute` (relationship to `product-attributes`, required, indexed), `value` (text, required), `slug` (text, unique, indexed); admin `useAsTitle: 'value'`

## 2. Product Categories Collection

- [x] 2.1 Create `src/collections/ProductCategories.ts` with fields: `title` (text, required), `slug` (text, unique, indexed), `parent` (self-referential relationship to `product-categories`), `displayOrder` (number, default 0); admin `useAsTitle: 'title'`
- [x] 2.2 Add `beforeChange` hook to ProductCategories that defaults `displayOrder` to 0 when not explicitly set

## 3. Products Collection

- [x] 3.1 Create `src/collections/Products.ts` with fields: `title` (text, required), `slug` (text, unique, indexed), `description` (richText), `category` (relationship to `product-categories`, hasMany: true), `productType` (select: `simple` | `variable`, default `simple`, required); admin `useAsTitle: 'title'`
- [x] 3.2 Add `afterChange` hook to Products that auto-creates a "Default" variant (title: "Default", sku: `{product-slug}-default`, price: 0, stock: 0) when a simple product is created; use `req.context` flag to prevent loops; only fire on `operation === 'create'`; pass `req` for transaction atomicity

## 4. Product Variants Collection

- [x] 4.1 Create `src/collections/ProductVariants.ts` with fields: `product` (relationship to `products`, required, indexed), `title` (text, required), `sku` (text, unique, required), `price` (number, required), `stock` (number, required, default 0), `images` (array of upload fields referencing `media`), `attributes` (relationship to `product-attribute-values`, hasMany: true, indexed); admin `useAsTitle: 'title'`

## 5. Media Collection Extension

- [x] 5.1 Add `relatedProduct` field (relationship to `products`) to the existing `src/collections/Media.ts` collection

## 6. Payload Config Registration

- [x] 6.1 Import all five new collections in `src/payload.config.ts` and add them to the `collections` array alongside existing collections

## 7. Docker Infrastructure

- [x] 7.1 Create `docker-compose.local.yml` with a PostgreSQL 15 service: port 5432 exposed, `local_pg_data` volume mapped to `/var/lib/postgresql/data`, credentials via environment variables
- [x] 7.2 Rewrite `docker-compose.yml` for production: `web` service building from Dockerfile on port 3000 with media volume (`/opt/payload-data/media`), `postgres` service running PostgreSQL 15 with NO exposed port and data volume (`/opt/payload-data/db`), credentials via environment variables

## 8. Verification

- [x] 8.1 Run `pnpm build` to verify TypeScript compilation and Payload config validity with all new collections registered
