import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'G Tecnologia — Internet em Luanda',
    short_name: 'G Tecnologia',
    description: 'Internet por antena em Cacuaco e Luanda, com apoio 24 horas.',
    lang: 'pt-AO',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#1F4FD8',
    icons: [
      { src: '/icon.svg', type: 'image/svg+xml', sizes: 'any' },
      { src: '/apple-icon', type: 'image/png', sizes: '180x180' },
    ],
  };
}
