## ADDED Requirements

### Requirement: ProductAttributes collection
The system SHALL provide a `product-attributes` collection (slug: `product-attributes`) with the following fields:
- `name` (text, required, unique) — the human-readable attribute group name (e.g., "Color", "Size").
- `slug` (text, unique, indexed) — URL-safe identifier, auto-generated from `name`.

The admin panel SHALL use `name` as the title field.

#### Scenario: Create an attribute group
- **WHEN** an admin creates a product attribute with name "Color"
- **THEN** a document is created with `name: "Color"` and `slug: "color"`

#### Scenario: Reject duplicate attribute name
- **WHEN** an admin attempts to create a product attribute with a name that already exists
- **THEN** the system SHALL reject the creation with a uniqueness error

### Requirement: ProductAttributeValues collection
The system SHALL provide a `product-attribute-values` collection (slug: `product-attribute-values`) with the following fields:
- `attribute` (relationship to `product-attributes`, required, indexed) — the parent attribute group.
- `value` (text, required) — the display value (e.g., "Red", "XL").
- `slug` (text, unique, indexed) — URL-safe identifier.

The admin panel SHALL use `value` as the title field.

#### Scenario: Create an attribute value linked to a group
- **WHEN** an admin creates a product attribute value with value "Red" linked to attribute "Color"
- **THEN** a document is created with `value: "Red"`, `attribute` referencing the "Color" document, and a generated `slug: "red"`

#### Scenario: Filter attribute values by attribute group
- **WHEN** an admin queries attribute values where `attribute` equals the "Size" document ID
- **THEN** the system SHALL return only values belonging to the "Size" group

### Requirement: ProductCategories collection
The system SHALL provide a `product-categories` collection (slug: `product-categories`) with the following fields:
- `title` (text, required) — category display name.
- `slug` (text, unique, indexed) — URL-safe identifier.
- `parent` (relationship to `product-categories`) — optional self-referential parent for nested categories.
- `displayOrder` (number, default 0) — controls sort order within the same parent level.

The admin panel SHALL use `title` as the title field.

#### Scenario: Create a top-level category
- **WHEN** an admin creates a product category with title "Electronics" and no parent
- **THEN** a document is created with `title: "Electronics"`, `slug: "electronics"`, `parent: null`, `displayOrder: 0`

#### Scenario: Create a nested subcategory
- **WHEN** an admin creates a product category with title "Laptops" and parent set to "Electronics"
- **THEN** a document is created with `parent` referencing the "Electronics" category

#### Scenario: displayOrder management on save
- **WHEN** a category is created or updated
- **THEN** the `beforeChange` hook SHALL ensure `displayOrder` defaults to 0 if not explicitly set

### Requirement: Products collection
The system SHALL provide a `products` collection (slug: `products`) with the following fields:
- `title` (text, required) — product display name.
- `slug` (text, unique, indexed) — URL-safe identifier.
- `description` (richText) — product description using Lexical editor.
- `category` (relationship to `product-categories`, hasMany: true) — one or more categories.
- `productType` (select: `simple` | `variable`, default `simple`, required) — determines whether variants are manually managed or auto-generated.

The admin panel SHALL use `title` as the title field.

#### Scenario: Create a simple product
- **WHEN** an admin creates a product with title "Basic T-Shirt" and productType "simple"
- **THEN** a document is created with `productType: "simple"` and `slug: "basic-t-shirt"`

#### Scenario: Create a variable product
- **WHEN** an admin creates a product with title "Premium T-Shirt" and productType "variable"
- **THEN** a document is created with `productType: "variable"` and no auto-generated variant

### Requirement: Auto-generate default variant for simple products
The system SHALL automatically create a variant when a simple product is first created.

#### Scenario: Simple product triggers default variant creation
- **WHEN** a product is created with `productType: "simple"`
- **THEN** the `afterChange` hook SHALL create a ProductVariant with `title: "Default"`, `sku` derived from the product slug (e.g., `"basic-t-shirt-default"`), `price: 0`, `stock: 0`, and `product` referencing the newly created product
- **AND** the hook SHALL pass `req` to maintain transaction atomicity
- **AND** the hook SHALL use a context flag to prevent re-triggering

#### Scenario: Variable product does not trigger default variant
- **WHEN** a product is created with `productType: "variable"`
- **THEN** no variant SHALL be auto-created

#### Scenario: Updating a product does not re-create variants
- **WHEN** an existing simple product is updated (not created)
- **THEN** the hook SHALL NOT create additional variants

### Requirement: ProductVariants collection
The system SHALL provide a `product-variants` collection (slug: `product-variants`) with the following fields:
- `product` (relationship to `products`, required, indexed) — the parent product.
- `title` (text, required) — variant display name (e.g., "Red - Large" or "Default").
- `sku` (text, unique, required) — stock-keeping unit identifier.
- `price` (number, required) — price in base currency units.
- `stock` (number, required, default 0) — available inventory count.
- `images` (array of upload fields referencing `media`) — variant-specific images.
- `attributes` (relationship to `product-attribute-values`, hasMany: true, indexed) — the specific attribute values for this variant, creating a junction table in PostgreSQL.

The admin panel SHALL use `title` as the title field.

#### Scenario: Create a variant with attributes
- **WHEN** an admin creates a variant for product "Premium T-Shirt" with title "Red - Large", sku "prem-tshirt-red-lg", price 29.99, stock 50, and attributes referencing "Red" and "Large"
- **THEN** a document is created with all specified fields and relational links to the attribute values

#### Scenario: SKU uniqueness enforced
- **WHEN** an admin attempts to create a variant with a SKU that already exists
- **THEN** the system SHALL reject the creation with a uniqueness error

### Requirement: Media collection extension
The existing Media collection SHALL be extended with a `relatedProduct` field (relationship to `products`) to allow admins to filter the media library by product.

#### Scenario: Associate media with a product
- **WHEN** an admin uploads an image and sets the `relatedProduct` field to "Basic T-Shirt"
- **THEN** the media document SHALL store the relationship to the "Basic T-Shirt" product

#### Scenario: Filter media library by product
- **WHEN** an admin filters the media library by `relatedProduct` equals "Basic T-Shirt"
- **THEN** only media documents associated with "Basic T-Shirt" SHALL be returned

### Requirement: Register all new collections in payload.config.ts
All five new collections (Products, ProductVariants, ProductCategories, ProductAttributes, ProductAttributeValues) SHALL be imported and added to the `collections` array in `payload.config.ts` alongside the existing collections.

#### Scenario: All collections registered
- **WHEN** the Payload application starts
- **THEN** the admin panel SHALL display navigation items for all new collections
- **AND** REST/GraphQL endpoints SHALL be available for all new collections
