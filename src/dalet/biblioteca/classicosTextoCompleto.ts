/**
 * Clássicos da fé em texto completo (22 dez 2026, LOCAL).
 *
 * Registro leve: metadados das leituras de Clássicos da fé que já
 * têm texto completo traduzido além do resumo de 1 minuto. O texto
 * de cada obra mora em arquivo próprio (./classicos/*.ts) e só
 * baixa ao abrir a leitura — mesmo desenho de notasMackintosh.ts.
 * Importar este registro NÃO baixa texto nenhum.
 *
 * Cobertura honesta: Andrew Murray, "Abide in Christ" (1882),
 * meditações 1–16 de 31 (lotes 1–2). As meditações 17–31 chegam em
 * lotes seguintes, com aprovação de Genildo. O resumo atual fica
 * como aba Resumo; o texto completo entra ao lado, na aba Texto
 * completo, declarando que a obra ainda não está inteira.
 *
 * Fonte: edição Fleming H. Revell (Chicago/Nova York/Toronto,
 * 1895), original em domínio público, texto via Internet
 * Archive. Andrew Murray (1828–1917) morreu há mais de 70 anos:
 * original livre também no Brasil. Tradução nossa por IA, não
 * revisada; nenhuma tradução portuguesa moderna foi consultada.
 * Murray escreve na tradição devocional reformada de santidade
 * (vida de permanência e entrega total a Cristo).
 */

export interface ClassicoTextoCompletoMeta {
  /** Id do item em classicSermonsStudies.ts. */
  fonteId: string;
  /** Cobertura declarada na tela, ex.: "Meditações 1–16 de 31". */
  cobertura: string;
  /** Palavras reais do texto completo (abertura + partes + fecho). */
  palavras: number;
  /** Selo visível na aba completa, uma vez só. */
  selo: string;
  /** Crédito com obra/autor/fonte, uma vez só. */
  credito: string;
}

export interface ClassicoTextoCompletoParte {
  titulo: string;
  paragrafos: string[];
  citacao?: string;
}

export interface ClassicoTextoCompleto {
  abertura: string;
  partes: ClassicoTextoCompletoParte[];
  conclusao: string;
}

export const CLASSICOS_TEXTO_COMPLETO_METAS: ClassicoTextoCompletoMeta[] = [
  {
    fonteId: 'murray-permanecer-cristo',
    cobertura: 'Meditações 1–16 de 31',
    palavras: 27054,
    selo: 'Tradução por IA · não revisada',
    credito:
      'Andrew Murray (1828–1917), “Abide in Christ: Thoughts on the Blessed Life of Fellowship with the Son of God” (1882), edição Fleming H. Revell, 1895. Original em domínio público, texto via Internet Archive. Tradução nossa a partir do original inglês; nenhuma tradução portuguesa moderna foi consultada. Murray escreve na tradição devocional reformada de santidade: a vida cristã como permanência e entrega total a Cristo.',
  },
];

const CARREGADORES: Record<
  string,
  () => Promise<{ default: ClassicoTextoCompleto }>
> = {
  'murray-permanecer-cristo': () => import('./classicos/murrayPermanecer'),
};

export function metaTextoCompletoClassico(
  fonteId: string,
): ClassicoTextoCompletoMeta | null {
  return (
    CLASSICOS_TEXTO_COMPLETO_METAS.find((m) => m.fonteId === fonteId) ?? null
  );
}

export function temTextoCompletoClassico(fonteId: string): boolean {
  return metaTextoCompletoClassico(fonteId) !== null;
}

/** Minutos do texto completo (≈180 palavras/min), ou null. */
export function minutosTextoCompletoClassico(
  fonteId: string,
): number | null {
  const meta = metaTextoCompletoClassico(fonteId);
  if (!meta || meta.palavras <= 0) return null;
  return Math.max(1, Math.round(meta.palavras / 180));
}

export async function carregarTextoCompletoClassico(
  fonteId: string,
): Promise<ClassicoTextoCompleto | null> {
  const carregar = CARREGADORES[fonteId];
  if (!carregar) return null;
  const modulo = await carregar();
  return modulo.default;
}
