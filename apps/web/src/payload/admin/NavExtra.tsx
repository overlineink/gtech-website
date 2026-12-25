import type { ServerProps } from 'payload';
import Link from 'next/link';

/** Ligações do menu antes das coleções: Painel e Pedidos (como no desenho do CMS). */
export default function NavExtra({ user }: ServerProps) {
  const role = (user as { role?: string } | undefined)?.role;
  return (
    <div className="gt-nav-extra">
      <Link href="/admin" className="gt-brand" aria-label="G Tecnologia CMS">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="G Tecnologia" />
        <span>CMS</span>
      </Link>
      <Link href="/admin" className="nav__link gt-nav-link" id="nav-painel"><span className="nav__link-label">Painel</span></Link>
      {role !== 'news' && <Link href="/admin/pedidos" className="nav__link gt-nav-link" id="nav-pedidos"><span className="nav__link-label">Pedidos</span></Link>}
    </div>
  );
}
