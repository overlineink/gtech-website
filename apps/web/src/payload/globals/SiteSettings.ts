import type { GlobalConfig } from 'payload';
import { allow, anyone, hiddenUnless } from '../access';
import { afterChangeRevalidate } from '../hooks/revalidate';

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Definições e SEO',
  admin: { hideAPIURL: true, hidden: hiddenUnless('admin'), group: 'Sistema' },
  access: { read: anyone, update: allow('admin') },
  hooks: { afterChange: [afterChangeRevalidate] },
  fields: [
    { type: 'tabs', tabs: [
      { label: 'Marca', fields: [
        { name: 'logo', type: 'upload', relationTo: 'media', label: 'Logótipo', admin: { description: 'PNG ou SVG, fundo transparente. Vazio = logótipo atual do site.' } },
        { name: 'logoLight', type: 'upload', relationTo: 'media', label: 'Logótipo para fundos escuros' },
        { name: 'favicon', type: 'upload', relationTo: 'media', label: 'Favicon', admin: { description: 'Quadrado, 512×512 PNG ou SVG. Vazio = ícone atual.' } },
        { name: 'themeColor', type: 'text', label: 'Cor do navegador (telemóvel)', defaultValue: '#1F4FD8' },
      ] },
      { label: 'Empresa e contactos', fields: [
        { type: 'row', fields: [
          { name: 'name', type: 'text', label: 'Nome', defaultValue: 'G Tecnologia', required: true },
          { name: 'legalName', type: 'text', label: 'Denominação social' },
        ] },
        { type: 'row', fields: [
          { name: 'nif', type: 'text', label: 'NIF' },
          { name: 'inacomLicense', type: 'text', label: 'Licença INACOM nº' },
        ] },
        { name: 'address', type: 'text', label: 'Morada (com ponto de referência)' },
        { name: 'hours', type: 'text', label: 'Horário de atendimento' },
        { type: 'row', fields: [
          { name: 'phone', type: 'text', label: 'Telefone 24 h', admin: { description: 'Ex.: 924 423 712' } },
          { name: 'whatsapp', type: 'text', label: 'WhatsApp' },
          { name: 'email', type: 'email', label: 'E-mail' },
        ] },
        { name: 'facebook', type: 'text', label: 'Facebook (URL)' },
        { name: 'whatsappChannel', type: 'text', label: 'Canal de WhatsApp (URL)' },
        { name: 'supportSla', type: 'text', label: 'Tempo de resposta a tickets', defaultValue: '2 h' },
      ] },
      { label: 'SEO geral', fields: [
        { name: 'seoTitle', type: 'text', label: 'Título da página inicial no Google' },
        { name: 'seoTitleSuffix', type: 'text', label: 'Sufixo dos títulos', defaultValue: ' · G Tecnologia' },
        { name: 'seoDescription', type: 'textarea', label: 'Descrição geral' },
        { name: 'seoImage', type: 'upload', relationTo: 'media', label: 'Imagem de partilha geral (1200×630)' },
        { name: 'keywords', type: 'text', label: 'Palavras-chave (separadas por vírgulas)' },
      ] },
    ] },
  ],
};
