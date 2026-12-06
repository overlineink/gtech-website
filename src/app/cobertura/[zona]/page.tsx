import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { company, installation } from '@data/site-content';
import { Icon } from '@/components/icons';
import { JsonLd, breadcrumbLd, faqLd, plansLd } from '@/components/json-ld';
import { PageHero } from '@/components/page-hero';
import { Shell } from '@/components/shell';
import { StateChip } from '@/components/status-ui';
import { getCatalog, type ZoneDTO } from '@/lib/catalog';
import { formatKz } from '@/lib/format';
import { getNetworkStatus } from '@/lib/status';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ zona: string }> };

const clean = (s: string | null) => (s ?? '').replace(/[[\]]/g, '');
const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

async function load(slug: string) {
  const { zones, plans } = await getCatalog();
  const zone = zones.find((z) => z.slug === slug);
  return { zone, zones, plans };
}

function intro(z: ZoneDTO) {
  if (z.status === 'available') {
    return `A internet da G Tecnologia já está disponível em ${z.name}. Ligamos a sua casa ou empresa por ${lowerFirst(z.technology)}, com velocidades ${z.maxSpeed ? lowerFirst(z.maxSpeed) : 'à medida'} e apoio 24 horas.`;
  }
  if (z.status === 'expanding') {
    return `Em ${z.name} instalamos internet G Tecnologia por ${lowerFirst(z.technology)} depois de um estudo de viabilidade: confirmamos a linha de vista da antena até à sua morada e damos-lhe uma resposta rápida.`;
  }
  return `A rede da G Tecnologia ainda não chega a ${z.name}. Deixe o seu contacto e avisamos assim que a internet estiver disponível na sua zona.`;
}

function zoneFaq(z: ZoneDTO) {
  const fee = installation.feeKz ? `${formatKz(installation.feeKz)} mais a primeira mensalidade` : 'conforme proposta';
  return [
    {
      q: `A G Tecnologia tem internet em ${z.name}?`,
      a: z.status === 'available'
        ? `Sim. A internet G Tecnologia está disponível em ${z.name}, por ${z.technology}.`
        : z.status === 'expanding'
          ? `Sim, sob consulta. Em ${z.name} fazemos primeiro um estudo de viabilidade para confirmar a linha de vista da antena.`
          : `Ainda não. Pode pedir um aviso e contactamos assim que ${z.name} tiver cobertura.`,
    },
    { q: `Quanto custa instalar internet em ${z.name}?`, a: `A instalação custa ${fee}. Os planos residenciais começam nos 15 000 Kz por mês.` },
    { q: `Quanto tempo demora a instalação em ${z.name}?`, a: z.status === 'available' ? `Normalmente ${clean(z.installEta)} depois de confirmado o pedido.` : 'Depois do estudo de viabilidade, combinamos consigo o dia da visita do técnico.' },
    { q: 'Como peço apoio se ficar sem internet?', a: `O apoio é 24 horas: WhatsApp ou telefone ${company.phone24h.label}, ou abra um ticket no site.` },
  ];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { zone } = await load((await params).zona);
  if (!zone) return { title: 'Zona não encontrada', robots: { index: false } };
  const title = zone.status === 'soon' ? `Internet em ${zone.name} — brevemente` : `Internet em ${zone.name} — planos e instalação`;
  const description = zone.status === 'available'
    ? `Internet por antena em ${zone.name} com apoio 24 horas. Planos desde 15 000 Kz/mês, instalação em ${clean(zone.installEta)}. Peça já a sua instalação.`
    : zone.status === 'expanding'
      ? `Internet por antena em ${zone.name}, sob consulta após estudo de viabilidade. Planos desde 15 000 Kz/mês e apoio 24 horas.`
      : `A internet G Tecnologia chega brevemente a ${zone.name}. Peça um aviso por SMS.`;
  const path = `/cobertura/${zone.slug}`;
  return { title, description, alternates: { canonical: path }, openGraph: { url: path, title: `${title} · G Tecnologia`, description } };
}

export default async function ZonaPage({ params }: Props) {
  const { zone: z, zones, plans } = await load((await params).zona);
  if (!z) notFound();
  const status = z.status !== 'soon' ? await getNetworkStatus(z.slug) : null;
  const residential = plans.filter((p) => p.segment === 'residential' && p.priceKz != null);
  const faqs = zoneFaq(z);
  const others = zones.filter((o) => o.slug !== z.slug);

  return (
    <Shell current="Cobertura">
      <JsonLd data={[
        breadcrumbLd([{ name: 'Início', path: '/' }, { name: 'Cobertura', path: '/cobertura' }, { name: z.name, path: `/cobertura/${z.slug}` }]),
        ...(z.status !== 'soon' ? [plansLd(plans, z.name)] : []),
        faqLd(faqs)!,
      ]} />
      <PageHero kicker={z.status === 'available' ? 'Disponível' : z.status === 'expanding' ? 'Sob consulta' : 'Brevemente'} title={<>Internet em <span className="text-cyan">{z.name}</span></>} lede={<p>{intro(z)}</p>}>
        <div className="mt-2 flex flex-wrap gap-3">
          {z.status !== 'soon'
            ? <Link href={`/instalacao?zona=${z.slug}`} className="btn-light">{z.status === 'available' ? `Pedir instalação em ${z.name}` : 'Pedir estudo de viabilidade'}</Link>
            : <Link href={`/cobertura?zona=${z.slug}`} className="btn-light">Avisem-me quando chegar</Link>}
          <a href={company.whatsapp.href} className="btn-ghost-light">WhatsApp {company.whatsapp.label}</a>
        </div>
      </PageHero>
      <article className="wrap flex flex-col gap-12 pb-20 pt-8">
        <nav aria-label="Caminho" className="text-sm text-muted">
          <ol className="flex flex-wrap gap-1.5">
            <li><Link href="/">Início</Link> /</li>
            <li><Link href="/cobertura">Cobertura</Link> /</li>
            <li aria-current="page" className="text-ink-2">{z.name}</li>
          </ol>
        </nav>

        <section aria-labelledby="h-detalhes" className="flex max-w-[760px] flex-col gap-1">
          <h2 id="h-detalhes" className="mb-2 text-[24px] font-semibold">Como é a rede em {z.name}</h2>
          {[
            ['Tecnologia', z.technology],
            ['Velocidade máxima', z.maxSpeed ?? '—'],
            ['Prazo de instalação', clean(z.installEta)],
            ...(installation.feeKz ? [['Instalação', `${formatKz(installation.feeKz)} + 1.ª mensalidade`]] : []),
            ['Apoio ao cliente', company.hours],
          ].map(([a, b]) => (
            <p key={a} className="flex justify-between gap-3 border-t border-line py-2.5 text-[15px]"><span className="text-muted">{a}</span><span className="text-right font-medium">{b}</span></p>
          ))}
          {status && (
            <p className="flex items-center justify-between gap-3 border-t border-line py-2.5 text-[15px]">
              <span className="text-muted">Estado agora</span>
              <Link href={`/estado?zona=${z.slug}`} className="inline-flex items-center gap-2"><StateChip state={status.overall} /></Link>
            </p>
          )}
        </section>

        {z.status !== 'soon' && residential.length > 0 && (
          <section aria-labelledby="h-planos" className="flex flex-col gap-5">
            <h2 id="h-planos" className="text-[30px] font-semibold">Planos de internet em {z.name}</h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {residential.map((p) => (
                <li key={p.slug} className="flex flex-col gap-3 rounded-2xl border border-line p-6">
                  <h3 className="text-[22px] font-semibold">{p.name}{p.downloadMbps ? ` · ${p.downloadMbps} Mbps` : ''}</h3>
                  <p className="font-display text-[28px] font-semibold">{formatKz(p.priceKz)}<span className="text-base font-normal text-muted">/mês</span></p>
                  <ul className="flex flex-col gap-1.5 text-[15px] text-ink-2">
                    {p.features.map((f) => <li key={f} className="flex items-center gap-2"><Icon name="check" size={15} strokeWidth={3} className="text-ok-fg" />{f}</li>)}
                  </ul>
                  <Link href={`/instalacao?zona=${z.slug}&plano=${p.slug}`} className="btn-outline mt-auto">{p.ctaLabel ?? `Pedir ${p.name}`}</Link>
                </li>
              ))}
            </ul>
            <p className="text-[15px] text-muted">Para lojas e escritórios em {z.name}, <Link href="/?segmento=empresas#planos">peça uma proposta empresarial</Link>.</p>
          </section>
        )}

        <section aria-labelledby="h-faq" className="flex max-w-[760px] flex-col gap-3">
          <h2 id="h-faq" className="text-[30px] font-semibold">Perguntas frequentes</h2>
          {faqs.map((f) => (
            <details key={f.q} className="group border-b border-line py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-lg font-semibold marker:content-none">{f.q}<Icon name="chevron" size={18} className="shrink-0 rotate-90 transition-transform group-open:-rotate-90" /></summary>
              <p className="mt-2 text-ink-2">{f.a}</p>
            </details>
          ))}
        </section>

        <nav aria-labelledby="h-outras" className="flex flex-col gap-3">
          <h2 id="h-outras" className="text-[22px] font-semibold">Outras zonas</h2>
          <ul className="flex flex-wrap gap-2.5">
            {others.map((o) => <li key={o.slug}><Link href={`/cobertura/${o.slug}`} className="inline-flex min-h-11 items-center rounded-full border border-line px-4 text-[15px]">Internet em {o.name}</Link></li>)}
          </ul>
        </nav>
      </article>
    </Shell>
  );
}
