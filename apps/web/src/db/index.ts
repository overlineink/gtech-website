import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';
import { checkEnv } from '@/lib/env';

checkEnv();

const url = process.env.DATABASE_URL!;

const globalForDb = globalThis as unknown as { __pg?: ReturnType<typeof postgres> };
// Pooler do Neon/PgBouncer (modo transação): sem prepared statements.
const client = globalForDb.__pg ?? postgres(url, { max: 10, prepare: !/-pooler\./.test(url) });
if (process.env.NODE_ENV !== 'production') globalForDb.__pg = client;

export const db = drizzle(client, { schema });
export { schema };
