import type { CollectionConfig } from 'payload';
import { allow, anyone, hiddenUnless } from '../access';
import { afterChangeRevalidate } from '../hooks/revalidate';
import { syncZone } from '../hooks/sync-ops';

export const Zones: CollectionConfig = {
  slug: 'zones',
  labels: { singular: 'Zona', plural: 'Cobertura' },
  admin: { hideAPIURL: true, hidden: hiddenUnless('admin', 'editor', 'sales'), useAsTitle: 'name', defaultColumns: ['name', 'status', 'installEta'], group: 'Conteúdo' },
  access: { read: anyone, create: allow('admin', 'editor'), update: allow('admin', 'editor'), delete: allow('admin') },
  hooks: { afterChange: [syncZone, afterChangeRevalidate] },
  defaultSort: 'sortOrder',
  fields: [
    { type: 'row', fields: [
      { name: 'name', type: 'text', label: 'Nome', required: true },
      { name: 'slug', type: 'text', label: 'Endereço', required: true, unique: true, admin: { description: 'Página /cobertura/[endereço]' } },
    ] },
    { name: 'status', type: 'select', label: 'Estado', required: true, defaultValue: 'soon', options: [
      { label: 'Disponível', value: 'available' }, { label: 'Sob consulta', value: 'expanding' }, { label: 'Brevemente', value: 'soon' },
    ] },
    { type: 'row', fields: [
      { name: 'technology', type: 'text', label: 'Tecnologia', defaultValue: 'Antena Ubiquiti' },
      { name: 'maxSpeed', type: 'text', label: 'Velocidade máxima', admin: { description: 'Ex.: Até 28 Mbps' } },
      { name: 'installEta', type: 'text', label: 'Prazo de instalação', defaultValue: '24–48 h' },
    ] },
    { name: 'forecast', type: 'text', label: 'Previsão de chegada' },
    { name: 'freeInstall', type: 'checkbox', label: 'Instalação grátis (campanha)' },
    { name: 'sortOrder', type: 'number', label: 'Ordem', defaultValue: 0, admin: { position: 'sidebar' } },
  ],
};
