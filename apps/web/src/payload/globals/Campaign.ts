import type { GlobalConfig } from 'payload';
import { allow, anyone, hiddenUnless } from '../access';
import { linkFields } from '../fields/link';
import { afterChangeRevalidate } from '../hooks/revalidate';

export const Campaign: GlobalConfig = {
  slug: 'campaign',
  label: 'Faixa da campanha',
  admin: { hideAPIURL: true, hidden: hiddenUnless('admin', 'editor'), group: 'Conteúdo' },
  access: { read: anyone, update: allow('admin', 'editor') },
  hooks: { afterChange: [afterChangeRevalidate] },
  fields: [
    { name: 'enabled', type: 'checkbox', label: 'Mostrar a faixa no topo do site', defaultValue: true },
    { name: 'title', type: 'text', label: 'Título', admin: { description: 'Ex.: 🎁 Temos para si uma prenda de Natal' } },
    { name: 'text', type: 'text', label: 'Texto' },
    { name: 'cta', type: 'group', label: 'Botão', fields: linkFields('Aderir agora →') },
    { name: 'endsAt', type: 'date', label: 'Esconder a partir de', admin: { description: 'Opcional. A faixa desaparece sozinha nesta data.' } },
  ],
};
