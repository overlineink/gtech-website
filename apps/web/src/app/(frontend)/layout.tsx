import type { Metadata, Viewport } from 'next';
// Fontes alojadas no próprio site (sem pedidos ao Google): mais rápido em redes móveis lentas.
import '@fontsource-variable/inter';
import '@fontsource-variable/lexend';
import './globals.css';
import { getSettings, mediaUrl } from '@/lib/cms';
import { isIndexable, siteUrl } from '@/lib/site';

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const index = isIndexable();
  const title = s.seoTitle || `${s.name} — Internet por antena em Cacuaco`;
  const description = s.seoDescription || undefined;
  const favicon = mediaUrl(s.favicon);
  const ogImage = mediaUrl(s.seoImage, 'large') ?? '/og';
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: title, template: `%s${s.seoTitleSuffix ?? ` · ${s.name}`}` },
    description,
    applicationName: s.name,
    keywords: s.keywords ? s.keywords.split(',').map((k) => k.trim()).filter(Boolean) : undefined,
    authors: [{ name: s.name }],
    creator: s.name,
    publisher: s.name,
    category: 'telecommunications',
    formatDetection: { telephone: true, email: true, address: false },
    icons: favicon ? { icon: favicon, apple: favicon } : { icon: '/icon.svg', apple: '/icon.svg' },
    openGraph: { siteName: s.name, locale: 'pt_AO', type: 'website', title, description, ...(ogImage ? { images: [{ url: ogImage, width: 1200, height: 630 }] } : {}) },
    twitter: { card: 'summary_large_image', title, description },
    robots: index
      ? { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 } }
      : { index: false, follow: false },
    verification: {
      ...(process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : {}),
      ...(process.env.BING_SITE_VERIFICATION ? { other: { 'msvalidate.01': process.env.BING_SITE_VERIFICATION } } : {}),
    },
  };
}

export async function generateViewport(): Promise<Viewport> {
  const s = await getSettings();
  return { themeColor: s.themeColor || '#1F4FD8', width: 'device-width', initialScale: 1 };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-AO">
      <body>{children}</body>
    </html>
  );
}
