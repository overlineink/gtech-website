'use client';
import Link from 'next/link';
import { useActionState } from 'react';
import { loginAction, type LoginState } from '@/app/actions/customer';

export function LoginForm() {
  const [st, action, pending] = useActionState<LoginState, FormData>(loginAction, { ok: false, step: 'phone' });
  return (
    <form action={action} noValidate className="card flex w-full max-w-[480px] flex-[1_1_420px] flex-col gap-4 p-8">
      {st.step === 'phone' ? (
        <>
          <h2 className="text-[22px] font-semibold">Entrar</h2>
          <label className="label">Número de telemóvel *
            <input className="field" name="phone" type="tel" inputMode="numeric" autoComplete="tel" required placeholder="9XX XXX XXX" autoFocus
              aria-invalid={!!st.errors?.phone} aria-describedby={st.errors?.phone ? 'e-tel' : undefined} />
          </label>
          {st.errors?.phone && <p id="e-tel" role="alert" className="err">{st.errors.phone}</p>}
          <button className="btn-primary" disabled={pending}>{pending ? 'A enviar…' : 'Enviar código por SMS'}</button>
        </>
      ) : (
        <>
          <h2 className="text-[22px] font-semibold">Introduza o código</h2>
          <p className="text-[15px] text-muted" aria-live="polite">Se o número {st.data?.masked} tiver um contrato connosco, recebe um código de 6 dígitos por SMS. {st.message}</p>
          <label className="label">Código SMS *
            <input className="field text-xl tracking-[0.4em]" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} required placeholder="000000" autoFocus
              aria-invalid={!!st.errors?.code} aria-describedby={st.errors?.code ? 'e-code' : undefined} />
          </label>
          {st.errors?.code && <p id="e-code" role="alert" className="err">{st.errors.code}</p>}
          <button className="btn-primary" disabled={pending}>{pending ? 'A verificar…' : 'Entrar'}</button>
          <div className="flex flex-wrap gap-2">
            <button name="intent" value="resend" formNoValidate className="btn text-ink underline">Reenviar código</button>
            <button name="intent" value="change" formNoValidate className="btn text-ink underline">Mudar número</button>
          </div>
        </>
      )}
      <p className="text-[13px] text-muted">Ainda não é cliente? <Link href="/instalacao">Pedir instalação</Link></p>
    </form>
  );
}
