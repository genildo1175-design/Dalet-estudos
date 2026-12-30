/**
 * Palavras de Jesus em cor (30 dez 2026, pedido de Genildo):
 * trechos marcados (\wj) da Bíblia Portuguesa Mundial
 * (eBible.org, domínio público declarado no pacote), Novo
 * Testamento inteiro — Evangelhos, Atos, citações nas cartas
 * (1Co 11:24-25, 2Co 12:9, 1Tm 5:18) e Apocalipse.
 * A base guarda, por versículo, onde cada trecho começa e
 * termina (fração do versículo na fonte); aqui o trecho é
 * pousado no texto ARC/CVC pelo mesmo ponto, ajustando o
 * começo para depois dos dois-pontos da introdução
 * ("disse-lhe: ...") quando eles estão logo antes.
 * Limite honesto: em versículo misto (narrador + fala) o
 * limite é aproximado pela fonte; casos discutidos seguem a
 * fonte (ex.: João 3:16-21 vem marcado como fala de Jesus).
 * Só carrega quando a opção está ligada e o livro é do NT.
 */
export type TrechosJesus = [number, number][];
type BaseJesus = Record<string, Record<string, Record<string, TrechosJesus>>>;

const EMPTY = new Set<number>();
const indicesCache = new Map<string, Set<number>>();
let basePromise: Promise<BaseJesus> | null = null;

export function carregarPalavrasJesus(): Promise<BaseJesus> {
  if (!basePromise) {
    basePromise = fetch('/dados/palavras-jesus-v1.json')
      .then((r) => (r.ok ? r.json() : {}))
      .catch(() => ({}));
  }
  return basePromise;
}

export function trechosDoCapitulo(
  base: BaseJesus,
  bookId: string,
  chapter: number,
): Record<string, TrechosJesus> {
  return base[bookId]?.[String(chapter)] ?? {};
}

/**
 * Índices das partes (split por espaços, como splitVerseWords)
 * que são fala de Jesus neste versículo.
 */
export function indicesPalavrasJesus(
  verseText: string,
  trechos: TrechosJesus | undefined,
): Set<number> {
  if (!trechos?.length || !verseText) return EMPTY;
  const cacheKey = `${verseText}|${JSON.stringify(trechos)}`;
  const cached = indicesCache.get(cacheKey);
  if (cached) return cached;
  const indices = new Set<number>();
  const parts = verseText.split(/(\s+)/);
  // posição (caractere) de cada parte
  const starts: number[] = [];
  let pos = 0;
  for (const part of parts) {
    starts.push(pos);
    pos += part.length;
  }
  const len = verseText.length;
  for (const [ini, fim] of trechos) {
    let startChar = ini * len;
    const endChar = fim >= 0.93 ? len : fim * len;
    // Ajuste: introdução com dois-pontos logo antes do começo
    // ("disse-lhe: Deixa...") — a fala começa depois deles.
    if (ini > 0.02) {
      const janelaInicio = Math.max(0, startChar - 30);
      const janela = verseText.slice(janelaInicio, startChar + 35);
      const colon = janela.indexOf(':');
      if (colon >= 0) {
        startChar = janelaInicio + colon + 1;
      }
    }
    parts.forEach((part, idx) => {
      if (/^\s+$/.test(part) || !part) return;
      const pStart = starts[idx];
      const pEnd = pStart + part.length;
      if (pEnd > startChar && pStart < endChar) indices.add(idx);
    });
  }
  indicesCache.set(cacheKey, indices);
  return indices;
}
