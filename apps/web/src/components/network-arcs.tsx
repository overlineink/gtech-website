import type { ServiceState } from '@/lib/status';

const STROKE_BASE: Record<ServiceState, string> = { ok: 'url(#gk)', maintenance: '#5A6475', degraded: '#C27A00', outage: '#D42F45' };
const DASH: Partial<Record<ServiceState, string>> = { degraded: '14 10', outage: '6 8', maintenance: '2 10' };

/**
 * O logótipo como indicador de rede: os 3 arcos e o ponto representam os 4 primeiros serviços.
 * Normal = gradiente da marca; problemas = cor de estado + tracejado (não depende só da cor).
 */
export function NetworkArcs({ states, className = '', gradientId = 'gk' }: { states: ServiceState[]; className?: string; gradientId?: string }) {
  const STROKE = { ...STROKE_BASE, ok: `url(#${gradientId})` };
  const [a1 = 'ok', a2 = 'ok', a3 = 'ok', dot = 'ok'] = states;
  return (
    <svg aria-hidden="true" viewBox="0 0 240 168" className={className}>
      <defs>
        <linearGradient id={gradientId} x1="0" x2="1"><stop offset="0" stopColor="#579CEA" /><stop offset="1" stopColor="#6B45C2" /></linearGradient>
      </defs>
      <path d="M42.2 72.2A110 110 0 0 1 197.8 72.2" fill="none" stroke={STROKE[a1]} strokeDasharray={DASH[a1]} strokeWidth="20" strokeLinecap="round" />
      <path d="M67 97A75 75 0 0 1 173 97" fill="none" stroke={STROKE[a2]} strokeDasharray={DASH[a2]} strokeWidth="18" strokeLinecap="round" />
      <path d="M91.7 121.7A40 40 0 0 1 148.3 121.7" fill="none" stroke={STROKE[a3]} strokeDasharray={DASH[a3]} strokeWidth="16" strokeLinecap="round" />
      <circle cx="120" cy="150" r="11" fill={dot === 'ok' ? '#19C3E6' : STROKE[dot]} />
    </svg>
  );
}
