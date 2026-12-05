'use client';
import { useActionState } from 'react';
import { adminLogin, createIncident, createMaintenance } from '@/app/actions/admin';
import type { FormState } from '@/lib/validation';

type Opt = { id: number; name: string };

function E({ msg }: { msg?: string }) { return msg ? <span className="err">{msg}</span> : null; }

export function AdminLoginForm() {
  const [st, action, pending] = useActionState<FormState, FormData>(adminLogin, { ok: false });
  return (
    <form action={action} className="card flex w-full max-w-[420px] flex-col gap-4 p-8">
      <h1 className="text-2xl font-semibold">Painel G Tecnologia</h1>
      <label className="label">E-mail<input className="field" name="email" type="email" autoComplete="username" required /></label>
      <label className="label">Palavra-passe<input className="field" name="password" type="password" autoComplete="current-password" required /></label>
      {st.message && <p role="alert" className="err">{st.message}</p>}
      <button className="btn-primary" disabled={pending}>Entrar</button>
    </form>
  );
}

export function IncidentForm({ services, zones }: { services: Opt[]; zones: Opt[] }) {
  const [st, action, pending] = useActionState<FormState, FormData>(createIncident, { ok: false });
  const e = st.errors ?? {};
  return (
    <form action={action} className="card flex flex-col gap-3.5 p-6">
      <h2 className="text-lg font-semibold">Publicar incidente</h2>
      <label className="label">Título *<input className="field" name="title" placeholder="Ex.: Lentidão no wireless — Viana" /><E msg={e.title} /></label>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="label">Serviço *<select className="field" name="serviceId" defaultValue="">{[<option key="" value="">—</option>, ...services.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)]}</select><E msg={e.serviceId} /></label>
        <label className="label">Zona<select className="field" name="zoneId" defaultValue="">{[<option key="" value="">Todas as zonas</option>, ...zones.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)]}</select></label>
        <label className="label">Gravidade *<select className="field" name="severity" defaultValue="degraded"><option value="degraded">Lentidão</option><option value="outage">Interrupção</option></select></label>
      </div>
      <label className="label">Primeira atualização (pública) *<textarea className="field min-h-20 py-3" name="message" placeholder="O que se passa e o que estamos a fazer." /><E msg={e.message} /></label>
      <label className="label">Previsão de resolução<input className="field" name="eta" placeholder="Ex.: hoje, 16:00" /></label>
      <label className="flex items-center gap-2.5 text-[15px]"><input type="checkbox" name="notify" defaultChecked className="h-5 w-5 accent-ink" />Enviar SMS aos subscritores da zona</label>
      {st.message && <p role="status" className={st.ok ? 'font-semibold text-ok-fg' : 'err'}>{st.message}</p>}
      <button className="btn-primary self-start" disabled={pending}>Publicar</button>
    </form>
  );
}

export function MaintenanceForm({ services, zones }: { services: Opt[]; zones: Opt[] }) {
  const [st, action, pending] = useActionState<FormState, FormData>(createMaintenance, { ok: false });
  const e = st.errors ?? {};
  return (
    <form action={action} className="card flex flex-col gap-3.5 p-6">
      <h2 className="text-lg font-semibold">Agendar manutenção</h2>
      <label className="label">Título *<input className="field" name="title" placeholder="Ex.: Atualização de equipamento — Kilamba" /><E msg={e.title} /></label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="label">Serviço *<select className="field" name="serviceId" defaultValue="">{[<option key="" value="">—</option>, ...services.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)]}</select><E msg={e.serviceId} /></label>
        <label className="label">Zona<select className="field" name="zoneId" defaultValue="">{[<option key="" value="">Todas as zonas</option>, ...zones.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)]}</select></label>
        <label className="label">Início (hora de Luanda) *<input className="field" type="datetime-local" name="startsAt" /><E msg={e.startsAt} /></label>
        <label className="label">Fim *<input className="field" type="datetime-local" name="endsAt" /><E msg={e.endsAt} /></label>
      </div>
      <label className="label">Impacto (público) *<input className="field" name="description" placeholder="Ex.: Cortes de até 15 minutos." /><E msg={e.description} /></label>
      {st.message && <p role="status" className={st.ok ? 'font-semibold text-ok-fg' : 'err'}>{st.message}</p>}
      <button className="btn-primary self-start" disabled={pending}>Agendar</button>
    </form>
  );
}
