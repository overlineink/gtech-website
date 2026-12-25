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
const planRows = await db.select().from(s.plans);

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

// Incidentes e manutenções de demonstração (só se a tabela estiver vazia)
const [{ count }] = await db.select({ count: sql<number>`count(*)::int` }).from(s.incidents);
if (count === 0 && process.env.SEED_DEMO !== 'false') {
  for (const inc of data.demoIncidents()) {
    const [row] = await db.insert(s.incidents).values({
      title: inc.title, serviceId: serviceId(inc.service), zoneId: zoneId(inc.zone), severity: inc.severity,
      status: inc.status, eta: inc.eta, startedAt: inc.startedAt, resolvedAt: inc.resolvedAt,
    }).returning();
    for (const u of inc.updates) {
      await db.insert(s.incidentUpdates).values({ incidentId: row.id, status: u.status, message: u.message, createdAt: u.at });
    }
  }
  for (const m of data.demoMaintenances()) {
    await db.insert(s.maintenances).values({
      title: m.title, description: m.description, serviceId: serviceId(m.service), zoneId: zoneId(m.zone), startsAt: m.startsAt, endsAt: m.endsAt,
    });
  }
  console.log('Incidentes e manutenções de demonstração criados.');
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

// Cliente de demonstração
if (process.env.SEED_DEMO === 'true') {
  const c = data.demoCustomer;
  const [cust] = await db.insert(s.customers).values({
    name: c.name, phone: c.phone, email: c.email, zoneId: zoneId(c.zone), address: c.address,
    planId: planRows.find((p) => p.slug === c.plan)?.id ?? null,
  }).onConflictDoUpdate({ target: s.customers.phone, set: { name: c.name } }).returning();
  const existing = await db.select().from(s.invoices).where(eq(s.invoices.customerId, cust.id));
  if (existing.length === 0) {
    for (const inv of c.invoices) {
      await db.insert(s.invoices).values({ customerId: cust.id, period: inv.period, amountKz: inv.amountKz, dueDate: inv.dueDate,
        status: inv.status, paidAt: inv.status === 'paid' ? new Date(inv.dueDate) : null });
    }
  }
  console.log(`Cliente de demonstração: ${cust.code} · telemóvel ${c.phone}`);
}

await client.end();
console.log('Seed concluído.');
