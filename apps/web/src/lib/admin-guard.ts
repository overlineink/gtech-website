import 'server-only';
import { redirect } from 'next/navigation';
import { getAdminSession } from './session';

/** Chamado no início de cada página do painel (além do proxy e do layout). */
export async function requireAdminPage() {
  const session = await getAdminSession();
  if (!session) redirect('/painel/entrar');
  return session;
}
