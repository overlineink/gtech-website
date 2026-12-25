import { sql } from 'drizzle-orm';
import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgEnum,
  pgSequence,
  pgTable,
  primaryKey,
  serial,
  text,
  timestamp,
  unique,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

/* ---------- Enums ---------- */
export const zoneStatus = pgEnum('zone_status', ['available', 'expanding', 'soon']);
export const segment = pgEnum('segment', ['residential', 'business']);
export const incidentSeverity = pgEnum('incident_severity', ['degraded', 'outage']);
export const incidentStatus = pgEnum('incident_status', ['investigating', 'identified', 'monitoring', 'resolved']);
export const invoiceStatus = pgEnum('invoice_status', ['open', 'paid', 'cancelled']);
export const paymentMethod = pgEnum('payment_method', ['mcx', 'reference']);
export const paymentStatus = pgEnum('payment_status', ['pending', 'success', 'failed', 'expired']);
export const ticketStatus = pgEnum('ticket_status', ['received', 'in_review', 'assigned', 'resolved']);
export const messageAuthor = pgEnum('message_author', ['customer', 'staff']);
export const installStatus = pgEnum('install_status', ['received', 'scheduled', 'installed', 'cancelled']);
export const visitPeriod = pgEnum('visit_period', ['morning', 'afternoon']);
export const customerType = pgEnum('customer_type', ['individual', 'business']);

/* ---------- Sequences for human-friendly codes ---------- */
export const ticketSeq = pgSequence('ticket_code_seq', { startWith: 1000 });
export const installSeq = pgSequence('install_code_seq', { startWith: 2000 });
export const customerSeq = pgSequence('customer_code_seq', { startWith: 10000 });
export const invoiceSeq = pgSequence('invoice_code_seq', { startWith: 1 });

/* ---------- Coverage & catalogue ---------- */
export const zones = pgTable('zones', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  status: zoneStatus('status').notNull(),
  technology: text('technology').notNull(), // "Fibra", "Wireless", "Fibra e wireless", "—"
  maxSpeed: text('max_speed'),
  installEta: text('install_eta').notNull(), // "24–48 h"
  forecast: text('forecast'), // previsão de chegada / fibra
  freeInstall: boolean('free_install').notNull().default(false),
  mapCol: text('map_col').notNull().default('auto'),
  mapRow: text('map_row').notNull().default('auto'),
  sortOrder: integer('sort_order').notNull().default(0),
});

export const plans = pgTable('plans', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  segment: segment('segment').notNull(),
  downloadMbps: integer('download_mbps'),
  uploadMbps: integer('upload_mbps'),
  priceKz: integer('price_kz'), // null => "Sob proposta"
  pricePrefix: text('price_prefix'), // ex.: "Desde"
  features: jsonb('features').$type<string[]>().notNull().default(sql`'[]'::jsonb`),
  audience: text('audience'), // texto curto: "1–2 pessoas"
  ctaLabel: text('cta_label'),
  active: boolean('active').notNull().default(true),
  sortOrder: integer('sort_order').notNull().default(0),
});

/* ---------- Network status ---------- */
export const services = pgTable('services', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  description: text('description').notNull(),
  arcLabel: text('arc_label'), // "Arco 1" … "Ponto" — posição no logótipo
  allZones: boolean('all_zones').notNull().default(false),
  sortOrder: integer('sort_order').notNull().default(0),
});

export const serviceZones = pgTable(
  'service_zones',
  {
    serviceId: integer('service_id').notNull().references(() => services.id, { onDelete: 'cascade' }),
    zoneId: integer('zone_id').notNull().references(() => zones.id, { onDelete: 'cascade' }),
  },
  (t) => [primaryKey({ columns: [t.serviceId, t.zoneId] })],
);

export const incidents = pgTable(
  'incidents',
  {
    id: serial('id').primaryKey(),
    title: text('title').notNull(),
    serviceId: integer('service_id').notNull().references(() => services.id, { onDelete: 'cascade' }),
    zoneId: integer('zone_id').references(() => zones.id, { onDelete: 'set null' }),
    severity: incidentSeverity('severity').notNull(),
    status: incidentStatus('status').notNull().default('investigating'),
    eta: text('eta'),
    startedAt: timestamp('started_at', { withTimezone: true }).notNull().defaultNow(),
    resolvedAt: timestamp('resolved_at', { withTimezone: true }),
  },
  (t) => [index('incidents_started_idx').on(t.startedAt)],
);

export const incidentUpdates = pgTable('incident_updates', {
  id: serial('id').primaryKey(),
  incidentId: integer('incident_id').notNull().references(() => incidents.id, { onDelete: 'cascade' }),
  status: incidentStatus('status').notNull(),
  message: text('message').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const maintenances = pgTable('maintenances', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  serviceId: integer('service_id').notNull().references(() => services.id, { onDelete: 'cascade' }),
  zoneId: integer('zone_id').references(() => zones.id, { onDelete: 'set null' }),
  startsAt: timestamp('starts_at', { withTimezone: true }).notNull(),
  endsAt: timestamp('ends_at', { withTimezone: true }).notNull(),
});

export const statusSubscribers = pgTable(
  'status_subscribers',
  {
    id: serial('id').primaryKey(),
    phone: text('phone').notNull(),
    zoneId: integer('zone_id').references(() => zones.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [unique('status_sub_phone_zone').on(t.phone, t.zoneId).nullsNotDistinct()],
);

export const coverageAlerts = pgTable('coverage_alerts', {
  id: serial('id').primaryKey(),
  zoneId: integer('zone_id').references(() => zones.id, { onDelete: 'set null' }),
  neighborhood: text('neighborhood'),
  phone: text('phone').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

/* ---------- Customers & billing ---------- */
export const customers = pgTable('customers', {
  id: serial('id').primaryKey(),
  code: text('code').notNull().unique().default(sql`'CL-' || nextval('customer_code_seq')::text`),
  name: text('name').notNull(),
  phone: text('phone').notNull().unique(), // 9 dígitos, sem +244
  email: text('email'),
  zoneId: integer('zone_id').references(() => zones.id, { onDelete: 'set null' }),
  address: text('address'),
  planId: integer('plan_id').references(() => plans.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const invoices = pgTable('invoices', {
  id: serial('id').primaryKey(),
  number: text('number').notNull().unique().default(sql`'FT ' || to_char(now(), 'YYYY') || '/' || lpad(nextval('invoice_code_seq')::text, 5, '0')`),
  customerId: integer('customer_id').notNull().references(() => customers.id, { onDelete: 'cascade' }),
  period: text('period').notNull(), // "2026-12"
  amountKz: integer('amount_kz').notNull(),
  dueDate: date('due_date').notNull(),
  status: invoiceStatus('status').notNull().default('open'),
  paidAt: timestamp('paid_at', { withTimezone: true }),
});

export const payments = pgTable('payments', {
  id: serial('id').primaryKey(),
  invoiceId: integer('invoice_id').notNull().references(() => invoices.id, { onDelete: 'cascade' }),
  method: paymentMethod('method').notNull(),
  status: paymentStatus('status').notNull().default('pending'),
  providerRef: text('provider_ref'), // id da cobrança no AppyPay
  merchantRef: text('merchant_ref').notNull().unique(), // a nossa referência enviada ao AppyPay
  referenceEntity: text('reference_entity'),
  referenceNumber: text('reference_number'),
  phone: text('phone'),
  raw: jsonb('raw'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [uniqueIndex('payments_one_pending_per_invoice').on(t.invoiceId).where(sql`status = 'pending'`)]);

/* ---------- Support ---------- */
export const tickets = pgTable(
  'tickets',
  {
    id: serial('id').primaryKey(),
    code: text('code').notNull().unique().default(sql`'TK-' || lpad(nextval('ticket_code_seq')::text, 6, '0')`),
    customerId: integer('customer_id').references(() => customers.id, { onDelete: 'set null' }),
    name: text('name').notNull(),
    phone: text('phone').notNull(),
    email: text('email'),
    customerCode: text('customer_code'),
    category: text('category').notNull(),
    description: text('description').notNull(),
    contactPref: text('contact_pref').notNull().default('WhatsApp'),
    status: ticketStatus('status').notNull().default('received'),
    assignee: text('assignee'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('tickets_phone_idx').on(t.phone)],
);

export const ticketMessages = pgTable('ticket_messages', {
  id: serial('id').primaryKey(),
  ticketId: integer('ticket_id').notNull().references(() => tickets.id, { onDelete: 'cascade' }),
  author: messageAuthor('author').notNull(),
  body: text('body').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const installationRequests = pgTable('installation_requests', {
  id: serial('id').primaryKey(),
  code: text('code').notNull().unique().default(sql`'INS-' || nextval('install_code_seq')::text`),
  zoneId: integer('zone_id').notNull().references(() => zones.id),
  neighborhood: text('neighborhood').notNull(),
  street: text('street'),
  landmark: text('landmark'),
  planId: integer('plan_id').references(() => plans.id),
  extras: jsonb('extras').$type<string[]>().notNull().default(sql`'[]'::jsonb`),
  customerType: customerType('customer_type').notNull().default('individual'),
  name: text('name').notNull(),
  document: text('document').notNull(),
  phone: text('phone').notNull(),
  email: text('email'),
  visitDate: date('visit_date').notNull(),
  period: visitPeriod('period').notNull(),
  commitment: boolean('commitment').notNull(),
  status: installStatus('status').notNull().default('received'),
  customerId: integer('customer_id').references(() => customers.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

/* ---------- Auth ---------- */
export const otpCodes = pgTable(
  'otp_codes',
  {
    id: serial('id').primaryKey(),
    phone: text('phone').notNull(),
    codeHash: text('code_hash').notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    attempts: integer('attempts').notNull().default(0),
    consumedAt: timestamp('consumed_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('otp_phone_idx').on(t.phone)],
);

/** Contadores de limite de pedidos (persistentes, funcionam com várias instâncias). */
export const rateLimits = pgTable('rate_limits', {
  key: text('key').primaryKey(),
  count: integer('count').notNull(),
  resetAt: timestamp('reset_at', { withTimezone: true }).notNull(),
});

export const adminUsers = pgTable('admin_users', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  name: text('name').notNull(),
  passwordHash: text('password_hash').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export type Zone = typeof zones.$inferSelect;
export type Plan = typeof plans.$inferSelect;
export type Service = typeof services.$inferSelect;
export type Incident = typeof incidents.$inferSelect;
export type IncidentUpdate = typeof incidentUpdates.$inferSelect;
export type Maintenance = typeof maintenances.$inferSelect;
export type Ticket = typeof tickets.$inferSelect;
export type Invoice = typeof invoices.$inferSelect;
export type Payment = typeof payments.$inferSelect;
export type InstallationRequest = typeof installationRequests.$inferSelect;
