/**
 * Chave Exegética do capítulo — Léxico, Hermenêutica, Exegese e
 * Glossário, no arranjo dos prints de Genildo.
 *
 * Método (lotes por capítulo): o que a base já tem vem do Supabase em
 * tempo de leitura — tokens do interlinear do capítulo inteiro
 * (original, transliteração, morfologia, Strong), verbetes em
 * português e referências cruzadas. O que a base não alcança
 * (explicação do papel da palavra, observação estrutural,
 * hermenêutica por seção, interpretação central, aplicação e
 * glossário comentado) é conteúdo nosso, gerado por IA em lotes por
 * capítulo a partir dessas bases e guardado em
 * src/dalet/data/exegeticalKey/<bookId>-<capítulo>.json, carregado sob
 * demanda. Não é IA em tempo real (a IA do app não está ligada).
 *
 * Capítulo ainda sem lote: o painel cai para a Chave anterior (dados
 * reais do versículo em foco + estado honesto), sem inventar texto.
 *
 * Regras do lote: todo código Strong citado tem de existir nos tokens
 * do capítulo (conferido no interlinear local/Supabase); contagens e
 * versículos do Glossário são calculados dos tokens em tempo de
 * leitura, nunca escritos à mão no JSON; referências nos textos usam
 * [[cap:vers]] (mesmo livro) e [[bookId cap:vers|Rótulo]] (outro
 * livro), clicáveis no painel.
 */

export const EXEGETICAL_KEY_SEAL =
  'Conteúdo gerado por IA a partir das bases do Dalet · não revisado';

export interface ExegeticalKeyword {
  /** Código Strong conferido nos tokens do versículo (ex.: "G3056"). */
  code: string;
  /** Forma do lema no original (ex.: "λόγος"). */
  original: string;
  transliteration: string;
  /** Significado em português, curto (ex.: "palavra, Verbo"). */
  meaning: string;
  /** Explicação curta do papel da palavra neste versículo. */
  note: string;
}

export interface ExegeticalVerse {
  verse: number;
  /** Tradução nossa do versículo a partir do original (fiel, breve). */
  translation: string;
  keywords: ExegeticalKeyword[];
  /** Observação estrutural do versículo. */
  structure: string;
}

export interface ExegeticalSection {
  title: string;
  /** Rótulo do trecho, ex.: "vv. 1–18". */
  range: string;
  from: number;
  to: number;
  /** Gênero/tom: como a seção soa. */
  sounds: string;
  /** O que está acontecendo na seção. */
  happening: string;
  /** Ligação com outros textos, com referências [[...]] reais. */
  connections: string;
  /** Contexto histórico/cultural necessário. */
  context: string;
  /** Limites da leitura: o que o texto não diz / debates. */
  limits: string;
}

export interface ExegeticalGlossaryTerm {
  code: string;
  original: string;
  transliteration: string;
  meaning: string;
  explanation: string;
}

export interface ExegeticalChapter {
  bookId: string;
  chapter: number;
  lexico: { intro: string; verses: ExegeticalVerse[] };
  hermeneutica: { intro: string; sections: ExegeticalSection[] };
  exegese: { central: string[]; application: string[] };
  glossario: { intro: string; terms: ExegeticalGlossaryTerm[] };
}

const loaders = import.meta.glob<{ default: ExegeticalChapter }>(
  '../data/exegeticalKey/*.json',
);

const cache = new Map<string, Promise<ExegeticalChapter | null>>();

/** Capítulos que já têm a Chave completa (lotes concluídos), ex.: "joa-3". */
export const EXEGETICAL_KEY_COVERED: string[] = Object.keys(loaders)
  .map((path) => path.split('/').pop()?.replace('.json', '') ?? '')
  .filter(Boolean)
  .sort();

export function loadExegeticalKey(
  bookId: string,
  chapter: number,
): Promise<ExegeticalChapter | null> {
  const key = `${bookId}-${chapter}`;
  const cached = cache.get(key);
  if (cached) return cached;
  const loader = loaders[`../data/exegeticalKey/${key}.json`];
  const promise = loader
    ? loader()
        .then((mod) => mod.default ?? null)
        .catch(() => null)
    : Promise.resolve(null);
  cache.set(key, promise);
  return promise;
}
