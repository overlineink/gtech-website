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
/** Identifica o cliente de demonstração criado por versões antigas do seed, para o apagar. */
export const demoCustomer = {
  name: '[Nome do Cliente]',
  phone: '923000000',
};
