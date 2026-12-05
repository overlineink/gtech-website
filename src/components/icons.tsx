const PATHS = {
  check: 'M5 12l5 5L20 7',
  alert: 'M12 7v6M12 17h.01',
  x: 'M6 6l12 12M18 6L6 18',
  wrench: 'M14 7l3 3-7 7H7v-3z',
  clock: 'M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18',
  dash: 'M6 12h12',
  menu: 'M4 7h16M4 12h16M4 17h16',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1.5-4 4.5-6 8-6s6.5 2 8 6',
  chat: 'M20 12a8 8 0 0 1-11.8 7L4 20l1.1-4A8 8 0 1 1 20 12z',
  locate: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 2v3M12 19v3M2 12h3M19 12h3',
  arrow: 'M5 12h14M13 6l6 6-6 6',
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 18, className, strokeWidth = 2.4 }: { name: IconName; size?: number; className?: string; strokeWidth?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d={PATHS[name]} />
    </svg>
  );
}

export function WarnTriangle({ className = 'text-warn-bar' }: { className?: string }) {
  return <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" className={className}><path d="M6 1l5 9H1z" fill="currentColor" /></svg>;
}
