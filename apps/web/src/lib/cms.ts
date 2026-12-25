import 'server-only';
import config from '@payload-config';
import { draftMode } from 'next/headers';
import { unstable_cache } from 'next/cache';
import { getPayload } from 'payload';
import type { Campaign, Footer, Header, Media, Page, Plan, Post, SiteSetting } from '@/payload-types';
import { CMS_TAG } from '@/payload/hooks/revalidate';

export const payload = () => getPayload({ config });

// A chave inclui a versão do deploy: um deploy novo (com migrações de conteúdo) nunca lê cache antiga.
const BUILD = process.env.VERCEL_DEPLOYMENT_ID ?? process.env.VERCEL_GIT_COMMIT_SHA ?? 'local';
const cached = <A extends unknown[], R>(key: string, fn: (...a: A) => Promise<R>) =>
  unstable_cache(fn, [BUILD, key], { tags: [CMS_TAG], revalidate: 3600 });

export const getSettings = cached('settings', async () => (await payload()).findGlobal({ slug: 'site-settings', depth: 1 }) as Promise<SiteSetting>);
export const getHeader = cached('header', async () => (await payload()).findGlobal({ slug: 'header' }) as Promise<Header>);
export const getFooter = cached('footer', async () => (await payload()).findGlobal({ slug: 'footer' }) as Promise<Footer>);
export const getCampaign = cached('campaign', async () => (await payload()).findGlobal({ slug: 'campaign' }) as Promise<Campaign>);

const findPage = cached('page', async (slug: string) => {
  const r = await (await payload()).find({ collection: 'pages', where: { slug: { equals: slug } }, depth: 2, limit: 1 });
  return (r.docs[0] ?? null) as Page | null;
});

/** Página do CMS pelo endereço. Em modo de pré-visualização lê o rascunho, sem cache. */
export async function getPage(slug: string): Promise<Page | null> {
  const { isEnabled } = await draftMode();
  if (!isEnabled) return findPage(slug);
  const r = await (await payload()).find({ collection: 'pages', where: { slug: { equals: slug } }, depth: 2, limit: 1, draft: true, overrideAccess: true });
  return (r.docs[0] ?? null) as Page | null;
}

export const getPlans = cached('plans', async () => {
  const r = await (await payload()).find({ collection: 'plans', where: { active: { equals: true }, segment: { equals: 'residential' } }, sort: 'sortOrder', limit: 20 });
  return r.docs as Plan[];
});

export const getPosts = cached('posts', async (limit: number) => {
  const r = await (await payload()).find({ collection: 'posts', where: { _status: { equals: 'published' } }, sort: '-publishedAt', limit, depth: 1 });
  return r.docs as Post[];
});

export const getPost = cached('post', async (slug: string) => {
  const r = await (await payload()).find({ collection: 'posts', where: { slug: { equals: slug }, _status: { equals: 'published' } }, limit: 1, depth: 1 });
  return (r.docs[0] ?? null) as Post | null;
});

export const getCategories = cached('categories', async () => (await (await payload()).find({ collection: 'categories', limit: 50, sort: 'name' })).docs);

export const getRedirects = cached('redirects', async () => (await (await payload()).find({ collection: 'redirects', limit: 500, depth: 1 })).docs);

/** URL de um ficheiro do CMS (ou null). */
export function mediaUrl(m: unknown, size?: 'card' | 'large'): string | null {
  if (!m || typeof m !== 'object') return null;
  const media = m as Media;
  return (size && media.sizes?.[size]?.url) || media.url || null;
}

/** Contactos já formatados para ligações (tel:, wa.me, mailto:). */
export function contacts(s: SiteSetting) {
  const digits = (v?: string | null) => (v ?? '').replace(/\D/g, '');
  const phone = s.phone ?? '';
  const wa = s.whatsapp || phone;
  return {
    phone: { label: phone, href: `tel:+244${digits(phone)}` },
    whatsapp: { label: wa, href: `https://wa.me/244${digits(wa)}` },
    email: { label: s.email ?? '', href: `mailto:${s.email ?? ''}` },
  };
}
