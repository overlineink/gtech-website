/** Faixa de topo das páginas interiores: azul-noite, padrão de ondas e corte diagonal. */
export function PageHero({ kicker, title, lede, children }: { kicker?: string; title: React.ReactNode; lede?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <section className="slant-b relative overflow-hidden bg-night text-white">
      <div aria-hidden="true" className="bg-waves absolute inset-0 opacity-30" />
      <div className="wrap relative flex flex-col gap-4 pb-[calc(4vw+40px)] pt-12 sm:pt-14">
        {kicker && <p className="kicker text-cyan">{kicker}</p>}
        <h1 className="max-w-[820px] text-[40px] font-extrabold leading-[1.03] text-white sm:text-[56px]">{title}</h1>
        {lede && <div className="max-w-[640px] text-lg text-[#D6DDF5]">{lede}</div>}
        {children}
      </div>
    </section>
  );
}
