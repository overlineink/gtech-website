import { Icon, type IconName } from './icons';
import type { ServiceState } from '@/lib/status';

export const STATE_STYLE: Record<ServiceState, { label: string; chip: string; bar: string; icon: IconName; h: string }> = {
  ok: { label: 'Normal', chip: 'bg-ok-bg text-ok-fg', bar: 'bg-ok-bar', icon: 'check', h: 'h-2.5' },
  degraded: { label: 'Lentidão', chip: 'bg-warn-bg text-warn-fg', bar: 'bg-warn-bar', icon: 'alert', h: 'h-5' },
  outage: { label: 'Interrupção', chip: 'bg-down-bg text-down-fg', bar: 'bg-down-bar', icon: 'x', h: 'h-8' },
  maintenance: { label: 'Manutenção', chip: 'bg-mnt-bg text-mnt-fg', bar: 'bg-mnt-bar', icon: 'wrench', h: 'h-4' },
};

export function StateChip({ state, className = '' }: { state: ServiceState; className?: string }) {
  const st = STATE_STYLE[state];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[13px] font-semibold ${st.chip} ${className}`}>
      <Icon name={st.icon} size={14} strokeWidth={3} />{st.label}
    </span>
  );
}
