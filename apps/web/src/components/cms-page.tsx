import { notFound, permanentRedirect } from 'next/navigation';
import { RenderBlocks } from '@/components/blocks/render-blocks';
import { JsonLd, breadcrumbLd } from '@/components/json-ld';
import { Shell } from '@/components/shell';
import { getPage, getRedirects } from '@/lib/cms';

/** Página montada a partir dos blocos do CMS. */
export async function CmsPage({ slug, current, extraLd = [] }: { slug: string; current?: string; extraLd?: Record<string, unknown>[] }) {
  const page = await getPage(slug);
  const path0 = slug === 'inicio' ? '/' : `/${slug}`;
  if (!page) {
    const r = (await getRedirects()).find((x) => x.from === path0 || x.from === `${path0}/`);
    const to = r?.to?.type === 'custom' ? r.to.url : r?.to?.reference && typeof r.to.reference.value === 'object' ? (r.to.reference.relationTo === 'posts' ? `/noticias/${r.to.reference.value.slug}` : `/${r.to.reference.value.slug}`) : null;
    if (to) permanentRedirect(to);
    notFound();
  }
  const path = slug === 'inicio' ? '/' : `/${slug}`;
  const crumbs = slug === 'inicio' ? [] : [breadcrumbLd([{ name: 'Início', path: '/' }, { name: page.title, path }])];
  return (
    <Shell current={current}>
      {!!(crumbs.length + extraLd.length) && <JsonLd data={[...extraLd, ...crumbs]} />}
      <RenderBlocks blocks={page.layout} />
    </Shell>
  );
}
