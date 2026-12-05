import { SiteFooter, SideTabs, WhatsAppFab } from './site-footer';
import { SiteHeader } from './site-header';

export function Shell({ current, children }: { current?: string; children: React.ReactNode }) {
  return (
    <>
      <SiteHeader current={current} />
      <main id="conteudo">{children}</main>
      <SiteFooter />
      <SideTabs />
      <WhatsAppFab />
    </>
  );
}
