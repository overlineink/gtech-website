'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

type Step = 'light' | 'router' | 'cable' | 'power' | 'reboot' | 'zone';

function Q({ n, text, yes, no, yesLabel, noLabel, go }: { n: number; text: string; yes: Step; no: Step; yesLabel: string; noLabel: string; go: (s: Step) => void }) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-lg">{n}. {text}</p>
      <div className="flex flex-wrap gap-2.5">
        <button type="button" className="btn-light" onClick={() => go(yes)}>{yesLabel}</button>
        <button type="button" className="btn-ghost-light" onClick={() => go(no)}>{noLabel}</button>
      </div>
    </div>
  );
}

function Restart({ go }: { go: (s: Step) => void }) {
  return <button type="button" className="btn text-[#C8CEDC] underline hover:text-white" onClick={() => go('light')}>Recomeçar</button>;
}

/** Diagnóstico em 3 perguntas: luz → luzes do router → falha na zona. */
export function Diagnostic({ zoneNotice, upsellPrice, eyebrow = 'Diagnóstico rápido', title = 'Está sem internet? Vamos ver em 3 perguntas.' }: { zoneNotice: string | null; upsellPrice: string; eyebrow?: string; title?: string }) {
  const [step, setStep] = useState<Step>('light');
  const ref = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    ref.current?.focus();
  }, [step]);

  const go = setStep;
  return (
    <div className="flex min-w-0 flex-col gap-4 rounded-3xl bg-ink p-8 text-white md:col-span-2">
      <span className="eyebrow text-[#9FB8FF]">{eyebrow.toUpperCase()}</span>
      <h2 className="text-[30px] font-semibold text-white sm:text-[34px]">{title}</h2>
      <div ref={ref} tabIndex={-1} aria-live="polite" className="outline-none">
        {step === 'light' && <Q n={1} text="Há luz (energia) em casa neste momento?" yes="router" no="power" yesLabel="Sim, há luz" noLabel="Não, falta luz" go={go} />}
        {step === 'router' && <Q n={2} text="As luzes do router estão acesas (verdes ou brancas)?" yes="cable" no="reboot" yesLabel="Sim, acesas" noLabel="Apagadas ou vermelhas" go={go} />}
        {step === 'cable' && <Q n={3} text="Outros aparelhos (telemóvel, TV) também estão sem internet?" yes="zone" no="reboot" yesLabel="Sim, todos" noLabel="Só um aparelho" go={go} />}
        {step === 'power' && (
          <div className="flex flex-col gap-3">
            <p className="text-lg">Sem energia, a antena e o router desligam e a ligação cai. Quando a luz voltar, a internet volta sozinha em 2–3 minutos.</p>
            <p className="text-[#C8CEDC]">Para não ficar sem internet nos cortes, temos uma mini-UPS para router ({upsellPrice}).</p>
            <div className="flex flex-wrap gap-2.5"><Link href="/instalacao#extras" className="btn-light">Saber mais sobre a mini-UPS</Link><Restart go={go} /></div>
          </div>
        )}
        {step === 'reboot' && (
          <div className="flex flex-col gap-3">
            <p className="text-lg">Desligue o router da corrente 30 segundos e volte a ligar. Confirme que o cabo da antena (PoE) está bem encaixado. Se só um aparelho falha, desligue e ligue o Wi-Fi desse aparelho.</p>
            <div className="flex flex-wrap gap-2.5"><Link href="/suporte?categoria=Sem%20internet" className="btn-light">Continua sem internet: abrir ticket</Link><Restart go={go} /></div>
          </div>
        )}
        {step === 'zone' && (
          <div className="flex flex-col gap-3">
            <p className="text-lg">O seu equipamento parece bem. Pode haver uma falha na sua zona.{zoneNotice ? ` Neste momento: ${zoneNotice}.` : ' Neste momento não há falhas conhecidas.'}</p>
            <div className="flex flex-wrap gap-2.5"><Link href="/estado" className="btn-light">Ver estado da rede</Link><Link href="/suporte?categoria=Sem%20internet" className="btn-ghost-light">Abrir ticket</Link><Restart go={go} /></div>
          </div>
        )}
      </div>
    </div>
  );
}
