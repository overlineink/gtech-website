import type { CollectionConfig } from 'payload';
import { allow, anyone, hiddenUnless } from '../access';
import { afterChangeRevalidate } from '../hooks/revalidate';
import { syncPlan, unsyncPlan } from '../hooks/sync-ops';

export const Plans: CollectionConfig = {
  slug: 'plans',
  labels: { singular: 'Plano', plural: 'Planos' },
  admin: { hideAPIURL: true, baseFilter: () => ({ segment: { equals: 'residential' } }), hidden: hiddenUnless('admin', 'editor', 'sales'), useAsTitle: 'name', defaultColumns: ['name', 'downloadMbps', 'priceKz', 'active'], group: 'Conteúdo' },
  access: { read: anyone, create: allow('admin', 'editor'), update: allow('admin', 'editor'), delete: allow('admin') },
  hooks: { afterChange: [syncPlan, afterChangeRevalidate], afterDelete: [unsyncPlan, afterChangeRevalidate] },
  defaultSort: 'sortOrder',
  fields: [
    { type: 'row', fields: [
      { name: 'name', type: 'text', label: 'Nome', required: true },
      { name: 'slug', type: 'text', label: 'Código', required: true, unique: true, admin: { description: 'Não mude depois de haver clientes neste plano.' } },
    ] },
    { name: 'tagline', type: 'text', label: 'Etiqueta', admin: { description: 'Ex.: Para o essencial, O mais escolhido' } },
    { type: 'row', fields: [
      { name: 'downloadMbps', type: 'number', label: 'Velocidade (Mbps)' },
      { name: 'priceKz', type: 'number', label: 'Preço mensal (Kz)', admin: { description: 'Vazio = Sob proposta' } },
      { name: 'pricePrefix', type: 'text', label: 'Antes do preço', admin: { description: 'Ex.: Desde' } },
    ] },
    { name: 'features', type: 'array', label: 'Pontos fortes', fields: [{ name: 'text', type: 'text', label: 'Texto', required: true }] },
    { name: 'audience', type: 'text', label: 'Para quem', admin: { description: 'Usado no recomendador. Ex.: 1–2 pessoas' } },
    { name: 'bonus', type: 'text', label: 'Bónus da campanha', admin: { description: 'Ex.: +7 dias ao subir para o Plus. Vazio = não mostra.' } },
    { name: 'ctaLabel', type: 'text', label: 'Texto do botão', admin: { description: 'Ex.: Aderir ao Plus' } },
    { name: 'highlighted', type: 'checkbox', label: 'Plano em destaque' },
    { name: 'segment', type: 'select', label: 'Segmento', defaultValue: 'residential', options: [{ label: 'Residencial', value: 'residential' }, { label: 'Empresas', value: 'business' }], admin: { position: 'sidebar' } },
    { name: 'active', type: 'checkbox', label: 'Visível no site', defaultValue: true, admin: { position: 'sidebar' } },
    { name: 'sortOrder', type: 'number', label: 'Ordem', defaultValue: 0, admin: { position: 'sidebar' } },
    { name: 'uploadMbps', type: 'number', label: 'Upload (Mbps)', admin: { position: 'sidebar' } },
  ],
};
