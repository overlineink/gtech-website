import type { Access, FieldAccess, PayloadRequest } from 'payload';

export type Role = 'admin' | 'editor' | 'news' | 'sales';

const roleOf = (req: PayloadRequest): Role | null => ((req.user as { role?: Role } | null)?.role ?? null);

/** Devolve uma regra de acesso que só deixa passar os perfis indicados. */
export const allow = (...roles: Role[]): Access => ({ req }) => {
  const r = roleOf(req);
  return !!r && roles.includes(r);
};

export const allowField = (...roles: Role[]): FieldAccess => ({ req }) => {
  const r = roleOf(req);
  return !!r && roles.includes(r);
};

/** Leitura pública só do que está publicado; quem tem sessão vê também os rascunhos. */
export const publishedOrSignedIn: Access = ({ req }) => (req.user ? true : { _status: { equals: 'published' } });

export const anyone: Access = () => true;

/** Esconde uma coleção/global do menu do painel para os perfis que não a podem editar. */
export const hiddenUnless = (...roles: Role[]) => ({ user }: { user: unknown }) => {
  const r = (user as { role?: Role } | null)?.role;
  return !r || !roles.includes(r);
};
