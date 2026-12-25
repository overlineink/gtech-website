/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import type { Page } from '@/payload-types';
import { CoverageChecker } from '@/components/home/coverage-checker';
import { Diagnostic } from '@/components/home/diagnostic';
import { PlansSection } from '@/components/home/plans-section';
import { Icon, isIconName, type IconName } from '@/components/icons';
import { getCatalog } from '@/lib/catalog';
import { contacts, getPlans, getPosts, getCategories, getSettings, mediaUrl } from '@/lib/cms';
import { formatDate } from '@/lib/format';
import { STATE_LABEL, getStatusSummary } from '@/lib/status';
import { WaitlistForm } from './waitlist-form';
import { CoverageMapReal } from '@/components/coverage-map-real';

type Block = NonNullable<Page['layout']>[number];
type Of<T extends Block['blockType']> = Extract<Block, { blockType: T }>;
const ic = (v: unknown, fb: IconName = 'wifi'): IconName => (isIconName(v) ? v : fb);
const Bubble = ({ name, dark }: { name: IconName; dark?: boolean }) => (
  <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${dark ? 'bg-white/10 text-white' : 'bg-brand-50 text-brand'}`}><Icon name={name} size={20} strokeWidth={2} /></span>
);
const btnFor = (i: number, dark = false) => (i === 0 ? 'btn-cyan' : dark ? 'btn-ghost-light' : 'btn-outline');

async function HeroCampaign({ b }: { b: Of<'heroCampaign'> }) {
  const img = mediaUrl(b.image, 'large');
  const { zones } = await getCatalog();
  const zone = zones.find((z) => z.status === 'available')?.slug ?? zones[0]?.slug ?? '';
  return (
    <section className="wrap grid items-center gap-10 pb-12 pt-10 lg:grid-cols-[1.15fr_1fr] lg:pt-14">
      <div className="flex flex-col gap-5">
        {b.eyebrow && <span className="text-[15px] font-medium text-violet">{b.eyebrow}</span>}
        <h1 className="text-[40px] font-semibold leading-[1.05] sm:text-[60px]">{b.title}</h1>
        {b.text && <p className="max-w-[560px] text-[17px] text-muted">{b.text}</p>}
        {b.showLeadForm && (
          <form action="/instalacao" className="card flex flex-wrap items-end gap-3 p-4">
            <input type="hidden" name="zona" value={zone} />
            <label className="label min-w-[160px] flex-1">Telemóvel *<input className="field" name="telefone" type="tel" inputMode="numeric" autoComplete="tel" placeholder="9XX XXX XXX" required /></label>
            <label className="label min-w-[160px] flex-1">Bairro *<input className="field" name="bairro" placeholder="Ex.: Kikolo" required /></label>
            <button className="btn-cyan">{b.buttonLabel || 'Reservar agora'}</button>
          </form>
        )}
        {!!b.bullets?.length && <ul className="flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-ink-2">{b.bullets.map((x) => <li key={x.id ?? x.text}>✓ {x.text}</li>)}</ul>}
      </div>
      <div className="relative min-h-[360px] overflow-hidden rounded-[28px] bg-[linear-gradient(160deg,#1D3FA8_0%,#579CEA_100%)] lg:min-h-[560px]">
        {img ? <img src={img} alt={(b.image as { alt?: string })?.alt ?? ''} className="absolute inset-0 h-full w-full object-cover" />
          : <Icon name="wifi" size={96} strokeWidth={1.6} className="absolute right-10 top-10 text-white/80" />}
        {(b.offer?.title || b.offer?.kicker) && (
          <div className="absolute bottom-5 left-5 right-5 max-w-[320px] rounded-2xl bg-white p-5 shadow-[0_8px_24px_rgba(11,13,20,.12)]">
            {b.offer.kicker && <span className="eyebrow text-[11px] text-violet">{b.offer.kicker.toUpperCase()}</span>}
            {b.offer.title && <p className="font-display text-[26px] font-semibold leading-tight">{b.offer.title}</p>}
            {b.offer.text && <p className="text-[13px] text-muted">{b.offer.text}</p>}
          </div>
        )}
      </div>
    </section>
  );
}

function QuickLinks({ b }: { b: Of<'quickLinks'> }) {
  return (
    <section className="wrap flex flex-col gap-3.5 pb-12">
      {b.title && <h2 className="text-2xl font-semibold">{b.title}</h2>}
      <nav aria-label="Atalhos" className="flex flex-wrap gap-2.5">{(b.links ?? []).map((l) => <Link key={l.href + l.label} href={l.href} className="pill">{l.label}</Link>)}</nav>
    </section>
  );
}

async function DiagnosticPay({ b }: { b: Of<'diagnosticPay'> }) {
  const [status, st] = await Promise.all([getStatusSummary(), getSettings()]);
  const first = status.active[0];
  const zoneNotice = first ? `${STATE_LABEL[first.severity].toLowerCase()} — ${first.serviceName}${first.zoneName ? ` em ${first.zoneName}` : ''}` : null;
  return (
    <section id="diagnostico" className="wrap grid scroll-mt-4 gap-4 pb-[72px] md:grid-cols-3">
      <Diagnostic zoneNotice={zoneNotice} upsellPrice="[PREÇO]" helpHref={contacts(st).whatsapp.href} eyebrow={b.eyebrow ?? undefined} title={b.title ?? undefined} />
      {b.pay?.title && (
        <Link href={b.pay.href || '/cliente'} className="card flex min-h-[220px] flex-col justify-between gap-4 p-7 text-ink hover:text-ink">
          <span className="font-display text-2xl font-semibold">{b.pay.title}</span>
          {b.pay.text && <span className="text-muted">{b.pay.text}</span>}
          <span className="font-semibold text-brand">{b.pay.label || 'Pagar fatura →'}</span>
        </Link>
      )}
    </section>
  );
}

async function Plans({ b }: { b: Of<'plans'> }) {
  const plans = await getPlans();
  return <PlansSection plans={plans} title={b.title || 'Planos de internet'} note={b.note} showRecommender={!!b.showRecommender} />;
}

function OfferBanner({ b }: { b: Of<'offerBanner'> }) {
  const img = mediaUrl(b.image, 'large');
  return (
    <section className="relative overflow-hidden bg-[linear-gradient(110deg,#1D3FA8_0%,#4A3FC8_55%,#6B45C2_100%)] text-white">
      {img && <><img src={img} alt="" className="absolute inset-0 h-full w-full object-cover" /><div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(29,63,168,.92)_0%,rgba(29,63,168,.55)_55%,rgba(29,63,168,.1)_100%)]" /></>}
      <div className="wrap relative flex flex-col gap-6 py-20">
        {b.eyebrow && <span className="self-start rounded-full bg-white/15 px-3 py-1 text-[13px] font-medium">{b.eyebrow}</span>}
        <h2 className="max-w-[640px] text-[34px] font-semibold leading-[1.1] text-white sm:text-[44px]">{b.title}</h2>
        {!!b.cards?.length && (
          <div className="grid max-w-[640px] gap-3 sm:grid-cols-2">
            {b.cards.map((c, i) => (
              <div key={c.id ?? i} className={`rounded-2xl border p-5 backdrop-blur-sm ${i === 1 ? 'border-cyan/70 bg-cyan/10' : 'border-white/25 bg-white/10'}`}>
                <p className="font-display text-[30px] font-semibold leading-none"><span className={i === 1 ? 'text-cyan' : ''}>{c.big}</span> <span className="text-base font-normal">{c.small}</span></p>
                {c.kicker && <p className="mt-2 text-sm font-semibold">{c.kicker}</p>}
                {c.text && <p className="mt-1 text-[13px] text-white/80">{c.text}</p>}
              </div>
            ))}
          </div>
        )}
        {!!b.buttons?.length && <div className="flex flex-wrap gap-3">{b.buttons.map((l, i) => <Link key={l.href + i} href={l.href} className={btnFor(i, true)}>{l.label}</Link>)}</div>}
        {b.note && <p className="max-w-[640px] text-xs text-white/70">{b.note}</p>}
      </div>
    </section>
  );
}

async function Help({ b }: { b: Of<'help'> }) {
  const wa = contacts(await getSettings()).whatsapp.href;
  return (
    <section id="contactos" className="wrap flex flex-col gap-10 py-[72px]">
      <div className="flex flex-col gap-2">
        {b.title && <h2 className="text-[36px] font-semibold sm:text-[44px]">{b.title}</h2>}
        {b.subtitle && <p className="text-muted">{b.subtitle}</p>}
      </div>
      <div className="grid gap-10 md:grid-cols-3">
        {(b.items ?? []).map((it, i) => {
          const body = <><Bubble name={ic(it.icon, 'help')} /><span className="flex items-center justify-between gap-3 font-display text-lg font-semibold text-ink">{it.title}{it.href && <Icon name="chevron" size={18} />}</span>{it.text && <span className="text-[15px] text-muted">{it.text}</span>}</>;
          return it.href ? <Link key={it.id ?? i} href={it.href} className="flex flex-col gap-3 text-ink hover:text-ink">{body}</Link> : <div key={it.id ?? i} className="flex flex-col gap-3">{body}</div>;
        })}
        {b.callback?.enabled && b.callback.title && (
          <div className="flex flex-col gap-3">
            <Bubble name="headset" />
            <span className="font-display text-lg font-semibold">{b.callback.title}</span>
            <a href={wa} className="btn-primary self-start"><Icon name="phone" size={16} strokeWidth={2} />{b.callback.button || 'Liguem-me'}</a>
            {b.callback.note && <span className="text-sm text-muted">{b.callback.note}</span>}
          </div>
        )}
      </div>
    </section>
  );
}

async function CoverageHero({ b }: { b: Of<'coverageHero'> }) {
  const { zones } = await getCatalog();
  return (
    <section className="wrap flex flex-col gap-5 pb-12 pt-14">
      <CoverageChecker zones={zones} eyebrow={b.eyebrow} title={b.title} text={b.text} buttonLabel={b.buttonLabel} />
      <ul className="flex flex-wrap gap-5 text-[13px] text-ink-2" aria-label="Legenda">
        <li className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-ok-bar" />Disponível — instalamos em 24–48 h</li>
        <li className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-warn-bar" />Sob consulta — verificamos a linha de vista</li>
        <li className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-mnt-bar" />Brevemente — deixe o contacto</li>
      </ul>
    </section>
  );
}

const STATUS_CHIP = { available: ['Disponível', 'bg-ok-bg text-ok-fg'], expanding: ['Sob consulta', 'bg-warn-bg text-warn-fg'], soon: ['Brevemente', 'bg-mnt-bg text-ink-2'] } as const;

async function CoverageMap({ b }: { b: Of<'coverageMap'> }) {
  const { zones } = await getCatalog();
  const ref = typeof b.zone === 'object' && b.zone ? b.zone.slug : null;
  const z = zones.find((x) => x.slug === ref) ?? zones.find((x) => x.status === 'available') ?? zones[0];
  if (!z) return null;
  const [label, cls] = STATUS_CHIP[z.status];
  const rows: [string, string][] = [['Tecnologia', z.technology], ['Velocidade máxima', z.maxSpeed ?? '—'], ['Prazo de instalação', z.installEta], ...(b.installNote ? [['Instalação', b.installNote] as [string, string]] : [])];
  return (
    <section className="wrap grid gap-5 pb-20 lg:grid-cols-[1.8fr_1fr]">
      <figure className="relative isolate overflow-hidden rounded-[28px] bg-[#EEF1F5]">
        <CoverageMapReal zoneName={z.name} />
        <figcaption className="pointer-events-none absolute bottom-4 left-4 z-[500] flex flex-col gap-1 rounded-xl bg-white/95 px-3 py-2 text-xs text-ink-2 shadow-sm">
          <span className="flex items-center gap-2"><span className="h-3 w-4 rounded-sm border-2 border-[#1D3FA8] bg-[#1D3FA8]/15" />Área de cobertura geral — município de {z.name}</span>
          <span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-ink" />Bairros de referência</span>
        </figcaption>
      </figure>
      <div className="flex flex-col gap-1 rounded-[28px] bg-surface p-7">
        <div className="flex items-center justify-between gap-3 pb-3"><h2 className="text-[28px] font-semibold">{z.name}</h2><span className={`rounded-full px-3 py-1 text-xs font-semibold ${cls}`}>{label}</span></div>
        <dl className="flex flex-col">
          {rows.map(([k, v]) => <div key={k} className="flex justify-between gap-4 border-t border-line py-3.5 text-[14px]"><dt className="text-muted">{k}</dt><dd className="text-right font-medium">{v}</dd></div>)}
        </dl>
        <Link href={`/instalacao?zona=${z.slug}`} className="btn-primary mt-auto">{b.ctaLabel || `Pedir instalação em ${z.name}`}</Link>
      </div>
    </section>
  );
}

async function Waitlist({ b }: { b: Of<'waitlist'> }) {
  const { zones } = await getCatalog();
  const zone = zones.find((z) => z.status !== 'available')?.slug ?? zones[0]?.slug ?? '';
  return (
    <section className="bg-surface">
      <div className="wrap grid items-center gap-8 py-16 lg:grid-cols-2">
        <div className="flex flex-col gap-3">{b.title && <h2 className="text-[30px] font-semibold">{b.title}</h2>}{b.text && <p className="text-muted">{b.text}</p>}</div>
        <WaitlistForm button={b.button || 'Avisem-me'} zone={zone} />
      </div>
    </section>
  );
}

function CtaBand({ b }: { b: Of<'ctaBand'> }) {
  return (
    <section className="bg-ink text-white">
      <div className="wrap flex flex-wrap items-center justify-between gap-6 py-12">
        <div><h2 className="text-[26px] font-semibold text-white">{b.title}</h2>{b.text && <p className="text-white/80">{b.text}</p>}</div>
        <div className="flex flex-wrap gap-3">{(b.buttons ?? []).map((l, i) => <Link key={l.href + i} href={l.href} className={btnFor(i, true)}>{l.label}</Link>)}</div>
      </div>
    </section>
  );
}

function AboutHero({ b }: { b: Of<'aboutHero'> }) {
  const img = mediaUrl(b.image, 'large');
  return (
    <section className="wrap grid items-center gap-10 pb-12 pt-14 lg:grid-cols-2">
      <div className="flex flex-col gap-5">
        {b.eyebrow && <span className="eyebrow text-violet">{b.eyebrow.toUpperCase()}</span>}
        <h1 className="text-[40px] font-semibold leading-[1.08] sm:text-[52px]">{b.title}</h1>
        {b.text && <p className="text-[17px] text-muted">{b.text}</p>}
      </div>
      <div className="flex min-h-[340px] items-center justify-center overflow-hidden rounded-[28px] bg-[#E8EBF1]">
        {img ? <img src={img} alt={(b.image as { alt?: string })?.alt ?? ''} className="h-full w-full object-cover" /> : <Icon name="camera" size={40} strokeWidth={1.6} className="text-sky" />}
      </div>
    </section>
  );
}

function Facts({ b }: { b: Of<'facts'> }) {
  return (
    <section className="wrap pb-16">
      <dl className="grid gap-6 border-t-2 border-ink pt-6 sm:grid-cols-2 lg:grid-cols-4">
        {(b.items ?? []).map((f, i) => <div key={f.id ?? i}><dt className="font-display text-[34px] font-semibold">{f.value}</dt>{f.label && <dd className="text-sm text-muted">{f.label}</dd>}</div>)}
      </dl>
    </section>
  );
}

function Offerings({ b }: { b: Of<'offerings'> }) {
  return (
    <section className="bg-surface">
      <div className="wrap flex flex-col gap-7 py-[72px]">
        {b.title && <h2 className="text-[36px] font-semibold">{b.title}</h2>}
        <div className="grid gap-5 lg:grid-cols-2">
          {(b.cards ?? []).map((c, i) => (
            <article key={c.id ?? i} className="flex flex-col gap-4 rounded-3xl bg-white p-8">
              <Bubble name={ic(c.icon)} />
              {c.eyebrow && <span className="eyebrow text-[12px] text-brand">{c.eyebrow.toUpperCase()}</span>}
              <h3 className="text-[26px] font-semibold">{c.title}</h3>
              {c.text && <p className="text-muted">{c.text}</p>}
              {!!c.bullets?.length && <ul className="flex flex-col gap-2 text-[15px]">{c.bullets.map((x, j) => <li key={x.id ?? j} className="flex gap-2"><Icon name="check" size={16} className="mt-1 text-ok-bar" strokeWidth={2.6} />{x.text}</li>)}</ul>}
              {c.ctaLabel && c.ctaHref && <Link href={c.ctaHref} className="btn-outline self-start">{c.ctaLabel}</Link>}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function IconGrid({ b }: { b: Of<'iconGrid'> }) {
  const cards = b.style !== 'plain';
  return (
    <section className="wrap flex flex-col gap-7 py-14">
      <div className="flex flex-wrap items-end justify-between gap-3">{b.title && <h2 className="text-[32px] font-semibold">{b.title}</h2>}{b.subtitle && <p className="text-sm text-muted">{b.subtitle}</p>}</div>
      <div className={`grid gap-5 ${cards ? 'md:grid-cols-3' : 'sm:grid-cols-2 lg:grid-cols-4'}`}>
        {(b.items ?? []).map((it, i) => (
          <div key={it.id ?? i} className={`flex flex-col gap-3 ${cards ? 'rounded-3xl border border-line p-6' : ''}`}>
            <Bubble name={ic(it.icon)} /><h3 className="font-display text-lg font-semibold">{it.title}</h3>{it.text && <p className="text-[15px] text-muted">{it.text}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}

async function Trust({ b }: { b: Of<'trust'> }) {
  const s = await getSettings();
  const fill = (t: string) => t.replace('{nif}', s.nif ?? '').replace('{inacom}', s.inacomLicense ?? '');
  return (
    <section className="bg-surface">
      <ul className="wrap flex flex-wrap gap-x-10 gap-y-3 py-6 text-sm text-ink-2">{(b.items ?? []).map((x, i) => <li key={x.id ?? i} className="flex items-center gap-2"><Icon name="shield" size={16} strokeWidth={2} className="text-ok-bar" />{fill(x.text)}</li>)}</ul>
    </section>
  );
}

async function NewsHero({ b }: { b: Of<'newsHero'> }) {
  const s = await getSettings();
  const url = b.channel?.url || s.whatsappChannel;
  return (
    <section className="wrap grid items-center gap-10 pb-8 pt-14 lg:grid-cols-[1.4fr_1fr]">
      <div className="flex flex-col gap-4">
        {b.eyebrow && <span className="eyebrow text-violet">{b.eyebrow.toUpperCase()}</span>}
        <h1 className="text-[40px] font-semibold leading-[1.08] sm:text-[52px]">{b.title}</h1>
        {b.text && <p className="text-[17px] text-muted">{b.text}</p>}
      </div>
      {b.channel?.enabled && url && (
        <div className="flex flex-col gap-3 rounded-3xl bg-ink p-6 text-white">
          <span className="flex items-center gap-3 font-semibold"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ok-bar"><Icon name="chat" size={18} strokeWidth={2} /></span>{b.channel.title}</span>
          {b.channel.text && <p className="text-sm text-white/80">{b.channel.text}</p>}
          <div className="flex flex-wrap gap-2.5"><a href={url} className="btn bg-ok-bar text-white hover:text-white">{b.channel.button || 'Seguir canal'}</a></div>
        </div>
      )}
    </section>
  );
}

async function NewsList({ b }: { b: Of<'newsList'> }) {
  const [posts, cats] = await Promise.all([getPosts(Math.max(1, b.limit ?? 9) + 1), getCategories()]);
  const featured = b.showFeatured ? posts.find((p) => p.featured) ?? null : null;
  const list = posts.filter((p) => p !== featured).slice(0, b.limit ?? 9);
  const catName = (c: unknown) => (c && typeof c === 'object' ? (c as { name?: string }).name : null);
  return (
    <>
      {!!cats.length && <nav aria-label="Categorias" className="wrap flex flex-wrap gap-2.5 pb-8"><span className="pill" aria-current="page">Todas</span>{cats.map((c) => <span key={c.id} className="pill">{c.name}</span>)}</nav>}
      {featured && (
        <section className="wrap grid items-center gap-8 pb-14 lg:grid-cols-2">
          <Link href={`/noticias/${featured.slug}`} className="relative flex min-h-[300px] items-start overflow-hidden rounded-3xl bg-[#2A2D35] p-6">
            {mediaUrl(featured.cover, 'large') ? <img src={mediaUrl(featured.cover, 'large')!} alt="" className="absolute inset-0 h-full w-full object-cover" /> : <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 text-white"><Icon name={ic(featured.icon, 'gift')} size={28} strokeWidth={2} /></span>}
          </Link>
          <div className="flex flex-col gap-3">
            <span className="eyebrow text-[12px] text-ink-2">EM DESTAQUE</span>
            <span className="flex items-center gap-2 text-xs text-muted">{catName(featured.category) && <span className="chip">{catName(featured.category)}</span>}{formatDate(featured.publishedAt, { day: 'numeric', month: 'short', year: 'numeric' })}{featured.readingMinutes ? ` · ${featured.readingMinutes} min de leitura` : ''}</span>
            <h2 className="text-[32px] font-semibold leading-tight"><Link href={`/noticias/${featured.slug}`} className="text-ink">{featured.title}</Link></h2>
            <p className="text-muted">{featured.excerpt}</p>
            <Link href={`/noticias/${featured.slug}`} className="font-semibold">Ler artigo →</Link>
          </div>
        </section>
      )}
      <section className="bg-surface">
        <div className="wrap flex flex-col gap-7 py-16">
          {b.title && <h2 className="text-[30px] font-semibold">{b.title}</h2>}
          {list.length === 0 ? <p className="text-muted">Ainda não há notícias publicadas.</p> : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {list.map((p) => (
                <Link key={p.id} href={`/noticias/${p.slug}`} className="flex flex-col gap-3 overflow-hidden rounded-3xl bg-white pb-6 text-ink hover:text-ink">
                  <div className="flex h-40 items-start bg-white p-6">{mediaUrl(p.cover, 'card') ? <img src={mediaUrl(p.cover, 'card')!} alt="" className="-m-6 h-40 w-[calc(100%+48px)] max-w-none object-cover" /> : <Icon name={ic(p.icon)} size={20} strokeWidth={2} className="text-brand" />}</div>
                  <span className="flex items-center gap-2 px-6 text-xs text-muted">{catName(p.category) && <span className="chip">{catName(p.category)}</span>}{formatDate(p.publishedAt, { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                  <h3 className="px-6 font-display text-lg font-semibold">{p.title}</h3>
                  <p className="px-6 text-[14px] text-muted">{p.excerpt}</p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

const MAP = { heroCampaign: HeroCampaign, quickLinks: QuickLinks, diagnosticPay: DiagnosticPay, plans: Plans, offerBanner: OfferBanner, help: Help, coverageHero: CoverageHero, coverageMap: CoverageMap, waitlist: Waitlist, ctaBand: CtaBand, aboutHero: AboutHero, facts: Facts, offerings: Offerings, iconGrid: IconGrid, trust: Trust, newsHero: NewsHero, newsList: NewsList } as const;

export function RenderBlocks({ blocks }: { blocks: Page['layout'] }) {
  return <>{(blocks ?? []).map((b, i) => {
    const C = MAP[b.blockType] as (p: { b: Block }) => React.ReactNode;
    return C ? <C key={b.id ?? i} b={b} /> : null;
  })}</>;
}
