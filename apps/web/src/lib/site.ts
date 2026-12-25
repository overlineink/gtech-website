/**
 * URL pública do site e regras de indexação.
 * SITE_URL (ex.: https://www.gtech.ao) tem prioridade; na Vercel usa o domínio de produção do projeto.
 */
export function siteUrl(): string {
  const raw = process.env.SITE_URL
    ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000');
  return raw.replace(/\/+$/, '');
}

/**
 * Só deixa os motores de busca indexar o domínio definitivo.
 * Enquanto o site estiver em *.vercel.app (ou numa pré-visualização), fica fora do Google
 * para não criar conteúdo duplicado quando o gtech.ao entrar no ar. SEO_INDEX=true|false força o valor.
 */
export function isIndexable(): boolean {
  if (process.env.SEO_INDEX === 'true') return true;
  if (process.env.SEO_INDEX === 'false') return false;
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== 'production') return false;
  const host = new URL(siteUrl()).hostname;
  return !(host.endsWith('.vercel.app') || host === 'localhost');
}

export const absolute = (path = '/') => `${siteUrl()}${path.startsWith('/') ? path : `/${path}`}`;
