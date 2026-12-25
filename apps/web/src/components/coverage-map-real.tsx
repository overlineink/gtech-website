'use client';
import dynamic from 'next/dynamic';

const CoverageLeaflet = dynamic(() => import('./coverage-leaflet'), {
  ssr: false,
  loading: () => <div className="h-[420px] w-full animate-pulse bg-[#EEF1F5] lg:h-[520px]" />,
});

export function CoverageMapReal({ zoneName }: { zoneName: string }) {
  return <CoverageLeaflet zoneName={zoneName} />;
}
