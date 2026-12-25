import type { Block, Field } from 'payload';
import { iconField, linkFields } from '../fields/link';

const t = (name: string, label: string, extra: Partial<Field> = {}): Field => ({ name, type: 'text', label, ...extra } as Field);
const ta = (name: string, label: string): Field => ({ name, type: 'textarea', label });
const links = (name: string, label: string, max?: number): Field => ({ name, type: 'array', label, maxRows: max, fields: linkFields() });
const img = (name: string, label: string): Field => ({ name, type: 'upload', relationTo: 'media', label });
const items = (name: string, label: string, fields: Field[]): Field => ({ name, type: 'array', label, fields });

export const HeroCampaign: Block = {
  slug: 'heroCampaign', labels: { singular: 'Hero da campanha', plural: 'Heros' },
  fields: [
    t('eyebrow', 'Etiqueta'), t('title', 'Título', { required: true }), ta('text', 'Texto'),
    { name: 'showLeadForm', type: 'checkbox', label: 'Mostrar formulário (telemóvel + bairro)', defaultValue: true },
    t('buttonLabel', 'Texto do botão', { defaultValue: 'Reservar agora' }),
    items('bullets', 'Pontos por baixo do formulário', [t('text', 'Texto', { required: true })]),
    img('image', 'Imagem'),
    { name: 'offer', type: 'group', label: 'Cartão da oferta (sobre a imagem)', fields: [t('kicker', 'Etiqueta'), t('title', 'Título'), t('text', 'Texto')] },
  ],
};

export const QuickLinks: Block = { slug: 'quickLinks', labels: { singular: 'Atalhos', plural: 'Atalhos' }, fields: [t('title', 'Título'), links('links', 'Atalhos')] };

export const DiagnosticPay: Block = {
  slug: 'diagnosticPay', labels: { singular: 'Diagnóstico + pagamento', plural: 'Diagnóstico + pagamento' },
  fields: [t('eyebrow', 'Etiqueta', { defaultValue: 'Diagnóstico rápido' }), t('title', 'Título do diagnóstico'),
    { name: 'pay', type: 'group', label: 'Cartão de pagamento', fields: [t('title', 'Título'), ta('text', 'Texto'), ...linkFields('Pagar fatura →').map((f) => ({ ...f, required: false }) as Field)] }],
};

export const PlansBlock: Block = { slug: 'plans', labels: { singular: 'Planos', plural: 'Planos' }, fields: [t('title', 'Título', { defaultValue: 'Planos de internet' }), { name: 'showRecommender', type: 'checkbox', label: 'Mostrar “Qual é o plano certo?”', defaultValue: true }, ta('note', 'Nota por baixo')] };

export const OfferBanner: Block = {
  slug: 'offerBanner', labels: { singular: 'Banner de oferta', plural: 'Banners' },
  fields: [t('eyebrow', 'Etiqueta'), t('title', 'Título', { required: true }), img('image', 'Imagem de fundo'),
    items('cards', 'Destaques', [t('big', 'Número/palavra grande'), t('small', 'Ao lado'), t('kicker', 'Subtítulo'), ta('text', 'Texto')]),
    links('buttons', 'Botões', 2), ta('note', 'Condições')],
};

export const Help: Block = {
  slug: 'help', labels: { singular: 'Fale connosco', plural: 'Fale connosco' },
  fields: [t('title', 'Título'), t('subtitle', 'Subtítulo'),
    items('items', 'Cartões', [iconField(), t('title', 'Título', { required: true }), ta('text', 'Texto'), t('href', 'Destino')]),
    { name: 'callback', type: 'group', label: 'Pedido de contacto', fields: [{ name: 'enabled', type: 'checkbox', label: 'Mostrar', defaultValue: true }, t('title', 'Título'), t('button', 'Botão'), t('note', 'Nota')] }],
};

export const CoverageHero: Block = { slug: 'coverageHero', labels: { singular: 'Hero da cobertura', plural: 'Heros da cobertura' }, fields: [t('eyebrow', 'Etiqueta'), t('title', 'Título', { required: true }), ta('text', 'Texto'), t('buttonLabel', 'Botão', { defaultValue: 'Verificar a minha rua' })] };

export const CoverageMap: Block = { slug: 'coverageMap', labels: { singular: 'Mapa e detalhes', plural: 'Mapas' }, fields: [{ name: 'zone', type: 'relationship', relationTo: 'zones', label: 'Zona em destaque' }, t('ctaLabel', 'Botão', { defaultValue: 'Pedir instalação' }), t('installNote', 'Instalação (texto)', { defaultValue: 'Grátis com fidelização de 6 meses' })] };

export const Waitlist: Block = { slug: 'waitlist', labels: { singular: 'Lista de espera', plural: 'Listas de espera' }, fields: [t('title', 'Título'), ta('text', 'Texto'), t('button', 'Botão', { defaultValue: 'Avisem-me' })] };

export const CtaBand: Block = { slug: 'ctaBand', labels: { singular: 'Faixa final', plural: 'Faixas finais' }, fields: [t('title', 'Título', { required: true }), t('text', 'Texto'), links('buttons', 'Botões', 2)] };

export const AboutHero: Block = { slug: 'aboutHero', labels: { singular: 'Hero (texto + imagem)', plural: 'Heros' }, fields: [t('eyebrow', 'Etiqueta'), t('title', 'Título', { required: true }), ta('text', 'Texto'), img('image', 'Imagem')] };

export const Facts: Block = { slug: 'facts', labels: { singular: 'Números', plural: 'Números' }, fields: [items('items', 'Números', [t('value', 'Valor', { required: true }), t('label', 'Legenda')])] };

export const Offerings: Block = {
  slug: 'offerings', labels: { singular: 'O que fazemos', plural: 'O que fazemos' },
  fields: [t('title', 'Título'), items('cards', 'Cartões', [iconField(), t('eyebrow', 'Etiqueta'), t('title', 'Título', { required: true }), ta('text', 'Texto'), items('bullets', 'Pontos', [t('text', 'Texto')]), t('ctaLabel', 'Botão'), t('ctaHref', 'Destino')])],
};

export const IconGrid: Block = {
  slug: 'iconGrid', labels: { singular: 'Grelha de ícones', plural: 'Grelhas' },
  fields: [t('title', 'Título'), t('subtitle', 'Subtítulo'), { name: 'style', type: 'select', label: 'Estilo', defaultValue: 'cards', options: [{ label: 'Cartões', value: 'cards' }, { label: 'Simples', value: 'plain' }] },
    items('items', 'Itens', [iconField(), t('title', 'Título', { required: true }), ta('text', 'Texto')])],
};

export const Trust: Block = { slug: 'trust', labels: { singular: 'Faixa de confiança', plural: 'Faixas de confiança' }, fields: [items('items', 'Itens', [t('text', 'Texto', { required: true })])] };

export const NewsHero: Block = {
  slug: 'newsHero', labels: { singular: 'Hero das notícias', plural: 'Heros das notícias' },
  fields: [t('eyebrow', 'Etiqueta'), t('title', 'Título', { required: true }), ta('text', 'Texto'),
    { name: 'channel', type: 'group', label: 'Canal de WhatsApp', fields: [{ name: 'enabled', type: 'checkbox', label: 'Mostrar', defaultValue: true }, t('title', 'Título'), ta('text', 'Texto'), t('url', 'Ligação do canal'), t('button', 'Botão', { defaultValue: 'Seguir canal' })] }],
};

export const NewsList: Block = { slug: 'newsList', labels: { singular: 'Lista de notícias', plural: 'Listas de notícias' }, fields: [t('title', 'Título', { defaultValue: 'Últimas notícias' }), { name: 'showFeatured', type: 'checkbox', label: 'Mostrar notícia em destaque', defaultValue: true }, { name: 'limit', type: 'number', label: 'Quantas', defaultValue: 9 }] };

export const ALL_BLOCKS = [HeroCampaign, QuickLinks, DiagnosticPay, PlansBlock, OfferBanner, Help, CoverageHero, CoverageMap, Waitlist, CtaBand, AboutHero, Facts, Offerings, IconGrid, Trust, NewsHero, NewsList];
