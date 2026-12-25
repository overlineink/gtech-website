'use client';
import Link from 'next/link';
import { useState } from 'react';
import type { Plan } from '@/payload-types';
import { formatKz, speedLabel } from '@/lib/format';
import { PEOPLE_OPTIONS, USE_OPTIONS, recommendPlanIndex } from '@/lib/recommend';
import { Icon } from '../icons';

export function PlansSection({ plans, title, note, showRecommender }: { plans: Plan[]; title: string; note?: string | null; showRecommender: boolean }) {
  const [people, setPeople] = useState(1);
  const [uses, setUses] = useState<string[]>(['Streaming']);
  const rec = showRecommender ? recommendPlanIndex(people, uses) : -1;
  const toggleUse = (u: string) => setUses((xs) => (xs.includes(u) ? xs.filter((x) => x !== u) : [...xs, u]));

  return (
    <section id="planos" className="scroll-mt-4 bg-surface">
      <div className="wrap flex flex-col gap-7 py-[72px]">
        <h2 className="text-[36px] font-semibold sm:text-[44px]">{title}</h2>
        {showRecommender && (
          <div className="flex flex-col gap-3 rounded-[20px] bg-white px-6 py-5">
            <div role="group" aria-label="Pessoas em casa" className="flex flex-wrap items-center gap-2">
              <span className="mr-2 font-display font-semibold">Qual é o plano certo?</span>
              <span className="text-sm text-muted">Pessoas em casa</span>
              {PEOPLE_OPTIONS.map((p, i) => <button key={p} type="button" className="pill" aria-pressed={people === i} onClick={() => setPeople(i)}>{p}</button>)}
            </div>
            <div role="group" aria-label="Uso principal" className="flex flex-wrap items-center gap-2">
              <span className="text-sm text-muted">Usam para</span>
              {USE_OPTIONS.map((u) => <button key={u} type="button" className="pill" aria-pressed={uses.includes(u)} onClick={() => toggleUse(u)}>{uses.includes(u) && <Icon name="check" size={14} strokeWidth={3} />}{u}</button>)}
            </div>
          </div>
        )}
        <div className="grid items-start gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))]" aria-live="polite">
          {plans.map((p, i) => {
            const hi = !!p.highlighted;
            const isRec = i === rec;
            return (
              <article key={p.slug} className={`flex flex-col gap-5 rounded-3xl p-7 ${hi ? 'bg-[linear-gradient(160deg,#1D3FA8_0%,#6B45C2_100%)] text-white md:-mt-3 md:pb-10' : 'border border-line bg-white'} ${isRec && !hi ? 'outline-solid outline-[3px] -outline-offset-[3px] outline-brand' : ''}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-col gap-1.5">
                    <h3 className={`text-[22px] font-semibold ${hi ? 'text-white' : ''}`}>{p.name}</h3>
                    {p.tagline && <span className={`self-start rounded-md px-2 py-0.5 text-[11px] font-semibold ${hi ? 'bg-cyan text-ink' : 'bg-surface text-ink-2'}`}>{p.tagline}</span>}
                    {isRec && <span className={`self-start text-xs font-semibold ${hi ? 'text-white' : 'text-brand'}`}>Recomendado para si</span>}
                  </div>
                  <Icon name="wifi" size={28} strokeWidth={2} className={hi ? 'text-white/80' : 'text-sky'} />
                </div>
                <div>
                  <p className="font-display text-[52px] font-semibold leading-none">{speedLabel(p.downloadMbps)}<span className={`text-lg ${hi ? 'text-white/75' : 'text-subtle'}`}> Mbps</span></p>
                  <p className={`mt-3 text-[17px] font-semibold ${hi ? 'text-white' : 'text-ink'}`}>{p.priceKz == null ? 'Sob proposta' : <>{p.pricePrefix ? `${p.pricePrefix} ` : ''}{formatKz(p.priceKz)} <span className={`text-sm font-normal ${hi ? 'text-white/75' : 'text-subtle'}`}>/mês</span></>}</p>
                </div>
                <ul className={`flex flex-col gap-3 border-t pt-5 text-[14px] ${hi ? 'border-white/20 text-white/90' : 'border-line text-ink-2'}`}>
                  {(p.features ?? []).map((f) => <li key={f.id ?? f.text} className="flex gap-2.5"><Icon name="check" size={16} className={`mt-[3px] shrink-0 ${hi ? 'text-cyan' : 'text-ok-bar'}`} strokeWidth={2.6} />{f.text}</li>)}
                </ul>
                {p.bonus && <p className={`flex items-center gap-2 rounded-lg border border-dashed px-3 py-2 text-xs font-medium ${hi ? 'border-white/40 text-white' : 'border-violet/40 bg-[#F4F1FC] text-violet'}`}><Icon name="gift" size={14} strokeWidth={2} />{p.bonus}</p>}
                <Link href={`/instalacao?plano=${p.slug}`} className={`mt-auto ${hi ? 'btn-cyan' : 'btn-outline'}`}>{p.ctaLabel ?? `Aderir ao ${p.name}`}</Link>
              </article>
            );
          })}
        </div>
        {note && <p className="text-[13px] text-muted">{note}</p>}
      </div>
    </section>
  );
}
