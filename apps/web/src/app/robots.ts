import type { MetadataRoute } from 'next';
import { absolute, isIndexable } from '@/lib/site';

export default function robots(): MetadataRoute.Robots {
  if (!isIndexable()) return { rules: { userAgent: '*', disallow: '/' } };
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/painel', '/cliente', '/api/'] },
    sitemap: absolute('/sitemap.xml'),
  };
}
