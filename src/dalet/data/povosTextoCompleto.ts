/**
 * Povos em texto completo (piloto Persas, 17 dez 2026, LOCAL).
 *
 * Registro leve e compartilhado: mora em data/ (core) porque as
 * duas telas que o usam são features distintas — Biblioteca
 * (biblioteca/) e Povos e Civilizações (civilizations/) — e
 * feature não importa feature (scripts/check-fronteiras.mjs).
 * O componente das abas mora em components/PovoLeituraAbas.tsx,
 * pelo mesmo motivo.
 *
 * Aqui só metadados (povo, palavras reais, selo, crédito): importar
 * este registro NÃO baixa texto nenhum. O texto de cada povo mora
 * em arquivo próprio (./povos/*.ts, chunk separado) e só entra por
 * import() preguiçoso quando a aba "Texto completo" abre — mesmo
 * desenho de notasMackintosh.ts.
 *
 * Cobertura honesta: hoje só Persas tem texto completo (1 de 15).
 * Os outros 14 povos não têm metadado aqui, e a tela mostra estado
 * honesto sem selo, sem crédito e sem promessa de data.
 */

/** Aba escolhida nos Povos, salva no aparelho (vale nos dois lugares). */
export const CHAVE_ABA_POVOS = 'dalet-povos-aba-v1';

export type PovoAba = 'resumo' | 'completo';

export interface PovoTextoCompletoMeta {
  povoId: string;
  /**
   * Palavras reais do texto que entra no aplicativo: abertura +
   * títulos das partes + parágrafos + conclusão + fontes, contadas
   * por espaço (conferido em scripts/check-biblioteca.ts).
   */
  palavras: number;
  /** Selo visível na aba completa, uma vez só. */
  selo: string;
  /** Crédito com obra/autor/ano e aviso de fonte antiga, uma vez só. */
  credito: string;
}

export interface PovoTextoCompletoParte {
  titulo: string;
  paragrafos: string[];
  citacao?: string;
}

/** Texto completo na mesma forma da leitura da Biblioteca. */
export interface PovoTextoCompleto {
  abertura: string;
  partes: PovoTextoCompletoParte[];
  conclusao: string;
  fontes: string[];
}

export const POVOS_TEXTO_COMPLETO_METAS: PovoTextoCompletoMeta[] = [
  {
    povoId: 'persas',
    palavras: 1932,
    selo: 'Tradução por IA · não revisada',
    credito:
      'W. St. Clair Tisdall (1859–1928), artigo “PERSIANS”, The International Standard Bible Encyclopaedia, edição de 1915, vol. IV, pp. 2335–2337. Fonte antiga, de 1915: datas e juízos são os do autor na época, sem atualização. Original em domínio público; tradução nossa.',
  },
];

const CARREGADORES: Record<
  string,
  () => Promise<{ default: PovoTextoCompleto }>
> = {
  persas: () => import('./povos/persas'),
};

export function metaTextoCompletoPovo(
  povoId: string,
): PovoTextoCompletoMeta | null {
  return (
    POVOS_TEXTO_COMPLETO_METAS.find((meta) => meta.povoId === povoId) ?? null
  );
}

export function temTextoCompletoPovo(povoId: string): boolean {
  return metaTextoCompletoPovo(povoId) !== null;
}

/** Minutos do texto completo (≈180 palavras/min, como na Biblioteca). */
export function minutosTextoCompletoPovo(povoId: string): number | null {
  const meta = metaTextoCompletoPovo(povoId);
  if (!meta) return null;
  return Math.max(1, Math.round(meta.palavras / 180));
}

/**
 * Cobertura calculada do registro: quantos povos têm texto
 * completo, sobre o total que quem chama conhece (a coleção da
 * Biblioteca ou o catálogo do módulo). Nenhum número fixo na tela.
 */
export function coberturaTextoCompletoPovos(totalPovos: number): {
  comTexto: number;
  total: number;
} {
  return { comTexto: POVOS_TEXTO_COMPLETO_METAS.length, total: totalPovos };
}

/**
 * Carrega o texto completo do povo (chunk próprio). Povo sem
 * metadado devolve null sem baixar nada; falha de chunk sobe como
 * erro para a tela mostrar "Tentar de novo" (falha nunca vira
 * ausência).
 */
export async function carregarTextoCompletoPovo(
  povoId: string,
): Promise<PovoTextoCompleto | null> {
  const carregar = CARREGADORES[povoId];
  if (!carregar || !temTextoCompletoPovo(povoId)) return null;
  const modulo = await carregar();
  return modulo.default;
}
