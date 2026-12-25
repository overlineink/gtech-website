import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload';

/**
 * Planos e zonas também vivem nas tabelas operacionais (clientes, faturas e incidentes apontam para elas).
 * O CMS é a fonte de verdade: ao guardar, copiamos os campos para essas tabelas pelo slug.
 */
export const syncPlan: CollectionAfterChangeHook = async ({ doc }) => {
  const { db, schema: s } = await import('@/db');
  const row = {
    slug: doc.slug, name: doc.name, segment: doc.segment ?? 'residential',
    downloadMbps: doc.downloadMbps ?? null, uploadMbps: doc.uploadMbps ?? null,
    priceKz: doc.priceKz ?? null, pricePrefix: doc.pricePrefix ?? null,
    features: (doc.features ?? []).map((f: { text: string }) => f.text),
    audience: doc.audience ?? null, ctaLabel: doc.ctaLabel ?? null,
    active: doc.active !== false, sortOrder: doc.sortOrder ?? 0,
  };
  await db.insert(s.plans).values(row).onConflictDoUpdate({ target: s.plans.slug, set: row });
  return doc;
};

export const unsyncPlan: CollectionAfterDeleteHook = async ({ doc }) => {
  const { db, schema: s } = await import('@/db');
  const { eq } = await import('drizzle-orm');
  await db.update(s.plans).set({ active: false }).where(eq(s.plans.slug, doc.slug));
};

export const syncZone: CollectionAfterChangeHook = async ({ doc }) => {
  const { db, schema: s } = await import('@/db');
  const row = {
    slug: doc.slug, name: doc.name, status: doc.status, technology: doc.technology ?? '—',
    maxSpeed: doc.maxSpeed ?? null, installEta: doc.installEta ?? '—', forecast: doc.forecast ?? null,
    freeInstall: !!doc.freeInstall, mapCol: 'auto', mapRow: 'auto', sortOrder: doc.sortOrder ?? 0,
  };
  await db.insert(s.zones).values(row).onConflictDoUpdate({ target: s.zones.slug, set: (({ mapCol: _c, mapRow: _r, ...rest }) => rest)(row) });
  return doc;
};
