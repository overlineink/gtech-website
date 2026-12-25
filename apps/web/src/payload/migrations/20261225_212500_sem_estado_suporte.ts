import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres';

/**
 * Conteúdo: retira do site as ligações ao Estado da rede e ao Suporte (não fazem parte desta versão).
 * Só toca nas ligações para /estado e /suporte; o resto do conteúdo editado fica como está.
 */
const GONE = (href?: string | null) => !!href && /^\/(estado|suporte)(\/|\?|#|$)/.test(href);
type Link = { href?: string | null; label?: string | null };
type Block = Record<string, unknown> & { blockType: string };

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const settings = await payload.findGlobal({ slug: 'site-settings', req });
  const digits = (settings.whatsapp || settings.phone || '').replace(/\D/g, '');
  const wa = digits ? `https://wa.me/244${digits}` : '/#contactos';

  const header = await payload.findGlobal({ slug: 'header', req });
  // Base de dados nova (ainda sem conteúdo): nada a limpar; o seed cria o conteúdo já sem estas ligações.
  if (!header.primary?.href) return;
  await payload.updateGlobal({ slug: 'header', req, data: {
    topLinks: (header.topLinks ?? []).filter((l) => !GONE(l.href)),
    nav: (header.nav ?? []).filter((l) => !GONE(l.href)),
    quickActions: (header.quickActions ?? []).filter((l) => !GONE(l.href)),
  } });

  const footer = await payload.findGlobal({ slug: 'footer', req });
  await payload.updateGlobal({ slug: 'footer', req, data: {
    columns: (footer.columns ?? []).map((c) => ({ ...c, links: (c.links ?? []).filter((l) => !GONE(l.href)) })),
  } });

  const pages = await payload.find({ collection: 'pages', limit: 100, depth: 0, req });
  for (const page of pages.docs) {
    let changed = false;
    const fix = (links?: Link[] | null) => (links ?? []).map((l) => (GONE(l.href) ? (changed = true, { ...l, href: wa }) : l));
    const layout = ((page.layout ?? []) as Block[]).map((b) => {
      if (b.blockType === 'quickLinks') { const before = (b.links as Link[]) ?? []; const links = before.filter((l) => !GONE(l.href)); if (links.length !== before.length) changed = true; return { ...b, links }; }
      if (b.blockType === 'ctaBand' || b.blockType === 'offerBanner') return { ...b, buttons: fix(b.buttons as Link[]) };
      if (b.blockType === 'help') {
        const items = ((b.items as (Link & { text?: string })[]) ?? []).map((it) => (GONE(it.href) ? (changed = true, { ...it, href: wa, text: 'Fale connosco por WhatsApp ou telefone, 24 horas por dia.' }) : it));
        return { ...b, items };
      }
      if (b.blockType === 'offerings') {
        const cards = ((b.cards as { text?: string }[]) ?? []).map((c) => (c.text?.includes('estado da rede') ? (changed = true, { ...c, text: c.text.replace('e acompanhada com o estado da rede à vista.', ', com apoio 24 horas.').replace(' ,', ',') }) : c));
        return { ...b, cards };
      }
      if (b.blockType === 'iconGrid') {
        const items = ((b.items as { title?: string; text?: string }[]) ?? []).map((it) => (it.title === 'Rede à vista' ? (changed = true, { ...it, title: 'Avisos a tempo', text: 'Avisamos as manutenções programadas nas Notícias e no canal de WhatsApp.' }) : it));
        return { ...b, items };
      }
      return b;
    });
    if (changed) await payload.update({ collection: 'pages', id: page.id, req, data: { layout: layout as never } });
  }
}

export async function down(_: MigrateDownArgs): Promise<void> {
  // Alteração de conteúdo: não há volta automática (as ligações podem ser repostas no CMS).
}
