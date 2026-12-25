import 'server-only';
import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import { paymentMode as mode } from './env';

/**
 * Adaptador AppyPay (Charges API v2 + Webhooks).
 *
 * ⚠️ Os caminhos, nomes de campos e cabeçalhos abaixo estão isolados neste ficheiro para serem
 * confirmados contra a especificação OpenAPI v2 do AppyPay antes de produção:
 *   - TOKEN: OAuth2 client_credentials em APPYPAY_TOKEN_URL
 *   - POST  {BASE}/v2.0/charges           → cria cobrança (MCX Express ou referência)
 *   - GET   {BASE}/v2.0/charges/{id}      → consulta estado
 *   - Webhook com assinatura HMAC-SHA256 do corpo no cabeçalho `x-appypay-signature`
 * Com APPYPAY_MODE=mock nada sai do servidor (só desenvolvimento; bloqueado em produção por env.ts).
 */

export type ChargeMethod = 'mcx' | 'reference';
export type ChargeStatus = 'pending' | 'success' | 'failed' | 'expired';
export type ChargeResult = {
  providerRef: string;
  status: ChargeStatus;
  reference?: { entity: string; number: string };
  raw: unknown;
};

const base = () => process.env.APPYPAY_BASE_URL?.replace(/\/$/, '') ?? '';

let tokenCache: { value: string; exp: number } | null = null;
async function token(): Promise<string> {
  if (tokenCache && tokenCache.exp > Date.now() + 30_000) return tokenCache.value;
  const url = process.env.APPYPAY_TOKEN_URL;
  if (!url) throw new Error('APPYPAY_TOKEN_URL não definido');
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: process.env.APPYPAY_CLIENT_ID ?? '',
      client_secret: process.env.APPYPAY_CLIENT_SECRET ?? '',
      ...(process.env.APPYPAY_SCOPE ? { scope: process.env.APPYPAY_SCOPE } : {}),
      ...(process.env.APPYPAY_RESOURCE ? { resource: process.env.APPYPAY_RESOURCE } : {}),
    }),
  });
  if (!res.ok) throw new Error(`AppyPay: falha na autenticação (${res.status})`);
  const json = (await res.json()) as { access_token: string; expires_in?: number };
  tokenCache = { value: json.access_token, exp: Date.now() + (json.expires_in ?? 3000) * 1000 };
  return json.access_token;
}

function mapStatus(v: unknown): ChargeStatus {
  const s = String(v ?? '').toLowerCase();
  if (['success', 'successful', 'paid', 'completed'].includes(s)) return 'success';
  if (['failed', 'rejected', 'cancelled', 'canceled', 'error'].includes(s)) return 'failed';
  if (['expired', 'timeout'].includes(s)) return 'expired';
  return 'pending';
}

export async function createCharge(input: {
  merchantRef: string;
  amountKz: number;
  description: string;
  method: ChargeMethod;
  phone?: string;
}): Promise<ChargeResult> {
  if (mode() === 'mock') {
    const providerRef = `mock_${input.merchantRef}`;
    return input.method === 'reference'
      ? { providerRef, status: 'pending', reference: { entity: '00000', number: String(randomInt(100_000_000, 999_999_999)) }, raw: { mock: true } }
      : { providerRef, status: 'pending', raw: { mock: true } };
  }
  const body = {
    amount: input.amountKz,
    currency: 'AOA',
    description: input.description,
    merchantTransactionId: input.merchantRef,
    paymentMethod: input.method === 'mcx' ? process.env.APPYPAY_MCX_METHOD : process.env.APPYPAY_REF_METHOD,
    ...(input.phone ? { paymentInfo: { phoneNumber: `244${input.phone}` } } : {}),
  };
  const res = await fetch(`${base()}/v2.0/charges`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${await token()}` },
    body: JSON.stringify(body),
  });
  const json = (await res.json().catch(() => ({}))) as Record<string, any>;
  if (!res.ok) throw new Error(`AppyPay: cobrança recusada (${res.status})`);
  const ref = json.reference ?? json.responseStatus?.reference;
  return {
    providerRef: String(json.id ?? json.chargeId ?? ''),
    status: mapStatus(json.responseStatus?.status ?? json.status),
    reference: ref ? { entity: String(ref.entity ?? ''), number: String(ref.referenceNumber ?? ref.number ?? '') } : undefined,
    raw: json,
  };
}

/** Consulta uma cobrança. Em mock, a segunda consulta de uma cobrança MCX devolve "success". */
const mockSeen = new Set<string>();
export async function getCharge(providerRef: string): Promise<{ status: ChargeStatus; raw: unknown }> {
  if (mode() === 'mock') {
    if (mockSeen.has(providerRef)) return { status: 'success', raw: { mock: true } };
    mockSeen.add(providerRef);
    return { status: 'pending', raw: { mock: true } };
  }
  const res = await fetch(`${base()}/v2.0/charges/${encodeURIComponent(providerRef)}`, {
    headers: { Authorization: `Bearer ${await token()}` },
  });
  const json = (await res.json().catch(() => ({}))) as Record<string, any>;
  if (!res.ok) throw new Error(`AppyPay: consulta falhou (${res.status})`);
  return { status: mapStatus(json.responseStatus?.status ?? json.status), raw: json };
}

/** Valida e interpreta o webhook. Devolve null se a assinatura não for válida. */
export function parseWebhook(rawBody: string, signature: string | null): { amountKz: number | null; providerRef: string; merchantRef: string; status: ChargeStatus; raw: unknown } | null {
  const secret = process.env.APPYPAY_WEBHOOK_SECRET;
  if (!secret || !signature) return null;
  const expected = createHmac('sha256', secret).update(rawBody).digest('hex');
  const a = Buffer.from(expected);
  const b = Buffer.from(signature.replace(/^sha256=/, ''));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  let json: Record<string, any>;
  try { json = JSON.parse(rawBody); } catch { return null; }
  const amount = Number(json.amount ?? json.responseStatus?.amount);
  return {
    amountKz: Number.isFinite(amount) ? amount : null,
    providerRef: String(json.id ?? json.chargeId ?? ''),
    merchantRef: String(json.merchantTransactionId ?? ''),
    status: mapStatus(json.responseStatus?.status ?? json.status),
    raw: json,
  };
}
