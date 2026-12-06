import type { Metadata, Viewport } from 'next';
// Fontes alojadas no próprio site (sem pedidos ao Google): mais rápido em redes móveis lentas.
import '@fontsource-variable/red-hat-display';
import '@fontsource-variable/red-hat-text';
import './globals.css';
import { isIndexable, siteUrl } from '@/lib/site';

const DESCRIPTION = 'Internet por antena em Cacuaco e Luanda, com apoio 24 horas. Planos desde 15 000 Kz/mês. Verifique a cobertura, peça a instalação, acompanhe o estado da rede e pague com Multicaixa Express.';

export function generateMetadata(): Metadata {
  const index = isIndexable();
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: 'G Tecnologia — Internet por antena em Cacuaco e Luanda', template: '%s · G Tecnologia' },
    description: DESCRIPTION,
    applicationName: 'G Tecnologia',
    keywords: ['internet Cacuaco', 'internet Luanda', 'fornecedor de internet Angola', 'internet por antena', 'internet residencial Luanda', 'internet para empresas Luanda', 'Gtech', 'G Tecnologia'],
    authors: [{ name: 'G Tecnologia' }],
    creator: 'G Tecnologia',
    publisher: 'G Tecnologia',
    category: 'telecommunications',
    alternates: { canonical: '/' },
    formatDetection: { telephone: true, email: true, address: false },
    openGraph: { siteName: 'G Tecnologia', locale: 'pt_AO', type: 'website', url: '/', title: 'G Tecnologia — Internet por antena em Cacuaco e Luanda', description: DESCRIPTION },
    twitter: { card: 'summary_large_image', title: 'G Tecnologia — Internet em Cacuaco e Luanda', description: DESCRIPTION },
    robots: index
      ? { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 } }
      : { index: false, follow: false },
    verification: {
      ...(process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : {}),
      ...(process.env.BING_SITE_VERIFICATION ? { other: { 'msvalidate.01': process.env.BING_SITE_VERIFICATION } } : {}),
    },
  };
}

export const viewport: Viewport = { themeColor: '#1F4FD8', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-AO">
      <body>{children}</body>
    </html>
  );
}
