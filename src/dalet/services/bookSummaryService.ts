/**
 * Resumo do livro em três módulos (Essencial, Aprofundado, Estudo).
 *
 * Conteúdo redigido por IA em lotes por livro, a partir dos subtítulos
 * de seção da Almeida de 1911 (domínio público) e das bases do Dalet
 * (ficha do livro, interlinear/Strong, comentários clássicos, Atlas).
 * Não é chamada de IA em tempo real: cada livro coberto é um JSON em
 * src/dalet/data/bookSummary/<bookId>.json, carregado sob demanda.
 * Livro sem JSON ainda mostra estado honesto "em preparação" e, no
 * Essencial, a lista real dos subtítulos do livro.
 *
 * Referências dentro dos textos usam a marcação [[cap:vers]] para o
 * próprio livro e [[bookId cap:vers|Rótulo]] para outro livro; a tela
 * as transforma em botões que abrem o Leitor na passagem.
 */

export const BOOK_SUMMARY_SEAL =
  'Conteúdo gerado por IA a partir dos subtítulos da Almeida de 1911 e das bases do Dalet · não revisado';

export interface BookSummaryStructureBlock {
  label: string;
  from: number;
  to: number;
  color: string;
}

export interface BookSummarySection {
  chapter: number;
  verse: number;
  summary: string;
}

export interface BookSummaryPart {
  title: string;
  range: string;
  sections: BookSummarySection[];
}

export type BookSummaryBlock =
  | { type: 'heading'; kicker?: string; title: string; id?: string }
  | { type: 'paragraph'; text: string }
  | { type: 'list'; items: { title?: string; text: string }[] }
  | {
      type: 'map';
      lat: number;
      lon: number;
      zoom: number;
      mapId: string;
      label: string;
      caption: string;
    }
  | {
      type: 'image';
      file: string;
      alt: string;
      caption: string;
      credit: string;
    }
  | {
      type: 'keywords';
      items: {
        code: string;
        original: string;
        transliteration: string;
        meaning: string;
        note: string;
      }[];
    }
  | { type: 'questions'; items: string[] };

export interface BookSummary {
  bookId: string;
  oneLine: string;
  structure: BookSummaryStructureBlock[];
  essencial: { intro: string; parts: BookSummaryPart[] };
  aprofundado: { intro: string; blocks: BookSummaryBlock[] };
  estudo: { intro: string; blocks: BookSummaryBlock[] };
}

const loaders = import.meta.glob<{ default: BookSummary }>(
  '../data/bookSummary/*.json',
);

const cache = new Map<string, Promise<BookSummary | null>>();

/** Livros que já têm os três módulos escritos (lotes concluídos). */
export const BOOK_SUMMARY_COVERED: string[] = Object.keys(loaders)
  .map((path) => path.split('/').pop()?.replace('.json', '') ?? '')
  .filter(Boolean)
  .sort();

export function loadBookSummary(
  bookId: string,
): Promise<BookSummary | null> {
  const cached = cache.get(bookId);
  if (cached) return cached;
  const loader = loaders[`../data/bookSummary/${bookId}.json`];
  const promise = loader
    ? loader()
        .then((mod) => mod.default ?? null)
        .catch(() => null)
    : Promise.resolve(null);
  cache.set(bookId, promise);
  return promise;
}

/** Tempo de leitura estimado, contado das palavras reais do módulo. */
export function readingMinutes(texts: string[]): number {
  const words = texts
    .join(' ')
    .replace(/\[\[[^\]]*\]\]/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 180));
}

export function summaryModuleTexts(
  summary: BookSummary,
  module: 'essencial' | 'aprofundado' | 'estudo',
): string[] {
  if (module === 'essencial') {
    return [
      summary.oneLine,
      summary.essencial.intro,
      ...summary.essencial.parts.flatMap((part) => [
        part.title,
        ...part.sections.map((section) => section.summary),
      ]),
    ];
  }
  const data = summary[module];
  return [
    data.intro,
    ...data.blocks.flatMap((block) => {
      switch (block.type) {
        case 'heading':
          return [block.title];
        case 'paragraph':
          return [block.text];
        case 'list':
          return block.items.map((item) => `${item.title ?? ''} ${item.text}`);
        case 'keywords':
          return block.items.map((item) => `${item.meaning} ${item.note}`);
        case 'questions':
          return block.items;
        default:
          return [block.caption];
      }
    }),
  ];
}
