/**
 * Catálogo dos 66 livros — contrato do core (Lote 3 do isolamento).
 * Movido de `data/biblicalBooks.ts` como estava; o lugar antigo virou
 * reexportação temporária.
 */
export type BiblicalTestament = 'AT' | 'NT';

export interface BiblicalBook {
  id: string;
  order: number;
  name: string;
  abbr: string;
  testament: BiblicalTestament;
  category: string;
  chapters: number;
}

export interface DemoTranslationMode {
  id: string;
  label: string;
  shortLabel: string;
  description: string;
}

export interface DemoVerse {
  number: number;
  text: string;
  isDemo: true;
  crossRefHints: string[];
}

export interface ReaderVerse {
  number: number;
  text: string;
  isDemo?: boolean;
  translationCode?: string;
  crossRefHints: string[];
}

export type VerseHighlightTone =
  | 'none' | 'gold' | 'olive' | 'ivory' | 'slate'
  | 'amarelo-vivo' | 'verde-vivo' | 'azul-vivo' | 'rosa-vivo'
  | 'roxo-vivo' | 'laranja-vivo';

export const VERSE_HIGHLIGHT_OPTIONS: {
  id: VerseHighlightTone;
  label: string;
  swatchClass: string;
  surfaceClass: string;
}[] = [
  {
    id: 'none',
    label: 'Sem marcação',
    swatchClass: 'bg-[var(--dalet-surface)] border-[var(--dalet-border-strong)]',
    surfaceClass: '',
  },
  {
    id: 'gold',
    label: 'Dourado suave',
    swatchClass: 'bg-[#F4EBD0] border-[#C4A259] dark:bg-[#3A2F16] dark:border-[#C69B3A]',
    surfaceClass: 'bg-[#FBF6E6] dark:bg-[#2A2416]',
  },
  {
    id: 'olive',
    label: 'Oliva claro',
    swatchClass: 'bg-[#E5ECE0] border-[#7B916E] dark:bg-[#1E332D] dark:border-[#5FB2A3]',
    surfaceClass: 'bg-[#F1F5EE] dark:bg-[#1A2A25]',
  },
  {
    id: 'ivory',
    label: 'Âmbar marfim',
    swatchClass: 'bg-[#F3E5D8] border-[#C49A76] dark:bg-[#36261E] dark:border-[#B68259]',
    surfaceClass: 'bg-[#FAF2EB] dark:bg-[#291F19]',
  },
  {
    id: 'slate',
    label: 'Ardósia suave',
    swatchClass: 'bg-[#E6EAEF] border-[#8D99A8] dark:bg-[#202A36] dark:border-[#6A829E]',
    surfaceClass: 'bg-[#F2F5F8] dark:bg-[#1D252E]',
  },
  {
    id: 'amarelo-vivo',
    label: 'Amarelo vivo',
    swatchClass: 'bg-[#FFEA00] border-[#B8A600]',
    surfaceClass: 'bg-[#FFF59D]/70 dark:bg-[#5C5200]/55',
  },
  {
    id: 'verde-vivo',
    label: 'Verde vivo',
    swatchClass: 'bg-[#00C853] border-[#007A33]',
    surfaceClass: 'bg-[#B9F6CA]/70 dark:bg-[#14532D]/60',
  },
  {
    id: 'azul-vivo',
    label: 'Azul vivo',
    swatchClass: 'bg-[#2979FF] border-[#0D47A1]',
    surfaceClass: 'bg-[#BBDEFB]/75 dark:bg-[#1E3A5F]/65',
  },
  {
    id: 'rosa-vivo',
    label: 'Rosa vivo',
    swatchClass: 'bg-[#FF4081] border-[#AD1457]',
    surfaceClass: 'bg-[#F8BBD0]/75 dark:bg-[#5E2140]/65',
  },
  {
    id: 'roxo-vivo',
    label: 'Roxo vivo',
    swatchClass: 'bg-[#AA00FF] border-[#4A148C]',
    surfaceClass: 'bg-[#E1BEE7]/75 dark:bg-[#45235E]/65',
  },
  {
    id: 'laranja-vivo',
    label: 'Laranja vivo',
    swatchClass: 'bg-[#FF6D00] border-[#BF360C]',
    surfaceClass: 'bg-[#FFE0B2]/80 dark:bg-[#5E3400]/60',
  },
];

/**
 * Opções declaradas explicitamente como modos demonstrativos,
 * evitando inventar nomes de traduções bíblicas sem base conectada.
 */
export const DEMO_TRANSLATION_OPTIONS: DemoTranslationMode[] = [
  {
    id: 'demo-leitura',
    label: 'Texto Demonstrativo (Leitura)',
    shortLabel: 'DEMO-L',
    description: 'Estrutura visual de leitura contínua sem base bíblica conectada.',
  },
  {
    id: 'demo-estudo',
    label: 'Texto Demonstrativo (Estudo)',
    shortLabel: 'DEMO-E',
    description: 'Layout preparado para exibição com marcadores de estudo e referências.',
  },
  {
    id: 'demo-comparativo',
    label: 'Estrutura Comparativa (Demonstração)',
    shortLabel: 'DEMO-C',
    description: 'Reservado para seleção de traduções após integração da base textual.',
  },
];

/**
 * Catálogo canônico completo dos 66 livros bíblicos (39 AT + 27 NT).
 */
export const BIBLICAL_BOOKS: BiblicalBook[] = [
  // Antigo Testamento (39)
  { id: 'gen', order: 1, name: 'Gênesis', abbr: 'Gn', testament: 'AT', category: 'Pentateuco', chapters: 50 },
  { id: 'exo', order: 2, name: 'Êxodo', abbr: 'Êx', testament: 'AT', category: 'Pentateuco', chapters: 40 },
  { id: 'lev', order: 3, name: 'Levítico', abbr: 'Lv', testament: 'AT', category: 'Pentateuco', chapters: 27 },
  { id: 'num', order: 4, name: 'Números', abbr: 'Nm', testament: 'AT', category: 'Pentateuco', chapters: 36 },
  { id: 'deu', order: 5, name: 'Deuteronômio', abbr: 'Dt', testament: 'AT', category: 'Pentateuco', chapters: 34 },
  { id: 'jos', order: 6, name: 'Josué', abbr: 'Js', testament: 'AT', category: 'Históricos', chapters: 24 },
  { id: 'jui', order: 7, name: 'Juízes', abbr: 'Jz', testament: 'AT', category: 'Históricos', chapters: 21 },
  { id: 'rut', order: 8, name: 'Rute', abbr: 'Rt', testament: 'AT', category: 'Históricos', chapters: 4 },
  { id: '1sa', order: 9, name: '1 Samuel', abbr: '1Sm', testament: 'AT', category: 'Históricos', chapters: 31 },
  { id: '2sa', order: 10, name: '2 Samuel', abbr: '2Sm', testament: 'AT', category: 'Históricos', chapters: 24 },
  { id: '1re', order: 11, name: '1 Reis', abbr: '1Rs', testament: 'AT', category: 'Históricos', chapters: 22 },
  { id: '2re', order: 12, name: '2 Reis', abbr: '2Rs', testament: 'AT', category: 'Históricos', chapters: 25 },
  { id: '1cr', order: 13, name: '1 Crônicas', abbr: '1Cr', testament: 'AT', category: 'Históricos', chapters: 29 },
  { id: '2cr', order: 14, name: '2 Crônicas', abbr: '2Cr', testament: 'AT', category: 'Históricos', chapters: 36 },
  { id: 'esd', order: 15, name: 'Esdras', abbr: 'Ed', testament: 'AT', category: 'Históricos', chapters: 10 },
  { id: 'nee', order: 16, name: 'Neemias', abbr: 'Ne', testament: 'AT', category: 'Históricos', chapters: 13 },
  { id: 'est', order: 17, name: 'Ester', abbr: 'Et', testament: 'AT', category: 'Históricos', chapters: 10 },
  { id: 'jo', order: 18, name: 'Jó', abbr: 'Jó', testament: 'AT', category: 'Poéticos', chapters: 42 },
  { id: 'sal', order: 19, name: 'Salmos', abbr: 'Sl', testament: 'AT', category: 'Poéticos', chapters: 150 },
  { id: 'pro', order: 20, name: 'Provérbios', abbr: 'Pv', testament: 'AT', category: 'Poéticos', chapters: 31 },
  { id: 'ecl', order: 21, name: 'Eclesiastes', abbr: 'Ec', testament: 'AT', category: 'Poéticos', chapters: 12 },
  { id: 'can', order: 22, name: 'Cantares', abbr: 'Ct', testament: 'AT', category: 'Poéticos', chapters: 8 },
  { id: 'isa', order: 23, name: 'Isaías', abbr: 'Is', testament: 'AT', category: 'Profetas Maiores', chapters: 66 },
  { id: 'jer', order: 24, name: 'Jeremias', abbr: 'Jr', testament: 'AT', category: 'Profetas Maiores', chapters: 52 },
  { id: 'lam', order: 25, name: 'Lamentações', abbr: 'Lm', testament: 'AT', category: 'Profetas Maiores', chapters: 5 },
  { id: 'eze', order: 26, name: 'Ezequiel', abbr: 'Ez', testament: 'AT', category: 'Profetas Maiores', chapters: 48 },
  { id: 'dan', order: 27, name: 'Daniel', abbr: 'Dn', testament: 'AT', category: 'Profetas Maiores', chapters: 12 },
  { id: 'ose', order: 28, name: 'Oséias', abbr: 'Os', testament: 'AT', category: 'Profetas Menores', chapters: 14 },
  { id: 'joe', order: 29, name: 'Joel', abbr: 'Jl', testament: 'AT', category: 'Profetas Menores', chapters: 3 },
  { id: 'amo', order: 30, name: 'Amós', abbr: 'Am', testament: 'AT', category: 'Profetas Menores', chapters: 9 },
  { id: 'oba', order: 31, name: 'Obadias', abbr: 'Ob', testament: 'AT', category: 'Profetas Menores', chapters: 1 },
  { id: 'jon', order: 32, name: 'Jonas', abbr: 'Jn', testament: 'AT', category: 'Profetas Menores', chapters: 4 },
  { id: 'miq', order: 33, name: 'Miquéias', abbr: 'Mq', testament: 'AT', category: 'Profetas Menores', chapters: 7 },
  { id: 'nau', order: 34, name: 'Naum', abbr: 'Na', testament: 'AT', category: 'Profetas Menores', chapters: 3 },
  { id: 'hab', order: 35, name: 'Habacuque', abbr: 'Hc', testament: 'AT', category: 'Profetas Menores', chapters: 3 },
  { id: 'sof', order: 36, name: 'Sofonias', abbr: 'Sf', testament: 'AT', category: 'Profetas Menores', chapters: 3 },
  { id: 'age', order: 37, name: 'Ageu', abbr: 'Ag', testament: 'AT', category: 'Profetas Menores', chapters: 2 },
  { id: 'zac', order: 38, name: 'Zacarias', abbr: 'Zc', testament: 'AT', category: 'Profetas Menores', chapters: 14 },
  { id: 'mal', order: 39, name: 'Malaquias', abbr: 'Ml', testament: 'AT', category: 'Profetas Menores', chapters: 4 },

  // Novo Testamento (27)
  { id: 'mat', order: 40, name: 'Mateus', abbr: 'Mt', testament: 'NT', category: 'Evangelhos', chapters: 28 },
  { id: 'mar', order: 41, name: 'Marcos', abbr: 'Mc', testament: 'NT', category: 'Evangelhos', chapters: 16 },
  { id: 'luc', order: 42, name: 'Lucas', abbr: 'Lc', testament: 'NT', category: 'Evangelhos', chapters: 24 },
  { id: 'joa', order: 43, name: 'João', abbr: 'Jo', testament: 'NT', category: 'Evangelhos', chapters: 21 },
  { id: 'ato', order: 44, name: 'Atos', abbr: 'At', testament: 'NT', category: 'História Apostólica', chapters: 28 },
  { id: 'rom', order: 45, name: 'Romanos', abbr: 'Rm', testament: 'NT', category: 'Epístolas Paulinas', chapters: 16 },
  { id: '1co', order: 46, name: '1 Coríntios', abbr: '1Co', testament: 'NT', category: 'Epístolas Paulinas', chapters: 16 },
  { id: '2co', order: 47, name: '2 Coríntios', abbr: '2Co', testament: 'NT', category: 'Epístolas Paulinas', chapters: 13 },
  { id: 'gal', order: 48, name: 'Gálatas', abbr: 'Gl', testament: 'NT', category: 'Epístolas Paulinas', chapters: 6 },
  { id: 'efe', order: 49, name: 'Efésios', abbr: 'Ef', testament: 'NT', category: 'Epístolas Paulinas', chapters: 6 },
  { id: 'fil', order: 50, name: 'Filipenses', abbr: 'Fp', testament: 'NT', category: 'Epístolas Paulinas', chapters: 4 },
  { id: 'col', order: 51, name: 'Colossenses', abbr: 'Cl', testament: 'NT', category: 'Epístolas Paulinas', chapters: 4 },
  { id: '1te', order: 52, name: '1 Tessalonicenses', abbr: '1Ts', testament: 'NT', category: 'Epístolas Paulinas', chapters: 5 },
  { id: '2te', order: 53, name: '2 Tessalonicenses', abbr: '2Ts', testament: 'NT', category: 'Epístolas Paulinas', chapters: 3 },
  { id: '1ti', order: 54, name: '1 Timóteo', abbr: '1Tm', testament: 'NT', category: 'Epístolas Paulinas', chapters: 6 },
  { id: '2ti', order: 55, name: '2 Timóteo', abbr: '2Tm', testament: 'NT', category: 'Epístolas Paulinas', chapters: 4 },
  { id: 'tit', order: 56, name: 'Tito', abbr: 'Tt', testament: 'NT', category: 'Epístolas Paulinas', chapters: 3 },
  { id: 'flm', order: 57, name: 'Filemom', abbr: 'Fm', testament: 'NT', category: 'Epístolas Paulinas', chapters: 1 },
  { id: 'heb', order: 58, name: 'Hebreus', abbr: 'Hb', testament: 'NT', category: 'Epístolas Gerais', chapters: 13 },
  { id: 'tia', order: 59, name: 'Tiago', abbr: 'Tg', testament: 'NT', category: 'Epístolas Gerais', chapters: 5 },
  { id: '1pe', order: 60, name: '1 Pedro', abbr: '1Pe', testament: 'NT', category: 'Epístolas Gerais', chapters: 5 },
  { id: '2pe', order: 61, name: '2 Pedro', abbr: '2Pe', testament: 'NT', category: 'Epístolas Gerais', chapters: 3 },
  { id: '1jo', order: 62, name: '1 João', abbr: '1Jo', testament: 'NT', category: 'Epístolas Gerais', chapters: 5 },
  { id: '2jo', order: 63, name: '2 João', abbr: '2Jo', testament: 'NT', category: 'Epístolas Gerais', chapters: 1 },
  { id: '3jo', order: 64, name: '3 João', abbr: '3Jo', testament: 'NT', category: 'Epístolas Gerais', chapters: 1 },
  { id: 'jud', order: 65, name: 'Judas', abbr: 'Jd', testament: 'NT', category: 'Epístolas Gerais', chapters: 1 },
  { id: 'apo', order: 66, name: 'Apocalipse', abbr: 'Ap', testament: 'NT', category: 'Apocalíptico', chapters: 22 },
];

/**
 * Gera versículos claramente identificados como estrutura demonstrativa
 * enquanto a base bíblica oficial não está conectada.
 */
export function buildDemonstrativeChapterVerses(
  book: BiblicalBook,
  chapter: number,
  editionId: string,
): DemoVerse[] {
  const edition =
    DEMO_TRANSLATION_OPTIONS.find((item) => item.id === editionId) ??
    DEMO_TRANSLATION_OPTIONS[0];
  const originalLanguage = book.testament === 'AT' ? 'hebraico' : 'grego';
  const count = 12;

  return Array.from({ length: count }, (_, idx) => {
    const number = idx + 1;
    return {
      number,
      isDemo: true,
      text: `[Demonstração · ${book.name} ${chapter}:${number} · ${edition.shortLabel}] Espaço reservado para exibição integral do texto bíblico correspondente após a conexão da base textual. Selecione este bloco para testar marcação colorida, favoritos, anotações e ações contextuais (${originalLanguage}, Strong e exegese).`,
      crossRefHints: [
        `Estrutura de referência cruzada demonstrativa para ${book.abbr} ${chapter}:${number}`,
        `Paralelo contextual preparado para integração com o acervo canônico`,
      ],
    };
  });
}
