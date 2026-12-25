import { z } from 'zod';
import { isAngolanMobile, normalizePhone } from './format';

export const phoneSchema = z.string().trim()
  .refine(isAngolanMobile, 'Número angolano com 9 dígitos, começado por 9.')
  .transform(normalizePhone);

export const optionalEmail = z.string().trim().max(160)
  .refine((v) => v === '' || z.email().safeParse(v).success, 'E-mail inválido.')
  .transform((v) => (v === '' ? null : v));

export type FieldErrors = Partial<Record<string, string>>;
export type FormState<T = unknown> = { ok: boolean; errors?: FieldErrors; message?: string; data?: T };

export function toFieldErrors(err: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of err.issues) {
    const k = String(issue.path[0] ?? 'form');
    if (!out[k]) out[k] = issue.message;
  }
  return out;
}

export function str(fd: FormData, key: string) {
  const v = fd.get(key);
  return typeof v === 'string' ? v : '';
}
