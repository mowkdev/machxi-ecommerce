```markdown
# E-Commerce MVP Technical Specification

## 1. Architecture Overview
* **Framework:** Next.js (App Router) + Payload CMS v3.
* **Starting Point:** Official Payload Website Template.
* **Database:** PostgreSQL (via Payload Postgres Adapter).
* **Deployment:** Single Docker container (Monolith) deployed to Hetzner VPS.

## 2. Directory Structure Strategy
All e-commerce logic will live directly within the existing Next.js `src/` directory.

```text
src/
├── collections/
│   ├── Users.ts                    (Existing)
│   ├── Media.ts                    (Existing - to be modified)
│   ├── Pages.ts                    (Existing)
│   ├── Products.ts                 (NEW)
│   ├── ProductVariants.ts          (NEW)
│   ├── ProductCategories.ts        (NEW)
│   ├── ProductAttributes.ts        (NEW - The Filter Groups)
│   └── ProductAttributeValues.ts   (NEW - The Exact Filter Options)
├── payload.config.ts               (Existing - to be updated)
```

## 3. Data Model & Schema Requirements

### A. Product Attributes (The Filter Groups)
This defines the taxonomy categories used for faceted filtering (e.g., Color, Size, Material).
* **Slug:** `product-attributes`
* **Fields:**
  * `name` (Text, required, unique - e.g., "Color")
  * `slug` (Text, unique, index)

### B. Product Attribute Values (The Filter Options)
This creates the single source of truth for all exact filter matches, ensuring strict indexing in PostgreSQL.
* **Slug:** `product-attribute-values`
* **Fields:**
  * `attribute` (Relationship to `product-attributes`, required, index)
  * `value` (Text, required - e.g., "Red", "XL")
  * `slug` (Text, unique, index)

### C. Product Categories
* **Slug:** `product-categories`
* **Fields:**
  * `title` (Text, required)
  * `slug` (Text, unique, index)
  * `parent` (Relationship to `product-categories` for nesting)
  * `displayOrder` (Number, default 0)
* **Hooks:**
  * `beforeChange`: Manage proper `displayOrder` of categories when a category is created or updated.

### D. Products (The Marketing Shell)
Acts as the umbrella document holding shared SEO and descriptive text.
* **Slug:** `products`
* **Fields:**
  * `title` (Text, required)
  * `slug` (Text, unique, index)
  * `description` (RichText)
  * `category` (Relationship to `product-categories`, hasMany: true)
  * `productType` (Select: 'simple' or 'variable', default 'simple', required)
* **Hooks:**
  * `afterChange`: If a product is created with `productType: 'simple'`, automatically generate a corresponding Variant in the `product-variants` collection titled "Default" with a baseline SKU.

### E. Product Variants (The Sellable Unit)
The strict database layer that manages inventory, pricing, and exact attribute routing.
* **Slug:** `product-variants`
* **Fields:**
  * `product` (Relationship to `products`, required, index)
  * `title` (Text - e.g., "Red - Large" or "Default", required)
  * `sku` (Text, unique, required)
  * `price` (Number, required)
  * `stock` (Number, required, default 0)
  * `images` (Array of relationships to `media`)
  * `attributes` (Relationship to `product-attribute-values`, hasMany: true, index: true). *Note: This strict Postgres relational mapping creates a junction table, allowing lightning-fast exact-match frontend filtering without scanning JSON arrays.*

### F. Media Modifications
Modify the existing `Media` collection natively provided by the template.
* Add a `relatedProduct` field (Relationship to `products`) to allow admins to filter the media library by product. Do not use file-system folders per SKU.

## 4. Local Development & Docker Infrastructure

### Local Development (`docker-compose.local.yml`)
* Run only PostgreSQL via Docker for local dev.
* Expose port `5432` to the host machine.
* Map a volume `local_pg_data` to `/var/lib/postgresql/data`.

### Production Deployment (`docker-compose.yml` for Hetzner)

**Service 1: web**
* Builds the Next.js `Dockerfile`.
* Exposes port `3000`.
* Volume mapping: `/opt/payload-data/media:/app/public/media` (or wherever `staticDir` is configured in `Media.ts`).

**Service 2: postgres**
* Runs PostgreSQL 15.
* **Crucial:** Do NOT expose port `5432` to the host in production.
* Volume mapping: `/opt/payload-data/db:/var/lib/postgresql/data`.
```