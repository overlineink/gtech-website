import Link from 'next/link';
import { HeroScene } from '../art/hero-scene';

export function Hero({ fromKz, zoneName }: { fromKz: string; zoneName: string }) {
  return (
    <section className="slant-b relative overflow-hidden bg-night text-white">
      <div aria-hidden="true" className="bg-waves absolute inset-0 opacity-35" />
      <div className="wrap relative grid items-center gap-8 pb-[calc(4vw+48px)] pt-12 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:pb-0 md:pt-16">
        <div className="flex flex-col gap-5 md:pb-[calc(4vw+64px)]">
          <p className="kicker text-cyan">Internet por antena · Luanda</p>
          <h1 className="text-[38px] font-extrabold leading-[1.02] text-white sm:text-[64px] lg:text-[72px]">
            A internet que já chega a <span className="text-cyan">{zoneName}</span>.
          </h1>
          <p className="max-w-[520px] text-lg text-[#D6DDF5] sm:text-xl">
            Ligamos a sua casa por antena Ubiquiti, com técnicos da zona e apoio 24 horas. Sem fila, sem papelada a mais.
          </p>
          <p className="flex items-baseline gap-2 font-display">
            <span className="text-[15px] text-[#D6DDF5]">desde</span>
            <span className="tnum text-[40px] font-extrabold leading-none">{fromKz}</span>
            <span className="text-[15px] text-[#D6DDF5]">Kz/mês</span>
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/#planos" className="btn-light">Ver planos</Link>
            <Link href="/#cobertura" className="btn-ghost-light">Tenho rede na minha rua?</Link>
          </div>
        </div>
        <HeroScene className="h-auto w-full max-w-[640px] self-end max-md:-mb-2 max-md:max-h-[220px] justify-self-end [mask-image:linear-gradient(90deg,transparent,#000_14%,#000_88%,transparent)]" />
      </div>
    </section>
  );
}
