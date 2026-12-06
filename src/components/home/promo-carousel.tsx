'use client';
import Link from 'next/link';
import { useId, useState } from 'react';
import { Icon } from '../icons';

export type Promo = { kicker: string; title: string; body: string; cta: { label: string; href: string }; tone: 'cyan' | 'violet' | 'blue'; art: 'install' | 'power' | 'pay' };

const TONE = {
  cyan: 'bg-cyan text-ink',
  violet: 'bg-violet text-white',
  blue: 'bg-brand text-white',
} as const;

function Art({ kind }: { kind: Promo['art'] }) {
  if (kind === 'install') {
    return (
      <svg viewBox="0 0 220 200" aria-hidden="true" className="h-full w-full">
        <path d="M30 120 L110 70 L190 120z" fill="#0E1A4F" />
        <rect x="45" y="118" width="130" height="72" fill="#fff" />
        <rect x="70" y="140" width="28" height="24" fill="#0E1A4F" />
        <rect x="120" y="140" width="32" height="50" fill="#6B45C2" />
        <path d="M160 96 V40" stroke="#0E1A4F" strokeWidth="5" strokeLinecap="round" />
        <rect x="146" y="22" width="26" height="34" rx="5" fill="#fff" stroke="#0E1A4F" strokeWidth="4" transform="rotate(-12 159 39)" />
        <g fill="none" stroke="#0E1A4F" strokeWidth="6" strokeLinecap="round"><path d="M186 18 a26 26 0 0 1 18 26" /><path d="M194 2 a44 44 0 0 1 24 40" opacity=".55" /></g>
      </svg>
    );
  }
  if (kind === 'power') {
    return (
      <svg viewBox="0 0 220 200" aria-hidden="true" className="h-full w-full">
        <rect x="40" y="60" width="130" height="90" rx="14" fill="#fff" />
        <rect x="170" y="88" width="16" height="34" rx="4" fill="#fff" />
        <rect x="54" y="74" width="72" height="62" rx="6" fill="#19C3E6" />
        <path d="M100 82 L80 110 H96 L90 130 L114 100 H98z" fill="#0E1A4F" />
        <g fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity=".8"><path d="M60 40 a60 60 0 0 1 90 0" /><path d="M78 24 a84 84 0 0 1 54 0" opacity=".6" /></g>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 220 200" aria-hidden="true" className="h-full w-full">
      <rect x="70" y="14" width="84" height="172" rx="16" fill="#0E1A4F" />
      <rect x="80" y="34" width="64" height="120" rx="6" fill="#fff" />
      <rect x="88" y="46" width="48" height="30" rx="5" fill="#1F4FD8" />
      <rect x="88" y="84" width="48" height="8" rx="4" fill="#E3E6ED" />
      <rect x="88" y="98" width="34" height="8" rx="4" fill="#E3E6ED" />
      <rect x="88" y="126" width="48" height="18" rx="9" fill="#19C3E6" />
      <circle cx="112" cy="170" r="6" fill="#fff" />
      <path d="M160 70 l14 14 26 -30" fill="none" stroke="#fff" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PromoCarousel({ slides }: { slides: Promo[] }) {
  const [i, setI] = useState(0);
  const id = useId();
  const s = slides[i];
  const go = (n: number) => setI((n + slides.length) % slides.length);
  const [x0, setX0] = useState<number | null>(null);
  return (
    <div role="region" className="flex min-w-0 flex-col gap-4" aria-roledescription="carrossel" aria-label="Novidades G Tecnologia">
      <div id={`${id}-slide`} aria-live="polite" aria-label={`Destaque ${i + 1} de ${slides.length}`}
        onTouchStart={(e) => setX0(e.touches[0].clientX)} onTouchEnd={(e) => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1)); setX0(null); }}
        className={`relative grid min-h-[340px] overflow-hidden rounded-2xl md:grid-cols-[minmax(0,1.15fr)_minmax(0,.85fr)] ${TONE[s.tone]}`}>
        <svg aria-hidden="true" viewBox="0 0 400 400" className="pointer-events-none absolute -bottom-40 -right-28 w-[440px] opacity-20"><g fill="none" stroke="currentColor" strokeWidth="34" strokeLinecap="round"><path d="M40 260a160 160 0 0 1 320 0" /><path d="M110 260a90 90 0 0 1 180 0" /></g></svg>
        <div className="relative flex flex-col justify-center gap-3 p-8 sm:p-10">
          <p className="kicker opacity-90">{s.kicker}</p>
          <h3 className="text-[30px] font-extrabold leading-[1.05] sm:text-[38px]">{s.title}</h3>
          <p className="max-w-[420px] text-[17px] opacity-90">{s.body}</p>
          <Link href={s.cta.href} className={`mt-2 self-start ${s.tone === 'cyan' ? 'btn-ink' : 'btn-light'}`}>{s.cta.label}</Link>
        </div>
        <div className="relative hidden items-center justify-center p-6 md:flex"><div className="aspect-[11/10] w-full max-w-[280px]"><Art kind={s.art} /></div></div>
      </div>
      <div className="flex items-center gap-3">
        <div className="flex flex-1 gap-2">
          {slides.map((x, n) => (
            <button key={x.title} type="button" aria-current={n === i ? 'true' : undefined} aria-controls={`${id}-slide`} aria-label={`Destaque ${n + 1} de ${slides.length}: ${x.title}`} onClick={() => setI(n)}
              className="group flex min-h-11 flex-1 items-center">
              <span className={`h-1 w-full rounded-full transition-colors ${n === i ? 'bg-ink' : 'bg-field/60 group-hover:bg-field'}`} />
            </button>
          ))}
        </div>
        <button type="button" onClick={() => go(i - 1)} aria-label="Destaque anterior" className="btn-outline w-11 min-h-11 px-0"><Icon name="chevron" size={18} className="rotate-180" /></button>
        <button type="button" onClick={() => go(i + 1)} aria-label="Destaque seguinte" className="btn-outline w-11 min-h-11 px-0"><Icon name="chevron" size={18} /></button>
      </div>
    </div>
  );
}
