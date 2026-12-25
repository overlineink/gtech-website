import type { CollectionConfig } from 'payload';
import { allow, publishedOrSignedIn, hiddenUnless } from '../access';
import { iconField } from '../fields/link';
import { afterChangeRevalidate } from '../hooks/revalidate';

export const Posts: CollectionConfig = {
  slug: 'posts',
  labels: { singular: 'Notícia', plural: 'Notícias' },
  admin: { hideAPIURL: true, hidden: hiddenUnless('admin', 'editor', 'news'), useAsTitle: 'title', defaultColumns: ['title', 'category', '_status', 'publishedAt'], group: 'Conteúdo' },
  versions: { drafts: { schedulePublish: true }, maxPerDoc: 20 },
  access: { read: publishedOrSignedIn, create: allow('admin', 'editor', 'news'), update: allow('admin', 'editor', 'news'), delete: allow('admin', 'editor', 'news') },
  hooks: { afterChange: [afterChangeRevalidate] },
  defaultSort: '-publishedAt',
  fields: [
    { name: 'title', type: 'text', label: 'Título', required: true },
    { name: 'slug', type: 'text', label: 'Endereço', required: true, unique: true, index: true, admin: { position: 'sidebar', description: 'Ex.: instalacao-gratis-cacuaco' } },
    { name: 'publishedAt', type: 'date', label: 'Data', required: true, defaultValue: () => new Date(), admin: { position: 'sidebar', date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMM yyyy' } } },
    { name: 'category', type: 'relationship', relationTo: 'categories', label: 'Categoria', admin: { position: 'sidebar' } },
    { name: 'featured', type: 'checkbox', label: 'Em destaque', admin: { position: 'sidebar' } },
    { name: 'readingMinutes', type: 'number', label: 'Minutos de leitura', admin: { position: 'sidebar' } },
    { name: 'excerpt', type: 'textarea', label: 'Resumo', required: true },
    { name: 'cover', type: 'upload', relationTo: 'media', label: 'Imagem de capa' },
    iconField('icon', 'Mostrado quando não há imagem de capa.'),
    { name: 'content', type: 'richText', label: 'Texto' },
  ],
};
