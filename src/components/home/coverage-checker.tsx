'use client';
import Link from 'next/link';
import { useActionState, useId, useState } from 'react';
import { subscribeCoverageAlert } from '@/app/actions/public';
import type { ZoneDTO } from '@/lib/catalog';
import type { FormState } from '@/lib/validation';
import { Icon } from '../icons';

export function CoverageChecker({ zones, initialZone }: { zones: ZoneDTO[]; initialZone?: string }) {
  const [zoneSlug, setZoneSlug] = useState(initialZone && zones.some((z) => z.slug === initialZone) ? initialZone : zones.find((z) => z.status === 'available')?.slug ?? zones[0]?.slug);
  const [addr, setAddr] = useState('');
  const [result, setResult] = useState<ZoneDTO | null>(null);
  const [addrError, setAddrError] = useState(false);
  const [alert, alertAction, alertPending] = useActionState<FormState, FormData>(subscribeCoverageAlert, { ok: false });
  const zone = zones.find((z) => z.slug === zoneSlug)!;
  const errId = useId();

  function check(e: React.FormEvent) {
    e.preventDefault();
    if (addr.trim().length < 2) { setAddrError(true); setResult(null); return; }
    setAddrError(false);
    setResult(zone);
  }

  const installHref = `/instalacao?zona=${zone.slug}&bairro=${encodeURIComponent(addr.trim())}`;

  return (
    <div className="grid items-start gap-8 md:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)]">
      <div className="flex flex-col gap-3">
        <p className="kicker text-brand">Teste de cobertura</p>
        <h2 id="h-cobertura" className="text-[32px] font-extrabold leading-[1.05] sm:text-[40px]">Tem rede na sua rua?</h2>
        <p className="text-lg text-muted">Diga-nos o bairro ou um ponto de referência. Respondemos na hora — e se for preciso, um técnico confirma a linha de vista da antena.</p>
      </div>
      <form onSubmit={check} noValidate aria-labelledby="h-cobertura" className="flex flex-col gap-3.5 rounded-2xl bg-white p-5 shadow-[0_1px_0_#E3E6ED,0_12px_32px_rgba(14,26,79,.08)] sm:p-6">
        <div className="flex flex-wrap items-end gap-2.5">
          <label className="label min-w-[220px] flex-1">Bairro, rua ou ponto de referência
            <input className="field" name="address" autoComplete="street-address" value={addr} onChange={(e) => { setAddr(e.target.value); setAddrError(false); }}
              placeholder="Ex.: Rua 21, perto do Colégio X" aria-invalid={addrError} aria-describedby={addrError ? errId : undefined} />
          </label>
          <label className="label w-full sm:w-[200px]">Zona
            <select className="field" value={zoneSlug} onChange={(e) => { setZoneSlug(e.target.value); setResult(null); }}>
              {zones.map((z) => <option key={z.slug} value={z.slug}>{z.name}</option>)}
            </select>
          </label>
          <button type="submit" className="btn-primary w-full sm:w-auto">Verificar</button>
        </div>
        {addrError && <p id={errId} role="alert" className="err">Indique o bairro, a rua ou um ponto de referência.</p>}

        <div aria-live="polite">
          {result?.status === 'available' && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-ok-bg p-4">
              <span className="flex gap-2.5 text-[15px] text-ok-fg"><Icon name="check" size={20} strokeWidth={2.6} className="mt-0.5 shrink-0" />
                <span><b>{result.name} tem cobertura.</b> Instalação em {result.installEta}, com {result.technology}.</span></span>
              <Link href={installHref} className="btn-primary">Pedir instalação</Link>
            </div>
          )}
          {result?.status === 'expanding' && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-warn-bg p-4">
              <span className="flex gap-2.5 text-[15px] text-warn-fg"><Icon name="clock" size={20} className="mt-0.5 shrink-0" />
                <span><b>Sob consulta.</b> Conseguimos chegar a muitas zonas de {result.name}: antes da instalação verificamos a linha de vista da antena.</span></span>
              <Link href={installHref} className="btn-primary">Pedir estudo de viabilidade</Link>
            </div>
          )}
          {result?.status === 'soon' && (
            <div className="flex flex-col gap-3 rounded-2xl bg-mnt-bg p-4 text-ink-2">
              <span><b>Ainda não chegamos a {result.name}.</b> Previsão: {result.forecast ?? 'sem data'}. Deixe o telemóvel e avisamos por SMS.</span>
              {alert.ok ? <b role="status" className="text-ok-fg">{alert.message}</b> : (
                <form action={alertAction} className="flex flex-wrap gap-2.5">
                  <input type="hidden" name="zone" value={result.slug} /><input type="hidden" name="neighborhood" value={addr} />
                  <input className="field min-w-[200px] flex-1" name="phone" type="tel" inputMode="numeric" autoComplete="tel" aria-label="Telemóvel" placeholder="9XX XXX XXX"
                    aria-invalid={!!alert.errors?.phone} aria-describedby={alert.errors?.phone ? `${errId}-p` : undefined} />
                  <button className="btn-primary" disabled={alertPending}>Avisem-me</button>
                  {alert.errors?.phone && <p id={`${errId}-p`} className="err w-full">{alert.errors.phone}</p>}
                </form>
              )}
            </div>
          )}
        </div>
      </form>
    </div>
  );
}
