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
  { label: 'Empresas', href: '/?segmento=empresas#planos' },
  { label: 'Ajuda', href: '/suporte' },
];

export async function SiteHeader({ current }: { current?: string }) {
  const summary = await getStatusSummary();
  const ok = summary.overall === 'ok';
  return (
    <>
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-white">
        Saltar para o conteúdo
      </a>
      <div className="bg-soft text-[13px]">
        <div className="wrap flex min-h-9 items-center justify-between gap-3">
          <nav aria-label="Segmento" className="flex">
            <Link href="/" className="bg-white px-3.5 py-2 font-semibold text-ink">Particulares</Link>
            <Link href="/?segmento=empresas#planos" className="px-3.5 py-2 text-ink-2 hover:text-ink">Empresas</Link>
          </nav>
          <div className="flex items-center gap-5">
            <Link href="/estado" className="flex items-center gap-1.5 text-ink-2 hover:text-ink">
              {ok ? <span aria-hidden="true" className="h-2 w-2 rounded-full bg-ok-bar" /> : <WarnTriangle />}
              <span className="hidden sm:inline">{summary.text}</span><span className="sm:hidden">Estado da rede</span>
            </Link>
            <a href={company.phone24h.href} className="hidden text-ink-2 hover:text-ink md:inline">Apoio 24h · {company.phone24h.label}</a>
          </div>
        </div>
      </div>
      <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
        <div className="wrap flex min-h-[68px] items-center gap-8">
          <Link href="/" aria-label="G Tecnologia — início" className="shrink-0">
            <Image src="/logo.png" alt="G Tecnologia — Abrace o futuro" width={286} height={66} priority className="h-9 w-auto sm:h-10" />
          </Link>
          <nav aria-label="Principal" className="hidden flex-1 gap-1 text-[15px] font-semibold lg:flex">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} aria-current={current === n.label ? 'page' : undefined}
                className="relative px-3 py-6 text-ink hover:text-brand aria-[current=page]:text-brand aria-[current=page]:after:absolute aria-[current=page]:after:inset-x-3 aria-[current=page]:after:bottom-0 aria-[current=page]:after:h-[3px] aria-[current=page]:after:bg-brand">
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto hidden items-center gap-2 md:flex">
            <Link href="/cliente" className="flex min-h-11 items-center gap-2 px-3 text-[15px] font-semibold text-ink hover:text-brand"><Icon name="user" size={20} strokeWidth={2} />Área de Cliente</Link>
            <Link href="/instalacao" className="btn-primary min-h-11">Aderir</Link>
          </div>
          <div className="ml-auto flex gap-2 md:hidden">
            <Link href="/cliente" aria-label="Área de Cliente" className="btn-outline w-12 px-0"><Icon name="user" size={20} strokeWidth={2} /></Link>
            <MobileMenu items={[...NAV, { label: 'Área de Cliente', href: '/cliente' }, { label: 'Pagar fatura', href: '/cliente' }]} />
          </div>
        </div>
      </header>
    </>
  );
}
