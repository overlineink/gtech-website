import Image from 'next/image';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { adminLogout } from '@/app/actions/admin';
import { getAdminSession } from '@/lib/session';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Painel', robots: { index: false } };

const NAV = [
  ['Resumo', '/painel'], ['Estado da rede', '/painel/estado'], ['Tickets', '/painel/tickets'],
  ['Instalações', '/painel/instalacoes'], ['Pedidos Avisem-me', '/painel/zonas'], ['CMS (conteúdo, planos, zonas)', '/admin'],
];

export default async function PainelLayout({ children }: { children: React.ReactNode }) {
  const session = await getAdminSession();
  if (!session) redirect('/painel/entrar');
  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-line">
        <div className="wrap flex min-h-16 flex-wrap items-center justify-between gap-4">
          <Link href="/painel" className="flex items-center gap-3"><Image src="/logo.png" alt="G Tecnologia" width={286} height={66} className="h-8 w-auto" /><span className="font-display font-semibold text-ink">Painel</span></Link>
          <nav aria-label="Painel" className="flex flex-wrap gap-5 text-[15px] font-medium">{NAV.map(([l, h]) => <Link key={h} href={h} className="text-ink">{l}</Link>)}</nav>
          <form action={adminLogout} className="flex items-center gap-3 text-sm text-muted">{session.email}<button className="btn-outline min-h-10">Sair</button></form>
        </div>
      </header>
      <main className="wrap py-10">{children}</main>
    </div>
  );
}
