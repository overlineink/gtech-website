import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres';

/**
 * Conteúdo: retira os textos por confirmar entre [ ] que versões anteriores do seed puseram no CMS.
 * Só substitui esses textos exatos (em todas as colunas de texto do esquema cms, incluindo versões);
 * o que a equipa já editou fica como está.
 */
const PAIRS: [string, string][] = [
  ['[Morada] · [ponto de referência], Cacuaco', 'Cacuaco, Luanda'],
  ['Atendimento: Seg–Sáb, [8h–18h] · Apoio técnico 24 h', 'Apoio técnico 24 h'],
  [' · até [data a confirmar]', ''],
  ['Preços [com IVA — confirmar]. ', ''],
  ['Válido para mudanças de plano até [31 de dezembro]. Os 15 dias livres são creditados em janeiro na Área de Cliente. [Condições finais a confirmar.]', 'Os dias livres são creditados na Área de Cliente.'],
  ['Deixe o seu número e um técnico liga-lhe em [até 2 horas].', 'Deixe o seu número e um técnico liga-lhe.'],
];
const EMPTY_IF = ['[000000000]', '[000]'];

export async function up({ db }: MigrateUpArgs): Promise<void> {
  const cols = await db.execute(sql`
    select table_name, column_name from information_schema.columns
    where table_schema = 'cms' and data_type in ('character varying', 'text')`);
  for (const row of cols.rows as { table_name: string; column_name: string }[]) {
    const t = sql.identifier(row.table_name), c = sql.identifier(row.column_name);
    for (const [from, to] of PAIRS) {
      await db.execute(sql`update cms.${t} set ${c} = replace(${c}, ${from}, ${to}) where position(${from} in ${c}) > 0`);
    }
    for (const v of EMPTY_IF) {
      await db.execute(sql`update cms.${t} set ${c} = null where ${c} = ${v}`);
    }
  }
  // Facto "ano de fundação" com ano por confirmar
  for (const table of ['pages_blocks_facts_items', '_pages_v_blocks_facts_items']) {
    await db.execute(sql`delete from cms.${sql.identifier(table)} where value = '[2024]'`);
  }
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Sem retorno: os textos por confirmar não voltam.
}
