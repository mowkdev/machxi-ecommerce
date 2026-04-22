import type { CollectionConfig } from 'payload'

import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'
import { slugField } from 'payload'

export const ProductAttributeValues: CollectionConfig = {
  slug: 'product-attribute-values',
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  admin: {
    useAsTitle: 'value',
    group: 'Shop',
  },
  fields: [
    {
      name: 'attribute',
      type: 'relationship',
      relationTo: 'product-attributes',
      required: true,
      index: true,
    },
    {
      name: 'value',
      type: 'text',
      required: true,
    },
    slugField({
      fieldToUse: 'value',
      position: undefined,
    }),
  ],
}
