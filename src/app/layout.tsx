import type { Metadata, Viewport } from 'next';
// Fontes alojadas no próprio site (sem pedidos ao Google): mais rápido em redes móveis lentas.
import '@fontsource-variable/inter';
import '@fontsource-variable/lexend';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL ?? 'http://localhost:3000'),
  title: { default: 'G Tecnologia — Internet em Luanda', template: '%s · G Tecnologia' },
  description: 'Internet por antena em Luanda, com apoio 24 horas. Verifique a cobertura, peça a instalação, acompanhe o estado da rede e pague a fatura com Multicaixa Express.',
  icons: { icon: '/icon.svg' },
  openGraph: { siteName: 'G Tecnologia', locale: 'pt_AO', type: 'website' },
};

export const viewport: Viewport = { themeColor: '#ffffff', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-AO">
      <body>{children}</body>
    </html>
  );
}
