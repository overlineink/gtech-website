import type { CollectionConfig } from 'payload';
import { allow, anyone, hiddenUnless } from '../access';
import { afterChangeRevalidate } from '../hooks/revalidate';

export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: { singular: 'Categoria', plural: 'Categorias' },
  admin: { hideAPIURL: true, hidden: hiddenUnless('admin', 'editor', 'news'), useAsTitle: 'name', group: 'Conteúdo' },
  access: { read: anyone, create: allow('admin', 'editor', 'news'), update: allow('admin', 'editor', 'news'), delete: allow('admin', 'editor') },
  hooks: { afterChange: [afterChangeRevalidate] },
  fields: [
    { name: 'name', type: 'text', label: 'Nome', required: true },
    { name: 'slug', type: 'text', label: 'Endereço', required: true, unique: true, index: true },
  ],
};
