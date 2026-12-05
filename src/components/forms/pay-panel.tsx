'use client';
import Link from 'next/link';
import { useActionState, useEffect, useState } from 'react';
import { checkPayment, startPayment, type PayState } from '@/app/actions/customer';
import { Icon } from '../icons';

export function PayPanel({ invoiceId, invoiceNumber, defaultPhone }: { invoiceId: number; invoiceNumber: string; defaultPhone: string }) {
  const [method, setMethod] = useState<'mcx' | 'reference' | null>(null);
  const [st, action, pending] = useActionState<PayState, FormData>(startPayment, { ok: false });
  const [status, setStatus] = useState<string | null>(null);

  // Enquanto o pagamento MCX está pendente, consulta o estado de 5 em 5 segundos (até 5 minutos).
  useEffect(() => {
    if (!st.ok || st.data?.method !== 'mcx' || st.data.status !== 'pending') return;
    let n = 0;
    const id = setInterval(async () => {
      n += 1;
      const r = await checkPayment(st.data!.paymentId);
      setStatus(r.status);
      if (r.status !== 'pending' || n > 60) clearInterval(id);
    }, 5000);
    return () => clearInterval(id);
  }, [st]);

  const current = status ?? st.data?.status;
  if (current === 'success') {
    return (
      <div role="status" className="flex flex-wrap items-center gap-3">
        <span className="flex items-center gap-2 font-semibold text-[#8FE3B5]"><Icon name="check" size={20} strokeWidth={2.6} />Pagamento recebido. Obrigado!</span>
        <Link href={`/cliente/recibo/${encodeURIComponent(invoiceNumber)}`} className="btn-light">Ver recibo</Link>
      </div>
    );
  }

  if (st.ok && st.data?.method === 'reference') {
    return (
      <div className="flex flex-col gap-1 rounded-2xl bg-dark p-4">
        {[['Entidade', st.data.entity], ['Referência', st.data.reference]].map(([a, b]) => (
          <p key={a} className="flex justify-between gap-3 border-b border-[#2E3445] py-2 text-[#C8CEDC]"><span>{a}</span><b className="text-white">{b}</b></p>
        ))}
        <p className="pt-2 text-sm text-[#C8CEDC]">Pague no Multicaixa ou no homebanking. A fatura fica paga assim que recebermos a confirmação.</p>
      </div>
    );
  }

  if (st.ok && st.data?.method === 'mcx') {
    return (
      <div role="status" aria-live="polite" className="flex flex-col gap-2.5">
        <p>{current === 'pending' ? 'Abra a app Multicaixa Express e confirme o pagamento. O pedido expira em poucos minutos.' : 'O pagamento não foi concluído. Pode tentar novamente.'}</p>
        {current === 'pending' && <p className="text-sm text-[#C8CEDC]">A aguardar confirmação…</p>}
        {current !== 'pending' && <button type="button" className="btn-light self-start" onClick={() => location.reload()}>Tentar novamente</button>}
      </div>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-2.5">
      <input type="hidden" name="invoiceId" value={invoiceId} />
      {st.message && <p role="alert" className="text-[#FFB3BC]">{st.message}</p>}
      {method === null && (
        <div className="flex flex-wrap gap-2.5">
          <button type="button" className="btn-light" onClick={() => setMethod('mcx')}>Pagar com Multicaixa Express</button>
          <button name="method" value="reference" className="btn-ghost-light" disabled={pending}>{pending ? 'A gerar…' : 'Gerar referência'}</button>
          <input type="hidden" name="phone" value="" />
        </div>
      )}
      {method === 'mcx' && (
        <>
          <input type="hidden" name="method" value="mcx" />
          <label className="label text-[#C8CEDC]">Telemóvel associado ao Multicaixa Express
            <input className="field" name="phone" type="tel" inputMode="numeric" autoComplete="tel" defaultValue={defaultPhone} placeholder="9XX XXX XXX"
              aria-invalid={!!st.errors?.phone} aria-describedby={st.errors?.phone ? 'e-mcx' : undefined} />
          </label>
          {st.errors?.phone && <p id="e-mcx" className="text-sm font-medium text-[#FFB3BC]">{st.errors.phone}</p>}
          <div className="flex flex-wrap gap-2.5">
            <button className="btn-light" disabled={pending}>{pending ? 'A enviar…' : 'Enviar pedido de pagamento'}</button>
            <button type="button" className="btn-ghost-light" onClick={() => setMethod(null)}>Cancelar</button>
          </div>
        </>
      )}
    </form>
  );
}
