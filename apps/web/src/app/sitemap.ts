import type { MetadataRoute } from 'next';
import { getZones } from '@/lib/catalog';
import { payload } from '@/lib/cms';
import { absolute } from '@/lib/site';

export const dynamic = 'force-dynamic';

type Seo = { meta?: { noindex?: boolean | null } | null };

/** Sitemap: páginas e notícias publicadas no CMS (sem as marcadas como noindex), zonas e páginas de serviço. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const p = await payload();
  const [zones, pages, posts] = await Promise.all([
    getZones().catch(() => []),
    p.find({ collection: 'pages', where: { _status: { equals: 'published' } }, limit: 200, depth: 0 }).then((r) => r.docs).catch(() => []),
    p.find({ collection: 'posts', where: { _status: { equals: 'published' } }, limit: 1000, depth: 0, sort: '-publishedAt' }).then((r) => r.docs).catch(() => []),
  ]);
  const visible = <T extends Seo>(d: T) => !d.meta?.noindex;
  return [
    ...pages.filter(visible).map((d) => ({ url: absolute(d.slug === 'inicio' ? '/' : `/${d.slug}`), lastModified: new Date(d.updatedAt), changeFrequency: 'weekly' as const, priority: d.slug === 'inicio' ? 1 : 0.8 })),
    ...posts.filter(visible).map((d) => ({ url: absolute(`/noticias/${d.slug}`), lastModified: new Date(d.updatedAt), changeFrequency: 'monthly' as const, priority: 0.6 })),
    ...zones.map((z) => ({ url: absolute(`/cobertura/${z.slug}`), lastModified: now, changeFrequency: 'weekly' as const, priority: z.status === 'available' ? 0.9 : 0.6 })),
    { url: absolute('/instalacao'), lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: absolute('/estado'), lastModified: now, changeFrequency: 'hourly', priority: 0.7 },
    { url: absolute('/suporte'), lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
  ];
}
