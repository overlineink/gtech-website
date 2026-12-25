import { CmsPage } from '@/components/cms-page';
import { getPage } from '@/lib/cms';
import { cmsMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

const CURRENT: Record<string, string> = { noticias: 'Notícias' };

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = await getPage(slug);
  return cmsMetadata(page?.meta, { title: page?.title ?? 'G Tecnologia', path: `/${slug}` });
}

/** Qualquer página criada no CMS (sobre-nos, noticias, …). */
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <CmsPage slug={slug} current={CURRENT[slug]} />;
}
