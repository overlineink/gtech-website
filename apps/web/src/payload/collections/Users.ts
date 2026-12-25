import type { CollectionConfig } from 'payload';
import { allow, allowField, hiddenUnless } from '../access';

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Membro', plural: 'Equipa e permissões' },
  auth: { tokenExpiration: 60 * 60 * 12 },
  admin: { hideAPIURL: true, hidden: hiddenUnless('admin'), useAsTitle: 'name', defaultColumns: ['name', 'email', 'role'], group: 'Sistema' },
  access: {
    read: ({ req }) => (req.user ? (req.user.role === 'admin' ? true : { id: { equals: req.user.id } }) : false),
    create: allow('admin'),
    delete: allow('admin'),
    update: ({ req }) => (req.user ? (req.user.role === 'admin' ? true : { id: { equals: req.user.id } }) : false),
    admin: ({ req }) => !!req.user,
  },
  fields: [
    { name: 'name', type: 'text', label: 'Nome', required: true },
    // Marca qual ADMIN_PASSWORD (da Vercel) já foi aplicada a esta conta; nunca é mostrada nem devolvida pela API.
    { name: 'envPasswordHash', type: 'text', hidden: true, access: { read: () => false, update: () => false, create: () => false } },
    {
      name: 'role', type: 'select', label: 'Perfil', required: true, defaultValue: 'editor', saveToJWT: true,
      access: { update: allowField('admin'), create: allowField('admin') },
      options: [
        { label: 'Administrador — tudo, incluindo equipa e definições', value: 'admin' },
        { label: 'Editor de conteúdo — páginas, notícias, planos, campanha, cobertura e multimédia', value: 'editor' },
        { label: 'Gestor de notícias — só notícias e multimédia', value: 'news' },
        { label: 'Comercial — vê planos e cobertura', value: 'sales' },
      ],
    },
  ],
};
