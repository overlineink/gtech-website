import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { company } from '@data/site-content';
import { PageHero } from '@/components/page-hero';
import { Shell } from '@/components/shell';

const PAGES: Record<string, { title: string; body: string[] }> = {
  termos: { title: 'Termos e condições do serviço', body: ['[Texto a fornecer pela G Tecnologia: condições gerais do contrato, fidelização, faturação, suspensão do serviço, responsabilidades e resolução de litígios.]'] },
  privacidade: { title: 'Política de privacidade', body: ['[Texto a fornecer pela G Tecnologia, em conformidade com a Lei n.º 22/11 de Proteção de Dados Pessoais: dados recolhidos (nome, telemóvel, morada, documento), finalidades, prazo de conservação, direitos do titular e contacto.]'] },
  reclamacoes: { title: 'Livro de Reclamações', body: ['Pode apresentar reclamação no Livro de Reclamações disponível no nosso escritório ou contactar-nos pelos canais abaixo.', '[Confirmar com a G Tecnologia o procedimento oficial e o link para a plataforma do INACOM.]'] },
};

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const slug = (await params).slug;
  const page = PAGES[slug];
  if (!page) return { robots: { index: false } };
  // Enquanto o texto oficial não chegar (há marcadores [ ]), a página fica fora do Google.
  const draft = page.body.some((b) => /\[[^\]]*\]/.test(b));
  return { title: page.title, description: `${page.title} da G Tecnologia.`, alternates: { canonical: `/legal/${slug}` }, ...(draft ? { robots: { index: false, follow: true } } : {}) };
}

export default async function LegalPage({ params }: { params: Promise<{ slug: string }> }) {
  const page = PAGES[(await params).slug];
  if (!page) notFound();
  return (
    <Shell>
      <PageHero kicker="Informação legal" title={page.title} />
      <article className="wrap flex max-w-[800px] flex-col gap-4 pb-20 pt-10">
        {page.body.map((p) => <p key={p} className="text-ink-2">{p}</p>)}
        <p className="text-ink-2">Contactos: <a href={company.whatsapp.href}>WhatsApp {company.whatsapp.label}</a> · <a href={company.email.href}>{company.email.label}</a></p>
      </article>
    </Shell>
  );
}
