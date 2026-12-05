export const PEOPLE_OPTIONS = ['1–2', '3–5', '6+'] as const;
export const USE_OPTIONS = ['Redes sociais', 'Streaming', 'Teletrabalho', 'Jogos online'] as const;

/**
 * Devolve o índice do plano residencial recomendado (0 = G Casa, 1 = G Casa+, 2 = G Família).
 * Regra: 6+ pessoas, ou 3–5 pessoas com jogos online → G Família;
 * 3–5 pessoas, 2+ usos intensos, ou teletrabalho → G Casa+; resto → G Casa.
 */
export function recommendPlanIndex(people: number, uses: readonly string[]): number {
  const heavy = uses.filter((u) => u !== 'Redes sociais').length;
  if (people >= 2 || (people === 1 && uses.includes('Jogos online'))) return 2;
  if (people === 1 || heavy >= 2) return 1;
  return heavy >= 1 && uses.includes('Teletrabalho') ? 1 : 0;
}
