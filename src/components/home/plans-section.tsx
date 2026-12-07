'use client';
import Link from 'next/link';
import { useState } from 'react';
import type { PlanDTO } from '@/lib/catalog';
import { formatKz, speedLabel } from '@/lib/format';
import { PEOPLE_OPTIONS, USE_OPTIONS, recommendPlanIndex } from '@/lib/recommend';
import { Icon } from '../icons';

export function PlansSection({ plans, initialSegment }: { plans: PlanDTO[]; initialSegment: 'residential' | 'business' }) {
  const [seg, setSeg] = useState(initialSegment);
  const [people, setPeople] = useState(1);
  const [uses, setUses] = useState<string[]>(['Streaming']);
  const list = plans.filter((p) => p.segment === seg);
  const rec = seg === 'residential' ? recommendPlanIndex(people, uses) : -1;
  const toggleUse = (u: string) => setUses((xs) => (xs.includes(u) ? xs.filter((x) => x !== u) : [...xs, u]));

  return (
    <section id="planos" className="scroll-mt-4 bg-surface">
      <div className="wrap flex flex-col gap-7 py-[72px]">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <h2 className="text-[36px] font-semibold sm:text-[44px]">Planos de internet</h2>
          <div role="group" aria-label="Tipo de cliente" className="inline-flex rounded-full border-[1.5px] border-ink bg-white p-1">
            {(['residential', 'business'] as const).map((k) => (
              <button key={k} type="button" aria-pressed={seg === k} onClick={() => setSeg(k)}
                className="btn min-h-11 text-ink aria-pressed:bg-ink aria-pressed:text-white">{k === 'residential' ? 'Residencial' : 'Empresas'}</button>
            ))}
          </div>
        </div>

        {seg === 'residential' && (
          <div className="flex flex-wrap items-center gap-6 rounded-[20px] bg-white px-6 py-5">
            <span className="font-display font-semibold">Qual é o plano certo?</span>
            <div role="group" aria-label="Pessoas em casa" className="flex flex-wrap items-center gap-2">
              <span className="text-sm text-muted">Pessoas em casa</span>
              {PEOPLE_OPTIONS.map((p, i) => <button key={p} type="button" className="pill" aria-pressed={people === i} onClick={() => setPeople(i)}>{p}</button>)}
            </div>
            <div role="group" aria-label="Uso principal" className="flex flex-wrap items-center gap-2">
              <span className="text-sm text-muted">Usam para</span>
              {USE_OPTIONS.map((u) => <button key={u} type="button" className="pill" aria-pressed={uses.includes(u)} onClick={() => toggleUse(u)}>{uses.includes(u) && <Icon name="check" size={14} strokeWidth={3} />}{u}</button>)}
            </div>
          </div>
        )}

        <div className="grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))]" aria-live="polite">
          {list.map((p, i) => {
            const isRec = i === rec;
            const href = seg === 'business' && p.ctaLabel === 'Pedir proposta' ? `/suporte?categoria=${encodeURIComponent('Proposta empresarial')}` : `/instalacao?plano=${p.slug}`;
            return (
              <article key={p.slug} className={`flex flex-col gap-5 rounded-3xl bg-white p-8 ${isRec ? 'outline-solid outline-[3px] -outline-offset-[3px] outline-brand' : ''}`}>
                <div className="flex min-h-7 items-center justify-between gap-2.5">
                  <h3 className="text-[22px] font-semibold">{p.name}</h3>
                  {isRec && <span className="rounded-full bg-brand px-3 py-1 text-xs font-semibold text-white">Recomendado para si</span>}
                </div>
                <div>
                  <p className="font-display text-[52px] font-semibold leading-none">{speedLabel(p.downloadMbps)}<span className="text-lg text-subtle"> Mbps</span></p>
                  <p className="mt-2 text-[15px] text-muted">{p.priceKz == null && seg === 'business' && !p.pricePrefix ? 'Sob proposta' : `${p.pricePrefix ? `${p.pricePrefix} ` : ''}${formatKz(p.priceKz)}/mês`}</p>
                </div>
                <ul className="flex flex-col gap-2.5 text-[15px] text-ink-2">
                  {p.features.map((f) => <li key={f} className="flex gap-2.5"><Icon name="check" className="mt-[3px] shrink-0 text-ok-bar" strokeWidth={2.6} />{f}</li>)}
                </ul>
                <Link href={href} className={`mt-auto ${isRec ? 'btn-primary' : 'btn-outline'}`}>{p.ctaLabel ?? `Pedir ${p.name}`}</Link>
              </article>
            );
          })}
        </div>
        <p className="text-[13px] text-muted">Preços [com IVA — confirmar]. Velocidades máximas; a velocidade real depende da zona e da tecnologia. Pagamento por Multicaixa Express ou referência Multicaixa.</p>
      </div>
    </section>
  );
}
