'use client';
import { useActionState } from 'react';
import { subscribeCoverageAlert } from '@/app/actions/public';
import type { FormState } from '@/lib/validation';

/** “Avisem-me”: grava o contacto na lista de espera (tabela coverage_alerts). */
export function WaitlistForm({ button, zone }: { button: string; zone: string }) {
  const [st, action, pending] = useActionState<FormState, FormData>(subscribeCoverageAlert, { ok: false });
  if (st.ok) return <p role="status" className="rounded-2xl bg-ok-bg p-5 font-semibold text-ok-fg">{st.message}</p>;
  return (
    <form action={action} className="flex flex-wrap items-end gap-3 rounded-[20px] bg-white p-4">
      <input type="hidden" name="zone" value={zone} />
      <label className="label min-w-[180px] flex-1">Telemóvel *
        <input className="field" name="phone" type="tel" inputMode="numeric" autoComplete="tel" placeholder="9XX XXX XXX" required aria-invalid={!!st.errors?.phone} />
      </label>
      <label className="label min-w-[180px] flex-1">Zona ou bairro *
        <input className="field" name="neighborhood" placeholder="Ex.: Viana, Kilamba" required />
      </label>
      <button className="btn-primary" disabled={pending}>{button}</button>
      {st.errors?.phone && <p className="err w-full">{st.errors.phone}</p>}
    </form>
  );
}
