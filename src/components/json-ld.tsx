import { company, faq, installation } from '@data/site-content';
import type { PlanDTO, ZoneDTO } from '@/lib/catalog';
import { absolute } from '@/lib/site';

/** Insere dados estruturados schema.org (JSON-LD). */
export function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

const hasPlaceholder = (s: string) => /\[[^\]]*\]/.test(s);
const phoneE164 = company.phone24h.href.replace('tel:', '');

export const ORG_ID = () => absolute('/#organizacao');

/** Empresa + negócio local (fornecedor de internet). */
export function organizationLd(zones: ZoneDTO[]) {
  return {
    '@context': 'https://schema.org',
    '@type': ['Organization', 'LocalBusiness'],
    '@id': ORG_ID(),
    name: company.name,
    alternateName: ['Gtech', 'Giboia Tecnologia'],
    slogan: company.tagline,
    description: 'Fornecedor de internet por antena (Ubiquiti) em Cacuaco e Luanda, com apoio ao cliente 24 horas.',
    url: absolute('/'),
    logo: absolute('/logo.png'),
    image: absolute('/opengraph-image'),
    telephone: phoneE164,
    email: company.email.label,
    sameAs: [company.facebook],
    address: { '@type': 'PostalAddress', addressLocality: 'Luanda', addressRegion: 'Luanda', addressCountry: 'AO' },
    areaServed: zones.filter((z) => z.status !== 'soon').map((z) => ({ '@type': 'City', name: z.name, containedInPlace: { '@type': 'AdministrativeArea', name: 'Luanda, Angola' } })),
    openingHoursSpecification: { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: '00:00', closes: '23:59' },
    contactPoint: [{ '@type': 'ContactPoint', contactType: 'customer support', telephone: phoneE164, email: company.email.label, availableLanguage: 'Portuguese' }],
    priceRange: '15 000 Kz – 35 000 Kz/mês',
    currenciesAccepted: 'AOA',
  };
}

export function websiteLd() {
  return { '@context': 'https://schema.org', '@type': 'WebSite', '@id': absolute('/#website'), url: absolute('/'), name: company.name, inLanguage: 'pt-AO', publisher: { '@id': ORG_ID() } };
}

/** Planos com preço como ofertas do serviço de internet. */
export function plansLd(plans: PlanDTO[], areaName = 'Luanda') {
  const priced = plans.filter((p) => p.priceKz != null);
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    serviceType: 'Internet por antena',
    name: `Internet G Tecnologia em ${areaName}`,
    provider: { '@id': ORG_ID() },
    areaServed: areaName,
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Planos de internet',
      itemListElement: priced.map((p) => ({
        '@type': 'Offer',
        name: `Plano ${p.name}${p.downloadMbps ? ` — ${p.downloadMbps} Mbps` : ''}`,
        description: p.features.join(' · '),
        price: p.priceKz,
        priceCurrency: 'AOA',
        url: absolute(`/instalacao?plano=${p.slug}`),
        priceSpecification: { '@type': 'UnitPriceSpecification', price: p.priceKz, priceCurrency: 'AOA', unitText: 'MONTH', referenceQuantity: { '@type': 'QuantitativeValue', value: 1, unitCode: 'MON' } },
        ...(installation.feeKz ? { additionalProperty: { '@type': 'PropertyValue', name: 'Taxa de instalação', value: `${installation.feeKz} AOA` } } : {}),
      })),
    },
  };
}

/** Perguntas frequentes sem texto provisório. */
export function faqLd(items: { q: string; a: string }[] = faq) {
  const clean = items.filter((f) => !hasPlaceholder(f.q) && !hasPlaceholder(f.a));
  if (!clean.length) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: clean.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: absolute(it.path) })),
  };
}
