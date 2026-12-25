import { CmsPage } from '@/components/cms-page';
import { getPage } from '@/lib/cms';
import { cmsMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  const page = await getPage('cobertura');
  return cmsMetadata(page?.meta, { title: page?.title ?? 'Cobertura', path: '/cobertura' });
}

export default function CoberturaPage() {
  return <CmsPage slug="cobertura" current="Cobertura" />;
}
