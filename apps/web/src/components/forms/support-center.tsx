'use client';
import Link from 'next/link';
import { useActionState, useEffect, useRef, useState } from 'react';
import { addTicketMessage, createTicket, findTicket, type TicketView } from '@/app/actions/public';
import { contactPreferences, ticketCategories } from '@data/site-content';
import type { FormState } from '@/lib/validation';
import { Icon } from '../icons';

const STEPS: { key: TicketView['status']; label: string }[] = [
  { key: 'received', label: 'Recebido' }, { key: 'in_review', label: 'Em análise' }, { key: 'assigned', label: 'Técnico atribuído' }, { key: 'resolved', label: 'Resolvido' },
];

function Err({ id, msg }: { id: string; msg?: string }) {
  return msg ? <span id={id} className="err">{msg}</span> : null;
}

export function SupportCenter({ initialCategory, sla }: { initialCategory?: string; sla: string }) {
  const [tab, setTab] = useState<'open' | 'track'>('open');
  const [formKey, setFormKey] = useState(0);
  const [trackDefaults, setTrackDefaults] = useState<{ code: string; phone: string }>({ code: '', phone: '' });
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (e: React.KeyboardEvent, i: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const n = (i + (e.key === 'ArrowRight' ? 1 : -1) + 2) % 2;
    setTab(n === 0 ? 'open' : 'track');
    tabs.current[n]?.focus();
  };

  return (
    <>
      <div role="tablist" aria-label="Suporte" className="inline-flex self-start rounded-full border-[1.5px] border-ink p-1">
        {(['open', 'track'] as const).map((k, i) => (
          <button key={k} ref={(el) => { tabs.current[i] = el; }} role="tab" id={`tab-${k}`} aria-controls="painel" aria-selected={tab === k} tabIndex={tab === k ? 0 : -1}
            onKeyDown={(e) => onKey(e, i)} onClick={() => setTab(k)} className="btn min-h-11 text-ink aria-selected:bg-ink aria-selected:text-white">
            {k === 'open' ? 'Abrir ticket' : 'Acompanhar ticket'}
          </button>
        ))}
      </div>
      <div id="painel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="min-w-0">
        {tab === 'open'
          ? <OpenTicket key={formKey} initialCategory={initialCategory} sla={sla} onTrack={(code, phone) => { setTrackDefaults({ code, phone }); setTab('track'); }} onNew={() => setFormKey((k) => k + 1)} />
          : <TrackTicket defaults={trackDefaults} />}
      </div>
    </>
  );
}

function OpenTicket({ initialCategory, sla, onTrack, onNew }: { initialCategory?: string; sla: string; onTrack: (code: string, phone: string) => void; onNew: () => void }) {
  const [state, action, pending] = useActionState(createTicket, { ok: false } as FormState<{ code: string; category: string }>);
  const [cat, setCat] = useState<string>(ticketCategories.includes(initialCategory as never) ? initialCategory! : 'Internet lenta');
  const [phone, setPhone] = useState('');
  const e = state.errors ?? {};
  const done = useRef<HTMLDivElement>(null);
  useEffect(() => { if (state.ok) done.current?.focus(); }, [state.ok]);

  if (state.ok && state.data) {
    return (
      <div ref={done} tabIndex={-1} role="status" className="card flex flex-col gap-3.5 bg-ok-bg p-9 outline-none">
        <span className="flex h-[52px] w-[52px] items-center justify-center rounded-full bg-ok-bar text-white"><Icon name="check" size={26} strokeWidth={3} /></span>
        <h2 className="text-[28px] font-semibold">Ticket {state.data.code} criado</h2>
        <p className="text-ok-fg">{state.data.category}. Enviámos o número por SMS. Um técnico responde em até {sla}.</p>
        <div className="flex flex-wrap gap-2.5">
          <button type="button" className="btn-primary" onClick={() => onTrack(state.data!.code, phone)}>Acompanhar este ticket</button>
          <button type="button" className="btn-outline" onClick={onNew}>Abrir outro</button>
        </div>
      </div>
    );
  }

  return (
    <form action={action} noValidate className="card flex flex-col gap-6 p-6 sm:p-8">
      {state.message && <p role="alert" className="err">{state.message}</p>}
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 font-display text-lg font-semibold">1. Qual é o problema?</legend>
        <input type="hidden" name="category" value={cat} />
        <div className="flex flex-wrap gap-2">
          {ticketCategories.map((c) => (
            <button key={c} type="button" className="pill" aria-pressed={cat === c} onClick={() => setCat(c)}>{cat === c && <Icon name="check" size={16} strokeWidth={3} />}{c}</button>
          ))}
        </div>
        {cat === 'Sem internet' && <p className="text-sm text-ink-2">Dica: faça antes o <Link href="/#diagnostico">diagnóstico rápido</Link> — muitas vezes é falta de luz ou o router desligado.</p>}
      </fieldset>
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 font-display text-lg font-semibold">2. Os seus dados</legend>
        <div className="grid gap-3.5 [grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))]">
          <label className="label">Nome completo *<input className="field" name="name" autoComplete="name" required aria-invalid={!!e.name} aria-describedby="e-name" /><Err id="e-name" msg={e.name} /></label>
          <label className="label">Telemóvel *<input className="field" name="phone" type="tel" inputMode="numeric" autoComplete="tel" required placeholder="9XX XXX XXX" value={phone} onChange={(ev) => setPhone(ev.target.value)} aria-invalid={!!e.phone} aria-describedby="e-phone" /><Err id="e-phone" msg={e.phone} /></label>
          <label className="label">E-mail (opcional)<input className="field" name="email" type="email" autoComplete="email" placeholder="nome@email.ao" aria-invalid={!!e.email} aria-describedby="e-email" /><Err id="e-email" msg={e.email} /></label>
          <label className="label">Nº de cliente (opcional)<input className="field" name="customerCode" placeholder="CL-00000" /></label>
        </div>
      </fieldset>
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 font-display text-lg font-semibold">3. O que aconteceu?</legend>
        <label className="label">Descrição *
          <textarea className="field min-h-[120px] resize-y py-3.5" name="description" rows={4} required aria-invalid={!!e.description} aria-describedby="e-desc"
            placeholder={cat === 'Proposta empresarial' ? 'Nº de postos, morada, velocidade pretendida, prazos…' : 'Desde quando? Há luz em casa? As luzes do router estão acesas?'} />
          <Err id="e-desc" msg={e.description} />
        </label>
        <label className="label sm:max-w-[280px]">Prefiro resposta por
          <select className="field" name="contactPref" defaultValue="WhatsApp">{contactPreferences.map((c) => <option key={c}>{c}</option>)}</select>
        </label>
      </fieldset>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
        <span className="text-sm text-muted">* Obrigatório. Respondemos em até {sla}; urgências 24h por telefone.</span>
        <button className="btn-primary" disabled={pending}>{pending ? 'A enviar…' : 'Enviar pedido de suporte'}</button>
      </div>
    </form>
  );
}

function TrackTicket({ defaults }: { defaults: { code: string; phone: string } }) {
  const [state, action, pending] = useActionState(findTicket, { ok: false } as FormState<TicketView>);
  const [msgState, msgAction, msgPending] = useActionState(addTicketMessage, { ok: false } as FormState<TicketView>);
  const [creds, setCreds] = useState(defaults);
  const t = msgState.data ?? state.data;
  const idx = t ? STEPS.findIndex((x) => x.key === t.status) : -1;
  const e = state.errors ?? {};

  return (
    <div className="card flex flex-col gap-5 p-6 sm:p-8">
      <form action={action} noValidate className="flex flex-wrap items-end gap-2.5">
        <label className="label min-w-[200px] flex-1">Número do ticket<input className="field" name="code" placeholder="TK-000000" value={creds.code} onChange={(ev) => setCreds({ ...creds, code: ev.target.value })} aria-invalid={!!e.code} aria-describedby="e-code" /></label>
        <label className="label min-w-[200px] flex-1">Telemóvel usado no pedido<input className="field" name="phone" type="tel" inputMode="numeric" autoComplete="tel" placeholder="9XX XXX XXX" value={creds.phone} onChange={(ev) => setCreds({ ...creds, phone: ev.target.value })} aria-invalid={!!e.phone} aria-describedby="e-tphone" /></label>
        <button className="btn-primary" disabled={pending}>{pending ? 'A procurar…' : 'Procurar'}</button>
        <div className="w-full"><Err id="e-code" msg={e.code} /> <Err id="e-tphone" msg={e.phone} /></div>
      </form>
      <div aria-live="polite">
        {!state.ok && state.message && <p role="alert" className="rounded-2xl bg-down-bg p-4 text-down-fg">{state.message} Confirme os dados ou fale connosco no WhatsApp.</p>}
        {t && (
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap justify-between gap-2.5 rounded-2xl bg-white p-[18px]">
              <div><h2 className="text-[19px] font-semibold">{t.code} · {t.category}</h2><p className="text-sm text-muted">Aberto {t.createdLabel}{t.assignee ? ` · Técnico: ${t.assignee}` : ''}</p></div>
              <span className="self-center rounded-full bg-brand-50 px-3 py-1 text-[13px] font-semibold text-brand-700">{STEPS[idx]?.label}</span>
            </div>
            <ol aria-label="Progresso do ticket" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {STEPS.map((s, i) => (
                <li key={s.key} aria-current={i === idx ? 'step' : undefined} className="flex flex-col gap-2">
                  <span className={`h-2 rounded ${i <= idx ? 'bg-brand' : 'bg-[#BFC4CF]'}`} />
                  <span className={`text-sm ${i === idx ? 'font-bold' : 'font-medium text-muted'}`}>{s.label}</span>
                </li>
              ))}
            </ol>
            {t.messages.length > 0 && (
              <ul className="flex flex-col gap-2">
                {t.messages.map((m, i) => (
                  <li key={i} className={`max-w-[85%] rounded-2xl p-3.5 text-[15px] ${m.author === 'staff' ? 'self-start bg-white' : 'self-end bg-brand-50'}`}>
                    <p className="text-xs text-muted">{m.author === 'staff' ? 'Equipa G Tecnologia' : 'Você'} · {m.when}</p>{m.body}
                  </li>
                ))}
              </ul>
            )}
            <form action={msgAction} className="flex flex-col gap-2.5">
              <input type="hidden" name="code" value={t.code} /><input type="hidden" name="phone" value={creds.phone} />
              <label className="label">Adicionar mensagem<textarea className="field min-h-24 py-3.5" name="body" rows={3} placeholder="Uma atualização para o técnico" /></label>
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                {msgState.ok ? <span role="status" className="font-semibold text-ok-fg">{msgState.message}</span> : <span className="err">{msgState.errors?.body ?? msgState.message}</span>}
                <button className="btn-outline" disabled={msgPending}>Enviar mensagem</button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
