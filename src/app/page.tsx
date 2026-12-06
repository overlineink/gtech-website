import Link from 'next/link';
import { campaign, company, faq, upsells } from '@data/site-content';
import { CoverageChecker } from '@/components/home/coverage-checker';
import { Hero } from '@/components/home/hero';
import { NetworkBand } from '@/components/home/network-band';
import { PromoCarousel, type Promo } from '@/components/home/promo-carousel';
import { Diagnostic } from '@/components/home/diagnostic';
import { PlansSection } from '@/components/home/plans-section';
import { JsonLd, faqLd, organizationLd, plansLd, websiteLd } from '@/components/json-ld';
import { Shell } from '@/components/shell';
import { getCatalog } from '@/lib/catalog';
import { formatKz, relativeMinutes } from '@/lib/format';
import { STATE_LABEL, getStatusSummary } from '@/lib/status';
import { Icon, type IconName } from '@/components/icons';

export const dynamic = 'force-dynamic';

const ZONE_CHIP: Record<string, { cls: string; label: string; icon: IconName }> = {
  available: { cls: 'bg-ok-bg text-ok-fg', label: 'Disponível', icon: 'check' },
  expanding: { cls: 'bg-warn-bg text-warn-fg', label: 'Sob consulta', icon: 'clock' },
  soon: { cls: 'bg-mnt-bg text-ink-2', label: 'Brevemente', icon: 'dash' },
};

export default async function HomePage({ searchParams }: { searchParams: Promise<{ segmento?: string; zona?: string }> }) {
  const sp = await searchParams;
  const [{ zones, plans }, status] = await Promise.all([getCatalog(), getStatusSummary()]);
  const first = status.active[0];
  const zoneNotice = first ? `${STATE_LABEL[first.severity].toLowerCase()} — ${first.serviceName}${first.zoneName ? ` em ${first.zoneName}` : ''}` : null;
  const priced = plans.filter((p) => p.segment === 'residential' && p.priceKz != null).map((p) => p.priceKz!);
  const fromKz = priced.length ? new Intl.NumberFormat('pt-AO').format(Math.min(...priced)) : '15 000';
  const live = zones.find((z) => z.status === 'available');

  const promos: Promo[] = [
    { kicker: live ? `Já disponível em ${live.name}` : 'Instalação rápida', title: `Internet instalada em ${(live?.installEta ?? '24–48 h').replace(/[[\]]/g, '').replace(/ /g, '\u00a0')}`, body: 'Um técnico da zona monta a antena Ubiquiti, configura o Wi-Fi e só sai quando estiver tudo a funcionar.', cta: { label: 'Pedir instalação', href: '/instalacao' }, tone: 'cyan', art: 'install' },
    { kicker: 'Cortes de energia', title: 'Faltou a luz? A internet continua.', body: 'Uma mini-UPS mantém o router e a antena ligados durante os cortes. Peça-a com a instalação.', cta: { label: 'Saber mais', href: '/instalacao#extras' }, tone: 'violet', art: 'power' },
    { kicker: 'Sem filas', title: 'Pague a fatura com Multicaixa Express', body: 'Na Área de Cliente entra com o seu número de telemóvel e paga em segundos, ou por referência Multicaixa.', cta: { label: 'Ir para a Área de Cliente', href: '/cliente' }, tone: 'blue', art: 'pay' },
  ];

  const shortcuts: { label: string; href: string; icon: IconName }[] = [
    { label: 'Estou sem internet', href: '/#diagnostico', icon: 'wifi' },
    { label: 'Pagar a fatura', href: '/cliente', icon: 'card' },
    { label: 'Pedir instalação', href: '/instalacao', icon: 'tool' },
    { label: 'Abrir ou acompanhar ticket', href: '/suporte', icon: 'ticket' },
    { label: 'Ver zonas de cobertura', href: '/cobertura', icon: 'pin' },
    { label: 'Internet para empresas', href: '/?segmento=empresas#planos', icon: 'building' },
  ];

  return (
    <Shell>
      <JsonLd data={[organizationLd(zones), websiteLd(), plansLd(plans), ...(faqLd() ? [faqLd()!] : [])]} />
      <Hero fromKz={fromKz} zoneName={live?.name ?? 'Luanda'} />

      <section id="cobertura" aria-labelledby="h-cobertura" className="scroll-mt-20 bg-white">
        <div className="wrap py-16"><CoverageChecker zones={zones} initialZone={sp.zona} /></div>
      </section>

      <section aria-labelledby="h-procura" className="bg-soft">
        <div className="wrap grid gap-10 py-16 lg:grid-cols-[300px_minmax(0,1fr)]">
          <div>
            <p className="text-lg text-muted">Olá.</p>
            <h2 id="h-procura" className="text-[26px] font-extrabold">O que procura hoje?</h2>
            <nav aria-label="Atalhos" className="mt-4">
              <ul>
                {shortcuts.map((q) => (
                  <li key={q.label}><Link href={q.href} className="link-row"><span className="flex items-center gap-3"><Icon name={q.icon} size={22} strokeWidth={1.8} className="text-brand" />{q.label}</span><Icon name="chevron" size={16} className="text-muted" /></Link></li>
                ))}
              </ul>
            </nav>
          </div>
          <PromoCarousel slides={promos} />
        </div>
      </section>

      {campaign.enabled && (
        <section className="wrap py-12">
          <div className="relative flex flex-wrap items-center justify-between gap-6 overflow-hidden rounded-2xl bg-brand p-8 text-white sm:p-12">
            <div aria-hidden="true" className="bg-waves absolute inset-0 opacity-60" />
            <div className="relative flex max-w-[600px] flex-col gap-2.5">
              <span className="kicker text-cyan">{campaign.eyebrow}</span>
              <h2 className="text-[32px] font-extrabold leading-[1.1] text-white sm:text-[40px]">{campaign.title}</h2>
              <p className="text-[#EEF2FF]">{campaign.body}</p>
            </div>
            <Link href={campaign.cta.href} className="btn-light relative">{campaign.cta.label}</Link>
          </div>
        </section>
      )}

      <PlansSection plans={plans} initialSegment={sp.segmento === 'empresas' ? 'business' : 'residential'} />

      <NetworkBand items={status.services.slice(0, 4).map((x) => ({ id: x.service.id, name: x.service.name, state: x.state }))} updated={relativeMinutes(status.generatedAt)} />

      <section id="diagnostico" aria-label="Diagnóstico rápido" className="scroll-mt-20 bg-white">
        <div className="wrap grid overflow-hidden py-16 md:grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)]">
          <div className="relative hidden min-h-[360px] items-center justify-center overflow-hidden rounded-l-2xl bg-night md:flex">
            <div aria-hidden="true" className="bg-waves absolute inset-0 opacity-70" />
            <svg viewBox="0 0 260 180" aria-hidden="true" className="relative w-[70%]">
              <rect x="20" y="80" width="220" height="70" rx="14" fill="#F4F6FF" />
              <path d="M70 80 L58 20 M190 80 L202 20" stroke="#F4F6FF" strokeWidth="8" strokeLinecap="round" />
              {[60, 95, 130, 165, 200].map((x, n) => <circle key={x} cx={x} cy="115" r="8" fill={n === 2 ? '#C27A00' : '#1E9E5A'} />)}
              <g fill="none" stroke="#19C3E6" strokeWidth="7" strokeLinecap="round"><path d="M100 40 a42 42 0 0 1 60 0" /><path d="M84 22 a66 66 0 0 1 92 0" opacity=".55" /></g>
            </svg>
          </div>
          <div className="overflow-hidden rounded-2xl md:rounded-l-none"><Diagnostic zoneNotice={zoneNotice} upsellPrice={upsells.miniUps.priceKz == null ? null : formatKz(upsells.miniUps.priceKz)} /></div>
        </div>
      </section>

      <section aria-labelledby="h-zonas" className="bg-soft">
        <div className="wrap grid gap-10 py-16 md:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)]">
          <div className="flex flex-col gap-3">
            <p className="kicker text-brand">Cobertura</p>
            <h2 id="h-zonas" className="text-[32px] font-extrabold leading-[1.05] sm:text-[40px]">Onde já estamos</h2>
            <p className="text-lg text-muted">Começámos em Cacuaco e chegamos a outras zonas de Luanda depois de um estudo da linha de vista da antena.</p>
            <Link href="/cobertura" className="btn-primary mt-2 self-start">Ver mapa de cobertura</Link>
          </div>
          <ul className="grid gap-x-8 sm:grid-cols-2">
            {zones.map((z) => {
              const c = ZONE_CHIP[z.status];
              return (
                <li key={z.slug}>
                  <Link href={`/cobertura/${z.slug}`} className="link-row">
                    <span className="flex flex-col"><span>Internet em {z.name}</span><span className={`text-sm font-semibold ${z.status === 'available' ? 'text-ok-fg' : 'text-warn-fg'}`}>{c.label}</span></span>
                    <Icon name="chevron" size={16} className="text-muted" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section aria-label="Ajuda" className="bg-white">
        <div className="wrap grid gap-8 py-16 md:grid-cols-3">
          {[
            { icon: 'search' as const, t: 'Encontre o plano certo', d: 'Diga quantas pessoas usam a internet em casa e indicamos o plano.', href: '/#planos' },
            { icon: 'help' as const, t: 'Tire todas as dúvidas', d: 'Abra um ticket ou consulte as perguntas frequentes. Respondemos em até ' + company.supportSla + '.', href: '/suporte' },
          ].map((x) => (
            <Link key={x.t} href={x.href} className="group flex flex-col gap-2 text-ink hover:text-ink">
              <Icon name={x.icon} size={28} strokeWidth={1.8} className="text-brand" />
              <span className="flex items-center justify-between font-display text-xl font-bold">{x.t}<Icon name="chevron" size={18} className="transition-transform group-hover:translate-x-1" /></span>
              <span className="text-muted">{x.d}</span>
            </Link>
          ))}
          <div className="flex flex-col gap-2">
            <Icon name="phone" size={28} strokeWidth={1.8} className="text-brand" />
            <span className="font-display text-xl font-bold">Prefere que lhe liguemos?</span>
            <span className="text-muted">Deixe-nos uma mensagem no WhatsApp e ligamos de volta, a qualquer hora.</span>
            <a href={company.whatsapp.href} className="btn-primary mt-1 self-start">Liguem-me</a>
          </div>
        </div>
      </section>

      <section id="perguntas" aria-labelledby="h-faq" className="scroll-mt-20 bg-white">
        <div className="wrap grid gap-10 border-t border-line py-16 md:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)]">
          <h2 id="h-faq" className="text-[32px] font-extrabold leading-[1.05] sm:text-[40px]">Perguntas frequentes</h2>
          <div className="border-t border-line">
            {faq.map((q) => (
              <details key={q.q} className="group border-b border-line">
                <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-4 font-display text-lg font-semibold marker:content-none">
                  {q.q}<Icon name="chevron" size={18} className="shrink-0 rotate-90 transition-transform group-open:-rotate-90" />
                </summary>
                <p className="pb-5 text-muted">{q.a.replace(/\s*\[(?:Confirmar|PREÇO)[^\]]*\]/gi, '').replace(/\[|\]/g, '')}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </Shell>
  );
}
