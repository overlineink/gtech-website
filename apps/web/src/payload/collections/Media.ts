import type { CollectionConfig } from 'payload';
import { allow, anyone, hiddenUnless } from '../access';
import { afterChangeRevalidate } from '../hooks/revalidate';

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Ficheiro', plural: 'Multimédia' },
  admin: { hideAPIURL: true, hidden: hiddenUnless('admin', 'editor', 'news'), group: 'Conteúdo' },
  access: { read: anyone, create: allow('admin', 'editor', 'news'), update: allow('admin', 'editor', 'news'), delete: allow('admin', 'editor') },
  hooks: { afterChange: [afterChangeRevalidate] },
  upload: {
    mimeTypes: ['image/*', 'image/svg+xml', 'image/x-icon', 'image/vnd.microsoft.icon'],
    imageSizes: [
      { name: 'card', width: 768 },
      { name: 'large', width: 1600 },
    ],
    adminThumbnail: 'card',
  },
  fields: [
    { name: 'alt', type: 'text', label: 'Texto alternativo', required: true, admin: { description: 'Descreva a imagem para quem não a vê (e para o Google).' } },
  ],
};
