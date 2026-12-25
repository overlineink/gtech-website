import 'server-only';
import type { Metadata } from 'next';
import { getSettings, mediaUrl } from '@/lib/cms';
import { isIndexable } from '@/lib/site';

type Meta = { title?: string | null; description?: string | null; image?: unknown; canonical?: string | null; noindex?: boolean | null } | null | undefined;

/** Metadados de uma página/notícia a partir do separador SEO do CMS, com os valores gerais como recurso. */
export async function cmsMetadata(meta: Meta, fallback: { title: string; description?: string | null; path: string; type?: 'website' | 'article' }): Promise<Metadata> {
  const s = await getSettings();
  const title = meta?.title || fallback.title;
  const description = meta?.description || fallback.description || s.seoDescription || undefined;
  const image = mediaUrl(meta?.image, 'large') ?? mediaUrl(s.seoImage, 'large') ?? '/og';
  const canonical = meta?.canonical || fallback.path;
  const index = isIndexable() && !meta?.noindex;
  return {
    title: fallback.path === '/' ? { absolute: title } : title,
    description,
    alternates: { canonical },
    openGraph: { title, description, url: canonical, type: fallback.type ?? 'website', ...(image ? { images: [{ url: image }] } : {}) },
    twitter: { card: 'summary_large_image', title, description, ...(image ? { images: [image] } : {}) },
    ...(index ? {} : { robots: { index: false, follow: !meta?.noindex } }),
  };
}
