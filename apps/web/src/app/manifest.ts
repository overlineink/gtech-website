import type { MetadataRoute } from 'next';
import { getSettings, mediaUrl } from '@/lib/cms';

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const s = await getSettings();
  const icon = mediaUrl(s.favicon);
  return {
    name: s.seoTitle || `${s.name} — Internet em Cacuaco`,
    short_name: s.name,
    description: s.seoDescription || undefined,
    lang: 'pt-AO',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: s.themeColor || '#1F4FD8',
    icons: icon ? [{ src: icon, sizes: 'any' }] : [{ src: '/icon.svg', type: 'image/svg+xml', sizes: 'any' }],
  };
}
