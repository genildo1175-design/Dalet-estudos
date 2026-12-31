/**
 * História dos Hebreus (Flávio Josefo) — contrato e ligações
 * (30 dez 2026). O texto mora no servidor, dividido por livro
 * (public/dados/josefo/), e só baixa ao abrir Josefo na
 * Biblioteca ou ao abrir a fonte Josefo no painel Comentários
 * do Leitor; nada entra no pacote inicial.
 *
 * Fonte: William Whiston, 1737, domínio público (Project
 * Gutenberg nº 2848). A tradução brasileira da CPAD nunca é
 * copiada nem consultada. Português nosso por IA, com selo.
 * Josefo é fonte histórica, não Escritura: o selo curto vai
 * onde ele aparece, e ele NÃO entra no catálogo dos
 * comentaristas clássicos (9 autores/604 seções intactos).
 *
 * Cobertura honesta de hoje: Antiguidades, Livros I a VI
 * completos (22 + 16 + 15 + 8 + 11 + 14 capítulos,
 * 81 + 76 + 79 + 87 + 98 + 83 seções) em português e inglês,
 * ligados de Gênesis a 1 Samuel. Os demais livros das
 * Antiguidades (VII–XX) e a Guerra Judaica ainda
 * não estão no aparelho e a tela declara isso, sem prometer
 * o que falta.
 */
import { carregarDadosServidor } from './dadosServidor';

export const JOSEFO_AUTOR_ID = 'flavio-josefo';
export const JOSEFO_ARQUIVO_PT = 'josefo/antiguidades-livro01-pt-v1.json';
export const JOSEFO_ARQUIVO_EN = 'josefo/antiguidades-livro01-en-v1.json';
export const JOSEFO_ARQUIVO_LIVRO02_PT = 'josefo/antiguidades-livro02-pt-v1.json';
export const JOSEFO_ARQUIVO_LIVRO02_EN = 'josefo/antiguidades-livro02-en-v1.json';
export const JOSEFO_ARQUIVO_LIVRO03_PT = 'josefo/antiguidades-livro03-pt-v1.json';
export const JOSEFO_ARQUIVO_LIVRO03_EN = 'josefo/antiguidades-livro03-en-v1.json';
export const JOSEFO_ARQUIVO_LIVRO04_PT = 'josefo/antiguidades-livro04-pt-v1.json';
export const JOSEFO_ARQUIVO_LIVRO04_EN = 'josefo/antiguidades-livro04-en-v1.json';
export const JOSEFO_ARQUIVO_LIVRO05_PT = 'josefo/antiguidades-livro05-pt-v1.json';
export const JOSEFO_ARQUIVO_LIVRO05_EN = 'josefo/antiguidades-livro05-en-v1.json';
export const JOSEFO_ARQUIVO_LIVRO06_PT = 'josefo/antiguidades-livro06-pt-v1.json';
export const JOSEFO_ARQUIVO_LIVRO06_EN = 'josefo/antiguidades-livro06-en-v1.json';

/** Livros das Antiguidades já no servidor, um arquivo por
 * livro e idioma; só baixa o livro aberto. */
export const JOSEFO_LIVROS = [
  { numero: 1, rotulo: 'Livro I', capitulos: 22, arquivoPt: JOSEFO_ARQUIVO_PT, arquivoEn: JOSEFO_ARQUIVO_EN },
  { numero: 2, rotulo: 'Livro II', capitulos: 16, arquivoPt: JOSEFO_ARQUIVO_LIVRO02_PT, arquivoEn: JOSEFO_ARQUIVO_LIVRO02_EN },
  { numero: 3, rotulo: 'Livro III', capitulos: 15, arquivoPt: JOSEFO_ARQUIVO_LIVRO03_PT, arquivoEn: JOSEFO_ARQUIVO_LIVRO03_EN },
  { numero: 4, rotulo: 'Livro IV', capitulos: 8, arquivoPt: JOSEFO_ARQUIVO_LIVRO04_PT, arquivoEn: JOSEFO_ARQUIVO_LIVRO04_EN },
  { numero: 5, rotulo: 'Livro V', capitulos: 11, arquivoPt: JOSEFO_ARQUIVO_LIVRO05_PT, arquivoEn: JOSEFO_ARQUIVO_LIVRO05_EN },
  { numero: 6, rotulo: 'Livro VI', capitulos: 14, arquivoPt: JOSEFO_ARQUIVO_LIVRO06_PT, arquivoEn: JOSEFO_ARQUIVO_LIVRO06_EN },
] as const;

export function josefoArquivo(idioma: 'pt' | 'en', livroNumero: number): string {
  const livro = JOSEFO_LIVROS.find((l) => l.numero === livroNumero) ?? JOSEFO_LIVROS[0];
  return idioma === 'pt' ? livro.arquivoPt : livro.arquivoEn;
}
export const JOSEFO_SELO =
  'Fonte histórica · não faz parte do cânon · tradução gerada por IA · não revisada';
export const JOSEFO_CREDITO =
  'Flávio Josefo (séc. I) · Antiguidades Judaicas · a partir de William Whiston, 1737, domínio público';

export interface JosefoReferencia {
  bookId: string;
  chapter: number;
  verseStart: number;
  verseEnd: number;
  rotulo: string;
}

export interface JosefoSecao {
  /** Número da seção (§) dentro do capítulo. */
  n: number;
  t: string;
  referencias: JosefoReferencia[];
}

export interface JosefoCapitulo {
  capitulo: number;
  subtitulo?: string;
  referenciasBiblicas: string[];
  /** Seções (§) do capítulo, no mesmo formato de leitura dos
   * Textos antigos (n + t), com as referências ligadas. */
  versiculos: JosefoSecao[];
}

export interface JosefoLivro {
  livro: 'josefo';
  autor: string;
  obra: string;
  livroNumero: number;
  titulo: string;
  idioma: 'pt' | 'en';
  capitulosTraduzidos: number[];
  capitulosDisponiveis: number[];
  capitulosTotal: number;
  capitulos: JosefoCapitulo[];
}

export function validarJosefo(dados: unknown): dados is JosefoLivro {
  if (!dados || typeof dados !== 'object') return false;
  const d = dados as JosefoLivro;
  return (
    d.livro === 'josefo' &&
    (d.idioma === 'pt' || d.idioma === 'en') &&
    Array.isArray(d.capitulosDisponiveis) &&
    Array.isArray(d.capitulos) &&
    d.capitulos.every(
      (c) =>
        typeof c?.capitulo === 'number' &&
        Array.isArray(c.versiculos) &&
        c.versiculos.every(
          (s) =>
            typeof s?.n === 'number' &&
            typeof s.t === 'string' &&
            s.t.length > 0 &&
            Array.isArray(s.referencias),
        ),
    )
  );
}

export function carregarJosefo(
  idioma: 'pt' | 'en',
  livroNumero = 1,
): Promise<JosefoLivro> {
  return carregarDadosServidor(josefoArquivo(idioma, livroNumero), validarJosefo);
}

/**
 * Índice leve de ligações passagem → seção de Josefo. Pequeno
 * de propósito (só referências, sem texto): é o que permite ao
 * painel Comentários saber, sem baixar o livro, que Josefo
 * fala desta passagem. Cada entrada espelha as `referencias`
 * declaradas no arquivo de dados — a prova scripts/check-josefo.ts
 * confere os dois lados um contra o outro.
 */
export interface JosefoLigacao {
  bookId: string;
  chapter: number;
  verseStart: number;
  verseEnd: number;
  /** Antiguidades, livro e capítulo de Josefo. */
  livroNumero: number;
  capitulo: number;
  secao: number;
  rotulo: string;
}

export const JOSEFO_LIGACOES: JosefoLigacao[] = [
  { bookId: 'gen', chapter: 1, verseStart: 1, verseEnd: 31, livroNumero: 1, capitulo: 1, secao: 1, rotulo: 'Antiguidades I.1 §1' },
  { bookId: 'gen', chapter: 2, verseStart: 1, verseEnd: 3, livroNumero: 1, capitulo: 1, secao: 1, rotulo: 'Antiguidades I.1 §1' },
  { bookId: 'gen', chapter: 2, verseStart: 7, verseEnd: 7, livroNumero: 1, capitulo: 1, secao: 2, rotulo: 'Antiguidades I.1 §2' },
  { bookId: 'gen', chapter: 2, verseStart: 19, verseEnd: 23, livroNumero: 1, capitulo: 1, secao: 2, rotulo: 'Antiguidades I.1 §2' },
  { bookId: 'gen', chapter: 2, verseStart: 8, verseEnd: 14, livroNumero: 1, capitulo: 1, secao: 3, rotulo: 'Antiguidades I.1 §3' },
  { bookId: 'gen', chapter: 2, verseStart: 16, verseEnd: 17, livroNumero: 1, capitulo: 1, secao: 4, rotulo: 'Antiguidades I.1 §4' },
  { bookId: 'gen', chapter: 3, verseStart: 1, verseEnd: 24, livroNumero: 1, capitulo: 1, secao: 4, rotulo: 'Antiguidades I.1 §4' },
  { bookId: 'gen', chapter: 4, verseStart: 1, verseEnd: 16, livroNumero: 1, capitulo: 2, secao: 1, rotulo: 'Antiguidades I.2 §1' },
  { bookId: 'gen', chapter: 4, verseStart: 17, verseEnd: 24, livroNumero: 1, capitulo: 2, secao: 2, rotulo: 'Antiguidades I.2 §2' },
  { bookId: 'gen', chapter: 4, verseStart: 25, verseEnd: 26, livroNumero: 1, capitulo: 2, secao: 3, rotulo: 'Antiguidades I.2 §3' },
  { bookId: 'gen', chapter: 5, verseStart: 3, verseEnd: 3, livroNumero: 1, capitulo: 2, secao: 3, rotulo: 'Antiguidades I.2 §3' },
  { bookId: 'gen', chapter: 6, verseStart: 1, verseEnd: 7, livroNumero: 1, capitulo: 3, secao: 1, rotulo: 'Antiguidades I.3 §1' },
  { bookId: 'gen', chapter: 5, verseStart: 28, verseEnd: 32, livroNumero: 1, capitulo: 3, secao: 2, rotulo: 'Antiguidades I.3 §2' },
  { bookId: 'gen', chapter: 6, verseStart: 8, verseEnd: 22, livroNumero: 1, capitulo: 3, secao: 2, rotulo: 'Antiguidades I.3 §2' },
  { bookId: 'gen', chapter: 7, verseStart: 11, verseEnd: 11, livroNumero: 1, capitulo: 3, secao: 3, rotulo: 'Antiguidades I.3 §3' },
  { bookId: 'gen', chapter: 5, verseStart: 3, verseEnd: 32, livroNumero: 1, capitulo: 3, secao: 4, rotulo: 'Antiguidades I.3 §4' },
  { bookId: 'gen', chapter: 7, verseStart: 12, verseEnd: 24, livroNumero: 1, capitulo: 3, secao: 5, rotulo: 'Antiguidades I.3 §5' },
  { bookId: 'gen', chapter: 8, verseStart: 1, verseEnd: 20, livroNumero: 1, capitulo: 3, secao: 5, rotulo: 'Antiguidades I.3 §5' },
  { bookId: 'gen', chapter: 7, verseStart: 1, verseEnd: 24, livroNumero: 1, capitulo: 3, secao: 6, rotulo: 'Antiguidades I.3 §6' },
  { bookId: 'gen', chapter: 8, verseStart: 1, verseEnd: 22, livroNumero: 1, capitulo: 3, secao: 6, rotulo: 'Antiguidades I.3 §6' },
  { bookId: 'gen', chapter: 8, verseStart: 20, verseEnd: 21, livroNumero: 1, capitulo: 3, secao: 7, rotulo: 'Antiguidades I.3 §7' },
  { bookId: 'gen', chapter: 8, verseStart: 21, verseEnd: 22, livroNumero: 1, capitulo: 3, secao: 8, rotulo: 'Antiguidades I.3 §8' },
  { bookId: 'gen', chapter: 9, verseStart: 1, verseEnd: 17, livroNumero: 1, capitulo: 3, secao: 8, rotulo: 'Antiguidades I.3 §8' },
  { bookId: 'gen', chapter: 9, verseStart: 28, verseEnd: 29, livroNumero: 1, capitulo: 3, secao: 9, rotulo: 'Antiguidades I.3 §9' },
  { bookId: 'gen', chapter: 9, verseStart: 18, verseEnd: 19, livroNumero: 1, capitulo: 4, secao: 1, rotulo: 'Antiguidades I.4 §1' },
  { bookId: 'gen', chapter: 11, verseStart: 1, verseEnd: 2, livroNumero: 1, capitulo: 4, secao: 1, rotulo: 'Antiguidades I.4 §1' },
  { bookId: 'gen', chapter: 10, verseStart: 8, verseEnd: 12, livroNumero: 1, capitulo: 4, secao: 2, rotulo: 'Antiguidades I.4 §2' },
  { bookId: 'gen', chapter: 11, verseStart: 3, verseEnd: 9, livroNumero: 1, capitulo: 4, secao: 3, rotulo: 'Antiguidades I.4 §3' },
  { bookId: 'gen', chapter: 10, verseStart: 32, verseEnd: 32, livroNumero: 1, capitulo: 5, secao: 1, rotulo: 'Antiguidades I.5 §1' },
  { bookId: 'gen', chapter: 11, verseStart: 8, verseEnd: 9, livroNumero: 1, capitulo: 5, secao: 1, rotulo: 'Antiguidades I.5 §1' },
  { bookId: 'gen', chapter: 10, verseStart: 2, verseEnd: 5, livroNumero: 1, capitulo: 6, secao: 1, rotulo: 'Antiguidades I.6 §1' },
  { bookId: 'gen', chapter: 10, verseStart: 6, verseEnd: 20, livroNumero: 1, capitulo: 6, secao: 2, rotulo: 'Antiguidades I.6 §2' },
  { bookId: 'gen', chapter: 9, verseStart: 20, verseEnd: 27, livroNumero: 1, capitulo: 6, secao: 3, rotulo: 'Antiguidades I.6 §3' },
  { bookId: 'gen', chapter: 10, verseStart: 21, verseEnd: 31, livroNumero: 1, capitulo: 6, secao: 4, rotulo: 'Antiguidades I.6 §4' },
  { bookId: 'gen', chapter: 11, verseStart: 10, verseEnd: 32, livroNumero: 1, capitulo: 6, secao: 5, rotulo: 'Antiguidades I.6 §5' },
  { bookId: 'gen', chapter: 11, verseStart: 31, verseEnd: 32, livroNumero: 1, capitulo: 7, secao: 1, rotulo: 'Antiguidades I.7 §1' },
  { bookId: 'gen', chapter: 12, verseStart: 1, verseEnd: 7, livroNumero: 1, capitulo: 7, secao: 1, rotulo: 'Antiguidades I.7 §1' },
  { bookId: 'gen', chapter: 11, verseStart: 27, verseEnd: 32, livroNumero: 1, capitulo: 7, secao: 2, rotulo: 'Antiguidades I.7 §2' },
  { bookId: 'gen', chapter: 12, verseStart: 1, verseEnd: 5, livroNumero: 1, capitulo: 7, secao: 2, rotulo: 'Antiguidades I.7 §2' },
  { bookId: 'gen', chapter: 12, verseStart: 10, verseEnd: 20, livroNumero: 1, capitulo: 8, secao: 1, rotulo: 'Antiguidades I.8 §1' },
  { bookId: 'gen', chapter: 12, verseStart: 10, verseEnd: 20, livroNumero: 1, capitulo: 8, secao: 2, rotulo: 'Antiguidades I.8 §2' },
  { bookId: 'gen', chapter: 13, verseStart: 1, verseEnd: 18, livroNumero: 1, capitulo: 8, secao: 3, rotulo: 'Antiguidades I.8 §3' },
  { bookId: 'gen', chapter: 14, verseStart: 1, verseEnd: 12, livroNumero: 1, capitulo: 9, secao: 1, rotulo: 'Antiguidades I.9 §1' },
  { bookId: 'gen', chapter: 14, verseStart: 13, verseEnd: 16, livroNumero: 1, capitulo: 10, secao: 1, rotulo: 'Antiguidades I.10 §1' },
  { bookId: 'gen', chapter: 14, verseStart: 17, verseEnd: 24, livroNumero: 1, capitulo: 10, secao: 2, rotulo: 'Antiguidades I.10 §2' },
  { bookId: 'gen', chapter: 15, verseStart: 1, verseEnd: 21, livroNumero: 1, capitulo: 10, secao: 3, rotulo: 'Antiguidades I.10 §3' },
  { bookId: 'gen', chapter: 16, verseStart: 1, verseEnd: 16, livroNumero: 1, capitulo: 10, secao: 4, rotulo: 'Antiguidades I.10 §4' },
  { bookId: 'gen', chapter: 17, verseStart: 1, verseEnd: 27, livroNumero: 1, capitulo: 10, secao: 5, rotulo: 'Antiguidades I.10 §5' },
  { bookId: 'gen', chapter: 13, verseStart: 13, verseEnd: 13, livroNumero: 1, capitulo: 11, secao: 1, rotulo: 'Antiguidades I.11 §1' },
  { bookId: 'gen', chapter: 18, verseStart: 20, verseEnd: 21, livroNumero: 1, capitulo: 11, secao: 1, rotulo: 'Antiguidades I.11 §1' },
  { bookId: 'gen', chapter: 18, verseStart: 1, verseEnd: 15, livroNumero: 1, capitulo: 11, secao: 2, rotulo: 'Antiguidades I.11 §2' },
  { bookId: 'gen', chapter: 18, verseStart: 16, verseEnd: 33, livroNumero: 1, capitulo: 11, secao: 3, rotulo: 'Antiguidades I.11 §3' },
  { bookId: 'gen', chapter: 19, verseStart: 1, verseEnd: 11, livroNumero: 1, capitulo: 11, secao: 3, rotulo: 'Antiguidades I.11 §3' },
  { bookId: 'gen', chapter: 19, verseStart: 12, verseEnd: 26, livroNumero: 1, capitulo: 11, secao: 4, rotulo: 'Antiguidades I.11 §4' },
  { bookId: 'gen', chapter: 19, verseStart: 30, verseEnd: 38, livroNumero: 1, capitulo: 11, secao: 5, rotulo: 'Antiguidades I.11 §5' },
  { bookId: 'gen', chapter: 20, verseStart: 1, verseEnd: 18, livroNumero: 1, capitulo: 12, secao: 1, rotulo: 'Antiguidades I.12 §1' },
  { bookId: 'gen', chapter: 21, verseStart: 22, verseEnd: 34, livroNumero: 1, capitulo: 12, secao: 1, rotulo: 'Antiguidades I.12 §1' },
  { bookId: 'gen', chapter: 21, verseStart: 1, verseEnd: 7, livroNumero: 1, capitulo: 12, secao: 2, rotulo: 'Antiguidades I.12 §2' },
  { bookId: 'gen', chapter: 21, verseStart: 8, verseEnd: 21, livroNumero: 1, capitulo: 12, secao: 3, rotulo: 'Antiguidades I.12 §3' },
  { bookId: 'gen', chapter: 25, verseStart: 12, verseEnd: 18, livroNumero: 1, capitulo: 12, secao: 4, rotulo: 'Antiguidades I.12 §4' },
  { bookId: 'gen', chapter: 22, verseStart: 1, verseEnd: 2, livroNumero: 1, capitulo: 13, secao: 1, rotulo: 'Antiguidades I.13 §1' },
  { bookId: 'gen', chapter: 22, verseStart: 3, verseEnd: 8, livroNumero: 1, capitulo: 13, secao: 2, rotulo: 'Antiguidades I.13 §2' },
  { bookId: 'gen', chapter: 22, verseStart: 9, verseEnd: 9, livroNumero: 1, capitulo: 13, secao: 3, rotulo: 'Antiguidades I.13 §3' },
  { bookId: 'gen', chapter: 22, verseStart: 10, verseEnd: 19, livroNumero: 1, capitulo: 13, secao: 4, rotulo: 'Antiguidades I.13 §4' },
  { bookId: 'gen', chapter: 23, verseStart: 1, verseEnd: 20, livroNumero: 1, capitulo: 14, secao: 1, rotulo: 'Antiguidades I.14 §1' },
  { bookId: 'gen', chapter: 25, verseStart: 1, verseEnd: 6, livroNumero: 1, capitulo: 15, secao: 1, rotulo: 'Antiguidades I.15 §1' },
  { bookId: 'gen', chapter: 24, verseStart: 1, verseEnd: 14, livroNumero: 1, capitulo: 16, secao: 1, rotulo: 'Antiguidades I.16 §1' },
  { bookId: 'gen', chapter: 24, verseStart: 15, verseEnd: 27, livroNumero: 1, capitulo: 16, secao: 2, rotulo: 'Antiguidades I.16 §2' },
  { bookId: 'gen', chapter: 24, verseStart: 28, verseEnd: 67, livroNumero: 1, capitulo: 16, secao: 3, rotulo: 'Antiguidades I.16 §3' },
  { bookId: 'gen', chapter: 25, verseStart: 5, verseEnd: 6, livroNumero: 1, capitulo: 16, secao: 3, rotulo: 'Antiguidades I.16 §3' },
  { bookId: 'gen', chapter: 25, verseStart: 7, verseEnd: 10, livroNumero: 1, capitulo: 17, secao: 1, rotulo: 'Antiguidades I.17 §1' },
  { bookId: 'gen', chapter: 25, verseStart: 19, verseEnd: 28, livroNumero: 1, capitulo: 18, secao: 1, rotulo: 'Antiguidades I.18 §1' },
  { bookId: 'gen', chapter: 26, verseStart: 1, verseEnd: 22, livroNumero: 1, capitulo: 18, secao: 2, rotulo: 'Antiguidades I.18 §2' },
  { bookId: 'gen', chapter: 26, verseStart: 12, verseEnd: 33, livroNumero: 1, capitulo: 18, secao: 3, rotulo: 'Antiguidades I.18 §3' },
  { bookId: 'gen', chapter: 26, verseStart: 34, verseEnd: 35, livroNumero: 1, capitulo: 18, secao: 4, rotulo: 'Antiguidades I.18 §4' },
  { bookId: 'gen', chapter: 27, verseStart: 1, verseEnd: 4, livroNumero: 1, capitulo: 18, secao: 5, rotulo: 'Antiguidades I.18 §5' },
  { bookId: 'gen', chapter: 27, verseStart: 5, verseEnd: 29, livroNumero: 1, capitulo: 18, secao: 6, rotulo: 'Antiguidades I.18 §6' },
  { bookId: 'gen', chapter: 27, verseStart: 30, verseEnd: 40, livroNumero: 1, capitulo: 18, secao: 7, rotulo: 'Antiguidades I.18 §7' },
  { bookId: 'gen', chapter: 27, verseStart: 41, verseEnd: 45, livroNumero: 1, capitulo: 18, secao: 8, rotulo: 'Antiguidades I.18 §8' },
  { bookId: 'gen', chapter: 28, verseStart: 1, verseEnd: 5, livroNumero: 1, capitulo: 18, secao: 8, rotulo: 'Antiguidades I.18 §8' },
  { bookId: 'gen', chapter: 28, verseStart: 9, verseEnd: 9, livroNumero: 1, capitulo: 18, secao: 8, rotulo: 'Antiguidades I.18 §8' },
  { bookId: 'gen', chapter: 28, verseStart: 1, verseEnd: 11, livroNumero: 1, capitulo: 19, secao: 1, rotulo: 'Antiguidades I.19 §1' },
  { bookId: 'gen', chapter: 28, verseStart: 12, verseEnd: 15, livroNumero: 1, capitulo: 19, secao: 2, rotulo: 'Antiguidades I.19 §2' },
  { bookId: 'gen', chapter: 28, verseStart: 16, verseEnd: 22, livroNumero: 1, capitulo: 19, secao: 3, rotulo: 'Antiguidades I.19 §3' },
  { bookId: 'gen', chapter: 29, verseStart: 1, verseEnd: 9, livroNumero: 1, capitulo: 19, secao: 4, rotulo: 'Antiguidades I.19 §4' },
  { bookId: 'gen', chapter: 29, verseStart: 10, verseEnd: 12, livroNumero: 1, capitulo: 19, secao: 5, rotulo: 'Antiguidades I.19 §5' },
  { bookId: 'gen', chapter: 27, verseStart: 41, verseEnd: 45, livroNumero: 1, capitulo: 19, secao: 6, rotulo: 'Antiguidades I.19 §6' },
  { bookId: 'gen', chapter: 28, verseStart: 1, verseEnd: 5, livroNumero: 1, capitulo: 19, secao: 6, rotulo: 'Antiguidades I.19 §6' },
  { bookId: 'gen', chapter: 29, verseStart: 13, verseEnd: 14, livroNumero: 1, capitulo: 19, secao: 6, rotulo: 'Antiguidades I.19 §6' },
  { bookId: 'gen', chapter: 29, verseStart: 13, verseEnd: 30, livroNumero: 1, capitulo: 19, secao: 7, rotulo: 'Antiguidades I.19 §7' },
  { bookId: 'gen', chapter: 29, verseStart: 31, verseEnd: 35, livroNumero: 1, capitulo: 19, secao: 8, rotulo: 'Antiguidades I.19 §8' },
  { bookId: 'gen', chapter: 30, verseStart: 1, verseEnd: 24, livroNumero: 1, capitulo: 19, secao: 8, rotulo: 'Antiguidades I.19 §8' },
  { bookId: 'gen', chapter: 31, verseStart: 1, verseEnd: 21, livroNumero: 1, capitulo: 19, secao: 9, rotulo: 'Antiguidades I.19 §9' },
  { bookId: 'gen', chapter: 31, verseStart: 22, verseEnd: 42, livroNumero: 1, capitulo: 19, secao: 10, rotulo: 'Antiguidades I.19 §10' },
  { bookId: 'gen', chapter: 31, verseStart: 30, verseEnd: 55, livroNumero: 1, capitulo: 19, secao: 11, rotulo: 'Antiguidades I.19 §11' },
  { bookId: 'gen', chapter: 32, verseStart: 1, verseEnd: 21, livroNumero: 1, capitulo: 20, secao: 1, rotulo: 'Antiguidades I.20 §1' },
  { bookId: 'gen', chapter: 32, verseStart: 22, verseEnd: 32, livroNumero: 1, capitulo: 20, secao: 2, rotulo: 'Antiguidades I.20 §2' },
  { bookId: 'gen', chapter: 33, verseStart: 1, verseEnd: 17, livroNumero: 1, capitulo: 20, secao: 3, rotulo: 'Antiguidades I.20 §3' },
  { bookId: 'gen', chapter: 33, verseStart: 17, verseEnd: 20, livroNumero: 1, capitulo: 21, secao: 1, rotulo: 'Antiguidades I.21 §1' },
  { bookId: 'gen', chapter: 34, verseStart: 1, verseEnd: 31, livroNumero: 1, capitulo: 21, secao: 1, rotulo: 'Antiguidades I.21 §1' },
  { bookId: 'gen', chapter: 35, verseStart: 1, verseEnd: 8, livroNumero: 1, capitulo: 21, secao: 2, rotulo: 'Antiguidades I.21 §2' },
  { bookId: 'gen', chapter: 35, verseStart: 16, verseEnd: 26, livroNumero: 1, capitulo: 21, secao: 3, rotulo: 'Antiguidades I.21 §3' },
  { bookId: 'gen', chapter: 35, verseStart: 27, verseEnd: 29, livroNumero: 1, capitulo: 22, secao: 1, rotulo: 'Antiguidades I.22 §1' },
  { bookId: 'gen', chapter: 35, verseStart: 29, verseEnd: 29, livroNumero: 2, capitulo: 1, secao: 1, rotulo: 'Antiguidades II.1 §1' },
  { bookId: 'gen', chapter: 36, verseStart: 6, verseEnd: 8, livroNumero: 2, capitulo: 1, secao: 1, rotulo: 'Antiguidades II.1 §1' },
  { bookId: 'gen', chapter: 25, verseStart: 29, verseEnd: 34, livroNumero: 2, capitulo: 1, secao: 1, rotulo: 'Antiguidades II.1 §1' },
  { bookId: 'gen', chapter: 36, verseStart: 1, verseEnd: 14, livroNumero: 2, capitulo: 1, secao: 2, rotulo: 'Antiguidades II.1 §2' },
  { bookId: 'gen', chapter: 37, verseStart: 2, verseEnd: 4, livroNumero: 2, capitulo: 2, secao: 1, rotulo: 'Antiguidades II.2 §1' },
  { bookId: 'gen', chapter: 37, verseStart: 5, verseEnd: 8, livroNumero: 2, capitulo: 2, secao: 2, rotulo: 'Antiguidades II.2 §2' },
  { bookId: 'gen', chapter: 37, verseStart: 9, verseEnd: 11, livroNumero: 2, capitulo: 2, secao: 3, rotulo: 'Antiguidades II.2 §3' },
  { bookId: 'gen', chapter: 37, verseStart: 11, verseEnd: 14, livroNumero: 2, capitulo: 2, secao: 4, rotulo: 'Antiguidades II.2 §4' },
  { bookId: 'gen', chapter: 37, verseStart: 18, verseEnd: 22, livroNumero: 2, capitulo: 3, secao: 1, rotulo: 'Antiguidades II.3 §1' },
  { bookId: 'gen', chapter: 37, verseStart: 21, verseEnd: 24, livroNumero: 2, capitulo: 3, secao: 2, rotulo: 'Antiguidades II.3 §2' },
  { bookId: 'gen', chapter: 37, verseStart: 25, verseEnd: 30, livroNumero: 2, capitulo: 3, secao: 3, rotulo: 'Antiguidades II.3 §3' },
  { bookId: 'gen', chapter: 37, verseStart: 31, verseEnd: 35, livroNumero: 2, capitulo: 3, secao: 4, rotulo: 'Antiguidades II.3 §4' },
  { bookId: 'gen', chapter: 37, verseStart: 36, verseEnd: 36, livroNumero: 2, capitulo: 4, secao: 1, rotulo: 'Antiguidades II.4 §1' },
  { bookId: 'gen', chapter: 39, verseStart: 1, verseEnd: 6, livroNumero: 2, capitulo: 4, secao: 1, rotulo: 'Antiguidades II.4 §1' },
  { bookId: 'gen', chapter: 39, verseStart: 7, verseEnd: 10, livroNumero: 2, capitulo: 4, secao: 2, rotulo: 'Antiguidades II.4 §2' },
  { bookId: 'gen', chapter: 39, verseStart: 7, verseEnd: 10, livroNumero: 2, capitulo: 4, secao: 3, rotulo: 'Antiguidades II.4 §3' },
  { bookId: 'gen', chapter: 39, verseStart: 7, verseEnd: 10, livroNumero: 2, capitulo: 4, secao: 4, rotulo: 'Antiguidades II.4 §4' },
  { bookId: 'gen', chapter: 39, verseStart: 12, verseEnd: 20, livroNumero: 2, capitulo: 4, secao: 5, rotulo: 'Antiguidades II.4 §5' },
  { bookId: 'gen', chapter: 39, verseStart: 20, verseEnd: 23, livroNumero: 2, capitulo: 5, secao: 1, rotulo: 'Antiguidades II.5 §1' },
  { bookId: 'gen', chapter: 40, verseStart: 1, verseEnd: 4, livroNumero: 2, capitulo: 5, secao: 1, rotulo: 'Antiguidades II.5 §1' },
  { bookId: 'gen', chapter: 40, verseStart: 5, verseEnd: 15, livroNumero: 2, capitulo: 5, secao: 2, rotulo: 'Antiguidades II.5 §2' },
  { bookId: 'gen', chapter: 40, verseStart: 16, verseEnd: 22, livroNumero: 2, capitulo: 5, secao: 3, rotulo: 'Antiguidades II.5 §3' },
  { bookId: 'gen', chapter: 40, verseStart: 23, verseEnd: 23, livroNumero: 2, capitulo: 5, secao: 4, rotulo: 'Antiguidades II.5 §4' },
  { bookId: 'gen', chapter: 41, verseStart: 1, verseEnd: 14, livroNumero: 2, capitulo: 5, secao: 4, rotulo: 'Antiguidades II.5 §4' },
  { bookId: 'gen', chapter: 41, verseStart: 15, verseEnd: 24, livroNumero: 2, capitulo: 5, secao: 5, rotulo: 'Antiguidades II.5 §5' },
  { bookId: 'gen', chapter: 41, verseStart: 25, verseEnd: 32, livroNumero: 2, capitulo: 5, secao: 6, rotulo: 'Antiguidades II.5 §6' },
  { bookId: 'gen', chapter: 41, verseStart: 33, verseEnd: 49, livroNumero: 2, capitulo: 5, secao: 7, rotulo: 'Antiguidades II.5 §7' },
  { bookId: 'gen', chapter: 41, verseStart: 45, verseEnd: 57, livroNumero: 2, capitulo: 6, secao: 1, rotulo: 'Antiguidades II.6 §1' },
  { bookId: 'gen', chapter: 42, verseStart: 1, verseEnd: 13, livroNumero: 2, capitulo: 6, secao: 2, rotulo: 'Antiguidades II.6 §2' },
  { bookId: 'gen', chapter: 42, verseStart: 13, verseEnd: 20, livroNumero: 2, capitulo: 6, secao: 3, rotulo: 'Antiguidades II.6 §3' },
  { bookId: 'gen', chapter: 42, verseStart: 19, verseEnd: 28, livroNumero: 2, capitulo: 6, secao: 4, rotulo: 'Antiguidades II.6 §4' },
  { bookId: 'gen', chapter: 42, verseStart: 29, verseEnd: 38, livroNumero: 2, capitulo: 6, secao: 5, rotulo: 'Antiguidades II.6 §5' },
  { bookId: 'gen', chapter: 43, verseStart: 1, verseEnd: 15, livroNumero: 2, capitulo: 6, secao: 5, rotulo: 'Antiguidades II.6 §5' },
  { bookId: 'gen', chapter: 43, verseStart: 15, verseEnd: 34, livroNumero: 2, capitulo: 6, secao: 6, rotulo: 'Antiguidades II.6 §6' },
  { bookId: 'gen', chapter: 44, verseStart: 1, verseEnd: 13, livroNumero: 2, capitulo: 6, secao: 7, rotulo: 'Antiguidades II.6 §7' },
  { bookId: 'gen', chapter: 44, verseStart: 14, verseEnd: 34, livroNumero: 2, capitulo: 6, secao: 8, rotulo: 'Antiguidades II.6 §8' },
  { bookId: 'gen', chapter: 45, verseStart: 1, verseEnd: 28, livroNumero: 2, capitulo: 6, secao: 9, rotulo: 'Antiguidades II.6 §9' },
  { bookId: 'gen', chapter: 45, verseStart: 25, verseEnd: 28, livroNumero: 2, capitulo: 7, secao: 1, rotulo: 'Antiguidades II.7 §1' },
  { bookId: 'gen', chapter: 46, verseStart: 1, verseEnd: 1, livroNumero: 2, capitulo: 7, secao: 1, rotulo: 'Antiguidades II.7 §1' },
  { bookId: 'gen', chapter: 46, verseStart: 1, verseEnd: 1, livroNumero: 2, capitulo: 7, secao: 2, rotulo: 'Antiguidades II.7 §2' },
  { bookId: 'gen', chapter: 46, verseStart: 2, verseEnd: 4, livroNumero: 2, capitulo: 7, secao: 3, rotulo: 'Antiguidades II.7 §3' },
  { bookId: 'gen', chapter: 46, verseStart: 5, verseEnd: 27, livroNumero: 2, capitulo: 7, secao: 4, rotulo: 'Antiguidades II.7 §4' },
  { bookId: 'gen', chapter: 46, verseStart: 28, verseEnd: 34, livroNumero: 2, capitulo: 7, secao: 5, rotulo: 'Antiguidades II.7 §5' },
  { bookId: 'gen', chapter: 47, verseStart: 1, verseEnd: 12, livroNumero: 2, capitulo: 7, secao: 6, rotulo: 'Antiguidades II.7 §6' },
  { bookId: 'gen', chapter: 47, verseStart: 13, verseEnd: 26, livroNumero: 2, capitulo: 7, secao: 7, rotulo: 'Antiguidades II.7 §7' },
  { bookId: 'gen', chapter: 47, verseStart: 28, verseEnd: 31, livroNumero: 2, capitulo: 8, secao: 1, rotulo: 'Antiguidades II.8 §1' },
  { bookId: 'gen', chapter: 48, verseStart: 1, verseEnd: 22, livroNumero: 2, capitulo: 8, secao: 1, rotulo: 'Antiguidades II.8 §1' },
  { bookId: 'gen', chapter: 49, verseStart: 1, verseEnd: 33, livroNumero: 2, capitulo: 8, secao: 1, rotulo: 'Antiguidades II.8 §1' },
  { bookId: 'gen', chapter: 50, verseStart: 1, verseEnd: 21, livroNumero: 2, capitulo: 8, secao: 1, rotulo: 'Antiguidades II.8 §1' },
  { bookId: 'gen', chapter: 50, verseStart: 22, verseEnd: 26, livroNumero: 2, capitulo: 8, secao: 2, rotulo: 'Antiguidades II.8 §2' },
  { bookId: 'exo', chapter: 13, verseStart: 19, verseEnd: 19, livroNumero: 2, capitulo: 8, secao: 2, rotulo: 'Antiguidades II.8 §2' },
  { bookId: 'exo', chapter: 1, verseStart: 8, verseEnd: 14, livroNumero: 2, capitulo: 9, secao: 1, rotulo: 'Antiguidades II.9 §1' },
  { bookId: 'exo', chapter: 1, verseStart: 15, verseEnd: 22, livroNumero: 2, capitulo: 9, secao: 2, rotulo: 'Antiguidades II.9 §2' },
  { bookId: 'exo', chapter: 2, verseStart: 1, verseEnd: 2, livroNumero: 2, capitulo: 9, secao: 3, rotulo: 'Antiguidades II.9 §3' },
  { bookId: 'exo', chapter: 2, verseStart: 2, verseEnd: 3, livroNumero: 2, capitulo: 9, secao: 4, rotulo: 'Antiguidades II.9 §4' },
  { bookId: 'exo', chapter: 2, verseStart: 5, verseEnd: 9, livroNumero: 2, capitulo: 9, secao: 5, rotulo: 'Antiguidades II.9 §5' },
  { bookId: 'exo', chapter: 2, verseStart: 10, verseEnd: 10, livroNumero: 2, capitulo: 9, secao: 6, rotulo: 'Antiguidades II.9 §6' },
  { bookId: 'exo', chapter: 6, verseStart: 16, verseEnd: 20, livroNumero: 2, capitulo: 9, secao: 6, rotulo: 'Antiguidades II.9 §6' },
  { bookId: 'exo', chapter: 2, verseStart: 10, verseEnd: 11, livroNumero: 2, capitulo: 9, secao: 7, rotulo: 'Antiguidades II.9 §7' },
  { bookId: 'exo', chapter: 2, verseStart: 11, verseEnd: 11, livroNumero: 2, capitulo: 10, secao: 1, rotulo: 'Antiguidades II.10 §1' },
  { bookId: 'exo', chapter: 2, verseStart: 11, verseEnd: 11, livroNumero: 2, capitulo: 10, secao: 2, rotulo: 'Antiguidades II.10 §2' },
  { bookId: 'exo', chapter: 2, verseStart: 15, verseEnd: 15, livroNumero: 2, capitulo: 11, secao: 1, rotulo: 'Antiguidades II.11 §1' },
  { bookId: 'exo', chapter: 2, verseStart: 16, verseEnd: 22, livroNumero: 2, capitulo: 11, secao: 2, rotulo: 'Antiguidades II.11 §2' },
  { bookId: 'exo', chapter: 3, verseStart: 1, verseEnd: 10, livroNumero: 2, capitulo: 12, secao: 1, rotulo: 'Antiguidades II.12 §1' },
  { bookId: 'exo', chapter: 3, verseStart: 11, verseEnd: 11, livroNumero: 2, capitulo: 12, secao: 2, rotulo: 'Antiguidades II.12 §2' },
  { bookId: 'exo', chapter: 3, verseStart: 12, verseEnd: 12, livroNumero: 2, capitulo: 12, secao: 3, rotulo: 'Antiguidades II.12 §3' },
  { bookId: 'exo', chapter: 4, verseStart: 1, verseEnd: 9, livroNumero: 2, capitulo: 12, secao: 3, rotulo: 'Antiguidades II.12 §3' },
  { bookId: 'exo', chapter: 3, verseStart: 13, verseEnd: 15, livroNumero: 2, capitulo: 12, secao: 4, rotulo: 'Antiguidades II.12 §4' },
  { bookId: 'exo', chapter: 4, verseStart: 18, verseEnd: 31, livroNumero: 2, capitulo: 13, secao: 1, rotulo: 'Antiguidades II.13 §1' },
  { bookId: 'exo', chapter: 5, verseStart: 1, verseEnd: 5, livroNumero: 2, capitulo: 13, secao: 2, rotulo: 'Antiguidades II.13 §2' },
  { bookId: 'exo', chapter: 7, verseStart: 8, verseEnd: 13, livroNumero: 2, capitulo: 13, secao: 3, rotulo: 'Antiguidades II.13 §3' },
  { bookId: 'exo', chapter: 5, verseStart: 6, verseEnd: 23, livroNumero: 2, capitulo: 13, secao: 4, rotulo: 'Antiguidades II.13 §4' },
  { bookId: 'exo', chapter: 7, verseStart: 14, verseEnd: 25, livroNumero: 2, capitulo: 14, secao: 1, rotulo: 'Antiguidades II.14 §1' },
  { bookId: 'exo', chapter: 8, verseStart: 1, verseEnd: 15, livroNumero: 2, capitulo: 14, secao: 2, rotulo: 'Antiguidades II.14 §2' },
  { bookId: 'exo', chapter: 8, verseStart: 16, verseEnd: 32, livroNumero: 2, capitulo: 14, secao: 3, rotulo: 'Antiguidades II.14 §3' },
  { bookId: 'exo', chapter: 9, verseStart: 1, verseEnd: 7, livroNumero: 2, capitulo: 14, secao: 3, rotulo: 'Antiguidades II.14 §3' },
  { bookId: 'exo', chapter: 9, verseStart: 8, verseEnd: 35, livroNumero: 2, capitulo: 14, secao: 4, rotulo: 'Antiguidades II.14 §4' },
  { bookId: 'exo', chapter: 10, verseStart: 1, verseEnd: 20, livroNumero: 2, capitulo: 14, secao: 4, rotulo: 'Antiguidades II.14 §4' },
  { bookId: 'exo', chapter: 10, verseStart: 21, verseEnd: 29, livroNumero: 2, capitulo: 14, secao: 5, rotulo: 'Antiguidades II.14 §5' },
  { bookId: 'exo', chapter: 12, verseStart: 1, verseEnd: 36, livroNumero: 2, capitulo: 14, secao: 6, rotulo: 'Antiguidades II.14 §6' },
  { bookId: 'exo', chapter: 12, verseStart: 37, verseEnd: 42, livroNumero: 2, capitulo: 15, secao: 1, rotulo: 'Antiguidades II.15 §1' },
  { bookId: 'exo', chapter: 13, verseStart: 3, verseEnd: 10, livroNumero: 2, capitulo: 15, secao: 1, rotulo: 'Antiguidades II.15 §1' },
  { bookId: 'exo', chapter: 12, verseStart: 40, verseEnd: 41, livroNumero: 2, capitulo: 15, secao: 2, rotulo: 'Antiguidades II.15 §2' },
  { bookId: 'exo', chapter: 13, verseStart: 19, verseEnd: 19, livroNumero: 2, capitulo: 15, secao: 2, rotulo: 'Antiguidades II.15 §2' },
  { bookId: 'gen', chapter: 50, verseStart: 24, verseEnd: 26, livroNumero: 2, capitulo: 15, secao: 2, rotulo: 'Antiguidades II.15 §2' },
  { bookId: 'exo', chapter: 13, verseStart: 17, verseEnd: 22, livroNumero: 2, capitulo: 15, secao: 3, rotulo: 'Antiguidades II.15 §3' },
  { bookId: 'exo', chapter: 14, verseStart: 5, verseEnd: 9, livroNumero: 2, capitulo: 15, secao: 3, rotulo: 'Antiguidades II.15 §3' },
  { bookId: 'exo', chapter: 14, verseStart: 10, verseEnd: 12, livroNumero: 2, capitulo: 15, secao: 4, rotulo: 'Antiguidades II.15 §4' },
  { bookId: 'exo', chapter: 14, verseStart: 13, verseEnd: 14, livroNumero: 2, capitulo: 15, secao: 5, rotulo: 'Antiguidades II.15 §5' },
  { bookId: 'exo', chapter: 14, verseStart: 15, verseEnd: 18, livroNumero: 2, capitulo: 16, secao: 1, rotulo: 'Antiguidades II.16 §1' },
  { bookId: 'exo', chapter: 14, verseStart: 21, verseEnd: 22, livroNumero: 2, capitulo: 16, secao: 2, rotulo: 'Antiguidades II.16 §2' },
  { bookId: 'exo', chapter: 14, verseStart: 23, verseEnd: 28, livroNumero: 2, capitulo: 16, secao: 3, rotulo: 'Antiguidades II.16 §3' },
  { bookId: 'exo', chapter: 15, verseStart: 1, verseEnd: 21, livroNumero: 2, capitulo: 16, secao: 4, rotulo: 'Antiguidades II.16 §4' },
  { bookId: 'exo', chapter: 15, verseStart: 22, verseEnd: 23, livroNumero: 3, capitulo: 1, secao: 1, rotulo: 'Antiguidades III.1 §1' },
  { bookId: 'exo', chapter: 15, verseStart: 24, verseEnd: 25, livroNumero: 3, capitulo: 1, secao: 2, rotulo: 'Antiguidades III.1 §2' },
  { bookId: 'exo', chapter: 15, verseStart: 27, verseEnd: 27, livroNumero: 3, capitulo: 1, secao: 3, rotulo: 'Antiguidades III.1 §3' },
  { bookId: 'exo', chapter: 16, verseStart: 1, verseEnd: 3, livroNumero: 3, capitulo: 1, secao: 3, rotulo: 'Antiguidades III.1 §3' },
  { bookId: 'exo', chapter: 16, verseStart: 2, verseEnd: 8, livroNumero: 3, capitulo: 1, secao: 4, rotulo: 'Antiguidades III.1 §4' },
  { bookId: 'exo', chapter: 16, verseStart: 6, verseEnd: 13, livroNumero: 3, capitulo: 1, secao: 5, rotulo: 'Antiguidades III.1 §5' },
  { bookId: 'exo', chapter: 16, verseStart: 14, verseEnd: 21, livroNumero: 3, capitulo: 1, secao: 6, rotulo: 'Antiguidades III.1 §6' },
  { bookId: 'exo', chapter: 16, verseStart: 31, verseEnd: 35, livroNumero: 3, capitulo: 1, secao: 6, rotulo: 'Antiguidades III.1 §6' },
  { bookId: 'exo', chapter: 17, verseStart: 1, verseEnd: 7, livroNumero: 3, capitulo: 1, secao: 7, rotulo: 'Antiguidades III.1 §7' },
  { bookId: 'exo', chapter: 17, verseStart: 8, verseEnd: 8, livroNumero: 3, capitulo: 2, secao: 1, rotulo: 'Antiguidades III.2 §1' },
  { bookId: 'exo', chapter: 17, verseStart: 8, verseEnd: 9, livroNumero: 3, capitulo: 2, secao: 2, rotulo: 'Antiguidades III.2 §2' },
  { bookId: 'exo', chapter: 17, verseStart: 9, verseEnd: 10, livroNumero: 3, capitulo: 2, secao: 3, rotulo: 'Antiguidades III.2 §3' },
  { bookId: 'exo', chapter: 17, verseStart: 10, verseEnd: 13, livroNumero: 3, capitulo: 2, secao: 4, rotulo: 'Antiguidades III.2 §4' },
  { bookId: 'exo', chapter: 17, verseStart: 14, verseEnd: 16, livroNumero: 3, capitulo: 2, secao: 5, rotulo: 'Antiguidades III.2 §5' },
  { bookId: 'exo', chapter: 19, verseStart: 1, verseEnd: 2, livroNumero: 3, capitulo: 2, secao: 5, rotulo: 'Antiguidades III.2 §5' },
  { bookId: 'exo', chapter: 18, verseStart: 1, verseEnd: 12, livroNumero: 3, capitulo: 3, secao: 1, rotulo: 'Antiguidades III.3 §1' },
  { bookId: 'exo', chapter: 18, verseStart: 13, verseEnd: 23, livroNumero: 3, capitulo: 4, secao: 1, rotulo: 'Antiguidades III.4 §1' },
  { bookId: 'exo', chapter: 18, verseStart: 24, verseEnd: 27, livroNumero: 3, capitulo: 4, secao: 2, rotulo: 'Antiguidades III.4 §2' },
  { bookId: 'exo', chapter: 19, verseStart: 1, verseEnd: 15, livroNumero: 3, capitulo: 5, secao: 1, rotulo: 'Antiguidades III.5 §1' },
  { bookId: 'exo', chapter: 19, verseStart: 16, verseEnd: 19, livroNumero: 3, capitulo: 5, secao: 2, rotulo: 'Antiguidades III.5 §2' },
  { bookId: 'exo', chapter: 19, verseStart: 20, verseEnd: 25, livroNumero: 3, capitulo: 5, secao: 3, rotulo: 'Antiguidades III.5 §3' },
  { bookId: 'exo', chapter: 20, verseStart: 1, verseEnd: 1, livroNumero: 3, capitulo: 5, secao: 4, rotulo: 'Antiguidades III.5 §4' },
  { bookId: 'deu', chapter: 5, verseStart: 4, verseEnd: 5, livroNumero: 3, capitulo: 5, secao: 4, rotulo: 'Antiguidades III.5 §4' },
  { bookId: 'exo', chapter: 20, verseStart: 3, verseEnd: 17, livroNumero: 3, capitulo: 5, secao: 5, rotulo: 'Antiguidades III.5 §5' },
  { bookId: 'deu', chapter: 5, verseStart: 7, verseEnd: 21, livroNumero: 3, capitulo: 5, secao: 5, rotulo: 'Antiguidades III.5 §5' },
  { bookId: 'exo', chapter: 20, verseStart: 18, verseEnd: 26, livroNumero: 3, capitulo: 5, secao: 6, rotulo: 'Antiguidades III.5 §6' },
  { bookId: 'deu', chapter: 5, verseStart: 27, verseEnd: 31, livroNumero: 3, capitulo: 5, secao: 6, rotulo: 'Antiguidades III.5 §6' },
  { bookId: 'exo', chapter: 24, verseStart: 12, verseEnd: 18, livroNumero: 3, capitulo: 5, secao: 7, rotulo: 'Antiguidades III.5 §7' },
  { bookId: 'exo', chapter: 24, verseStart: 18, verseEnd: 18, livroNumero: 3, capitulo: 5, secao: 8, rotulo: 'Antiguidades III.5 §8' },
  { bookId: 'exo', chapter: 25, verseStart: 1, verseEnd: 9, livroNumero: 3, capitulo: 6, secao: 1, rotulo: 'Antiguidades III.6 §1' },
  { bookId: 'exo', chapter: 31, verseStart: 1, verseEnd: 11, livroNumero: 3, capitulo: 6, secao: 1, rotulo: 'Antiguidades III.6 §1' },
  { bookId: 'exo', chapter: 35, verseStart: 4, verseEnd: 35, livroNumero: 3, capitulo: 6, secao: 1, rotulo: 'Antiguidades III.6 §1' },
  { bookId: 'exo', chapter: 36, verseStart: 2, verseEnd: 7, livroNumero: 3, capitulo: 6, secao: 1, rotulo: 'Antiguidades III.6 §1' },
  { bookId: 'exo', chapter: 27, verseStart: 9, verseEnd: 19, livroNumero: 3, capitulo: 6, secao: 2, rotulo: 'Antiguidades III.6 §2' },
  { bookId: 'exo', chapter: 30, verseStart: 17, verseEnd: 21, livroNumero: 3, capitulo: 6, secao: 2, rotulo: 'Antiguidades III.6 §2' },
  { bookId: 'exo', chapter: 38, verseStart: 8, verseEnd: 20, livroNumero: 3, capitulo: 6, secao: 2, rotulo: 'Antiguidades III.6 §2' },
  { bookId: 'exo', chapter: 40, verseStart: 33, verseEnd: 33, livroNumero: 3, capitulo: 6, secao: 2, rotulo: 'Antiguidades III.6 §2' },
  { bookId: 'exo', chapter: 26, verseStart: 15, verseEnd: 30, livroNumero: 3, capitulo: 6, secao: 3, rotulo: 'Antiguidades III.6 §3' },
  { bookId: 'exo', chapter: 36, verseStart: 20, verseEnd: 34, livroNumero: 3, capitulo: 6, secao: 3, rotulo: 'Antiguidades III.6 §3' },
  { bookId: 'exo', chapter: 26, verseStart: 1, verseEnd: 14, livroNumero: 3, capitulo: 6, secao: 4, rotulo: 'Antiguidades III.6 §4' },
  { bookId: 'exo', chapter: 26, verseStart: 31, verseEnd: 37, livroNumero: 3, capitulo: 6, secao: 4, rotulo: 'Antiguidades III.6 §4' },
  { bookId: 'exo', chapter: 36, verseStart: 8, verseEnd: 19, livroNumero: 3, capitulo: 6, secao: 4, rotulo: 'Antiguidades III.6 §4' },
  { bookId: 'exo', chapter: 36, verseStart: 35, verseEnd: 38, livroNumero: 3, capitulo: 6, secao: 4, rotulo: 'Antiguidades III.6 §4' },
  { bookId: 'exo', chapter: 25, verseStart: 10, verseEnd: 22, livroNumero: 3, capitulo: 6, secao: 5, rotulo: 'Antiguidades III.6 §5' },
  { bookId: 'exo', chapter: 37, verseStart: 1, verseEnd: 9, livroNumero: 3, capitulo: 6, secao: 5, rotulo: 'Antiguidades III.6 §5' },
  { bookId: 'deu', chapter: 10, verseStart: 1, verseEnd: 5, livroNumero: 3, capitulo: 6, secao: 5, rotulo: 'Antiguidades III.6 §5' },
  { bookId: 'exo', chapter: 25, verseStart: 23, verseEnd: 30, livroNumero: 3, capitulo: 6, secao: 6, rotulo: 'Antiguidades III.6 §6' },
  { bookId: 'exo', chapter: 37, verseStart: 10, verseEnd: 16, livroNumero: 3, capitulo: 6, secao: 6, rotulo: 'Antiguidades III.6 §6' },
  { bookId: 'lev', chapter: 24, verseStart: 5, verseEnd: 9, livroNumero: 3, capitulo: 6, secao: 6, rotulo: 'Antiguidades III.6 §6' },
  { bookId: 'exo', chapter: 25, verseStart: 31, verseEnd: 40, livroNumero: 3, capitulo: 6, secao: 7, rotulo: 'Antiguidades III.6 §7' },
  { bookId: 'exo', chapter: 37, verseStart: 17, verseEnd: 24, livroNumero: 3, capitulo: 6, secao: 7, rotulo: 'Antiguidades III.6 §7' },
  { bookId: 'exo', chapter: 27, verseStart: 1, verseEnd: 8, livroNumero: 3, capitulo: 6, secao: 8, rotulo: 'Antiguidades III.6 §8' },
  { bookId: 'exo', chapter: 30, verseStart: 1, verseEnd: 10, livroNumero: 3, capitulo: 6, secao: 8, rotulo: 'Antiguidades III.6 §8' },
  { bookId: 'exo', chapter: 37, verseStart: 25, verseEnd: 28, livroNumero: 3, capitulo: 6, secao: 8, rotulo: 'Antiguidades III.6 §8' },
  { bookId: 'exo', chapter: 38, verseStart: 1, verseEnd: 7, livroNumero: 3, capitulo: 6, secao: 8, rotulo: 'Antiguidades III.6 §8' },
  { bookId: 'exo', chapter: 28, verseStart: 40, verseEnd: 43, livroNumero: 3, capitulo: 7, secao: 1, rotulo: 'Antiguidades III.7 §1' },
  { bookId: 'exo', chapter: 39, verseStart: 27, verseEnd: 29, livroNumero: 3, capitulo: 7, secao: 1, rotulo: 'Antiguidades III.7 §1' },
  { bookId: 'exo', chapter: 28, verseStart: 39, verseEnd: 40, livroNumero: 3, capitulo: 7, secao: 2, rotulo: 'Antiguidades III.7 §2' },
  { bookId: 'exo', chapter: 39, verseStart: 27, verseEnd: 29, livroNumero: 3, capitulo: 7, secao: 2, rotulo: 'Antiguidades III.7 §2' },
  { bookId: 'exo', chapter: 28, verseStart: 40, verseEnd: 40, livroNumero: 3, capitulo: 7, secao: 3, rotulo: 'Antiguidades III.7 §3' },
  { bookId: 'exo', chapter: 39, verseStart: 28, verseEnd: 28, livroNumero: 3, capitulo: 7, secao: 3, rotulo: 'Antiguidades III.7 §3' },
  { bookId: 'exo', chapter: 28, verseStart: 31, verseEnd: 35, livroNumero: 3, capitulo: 7, secao: 4, rotulo: 'Antiguidades III.7 §4' },
  { bookId: 'exo', chapter: 39, verseStart: 22, verseEnd: 26, livroNumero: 3, capitulo: 7, secao: 4, rotulo: 'Antiguidades III.7 §4' },
  { bookId: 'exo', chapter: 28, verseStart: 6, verseEnd: 30, livroNumero: 3, capitulo: 7, secao: 5, rotulo: 'Antiguidades III.7 §5' },
  { bookId: 'exo', chapter: 39, verseStart: 2, verseEnd: 21, livroNumero: 3, capitulo: 7, secao: 5, rotulo: 'Antiguidades III.7 §5' },
  { bookId: 'exo', chapter: 28, verseStart: 36, verseEnd: 38, livroNumero: 3, capitulo: 7, secao: 6, rotulo: 'Antiguidades III.7 §6' },
  { bookId: 'exo', chapter: 39, verseStart: 30, verseEnd: 31, livroNumero: 3, capitulo: 7, secao: 6, rotulo: 'Antiguidades III.7 §6' },
  { bookId: 'exo', chapter: 25, verseStart: 23, verseEnd: 40, livroNumero: 3, capitulo: 7, secao: 7, rotulo: 'Antiguidades III.7 §7' },
  { bookId: 'exo', chapter: 26, verseStart: 31, verseEnd: 35, livroNumero: 3, capitulo: 7, secao: 7, rotulo: 'Antiguidades III.7 §7' },
  { bookId: 'exo', chapter: 28, verseStart: 6, verseEnd: 38, livroNumero: 3, capitulo: 7, secao: 7, rotulo: 'Antiguidades III.7 §7' },
  { bookId: 'exo', chapter: 28, verseStart: 1, verseEnd: 4, livroNumero: 3, capitulo: 8, secao: 1, rotulo: 'Antiguidades III.8 §1' },
  { bookId: 'num', chapter: 4, verseStart: 5, verseEnd: 15, livroNumero: 3, capitulo: 8, secao: 2, rotulo: 'Antiguidades III.8 §2' },
  { bookId: 'exo', chapter: 30, verseStart: 11, verseEnd: 16, livroNumero: 3, capitulo: 8, secao: 2, rotulo: 'Antiguidades III.8 §2' },
  { bookId: 'exo', chapter: 38, verseStart: 25, verseEnd: 26, livroNumero: 3, capitulo: 8, secao: 2, rotulo: 'Antiguidades III.8 §2' },
  { bookId: 'exo', chapter: 30, verseStart: 22, verseEnd: 38, livroNumero: 3, capitulo: 8, secao: 3, rotulo: 'Antiguidades III.8 §3' },
  { bookId: 'exo', chapter: 27, verseStart: 20, verseEnd: 21, livroNumero: 3, capitulo: 8, secao: 3, rotulo: 'Antiguidades III.8 §3' },
  { bookId: 'lev', chapter: 24, verseStart: 1, verseEnd: 4, livroNumero: 3, capitulo: 8, secao: 3, rotulo: 'Antiguidades III.8 §3' },
  { bookId: 'exo', chapter: 31, verseStart: 1, verseEnd: 11, livroNumero: 3, capitulo: 8, secao: 4, rotulo: 'Antiguidades III.8 §4' },
  { bookId: 'exo', chapter: 35, verseStart: 30, verseEnd: 35, livroNumero: 3, capitulo: 8, secao: 4, rotulo: 'Antiguidades III.8 §4' },
  { bookId: 'exo', chapter: 40, verseStart: 1, verseEnd: 17, livroNumero: 3, capitulo: 8, secao: 4, rotulo: 'Antiguidades III.8 §4' },
  { bookId: 'exo', chapter: 40, verseStart: 34, verseEnd: 38, livroNumero: 3, capitulo: 8, secao: 5, rotulo: 'Antiguidades III.8 §5' },
  { bookId: 'lev', chapter: 8, verseStart: 1, verseEnd: 36, livroNumero: 3, capitulo: 8, secao: 6, rotulo: 'Antiguidades III.8 §6' },
  { bookId: 'lev', chapter: 9, verseStart: 1, verseEnd: 24, livroNumero: 3, capitulo: 8, secao: 6, rotulo: 'Antiguidades III.8 §6' },
  { bookId: 'lev', chapter: 10, verseStart: 1, verseEnd: 11, livroNumero: 3, capitulo: 8, secao: 7, rotulo: 'Antiguidades III.8 §7' },
  { bookId: 'exo', chapter: 33, verseStart: 7, verseEnd: 11, livroNumero: 3, capitulo: 8, secao: 8, rotulo: 'Antiguidades III.8 §8' },
  { bookId: 'exo', chapter: 28, verseStart: 9, verseEnd: 30, livroNumero: 3, capitulo: 8, secao: 9, rotulo: 'Antiguidades III.8 §9' },
  { bookId: 'num', chapter: 7, verseStart: 1, verseEnd: 89, livroNumero: 3, capitulo: 8, secao: 10, rotulo: 'Antiguidades III.8 §10' },
  { bookId: 'lev', chapter: 1, verseStart: 1, verseEnd: 17, livroNumero: 3, capitulo: 9, secao: 1, rotulo: 'Antiguidades III.9 §1' },
  { bookId: 'lev', chapter: 3, verseStart: 1, verseEnd: 17, livroNumero: 3, capitulo: 9, secao: 2, rotulo: 'Antiguidades III.9 §2' },
  { bookId: 'lev', chapter: 7, verseStart: 11, verseEnd: 21, livroNumero: 3, capitulo: 9, secao: 2, rotulo: 'Antiguidades III.9 §2' },
  { bookId: 'lev', chapter: 4, verseStart: 1, verseEnd: 35, livroNumero: 3, capitulo: 9, secao: 3, rotulo: 'Antiguidades III.9 §3' },
  { bookId: 'lev', chapter: 5, verseStart: 1, verseEnd: 13, livroNumero: 3, capitulo: 9, secao: 3, rotulo: 'Antiguidades III.9 §3' },
  { bookId: 'lev', chapter: 5, verseStart: 17, verseEnd: 19, livroNumero: 3, capitulo: 9, secao: 3, rotulo: 'Antiguidades III.9 §3' },
  { bookId: 'num', chapter: 15, verseStart: 1, verseEnd: 16, livroNumero: 3, capitulo: 9, secao: 4, rotulo: 'Antiguidades III.9 §4' },
  { bookId: 'lev', chapter: 2, verseStart: 1, verseEnd: 16, livroNumero: 3, capitulo: 9, secao: 4, rotulo: 'Antiguidades III.9 §4' },
  { bookId: 'lev', chapter: 6, verseStart: 19, verseEnd: 23, livroNumero: 3, capitulo: 9, secao: 4, rotulo: 'Antiguidades III.9 §4' },
  { bookId: 'lev', chapter: 22, verseStart: 27, verseEnd: 28, livroNumero: 3, capitulo: 9, secao: 4, rotulo: 'Antiguidades III.9 §4' },
  { bookId: 'num', chapter: 28, verseStart: 1, verseEnd: 15, livroNumero: 3, capitulo: 10, secao: 1, rotulo: 'Antiguidades III.10 §1' },
  { bookId: 'lev', chapter: 23, verseStart: 23, verseEnd: 25, livroNumero: 3, capitulo: 10, secao: 2, rotulo: 'Antiguidades III.10 §2' },
  { bookId: 'num', chapter: 29, verseStart: 1, verseEnd: 6, livroNumero: 3, capitulo: 10, secao: 2, rotulo: 'Antiguidades III.10 §2' },
  { bookId: 'lev', chapter: 16, verseStart: 1, verseEnd: 34, livroNumero: 3, capitulo: 10, secao: 3, rotulo: 'Antiguidades III.10 §3' },
  { bookId: 'lev', chapter: 23, verseStart: 26, verseEnd: 32, livroNumero: 3, capitulo: 10, secao: 3, rotulo: 'Antiguidades III.10 §3' },
  { bookId: 'num', chapter: 29, verseStart: 7, verseEnd: 11, livroNumero: 3, capitulo: 10, secao: 3, rotulo: 'Antiguidades III.10 §3' },
  { bookId: 'lev', chapter: 23, verseStart: 33, verseEnd: 44, livroNumero: 3, capitulo: 10, secao: 4, rotulo: 'Antiguidades III.10 §4' },
  { bookId: 'num', chapter: 29, verseStart: 12, verseEnd: 40, livroNumero: 3, capitulo: 10, secao: 4, rotulo: 'Antiguidades III.10 §4' },
  { bookId: 'exo', chapter: 12, verseStart: 1, verseEnd: 28, livroNumero: 3, capitulo: 10, secao: 5, rotulo: 'Antiguidades III.10 §5' },
  { bookId: 'lev', chapter: 23, verseStart: 4, verseEnd: 14, livroNumero: 3, capitulo: 10, secao: 5, rotulo: 'Antiguidades III.10 §5' },
  { bookId: 'num', chapter: 28, verseStart: 16, verseEnd: 25, livroNumero: 3, capitulo: 10, secao: 5, rotulo: 'Antiguidades III.10 §5' },
  { bookId: 'lev', chapter: 23, verseStart: 15, verseEnd: 22, livroNumero: 3, capitulo: 10, secao: 6, rotulo: 'Antiguidades III.10 §6' },
  { bookId: 'num', chapter: 28, verseStart: 26, verseEnd: 31, livroNumero: 3, capitulo: 10, secao: 6, rotulo: 'Antiguidades III.10 §6' },
  { bookId: 'lev', chapter: 24, verseStart: 5, verseEnd: 9, livroNumero: 3, capitulo: 10, secao: 7, rotulo: 'Antiguidades III.10 §7' },
  { bookId: 'lev', chapter: 6, verseStart: 19, verseEnd: 23, livroNumero: 3, capitulo: 10, secao: 7, rotulo: 'Antiguidades III.10 §7' },
  { bookId: 'num', chapter: 8, verseStart: 5, verseEnd: 26, livroNumero: 3, capitulo: 11, secao: 1, rotulo: 'Antiguidades III.11 §1' },
  { bookId: 'num', chapter: 3, verseStart: 5, verseEnd: 13, livroNumero: 3, capitulo: 11, secao: 1, rotulo: 'Antiguidades III.11 §1' },
  { bookId: 'lev', chapter: 11, verseStart: 1, verseEnd: 47, livroNumero: 3, capitulo: 11, secao: 2, rotulo: 'Antiguidades III.11 §2' },
  { bookId: 'lev', chapter: 17, verseStart: 10, verseEnd: 14, livroNumero: 3, capitulo: 11, secao: 2, rotulo: 'Antiguidades III.11 §2' },
  { bookId: 'lev', chapter: 7, verseStart: 23, verseEnd: 27, livroNumero: 3, capitulo: 11, secao: 2, rotulo: 'Antiguidades III.11 §2' },
  { bookId: 'lev', chapter: 13, verseStart: 1, verseEnd: 59, livroNumero: 3, capitulo: 11, secao: 3, rotulo: 'Antiguidades III.11 §3' },
  { bookId: 'lev', chapter: 14, verseStart: 1, verseEnd: 32, livroNumero: 3, capitulo: 11, secao: 3, rotulo: 'Antiguidades III.11 §3' },
  { bookId: 'lev', chapter: 15, verseStart: 1, verseEnd: 33, livroNumero: 3, capitulo: 11, secao: 3, rotulo: 'Antiguidades III.11 §3' },
  { bookId: 'num', chapter: 5, verseStart: 1, verseEnd: 4, livroNumero: 3, capitulo: 11, secao: 3, rotulo: 'Antiguidades III.11 §3' },
  { bookId: 'exo', chapter: 4, verseStart: 6, verseEnd: 7, livroNumero: 3, capitulo: 11, secao: 4, rotulo: 'Antiguidades III.11 §4' },
  { bookId: 'lev', chapter: 12, verseStart: 1, verseEnd: 8, livroNumero: 3, capitulo: 11, secao: 5, rotulo: 'Antiguidades III.11 §5' },
  { bookId: 'num', chapter: 5, verseStart: 11, verseEnd: 31, livroNumero: 3, capitulo: 11, secao: 6, rotulo: 'Antiguidades III.11 §6' },
  { bookId: 'lev', chapter: 18, verseStart: 6, verseEnd: 23, livroNumero: 3, capitulo: 12, secao: 1, rotulo: 'Antiguidades III.12 §1' },
  { bookId: 'lev', chapter: 20, verseStart: 10, verseEnd: 21, livroNumero: 3, capitulo: 12, secao: 1, rotulo: 'Antiguidades III.12 §1' },
  { bookId: 'lev', chapter: 21, verseStart: 1, verseEnd: 24, livroNumero: 3, capitulo: 12, secao: 2, rotulo: 'Antiguidades III.12 §2' },
  { bookId: 'lev', chapter: 22, verseStart: 17, verseEnd: 25, livroNumero: 3, capitulo: 12, secao: 2, rotulo: 'Antiguidades III.12 §2' },
  { bookId: 'lev', chapter: 10, verseStart: 8, verseEnd: 11, livroNumero: 3, capitulo: 12, secao: 2, rotulo: 'Antiguidades III.12 §2' },
  { bookId: 'lev', chapter: 25, verseStart: 1, verseEnd: 55, livroNumero: 3, capitulo: 12, secao: 3, rotulo: 'Antiguidades III.12 §3' },
  { bookId: 'exo', chapter: 23, verseStart: 10, verseEnd: 11, livroNumero: 3, capitulo: 12, secao: 3, rotulo: 'Antiguidades III.12 §3' },
  { bookId: 'num', chapter: 1, verseStart: 1, verseEnd: 46, livroNumero: 3, capitulo: 12, secao: 4, rotulo: 'Antiguidades III.12 §4' },
  { bookId: 'num', chapter: 1, verseStart: 47, verseEnd: 54, livroNumero: 3, capitulo: 12, secao: 4, rotulo: 'Antiguidades III.12 §4' },
  { bookId: 'num', chapter: 2, verseStart: 1, verseEnd: 34, livroNumero: 3, capitulo: 12, secao: 5, rotulo: 'Antiguidades III.12 §5' },
  { bookId: 'num', chapter: 3, verseStart: 14, verseEnd: 39, livroNumero: 3, capitulo: 12, secao: 5, rotulo: 'Antiguidades III.12 §5' },
  { bookId: 'num', chapter: 9, verseStart: 15, verseEnd: 23, livroNumero: 3, capitulo: 12, secao: 5, rotulo: 'Antiguidades III.12 §5' },
  { bookId: 'num', chapter: 10, verseStart: 1, verseEnd: 10, livroNumero: 3, capitulo: 12, secao: 6, rotulo: 'Antiguidades III.12 §6' },
  { bookId: 'num', chapter: 9, verseStart: 1, verseEnd: 14, livroNumero: 3, capitulo: 12, secao: 6, rotulo: 'Antiguidades III.12 §6' },
  { bookId: 'num', chapter: 10, verseStart: 11, verseEnd: 13, livroNumero: 3, capitulo: 13, secao: 1, rotulo: 'Antiguidades III.13 §1' },
  { bookId: 'num', chapter: 11, verseStart: 4, verseEnd: 35, livroNumero: 3, capitulo: 13, secao: 1, rotulo: 'Antiguidades III.13 §1' },
  { bookId: 'num', chapter: 12, verseStart: 16, verseEnd: 16, livroNumero: 3, capitulo: 14, secao: 1, rotulo: 'Antiguidades III.14 §1' },
  { bookId: 'num', chapter: 13, verseStart: 1, verseEnd: 3, livroNumero: 3, capitulo: 14, secao: 1, rotulo: 'Antiguidades III.14 §1' },
  { bookId: 'deu', chapter: 1, verseStart: 19, verseEnd: 22, livroNumero: 3, capitulo: 14, secao: 1, rotulo: 'Antiguidades III.14 §1' },
  { bookId: 'num', chapter: 13, verseStart: 4, verseEnd: 33, livroNumero: 3, capitulo: 14, secao: 2, rotulo: 'Antiguidades III.14 §2' },
  { bookId: 'deu', chapter: 1, verseStart: 23, verseEnd: 25, livroNumero: 3, capitulo: 14, secao: 2, rotulo: 'Antiguidades III.14 §2' },
  { bookId: 'num', chapter: 14, verseStart: 1, verseEnd: 4, livroNumero: 3, capitulo: 14, secao: 3, rotulo: 'Antiguidades III.14 §3' },
  { bookId: 'num', chapter: 13, verseStart: 30, verseEnd: 30, livroNumero: 3, capitulo: 14, secao: 4, rotulo: 'Antiguidades III.14 §4' },
  { bookId: 'num', chapter: 14, verseStart: 5, verseEnd: 10, livroNumero: 3, capitulo: 14, secao: 4, rotulo: 'Antiguidades III.14 §4' },
  { bookId: 'deu', chapter: 1, verseStart: 29, verseEnd: 31, livroNumero: 3, capitulo: 14, secao: 4, rotulo: 'Antiguidades III.14 §4' },
  { bookId: 'num', chapter: 14, verseStart: 11, verseEnd: 35, livroNumero: 3, capitulo: 15, secao: 1, rotulo: 'Antiguidades III.15 §1' },
  { bookId: 'deu', chapter: 1, verseStart: 34, verseEnd: 40, livroNumero: 3, capitulo: 15, secao: 1, rotulo: 'Antiguidades III.15 §1' },
  { bookId: 'num', chapter: 14, verseStart: 39, verseEnd: 40, livroNumero: 3, capitulo: 15, secao: 2, rotulo: 'Antiguidades III.15 §2' },
  { bookId: 'deu', chapter: 1, verseStart: 41, verseEnd: 45, livroNumero: 3, capitulo: 15, secao: 2, rotulo: 'Antiguidades III.15 §2' },
  { bookId: 'num', chapter: 14, verseStart: 39, verseEnd: 42, livroNumero: 4, capitulo: 1, secao: 1, rotulo: 'Antiguidades IV.1 §1' },
  { bookId: 'deu', chapter: 1, verseStart: 41, verseEnd: 43, livroNumero: 4, capitulo: 1, secao: 1, rotulo: 'Antiguidades IV.1 §1' },
  { bookId: 'num', chapter: 14, verseStart: 43, verseEnd: 45, livroNumero: 4, capitulo: 1, secao: 2, rotulo: 'Antiguidades IV.1 §2' },
  { bookId: 'deu', chapter: 1, verseStart: 44, verseEnd: 44, livroNumero: 4, capitulo: 1, secao: 2, rotulo: 'Antiguidades IV.1 §2' },
  { bookId: 'num', chapter: 14, verseStart: 25, verseEnd: 25, livroNumero: 4, capitulo: 1, secao: 3, rotulo: 'Antiguidades IV.1 §3' },
  { bookId: 'deu', chapter: 1, verseStart: 45, verseEnd: 46, livroNumero: 4, capitulo: 1, secao: 3, rotulo: 'Antiguidades IV.1 §3' },
  { bookId: 'num', chapter: 16, verseStart: 1, verseEnd: 3, livroNumero: 4, capitulo: 2, secao: 1, rotulo: 'Antiguidades IV.2 §1' },
  { bookId: 'num', chapter: 16, verseStart: 1, verseEnd: 3, livroNumero: 4, capitulo: 2, secao: 2, rotulo: 'Antiguidades IV.2 §2' },
  { bookId: 'num', chapter: 16, verseStart: 2, verseEnd: 3, livroNumero: 4, capitulo: 2, secao: 3, rotulo: 'Antiguidades IV.2 §3' },
  { bookId: 'num', chapter: 16, verseStart: 18, verseEnd: 19, livroNumero: 4, capitulo: 2, secao: 3, rotulo: 'Antiguidades IV.2 §3' },
  { bookId: 'num', chapter: 16, verseStart: 4, verseEnd: 11, livroNumero: 4, capitulo: 2, secao: 4, rotulo: 'Antiguidades IV.2 §4' },
  { bookId: 'num', chapter: 16, verseStart: 16, verseEnd: 18, livroNumero: 4, capitulo: 2, secao: 4, rotulo: 'Antiguidades IV.2 §4' },
  { bookId: 'exo', chapter: 28, verseStart: 1, verseEnd: 1, livroNumero: 4, capitulo: 2, secao: 4, rotulo: 'Antiguidades IV.2 §4' },
  { bookId: 'num', chapter: 16, verseStart: 12, verseEnd: 15, livroNumero: 4, capitulo: 3, secao: 1, rotulo: 'Antiguidades IV.3 §1' },
  { bookId: 'num', chapter: 16, verseStart: 18, verseEnd: 19, livroNumero: 4, capitulo: 3, secao: 1, rotulo: 'Antiguidades IV.3 §1' },
  { bookId: 'num', chapter: 16, verseStart: 25, verseEnd: 27, livroNumero: 4, capitulo: 3, secao: 1, rotulo: 'Antiguidades IV.3 §1' },
  { bookId: 'num', chapter: 16, verseStart: 28, verseEnd: 30, livroNumero: 4, capitulo: 3, secao: 2, rotulo: 'Antiguidades IV.3 §2' },
  { bookId: 'exo', chapter: 19, verseStart: 16, verseEnd: 20, livroNumero: 4, capitulo: 3, secao: 2, rotulo: 'Antiguidades IV.3 §2' },
  { bookId: 'exo', chapter: 14, verseStart: 21, verseEnd: 31, livroNumero: 4, capitulo: 3, secao: 2, rotulo: 'Antiguidades IV.3 §2' },
  { bookId: 'exo', chapter: 15, verseStart: 23, verseEnd: 25, livroNumero: 4, capitulo: 3, secao: 2, rotulo: 'Antiguidades IV.3 §2' },
  { bookId: 'exo', chapter: 16, verseStart: 13, verseEnd: 15, livroNumero: 4, capitulo: 3, secao: 2, rotulo: 'Antiguidades IV.3 §2' },
  { bookId: 'exo', chapter: 17, verseStart: 5, verseEnd: 6, livroNumero: 4, capitulo: 3, secao: 2, rotulo: 'Antiguidades IV.3 §2' },
  { bookId: 'num', chapter: 16, verseStart: 31, verseEnd: 34, livroNumero: 4, capitulo: 3, secao: 3, rotulo: 'Antiguidades IV.3 §3' },
  { bookId: 'num', chapter: 16, verseStart: 35, verseEnd: 40, livroNumero: 4, capitulo: 3, secao: 4, rotulo: 'Antiguidades IV.3 §4' },
  { bookId: 'num', chapter: 16, verseStart: 41, verseEnd: 50, livroNumero: 4, capitulo: 4, secao: 1, rotulo: 'Antiguidades IV.4 §1' },
  { bookId: 'num', chapter: 17, verseStart: 1, verseEnd: 13, livroNumero: 4, capitulo: 4, secao: 2, rotulo: 'Antiguidades IV.4 §2' },
  { bookId: 'num', chapter: 35, verseStart: 1, verseEnd: 8, livroNumero: 4, capitulo: 4, secao: 3, rotulo: 'Antiguidades IV.4 §3' },
  { bookId: 'num', chapter: 18, verseStart: 21, verseEnd: 24, livroNumero: 4, capitulo: 4, secao: 3, rotulo: 'Antiguidades IV.4 §3' },
  { bookId: 'num', chapter: 18, verseStart: 8, verseEnd: 20, livroNumero: 4, capitulo: 4, secao: 4, rotulo: 'Antiguidades IV.4 §4' },
  { bookId: 'num', chapter: 18, verseStart: 25, verseEnd: 32, livroNumero: 4, capitulo: 4, secao: 4, rotulo: 'Antiguidades IV.4 §4' },
  { bookId: 'num', chapter: 6, verseStart: 1, verseEnd: 21, livroNumero: 4, capitulo: 4, secao: 4, rotulo: 'Antiguidades IV.4 §4' },
  { bookId: 'lev', chapter: 27, verseStart: 1, verseEnd: 8, livroNumero: 4, capitulo: 4, secao: 4, rotulo: 'Antiguidades IV.4 §4' },
  { bookId: 'deu', chapter: 18, verseStart: 1, verseEnd: 5, livroNumero: 4, capitulo: 4, secao: 4, rotulo: 'Antiguidades IV.4 §4' },
  { bookId: 'num', chapter: 20, verseStart: 14, verseEnd: 21, livroNumero: 4, capitulo: 4, secao: 5, rotulo: 'Antiguidades IV.4 §5' },
  { bookId: 'deu', chapter: 2, verseStart: 2, verseEnd: 8, livroNumero: 4, capitulo: 4, secao: 5, rotulo: 'Antiguidades IV.4 §5' },
  { bookId: 'num', chapter: 20, verseStart: 1, verseEnd: 1, livroNumero: 4, capitulo: 4, secao: 6, rotulo: 'Antiguidades IV.4 §6' },
  { bookId: 'num', chapter: 19, verseStart: 1, verseEnd: 22, livroNumero: 4, capitulo: 4, secao: 6, rotulo: 'Antiguidades IV.4 §6' },
  { bookId: 'num', chapter: 20, verseStart: 22, verseEnd: 29, livroNumero: 4, capitulo: 4, secao: 7, rotulo: 'Antiguidades IV.4 §7' },
  { bookId: 'num', chapter: 33, verseStart: 38, verseEnd: 39, livroNumero: 4, capitulo: 4, secao: 7, rotulo: 'Antiguidades IV.4 §7' },
  { bookId: 'num', chapter: 20, verseStart: 29, verseEnd: 29, livroNumero: 4, capitulo: 5, secao: 1, rotulo: 'Antiguidades IV.5 §1' },
  { bookId: 'num', chapter: 21, verseStart: 13, verseEnd: 15, livroNumero: 4, capitulo: 5, secao: 1, rotulo: 'Antiguidades IV.5 §1' },
  { bookId: 'num', chapter: 21, verseStart: 21, verseEnd: 23, livroNumero: 4, capitulo: 5, secao: 1, rotulo: 'Antiguidades IV.5 §1' },
  { bookId: 'deu', chapter: 2, verseStart: 24, verseEnd: 30, livroNumero: 4, capitulo: 5, secao: 1, rotulo: 'Antiguidades IV.5 §1' },
  { bookId: 'num', chapter: 21, verseStart: 23, verseEnd: 26, livroNumero: 4, capitulo: 5, secao: 2, rotulo: 'Antiguidades IV.5 §2' },
  { bookId: 'deu', chapter: 2, verseStart: 32, verseEnd: 36, livroNumero: 4, capitulo: 5, secao: 2, rotulo: 'Antiguidades IV.5 §2' },
  { bookId: 'num', chapter: 21, verseStart: 33, verseEnd: 35, livroNumero: 4, capitulo: 5, secao: 3, rotulo: 'Antiguidades IV.5 §3' },
  { bookId: 'deu', chapter: 3, verseStart: 1, verseEnd: 11, livroNumero: 4, capitulo: 5, secao: 3, rotulo: 'Antiguidades IV.5 §3' },
  { bookId: 'num', chapter: 22, verseStart: 1, verseEnd: 1, livroNumero: 4, capitulo: 6, secao: 1, rotulo: 'Antiguidades IV.6 §1' },
  { bookId: 'num', chapter: 22, verseStart: 2, verseEnd: 20, livroNumero: 4, capitulo: 6, secao: 2, rotulo: 'Antiguidades IV.6 §2' },
  { bookId: 'num', chapter: 22, verseStart: 15, verseEnd: 35, livroNumero: 4, capitulo: 6, secao: 3, rotulo: 'Antiguidades IV.6 §3' },
  { bookId: 'num', chapter: 22, verseStart: 36, verseEnd: 41, livroNumero: 4, capitulo: 6, secao: 4, rotulo: 'Antiguidades IV.6 §4' },
  { bookId: 'num', chapter: 23, verseStart: 1, verseEnd: 12, livroNumero: 4, capitulo: 6, secao: 4, rotulo: 'Antiguidades IV.6 §4' },
  { bookId: 'num', chapter: 23, verseStart: 11, verseEnd: 27, livroNumero: 4, capitulo: 6, secao: 5, rotulo: 'Antiguidades IV.6 §5' },
  { bookId: 'num', chapter: 24, verseStart: 1, verseEnd: 25, livroNumero: 4, capitulo: 6, secao: 5, rotulo: 'Antiguidades IV.6 §5' },
  { bookId: 'num', chapter: 24, verseStart: 25, verseEnd: 25, livroNumero: 4, capitulo: 6, secao: 6, rotulo: 'Antiguidades IV.6 §6' },
  { bookId: 'num', chapter: 31, verseStart: 16, verseEnd: 16, livroNumero: 4, capitulo: 6, secao: 6, rotulo: 'Antiguidades IV.6 §6' },
  { bookId: 'num', chapter: 25, verseStart: 1, verseEnd: 3, livroNumero: 4, capitulo: 6, secao: 7, rotulo: 'Antiguidades IV.6 §7' },
  { bookId: 'num', chapter: 25, verseStart: 1, verseEnd: 3, livroNumero: 4, capitulo: 6, secao: 8, rotulo: 'Antiguidades IV.6 §8' },
  { bookId: 'num', chapter: 25, verseStart: 1, verseEnd: 5, livroNumero: 4, capitulo: 6, secao: 9, rotulo: 'Antiguidades IV.6 §9' },
  { bookId: 'num', chapter: 25, verseStart: 4, verseEnd: 9, livroNumero: 4, capitulo: 6, secao: 10, rotulo: 'Antiguidades IV.6 §10' },
  { bookId: 'num', chapter: 25, verseStart: 14, verseEnd: 15, livroNumero: 4, capitulo: 6, secao: 10, rotulo: 'Antiguidades IV.6 §10' },
  { bookId: 'num', chapter: 25, verseStart: 6, verseEnd: 9, livroNumero: 4, capitulo: 6, secao: 11, rotulo: 'Antiguidades IV.6 §11' },
  { bookId: 'num', chapter: 25, verseStart: 6, verseEnd: 15, livroNumero: 4, capitulo: 6, secao: 12, rotulo: 'Antiguidades IV.6 §12' },
  { bookId: 'num', chapter: 31, verseStart: 1, verseEnd: 2, livroNumero: 4, capitulo: 6, secao: 13, rotulo: 'Antiguidades IV.6 §13' },
  { bookId: 'num', chapter: 31, verseStart: 16, verseEnd: 16, livroNumero: 4, capitulo: 6, secao: 13, rotulo: 'Antiguidades IV.6 §13' },
  { bookId: 'num', chapter: 25, verseStart: 1, verseEnd: 18, livroNumero: 4, capitulo: 7, secao: 1, rotulo: 'Antiguidades IV.7 §1' },
  { bookId: 'num', chapter: 31, verseStart: 1, verseEnd: 54, livroNumero: 4, capitulo: 7, secao: 1, rotulo: 'Antiguidades IV.7 §1' },
  { bookId: 'num', chapter: 27, verseStart: 12, verseEnd: 23, livroNumero: 4, capitulo: 7, secao: 2, rotulo: 'Antiguidades IV.7 §2' },
  { bookId: 'num', chapter: 32, verseStart: 1, verseEnd: 42, livroNumero: 4, capitulo: 7, secao: 3, rotulo: 'Antiguidades IV.7 §3' },
  { bookId: 'num', chapter: 35, verseStart: 1, verseEnd: 34, livroNumero: 4, capitulo: 7, secao: 4, rotulo: 'Antiguidades IV.7 §4' },
  { bookId: 'deu', chapter: 4, verseStart: 41, verseEnd: 43, livroNumero: 4, capitulo: 7, secao: 4, rotulo: 'Antiguidades IV.7 §4' },
  { bookId: 'deu', chapter: 19, verseStart: 1, verseEnd: 13, livroNumero: 4, capitulo: 7, secao: 4, rotulo: 'Antiguidades IV.7 §4' },
  { bookId: 'num', chapter: 27, verseStart: 1, verseEnd: 11, livroNumero: 4, capitulo: 7, secao: 5, rotulo: 'Antiguidades IV.7 §5' },
  { bookId: 'num', chapter: 36, verseStart: 1, verseEnd: 13, livroNumero: 4, capitulo: 7, secao: 5, rotulo: 'Antiguidades IV.7 §5' },
  { bookId: 'deu', chapter: 1, verseStart: 1, verseEnd: 5, livroNumero: 4, capitulo: 8, secao: 1, rotulo: 'Antiguidades IV.8 §1' },
  { bookId: 'deu', chapter: 31, verseStart: 1, verseEnd: 2, livroNumero: 4, capitulo: 8, secao: 1, rotulo: 'Antiguidades IV.8 §1' },
  { bookId: 'deu', chapter: 4, verseStart: 1, verseEnd: 40, livroNumero: 4, capitulo: 8, secao: 2, rotulo: 'Antiguidades IV.8 §2' },
  { bookId: 'deu', chapter: 7, verseStart: 1, verseEnd: 5, livroNumero: 4, capitulo: 8, secao: 2, rotulo: 'Antiguidades IV.8 §2' },
  { bookId: 'deu', chapter: 28, verseStart: 1, verseEnd: 68, livroNumero: 4, capitulo: 8, secao: 2, rotulo: 'Antiguidades IV.8 §2' },
  { bookId: 'deu', chapter: 31, verseStart: 1, verseEnd: 8, livroNumero: 4, capitulo: 8, secao: 2, rotulo: 'Antiguidades IV.8 §2' },
  { bookId: 'deu', chapter: 31, verseStart: 9, verseEnd: 13, livroNumero: 4, capitulo: 8, secao: 3, rotulo: 'Antiguidades IV.8 §3' },
  { bookId: 'deu', chapter: 31, verseStart: 24, verseEnd: 30, livroNumero: 4, capitulo: 8, secao: 3, rotulo: 'Antiguidades IV.8 §3' },
  { bookId: 'deu', chapter: 12, verseStart: 1, verseEnd: 1, livroNumero: 4, capitulo: 8, secao: 4, rotulo: 'Antiguidades IV.8 §4' },
  { bookId: 'deu', chapter: 12, verseStart: 1, verseEnd: 14, livroNumero: 4, capitulo: 8, secao: 5, rotulo: 'Antiguidades IV.8 §5' },
  { bookId: 'exo', chapter: 20, verseStart: 24, verseEnd: 26, livroNumero: 4, capitulo: 8, secao: 5, rotulo: 'Antiguidades IV.8 §5' },
  { bookId: 'lev', chapter: 24, verseStart: 10, verseEnd: 23, livroNumero: 4, capitulo: 8, secao: 6, rotulo: 'Antiguidades IV.8 §6' },
  { bookId: 'deu', chapter: 21, verseStart: 22, verseEnd: 23, livroNumero: 4, capitulo: 8, secao: 6, rotulo: 'Antiguidades IV.8 §6' },
  { bookId: 'exo', chapter: 23, verseStart: 14, verseEnd: 17, livroNumero: 4, capitulo: 8, secao: 7, rotulo: 'Antiguidades IV.8 §7' },
  { bookId: 'deu', chapter: 16, verseStart: 16, verseEnd: 17, livroNumero: 4, capitulo: 8, secao: 7, rotulo: 'Antiguidades IV.8 §7' },
  { bookId: 'deu', chapter: 14, verseStart: 22, verseEnd: 29, livroNumero: 4, capitulo: 8, secao: 8, rotulo: 'Antiguidades IV.8 §8' },
  { bookId: 'deu', chapter: 23, verseStart: 17, verseEnd: 18, livroNumero: 4, capitulo: 8, secao: 9, rotulo: 'Antiguidades IV.8 §9' },
  { bookId: 'exo', chapter: 22, verseStart: 28, verseEnd: 28, livroNumero: 4, capitulo: 8, secao: 10, rotulo: 'Antiguidades IV.8 §10' },
  { bookId: 'deu', chapter: 7, verseStart: 25, verseEnd: 26, livroNumero: 4, capitulo: 8, secao: 10, rotulo: 'Antiguidades IV.8 §10' },
  { bookId: 'lev', chapter: 19, verseStart: 19, verseEnd: 19, livroNumero: 4, capitulo: 8, secao: 11, rotulo: 'Antiguidades IV.8 §11' },
  { bookId: 'deu', chapter: 22, verseStart: 11, verseEnd: 11, livroNumero: 4, capitulo: 8, secao: 11, rotulo: 'Antiguidades IV.8 §11' },
  { bookId: 'deu', chapter: 31, verseStart: 9, verseEnd: 13, livroNumero: 4, capitulo: 8, secao: 12, rotulo: 'Antiguidades IV.8 §12' },
  { bookId: 'deu', chapter: 6, verseStart: 4, verseEnd: 9, livroNumero: 4, capitulo: 8, secao: 13, rotulo: 'Antiguidades IV.8 §13' },
  { bookId: 'deu', chapter: 11, verseStart: 18, verseEnd: 21, livroNumero: 4, capitulo: 8, secao: 13, rotulo: 'Antiguidades IV.8 §13' },
  { bookId: 'exo', chapter: 13, verseStart: 9, verseEnd: 10, livroNumero: 4, capitulo: 8, secao: 13, rotulo: 'Antiguidades IV.8 §13' },
  { bookId: 'deu', chapter: 16, verseStart: 18, verseEnd: 20, livroNumero: 4, capitulo: 8, secao: 14, rotulo: 'Antiguidades IV.8 §14' },
  { bookId: 'deu', chapter: 17, verseStart: 8, verseEnd: 13, livroNumero: 4, capitulo: 8, secao: 14, rotulo: 'Antiguidades IV.8 §14' },
  { bookId: 'deu', chapter: 17, verseStart: 6, verseEnd: 6, livroNumero: 4, capitulo: 8, secao: 15, rotulo: 'Antiguidades IV.8 §15' },
  { bookId: 'deu', chapter: 19, verseStart: 15, verseEnd: 21, livroNumero: 4, capitulo: 8, secao: 15, rotulo: 'Antiguidades IV.8 §15' },
  { bookId: 'deu', chapter: 21, verseStart: 1, verseEnd: 9, livroNumero: 4, capitulo: 8, secao: 16, rotulo: 'Antiguidades IV.8 §16' },
  { bookId: 'deu', chapter: 17, verseStart: 14, verseEnd: 20, livroNumero: 4, capitulo: 8, secao: 17, rotulo: 'Antiguidades IV.8 §17' },
  { bookId: 'deu', chapter: 19, verseStart: 14, verseEnd: 14, livroNumero: 4, capitulo: 8, secao: 18, rotulo: 'Antiguidades IV.8 §18' },
  { bookId: 'deu', chapter: 27, verseStart: 17, verseEnd: 17, livroNumero: 4, capitulo: 8, secao: 18, rotulo: 'Antiguidades IV.8 §18' },
  { bookId: 'lev', chapter: 19, verseStart: 23, verseEnd: 25, livroNumero: 4, capitulo: 8, secao: 19, rotulo: 'Antiguidades IV.8 §19' },
  { bookId: 'deu', chapter: 22, verseStart: 9, verseEnd: 11, livroNumero: 4, capitulo: 8, secao: 20, rotulo: 'Antiguidades IV.8 §20' },
  { bookId: 'lev', chapter: 19, verseStart: 19, verseEnd: 19, livroNumero: 4, capitulo: 8, secao: 20, rotulo: 'Antiguidades IV.8 §20' },
  { bookId: 'lev', chapter: 19, verseStart: 9, verseEnd: 10, livroNumero: 4, capitulo: 8, secao: 21, rotulo: 'Antiguidades IV.8 §21' },
  { bookId: 'deu', chapter: 24, verseStart: 19, verseEnd: 22, livroNumero: 4, capitulo: 8, secao: 21, rotulo: 'Antiguidades IV.8 §21' },
  { bookId: 'deu', chapter: 25, verseStart: 4, verseEnd: 4, livroNumero: 4, capitulo: 8, secao: 21, rotulo: 'Antiguidades IV.8 §21' },
  { bookId: 'deu', chapter: 23, verseStart: 24, verseEnd: 25, livroNumero: 4, capitulo: 8, secao: 21, rotulo: 'Antiguidades IV.8 §21' },
  { bookId: 'deu', chapter: 25, verseStart: 1, verseEnd: 3, livroNumero: 4, capitulo: 8, secao: 21, rotulo: 'Antiguidades IV.8 §21' },
  { bookId: 'deu', chapter: 14, verseStart: 28, verseEnd: 29, livroNumero: 4, capitulo: 8, secao: 22, rotulo: 'Antiguidades IV.8 §22' },
  { bookId: 'deu', chapter: 26, verseStart: 1, verseEnd: 15, livroNumero: 4, capitulo: 8, secao: 22, rotulo: 'Antiguidades IV.8 §22' },
  { bookId: 'deu', chapter: 22, verseStart: 13, verseEnd: 30, livroNumero: 4, capitulo: 8, secao: 23, rotulo: 'Antiguidades IV.8 §23' },
  { bookId: 'lev', chapter: 21, verseStart: 7, verseEnd: 9, livroNumero: 4, capitulo: 8, secao: 23, rotulo: 'Antiguidades IV.8 §23' },
  { bookId: 'deu', chapter: 21, verseStart: 15, verseEnd: 17, livroNumero: 4, capitulo: 8, secao: 23, rotulo: 'Antiguidades IV.8 §23' },
  { bookId: 'exo', chapter: 22, verseStart: 16, verseEnd: 17, livroNumero: 4, capitulo: 8, secao: 23, rotulo: 'Antiguidades IV.8 §23' },
  { bookId: 'deu', chapter: 24, verseStart: 1, verseEnd: 5, livroNumero: 4, capitulo: 8, secao: 23, rotulo: 'Antiguidades IV.8 §23' },
  { bookId: 'deu', chapter: 25, verseStart: 5, verseEnd: 10, livroNumero: 4, capitulo: 8, secao: 23, rotulo: 'Antiguidades IV.8 §23' },
  { bookId: 'deu', chapter: 21, verseStart: 10, verseEnd: 14, livroNumero: 4, capitulo: 8, secao: 23, rotulo: 'Antiguidades IV.8 §23' },
  { bookId: 'deu', chapter: 21, verseStart: 18, verseEnd: 23, livroNumero: 4, capitulo: 8, secao: 24, rotulo: 'Antiguidades IV.8 §24' },
  { bookId: 'exo', chapter: 20, verseStart: 12, verseEnd: 12, livroNumero: 4, capitulo: 8, secao: 24, rotulo: 'Antiguidades IV.8 §24' },
  { bookId: 'deu', chapter: 23, verseStart: 19, verseEnd: 20, livroNumero: 4, capitulo: 8, secao: 25, rotulo: 'Antiguidades IV.8 §25' },
  { bookId: 'exo', chapter: 22, verseStart: 25, verseEnd: 25, livroNumero: 4, capitulo: 8, secao: 25, rotulo: 'Antiguidades IV.8 §25' },
  { bookId: 'lev', chapter: 25, verseStart: 35, verseEnd: 37, livroNumero: 4, capitulo: 8, secao: 25, rotulo: 'Antiguidades IV.8 §25' },
  { bookId: 'deu', chapter: 24, verseStart: 10, verseEnd: 13, livroNumero: 4, capitulo: 8, secao: 26, rotulo: 'Antiguidades IV.8 §26' },
  { bookId: 'deu', chapter: 24, verseStart: 6, verseEnd: 6, livroNumero: 4, capitulo: 8, secao: 26, rotulo: 'Antiguidades IV.8 §26' },
  { bookId: 'exo', chapter: 22, verseStart: 26, verseEnd: 27, livroNumero: 4, capitulo: 8, secao: 26, rotulo: 'Antiguidades IV.8 §26' },
  { bookId: 'exo', chapter: 21, verseStart: 16, verseEnd: 16, livroNumero: 4, capitulo: 8, secao: 27, rotulo: 'Antiguidades IV.8 §27' },
  { bookId: 'deu', chapter: 24, verseStart: 7, verseEnd: 7, livroNumero: 4, capitulo: 8, secao: 27, rotulo: 'Antiguidades IV.8 §27' },
  { bookId: 'exo', chapter: 22, verseStart: 1, verseEnd: 4, livroNumero: 4, capitulo: 8, secao: 27, rotulo: 'Antiguidades IV.8 §27' },
  { bookId: 'exo', chapter: 21, verseStart: 2, verseEnd: 6, livroNumero: 4, capitulo: 8, secao: 28, rotulo: 'Antiguidades IV.8 §28' },
  { bookId: 'deu', chapter: 15, verseStart: 12, verseEnd: 18, livroNumero: 4, capitulo: 8, secao: 28, rotulo: 'Antiguidades IV.8 §28' },
  { bookId: 'lev', chapter: 25, verseStart: 39, verseEnd: 41, livroNumero: 4, capitulo: 8, secao: 28, rotulo: 'Antiguidades IV.8 §28' },
  { bookId: 'deu', chapter: 22, verseStart: 1, verseEnd: 3, livroNumero: 4, capitulo: 8, secao: 29, rotulo: 'Antiguidades IV.8 §29' },
  { bookId: 'exo', chapter: 23, verseStart: 4, verseEnd: 4, livroNumero: 4, capitulo: 8, secao: 29, rotulo: 'Antiguidades IV.8 §29' },
  { bookId: 'exo', chapter: 23, verseStart: 5, verseEnd: 5, livroNumero: 4, capitulo: 8, secao: 30, rotulo: 'Antiguidades IV.8 §30' },
  { bookId: 'deu', chapter: 22, verseStart: 4, verseEnd: 4, livroNumero: 4, capitulo: 8, secao: 30, rotulo: 'Antiguidades IV.8 §30' },
  { bookId: 'deu', chapter: 27, verseStart: 18, verseEnd: 18, livroNumero: 4, capitulo: 8, secao: 31, rotulo: 'Antiguidades IV.8 §31' },
  { bookId: 'lev', chapter: 19, verseStart: 14, verseEnd: 14, livroNumero: 4, capitulo: 8, secao: 31, rotulo: 'Antiguidades IV.8 §31' },
  { bookId: 'lev', chapter: 19, verseStart: 14, verseEnd: 14, livroNumero: 4, capitulo: 8, secao: 32, rotulo: 'Antiguidades IV.8 §32' },
  { bookId: 'exo', chapter: 21, verseStart: 18, verseEnd: 25, livroNumero: 4, capitulo: 8, secao: 33, rotulo: 'Antiguidades IV.8 §33' },
  { bookId: 'exo', chapter: 22, verseStart: 18, verseEnd: 18, livroNumero: 4, capitulo: 8, secao: 34, rotulo: 'Antiguidades IV.8 §34' },
  { bookId: 'deu', chapter: 18, verseStart: 10, verseEnd: 12, livroNumero: 4, capitulo: 8, secao: 34, rotulo: 'Antiguidades IV.8 §34' },
  { bookId: 'lev', chapter: 24, verseStart: 19, verseEnd: 20, livroNumero: 4, capitulo: 8, secao: 35, rotulo: 'Antiguidades IV.8 §35' },
  { bookId: 'exo', chapter: 21, verseStart: 24, verseEnd: 25, livroNumero: 4, capitulo: 8, secao: 35, rotulo: 'Antiguidades IV.8 §35' },
  { bookId: 'deu', chapter: 19, verseStart: 21, verseEnd: 21, livroNumero: 4, capitulo: 8, secao: 35, rotulo: 'Antiguidades IV.8 §35' },
  { bookId: 'exo', chapter: 21, verseStart: 28, verseEnd: 36, livroNumero: 4, capitulo: 8, secao: 36, rotulo: 'Antiguidades IV.8 §36' },
  { bookId: 'exo', chapter: 21, verseStart: 33, verseEnd: 34, livroNumero: 4, capitulo: 8, secao: 37, rotulo: 'Antiguidades IV.8 §37' },
  { bookId: 'deu', chapter: 22, verseStart: 8, verseEnd: 8, livroNumero: 4, capitulo: 8, secao: 37, rotulo: 'Antiguidades IV.8 §37' },
  { bookId: 'exo', chapter: 22, verseStart: 7, verseEnd: 13, livroNumero: 4, capitulo: 8, secao: 38, rotulo: 'Antiguidades IV.8 §38' },
  { bookId: 'lev', chapter: 19, verseStart: 13, verseEnd: 13, livroNumero: 4, capitulo: 8, secao: 38, rotulo: 'Antiguidades IV.8 §38' },
  { bookId: 'deu', chapter: 24, verseStart: 14, verseEnd: 15, livroNumero: 4, capitulo: 8, secao: 38, rotulo: 'Antiguidades IV.8 §38' },
  { bookId: 'deu', chapter: 24, verseStart: 16, verseEnd: 16, livroNumero: 4, capitulo: 8, secao: 39, rotulo: 'Antiguidades IV.8 §39' },
  { bookId: 'deu', chapter: 23, verseStart: 1, verseEnd: 1, livroNumero: 4, capitulo: 8, secao: 40, rotulo: 'Antiguidades IV.8 §40' },
  { bookId: 'lev', chapter: 22, verseStart: 24, verseEnd: 24, livroNumero: 4, capitulo: 8, secao: 40, rotulo: 'Antiguidades IV.8 §40' },
  { bookId: 'deu', chapter: 20, verseStart: 1, verseEnd: 9, livroNumero: 4, capitulo: 8, secao: 41, rotulo: 'Antiguidades IV.8 §41' },
  { bookId: 'deu', chapter: 20, verseStart: 10, verseEnd: 12, livroNumero: 4, capitulo: 8, secao: 41, rotulo: 'Antiguidades IV.8 §41' },
  { bookId: 'deu', chapter: 20, verseStart: 13, verseEnd: 20, livroNumero: 4, capitulo: 8, secao: 42, rotulo: 'Antiguidades IV.8 §42' },
  { bookId: 'deu', chapter: 22, verseStart: 5, verseEnd: 5, livroNumero: 4, capitulo: 8, secao: 42, rotulo: 'Antiguidades IV.8 §42' },
  { bookId: 'deu', chapter: 27, verseStart: 1, verseEnd: 26, livroNumero: 4, capitulo: 8, secao: 43, rotulo: 'Antiguidades IV.8 §43' },
  { bookId: 'deu', chapter: 28, verseStart: 1, verseEnd: 68, livroNumero: 4, capitulo: 8, secao: 43, rotulo: 'Antiguidades IV.8 §43' },
  { bookId: 'deu', chapter: 31, verseStart: 9, verseEnd: 13, livroNumero: 4, capitulo: 8, secao: 43, rotulo: 'Antiguidades IV.8 §43' },
  { bookId: 'deu', chapter: 31, verseStart: 24, verseEnd: 29, livroNumero: 4, capitulo: 8, secao: 43, rotulo: 'Antiguidades IV.8 §43' },
  { bookId: 'deu', chapter: 32, verseStart: 1, verseEnd: 43, livroNumero: 4, capitulo: 8, secao: 43, rotulo: 'Antiguidades IV.8 §43' },
  { bookId: 'deu', chapter: 25, verseStart: 17, verseEnd: 19, livroNumero: 4, capitulo: 8, secao: 43, rotulo: 'Antiguidades IV.8 §43' },
  { bookId: 'deu', chapter: 29, verseStart: 1, verseEnd: 29, livroNumero: 4, capitulo: 8, secao: 44, rotulo: 'Antiguidades IV.8 §44' },
  { bookId: 'deu', chapter: 13, verseStart: 6, verseEnd: 18, livroNumero: 4, capitulo: 8, secao: 44, rotulo: 'Antiguidades IV.8 §44' },
  { bookId: 'exo', chapter: 28, verseStart: 30, verseEnd: 30, livroNumero: 4, capitulo: 8, secao: 45, rotulo: 'Antiguidades IV.8 §45' },
  { bookId: 'num', chapter: 27, verseStart: 21, verseEnd: 21, livroNumero: 4, capitulo: 8, secao: 45, rotulo: 'Antiguidades IV.8 §45' },
  { bookId: 'deu', chapter: 28, verseStart: 15, verseEnd: 68, livroNumero: 4, capitulo: 8, secao: 45, rotulo: 'Antiguidades IV.8 §45' },
  { bookId: 'deu', chapter: 30, verseStart: 1, verseEnd: 10, livroNumero: 4, capitulo: 8, secao: 45, rotulo: 'Antiguidades IV.8 §45' },
  { bookId: 'deu', chapter: 31, verseStart: 14, verseEnd: 23, livroNumero: 4, capitulo: 8, secao: 45, rotulo: 'Antiguidades IV.8 §45' },
  { bookId: 'deu', chapter: 31, verseStart: 1, verseEnd: 8, livroNumero: 4, capitulo: 8, secao: 46, rotulo: 'Antiguidades IV.8 §46' },
  { bookId: 'deu', chapter: 31, verseStart: 14, verseEnd: 15, livroNumero: 4, capitulo: 8, secao: 46, rotulo: 'Antiguidades IV.8 §46' },
  { bookId: 'deu', chapter: 33, verseStart: 1, verseEnd: 29, livroNumero: 4, capitulo: 8, secao: 46, rotulo: 'Antiguidades IV.8 §46' },
  { bookId: 'deu', chapter: 33, verseStart: 1, verseEnd: 29, livroNumero: 4, capitulo: 8, secao: 47, rotulo: 'Antiguidades IV.8 §47' },
  { bookId: 'deu', chapter: 34, verseStart: 1, verseEnd: 12, livroNumero: 4, capitulo: 8, secao: 47, rotulo: 'Antiguidades IV.8 §47' },
  { bookId: 'num', chapter: 27, verseStart: 12, verseEnd: 23, livroNumero: 4, capitulo: 8, secao: 47, rotulo: 'Antiguidades IV.8 §47' },
  { bookId: 'deu', chapter: 34, verseStart: 5, verseEnd: 12, livroNumero: 4, capitulo: 8, secao: 48, rotulo: 'Antiguidades IV.8 §48' },
  { bookId: 'jos', chapter: 1, verseStart: 1, verseEnd: 18, livroNumero: 5, capitulo: 1, secao: 1, rotulo: 'Antiguidades V.1 §1' },
  { bookId: 'jos', chapter: 2, verseStart: 1, verseEnd: 1, livroNumero: 5, capitulo: 1, secao: 1, rotulo: 'Antiguidades V.1 §1' },
  { bookId: 'jos', chapter: 2, verseStart: 1, verseEnd: 24, livroNumero: 5, capitulo: 1, secao: 2, rotulo: 'Antiguidades V.1 §2' },
  { bookId: 'jos', chapter: 3, verseStart: 1, verseEnd: 17, livroNumero: 5, capitulo: 1, secao: 3, rotulo: 'Antiguidades V.1 §3' },
  { bookId: 'jos', chapter: 4, verseStart: 10, verseEnd: 18, livroNumero: 5, capitulo: 1, secao: 3, rotulo: 'Antiguidades V.1 §3' },
  { bookId: 'jos', chapter: 4, verseStart: 19, verseEnd: 24, livroNumero: 5, capitulo: 1, secao: 4, rotulo: 'Antiguidades V.1 §4' },
  { bookId: 'jos', chapter: 5, verseStart: 10, verseEnd: 12, livroNumero: 5, capitulo: 1, secao: 4, rotulo: 'Antiguidades V.1 §4' },
  { bookId: 'jos', chapter: 6, verseStart: 1, verseEnd: 19, livroNumero: 5, capitulo: 1, secao: 5, rotulo: 'Antiguidades V.1 §5' },
  { bookId: 'jos', chapter: 6, verseStart: 11, verseEnd: 20, livroNumero: 5, capitulo: 1, secao: 6, rotulo: 'Antiguidades V.1 §6' },
  { bookId: 'jos', chapter: 6, verseStart: 20, verseEnd: 25, livroNumero: 5, capitulo: 1, secao: 7, rotulo: 'Antiguidades V.1 §7' },
  { bookId: 'jos', chapter: 6, verseStart: 26, verseEnd: 27, livroNumero: 5, capitulo: 1, secao: 8, rotulo: 'Antiguidades V.1 §8' },
  { bookId: 'jos', chapter: 6, verseStart: 19, verseEnd: 19, livroNumero: 5, capitulo: 1, secao: 9, rotulo: 'Antiguidades V.1 §9' },
  { bookId: 'jos', chapter: 6, verseStart: 24, verseEnd: 24, livroNumero: 5, capitulo: 1, secao: 9, rotulo: 'Antiguidades V.1 §9' },
  { bookId: 'jos', chapter: 7, verseStart: 1, verseEnd: 1, livroNumero: 5, capitulo: 1, secao: 10, rotulo: 'Antiguidades V.1 §10' },
  { bookId: 'jos', chapter: 7, verseStart: 20, verseEnd: 21, livroNumero: 5, capitulo: 1, secao: 10, rotulo: 'Antiguidades V.1 §10' },
  { bookId: 'jos', chapter: 4, verseStart: 19, verseEnd: 20, livroNumero: 5, capitulo: 1, secao: 11, rotulo: 'Antiguidades V.1 §11' },
  { bookId: 'jos', chapter: 5, verseStart: 9, verseEnd: 10, livroNumero: 5, capitulo: 1, secao: 11, rotulo: 'Antiguidades V.1 §11' },
  { bookId: 'jos', chapter: 7, verseStart: 2, verseEnd: 5, livroNumero: 5, capitulo: 1, secao: 12, rotulo: 'Antiguidades V.1 §12' },
  { bookId: 'jos', chapter: 7, verseStart: 6, verseEnd: 9, livroNumero: 5, capitulo: 1, secao: 13, rotulo: 'Antiguidades V.1 §13' },
  { bookId: 'jos', chapter: 7, verseStart: 10, verseEnd: 15, livroNumero: 5, capitulo: 1, secao: 14, rotulo: 'Antiguidades V.1 §14' },
  { bookId: 'jos', chapter: 7, verseStart: 16, verseEnd: 26, livroNumero: 5, capitulo: 1, secao: 14, rotulo: 'Antiguidades V.1 §14' },
  { bookId: 'jos', chapter: 8, verseStart: 3, verseEnd: 17, livroNumero: 5, capitulo: 1, secao: 15, rotulo: 'Antiguidades V.1 §15' },
  { bookId: 'jos', chapter: 8, verseStart: 18, verseEnd: 29, livroNumero: 5, capitulo: 1, secao: 15, rotulo: 'Antiguidades V.1 §15' },
  { bookId: 'jos', chapter: 9, verseStart: 3, verseEnd: 15, livroNumero: 5, capitulo: 1, secao: 16, rotulo: 'Antiguidades V.1 §16' },
  { bookId: 'jos', chapter: 9, verseStart: 16, verseEnd: 27, livroNumero: 5, capitulo: 1, secao: 16, rotulo: 'Antiguidades V.1 §16' },
  { bookId: 'jos', chapter: 10, verseStart: 6, verseEnd: 15, livroNumero: 5, capitulo: 1, secao: 17, rotulo: 'Antiguidades V.1 §17' },
  { bookId: 'jos', chapter: 10, verseStart: 16, verseEnd: 27, livroNumero: 5, capitulo: 1, secao: 17, rotulo: 'Antiguidades V.1 §17' },
  { bookId: 'jos', chapter: 10, verseStart: 28, verseEnd: 43, livroNumero: 5, capitulo: 1, secao: 18, rotulo: 'Antiguidades V.1 §18' },
  { bookId: 'jos', chapter: 11, verseStart: 1, verseEnd: 15, livroNumero: 5, capitulo: 1, secao: 18, rotulo: 'Antiguidades V.1 §18' },
  { bookId: 'jos', chapter: 8, verseStart: 30, verseEnd: 35, livroNumero: 5, capitulo: 1, secao: 19, rotulo: 'Antiguidades V.1 §19' },
  { bookId: 'jos', chapter: 18, verseStart: 1, verseEnd: 1, livroNumero: 5, capitulo: 1, secao: 19, rotulo: 'Antiguidades V.1 §19' },
  { bookId: 'jos', chapter: 12, verseStart: 7, verseEnd: 24, livroNumero: 5, capitulo: 1, secao: 20, rotulo: 'Antiguidades V.1 §20' },
  { bookId: 'jos', chapter: 13, verseStart: 1, verseEnd: 7, livroNumero: 5, capitulo: 1, secao: 20, rotulo: 'Antiguidades V.1 §20' },
  { bookId: 'jos', chapter: 18, verseStart: 2, verseEnd: 6, livroNumero: 5, capitulo: 1, secao: 20, rotulo: 'Antiguidades V.1 §20' },
  { bookId: 'jos', chapter: 18, verseStart: 1, verseEnd: 10, livroNumero: 5, capitulo: 1, secao: 21, rotulo: 'Antiguidades V.1 §21' },
  { bookId: 'jos', chapter: 15, verseStart: 1, verseEnd: 12, livroNumero: 5, capitulo: 1, secao: 22, rotulo: 'Antiguidades V.1 §22' },
  { bookId: 'jos', chapter: 15, verseStart: 45, verseEnd: 47, livroNumero: 5, capitulo: 1, secao: 22, rotulo: 'Antiguidades V.1 §22' },
  { bookId: 'jos', chapter: 19, verseStart: 1, verseEnd: 9, livroNumero: 5, capitulo: 1, secao: 22, rotulo: 'Antiguidades V.1 §22' },
  { bookId: 'jos', chapter: 18, verseStart: 11, verseEnd: 28, livroNumero: 5, capitulo: 1, secao: 22, rotulo: 'Antiguidades V.1 §22' },
  { bookId: 'jos', chapter: 16, verseStart: 5, verseEnd: 10, livroNumero: 5, capitulo: 1, secao: 22, rotulo: 'Antiguidades V.1 §22' },
  { bookId: 'jos', chapter: 17, verseStart: 7, verseEnd: 13, livroNumero: 5, capitulo: 1, secao: 22, rotulo: 'Antiguidades V.1 §22' },
  { bookId: 'jos', chapter: 19, verseStart: 17, verseEnd: 23, livroNumero: 5, capitulo: 1, secao: 22, rotulo: 'Antiguidades V.1 §22' },
  { bookId: 'jos', chapter: 19, verseStart: 10, verseEnd: 16, livroNumero: 5, capitulo: 1, secao: 22, rotulo: 'Antiguidades V.1 §22' },
  { bookId: 'jos', chapter: 19, verseStart: 24, verseEnd: 31, livroNumero: 5, capitulo: 1, secao: 22, rotulo: 'Antiguidades V.1 §22' },
  { bookId: 'jos', chapter: 19, verseStart: 32, verseEnd: 39, livroNumero: 5, capitulo: 1, secao: 22, rotulo: 'Antiguidades V.1 §22' },
  { bookId: 'jos', chapter: 19, verseStart: 40, verseEnd: 48, livroNumero: 5, capitulo: 1, secao: 22, rotulo: 'Antiguidades V.1 §22' },
  { bookId: 'jos', chapter: 13, verseStart: 1, verseEnd: 13, livroNumero: 5, capitulo: 1, secao: 23, rotulo: 'Antiguidades V.1 §23' },
  { bookId: 'jos', chapter: 13, verseStart: 14, verseEnd: 33, livroNumero: 5, capitulo: 1, secao: 23, rotulo: 'Antiguidades V.1 §23' },
  { bookId: 'jos', chapter: 21, verseStart: 1, verseEnd: 45, livroNumero: 5, capitulo: 1, secao: 24, rotulo: 'Antiguidades V.1 §24' },
  { bookId: 'jos', chapter: 20, verseStart: 1, verseEnd: 9, livroNumero: 5, capitulo: 1, secao: 24, rotulo: 'Antiguidades V.1 §24' },
  { bookId: 'jos', chapter: 23, verseStart: 1, verseEnd: 13, livroNumero: 5, capitulo: 1, secao: 24, rotulo: 'Antiguidades V.1 §24' },
  { bookId: 'jos', chapter: 22, verseStart: 1, verseEnd: 9, livroNumero: 5, capitulo: 1, secao: 25, rotulo: 'Antiguidades V.1 §25' },
  { bookId: 'jos', chapter: 22, verseStart: 10, verseEnd: 20, livroNumero: 5, capitulo: 1, secao: 26, rotulo: 'Antiguidades V.1 §26' },
  { bookId: 'jos', chapter: 22, verseStart: 21, verseEnd: 29, livroNumero: 5, capitulo: 1, secao: 27, rotulo: 'Antiguidades V.1 §27' },
  { bookId: 'jos', chapter: 22, verseStart: 30, verseEnd: 34, livroNumero: 5, capitulo: 1, secao: 28, rotulo: 'Antiguidades V.1 §28' },
  { bookId: 'jos', chapter: 23, verseStart: 1, verseEnd: 16, livroNumero: 5, capitulo: 1, secao: 28, rotulo: 'Antiguidades V.1 §28' },
  { bookId: 'jos', chapter: 24, verseStart: 1, verseEnd: 28, livroNumero: 5, capitulo: 1, secao: 28, rotulo: 'Antiguidades V.1 §28' },
  { bookId: 'jos', chapter: 24, verseStart: 29, verseEnd: 33, livroNumero: 5, capitulo: 1, secao: 29, rotulo: 'Antiguidades V.1 §29' },
  { bookId: 'jui', chapter: 1, verseStart: 1, verseEnd: 3, livroNumero: 5, capitulo: 2, secao: 1, rotulo: 'Antiguidades V.2 §1' },
  { bookId: 'jui', chapter: 1, verseStart: 4, verseEnd: 8, livroNumero: 5, capitulo: 2, secao: 2, rotulo: 'Antiguidades V.2 §2' },
  { bookId: 'jui', chapter: 1, verseStart: 10, verseEnd: 16, livroNumero: 5, capitulo: 2, secao: 3, rotulo: 'Antiguidades V.2 §3' },
  { bookId: 'jui', chapter: 1, verseStart: 18, verseEnd: 19, livroNumero: 5, capitulo: 2, secao: 4, rotulo: 'Antiguidades V.2 §4' },
  { bookId: 'jui', chapter: 1, verseStart: 21, verseEnd: 21, livroNumero: 5, capitulo: 2, secao: 5, rotulo: 'Antiguidades V.2 §5' },
  { bookId: 'jui', chapter: 1, verseStart: 27, verseEnd: 36, livroNumero: 5, capitulo: 2, secao: 5, rotulo: 'Antiguidades V.2 §5' },
  { bookId: 'jui', chapter: 1, verseStart: 22, verseEnd: 26, livroNumero: 5, capitulo: 2, secao: 6, rotulo: 'Antiguidades V.2 §6' },
  { bookId: 'jui', chapter: 2, verseStart: 11, verseEnd: 23, livroNumero: 5, capitulo: 2, secao: 7, rotulo: 'Antiguidades V.2 §7' },
  { bookId: 'jui', chapter: 19, verseStart: 1, verseEnd: 30, livroNumero: 5, capitulo: 2, secao: 8, rotulo: 'Antiguidades V.2 §8' },
  { bookId: 'jui', chapter: 20, verseStart: 1, verseEnd: 17, livroNumero: 5, capitulo: 2, secao: 9, rotulo: 'Antiguidades V.2 §9' },
  { bookId: 'jui', chapter: 20, verseStart: 18, verseEnd: 28, livroNumero: 5, capitulo: 2, secao: 10, rotulo: 'Antiguidades V.2 §10' },
  { bookId: 'jui', chapter: 21, verseStart: 1, verseEnd: 1, livroNumero: 5, capitulo: 2, secao: 10, rotulo: 'Antiguidades V.2 §10' },
  { bookId: 'jui', chapter: 20, verseStart: 29, verseEnd: 48, livroNumero: 5, capitulo: 2, secao: 11, rotulo: 'Antiguidades V.2 §11' },
  { bookId: 'jui', chapter: 21, verseStart: 8, verseEnd: 12, livroNumero: 5, capitulo: 2, secao: 11, rotulo: 'Antiguidades V.2 §11' },
  { bookId: 'jui', chapter: 21, verseStart: 2, verseEnd: 25, livroNumero: 5, capitulo: 2, secao: 12, rotulo: 'Antiguidades V.2 §12' },
  { bookId: 'jui', chapter: 18, verseStart: 1, verseEnd: 31, livroNumero: 5, capitulo: 3, secao: 1, rotulo: 'Antiguidades V.3 §1' },
  { bookId: 'jos', chapter: 19, verseStart: 40, verseEnd: 48, livroNumero: 5, capitulo: 3, secao: 1, rotulo: 'Antiguidades V.3 §1' },
  { bookId: 'jui', chapter: 3, verseStart: 5, verseEnd: 8, livroNumero: 5, capitulo: 3, secao: 2, rotulo: 'Antiguidades V.3 §2' },
  { bookId: 'jui', chapter: 3, verseStart: 9, verseEnd: 11, livroNumero: 5, capitulo: 3, secao: 3, rotulo: 'Antiguidades V.3 §3' },
  { bookId: 'jui', chapter: 3, verseStart: 12, verseEnd: 14, livroNumero: 5, capitulo: 4, secao: 1, rotulo: 'Antiguidades V.4 §1' },
  { bookId: 'jui', chapter: 3, verseStart: 15, verseEnd: 25, livroNumero: 5, capitulo: 4, secao: 2, rotulo: 'Antiguidades V.4 §2' },
  { bookId: 'jui', chapter: 3, verseStart: 26, verseEnd: 31, livroNumero: 5, capitulo: 4, secao: 3, rotulo: 'Antiguidades V.4 §3' },
  { bookId: 'jui', chapter: 4, verseStart: 1, verseEnd: 3, livroNumero: 5, capitulo: 5, secao: 1, rotulo: 'Antiguidades V.5 §1' },
  { bookId: 'jui', chapter: 4, verseStart: 4, verseEnd: 7, livroNumero: 5, capitulo: 5, secao: 2, rotulo: 'Antiguidades V.5 §2' },
  { bookId: 'jui', chapter: 4, verseStart: 8, verseEnd: 14, livroNumero: 5, capitulo: 5, secao: 3, rotulo: 'Antiguidades V.5 §3' },
  { bookId: 'jui', chapter: 4, verseStart: 15, verseEnd: 24, livroNumero: 5, capitulo: 5, secao: 4, rotulo: 'Antiguidades V.5 §4' },
  { bookId: 'jui', chapter: 5, verseStart: 31, verseEnd: 31, livroNumero: 5, capitulo: 5, secao: 4, rotulo: 'Antiguidades V.5 §4' },
  { bookId: 'jui', chapter: 6, verseStart: 1, verseEnd: 10, livroNumero: 5, capitulo: 6, secao: 1, rotulo: 'Antiguidades V.6 §1' },
  { bookId: 'jui', chapter: 6, verseStart: 11, verseEnd: 16, livroNumero: 5, capitulo: 6, secao: 2, rotulo: 'Antiguidades V.6 §2' },
  { bookId: 'jui', chapter: 7, verseStart: 1, verseEnd: 8, livroNumero: 5, capitulo: 6, secao: 3, rotulo: 'Antiguidades V.6 §3' },
  { bookId: 'jui', chapter: 7, verseStart: 9, verseEnd: 14, livroNumero: 5, capitulo: 6, secao: 4, rotulo: 'Antiguidades V.6 §4' },
  { bookId: 'jui', chapter: 7, verseStart: 15, verseEnd: 25, livroNumero: 5, capitulo: 6, secao: 5, rotulo: 'Antiguidades V.6 §5' },
  { bookId: 'jui', chapter: 8, verseStart: 4, verseEnd: 21, livroNumero: 5, capitulo: 6, secao: 5, rotulo: 'Antiguidades V.6 §5' },
  { bookId: 'jui', chapter: 8, verseStart: 1, verseEnd: 3, livroNumero: 5, capitulo: 6, secao: 6, rotulo: 'Antiguidades V.6 §6' },
  { bookId: 'jui', chapter: 12, verseStart: 1, verseEnd: 6, livroNumero: 5, capitulo: 6, secao: 6, rotulo: 'Antiguidades V.6 §6' },
  { bookId: 'jui', chapter: 8, verseStart: 22, verseEnd: 32, livroNumero: 5, capitulo: 6, secao: 7, rotulo: 'Antiguidades V.6 §7' },
  { bookId: 'jui', chapter: 8, verseStart: 30, verseEnd: 35, livroNumero: 5, capitulo: 7, secao: 1, rotulo: 'Antiguidades V.7 §1' },
  { bookId: 'jui', chapter: 9, verseStart: 1, verseEnd: 6, livroNumero: 5, capitulo: 7, secao: 1, rotulo: 'Antiguidades V.7 §1' },
  { bookId: 'jui', chapter: 9, verseStart: 7, verseEnd: 21, livroNumero: 5, capitulo: 7, secao: 2, rotulo: 'Antiguidades V.7 §2' },
  { bookId: 'jui', chapter: 9, verseStart: 22, verseEnd: 29, livroNumero: 5, capitulo: 7, secao: 3, rotulo: 'Antiguidades V.7 §3' },
  { bookId: 'jui', chapter: 9, verseStart: 30, verseEnd: 49, livroNumero: 5, capitulo: 7, secao: 4, rotulo: 'Antiguidades V.7 §4' },
  { bookId: 'jui', chapter: 9, verseStart: 50, verseEnd: 57, livroNumero: 5, capitulo: 7, secao: 5, rotulo: 'Antiguidades V.7 §5' },
  { bookId: 'jui', chapter: 10, verseStart: 3, verseEnd: 5, livroNumero: 5, capitulo: 7, secao: 6, rotulo: 'Antiguidades V.7 §6' },
  { bookId: 'jui', chapter: 10, verseStart: 6, verseEnd: 16, livroNumero: 5, capitulo: 7, secao: 7, rotulo: 'Antiguidades V.7 §7' },
  { bookId: 'jui', chapter: 10, verseStart: 17, verseEnd: 18, livroNumero: 5, capitulo: 7, secao: 8, rotulo: 'Antiguidades V.7 §8' },
  { bookId: 'jui', chapter: 11, verseStart: 1, verseEnd: 11, livroNumero: 5, capitulo: 7, secao: 8, rotulo: 'Antiguidades V.7 §8' },
  { bookId: 'jui', chapter: 11, verseStart: 12, verseEnd: 28, livroNumero: 5, capitulo: 7, secao: 9, rotulo: 'Antiguidades V.7 §9' },
  { bookId: 'jui', chapter: 11, verseStart: 29, verseEnd: 40, livroNumero: 5, capitulo: 7, secao: 10, rotulo: 'Antiguidades V.7 §10' },
  { bookId: 'jui', chapter: 12, verseStart: 1, verseEnd: 6, livroNumero: 5, capitulo: 7, secao: 11, rotulo: 'Antiguidades V.7 §11' },
  { bookId: 'jui', chapter: 12, verseStart: 7, verseEnd: 7, livroNumero: 5, capitulo: 7, secao: 12, rotulo: 'Antiguidades V.7 §12' },
  { bookId: 'jui', chapter: 12, verseStart: 8, verseEnd: 10, livroNumero: 5, capitulo: 7, secao: 13, rotulo: 'Antiguidades V.7 §13' },
  { bookId: 'jui', chapter: 12, verseStart: 11, verseEnd: 12, livroNumero: 5, capitulo: 7, secao: 14, rotulo: 'Antiguidades V.7 §14' },
  { bookId: 'jui', chapter: 12, verseStart: 13, verseEnd: 15, livroNumero: 5, capitulo: 7, secao: 15, rotulo: 'Antiguidades V.7 §15' },
  { bookId: 'jui', chapter: 12, verseStart: 15, verseEnd: 15, livroNumero: 5, capitulo: 8, secao: 1, rotulo: 'Antiguidades V.8 §1' },
  { bookId: 'jui', chapter: 13, verseStart: 1, verseEnd: 1, livroNumero: 5, capitulo: 8, secao: 1, rotulo: 'Antiguidades V.8 §1' },
  { bookId: 'jui', chapter: 13, verseStart: 2, verseEnd: 7, livroNumero: 5, capitulo: 8, secao: 2, rotulo: 'Antiguidades V.8 §2' },
  { bookId: 'jui', chapter: 13, verseStart: 8, verseEnd: 23, livroNumero: 5, capitulo: 8, secao: 3, rotulo: 'Antiguidades V.8 §3' },
  { bookId: 'jui', chapter: 13, verseStart: 24, verseEnd: 25, livroNumero: 5, capitulo: 8, secao: 4, rotulo: 'Antiguidades V.8 §4' },
  { bookId: 'jui', chapter: 14, verseStart: 1, verseEnd: 6, livroNumero: 5, capitulo: 8, secao: 5, rotulo: 'Antiguidades V.8 §5' },
  { bookId: 'jui', chapter: 14, verseStart: 7, verseEnd: 20, livroNumero: 5, capitulo: 8, secao: 6, rotulo: 'Antiguidades V.8 §6' },
  { bookId: 'jui', chapter: 15, verseStart: 1, verseEnd: 6, livroNumero: 5, capitulo: 8, secao: 7, rotulo: 'Antiguidades V.8 §7' },
  { bookId: 'jui', chapter: 15, verseStart: 7, verseEnd: 15, livroNumero: 5, capitulo: 8, secao: 8, rotulo: 'Antiguidades V.8 §8' },
  { bookId: 'jui', chapter: 15, verseStart: 16, verseEnd: 19, livroNumero: 5, capitulo: 8, secao: 9, rotulo: 'Antiguidades V.8 §9' },
  { bookId: 'jui', chapter: 16, verseStart: 1, verseEnd: 3, livroNumero: 5, capitulo: 8, secao: 10, rotulo: 'Antiguidades V.8 §10' },
  { bookId: 'jui', chapter: 16, verseStart: 4, verseEnd: 21, livroNumero: 5, capitulo: 8, secao: 11, rotulo: 'Antiguidades V.8 §11' },
  { bookId: 'jui', chapter: 16, verseStart: 22, verseEnd: 31, livroNumero: 5, capitulo: 8, secao: 12, rotulo: 'Antiguidades V.8 §12' },
  { bookId: 'jui', chapter: 16, verseStart: 31, verseEnd: 31, livroNumero: 5, capitulo: 9, secao: 1, rotulo: 'Antiguidades V.9 §1' },
  { bookId: 'rut', chapter: 1, verseStart: 1, verseEnd: 18, livroNumero: 5, capitulo: 9, secao: 1, rotulo: 'Antiguidades V.9 §1' },
  { bookId: 'rut', chapter: 1, verseStart: 19, verseEnd: 22, livroNumero: 5, capitulo: 9, secao: 2, rotulo: 'Antiguidades V.9 §2' },
  { bookId: 'rut', chapter: 2, verseStart: 1, verseEnd: 18, livroNumero: 5, capitulo: 9, secao: 2, rotulo: 'Antiguidades V.9 §2' },
  { bookId: 'rut', chapter: 3, verseStart: 1, verseEnd: 15, livroNumero: 5, capitulo: 9, secao: 3, rotulo: 'Antiguidades V.9 §3' },
  { bookId: 'rut', chapter: 3, verseStart: 16, verseEnd: 18, livroNumero: 5, capitulo: 9, secao: 4, rotulo: 'Antiguidades V.9 §4' },
  { bookId: 'rut', chapter: 4, verseStart: 1, verseEnd: 22, livroNumero: 5, capitulo: 9, secao: 4, rotulo: 'Antiguidades V.9 §4' },
  { bookId: '1sa', chapter: 2, verseStart: 12, verseEnd: 25, livroNumero: 5, capitulo: 10, secao: 1, rotulo: 'Antiguidades V.10 §1' },
  { bookId: '1sa', chapter: 2, verseStart: 27, verseEnd: 36, livroNumero: 5, capitulo: 10, secao: 1, rotulo: 'Antiguidades V.10 §1' },
  { bookId: '1sa', chapter: 1, verseStart: 1, verseEnd: 18, livroNumero: 5, capitulo: 10, secao: 2, rotulo: 'Antiguidades V.10 §2' },
  { bookId: '1sa', chapter: 1, verseStart: 19, verseEnd: 28, livroNumero: 5, capitulo: 10, secao: 3, rotulo: 'Antiguidades V.10 §3' },
  { bookId: '1sa', chapter: 2, verseStart: 18, verseEnd: 21, livroNumero: 5, capitulo: 10, secao: 3, rotulo: 'Antiguidades V.10 §3' },
  { bookId: '1sa', chapter: 3, verseStart: 1, verseEnd: 21, livroNumero: 5, capitulo: 10, secao: 4, rotulo: 'Antiguidades V.10 §4' },
  { bookId: '1sa', chapter: 4, verseStart: 1, verseEnd: 2, livroNumero: 5, capitulo: 11, secao: 1, rotulo: 'Antiguidades V.11 §1' },
  { bookId: '1sa', chapter: 4, verseStart: 3, verseEnd: 11, livroNumero: 5, capitulo: 11, secao: 2, rotulo: 'Antiguidades V.11 §2' },
  { bookId: '1sa', chapter: 4, verseStart: 12, verseEnd: 18, livroNumero: 5, capitulo: 11, secao: 3, rotulo: 'Antiguidades V.11 §3' },
  { bookId: '1sa', chapter: 4, verseStart: 19, verseEnd: 22, livroNumero: 5, capitulo: 11, secao: 4, rotulo: 'Antiguidades V.11 §4' },
  { bookId: '1sa', chapter: 2, verseStart: 27, verseEnd: 36, livroNumero: 5, capitulo: 11, secao: 5, rotulo: 'Antiguidades V.11 §5' },
  { bookId: '1sa', chapter: 5, verseStart: 1, verseEnd: 12, livroNumero: 6, capitulo: 1, secao: 1, rotulo: 'Antiguidades VI.1 §1' },
  { bookId: '1sa', chapter: 6, verseStart: 1, verseEnd: 9, livroNumero: 6, capitulo: 1, secao: 2, rotulo: 'Antiguidades VI.1 §2' },
  { bookId: '1sa', chapter: 6, verseStart: 10, verseEnd: 16, livroNumero: 6, capitulo: 1, secao: 3, rotulo: 'Antiguidades VI.1 §3' },
  { bookId: '1sa', chapter: 6, verseStart: 19, verseEnd: 21, livroNumero: 6, capitulo: 1, secao: 4, rotulo: 'Antiguidades VI.1 §4' },
  { bookId: '1sa', chapter: 7, verseStart: 1, verseEnd: 2, livroNumero: 6, capitulo: 1, secao: 4, rotulo: 'Antiguidades VI.1 §4' },
  { bookId: '1sa', chapter: 7, verseStart: 2, verseEnd: 6, livroNumero: 6, capitulo: 2, secao: 1, rotulo: 'Antiguidades VI.2 §1' },
  { bookId: '1sa', chapter: 7, verseStart: 7, verseEnd: 12, livroNumero: 6, capitulo: 2, secao: 2, rotulo: 'Antiguidades VI.2 §2' },
  { bookId: '1sa', chapter: 7, verseStart: 13, verseEnd: 14, livroNumero: 6, capitulo: 2, secao: 3, rotulo: 'Antiguidades VI.2 §3' },
  { bookId: '1sa', chapter: 7, verseStart: 15, verseEnd: 17, livroNumero: 6, capitulo: 3, secao: 1, rotulo: 'Antiguidades VI.3 §1' },
  { bookId: '1sa', chapter: 8, verseStart: 1, verseEnd: 3, livroNumero: 6, capitulo: 3, secao: 2, rotulo: 'Antiguidades VI.3 §2' },
  { bookId: '1sa', chapter: 8, verseStart: 4, verseEnd: 5, livroNumero: 6, capitulo: 3, secao: 3, rotulo: 'Antiguidades VI.3 §3' },
  { bookId: '1sa', chapter: 8, verseStart: 6, verseEnd: 9, livroNumero: 6, capitulo: 3, secao: 4, rotulo: 'Antiguidades VI.3 §4' },
  { bookId: '1sa', chapter: 8, verseStart: 10, verseEnd: 18, livroNumero: 6, capitulo: 3, secao: 5, rotulo: 'Antiguidades VI.3 §5' },
  { bookId: '1sa', chapter: 8, verseStart: 19, verseEnd: 22, livroNumero: 6, capitulo: 3, secao: 6, rotulo: 'Antiguidades VI.3 §6' },
  { bookId: '1sa', chapter: 9, verseStart: 1, verseEnd: 24, livroNumero: 6, capitulo: 4, secao: 1, rotulo: 'Antiguidades VI.4 §1' },
  { bookId: '1sa', chapter: 9, verseStart: 25, verseEnd: 27, livroNumero: 6, capitulo: 4, secao: 2, rotulo: 'Antiguidades VI.4 §2' },
  { bookId: '1sa', chapter: 10, verseStart: 1, verseEnd: 8, livroNumero: 6, capitulo: 4, secao: 2, rotulo: 'Antiguidades VI.4 §2' },
  { bookId: '1sa', chapter: 10, verseStart: 9, verseEnd: 16, livroNumero: 6, capitulo: 4, secao: 3, rotulo: 'Antiguidades VI.4 §3' },
  { bookId: '1sa', chapter: 10, verseStart: 17, verseEnd: 19, livroNumero: 6, capitulo: 4, secao: 4, rotulo: 'Antiguidades VI.4 §4' },
  { bookId: '1sa', chapter: 10, verseStart: 20, verseEnd: 23, livroNumero: 6, capitulo: 4, secao: 5, rotulo: 'Antiguidades VI.4 §5' },
  { bookId: '1sa', chapter: 10, verseStart: 24, verseEnd: 27, livroNumero: 6, capitulo: 4, secao: 6, rotulo: 'Antiguidades VI.4 §6' },
  { bookId: '1sa', chapter: 11, verseStart: 1, verseEnd: 3, livroNumero: 6, capitulo: 5, secao: 1, rotulo: 'Antiguidades VI.5 §1' },
  { bookId: '1sa', chapter: 11, verseStart: 3, verseEnd: 6, livroNumero: 6, capitulo: 5, secao: 2, rotulo: 'Antiguidades VI.5 §2' },
  { bookId: '1sa', chapter: 11, verseStart: 6, verseEnd: 13, livroNumero: 6, capitulo: 5, secao: 3, rotulo: 'Antiguidades VI.5 §3' },
  { bookId: '1sa', chapter: 11, verseStart: 14, verseEnd: 15, livroNumero: 6, capitulo: 5, secao: 4, rotulo: 'Antiguidades VI.5 §4' },
  { bookId: '1sa', chapter: 12, verseStart: 1, verseEnd: 5, livroNumero: 6, capitulo: 5, secao: 5, rotulo: 'Antiguidades VI.5 §5' },
  { bookId: '1sa', chapter: 12, verseStart: 6, verseEnd: 25, livroNumero: 6, capitulo: 5, secao: 6, rotulo: 'Antiguidades VI.5 §6' },
  { bookId: '1sa', chapter: 13, verseStart: 1, verseEnd: 7, livroNumero: 6, capitulo: 6, secao: 1, rotulo: 'Antiguidades VI.6 §1' },
  { bookId: '1sa', chapter: 13, verseStart: 19, verseEnd: 22, livroNumero: 6, capitulo: 6, secao: 1, rotulo: 'Antiguidades VI.6 §1' },
  { bookId: '1sa', chapter: 13, verseStart: 8, verseEnd: 18, livroNumero: 6, capitulo: 6, secao: 2, rotulo: 'Antiguidades VI.6 §2' },
  { bookId: '1sa', chapter: 14, verseStart: 1, verseEnd: 15, livroNumero: 6, capitulo: 6, secao: 2, rotulo: 'Antiguidades VI.6 §2' },
  { bookId: '1sa', chapter: 14, verseStart: 16, verseEnd: 30, livroNumero: 6, capitulo: 6, secao: 3, rotulo: 'Antiguidades VI.6 §3' },
  { bookId: '1sa', chapter: 14, verseStart: 31, verseEnd: 35, livroNumero: 6, capitulo: 6, secao: 4, rotulo: 'Antiguidades VI.6 §4' },
  { bookId: '1sa', chapter: 14, verseStart: 36, verseEnd: 45, livroNumero: 6, capitulo: 6, secao: 5, rotulo: 'Antiguidades VI.6 §5' },
  { bookId: '1sa', chapter: 14, verseStart: 47, verseEnd: 52, livroNumero: 6, capitulo: 6, secao: 6, rotulo: 'Antiguidades VI.6 §6' },
  { bookId: '1sa', chapter: 15, verseStart: 1, verseEnd: 3, livroNumero: 6, capitulo: 7, secao: 1, rotulo: 'Antiguidades VI.7 §1' },
  { bookId: 'exo', chapter: 17, verseStart: 8, verseEnd: 16, livroNumero: 6, capitulo: 7, secao: 1, rotulo: 'Antiguidades VI.7 §1' },
  { bookId: 'deu', chapter: 25, verseStart: 17, verseEnd: 19, livroNumero: 6, capitulo: 7, secao: 1, rotulo: 'Antiguidades VI.7 §1' },
  { bookId: '1sa', chapter: 15, verseStart: 4, verseEnd: 9, livroNumero: 6, capitulo: 7, secao: 2, rotulo: 'Antiguidades VI.7 §2' },
  { bookId: '1sa', chapter: 15, verseStart: 6, verseEnd: 7, livroNumero: 6, capitulo: 7, secao: 3, rotulo: 'Antiguidades VI.7 §3' },
  { bookId: '1sa', chapter: 15, verseStart: 10, verseEnd: 26, livroNumero: 6, capitulo: 7, secao: 4, rotulo: 'Antiguidades VI.7 §4' },
  { bookId: '1sa', chapter: 15, verseStart: 27, verseEnd: 34, livroNumero: 6, capitulo: 7, secao: 5, rotulo: 'Antiguidades VI.7 §5' },
  { bookId: '1sa', chapter: 15, verseStart: 34, verseEnd: 35, livroNumero: 6, capitulo: 8, secao: 1, rotulo: 'Antiguidades VI.8 §1' },
  { bookId: '1sa', chapter: 16, verseStart: 1, verseEnd: 13, livroNumero: 6, capitulo: 8, secao: 1, rotulo: 'Antiguidades VI.8 §1' },
  { bookId: '1sa', chapter: 16, verseStart: 14, verseEnd: 23, livroNumero: 6, capitulo: 8, secao: 2, rotulo: 'Antiguidades VI.8 §2' },
  { bookId: '1sa', chapter: 17, verseStart: 1, verseEnd: 16, livroNumero: 6, capitulo: 9, secao: 1, rotulo: 'Antiguidades VI.9 §1' },
  { bookId: '1sa', chapter: 17, verseStart: 12, verseEnd: 32, livroNumero: 6, capitulo: 9, secao: 2, rotulo: 'Antiguidades VI.9 §2' },
  { bookId: '1sa', chapter: 17, verseStart: 33, verseEnd: 37, livroNumero: 6, capitulo: 9, secao: 3, rotulo: 'Antiguidades VI.9 §3' },
  { bookId: '1sa', chapter: 17, verseStart: 38, verseEnd: 47, livroNumero: 6, capitulo: 9, secao: 4, rotulo: 'Antiguidades VI.9 §4' },
  { bookId: '1sa', chapter: 17, verseStart: 48, verseEnd: 54, livroNumero: 6, capitulo: 9, secao: 5, rotulo: 'Antiguidades VI.9 §5' },
  { bookId: '1sa', chapter: 18, verseStart: 6, verseEnd: 13, livroNumero: 6, capitulo: 10, secao: 1, rotulo: 'Antiguidades VI.10 §1' },
  { bookId: '1sa', chapter: 18, verseStart: 20, verseEnd: 25, livroNumero: 6, capitulo: 10, secao: 2, rotulo: 'Antiguidades VI.10 §2' },
  { bookId: '1sa', chapter: 18, verseStart: 26, verseEnd: 28, livroNumero: 6, capitulo: 10, secao: 3, rotulo: 'Antiguidades VI.10 §3' },
  { bookId: '1sa', chapter: 19, verseStart: 1, verseEnd: 3, livroNumero: 6, capitulo: 11, secao: 1, rotulo: 'Antiguidades VI.11 §1' },
  { bookId: '1sa', chapter: 19, verseStart: 4, verseEnd: 7, livroNumero: 6, capitulo: 11, secao: 2, rotulo: 'Antiguidades VI.11 §2' },
  { bookId: '1sa', chapter: 19, verseStart: 8, verseEnd: 10, livroNumero: 6, capitulo: 11, secao: 3, rotulo: 'Antiguidades VI.11 §3' },
  { bookId: '1sa', chapter: 19, verseStart: 11, verseEnd: 18, livroNumero: 6, capitulo: 11, secao: 4, rotulo: 'Antiguidades VI.11 §4' },
  { bookId: '1sa', chapter: 19, verseStart: 18, verseEnd: 24, livroNumero: 6, capitulo: 11, secao: 5, rotulo: 'Antiguidades VI.11 §5' },
  { bookId: '1sa', chapter: 20, verseStart: 1, verseEnd: 3, livroNumero: 6, capitulo: 11, secao: 6, rotulo: 'Antiguidades VI.11 §6' },
  { bookId: '1sa', chapter: 20, verseStart: 4, verseEnd: 8, livroNumero: 6, capitulo: 11, secao: 7, rotulo: 'Antiguidades VI.11 §7' },
  { bookId: '1sa', chapter: 20, verseStart: 9, verseEnd: 23, livroNumero: 6, capitulo: 11, secao: 8, rotulo: 'Antiguidades VI.11 §8' },
  { bookId: '1sa', chapter: 20, verseStart: 24, verseEnd: 34, livroNumero: 6, capitulo: 11, secao: 9, rotulo: 'Antiguidades VI.11 §9' },
  { bookId: '1sa', chapter: 20, verseStart: 35, verseEnd: 42, livroNumero: 6, capitulo: 11, secao: 10, rotulo: 'Antiguidades VI.11 §10' },
  { bookId: '1sa', chapter: 21, verseStart: 1, verseEnd: 9, livroNumero: 6, capitulo: 12, secao: 1, rotulo: 'Antiguidades VI.12 §1' },
  { bookId: '1sa', chapter: 21, verseStart: 10, verseEnd: 15, livroNumero: 6, capitulo: 12, secao: 2, rotulo: 'Antiguidades VI.12 §2' },
  { bookId: '1sa', chapter: 22, verseStart: 1, verseEnd: 4, livroNumero: 6, capitulo: 12, secao: 3, rotulo: 'Antiguidades VI.12 §3' },
  { bookId: '1sa', chapter: 22, verseStart: 5, verseEnd: 10, livroNumero: 6, capitulo: 12, secao: 4, rotulo: 'Antiguidades VI.12 §4' },
  { bookId: '1sa', chapter: 22, verseStart: 11, verseEnd: 15, livroNumero: 6, capitulo: 12, secao: 5, rotulo: 'Antiguidades VI.12 §5' },
  { bookId: '1sa', chapter: 22, verseStart: 16, verseEnd: 20, livroNumero: 6, capitulo: 12, secao: 6, rotulo: 'Antiguidades VI.12 §6' },
  { bookId: '1sa', chapter: 2, verseStart: 31, verseEnd: 33, livroNumero: 6, capitulo: 12, secao: 6, rotulo: 'Antiguidades VI.12 §6' },
  { bookId: '1sa', chapter: 22, verseStart: 16, verseEnd: 19, livroNumero: 6, capitulo: 12, secao: 7, rotulo: 'Antiguidades VI.12 §7' },
  { bookId: '1sa', chapter: 22, verseStart: 20, verseEnd: 23, livroNumero: 6, capitulo: 12, secao: 8, rotulo: 'Antiguidades VI.12 §8' },
  { bookId: '1sa', chapter: 23, verseStart: 1, verseEnd: 13, livroNumero: 6, capitulo: 13, secao: 1, rotulo: 'Antiguidades VI.13 §1' },
  { bookId: '1sa', chapter: 23, verseStart: 14, verseEnd: 25, livroNumero: 6, capitulo: 13, secao: 2, rotulo: 'Antiguidades VI.13 §2' },
  { bookId: '1sa', chapter: 23, verseStart: 25, verseEnd: 28, livroNumero: 6, capitulo: 13, secao: 3, rotulo: 'Antiguidades VI.13 §3' },
  { bookId: '1sa', chapter: 24, verseStart: 1, verseEnd: 22, livroNumero: 6, capitulo: 13, secao: 4, rotulo: 'Antiguidades VI.13 §4' },
  { bookId: '1sa', chapter: 25, verseStart: 1, verseEnd: 1, livroNumero: 6, capitulo: 13, secao: 5, rotulo: 'Antiguidades VI.13 §5' },
  { bookId: '1sa', chapter: 25, verseStart: 2, verseEnd: 13, livroNumero: 6, capitulo: 13, secao: 6, rotulo: 'Antiguidades VI.13 §6' },
  { bookId: '1sa', chapter: 25, verseStart: 14, verseEnd: 35, livroNumero: 6, capitulo: 13, secao: 7, rotulo: 'Antiguidades VI.13 §7' },
  { bookId: '1sa', chapter: 25, verseStart: 36, verseEnd: 44, livroNumero: 6, capitulo: 13, secao: 8, rotulo: 'Antiguidades VI.13 §8' },
  { bookId: '1sa', chapter: 26, verseStart: 1, verseEnd: 25, livroNumero: 6, capitulo: 13, secao: 9, rotulo: 'Antiguidades VI.13 §9' },
  { bookId: '1sa', chapter: 27, verseStart: 1, verseEnd: 12, livroNumero: 6, capitulo: 13, secao: 10, rotulo: 'Antiguidades VI.13 §10' },
  { bookId: '1sa', chapter: 28, verseStart: 1, verseEnd: 2, livroNumero: 6, capitulo: 14, secao: 1, rotulo: 'Antiguidades VI.14 §1' },
  { bookId: '1sa', chapter: 28, verseStart: 3, verseEnd: 19, livroNumero: 6, capitulo: 14, secao: 2, rotulo: 'Antiguidades VI.14 §2' },
  { bookId: 'deu', chapter: 18, verseStart: 10, verseEnd: 12, livroNumero: 6, capitulo: 14, secao: 2, rotulo: 'Antiguidades VI.14 §2' },
  { bookId: 'lev', chapter: 20, verseStart: 27, verseEnd: 27, livroNumero: 6, capitulo: 14, secao: 2, rotulo: 'Antiguidades VI.14 §2' },
  { bookId: '1sa', chapter: 28, verseStart: 20, verseEnd: 25, livroNumero: 6, capitulo: 14, secao: 3, rotulo: 'Antiguidades VI.14 §3' },
  { bookId: '1sa', chapter: 28, verseStart: 19, verseEnd: 25, livroNumero: 6, capitulo: 14, secao: 4, rotulo: 'Antiguidades VI.14 §4' },
  { bookId: '1sa', chapter: 29, verseStart: 1, verseEnd: 11, livroNumero: 6, capitulo: 14, secao: 5, rotulo: 'Antiguidades VI.14 §5' },
  { bookId: '1sa', chapter: 30, verseStart: 1, verseEnd: 2, livroNumero: 6, capitulo: 14, secao: 5, rotulo: 'Antiguidades VI.14 §5' },
  { bookId: '1sa', chapter: 30, verseStart: 1, verseEnd: 31, livroNumero: 6, capitulo: 14, secao: 6, rotulo: 'Antiguidades VI.14 §6' },
  { bookId: '1sa', chapter: 31, verseStart: 1, verseEnd: 7, livroNumero: 6, capitulo: 14, secao: 7, rotulo: 'Antiguidades VI.14 §7' },
  { bookId: '2sa', chapter: 1, verseStart: 1, verseEnd: 16, livroNumero: 6, capitulo: 14, secao: 7, rotulo: 'Antiguidades VI.14 §7' },
  { bookId: '1sa', chapter: 31, verseStart: 8, verseEnd: 13, livroNumero: 6, capitulo: 14, secao: 8, rotulo: 'Antiguidades VI.14 §8' },
  { bookId: '1sa', chapter: 15, verseStart: 1, verseEnd: 35, livroNumero: 6, capitulo: 14, secao: 9, rotulo: 'Antiguidades VI.14 §9' },
  { bookId: '1sa', chapter: 22, verseStart: 6, verseEnd: 23, livroNumero: 6, capitulo: 14, secao: 9, rotulo: 'Antiguidades VI.14 §9' },
  { bookId: '1sa', chapter: 31, verseStart: 1, verseEnd: 13, livroNumero: 6, capitulo: 14, secao: 9, rotulo: 'Antiguidades VI.14 §9' },
];

/**
 * Ligações de Josefo para a passagem aberta, uma por seção.
 * Âmbito de capítulo: todas as seções ligadas ao capítulo.
 * Âmbito de versículo: só as que cobrem o versículo em foco.
 */
export function josefoParaPassagem(
  bookId: string,
  chapter: number,
  verse: number | null,
  scope: 'chapter' | 'verse',
): JosefoLigacao[] {
  const achadas = JOSEFO_LIGACOES.filter(
    (l) =>
      l.bookId === bookId &&
      l.chapter === chapter &&
      (scope === 'chapter' ||
        verse === null ||
        (verse >= l.verseStart && verse <= l.verseEnd)),
  );
  const porSecao = new Map<string, JosefoLigacao>();
  for (const l of achadas) {
    porSecao.set(`${l.livroNumero}:${l.capitulo}:${l.secao}`, l);
  }
  return [...porSecao.values()].sort(
    (a, b) =>
      a.livroNumero - b.livroNumero || a.capitulo - b.capitulo || a.secao - b.secao,
  );
}

const CHAVE_ABRIR = 'dalet-josefo-abrir-v1';
const CHAVE_POSICAO = 'dalet-textos-antigos-v1';

/**
 * Pedido de abertura vindo do Leitor ("Ler em Josefo"): guarda
 * capítulo/seção para a Biblioteca → Textos antigos abrir
 * direto na seção exata, e grava a posição de leitura do
 * Josefo na mesma chave dos outros Textos antigos.
 */
export function pedirAbrirJosefo(
  capitulo: number,
  secao: number,
  livroNumero = 1,
): void {
  try {
    localStorage.setItem(
      CHAVE_ABRIR,
      JSON.stringify({ capitulo, secao, livroNumero, quando: Date.now() }),
    );
    const salvo = JSON.parse(localStorage.getItem(CHAVE_POSICAO) ?? '{}');
    localStorage.setItem(
      CHAVE_POSICAO,
      JSON.stringify({ ...salvo, [`josefo-livro${livroNumero}`]: capitulo }),
    );
  } catch {
    /* sem guardar, a Biblioteca abre na lista e a pessoa toca */
  }
}

/** Consome o pedido (uma vez só); pedido velho não reabre sozinho. */
export function consumirPedidoJosefo(): {
  capitulo: number;
  secao: number;
  livroNumero: number;
} | null {
  try {
    const bruto = localStorage.getItem(CHAVE_ABRIR);
    if (!bruto) return null;
    localStorage.removeItem(CHAVE_ABRIR);
    const pedido = JSON.parse(bruto) as {
      capitulo?: number;
      secao?: number;
      livroNumero?: number;
      quando?: number;
    };
    if (
      typeof pedido.capitulo !== 'number' ||
      typeof pedido.secao !== 'number' ||
      typeof pedido.quando !== 'number' ||
      Date.now() - pedido.quando > 5 * 60 * 1000
    ) {
      return null;
    }
    return {
      capitulo: pedido.capitulo,
      secao: pedido.secao,
      livroNumero: JOSEFO_LIVROS.some((l) => l.numero === pedido.livroNumero) ? (pedido.livroNumero as number) : 1,
    };
  } catch {
    return null;
  }
}
