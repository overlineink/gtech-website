/** Arcos do "G" em grande, a sair da margem: o elemento gráfico de marca (equivalente às formas do NOS). */
export function BrandArcs({ className = '', id = 'ba' }: { className?: string; id?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 480 300" className={`pointer-events-none ${className}`}>
      <defs>
        <linearGradient id={id} x1="0" x2="1"><stop offset="0" stopColor="#579CEA" /><stop offset="1" stopColor="#6B45C2" /></linearGradient>
      </defs>
      <g fill="none" stroke={`url(#${id})`} strokeLinecap="round">
        <path d="M30 290a210 210 0 0 1 420 0" strokeWidth="44" />
        <path d="M110 290a130 130 0 0 1 260 0" strokeWidth="40" />
        <path d="M185 290a55 55 0 0 1 110 0" strokeWidth="36" />
      </g>
    </svg>
  );
}
