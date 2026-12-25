/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { contacts, getFooter, getHeader, getSettings, mediaUrl } from '@/lib/cms';
import { Icon, isIconName } from './icons';

export async function SiteFooter() {
  const [f, s] = await Promise.all([getFooter(), getSettings()]);
  const c = contacts(s);
  const logo = mediaUrl(s.logo) ?? '/logo.png';
  return (
    <footer className="border-t border-line bg-surface">
      <div className="wrap flex flex-col gap-10 pb-28 pt-14 md:pb-10">
        <div className="flex flex-col gap-10 md:flex-row md:justify-between">
          <div className="flex flex-col gap-3 text-[13px] text-muted">
            <img src={logo} alt={s.name} className="h-10 w-auto self-start" />
            {f.description && <p className="max-w-[300px] text-sm text-ink-2">{f.description}</p>}
            {s.address && <p>{s.address}</p>}
            {s.hours && <p>{s.hours}</p>}
          </div>
          <div className="flex flex-wrap gap-x-16 gap-y-8">
          {(f.columns ?? []).map((col) => (
            <nav key={col.title} aria-label={col.title} className="flex flex-col gap-2.5 text-sm">
              <b className="eyebrow text-[11px] text-ink">{col.title.toUpperCase()}</b>
              {(col.links ?? []).map((l) => <Link key={l.href + l.label} href={l.href} className="text-ink-2 hover:text-ink">{l.label}</Link>)}
            </nav>
          ))}
          <div className="flex flex-col gap-2.5 text-sm">
            <b className="eyebrow text-[11px] text-ink">CONTACTOS</b>
            {c.phone.label && <a href={c.phone.href} className="text-ink-2 hover:text-ink">{c.phone.label} · 24 h</a>}
            {c.whatsapp.label && <a href={c.whatsapp.href} className="text-ink-2 hover:text-ink">WhatsApp</a>}
            {c.email.label && <a href={c.email.href} className="text-ink-2 hover:text-ink">{c.email.label}</a>}
          </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5 text-[13px] text-muted">
          <span>© {new Date().getFullYear()} {s.name}{s.nif ? ` · NIF ${s.nif}` : ''}{s.inacomLicense ? ` · Licença INACOM nº ${s.inacomLicense}` : ''}</span>
          <div className="flex flex-wrap items-center gap-5">
            {(f.legalLinks ?? []).map((l) => <Link key={l.href} href={l.href} className="text-muted hover:text-ink">{l.label}</Link>)}
            {f.paymentNote && <span className="rounded-md border border-line bg-white px-2.5 py-1 text-xs text-ink-2">{f.paymentNote}</span>}
          </div>
        </div>
      </div>
    </footer>
  );
}

/** Widget lateral com as ações rápidas (só em ecrãs largos). */
export async function QuickActions() {
  const h = await getHeader();
  const items = h.quickActions ?? [];
  if (!items.length) return null;
  return (
    <nav aria-label="Ações rápidas" className="fixed right-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col gap-1 rounded-2xl border border-line bg-white p-1.5 shadow-[0_8px_24px_rgba(11,13,20,.08)] min-[1400px]:flex">
      {items.map((a, i) => (
        <Link key={a.href + i} href={a.href}
          className={`flex w-[62px] flex-col items-center gap-1 rounded-xl px-1 py-2.5 text-center text-[11px] font-medium no-underline ${i === 0 ? 'bg-cyan text-ink hover:text-ink' : 'text-ink hover:bg-surface hover:text-ink'}`}>
          <Icon name={isIconName(a.icon) ? a.icon : 'wifi'} size={18} strokeWidth={2} />{a.label}
        </Link>
      ))}
    </nav>
  );
}

export async function WhatsAppFab() {
  const s = await getSettings();
  const c = contacts(s);
  return (
    <a href={c.whatsapp.href} aria-label="Falar connosco no WhatsApp"
      className="fixed bottom-5 right-4 z-30 flex min-h-[54px] items-center gap-2 rounded-full bg-ink px-5 font-semibold text-white shadow-[0_8px_24px_rgba(11,13,20,.25)] hover:text-white md:hidden">
      <Icon name="chat" size={20} strokeWidth={2} />WhatsApp
    </a>
  );
}

