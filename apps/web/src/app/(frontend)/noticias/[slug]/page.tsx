/* eslint-disable @next/next/no-img-element */
import { RichText } from '@payloadcms/richtext-lexical/react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { JsonLd, breadcrumbLd } from '@/components/json-ld';
import { Shell } from '@/components/shell';
import { getPost, getSettings, mediaUrl } from '@/lib/cms';
import { formatDate } from '@/lib/format';
import { cmsMetadata } from '@/lib/seo';
import { absolute } from '@/lib/site';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  return cmsMetadata({ ...post.meta, image: post.meta?.image ?? post.cover }, { title: post.title, description: post.excerpt, path: `/noticias/${slug}`, type: 'article' });
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [post, s] = await Promise.all([getPost(slug), getSettings()]);
  if (!post) notFound();
  const cover = mediaUrl(post.cover, 'large');
  const cat = post.category && typeof post.category === 'object' ? post.category.name : null;
  return (
    <Shell current="Notícias">
      <JsonLd data={[
        { '@context': 'https://schema.org', '@type': 'NewsArticle', headline: post.title, description: post.excerpt, datePublished: post.publishedAt, dateModified: post.updatedAt,
          ...(cover ? { image: [cover] } : {}), mainEntityOfPage: absolute(`/noticias/${slug}`), publisher: { '@type': 'Organization', name: s.name, logo: { '@type': 'ImageObject', url: absolute('/logo.png') } } },
        breadcrumbLd([{ name: 'Início', path: '/' }, { name: 'Notícias', path: '/noticias' }, { name: post.title, path: `/noticias/${slug}` }]),
      ]} />
      <article className="wrap flex max-w-[760px] flex-col gap-5 pb-20 pt-14">
        <Link href="/noticias" className="text-sm">← Notícias</Link>
        <span className="flex items-center gap-2 text-sm text-muted">{cat && <span className="chip">{cat}</span>}{formatDate(post.publishedAt, { day: 'numeric', month: 'long', year: 'numeric' })}{post.readingMinutes ? ` · ${post.readingMinutes} min de leitura` : ''}</span>
        <h1 className="text-[36px] font-semibold leading-tight sm:text-[44px]">{post.title}</h1>
        <p className="text-lg text-muted">{post.excerpt}</p>
        {cover && <img src={cover} alt={(post.cover as { alt?: string }).alt ?? ''} className="rounded-3xl" />}
        {post.content && <div className="prose-gt flex flex-col gap-4 text-[17px] leading-relaxed text-ink-2"><RichText data={post.content} /></div>}
      </article>
    </Shell>
  );
}
