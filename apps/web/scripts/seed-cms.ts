/**
 * Conteúdo inicial do CMS (só cria o que ainda não existe — nunca apaga nem sobrepõe edições).
 * Textos das páginas aprovadas no Figma. Tudo entre [ ] fica por confirmar com a G Tecnologia.
 */
import 'dotenv/config';
import { createHash } from 'node:crypto';
import { getPayload } from 'payload';
import config from '../src/payload.config';
import * as data from '../data/seed-data';
import { company } from '../data/site-content';

const payload = await getPayload({ config });
const log = (m: string) => console.log(`[cms] ${m}`);
const L = (label: string, href: string) => ({ label, href });

/* ---------- Primeiro administrador (a partir das variáveis de ambiente) ---------- */
// Quando ADMIN_PASSWORD muda na Vercel, a nova palavra-passe é aplicada UMA vez a essa conta.
// Mudanças feitas depois no próprio CMS mantêm-se até a variável voltar a mudar.
if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
  const email = process.env.ADMIN_EMAIL.toLowerCase();
  const envHash = createHash('sha256').update(`${email}:${process.env.ADMIN_PASSWORD}`).digest('hex');
  const found = await payload.find({ collection: 'users', where: { email: { equals: email } }, limit: 1, overrideAccess: true, showHiddenFields: true });
  const user = found.docs[0] as { id: number; envPasswordHash?: string | null } | undefined;
  if (!user && (await payload.count({ collection: 'users' })).totalDocs === 0) {
    await payload.create({ collection: 'users', data: { email, password: process.env.ADMIN_PASSWORD, name: 'Administrador', role: 'admin', envPasswordHash: envHash } as never, overrideAccess: true });
    log(`administrador criado: ${email}`);
  } else if (user && user.envPasswordHash !== envHash) {
    await payload.update({ collection: 'users', id: user.id, data: { password: process.env.ADMIN_PASSWORD, envPasswordHash: envHash, loginAttempts: 0, lockUntil: null } as never, overrideAccess: true });
    log(`palavra-passe do administrador atualizada a partir de ADMIN_PASSWORD: ${email}`);
  }
}

/* ---------- Globais (só se ainda estiverem vazios) ---------- */
async function seedGlobal(slug: 'site-settings' | 'header' | 'footer' | 'campaign', isEmpty: (g: Record<string, unknown>) => boolean, value: Record<string, unknown>) {
  const g = (await payload.findGlobal({ slug })) as unknown as Record<string, unknown>;
  if (isEmpty(g)) { await payload.updateGlobal({ slug, data: value }); log(`global ${slug}`); }
}

await seedGlobal('site-settings', (g) => !g.phone, {
  name: company.name, legalName: company.legalName, nif: company.nif, inacomLicense: company.inacomLicense,
  address: '[Morada] · [ponto de referência], Cacuaco', hours: 'Atendimento: Seg–Sáb, [8h–18h] · Apoio técnico 24 h',
  phone: company.phone24h.label, whatsapp: company.whatsapp.label, email: company.email.label, facebook: company.facebook, supportSla: company.supportSla,
  seoTitle: 'G Tecnologia — Internet por antena em Cacuaco, com instalação grátis',
  seoTitleSuffix: ' · G Tecnologia',
  seoDescription: 'Internet fixa por antena em Cacuaco, com apoio 24 horas. Planos desde 15 000 Kz/mês e instalação grátis com fidelização de 6 meses. Verifique a cobertura e pague com Multicaixa Express.',
  keywords: 'internet Cacuaco, internet Luanda, internet por antena, fornecedor de internet Angola, internet residencial, G Tecnologia, Gtech',
  themeColor: '#1F4FD8',
});

await seedGlobal('header', (g) => !(g.nav as unknown[] | undefined)?.length, {
  topLinks: [L('Particulares', '/'), L('Sobre nós', '/sobre-nos')],
  nav: [L('Planos', '/#planos'), L('Cobertura', '/cobertura'), L('Notícias', '/noticias')],
  secondary: L('Área de Cliente', '/cliente'),
  primary: L('Pedir instalação', '/instalacao'),
  quickActions: [
    { ...L('Aderir', '/instalacao'), icon: 'wifi' },
    { ...L('WhatsApp', company.whatsapp.href), icon: 'chat' },
    { ...L('Cliente', '/cliente'), icon: 'user' },
  ],
});

await seedGlobal('footer', (g) => !(g.columns as unknown[] | undefined)?.length, {
  description: 'Internet fixa para casas, a partir de Cacuaco, Luanda.',
  columns: [
    { title: 'Internet', links: [L('Planos', '/#planos'), L('Cobertura', '/cobertura'), L('Pedir instalação', '/instalacao')] },
    { title: 'Apoio', links: [L('Área de Cliente', '/cliente'), L('Notícias', '/noticias'), L('Sobre nós', '/sobre-nos')] },
  ],
  legalLinks: [L('Termos do serviço', '/legal/termos'), L('Privacidade', '/legal/privacidade'), L('Livro de Reclamações', '/legal/reclamacoes')],
  paymentNote: 'Pagamentos: Multicaixa Express',
});

await seedGlobal('campaign', (g) => !g.title, {
  enabled: true, title: '🎁 Temos para si uma prenda de Natal', text: 'Instalação grátis com fidelização de 6 meses · até [data a confirmar]', cta: L('Aderir agora →', '/instalacao'),
});

/* ---------- Zonas e planos ---------- */
for (const [i, z] of data.zones.entries()) {
  const exists = await payload.count({ collection: 'zones', where: { slug: { equals: z.slug } } });
  if (exists.totalDocs) continue;
  await payload.create({ collection: 'zones', data: { name: z.name, slug: z.slug, status: z.status, technology: z.technology, maxSpeed: z.maxSpeed, installEta: z.installEta.replace(/[[\]]/g, ''), forecast: z.forecast, freeInstall: z.slug === 'cacuaco' || z.freeInstall, sortOrder: i } });
  log(`zona ${z.name}`);
}

const PLAN_EXTRA: Record<string, { tagline: string; bonus?: string; highlighted?: boolean; features: string[]; ctaLabel: string }> = {
  basic: { tagline: 'Para o essencial', ctaLabel: 'Aderir ao Basic', features: ['Ideal para 1–2 pessoas', 'Redes sociais, WhatsApp e e-mail', 'Até 6 Mbps'] },
  plus: { tagline: 'O mais escolhido', highlighted: true, bonus: '+7 dias ao subir para o Plus', ctaLabel: 'Aderir ao Plus', features: ['Ideal para 3–5 pessoas', 'Streaming e videochamadas', 'Até 14 Mbps'] },
  pro: { tagline: 'Para casas cheias', bonus: '+15 dias ao subir para o Pro', ctaLabel: 'Aderir ao Pro', features: ['Para 6+ pessoas', 'Jogos online e teletrabalho', 'Vários aparelhos ao mesmo tempo'] },
};
for (const [i, p] of data.plans.entries()) {
  const exists = await payload.count({ collection: 'plans', where: { slug: { equals: p.slug } } });
  if (exists.totalDocs) continue;
  const x = PLAN_EXTRA[p.slug];
  await payload.create({ collection: 'plans', data: {
    name: p.name, slug: p.slug, segment: p.segment, downloadMbps: p.downloadMbps, uploadMbps: p.uploadMbps, priceKz: p.priceKz, pricePrefix: p.pricePrefix,
    audience: p.audience, tagline: x?.tagline, bonus: x?.bonus, highlighted: !!x?.highlighted, ctaLabel: x?.ctaLabel ?? p.ctaLabel,
    features: (x?.features ?? p.features).map((text) => ({ text })),
    active: p.segment === 'residential', // a área Empresas ainda não está lançada
    sortOrder: i,
  } });
  log(`plano ${p.name}`);
}

/* ---------- Categorias ---------- */
for (const [name, slug] of [['Campanhas', 'campanhas'], ['Rede e manutenção', 'rede'], ['Dicas', 'dicas']]) {
  const exists = await payload.count({ collection: 'categories', where: { slug: { equals: slug } } });
  if (!exists.totalDocs) await payload.create({ collection: 'categories', data: { name, slug } });
}

/* ---------- Páginas ---------- */
const cacuaco = (await payload.find({ collection: 'zones', where: { slug: { equals: 'cacuaco' } }, limit: 1 })).docs[0];
const PAGES: { title: string; slug: string; layout: Record<string, unknown>[]; meta?: Record<string, unknown> }[] = [
  {
    title: 'Início', slug: 'inicio',
    meta: { title: 'G Tecnologia — Internet por antena em Cacuaco, com instalação grátis', description: 'Internet estável em casa, em Cacuaco. Adira agora: instalação grátis com fidelização de 6 meses. Planos desde 15 000 Kz/mês.' },
    layout: [
      { blockType: 'heroCampaign', eyebrow: 'Campanha de lançamento · só em Cacuaco', title: 'Instalação grátis. Internet estável em casa.',
        text: 'Adira agora e não paga os 75 000 Kz da instalação — basta ficar connosco 6 meses. Deixe o seu contacto e ligamos-lhe hoje para marcar a visita.',
        showLeadForm: true, buttonLabel: 'Reservar agora',
        bullets: [{ text: 'Instalação grátis (75 000 Kz)' }, { text: 'Fidelização de 6 meses' }, { text: 'Instalada em 24–48 h' }],
        offer: { kicker: 'Oferta de adesão', title: 'Instalação grátis', text: 'Poupa 75 000 Kz · fidelização de 6 meses' } },
      { blockType: 'quickLinks', title: 'Olá. O que procura hoje?', links: [L('Estou sem internet', '/#diagnostico'), L('Pagar fatura', '/cliente'), L('Pedir instalação', '/instalacao'), L('Ver zonas de cobertura', '/cobertura'), L('Escolher plano', '/#planos')] },
      { blockType: 'diagnosticPay', eyebrow: 'Diagnóstico rápido', title: 'Está sem internet? Vamos ver em 3 perguntas.', pay: { title: 'Pague a fatura com Multicaixa Express', text: 'Ou por referência Multicaixa. Sem filas, na Área de Cliente.', label: 'Pagar fatura →', href: '/cliente' } },
      { blockType: 'plans', title: 'Planos de internet', showRecommender: true, note: 'Preços [com IVA — confirmar]. Velocidades máximas; a velocidade real depende da zona e da tecnologia. Pagamento por Multicaixa Express ou referência Multicaixa.' },
      { blockType: 'offerBanner', eyebrow: '🥂 Bónus de fim de ano · apenas para clientes existentes', title: 'Suba o seu plano: mais dados já hoje e +15 dias livres em janeiro.',
        cards: [{ big: 'Mais', small: 'dados', kicker: 'Já a partir de hoje', text: 'Ao subir de plano, passa logo a ter mais velocidade e dados.' }, { big: '+15', small: 'dias livres', kicker: 'Em janeiro', text: 'Recebe 15 dias de internet sem pagar, creditados em janeiro.' }],
        buttons: [L('Subir de plano agora', '/cliente'), L('Ver planos', '/#planos')],
        note: 'Válido para mudanças de plano até [31 de dezembro]. Os 15 dias livres são creditados em janeiro na Área de Cliente. [Condições finais a confirmar.]' },
      { blockType: 'help', title: 'Fale connosco', subtitle: 'Estamos aqui para ajudar — antes, durante e depois da adesão.',
        items: [{ icon: 'devices', title: 'Encontre o plano para si', text: 'Não sabe que plano escolher? Respondemos a duas perguntas e indicamos o plano certo para a sua casa.', href: '/#planos' },
          { icon: 'help', title: 'Tire todas as dúvidas', text: 'Fale connosco por WhatsApp ou telefone, 24 horas por dia.', href: company.whatsapp.href }],
        callback: { enabled: true, title: 'Quero ser contactado pela G Tecnologia', button: 'Liguem-me grátis', note: 'Deixe o seu número e um técnico liga-lhe em [até 2 horas].' } },
    ],
  },
  {
    title: 'Cobertura', slug: 'cobertura',
    meta: { title: 'Cobertura — onde a internet G Tecnologia já chega', description: 'Veja se a internet da G Tecnologia já chega à sua rua em Cacuaco. Instalação em 24–48 h. Ainda não chegámos? Deixe o contacto e avisamos.' },
    layout: [
      { blockType: 'coverageHero', eyebrow: 'Cobertura', title: 'Onde a rede G Tecnologia já chega.', text: 'Hoje estamos em Cacuaco e a crescer bairro a bairro. Verifique a sua rua — se ainda não chegámos, avisamos assim que lá estivermos.', buttonLabel: 'Verificar a minha rua' },
      { blockType: 'coverageMap', zone: cacuaco?.id, ctaLabel: 'Pedir instalação em Cacuaco', installNote: 'Grátis com fidelização de 6 meses' },
      { blockType: 'waitlist', title: 'Ainda não chegámos à sua zona?', text: 'Deixe o seu contacto. Quando a rede chegar ao seu bairro, é dos primeiros a saber — e a aderir.', button: 'Avisem-me' },
      { blockType: 'ctaBand', title: 'Está em Cacuaco? A instalação é grátis.', text: 'Com fidelização de 6 meses. Instalada em 24–48 h.', buttons: [L('Aderir agora', '/instalacao?zona=cacuaco')] },
    ],
  },
  {
    title: 'Sobre nós', slug: 'sobre-nos',
    meta: { title: 'Sobre nós — a internet de Cacuaco', description: 'A G Tecnologia leva internet estável às casas de Cacuaco. Uma equipa pequena que conhece as ruas, atende o telefone e responde pelo que instala.' },
    layout: [
      { blockType: 'aboutHero', eyebrow: 'Sobre nós', title: 'Somos de Cacuaco. E é daqui que ligamos as pessoas.', text: 'A G Tecnologia nasceu para levar internet estável às casas de Cacuaco. Somos uma equipa pequena: conhecemos as ruas, atendemos o telefone e respondemos pelo que instalamos.' },
      { blockType: 'facts', items: [{ value: '[2024]', label: 'ano de fundação' }, { value: '24–48 h', label: 'da adesão à instalação' }, { value: '24 h', label: 'de apoio, todos os dias' }, { value: 'Cacuaco', label: 'onde tudo começou' }] },
      { blockType: 'offerings', title: 'O que fazemos', cards: [{ icon: 'wifi', eyebrow: 'Particulares', title: 'Internet fixa para casa', text: 'Internet por antena, instalada pelos nossos técnicos, com apoio 24 horas.', bullets: [{ text: 'Planos de 6 a 28 Mbps' }, { text: 'Instalação em 24–48 h' }, { text: 'Pagamento por Multicaixa Express' }], ctaLabel: 'Ver planos', ctaHref: '/#planos' }] },
      { blockType: 'iconGrid', title: 'Quem está do outro lado', subtitle: 'Uma equipa pequena, com nomes e caras.', style: 'cards', items: [
        { icon: 'wrench', title: 'Técnicos de campo', text: 'Instalam, alinham as antenas e resolvem avarias em casa dos clientes, em Cacuaco.' },
        { icon: 'file', title: 'Área financeira e administrativa', text: 'Adesões, faturação, pagamentos e contratos — uma só equipa, para respostas rápidas.' },
        { icon: 'headset', title: 'Apoio ao cliente', text: 'Atendemos por telefone e WhatsApp, 24 horas por dia.' }] },
      { blockType: 'iconGrid', title: 'Como trabalhamos', style: 'plain', items: [
        { icon: 'pin', title: 'Perto de si', text: 'Técnicos que conhecem o bairro e chegam depressa.' },
        { icon: 'tag', title: 'Preço claro', text: 'O preço que vê é o que paga. Sem letras pequenas.' },
        { icon: 'eye', title: 'Avisos a tempo', text: 'Avisamos as manutenções programadas nas Notícias e no canal de WhatsApp.' },
        { icon: 'zap', title: 'Resposta rápida', text: 'Apoio 24 h por WhatsApp e telefone.' }] },
      { blockType: 'trust', items: [{ text: 'Empresa registada em Angola · NIF {nif}' }, { text: 'Licença INACOM nº {inacom}' }, { text: 'Pagamentos seguros com Multicaixa Express' }] },
      { blockType: 'ctaBand', title: 'Venha fazer parte da rede.', text: 'Instalação grátis em Cacuaco, com fidelização de 6 meses.', buttons: [L('Aderir agora', '/instalacao'), L('Falar connosco', company.whatsapp.href)] },
    ],
  },
  {
    title: 'Notícias', slug: 'noticias',
    meta: { title: 'Notícias — novidades da rede G Tecnologia', description: 'Campanhas, manutenções programadas e dicas para a sua internet em Cacuaco.' },
    layout: [
      { blockType: 'newsHero', eyebrow: 'Notícias', title: 'Novidades da rede G Tecnologia.', text: 'Campanhas, manutenções programadas e dicas para a sua internet — tudo num só sítio.',
        channel: { enabled: true, title: 'Siga o nosso canal no WhatsApp', text: 'Receba as novidades, campanhas e avisos de manutenção diretamente no seu WhatsApp.', button: 'Seguir canal' } },
      { blockType: 'newsList', title: 'Últimas notícias', showFeatured: true, limit: 9 },
    ],
  },
];
for (const p of PAGES) {
  const exists = await payload.count({ collection: 'pages', where: { slug: { equals: p.slug } } });
  if (exists.totalDocs) continue;
  await payload.create({ collection: 'pages', data: { title: p.title, slug: p.slug, layout: p.layout as never, meta: p.meta, _status: 'published' } });
  log(`página ${p.title}`);
}

/* ---------- Notícias de exemplo (rascunhos — a equipa revê e publica) ---------- */
const cats = Object.fromEntries((await payload.find({ collection: 'categories', limit: 20 })).docs.map((c) => [c.slug, c.id]));
const POSTS = [
  { title: 'Instalação grátis em Cacuaco: tudo o que precisa de saber', slug: 'instalacao-gratis-cacuaco', category: cats.campanhas, featured: true, readingMinutes: 3, icon: 'gift', excerpt: 'Como aderir, o que inclui a instalação, como funciona a fidelização de 6 meses e quanto tempo demora até ter internet em casa.' },
  { title: 'Faltou a luz? Como voltar a ter internet', slug: 'faltou-a-luz', category: cats.dicas, icon: 'zap', excerpt: 'Porque a internet cai nos cortes de energia e como uma mini-UPS ajuda a manter a ligação.' },
  { title: 'Como pagar a fatura com Multicaixa Express', slug: 'pagar-fatura-multicaixa-express', category: cats.dicas, icon: 'card', excerpt: 'Passo a passo para pagar sem filas, por Multicaixa Express ou referência.' },
];
if ((await payload.find({ collection: 'posts', draft: true, limit: 1 })).totalDocs === 0) {
  for (const p of POSTS) await payload.create({ collection: 'posts', draft: true, data: { ...p, publishedAt: new Date().toISOString(), _status: 'draft' } as never });
  log('notícias de exemplo (rascunho)');
}

log('pronto');
process.exit(0);
