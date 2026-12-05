import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';

export const alt = 'G Tecnologia — Internet por antena em Cacuaco e Luanda, com apoio 24 horas';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function OgImage() {
  const logo = await readFile(join(process.cwd(), 'public/logo.png'));
  const src = `data:image/png;base64,${logo.toString('base64')}`;
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 72, background: '#ffffff', color: '#0B1220' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} width={336} height={78} alt="" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ fontSize: 68, fontWeight: 700, lineHeight: 1.05, letterSpacing: -1.5 }}>Internet por antena em Cacuaco e Luanda</div>
          <div style={{ fontSize: 32, color: '#4B5565' }}>Apoio 24 horas · Planos desde 15 000 Kz/mês · Estado da rede em tempo real</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 28 }}>
          <div style={{ display: 'flex', gap: 14 }}>
            <span style={{ background: '#0B1220', color: '#fff', borderRadius: 999, padding: '10px 26px' }}>Verificar cobertura</span>
            <span style={{ border: '2px solid #0B1220', borderRadius: 999, padding: '8px 24px' }}>924 423 712</span>
          </div>
          <div style={{ display: 'flex', height: 12, width: 260, background: 'linear-gradient(90deg, #579CEA, #6B45C2, #19C3E6)', borderRadius: 999 }} />
        </div>
      </div>
    ),
    size,
  );
}
