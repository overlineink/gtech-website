import type { Field } from 'payload';

/** Ligação simples: texto + destino (caminho interno como /cobertura, ou URL completo). */
export const linkFields = (labelDefault?: string): Field[] => [
  { name: 'label', type: 'text', label: 'Texto', required: true, defaultValue: labelDefault },
  { name: 'href', type: 'text', label: 'Destino', required: true, admin: { description: 'Ex.: /cobertura, /#planos, tel:+244…, https://wa.me/…' } },
];

export const link = (name: string, label: string, required = false): Field => ({
  name, type: 'group', label, fields: linkFields().map((f) => ({ ...f, required: required && 'required' in f ? (f as { required?: boolean }).required : false })) as Field[],
});

export const ICON_OPTIONS = [
  'wifi', 'gift', 'phone', 'headset', 'help', 'devices', 'wrench', 'file', 'laptop', 'pin', 'tag', 'eye', 'zap', 'card', 'shield', 'chat', 'user', 'clock', 'check',
].map((v) => ({ label: v, value: v }));

export const iconField = (name = 'icon', description?: string): Field => ({ name, type: 'select', label: 'Ícone', options: ICON_OPTIONS, defaultValue: 'wifi', ...(description ? { admin: { description } } : {}) });
