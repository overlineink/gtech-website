'use client';
import Link from 'next/link';
import { useState } from 'react';
import { company, installation } from '@data/site-content';
import type { PlanDTO } from '@/lib/catalog';
import { formatKz } from '@/lib/format';
import { PEOPLE_OPTIONS, recommendPlanIndex } from '@/lib/recommend';
import { Icon } from '../icons';

const num = (n: number) => new Intl.NumberFormat('pt-AO', { maximumFractionDigits: 0 }).format(n);

export function PlansSection({ plans, initialSegment }: { plans: PlanDTO[]; initialSegment: 'residential' | 'business' }) {
  const [seg, setSeg] = useState(initialSegment);
  const [people, setPeople] = useState(1);
  const list = plans.filter((p) => p.segment === seg);
  const rec = seg === 'residential' ? recommendPlanIndex(people, ['Streaming']) : -1;

  return (
    <section id="planos" aria-labelledby="h-planos" className="scroll-mt-20 bg-white">
      <div className="wrap flex flex-col gap-8 py-20">
        <div className="flex flex-col items-center gap-3 text-center">
          <h2 id="h-planos" className="text-[36px] font-extrabold sm:text-[48px]">Escolha o seu plano</h2>
          <p className="max-w-[560px] text-lg text-muted">Preço fixo por mês, sem surpresas. Pagamento por Multicaixa Express ou referência.</p>
          <div role="group" aria-label="Tipo de cliente" className="mt-3 inline-flex rounded-full bg-soft p-1">
            {(['residential', 'business'] as const).map((k) => (
              <button key={k} type="button" aria-pressed={seg === k} onClick={() => setSeg(k)}
                className="btn min-h-11 min-w-[150px] text-ink aria-pressed:bg-ink aria-pressed:text-white">{k === 'residential' ? 'Para casa' : 'Para empresas'}</button>
            ))}
          </div>
        </div>

        {seg === 'residential' && (
          <div role="group" aria-label="Quantas pessoas usam a internet em casa?" className="flex flex-wrap items-end justify-center gap-x-5 gap-y-1 border-b border-line sm:gap-x-10">
            <span className="w-full pb-1 text-center text-[15px] text-muted sm:w-auto sm:pb-4">Quantas pessoas em casa?</span>
            {PEOPLE_OPTIONS.map((p, i) => (
              <button key={p} type="button" aria-pressed={people === i} onClick={() => setPeople(i)}
                className="relative min-h-12 px-2 font-display text-lg font-semibold text-muted aria-pressed:text-ink aria-pressed:after:absolute aria-pressed:after:inset-x-0 aria-pressed:after:-bottom-px aria-pressed:after:h-[3px] aria-pressed:after:bg-ink">
                {p}<span className="hidden sm:inline"> pessoas</span>
              </button>
            ))}
          </div>
        )}

        <p className="sr-only" aria-live="polite">{list.length} planos {seg === 'residential' ? 'para casa' : 'para empresas'}{rec >= 0 && list[rec] ? `; indicado: ${list[rec].name}` : ''}</p>
        <div className="flex flex-col gap-4">
          {list.map((p, i) => {
            const isRec = i === rec;
            const proposal = p.priceKz == null;
            const href = proposal ? `/suporte?categoria=${encodeURIComponent('Proposta empresarial')}` : `/instalacao?plano=${p.slug}`;
            return (
              <article key={p.slug} className={`relative grid items-center gap-6 rounded-2xl border bg-white p-6 sm:p-8 md:grid-cols-[minmax(0,1.1fr)_minmax(0,2fr)_auto] ${isRec ? 'border-2 border-brand shadow-[0_16px_40px_rgba(31,79,216,.12)]' : 'border-line'}`}>
                {isRec && <span className="absolute -top-3.5 left-6 rounded-full bg-cyan px-3 py-1 text-xs font-bold uppercase tracking-wide text-ink">Indicado para si</span>}
                <div className="flex flex-col gap-1">
                  <h3 className="font-display text-xl font-bold">{p.name}</h3>
                  {proposal ? (
                    <p className="font-display text-[30px] font-extrabold leading-tight">Sob proposta</p>
                  ) : (
                    <p className="flex items-baseline gap-1.5 font-display">
                      {p.pricePrefix && <span className="text-sm text-muted">{p.pricePrefix}</span>}
                      <span className={`tnum text-[44px] font-extrabold leading-none tracking-tight ${isRec ? 'bg-gradient-to-r from-brand to-violet bg-clip-text text-transparent' : ''}`}>{num(p.priceKz!)}</span>
                      <span className="text-sm font-semibold text-muted">Kz/mês</span>
                    </p>
                  )}
                </div>
                <dl className="grid grid-cols-2 gap-4 border-line sm:grid-cols-3 md:border-l md:pl-8">
                  <div className="flex flex-col gap-1">
                    <dt className="kicker text-[11px] text-brand">Velocidade</dt>
                    <dd className="font-display text-[22px] font-bold leading-tight">{p.downloadMbps ? <>{p.downloadMbps} <span className="text-sm font-semibold">Mbps</span></> : 'À medida'}</dd>
                  </div>
                  <div className="flex flex-col gap-1">
                    <dt className="kicker text-[11px] text-violet">Ideal para</dt>
                    <dd className="text-[15px] font-semibold leading-snug">{p.audience}</dd>
                  </div>
                  <div className="col-span-2 flex flex-col gap-1 sm:col-span-1">
                    <dt className="kicker text-[11px] text-[#0B7F99]">Inclui</dt>
                    <dd className="text-[15px] leading-snug text-ink-2">{p.features[1] ?? p.features[0]}</dd>
                  </div>
                </dl>
                <div className="flex flex-col gap-2 md:w-[190px]">
                  <Link href={href} className={isRec ? 'btn-primary' : 'btn-dark-outline'}>{proposal ? 'Pedir proposta' : 'Quero este'}</Link>
                  <a href={company.phone24h.href} className="flex min-h-11 items-center justify-center gap-1.5 text-sm font-semibold text-ink hover:text-brand"><Icon name="phone" size={15} />Ligar {company.phone24h.label}</a>
                </div>
              </article>
            );
          })}
        </div>

        <p className="text-center text-sm text-muted">
          {installation.feeKz ? <>Instalação: {formatKz(installation.feeKz)} + 1.ª mensalidade, com {installation.equipment.charAt(0).toLowerCase() + installation.equipment.slice(1)}. </> : null}
          Velocidades máximas; a velocidade real depende da linha de vista da antena.
        </p>
      </div>
    </section>
  );
}
