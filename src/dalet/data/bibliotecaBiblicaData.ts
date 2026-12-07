import { BIBLICAL_BOOKS, type BiblicalBook, type BiblicalTestament } from './biblicalBooks';

export type BibliotecaCategoryId =
  | 'pentateuco'
  | 'historicos'
  | 'poeticos'
  | 'profetas-maiores'
  | 'profetas-menores'
  | 'evangelhos'
  | 'historia-igreja'
  | 'cartas-paulo'
  | 'cartas-gerais'
  | 'profecia';

export interface BibliotecaCategoryGroup {
  id: BibliotecaCategoryId;
  title: string;
  testament: BiblicalTestament;
  testamentLabel: string;
  description: string;
}

export interface BibliotecaBookEntry extends BiblicalBook {
  libraryCategoryId: BibliotecaCategoryId;
  libraryCategoryLabel: string;
  testamentLabel: string;
}

export const BIBLIOTECA_CATEGORIES: BibliotecaCategoryGroup[] = [
  // Antigo Testamento
  {
    id: 'pentateuco',
    title: 'Pentateuco',
    testament: 'AT',
    testamentLabel: 'Antigo Testamento',
    description: 'Os cinco primeiros livros da Escritura (Torá): criação, aliança, lei e formação de Israel.',
  },
  {
    id: 'historicos',
    title: 'Livros históricos',
    testament: 'AT',
    testamentLabel: 'Antigo Testamento',
    description: 'Narrativas da conquista de Canaã, período dos juízes, monarquia, exílio e retorno.',
  },
  {
    id: 'poeticos',
    title: 'Livros poéticos',
    testament: 'AT',
    testamentLabel: 'Antigo Testamento',
    description: 'Literatura sapiencial, hinos litúrgicos, provérbios e poesia hebraica.',
  },
  {
    id: 'profetas-maiores',
    title: 'Profetas maiores',
    testament: 'AT',
    testamentLabel: 'Antigo Testamento',
    description: 'Escritos proféticos extensos do período assírio, babilônico e exílico.',
  },
  {
    id: 'profetas-menores',
    title: 'Profetas menores',
    testament: 'AT',
    testamentLabel: 'Antigo Testamento',
    description: 'Coleção dos doze profetas com mensagens pré-exílicas, exílicas e pós-exílicas.',
  },

  // Novo Testamento
  {
    id: 'evangelhos',
    title: 'Evangelhos',
    testament: 'NT',
    testamentLabel: 'Novo Testamento',
    description: 'Relatos canônicos sobre o ministério, ensinamentos, morte e ressurreição de Jesus Cristo.',
  },
  {
    id: 'historia-igreja',
    title: 'História da Igreja',
    testament: 'NT',
    testamentLabel: 'Novo Testamento',
    description: 'Desenvolvimento e expansão apostólica da comunidade cristã no primeiro século.',
  },
  {
    id: 'cartas-paulo',
    title: 'Cartas de Paulo',
    testament: 'NT',
    testamentLabel: 'Novo Testamento',
    description: 'Epístolas paulinas endereçadas a igrejas e colaboradores pastorais.',
  },
  {
    id: 'cartas-gerais',
    title: 'Cartas gerais',
    testament: 'NT',
    testamentLabel: 'Novo Testamento',
    description: 'Epístolas dirigidas de modo amplo às comunidades cristãs dispersas.',
  },
  {
    id: 'profecia',
    title: 'Profecia',
    testament: 'NT',
    testamentLabel: 'Novo Testamento',
    description: 'Literatura apocalíptica e profética de encerramento do cânon do Novo Testamento.',
  },
];

const SOURCE_CATEGORY_TO_LIBRARY: Record<string, BibliotecaCategoryId> = {
  Pentateuco: 'pentateuco',
  Históricos: 'historicos',
  Poéticos: 'poeticos',
  'Profetas Maiores': 'profetas-maiores',
  'Profetas Menores': 'profetas-menores',
  Evangelhos: 'evangelhos',
  'História Apostólica': 'historia-igreja',
  'Epístolas Paulinas': 'cartas-paulo',
  'Epístolas Gerais': 'cartas-gerais',
  Apocalíptico: 'profecia',
};

const CATEGORY_MAP = new Map(BIBLIOTECA_CATEGORIES.map((cat) => [cat.id, cat]));

/**
 * Lista estrutural completa dos 66 livros mapeados nas 10 categorias da Biblioteca Bíblica.
 */
export const BIBLIOTECA_BOOKS: BibliotecaBookEntry[] = BIBLICAL_BOOKS.map((book) => {
  const catId = SOURCE_CATEGORY_TO_LIBRARY[book.category] ?? 'pentateuco';
  const cat = CATEGORY_MAP.get(catId)!;
  return {
    ...book,
    libraryCategoryId: cat.id,
    libraryCategoryLabel: cat.title,
    testamentLabel: cat.testamentLabel,
  };
});

export const TOTAL_BIBLICAL_CHAPTERS = BIBLIOTECA_BOOKS.reduce(
  (acc, book) => acc + book.chapters,
  0,
);
