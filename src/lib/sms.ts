import 'server-only';

/**
 * Envio de SMS. Em desenvolvimento ("console") a mensagem é escrita no terminal.
 * Em produção ("http") faz POST JSON { to, from, text } para SMS_HTTP_URL com Bearer SMS_HTTP_TOKEN —
 * adaptar o formato ao fornecedor escolhido pela G Tecnologia.
 */
export async function sendSms(to: string, text: string): Promise<void> {
  const provider = process.env.SMS_PROVIDER ?? 'console';
  const msisdn = `+244${to}`;
  if (provider === 'console') {
    console.info(`[SMS → ${msisdn}] ${text}`);
    return;
  }
  const url = process.env.SMS_HTTP_URL;
  if (!url) throw new Error('SMS_HTTP_URL não definido');
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.SMS_HTTP_TOKEN ?? ''}` },
    body: JSON.stringify({ to: msisdn, from: process.env.SMS_SENDER ?? 'GTECH', text }),
  });
  if (!res.ok) throw new Error(`Falha no envio de SMS (${res.status})`);
}
