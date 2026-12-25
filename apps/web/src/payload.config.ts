import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { postgresAdapter } from '@payloadcms/db-postgres';
import { redirectsPlugin } from '@payloadcms/plugin-redirects';
import { seoPlugin } from '@payloadcms/plugin-seo';
import { lexicalEditor } from '@payloadcms/richtext-lexical';
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob';
import { pt } from '@payloadcms/translations/languages/pt';
import { buildConfig } from 'payload';
import sharp from 'sharp';
import { allow, anyone, hiddenUnless } from './payload/access';
import { Categories } from './payload/collections/Categories';
import { Media } from './payload/collections/Media';
import { Pages } from './payload/collections/Pages';
import { Plans } from './payload/collections/Plans';
import { Posts } from './payload/collections/Posts';
import { Users } from './payload/collections/Users';
import { Zones } from './payload/collections/Zones';
import { Campaign } from './payload/globals/Campaign';
import { Footer } from './payload/globals/Footer';
import { Header } from './payload/globals/Header';
import { SiteSettings } from './payload/globals/SiteSettings';
import { afterChangeRevalidate } from './payload/hooks/revalidate';

const dirname = path.dirname(fileURLToPath(import.meta.url));
const siteUrl = (process.env.SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000')).replace(/\/+$/, '');

export default buildConfig({
  serverURL: process.env.PAYLOAD_PUBLIC_SERVER_URL || undefined,
  secret: process.env.PAYLOAD_SECRET || process.env.SESSION_SECRET || '',
  admin: {
    user: Users.slug,
    theme: 'light',
    avatar: 'default',
    meta: { titleSuffix: ' · CMS G Tecnologia', icons: [{ rel: 'icon', url: '/icon.svg' }] },
    importMap: { baseDir: path.resolve(dirname) },
    components: {
      graphics: { Logo: '/payload/admin/Logo#Logo', Icon: '/payload/admin/Logo#Icon' },
      beforeNavLinks: ['/payload/admin/NavExtra#default'],
      views: {
        dashboard: { Component: '/payload/admin/Dashboard#default' },
        pedidos: { Component: '/payload/admin/Pedidos#default', path: '/pedidos', meta: { title: 'Pedidos' } },
      },
    },
    dateFormat: 'd MMM yyyy, HH:mm',
  },
  i18n: { supportedLanguages: { pt }, fallbackLanguage: 'pt' },
  collections: [Pages, Posts, Categories, Plans, Zones, Media, Users],
  globals: [Header, Footer, Campaign, SiteSettings],
  editor: lexicalEditor(),
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL || '' },
    schemaName: 'cms',
    push: false,
    migrationDir: path.resolve(dirname, 'payload/migrations'),
  }),
  sharp,
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  plugins: [
    seoPlugin({
      collections: ['pages', 'posts'],
      uploadsCollection: 'media',
      tabbedUI: true,
      generateURL: ({ doc, collectionSlug }) => {
        const slug = (doc as { slug?: string })?.slug ?? '';
        if (collectionSlug === 'posts') return `${siteUrl}/noticias/${slug}`;
        return `${siteUrl}/${slug === 'inicio' ? '' : slug}`;
      },
      fields: ({ defaultFields }) => [
        ...defaultFields,
        { name: 'canonical', type: 'text', label: 'URL canónico', admin: { description: 'Vazio = o próprio endereço da página.' } },
        { name: 'noindex', type: 'checkbox', label: 'Esconder do Google (noindex)' },
      ],
    }),
    redirectsPlugin({
      collections: ['pages', 'posts'],
      overrides: {
        labels: { singular: 'Redirecionamento', plural: 'Redirecionamentos' },
        admin: { group: 'Sistema', hidden: hiddenUnless('admin') },
        access: { read: anyone, create: allow('admin'), update: allow('admin'), delete: allow('admin') },
        hooks: { afterChange: [afterChangeRevalidate] },
      },
    }),
    vercelBlobStorage({
      enabled: !!process.env.BLOB_READ_WRITE_TOKEN,
      collections: { media: true },
      token: process.env.BLOB_READ_WRITE_TOKEN,
    }),
  ],
});
