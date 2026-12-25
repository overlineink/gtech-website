import type { NextConfig } from 'next';
import { withPayload } from '@payloadcms/next/withPayload';

const nextConfig: NextConfig = {
  ...({ agentRules: false } as object),
  experimental: { agentUpgrade: false } as NextConfig['experimental'],
  poweredByHeader: false,
  // Os geradores de imagem (Open Graph / ícone) leem ficheiros de public/.
  outputFileTracingIncludes: { '/og': ['./public/logo.png'] },
  images: { formats: ['image/avif', 'image/webp'] },
  async headers() {
    return [{
      source: '/(.*)',
      headers: [
        { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(self)' },
      ],
    }];
  },
};

export default withPayload(nextConfig, { devBundleServerPackages: false });
