/**
 * Dados iniciais da base de dados — G Tecnologia.
 * Valores entre [ ] ou null são placeholders a confirmar com o cliente.
 * Depois do primeiro `npm run db:seed`, estes dados passam a ser geridos no painel /admin.
 */

export type ZoneSeed = {
  slug: string;
  name: string;
  status: 'available' | 'expanding' | 'soon';
  technology: string;
  maxSpeed: string | null;
  installEta: string;
  forecast: string | null;
  freeInstall: boolean;
  mapCol: string;
  mapRow: string;
};

// Cobertura confirmada pela Gtech: Cacuaco (antena Ubiquiti). Restantes zonas "sob consulta":
// a Gtech diz que consegue chegar, depois de verificar a linha de vista da antena. [confirmar lista de zonas]
const ONREQ = { status: 'expanding' as const, technology: 'Antena Ubiquiti', maxSpeed: 'Até 28 Mbps', installEta: 'Após estudo de viabilidade', forecast: 'Sob consulta: verificamos a linha de vista da antena', freeInstall: false };
export const zones: ZoneSeed[] = [
  { slug: 'cacuaco', name: 'Cacuaco', status: 'available', technology: 'Antena Ubiquiti', maxSpeed: 'Até 28 Mbps', installEta: '[24–48 h]', forecast: null, freeInstall: false, mapCol: '2', mapRow: '1' },
  { slug: 'luanda-centro', name: 'Luanda (Centro)', ...ONREQ, mapCol: '1', mapRow: '2' },
  { slug: 'cazenga', name: 'Cazenga', ...ONREQ, mapCol: '2', mapRow: '2' },
  { slug: 'viana', name: 'Viana', ...ONREQ, mapCol: '3 / span 2', mapRow: '2' },
  { slug: 'talatona', name: 'Talatona', ...ONREQ, mapCol: '1', mapRow: '3' },
  { slug: 'kilamba', name: 'Kilamba', ...ONREQ, mapCol: '2', mapRow: '3' },
  { slug: 'icolo-e-bengo', name: 'Icolo e Bengo', ...ONREQ, mapCol: '3 / span 2', mapRow: '3' },
  { slug: 'belas', name: 'Belas', ...ONREQ, mapCol: '1 / span 2', mapRow: '4' },
];

export type PlanSeed = {
  slug: string;
  name: string;
  segment: 'residential' | 'business';
  downloadMbps: number | null;
  uploadMbps: number | null;
  priceKz: number | null;
  pricePrefix: string | null;
  features: string[];
  audience: string;
  ctaLabel: string;
};

// Preços indicados pela Gtech. Nomes "Plus" e "Pro" são sugestão [confirmar]. O 3.º plano foi lido como 28 Mb a 35 000 Kz [confirmar].
export const plans: PlanSeed[] = [
  { slug: 'basic', name: 'Basic', segment: 'residential', downloadMbps: 6, uploadMbps: null, priceKz: 15_000, pricePrefix: null, audience: '1–2 pessoas', ctaLabel: 'Pedir Basic',
    features: ['6 Mbps', 'Redes sociais, WhatsApp e e-mail', 'Ideal para 1–2 pessoas'] },
  { slug: 'plus', name: 'Plus', segment: 'residential', downloadMbps: 14, uploadMbps: null, priceKz: 25_000, pricePrefix: null, audience: 'Streaming e teletrabalho', ctaLabel: 'Pedir Plus',
    features: ['14 Mbps', 'Streaming e videochamadas', 'Ideal para 3–5 pessoas'] },
  { slug: 'pro', name: 'Pro', segment: 'residential', downloadMbps: 28, uploadMbps: null, priceKz: 35_000, pricePrefix: null, audience: '6+ pessoas e jogos', ctaLabel: 'Pedir Pro',
    features: ['28 Mbps', 'Vários aparelhos ao mesmo tempo', 'Para 6+ pessoas e jogos online'] },
  { slug: 'g-negocio', name: 'Negócio', segment: 'business', downloadMbps: null, uploadMbps: null, priceKz: null, pricePrefix: null, audience: 'Lojas e escritórios', ctaLabel: 'Pedir proposta',
    features: ['Velocidade à medida', 'Apoio prioritário 24h', 'Proposta após estudo do local'] },
];

export type ServiceSeed = { slug: string; name: string; description: string; arcLabel: string; allZones: boolean; zones: string[] };

/** A ordem define os arcos do logótipo: 1.º = arco exterior, 2.º = arco do meio, 3.º = arco interior, 4.º = ponto. */
export const services: ServiceSeed[] = [
  { slug: 'residencial', name: 'Internet residencial', description: 'Ligação por antena', arcLabel: 'Arco 1', allZones: true, zones: [] },
  { slug: 'empresas', name: 'Internet para empresas', description: 'Ligações dedicadas', arcLabel: 'Arco 2', allZones: true, zones: [] },
  { slug: 'portal', name: 'Área de Cliente e pagamentos', description: 'Site e Multicaixa Express', arcLabel: 'Arco 3', allZones: true, zones: [] },
  { slug: 'apoio', name: 'Apoio ao cliente', description: 'Telefone e WhatsApp 24h', arcLabel: 'Ponto', allZones: true, zones: [] },
];

const DAY = 86_400_000;
/** Datas relativas a "agora" para que a demonstração esteja sempre atual. */
export function demoIncidents(now = new Date()) {
  const ago = (d: number, h = 0) => new Date(now.getTime() - d * DAY - h * 3_600_000);
  return [
    {
      title: '[DEMO] Lentidão — Cacuaco', service: 'residencial', zone: 'cacuaco', severity: 'degraded' as const, status: 'monitoring' as const,
      eta: '[hoje, 16:00]', startedAt: ago(0, 1.5), resolvedAt: null,
      updates: [
        { status: 'investigating' as const, message: 'Recebemos relatos de lentidão em Cacuaco e estamos a analisar.', at: ago(0, 1.5) },
        { status: 'identified' as const, message: 'Falha de energia num ponto de distribuição. Equipa técnica no local.', at: ago(0, 1) },
        { status: 'monitoring' as const, message: 'Tráfego desviado por uma rota alternativa. A velocidade está a recuperar.', at: ago(0, 0.25) },
      ],
    },
    {
      title: '[DEMO] Interrupção parcial — Cacuaco', service: 'residencial', zone: 'cacuaco', severity: 'outage' as const, status: 'resolved' as const,
      eta: null, startedAt: ago(7, 5), resolvedAt: ago(7, 2),
      updates: [{ status: 'resolved' as const, message: 'Antena substituída. Serviço reposto.', at: ago(7, 2) }],
    },
    {
      title: '[DEMO] Lentidão nos pagamentos online', service: 'portal', zone: null, severity: 'degraded' as const, status: 'resolved' as const,
      eta: null, startedAt: ago(21, 3), resolvedAt: ago(21, 1),
      updates: [{ status: 'resolved' as const, message: 'Atraso no fornecedor de pagamentos resolvido.', at: ago(21, 1) }],
    },
    {
      title: '[DEMO] Antena desalinhada após tempestade — Cacuaco', service: 'residencial', zone: 'cacuaco', severity: 'outage' as const, status: 'resolved' as const,
      eta: null, startedAt: ago(48, 6), resolvedAt: ago(48, 2),
      updates: [{ status: 'resolved' as const, message: 'Antena realinhada. Serviço reposto.', at: ago(48, 2) }],
    },
  ];
}

export function demoMaintenances(now = new Date()) {
  // Próxima quinta-feira 02:00–04:00 (hora de Luanda, UTC+1)
  const d = new Date(now);
  const add = (4 - d.getUTCDay() + 7) % 7 || 7;
  const start = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + add, 1, 0));
  return [
    { title: '[DEMO] Atualização de equipamento — Cacuaco', description: 'Cortes de até 15 minutos durante a janela.', service: 'residencial', zone: 'cacuaco', startsAt: start, endsAt: new Date(start.getTime() + 2 * 3_600_000) },
  ];
}

/** Cliente de demonstração (só criado com SEED_DEMO=true). Entrar com 923 000 000; o código aparece no terminal. */
export const demoCustomer = {
  name: '[Nome do Cliente]',
  phone: '923000000',
  email: 'cliente@exemplo.ao',
  zone: 'cacuaco',
  address: '[Rua, Cacuaco]',
  plan: 'plus',
  // Valores de demonstração — substituir pelos reais
  invoices: [
    { period: '2026-12', amountKz: 25000, dueDate: '2026-12-15', status: 'open' as const },
    { period: '2026-11', amountKz: 25000, dueDate: '2026-11-15', status: 'paid' as const },
    { period: '2026-10', amountKz: 25000, dueDate: '2026-10-15', status: 'paid' as const },
  ],
};
