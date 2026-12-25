/**
 * Conteúdo editorial do site — G Tecnologia.
 * Tudo o que está entre [ ] é placeholder a confirmar com o cliente.
 * Os dados operacionais (zonas, planos, serviços, incidentes) estão em seed-data.ts
 * e são geridos depois no painel /admin.
 */

export const company = {
  name: 'G Tecnologia',
  legalName: 'Gtech', // [confirmar denominação social completa]
  tagline: 'Abrace o futuro',
  nif: '', // preencher no CMS quando a G Tecnologia enviar
  inacomLicense: '', // preencher no CMS quando a G Tecnologia enviar
  address: 'Cacuaco, Luanda, Angola',
  phone24h: { label: '924 423 712', href: 'tel:+244924423712' },
  whatsapp: { label: '924 423 712', href: 'https://wa.me/244924423712' }, // [confirmar se o WhatsApp usa o mesmo número]
  email: { label: 'geral@gtech.ao', href: 'mailto:geral@gtech.ao' },
  hours: 'Apoio 24 horas',
  facebook: 'https://www.facebook.com/giboiatecnologia/',
  supportSla: '2 h', // tempo máximo de primeira resposta a um ticket
} as const;

/** Instalação: 75 000 Kz + a 1.ª mensalidade paga no dia da instalação (indicado pela Gtech). */
export const installation = {
  feeKz: 75_000 as number | null,
  firstMonthUpfront: true,
  commitmentMonths: null as number | null, // [confirmar se existe fidelização]
  equipment: 'Antena Ubiquiti',
};

// Campanha desligada até a Gtech confirmar uma oferta real.
export const campaign = {
  enabled: false,
  eyebrow: '[CAMPANHA DO MÊS]',
  title: 'Instalação grátis em Talatona e Kilamba',
  body: 'Com fidelização de 12 meses, em planos residenciais pedidos até [31 de dezembro]. Sem fidelização, a instalação custa [PREÇO] Kz.',
  cta: { label: 'Aproveitar oferta', href: '/instalacao' },
};

export const upsells = {
  miniUps: {
    name: 'Mini-UPS para router',
    priceKz: null as number | null, // [PREÇO]
    description: 'Mantém o router ligado durante cortes de luz.',
  },
  meshPoint: {
    name: 'Ponto Wi-Fi Mesh extra',
    monthlyKz: null as number | null, // [PREÇO]
  },
};

export const quickLinks = [
  { label: 'Estou sem internet', href: '/#diagnostico' },
  { label: 'Pagar fatura', href: '/cliente' },
  { label: 'Pedir instalação', href: '/instalacao' },
  { label: 'Abrir ou acompanhar ticket', href: '/suporte' },
  { label: 'Ver zonas de cobertura', href: '/cobertura' },
  { label: 'Escolher plano', href: '/#planos' },
];

export const ticketCategories = [
  'Sem internet',
  'Internet lenta',
  'Router / Wi-Fi',
  'Faturação e pagamentos',
  'Mudança de morada',
  'Proposta empresarial',
  'Outro assunto',
] as const;

export const contactPreferences = ['WhatsApp', 'Chamada', 'SMS', 'E-mail'] as const;

export const faq = [
  {
    q: 'Quanto tempo demora a instalação?',
    a: 'Em Cacuaco, 24 a 48 horas depois de confirmado o pedido. Noutras zonas fazemos primeiro um estudo de viabilidade (linha de vista da antena). A instalação custa 75 000 Kz mais a primeira mensalidade.',
  },
  {
    q: 'Fiquei sem internet quando faltou a luz. É avaria?',
    a: 'Normalmente não: sem energia a antena e o router desligam e voltam sozinhos quando a luz regressa. Uma mini-UPS mantém a internet durante os cortes.',
  },
  {
    q: 'Como sei se há uma falha na minha zona?',
    a: 'Na página Estado da rede vê cada serviço por zona, os incidentes em curso e as manutenções programadas. Pode receber alertas por SMS.',
  },
  {
    q: 'Que formas de pagamento aceitam?',
    a: 'Multicaixa Express e referência Multicaixa, na Área de Cliente.',
  },
];
