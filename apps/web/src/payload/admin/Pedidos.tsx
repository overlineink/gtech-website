import type { AdminViewServerProps } from 'payload';
import { DefaultTemplate } from '@payloadcms/next/templates';
import { redirect } from 'next/navigation';
import { recentRequests } from './requests';
import { RequestsTable } from './ui';

/** Lista dos pedidos recebidos pelo site (só leitura; a gestão de instalações continua em /painel). */
export default async function Pedidos(props: AdminViewServerProps) {
  const { initPageResult, params, searchParams } = props;
  const { req, visibleEntities, permissions, locale } = initPageResult;
  const user = req.user as { role?: string } | null;
  if (!user) redirect('/admin/login');
  if (user.role === 'news') redirect('/admin');
  const rows = await recentRequests(100);
  return (
    <DefaultTemplate i18n={req.i18n} locale={locale} params={params} payload={req.payload} permissions={permissions} searchParams={searchParams} user={req.user ?? undefined} visibleEntities={visibleEntities}>
      <div className="gt-page">
        <header className="gt-head">
          <div><h1>Pedidos</h1><p>Pedidos de instalação e “Avisem-me” que chegam pelo site.</p></div>
          <div className="gt-actions"><a href="/painel/instalacoes" className="gt-btn gt-btn--secondary">Marcar visitas no painel de operações</a></div>
        </header>
        <section className="gt-card"><RequestsTable rows={rows} /></section>
      </div>
    </DefaultTemplate>
  );
}
