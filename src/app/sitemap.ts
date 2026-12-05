import type { MetadataRoute } from 'next';
import { getZones } from '@/lib/catalog';
import { absolute } from '@/lib/site';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const zones = await getZones().catch(() => []);
  return [
    { url: absolute('/'), lastModified: now, changeFrequency: 'daily', priority: 1 },
    { url: absolute('/cobertura'), lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    ...zones.map((z) => ({ url: absolute(`/cobertura/${z.slug}`), lastModified: now, changeFrequency: 'weekly' as const, priority: z.status === 'available' ? 0.9 : 0.6 })),
    { url: absolute('/instalacao'), lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: absolute('/estado'), lastModified: now, changeFrequency: 'hourly', priority: 0.7 },
    { url: absolute('/suporte'), lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
  ];
}
