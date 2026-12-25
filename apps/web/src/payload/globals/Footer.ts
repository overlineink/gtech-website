import type { GlobalConfig } from 'payload';
import { allow, anyone, hiddenUnless } from '../access';
import { linkFields } from '../fields/link';
import { afterChangeRevalidate } from '../hooks/revalidate';

export const Footer: GlobalConfig = {
  slug: 'footer',
  label: 'Rodapé',
  admin: { hideAPIURL: true, hidden: hiddenUnless('admin', 'editor'), group: 'Site' },
  access: { read: anyone, update: allow('admin', 'editor') },
  hooks: { afterChange: [afterChangeRevalidate] },
  fields: [
    { name: 'description', type: 'textarea', label: 'Texto da marca' },
    { name: 'columns', type: 'array', label: 'Colunas', maxRows: 4, fields: [
      { name: 'title', type: 'text', label: 'Título', required: true },
      { name: 'links', type: 'array', label: 'Ligações', fields: linkFields() },
    ] },
    { name: 'legalLinks', type: 'array', label: 'Ligações legais', fields: linkFields() },
    { name: 'paymentNote', type: 'text', label: 'Selo de pagamentos', defaultValue: 'Pagamentos: Multicaixa Express' },
  ],
};
