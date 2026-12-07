import Image from 'next/image';
import Link from 'next/link';
import { company } from '@data/site-content';

export function SiteFooter() {
  return (
    <footer id="sobre" className="border-t border-line bg-white">
      <div className="wrap flex flex-col gap-8 pb-28 pt-12 md:pb-10">
        <div className="flex flex-wrap justify-between gap-8">
          <Image src="/logo.png" alt="G Tecnologia" width={286} height={66} className="h-12 w-auto" />
          <div className="flex flex-wrap gap-12 text-sm">
            <div className="flex flex-col gap-2"><b>Serviços</b><Link href="/#planos">Planos residenciais</Link><Link href="/?segmento=empresas#planos">Empresas</Link><Link href="/cobertura">Cobertura</Link></div>
            <div className="flex flex-col gap-2"><b>Apoio</b><Link href="/suporte">Tickets</Link><Link href="/estado">Estado da rede</Link><Link href="/cliente">Área de Cliente</Link></div>
            <div className="flex flex-col gap-2"><b>Contactos</b><a href={company.whatsapp.href}>WhatsApp {company.whatsapp.label}</a><a href={company.phone24h.href}>Telefone {company.phone24h.label}</a><a href={company.email.href}>{company.email.label}</a></div>
            <div className="flex flex-col gap-2"><b>Legal</b><Link href="/legal/termos">Termos do serviço</Link><Link href="/legal/privacidade">Privacidade</Link><Link href="/legal/reclamacoes">Livro de Reclamações</Link></div>
          </div>
        </div>
        <div className="flex flex-wrap justify-between gap-3 border-t border-line pt-5 text-[13px] text-muted">
          <span>© {new Date().getFullYear()} {company.name} · NIF {company.nif} · Licença INACOM nº {company.inacomLicense}</span>
          <span>{company.address}</span>
        </div>
      </div>
    </footer>
  );
}

export function SideTabs() {
  return (
    <div className="fixed right-0 top-[40%] z-30 hidden flex-col gap-2 min-[1400px]:flex">
      <Link href="/instalacao" className="flex w-[84px] flex-col items-center rounded-l-[20px] bg-cyan px-2 py-3.5 text-center text-[13px] font-semibold text-[#04313D] hover:text-[#04313D]">Quer aderir?</Link>
      <Link href="/cliente" className="flex w-[84px] flex-col items-center rounded-l-[20px] bg-ink px-2 py-3.5 text-center text-[13px] font-semibold text-white hover:text-white">Já é cliente?</Link>
    </div>
  );
}

export function WhatsAppFab() {
  return (
    <a href={company.whatsapp.href} aria-label="Falar connosco no WhatsApp"
      className="fixed bottom-5 right-4 z-30 flex min-h-[54px] items-center gap-2 rounded-full bg-ink px-5 font-semibold text-white shadow-[0_8px_24px_rgba(11,13,20,.25)] hover:text-white md:hidden">
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 12a8 8 0 0 1-11.8 7L4 20l1.1-4A8 8 0 1 1 20 12z" /></svg>
      WhatsApp
    </a>
  );
}
