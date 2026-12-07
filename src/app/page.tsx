import Link from 'next/link';
import { campaign, company, faq, quickLinks, upsells } from '@data/site-content';
import { CoverageChecker } from '@/components/home/coverage-checker';
import { Diagnostic } from '@/components/home/diagnostic';
import { PlansSection } from '@/components/home/plans-section';
import { Icon, type IconName } from '@/components/icons';
import { JsonLd, faqLd, organizationLd, plansLd, websiteLd } from '@/components/json-ld';
import { NetworkArcs } from '@/components/network-arcs';
import { Shell } from '@/components/shell';
import { STATE_STYLE } from '@/components/status-ui';
import { getCatalog } from '@/lib/catalog';
import { formatKz, greeting, relativeMinutes } from '@/lib/format';
import { STATE_LABEL, getStatusSummary } from '@/lib/status';

export const dynamic = 'force-dynamic';

const ZONE_CHIP: Record<string, { cls: string; label: string; icon: IconName }> = {
  available: { cls: 'bg-ok-bg text-ok-fg', label: 'Disponível', icon: 'check' },
  expanding: { cls: 'bg-warn-bg text-warn-fg', label: 'Sob consulta', icon: 'clock' },
  soon: { cls: 'bg-mnt-bg text-ink-2', label: 'Brevemente', icon: 'dash' },
};

export default async function HomePage({ searchParams }: { searchParams: Promise<{ segmento?: string; zona?: string }> }) {
  const sp = await searchParams;
  const [{ zones, plans }, status] = await Promise.all([getCatalog(), getStatusSummary()]);
  const arcServices = status.services.slice(0, 4);
  const first = status.active[0];
  const zoneNotice = first ? `${STATE_LABEL[first.severity].toLowerCase()} — ${first.serviceName}${first.zoneName ? ` em ${first.zoneName}` : ''}` : null;
  const ariaStatus = `Estado da rede agora: ${arcServices.map((x) => `${x.service.name} ${STATE_LABEL[x.state]}`).join(', ')}. Ver detalhes.`;

  return (
    <Shell>
      <JsonLd data={[organizationLd(zones), websiteLd(), plansLd(plans), ...(faqLd() ? [faqLd()!] : [])]} />
      <section className="wrap flex flex-wrap items-start gap-12 pb-14 pt-12 sm:pt-16">
        <div className="min-w-0 flex-[1_1_560px]">
          <CoverageChecker zones={zones} greeting={greeting()} initialZone={sp.zona} />
        </div>
        <Link href="/estado" aria-label={ariaStatus} className="w-full max-w-[420px] flex-[1_1_340px] text-ink hover:text-ink">
          <div className="card flex flex-col gap-4 p-7">
            <div className="flex items-center justify-between"><span className="font-display text-[17px] font-semibold">A rede, agora</span><span className="text-xs text-subtle">atualizado {relativeMinutes(status.generatedAt)}</span></div>
            <NetworkArcs states={arcServices.map((x) => x.state)} className="h-auto max-h-[210px] w-full" />
            <ul className="flex flex-col">
              {arcServices.map((x) => {
                const st = STATE_STYLE[x.state];
                return (
                  <li key={x.service.id} className="flex items-center justify-between gap-2.5 border-t border-line py-2 text-sm">
                    <span className="flex items-center gap-2.5"><span className="w-[52px] font-display text-[11px] font-semibold text-subtle">{x.service.arcLabel}</span>{x.service.name}</span>
                    <span className={`flex items-center gap-1.5 font-semibold ${x.state === 'ok' ? 'text-ok-fg' : x.state === 'degraded' ? 'text-warn-fg' : x.state === 'outage' ? 'text-down-fg' : 'text-mnt-fg'}`}>
                      <Icon name={st.icon} size={14} strokeWidth={3} />{st.label}
                    </span>
                  </li>
                );
              })}
            </ul>
            <span className="text-sm font-semibold text-brand">Ver estado completo →</span>
          </div>
        </Link>
      </section>

      <section className="wrap flex flex-col gap-3.5 pb-14">
        <h2 className="text-2xl font-semibold">Olá. O que procura hoje?</h2>
        <nav aria-label="Atalhos" className="flex flex-wrap gap-2.5">
          {quickLinks.map((q) => <Link key={q.label} href={q.href} className="pill">{q.label}</Link>)}
        </nav>
      </section>

      <section id="diagnostico" className="wrap grid scroll-mt-4 gap-4 pb-[72px] md:grid-cols-3">
        <Diagnostic zoneNotice={zoneNotice} upsellPrice={formatKz(upsells.miniUps.priceKz)} />
        <Link href="/cliente" className="card flex min-h-[220px] flex-col justify-between gap-4 p-7 text-ink hover:text-ink">
          <span className="font-display text-2xl font-semibold">Pague a fatura com Multicaixa Express</span>
          <span className="text-muted">Ou por referência Multicaixa. Sem filas, na Área de Cliente.</span>
          <span className="font-semibold text-brand">Pagar fatura →</span>
        </Link>
      </section>

      {campaign.enabled && (
        <section className="wrap pb-[72px]">
          <div className="relative flex flex-wrap items-center justify-between gap-6 overflow-hidden rounded-[28px] bg-[linear-gradient(110deg,#1F4FD8_0%,#4A3FC8_55%,#6B45C2_100%)] p-8 text-white sm:p-12">
            <NetworkArcs states={[]} gradientId="gk-promo" className="pointer-events-none absolute -bottom-16 -right-8 w-[380px] opacity-25 [&_path]:stroke-white" />
            <div className="relative flex max-w-[600px] flex-col gap-2.5">
              <span className="eyebrow text-[#E1E8FF]">{campaign.eyebrow}</span>
              <h2 className="text-[32px] font-semibold leading-[1.1] text-white sm:text-[40px]">{campaign.title}</h2>
              <p className="text-[#EEF2FF]">{campaign.body}</p>
            </div>
            <Link href={campaign.cta.href} className="btn-light relative">{campaign.cta.label}</Link>
          </div>
        </section>
      )}

      <PlansSection plans={plans} initialSegment={sp.segmento === 'empresas' ? 'business' : 'residential'} />

      <section className="wrap flex flex-wrap gap-10 py-[72px]">
        <div className="flex min-w-0 flex-[1_1_360px] flex-col gap-3.5">
          <h2 className="text-[36px] font-semibold sm:text-[44px]">Onde já estamos</h2>
          <p className="text-muted">A rede cresce todos os meses. Sem cobertura na sua zona? Deixe o contacto e avisamos.</p>
          <Link href="/cobertura" className="btn-outline self-start">Ver mapa de cobertura</Link>
        </div>
        <ul className="flex min-w-0 flex-[1_1_560px] flex-wrap content-start gap-2.5">
          {zones.map((z) => {
            const c = ZONE_CHIP[z.status];
            return <li key={z.slug}><Link href={`/cobertura/${z.slug}`} className={`inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-[15px] font-medium hover:opacity-85 ${c.cls}`}><Icon name={c.icon} size={16} strokeWidth={2.6} />Internet em {z.name} · {c.label}</Link></li>;
          })}
        </ul>
      </section>

      <section id="contactos" className="bg-surface">
        <div className="wrap flex flex-wrap gap-10 py-[72px]">
          <div className="flex min-w-0 flex-[1_1_380px] flex-col gap-4">
            <h2 className="text-[36px] font-semibold sm:text-[44px]">Fale connosco</h2>
            <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(170px,1fr))]">
              {[
                { t: 'WhatsApp', d: `${company.whatsapp.label} · 24h`, h: company.whatsapp.href },
                { t: 'Telefone', d: `${company.phone24h.label} · 24h`, h: company.phone24h.href },
                { t: 'Ticket online', d: `Resposta em até ${company.supportSla}`, h: '/suporte' },
                { t: 'E-mail', d: company.email.label, h: company.email.href },
              ].map((c) => (
                <a key={c.t} href={c.h} className="rounded-[20px] bg-white p-5 text-ink hover:text-ink"><b className="font-display text-[17px]">{c.t}</b><span className="block text-sm text-muted">{c.d}</span></a>
              ))}
            </div>
          </div>
          <div className="flex min-w-0 flex-[1_1_480px] flex-col gap-2.5">
            {faq.map((q) => (
              <details key={q.q} className="group rounded-[20px] bg-white px-[22px] py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-[17px] font-medium marker:content-none">
                  {q.q}<span aria-hidden="true" className="transition-transform group-open:rotate-180">⌄</span>
                </summary>
                <p className="mt-2.5 text-[15px] text-muted">{q.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </Shell>
  );
}
