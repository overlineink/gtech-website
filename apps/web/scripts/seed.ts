import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { eq, sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as s from '../src/db/schema';
import * as data from '../data/seed-data';

// Migrações e seed usam a ligação direta (sem pooler) quando existe (Neon/Vercel).
const url = process.env.DATABASE_POSTGRES_URL_NON_POOLING ?? process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL não definido');
const client = postgres(url, { max: 1 });
const db = drizzle(client, { schema: s });

// Zonas
for (const [i, z] of data.zones.entries()) {
  await db.insert(s.zones).values({ ...z, sortOrder: i })
    .onConflictDoNothing({ target: s.zones.slug }); // depois do 1.º arranque, as zonas são geridas no CMS
}
const zoneRows = await db.select().from(s.zones);
const zoneId = (slug: string | null) => (slug ? zoneRows.find((z) => z.slug === slug)?.id ?? null : null);

// Planos
for (const [i, p] of data.plans.entries()) {
  await db.insert(s.plans).values({ ...p, sortOrder: i })
    .onConflictDoNothing({ target: s.plans.slug }); // depois do 1.º arranque, os planos são geridos no CMS
}

// Serviços e zonas de cada serviço
for (const [i, sv] of data.services.entries()) {
  const { zones: zs, ...row } = sv;
  const [saved] = await db.insert(s.services).values({ ...row, sortOrder: i })
    .onConflictDoUpdate({ target: s.services.slug, set: { ...row, sortOrder: i } }).returning();
  await db.delete(s.serviceZones).where(eq(s.serviceZones.serviceId, saved.id));
  for (const slug of zs) {
    const zid = zoneId(slug);
    if (zid) await db.insert(s.serviceZones).values({ serviceId: saved.id, zoneId: zid });
  }
}
const serviceRows = await db.select().from(s.services);
const serviceId = (slug: string) => serviceRows.find((x) => x.slug === slug)!.id;

// Só dados reais: apagar dados de demonstração criados por versões anteriores do seed.
await db.delete(s.incidents).where(sql`${s.incidents.title} like '[DEMO]%'`);
await db.delete(s.maintenances).where(sql`${s.maintenances.title} like '[DEMO]%'`);
const demo = data.demoCustomer;
const removed = await db.delete(s.customers)
  .where(sql`${s.customers.phone} = ${demo.phone} and ${s.customers.name} = ${demo.name}`).returning({ id: s.customers.id });
if (removed.length) console.log('Cliente de demonstração removido.');
// Plano Empresas (ainda não lançado): retirar se nada depender dele
try {
  await db.delete(s.plans).where(eq(s.plans.slug, 'g-negocio'));
} catch {
  await db.update(s.plans).set({ active: false }).where(eq(s.plans.slug, 'g-negocio'));
}

// Admin inicial
const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD;
if (email && password) {
  const passwordHash = await bcrypt.hash(password, 12);
  await db.insert(s.adminUsers).values({ email: email.toLowerCase(), name: 'Administrador', passwordHash })
    .onConflictDoUpdate({ target: s.adminUsers.email, set: { passwordHash } });
  console.log(`Admin: ${email}`);
}

await client.end();
console.log('Seed concluído.');
