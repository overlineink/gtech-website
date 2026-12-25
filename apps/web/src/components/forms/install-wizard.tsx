'use client';
import Link from 'next/link';
import { useActionState, useEffect, useRef, useState } from 'react';
import { createInstallation } from '@/app/actions/public';
import type { PlanDTO, ZoneDTO } from '@/lib/catalog';
import { formatKz, isAngolanMobile, speedLabel } from '@/lib/format';
import type { FormState } from '@/lib/validation';
import { Icon } from '../icons';

type Day = { iso: string; weekday: string; day: string; month: string };
type Props = {
  zones: ZoneDTO[]; plans: PlanDTO[]; days: Day[];
  initial: { zone?: string; plan?: string; neighborhood?: string; phone?: string };
  commitmentMonths: number | null; installFeeKz: number | null; firstMonthUpfront: boolean; meshKz: number | null; upsKz: number | null;
};

const STEPS = ['Morada', 'Plano', 'Dados', 'Agendamento'];

/** Definido fora do componente para os campos não perderem o foco a cada tecla. */
function Field({ name, label, error, children }: { name: string; label: string; error?: string; children: React.ReactNode }) {
  return <label className="label">{label}{children}{error && <span id={`e-${name}`} className="err">{error}</span>}</label>;
}

export function InstallWizard(p: Props) {
  const initialPlan = p.plans.find((x) => x.slug === p.initial.plan);
  const [step, setStep] = useState(0);
  const [tried, setTried] = useState(false);
  const [f, setF] = useState({
    zone: p.zones.some((z) => z.slug === p.initial.zone && z.status !== 'soon') ? p.initial.zone! : (p.zones.find((z) => z.status === 'available') ?? p.zones[0]).slug,
    neighborhood: p.initial.neighborhood ?? '', street: '', landmark: '',
    customerType: (initialPlan?.segment === 'business' ? 'business' : 'individual') as 'individual' | 'business',
    plan: initialPlan?.slug ?? p.plans.filter((x) => x.segment === 'residential')[1]?.slug ?? p.plans[0].slug,
    mesh: false, ups: false, name: '', document: '', phone: p.initial.phone ?? '', email: '',
    visitDate: p.days[0]?.iso ?? '', period: 'morning' as 'morning' | 'afternoon', commitment: (p.commitmentMonths == null ? 'no' : 'yes') as 'yes' | 'no', terms: false,
  });
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((o) => ({ ...o, [k]: v }));
  const [state, action, pending] = useActionState(createInstallation, { ok: false } as FormState<{ code: string }>);
  const heading = useRef<HTMLHeadingElement>(null);
  const mounted = useRef(false);
  useEffect(() => { if (mounted.current) heading.current?.focus(); mounted.current = true; }, [step, state.ok]);
  // Erros devolvidos pelo servidor: voltar ao primeiro passo com erro.
  useEffect(() => {
    const STEP_OF: Record<string, number> = { zone: 0, neighborhood: 0, street: 0, landmark: 0, plan: 1, customerType: 1, name: 2, document: 2, phone: 2, email: 2, visitDate: 3, terms: 3 };
    const keys = Object.keys(state.errors ?? {});
    if (keys.length) setStep(Math.min(...keys.map((k) => STEP_OF[k] ?? 3)));
  }, [state.errors]);

  const zone = p.zones.find((z) => z.slug === f.zone)!;
  const segPlans = p.plans.filter((x) => x.segment === (f.customerType === 'business' ? 'business' : 'residential'));
  const plan = p.plans.find((x) => x.slug === f.plan) ?? segPlans[0];
  const installLabel = `${formatKz(p.installFeeKz)}${p.firstMonthUpfront ? ' + 1.ª mensalidade' : ''}`;
  const day = p.days.find((d) => d.iso === f.visitDate);

  const errors: Record<number, Record<string, string>> = {
    0: f.neighborhood.trim().length < 2 ? { neighborhood: 'Indique o bairro para confirmarmos a cobertura.' } : {},
    1: segPlans.some((x) => x.slug === f.plan) ? {} : { plan: 'Escolha um plano.' },
    2: {
      ...(f.name.trim().length < 2 ? { name: 'Campo obrigatório.' } : {}),
      ...(f.document.trim().length < 5 ? { document: 'Indique o BI ou o NIF.' } : {}),
      ...(!isAngolanMobile(f.phone) ? { phone: 'Número com 9 dígitos, começado por 9.' } : {}),
      ...(f.email && !/^\S+@\S+\.\S+$/.test(f.email) ? { email: 'E-mail inválido.' } : {}),
    },
    3: f.terms ? {} : { terms: 'Aceite as condições para confirmar o pedido.' },
  };
  const server = state.errors ?? {};
  const err = (k: string) => (tried ? errors[step][k] : undefined) ?? server[k];

  function next(e: React.FormEvent) {
    if (Object.keys(errors[step]).length) { e.preventDefault(); setTried(true); return; }
    if (step < 3) { e.preventDefault(); setTried(false); setStep(step + 1); }
    // no passo 4 o formulário segue para a server action
  }

  if (state.ok && state.data) {
    return (
      <div role="status" className="card flex flex-col gap-3.5 p-8">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-ok-bar text-white"><Icon name="check" size={28} strokeWidth={3} /></span>
        <h2 ref={heading} tabIndex={-1} className="text-[30px] font-semibold outline-none">Pedido {state.data.code} recebido</h2>
        <p className="text-ink-2">Visita marcada para {day ? `${day.weekday}, ${day.day} de ${day.month}` : '—'}, {f.period === 'morning' ? 'manhã' : 'tarde'}. Confirmamos por SMS e WhatsApp.
          {f.customerType === 'business' && ' Um comercial liga-lhe em até 1 dia útil.'}{zone.status === 'expanding' && ' Antes da visita confirmamos a viabilidade da ligação.'} Pode acompanhar o pedido na Área de Cliente.</p>
        <Link href="/cliente" className="btn-primary self-start">Ir para a Área de Cliente</Link>
      </div>
    );
  }

  const inv = (k: string) => ({ 'aria-invalid': !!err(k), 'aria-describedby': err(k) ? `e-${k}` : undefined });

  return (
    <div className="flex flex-col gap-6">
      <ol aria-label="Passos do pedido" className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {STEPS.map((t, i) => (
          <li key={t} aria-current={i === step ? 'step' : undefined} className="flex flex-col gap-2">
            <span className={`h-2 rounded ${i <= step ? 'bg-brand' : 'bg-[#BFC4CF]'}`} />
            <span className={`text-sm ${i === step ? 'font-bold' : 'font-medium text-muted'}`}>{i + 1}. {t}</span>
          </li>
        ))}
      </ol>

      <div className="flex flex-wrap items-start gap-6">
        <form action={action} onSubmit={next} noValidate className="card flex min-w-0 flex-[1_1_620px] flex-col gap-5 p-6 sm:p-8">
          {/* Todos os dados seguem para o servidor no último passo */}
          {(['zone', 'neighborhood', 'street', 'landmark', 'customerType', 'plan', 'name', 'document', 'phone', 'email', 'visitDate', 'period', 'commitment'] as const).map((k) => <input key={k} type="hidden" name={k} value={String(f[k])} />)}
          {f.mesh && <input type="hidden" name="extras" value="mesh" />}
          {f.ups && <input type="hidden" name="extras" value="ups" />}
          {f.terms && <input type="hidden" name="terms" value="on" />}
          {state.message && !state.ok && <p role="alert" className="err">{state.message}</p>}

          {step === 0 && (
            <div className="flex flex-col gap-4">
              <h2 ref={heading} tabIndex={-1} className="text-2xl font-semibold outline-none">Onde vamos instalar?</h2>
              <div className="grid gap-3.5 [grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))]">
                <Field name="zone" error={err('zone')} label="Zona *">
                  <select className="field" value={f.zone} onChange={(e) => set('zone', e.target.value)}>
                    {p.zones.map((z) => <option key={z.slug} value={z.slug}>{z.name}{z.status === 'soon' ? ' (brevemente)' : ''}</option>)}
                  </select>
                </Field>
                <Field name="neighborhood" error={err('neighborhood')} label="Bairro *"><input className="field" autoComplete="address-level3" placeholder="Ex.: Camama" value={f.neighborhood} onChange={(e) => set('neighborhood', e.target.value)} {...inv('neighborhood')} /></Field>
                <Field name="street" error={err('street')} label="Rua e nº da casa ou edifício"><input className="field" autoComplete="street-address" placeholder="Ex.: Rua 5, Casa 12" value={f.street} onChange={(e) => set('street', e.target.value)} /></Field>
                <Field name="landmark" error={err('landmark')} label="Ponto de referência"><input className="field" placeholder="Ex.: ao lado da farmácia X" value={f.landmark} onChange={(e) => set('landmark', e.target.value)} /></Field>
              </div>
              <button type="button" className="btn-outline self-start" onClick={() => navigator.geolocation?.getCurrentPosition(
                (pos) => set('landmark', `${f.landmark ? `${f.landmark} · ` : ''}GPS ${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`),
                () => alert('Não foi possível obter a localização. Indique um ponto de referência.'),
              )}><Icon name="locate" />Usar a minha localização</button>
              <div aria-live="polite">
                {zone.status === 'available' && <p className="rounded-2xl bg-ok-bg p-4 text-ok-fg"><b>{zone.name} tem cobertura.</b> Instalação em {zone.installEta}, com {zone.technology}.</p>}
                {zone.status === 'expanding' && <p className="rounded-2xl bg-warn-bg p-4 text-warn-fg"><b>{zone.name}: sob consulta.</b> Antes de instalar, um técnico verifica a linha de vista da antena. Se for possível, mantemos o dia marcado.</p>}
                {zone.status === 'soon' && <p className="rounded-2xl bg-mnt-bg p-4 text-ink-2"><b>Ainda não temos rede em {zone.name}</b> (previsão: {zone.forecast ?? 'sem data'}). <Link href={`/cobertura?zona=${zone.slug}`}>Peça para ser avisado</Link>.</p>}
              </div>
            </div>
          )}

          {step === 1 && (
            <fieldset className="flex flex-col gap-3">
              <legend><h2 ref={heading} tabIndex={-1} className="mb-3.5 text-2xl font-semibold outline-none">Escolha o plano</h2></legend>
              <div role="group" aria-label="Tipo de cliente" className="mb-1 flex gap-2">
                {(['individual', 'business'] as const).map((t) => (
                  <button key={t} type="button" className="pill" aria-pressed={f.customerType === t} onClick={() => {
                    const first = p.plans.find((x) => x.segment === (t === 'business' ? 'business' : 'residential'));
                    setF((o) => ({ ...o, customerType: t, plan: first?.slug ?? o.plan }));
                  }}>{t === 'individual' ? 'Particular' : 'Empresa'}</button>
                ))}
              </div>
              <div role="radiogroup" aria-label="Plano" className="flex flex-col gap-3">
                {segPlans.map((x) => (
                  <button key={x.slug} type="button" role="radio" aria-checked={f.plan === x.slug} onClick={() => set('plan', x.slug)}
                    className={`flex min-h-[76px] items-center justify-between gap-3 rounded-[18px] bg-white px-[22px] text-left ${f.plan === x.slug ? 'border-[2.5px] border-ink' : 'border-[1.5px] border-field'}`}>
                    <span className="flex items-center gap-3.5">
                      <span className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border-2 border-ink">{f.plan === x.slug && <span className="h-3 w-3 rounded-full bg-ink" />}</span>
                      <span><span className="block font-display text-lg font-semibold">{x.name}</span><span className="text-sm text-muted">{speedLabel(x.downloadMbps)} Mbps · {x.audience}</span></span>
                    </span>
                    <span className="font-semibold">{x.priceKz == null && x.segment === 'business' && !x.pricePrefix ? 'Sob proposta' : `${formatKz(x.priceKz)}/mês`}</span>
                  </button>
                ))}
              </div>
              <div id="extras" className="mt-1 flex flex-col">
                <label className="flex min-h-12 items-center gap-3 text-[15px]"><input type="checkbox" className="h-[22px] w-[22px] accent-ink" checked={f.mesh} onChange={(e) => set('mesh', e.target.checked)} />Ponto Wi-Fi Mesh extra (+{formatKz(p.meshKz)}/mês)</label>
                <label className="flex min-h-12 items-center gap-3 text-[15px]"><input type="checkbox" className="h-[22px] w-[22px] accent-ink" checked={f.ups} onChange={(e) => set('ups', e.target.checked)} />Mini-UPS para o router — internet durante cortes de luz (+{formatKz(p.upsKz)}, pagamento único)</label>
              </div>
            </fieldset>
          )}

          {step === 2 && (
            <div className="flex flex-col gap-4">
              <h2 ref={heading} tabIndex={-1} className="text-2xl font-semibold outline-none">Os seus dados</h2>
              {f.customerType === 'business' && <p className="text-[15px] text-ink-2">Para empresas, um comercial liga-lhe em até 1 dia útil para preparar a proposta com IP fixo e SLA.</p>}
              <div className="grid gap-3.5 [grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))]">
                <Field name="name" error={err('name')} label={`${f.customerType === 'business' ? 'Nome da empresa' : 'Nome completo'} *`}><input className="field" autoComplete={f.customerType === 'business' ? 'organization' : 'name'} value={f.name} onChange={(e) => set('name', e.target.value)} {...inv('name')} /></Field>
                <Field name="document" error={err('document')} label={`${f.customerType === 'business' ? 'NIF da empresa' : 'Nº do BI ou NIF'} *`}><input className="field" autoComplete="off" value={f.document} onChange={(e) => set('document', e.target.value)} {...inv('document')} /></Field>
                <Field name="phone" error={err('phone')} label="Telemóvel *"><input className="field" type="tel" inputMode="numeric" autoComplete="tel" placeholder="9XX XXX XXX" value={f.phone} onChange={(e) => set('phone', e.target.value)} {...inv('phone')} /></Field>
                <Field name="email" error={err('email')} label="E-mail"><input className="field" type="email" autoComplete="email" placeholder="nome@email.ao" value={f.email} onChange={(e) => set('email', e.target.value)} {...inv('email')} /></Field>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="flex flex-col gap-4">
              <h2 ref={heading} tabIndex={-1} className="text-2xl font-semibold outline-none">Que dia prefere?</h2>
              <div role="radiogroup" aria-label="Dia da visita" className="flex gap-2 overflow-x-auto pb-1">
                {p.days.map((d) => (
                  <button key={d.iso} type="button" role="radio" aria-checked={f.visitDate === d.iso} onClick={() => set('visitDate', d.iso)}
                    className="flex min-h-20 flex-[0_0_88px] flex-col items-center justify-center rounded-[18px] border-[1.5px] border-ink bg-white text-ink aria-checked:bg-ink aria-checked:text-white">
                    <span className="text-[13px]">{d.weekday.slice(0, 3)}</span><span className="font-display text-2xl">{d.day}</span><span className="text-xs">{d.month.slice(0, 3)}.</span>
                  </button>
                ))}
              </div>
              <div role="radiogroup" aria-label="Período" className="flex flex-wrap gap-2">
                {(['morning', 'afternoon'] as const).map((k) => <button key={k} type="button" role="radio" aria-checked={f.period === k} onClick={() => set('period', k)} className="pill aria-checked:bg-ink aria-checked:text-white">{k === 'morning' ? 'Manhã (08h–12h)' : 'Tarde (13h–17h)'}</button>)}
              </div>
              <p className="text-sm text-muted">O técnico liga 30 minutos antes de chegar. Precisa de estar em casa um adulto.</p>
              {p.commitmentMonths != null && <fieldset className="flex flex-col gap-1">
                <legend className="mb-1 text-[15px] font-semibold">Fidelização</legend>
                <label className="flex min-h-11 items-center gap-3 text-[15px]"><input type="radio" name="commitment-ui" className="h-5 w-5 accent-ink" checked={f.commitment === 'yes'} onChange={() => set('commitment', 'yes')} />Com fidelização de {p.commitmentMonths} meses</label>
                <label className="flex min-h-11 items-center gap-3 text-[15px]"><input type="radio" name="commitment-ui" className="h-5 w-5 accent-ink" checked={f.commitment === 'no'} onChange={() => set('commitment', 'no')} />Sem fidelização</label>
              </fieldset>}
              <p className="rounded-2xl bg-white p-4 text-[15px]">No dia da instalação paga <b>{installLabel}</b> ({plan?.priceKz != null ? formatKz(plan.priceKz) : 'conforme o plano'}).</p>
              <label className="flex items-start gap-3 text-[15px]">
                <input type="checkbox" className="mt-0.5 h-[22px] w-[22px] shrink-0 accent-ink" checked={f.terms} onChange={(e) => set('terms', e.target.checked)} {...inv('terms')} />
                <span>Li e aceito as <Link href="/legal/termos" target="_blank">condições do serviço</Link>{p.commitmentMonths != null && f.commitment === 'yes' ? ` e a fidelização de ${p.commitmentMonths} meses` : ''}. *</span>
              </label>
              {err('terms') && <p id="e-terms" role="alert" className="err">{err('terms')}</p>}
              {(server.visitDate) && <p role="alert" className="err">{server.visitDate}</p>}
            </div>
          )}

          <div className="flex justify-between gap-3 border-t border-line pt-5">
            {step === 0 ? <Link href="/" className="btn-outline">Cancelar</Link> : <button type="button" className="btn-outline" onClick={() => { setTried(false); setStep(step - 1); }}>Voltar</button>}
            {!(step === 0 && zone.status === 'soon') && <button className="btn-primary" disabled={pending}>{step === 3 ? (pending ? 'A enviar…' : 'Confirmar pedido') : 'Continuar'}</button>}
          </div>
        </form>

        <aside className="card flex min-w-0 flex-[1_1_320px] flex-col gap-1 p-7">
          <h2 className="mb-2 text-[19px] font-semibold">Resumo</h2>
          {[
            ['Zona', `${zone.name}${f.neighborhood ? ` · ${f.neighborhood}` : ''}`],
            ['Tecnologia', zone.status === 'soon' ? 'Sem cobertura' : zone.technology],
            ['Plano', plan?.name ?? '—'],
            ['Extras', [f.mesh && 'Wi-Fi Mesh', f.ups && 'Mini-UPS'].filter(Boolean).join(' + ') || 'Nenhum'],
            ['Visita', day ? `${day.weekday.slice(0, 3)}, ${day.day} ${day.month.slice(0, 3)}. · ${f.period === 'morning' ? 'manhã' : 'tarde'}` : '—'],
            ['Instalação', installLabel],
          ].map(([a, b]) => <p key={a} className="flex justify-between gap-3 border-t border-line py-2.5 text-[15px]"><span className="text-muted">{a}</span><span className="text-right font-medium">{b}</span></p>)}
          <p className="mt-1 flex items-baseline justify-between border-t-[1.5px] border-ink pt-3"><span className="font-semibold">Mensalidade</span>
            <span className="font-display text-2xl font-semibold">{plan?.priceKz == null && plan?.segment === 'business' ? 'Sob proposta' : formatKz(plan?.priceKz)}</span></p>
        </aside>
      </div>
    </div>
  );
}
