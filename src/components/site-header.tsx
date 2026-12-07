import Image from 'next/image';
import Link from 'next/link';
import { company } from '@data/site-content';
import { getStatusSummary } from '@/lib/status';
import { Icon, WarnTriangle } from './icons';
import { MobileMenu } from './mobile-menu';

const NAV = [
  { label: 'Planos', href: '/#planos' },
  { label: 'Cobertura', href: '/cobertura' },
  { label: 'Estado da rede', href: '/estado' },
  { label: 'Suporte', href: '/suporte' },
];

export async function SiteHeader({ current }: { current?: string }) {
  const summary = await getStatusSummary();
  const ok = summary.overall === 'ok';
  return (
    <>
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-white">
        Saltar para o conteúdo
      </a>
      <div className="bg-surface text-[13px]">
        <div className="wrap flex min-h-10 flex-wrap items-center justify-between gap-2">
          <nav aria-label="Segmento" className="hidden gap-5 sm:flex">
            <Link href="/" className="border-b-2 border-ink py-2 font-semibold text-ink">Particulares</Link>
            <Link href="/?segmento=empresas#planos" className="py-2 text-ink-2">Empresas</Link>
            <Link href="/#sobre" className="py-2 text-ink-2">Sobre nós</Link>
          </nav>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/estado" className="flex items-center gap-1.5 text-ink-2">
              {ok ? <span aria-hidden="true" className="h-2 w-2 rounded-full bg-ok-bar" /> : <WarnTriangle />}
              {summary.text} · estado da rede
            </Link>
            <Link href="/suporte" className="hidden text-ink-2 sm:inline">Ajuda</Link>
            <a href={company.whatsapp.href} className="hidden text-ink-2 md:inline">WhatsApp {company.whatsapp.label}</a>
          </div>
        </div>
      </div>
      <header className="border-b border-line bg-white">
        <div className="wrap flex min-h-[76px] items-center justify-between gap-4">
          <Link href="/" aria-label="G Tecnologia — início">
            <Image src="/logo.png" alt="G Tecnologia — Abrace o futuro" width={286} height={66} priority className="h-10 w-auto sm:h-11" />
          </Link>
          <nav aria-label="Principal" className="hidden gap-7 text-[15px] font-medium lg:flex">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} aria-current={current === n.label ? 'page' : undefined}
                className="text-ink aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-8">
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="hidden gap-2.5 md:flex">
            <Link href="/cliente" className="btn-outline">Área de Cliente</Link>
            <Link href="/instalacao" className="btn-primary">Pedir instalação</Link>
          </div>
          <div className="flex gap-2 md:hidden">
            <Link href="/cliente" aria-label="Área de Cliente" className="btn-outline w-12 px-0"><Icon name="user" size={20} strokeWidth={2} /></Link>
            <MobileMenu items={[...NAV, { label: 'Área de Cliente', href: '/cliente' }, { label: 'Pagar fatura', href: '/cliente' }]} />
          </div>
        </div>
      </header>
    </>
  );
}
