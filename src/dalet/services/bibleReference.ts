/**
 * Reconhecimento leve de referências bíblicas ("Romanos 8:1", "Gn 1:1").
 *
 * Fonte única desta lógica: a casca (DaletShell) importa daqui para não
 * arrastar a busca avançada inteira para o pacote inicial, e
 * advancedSearchService reexporta parseBibleReference daqui para os
 * demais importadores continuarem iguais.
 *
 * A tabela abaixo é só o necessário para reconhecer a referência
 * (id, nome e abreviação dos 66 livros, na ordem canônica — a ordem
 * desempata buscas) e espelha o catálogo completo em
 * data/biblicalBooks.ts. Se nome ou abreviação mudar lá, atualizar aqui.
 */
const BOOK_REFERENCE_NAMES: ReadonlyArray<
  readonly [id: string, name: string, abbr: string]
> = [
  ['gen', 'Gênesis', 'Gn'],
  ['exo', 'Êxodo', 'Êx'],
  ['lev', 'Levítico', 'Lv'],
  ['num', 'Números', 'Nm'],
  ['deu', 'Deuteronômio', 'Dt'],
  ['jos', 'Josué', 'Js'],
  ['jui', 'Juízes', 'Jz'],
  ['rut', 'Rute', 'Rt'],
  ['1sa', '1 Samuel', '1Sm'],
  ['2sa', '2 Samuel', '2Sm'],
  ['1re', '1 Reis', '1Rs'],
  ['2re', '2 Reis', '2Rs'],
  ['1cr', '1 Crônicas', '1Cr'],
  ['2cr', '2 Crônicas', '2Cr'],
  ['esd', 'Esdras', 'Ed'],
  ['nee', 'Neemias', 'Ne'],
  ['est', 'Ester', 'Et'],
  ['jo', 'Jó', 'Jó'],
  ['sal', 'Salmos', 'Sl'],
  ['pro', 'Provérbios', 'Pv'],
  ['ecl', 'Eclesiastes', 'Ec'],
  ['can', 'Cantares', 'Ct'],
  ['isa', 'Isaías', 'Is'],
  ['jer', 'Jeremias', 'Jr'],
  ['lam', 'Lamentações', 'Lm'],
  ['eze', 'Ezequiel', 'Ez'],
  ['dan', 'Daniel', 'Dn'],
  ['ose', 'Oséias', 'Os'],
  ['joe', 'Joel', 'Jl'],
  ['amo', 'Amós', 'Am'],
  ['oba', 'Obadias', 'Ob'],
  ['jon', 'Jonas', 'Jn'],
  ['miq', 'Miquéias', 'Mq'],
  ['nau', 'Naum', 'Na'],
  ['hab', 'Habacuque', 'Hc'],
  ['sof', 'Sofonias', 'Sf'],
  ['age', 'Ageu', 'Ag'],
  ['zac', 'Zacarias', 'Zc'],
  ['mal', 'Malaquias', 'Ml'],
  ['mat', 'Mateus', 'Mt'],
  ['mar', 'Marcos', 'Mc'],
  ['luc', 'Lucas', 'Lc'],
  ['joa', 'João', 'Jo'],
  ['ato', 'Atos', 'At'],
  ['rom', 'Romanos', 'Rm'],
  ['1co', '1 Coríntios', '1Co'],
  ['2co', '2 Coríntios', '2Co'],
  ['gal', 'Gálatas', 'Gl'],
  ['efe', 'Efésios', 'Ef'],
  ['fil', 'Filipenses', 'Fp'],
  ['col', 'Colossenses', 'Cl'],
  ['1te', '1 Tessalonicenses', '1Ts'],
  ['2te', '2 Tessalonicenses', '2Ts'],
  ['1ti', '1 Timóteo', '1Tm'],
  ['2ti', '2 Timóteo', '2Tm'],
  ['tit', 'Tito', 'Tt'],
  ['flm', 'Filemom', 'Fm'],
  ['heb', 'Hebreus', 'Hb'],
  ['tia', 'Tiago', 'Tg'],
  ['1pe', '1 Pedro', '1Pe'],
  ['2pe', '2 Pedro', '2Pe'],
  ['1jo', '1 João', '1Jo'],
  ['2jo', '2 João', '2Jo'],
  ['3jo', '3 João', '3Jo'],
  ['jud', 'Judas', 'Jd'],
  ['apo', 'Apocalipse', 'Ap'],
];

function normalizeBookText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export interface ParsedBibleReference {
  bookId: string;
  chapter: number | null;
  verse: number | null;
  /** Texto que sobrou depois de livro + capítulo + versículo. */
  rest: string;
}

/**
 * Parser simples de referências em português ("Romanos 8:1", "Gn 1:1",
 * "1 João 5:6", "Salmos 23"). Aceita nome completo ou abreviação dos
 * 66 livros. Retorna null quando não reconhece livro ou referência.
 */
export function parseBibleReference(input: string): ParsedBibleReference | null {
  const raw = input.trim();
  if (!raw) return null;

  const match = raw.match(/^(.+?)\s+(\d+)(?::(\d+))?\s*(.*)$/);
  if (match) {
    const book = findBookByName(match[1]);
    if (book) {
      return {
        bookId: book.id,
        chapter: Number(match[2]),
        verse: match[3] ? Number(match[3]) : null,
        rest: (match[4] ?? '').trim(),
      };
    }
    return null;
  }

  // Só o nome do livro ("Isaías", "Gn").
  const bookOnly = findBookByName(raw);
  if (bookOnly) {
    return { bookId: bookOnly.id, chapter: null, verse: null, rest: '' };
  }
  return null;
}

function findBookByName(name: string): { id: string } | undefined {
  const raw = name.trim().toLowerCase();
  const wanted = normalizeBookText(name);
  const wantedFlat = wanted.replace(/\s+/g, '');
  const matches = (candidate: string): boolean =>
    candidate === wanted || candidate.replace(/\s+/g, '') === wantedFlat;

  // Ordem importa: "Jo" é João e "Jó" é Jó — sem acento os dois viram
  // "jo" e colidem. Por isso: 1º nome exato COM acento, 2º abreviação
  // exata COM acento, 3º nome sem acento, 4º abreviação sem acento.
  const byNameExact = BOOK_REFERENCE_NAMES.find(
    (book) => book[1].toLowerCase() === raw,
  );
  if (byNameExact) return { id: byNameExact[0] };
  const byAbbrExact = BOOK_REFERENCE_NAMES.find(
    (book) => book[2].toLowerCase() === raw,
  );
  if (byAbbrExact) return { id: byAbbrExact[0] };
  const byName = BOOK_REFERENCE_NAMES.find((book) =>
    matches(normalizeBookText(book[1])),
  );
  if (byName) return { id: byName[0] };
  const byAbbr = BOOK_REFERENCE_NAMES.find((book) =>
    matches(normalizeBookText(book[2])),
  );
  return byAbbr ? { id: byAbbr[0] } : undefined;
}

/**
 * Separa um prefixo de livro no início da consulta ("Isaías ..." ->
 * {bookId, rest}). Usado pelas ferramentas 'livro' e 'capitulo' da
 * busca avançada.
 */
export function splitBookPrefix(
  query: string,
): { bookId: string; rest: string } | null {
  const raw = query.trim();
  const normalized = normalizeBookText(query);
  const sorted = [...BOOK_REFERENCE_NAMES].sort(
    (a, b) => normalizeBookText(b[1]).length - normalizeBookText(a[1]).length,
  );
  // 1ª passada: com acento ("Jó" é Jó, "Jo" é João).
  for (const book of sorted) {
    for (const candidate of [book[1], book[2]]) {
      const lower = raw.toLowerCase();
      const candLower = candidate.toLowerCase();
      if (lower === candLower) return { bookId: book[0], rest: '' };
      if (lower.startsWith(`${candLower} `)) {
        return { bookId: book[0], rest: raw.slice(candidate.length).trim() };
      }
    }
  }
  // 2ª passada: sem acento.
  for (const book of sorted) {
    for (const candidate of [book[1], book[2]]) {
      const prefix = normalizeBookText(candidate);
      if (normalized === prefix) return { bookId: book[0], rest: '' };
      if (normalized.startsWith(`${prefix} `)) {
        const words = prefix.split(' ').length;
        return {
          bookId: book[0],
          rest: raw.split(/\s+/).slice(words).join(' ').trim(),
        };
      }
    }
  }
  return null;
}
