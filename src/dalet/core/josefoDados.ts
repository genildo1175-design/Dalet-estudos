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
 * Cobertura honesta de hoje: Antiguidades, Livros I e II
 * completos (22 + 16 capítulos, 81 + 76 seções) em português
 * e inglês, ligados a Gênesis 1–50 e Êxodo 1–15. Os demais
 * livros das Antiguidades (III–XX) e a Guerra Judaica ainda
 * não estão no aparelho e a tela declara isso, sem prometer
 * o que falta.
 */
import { carregarDadosServidor } from './dadosServidor';

export const JOSEFO_AUTOR_ID = 'flavio-josefo';
export const JOSEFO_ARQUIVO_PT = 'josefo/antiguidades-livro01-pt-v1.json';
export const JOSEFO_ARQUIVO_EN = 'josefo/antiguidades-livro01-en-v1.json';
export const JOSEFO_ARQUIVO_LIVRO02_PT = 'josefo/antiguidades-livro02-pt-v1.json';
export const JOSEFO_ARQUIVO_LIVRO02_EN = 'josefo/antiguidades-livro02-en-v1.json';

/** Livros das Antiguidades já no servidor, um arquivo por
 * livro e idioma; só baixa o livro aberto. */
export const JOSEFO_LIVROS = [
  { numero: 1, rotulo: 'Livro I', capitulos: 22, arquivoPt: JOSEFO_ARQUIVO_PT, arquivoEn: JOSEFO_ARQUIVO_EN },
  { numero: 2, rotulo: 'Livro II', capitulos: 16, arquivoPt: JOSEFO_ARQUIVO_LIVRO02_PT, arquivoEn: JOSEFO_ARQUIVO_LIVRO02_EN },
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
      livroNumero: pedido.livroNumero === 2 ? 2 : 1,
    };
  } catch {
    return null;
  }
}
