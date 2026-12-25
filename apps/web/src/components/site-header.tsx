/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { getCampaign, getHeader, getSettings, mediaUrl } from '@/lib/cms';
import { getStatusSummary } from '@/lib/status';
import { Icon, WarnTriangle } from './icons';
import { MobileMenu } from './mobile-menu';

export async function CampaignRibbon() {
  const c = await getCampaign();
  if (!c.enabled || !c.title || (c.endsAt && new Date(c.endsAt) < new Date())) return null;
  return (
    <div className="bg-[linear-gradient(90deg,#1D3FA8_0%,#6B45C2_100%)] text-white">
      <div className="wrap flex min-h-12 flex-wrap items-center justify-center gap-x-4 gap-y-1 py-2 text-center text-[13px]">
        <b className="font-semibold">{c.title}</b>
        {c.text && <span className="text-white/85">{c.text}</span>}
        {c.cta?.label && c.cta.href && <Link href={c.cta.href} className="rounded-full bg-white px-3.5 py-1 text-[13px] font-semibold text-brand-700 no-underline hover:text-brand-700">{c.cta.label}</Link>}
      </div>
    </div>
  );
}

export async function SiteHeader({ current }: { current?: string }) {
  const [h, s, summary] = await Promise.all([getHeader(), getSettings(), getStatusSummary()]);
  const ok = summary.overall === 'ok';
  const logo = mediaUrl(s.logo) ?? '/logo.png';
  const nav = h.nav ?? [];
  return (
    <>
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-white">Saltar para o conteúdo</a>
      <CampaignRibbon />
      <div className="bg-surface text-[13px]">
        <div className="wrap flex min-h-10 flex-wrap items-center justify-between gap-2">
          <nav aria-label="Secundária" className="hidden gap-5 sm:flex">
            {(h.topLinks ?? []).map((l, i) => (
              <Link key={l.href + i} href={l.href} className={i === 0 ? 'border-b-2 border-ink py-2 font-semibold text-ink' : 'py-2 text-ink-2'}>{l.label}</Link>
            ))}
          </nav>
          <Link href="/estado" className="flex items-center gap-1.5 text-ink-2">
            {ok ? <span aria-hidden="true" className="h-2 w-2 rounded-full bg-ok-bar" /> : <WarnTriangle />}
            {summary.text} · estado da rede
          </Link>
        </div>
      </div>
      <header className="border-b border-line bg-white">
        <div className="wrap flex min-h-[76px] items-center justify-between gap-4">
          <Link href="/" aria-label={`${s.name} — início`}><img src={logo} alt={s.name} className="h-10 w-auto sm:h-11" /></Link>
          <nav aria-label="Principal" className="hidden gap-7 text-[15px] font-medium lg:flex">
            {nav.map((n) => (
              <Link key={n.href} href={n.href} aria-current={current === n.label ? 'page' : undefined}
                className="text-ink hover:text-ink aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-8">{n.label}</Link>
            ))}
          </nav>
          <div className="hidden gap-2.5 md:flex">
            {h.secondary?.href && <Link href={h.secondary.href} className="btn-outline">{h.secondary.label}</Link>}
            {h.primary?.href && <Link href={h.primary.href} className="btn-primary">{h.primary.label}</Link>}
          </div>
          <div className="flex gap-2 md:hidden">
            <Link href="/cliente" aria-label="Área de Cliente" className="btn-outline w-12 px-0"><Icon name="user" size={20} strokeWidth={2} /></Link>
            <MobileMenu items={[...nav.map((n) => ({ label: n.label, href: n.href })), ...(h.secondary?.href ? [{ label: h.secondary.label, href: h.secondary.href }] : []), ...(h.primary?.href ? [{ label: h.primary.label, href: h.primary.href }] : [])]} />
          </div>
        </div>
      </header>
    </>
  );
}
