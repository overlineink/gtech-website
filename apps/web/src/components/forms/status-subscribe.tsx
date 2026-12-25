'use client';
import { useActionState, useState } from 'react';
import { subscribeStatusAlerts } from '@/app/actions/public';
import type { FormState } from '@/lib/validation';

export function StatusSubscribe({ zones, defaultZone }: { zones: { slug: string; name: string }[]; defaultZone?: string }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<FormState, FormData>(subscribeStatusAlerts, { ok: false });
  return (
    <div className="flex flex-col items-start gap-3">
      <button type="button" className="btn-outline" aria-expanded={open} aria-controls="alertas" onClick={() => setOpen((v) => !v)}>Receber alertas por SMS</button>
      {open && (
        <div id="alertas" className="card w-full p-5">
          {state.ok ? <p role="status" className="font-semibold text-ok-fg">{state.message}</p> : (
            <form action={action} className="flex flex-wrap items-end gap-3">
              <label className="label min-w-[220px] flex-1">Telemóvel *
                <input className="field" name="phone" type="tel" inputMode="numeric" autoComplete="tel" required placeholder="9XX XXX XXX" aria-invalid={!!state.errors?.phone} aria-describedby={state.errors?.phone ? 'e-sub' : undefined} />
              </label>
              <label className="label w-full sm:w-[220px]">A minha zona
                <select className="field" name="zone" defaultValue={defaultZone ?? ''}>
                  <option value="">Todas as zonas</option>
                  {zones.map((z) => <option key={z.slug} value={z.slug}>{z.name}</option>)}
                </select>
              </label>
              <button className="btn-primary" disabled={pending}>Subscrever</button>
              {state.errors?.phone && <p id="e-sub" className="err w-full">{state.errors.phone}</p>}
            </form>
          )}
        </div>
      )}
    </div>
  );
}
