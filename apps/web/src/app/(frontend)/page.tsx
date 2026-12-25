import { CmsPage } from '@/components/cms-page';
import { faqLd, organizationLd, plansLd, websiteLd } from '@/components/json-ld';
import { getCatalog } from '@/lib/catalog';
import { getPage, getSettings } from '@/lib/cms';
import { cmsMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  const [page, s] = await Promise.all([getPage('inicio'), getSettings()]);
  return cmsMetadata(page?.meta, { title: s.seoTitle || page?.title || s.name, description: s.seoDescription, path: '/' });
}

export default async function HomePage() {
  const [{ zones, plans }, s] = await Promise.all([getCatalog(), getSettings()]);
  const ld = [await organizationLd(zones, s), websiteLd(s), plansLd(plans.filter((p) => p.segment === 'residential')), ...(faqLd() ? [faqLd()!] : [])];
  return <CmsPage slug="inicio" extraLd={ld} />;
}
