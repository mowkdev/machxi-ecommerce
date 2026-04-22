import type { CollectionConfig } from 'payload'

import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'
import { slugField } from 'payload'

export const Products: CollectionConfig = {
  slug: 'products',
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  admin: {
    useAsTitle: 'title',
    group: 'Shop',
    defaultColumns: ['title', 'productType', 'slug', 'createdAt'],
  },
  hooks: {
    afterChange: [
      async ({ doc, operation, req, context }) => {
        if (context.skipVariantCreation) return
        if (operation !== 'create') return
        if (doc.productType !== 'simple') return

        await req.payload.create({
          collection: 'product-variants',
          data: {
            product: doc.id,
            title: 'Default',
            sku: `${doc.slug}-default`,
            price: 0,
            stock: 0,
          },
          context: { skipVariantCreation: true },
          req,
        })
      },
    ],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    slugField({
      position: undefined,
    }),
    {
      name: 'description',
      type: 'richText',
    },
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'product-categories',
      hasMany: true,
    },
    {
      name: 'productType',
      type: 'select',
      required: true,
      defaultValue: 'simple',
      options: [
        { label: 'Simple', value: 'simple' },
        { label: 'Variable', value: 'variable' },
      ],
    },
  ],
}
