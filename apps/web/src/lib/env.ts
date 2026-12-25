import 'server-only';

/**
 * Validação das variáveis de ambiente. Em produção, configurações inseguras impedem o arranque
 * (ex.: pagamentos em modo de simulação, SMS só na consola, segredos curtos).
 */
const isProd = process.env.NODE_ENV === 'production' && process.env.NEXT_PHASE !== 'phase-production-build';

export function checkEnv() {
  const problems: string[] = [];
  if (!process.env.DATABASE_URL) problems.push('DATABASE_URL em falta');
  if ((process.env.SESSION_SECRET ?? '').length < 32) problems.push('SESSION_SECRET em falta ou com menos de 32 caracteres');
  if (isProd) {
    if (paymentMode() === 'mock' && process.env.ALLOW_PAYMENT_MOCK !== 'true') problems.push('APPYPAY_MODE=mock não é permitido em produção (defina APPYPAY_MODE=live)');
    if (paymentMode() === 'live') {
      for (const k of ['APPYPAY_BASE_URL', 'APPYPAY_TOKEN_URL', 'APPYPAY_CLIENT_ID', 'APPYPAY_CLIENT_SECRET', 'APPYPAY_WEBHOOK_SECRET']) if (!process.env[k]) problems.push(`${k} em falta`);
    }
    if ((process.env.SMS_PROVIDER ?? 'console') === 'console' && process.env.ALLOW_SMS_CONSOLE !== 'true') problems.push('SMS_PROVIDER=console não é permitido em produção (os códigos ficariam só nos registos)');
    if (process.env.SMS_PROVIDER === 'http' && !process.env.SMS_HTTP_URL) problems.push('SMS_HTTP_URL em falta');
  }
  if (problems.length) throw new Error(`Configuração inválida:\n- ${problems.join('\n- ')}`);
}

/** Por omissão "live": o modo de simulação tem de ser pedido explicitamente. */
export function paymentMode(): 'mock' | 'live' {
  return process.env.APPYPAY_MODE === 'mock' ? 'mock' : 'live';
}
