import type { AdminViewServerProps } from 'payload';
import Link from 'next/link';
import { recentRequests } from './requests';
import { RequestsTable } from './ui';

function greeting(now = new Date()) {
  const h = Number(new Intl.DateTimeFormat('pt-PT', { hour: 'numeric', hour12: false, timeZone: 'Africa/Luanda' }).format(now));
  return h < 12 ? 'Bom dia' : h < 19 ? 'Boa tarde' : 'Boa noite';
}

/** Painel inicial do CMS: saudação, atalhos e os pedidos recebidos pelo site. */
export default async function Dashboard(props: AdminViewServerProps) {
  const user = props.initPageResult.req.user as { name?: string; role?: string } | null;
  const role = user?.role ?? 'editor';
  const canContent = role === 'admin' || role === 'editor';
  const canRequests = role !== 'news';
  const rows = canRequests ? await recentRequests(6) : [];
  return (
    <div className="gt-page">
      <header className="gt-head">
        <div>
          <h1>{greeting()}, {user?.name?.split(' ')[0] ?? 'equipa'}</h1>
          <p>{canRequests ? 'Pedidos recebidos pelo site e atalhos para o que muda mais vezes.' : 'Publique e edite as notícias do site.'}</p>
        </div>
        <div className="gt-actions">
          {canContent && <Link href="/admin/globals/campaign" className="gt-btn gt-btn--secondary">Editar campanha</Link>}
          {role !== 'sales' && <Link href="/admin/collections/posts/create" className="gt-btn gt-btn--primary">Nova notícia</Link>}
        </div>
      </header>
      {canRequests && (
        <section className="gt-card">
          <div className="gt-card__head"><h2>Pedidos recentes</h2><Link href="/admin/pedidos">Ver todos →</Link></div>
          <RequestsTable rows={rows} />
        </section>
      )}
      {canContent && (
        <section className="gt-shortcuts">
          {[['Páginas', 'Textos e blocos de cada página', '/admin/collections/pages'], ['Planos', 'Preços, velocidades e bónus', '/admin/collections/plans'], ['Cobertura', 'Zonas e prazos de instalação', '/admin/collections/zones'], ['Definições e SEO', 'Logótipo, favicon, contactos e Google', '/admin/globals/site-settings']].map(([t, d, h]) => (
            <Link key={h} href={h} className="gt-shortcut"><b>{t}</b><span>{d}</span></Link>
          ))}
        </section>
      )}
    </div>
  );
}
