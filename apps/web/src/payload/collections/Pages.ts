import type { CollectionConfig } from 'payload';
import { allow, publishedOrSignedIn, hiddenUnless } from '../access';
import { ALL_BLOCKS } from '../blocks';
import { afterChangeRevalidate } from '../hooks/revalidate';

export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: { singular: 'Página', plural: 'Páginas' },
  admin: { hideAPIURL: true, hidden: hiddenUnless('admin', 'editor'), useAsTitle: 'title', defaultColumns: ['title', 'slug', '_status', 'updatedAt'], group: 'Conteúdo' },
  versions: { drafts: true, maxPerDoc: 20 },
  access: { read: publishedOrSignedIn, create: allow('admin', 'editor'), update: allow('admin', 'editor'), delete: allow('admin') },
  hooks: { afterChange: [afterChangeRevalidate] },
  fields: [
    { name: 'title', type: 'text', label: 'Título', required: true },
    { name: 'slug', type: 'text', label: 'Endereço', required: true, unique: true, index: true, admin: { position: 'sidebar', description: '“inicio” é a página inicial. Outras: cobertura, sobre-nos, noticias…' } },
    { name: 'layout', type: 'blocks', label: 'Blocos da página', blocks: ALL_BLOCKS },
  ],
};
