/**
 * Subtítulos de seção do texto bíblico (1.921 nos 66 livros).
 *
 * Fonte: os títulos de seção da Almeida Revista e Corrigida de 1911
 * (edição do Depósito das Escrituras Sagradas, Lisboa), texto em
 * domínio público, na transcrição do Project Gutenberg (eBook #62383).
 * A ortografia foi atualizada para a atual (ex.: "A creação do ceu…"
 * → "A criação do céu…") e os nomes bíblicos, para a forma usual;
 * o conteúdo dos títulos é o da edição de 1911. Nenhum subtítulo de
 * tradução protegida foi copiado ou consultado.
 *
 * Os dados ficam em um JSON por livro e são carregados sob demanda
 * (import dinâmico), para não pesar o carregamento inicial.
 */
export interface SectionHeading {
  chapter: number;
  verse: number;
  title: string;
}

const loaders = import.meta.glob<{ default: SectionHeading[] }>(
  '../data/sectionHeadings/*.json',
);

const cache = new Map<string, Promise<SectionHeading[]>>();

export function loadSectionHeadings(
  bookId: string,
): Promise<SectionHeading[]> {
  const cached = cache.get(bookId);
  if (cached) return cached;
  const loader = loaders[`../data/sectionHeadings/${bookId}.json`];
  const promise = loader
    ? loader()
        .then((mod) => mod.default ?? [])
        .catch(() => [])
    : Promise.resolve([]);
  cache.set(bookId, promise);
  return promise;
}

/** Subtítulos de um capítulo, indexados pelo versículo onde começam. */
export function headingsForChapter(
  headings: SectionHeading[],
  chapter: number,
): Map<number, string> {
  const map = new Map<number, string>();
  for (const heading of headings) {
    if (heading.chapter === chapter) map.set(heading.verse, heading.title);
  }
  return map;
}
