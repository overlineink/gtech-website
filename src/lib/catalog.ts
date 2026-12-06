import 'server-only';
import { asc, eq } from 'drizzle-orm';
import { db, schema as s } from '@/db';
import { stripPlaceholders } from './format';

export async function getZones() {
  return db.select().from(s.zones).orderBy(asc(s.zones.sortOrder));
}

export async function getPlans(segment?: 'residential' | 'business') {
  const rows = await db.select().from(s.plans).where(eq(s.plans.active, true)).orderBy(asc(s.plans.sortOrder));
  return segment ? rows.filter((p) => p.segment === segment) : rows;
}

/** Forma serializável usada pelos componentes de cliente. */
export type ZoneDTO = {
  slug: string; name: string; status: 'available' | 'expanding' | 'soon'; technology: string; maxSpeed: string | null;
  installEta: string; forecast: string | null; freeInstall: boolean; mapCol: string; mapRow: string;
};
export type PlanDTO = {
  slug: string; name: string; segment: 'residential' | 'business'; downloadMbps: number | null; uploadMbps: number | null;
  priceKz: number | null; pricePrefix: string | null; features: string[]; audience: string | null; ctaLabel: string | null;
};

export async function getCatalog() {
  const [zones, plans] = await Promise.all([getZones(), getPlans()]);
  const z: ZoneDTO[] = zones.map(({ slug, name, status, technology, maxSpeed, installEta, forecast, freeInstall, mapCol, mapRow }) =>
    ({ slug, name, status, technology, maxSpeed, installEta: stripPlaceholders(installEta), forecast: forecast && stripPlaceholders(forecast), freeInstall, mapCol, mapRow }));
  const p: PlanDTO[] = plans.map(({ slug, name, segment, downloadMbps, uploadMbps, priceKz, pricePrefix, features, audience, ctaLabel }) =>
    ({ slug, name, segment, downloadMbps, uploadMbps, priceKz, pricePrefix, features, audience, ctaLabel }));
  return { zones: z, plans: p };
}
