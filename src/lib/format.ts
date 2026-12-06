/** Angola não tem hora de verão: Luanda é sempre UTC+1. */
export const LUANDA_OFFSET_MS = 60 * 60 * 1000;
export const TZ = 'Africa/Luanda';

export function dayKey(d: Date): string {
  return new Date(d.getTime() + LUANDA_OFFSET_MS).toISOString().slice(0, 10);
}

/** Início do dia (meia-noite de Luanda) em UTC. */
export function startOfLuandaDay(d: Date): Date {
  const k = dayKey(d);
  return new Date(Date.parse(`${k}T00:00:00Z`) - LUANDA_OFFSET_MS);
}

/** Remove marcadores de texto provisório [ ] antes de mostrar ao público. */
export const stripPlaceholders = (v: string) => v.replace(/[[\]]/g, '');

export function formatKz(value: number | null | undefined): string {
  if (value == null) return '[PREÇO] Kz';
  return `${new Intl.NumberFormat('pt-AO', { maximumFractionDigits: 0 }).format(value)} Kz`;
}

export function formatDate(d: Date | string, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long' }) {
  return new Intl.DateTimeFormat('pt-PT', { timeZone: TZ, ...opts }).format(typeof d === 'string' ? new Date(d) : d);
}

export function formatTime(d: Date) {
  return new Intl.DateTimeFormat('pt-PT', { timeZone: TZ, hour: '2-digit', minute: '2-digit' }).format(d);
}

export function formatDateTime(d: Date) {
  return new Intl.DateTimeFormat('pt-PT', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(d);
}

export function relativeMinutes(d: Date, now = new Date()) {
  const m = Math.max(0, Math.round((now.getTime() - d.getTime()) / 60000));
  if (m < 1) return 'agora mesmo';
  if (m < 60) return `há ${m} min`;
  const h = Math.round(m / 60);
  return h < 24 ? `há ${h} h` : `há ${Math.round(h / 24)} dias`;
}

/** Saudação conforme a hora de Luanda. */
export function greeting(now = new Date()) {
  const h = new Date(now.getTime() + LUANDA_OFFSET_MS).getUTCHours();
  if (h < 12) return 'Bom dia';
  if (h < 19) return 'Boa tarde';
  return 'Boa noite';
}

/** Normaliza para 9 dígitos angolanos (remove +244, espaços, traços). */
export function normalizePhone(input: string): string {
  let d = input.replace(/\D/g, '');
  if (d.startsWith('244') && d.length === 12) d = d.slice(3);
  return d;
}

export function isAngolanMobile(input: string): boolean {
  return /^9\d{8}$/.test(normalizePhone(input));
}

export function maskPhone(phone: string) {
  const d = normalizePhone(phone);
  return d.length === 9 ? `${d.slice(0, 3)} *** ${d.slice(6)}` : '9XX *** XXX';
}

export function formatPhone(phone: string) {
  const d = normalizePhone(phone);
  return d.length === 9 ? `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}` : phone;
}

export function speedLabel(mbps: number | null | undefined) {
  return mbps == null ? '[X]' : String(mbps);
}
