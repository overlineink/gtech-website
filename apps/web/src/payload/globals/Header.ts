import type { GlobalConfig } from 'payload';
import { allow, anyone, hiddenUnless } from '../access';
import { linkFields } from '../fields/link';
import { afterChangeRevalidate } from '../hooks/revalidate';

export const Header: GlobalConfig = {
  slug: 'header',
  label: 'Cabeçalho',
  admin: { hideAPIURL: true, hidden: hiddenUnless('admin', 'editor'), group: 'Site' },
  access: { read: anyone, update: allow('admin', 'editor') },
  hooks: { afterChange: [afterChangeRevalidate] },
  fields: [
    { name: 'topLinks', type: 'array', label: 'Barra de cima', fields: linkFields() },
    { name: 'nav', type: 'array', label: 'Menu principal', fields: linkFields() },
    { name: 'secondary', type: 'group', label: 'Botão secundário', fields: linkFields('Área de Cliente') },
    { name: 'primary', type: 'group', label: 'Botão principal', fields: linkFields('Pedir instalação') },
    { name: 'quickActions', type: 'array', label: 'Widget lateral (ações rápidas)', maxRows: 5, fields: [
      ...linkFields(),
      { name: 'icon', type: 'select', label: 'Ícone', defaultValue: 'wifi', options: ['wifi', 'chat', 'user', 'help', 'phone'].map((v) => ({ label: v, value: v })) },
    ] },
  ],
};
