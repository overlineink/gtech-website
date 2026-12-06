import Image from 'next/image';
import Link from 'next/link';
import { company } from '@data/site-content';
import { Icon } from './icons';
import { BrandArcs } from './art/brand-arcs';

const isSet = (v: string) => !/\[[^\]]*\]/.test(v);

const COLS = [
  { t: 'Mais procurados', links: [['Planos de internet', '/#planos'], ['Internet em Cacuaco', '/cobertura/cacuaco'], ['Testar cobertura', '/cobertura'], ['Pedir instalação', '/instalacao'], ['Internet para empresas', '/?segmento=empresas#planos']] },
  { t: 'Ajuda', links: [['Estou sem internet', '/#diagnostico'], ['Abrir ou acompanhar ticket', '/suporte'], ['Estado da rede', '/estado'], ['Pagar a fatura', '/cliente'], ['Perguntas frequentes', '/#perguntas']] },
  { t: 'G Tecnologia', links: [['Sobre nós', '/#sobre'], ['Termos do serviço', '/legal/termos'], ['Privacidade', '/legal/privacidade'], ['Livro de Reclamações', '/legal/reclamacoes']] },
] as const;

export function SiteFooter() {
  const legal = [isSet(company.nif) && `NIF ${company.nif}`, isSet(company.inacomLicense) && `Licença INACOM n.º ${company.inacomLicense}`].filter(Boolean).join(' · ');
  return (
    <footer id="sobre" className="mt-0">
      <div className="slant-t grid md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="relative overflow-hidden bg-night px-5 pb-12 pt-[calc(4vw+48px)] text-white sm:px-10 lg:pl-[max(2rem,calc((100vw-1200px)/2+2rem))]">
          <BrandArcs id="ba-footer" className="absolute -bottom-24 -right-32 w-[520px] opacity-25" />
          <div className="relative">
          <Image src="/logo-white.png" alt="G Tecnologia" width={286} height={66} className="h-11 w-auto" />
          <p className="mt-8 font-display text-[26px] font-bold leading-tight">Ligados 24 horas</p>
          <p className="mt-2 max-w-[380px] text-[#D6DDF5]">Avarias, pagamentos ou dúvidas: estamos do outro lado a qualquer hora, por telefone ou WhatsApp.</p>
          <div className="mt-6 flex flex-wrap gap-2.5">
            <a href={company.whatsapp.href} className="btn-light">WhatsApp {company.whatsapp.label}</a>
            <Link href="/cliente" className="btn-ghost-light">Área de Cliente</Link>
          </div>
          <ul className="mt-8 flex flex-col gap-2 text-[15px] text-[#D6DDF5]">
            <li><a href={company.phone24h.href} className="flex items-center gap-2 text-white hover:text-white"><Icon name="phone" size={17} />{company.phone24h.label}</a></li>
            <li><a href={company.email.href} className="flex items-center gap-2 text-white hover:text-white"><Icon name="mail" size={17} />{company.email.label}</a></li>
            <li><a href={company.facebook} className="flex items-center gap-2 text-white hover:text-white"><Icon name="facebook" size={17} />Facebook</a></li>
          </ul>
          </div>
        </div>
        <div className="bg-soft px-5 pb-12 pt-[calc(4vw+48px)] sm:px-10 lg:pr-[max(2rem,calc((100vw-1200px)/2+2rem))]">
          <div className="grid gap-8 sm:grid-cols-3">
            {COLS.map((c) => (
              <nav key={c.t} aria-label={c.t} className="flex flex-col gap-1.5 text-[15px]">
                <h2 className="font-display text-base font-bold text-ink">{c.t}</h2>
                {c.links.map(([l, h]) => <Link key={l} href={h} className="py-1 text-ink-2 hover:text-brand">{l}</Link>)}
              </nav>
            ))}
          </div>
        </div>
      </div>
      <div className="bg-white">
        <div className="wrap flex flex-wrap justify-between gap-3 py-5 pb-24 text-[13px] text-muted md:pb-5">
          <span>© {new Date().getFullYear()} {company.name}{legal ? ` · ${legal}` : ''}</span>
          <span>{isSet(company.address) ? company.address : 'Luanda, Angola'}</span>
        </div>
      </div>
    </footer>
  );
}

export function SideTabs() {
  return (
    <div className="fixed right-0 top-[42%] z-30 hidden flex-col gap-1.5 min-[1360px]:flex">
      <Link href="/instalacao" className="flex w-[78px] flex-col items-center gap-1 rounded-l-2xl bg-cyan px-2 py-3 text-center text-[12px] font-bold leading-tight text-ink hover:text-ink">
        <Icon name="wifi" size={20} strokeWidth={2.2} />Quer aderir?
      </Link>
      <Link href="/cliente" className="flex w-[78px] flex-col items-center gap-1 rounded-l-2xl bg-ink px-2 py-3 text-center text-[12px] font-bold leading-tight text-white hover:text-white">
        <Icon name="user" size={20} strokeWidth={2.2} />Já é cliente?
      </Link>
    </div>
  );
}

export function WhatsAppFab() {
  return (
    <a href={company.whatsapp.href} aria-label="Falar connosco no WhatsApp"
      className="fixed bottom-5 right-4 z-30 flex min-h-[54px] items-center gap-2 rounded-full bg-ink px-5 font-semibold text-white shadow-[0_8px_24px_rgba(11,13,20,.25)] hover:text-white md:hidden">
      <Icon name="chat" size={20} strokeWidth={2} />
      WhatsApp
    </a>
  );
}
