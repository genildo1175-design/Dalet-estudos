/**
 * Detecção de referências bíblicas dentro de um texto corrido
 * (comentários clássicos, leituras da Biblioteca), para virar link
 * no próprio lugar onde a referência é mencionada — pedido de
 * Genildo em 15 dez 2026.
 *
 * Contrato puro do core: sem rede, sem React. Quem desenha é
 * components/TextoComReferencias.tsx.
 *
 * O que reconhece (português):
 * - Livro por nome completo ou abreviação dos 66 livros, com ou sem
 *   acento ("Gênesis 1:1", "Genesis 1:1", "Gn 1:1", "Gn. 1:1",
 *   "1 Coríntios 13:4", "1Co 13:4", "Salmo 23:1" no singular).
 * - Capítulo:versículo, faixa ("João 1:1-5", "João 1:1–5"), lista de
 *   versículos ("João 1:1, 14" / "João 1:1 e 14") e continuação no
 *   mesmo livro ("João 1:1; 3:16" — o "3:16" vira link próprio).
 * - Capítulo sozinho com nome completo ("em Gênesis 1 vemos…",
 *   "o Salmo 23"), abrindo no versículo 1.
 *
 * O que NÃO linka, de propósito:
 * - Número comum sem livro ("em 1863", "capítulo 3", "3 vezes").
 * - Livro sem número ("o evangelho de João", "Pedro disse").
 * - Capítulo fora do livro ("João 99:1", "Judas 2:1" — Judas só tem
 *   1 capítulo) ou versículo absurdo (> 176, o maior capítulo).
 * - Nome em minúscula no meio da frase ("joão 3:16" digitado assim
 *   não vira link; nos textos do acervo a referência vem com
 *   maiúscula, e exigir maiúscula evita linkar palavra comum).
 * - "Pedro 3:10" sem o 1/2: ambíguo entre 1 e 2 Pedro, não linka.
 * - Referência só com versículo ("v. 16") ou só capítulo genérico
 *   ("cap. 3"): sem livro não dá para saber o destino.
 *
 * Ambiguidade conhecida: "Jo" é abreviação de João e "Jó" é o livro
 * de Jó. Com acento os dois se distinguem; sem acento, "Jo 38:1"
 * cai em João (mesma regra do parser de busca em bibleReference.ts).
 */
import { BIBLICAL_BOOKS } from './biblicalBooks';

export interface ReferenciaNoTexto {
  bookId: string;
  bookName: string;
  chapter: number;
  /** Primeiro versículo; 1 quando a menção é só do capítulo. */
  verseStart: number;
  /** Último versículo da faixa/lista; igual a verseStart se único. */
  verseEnd: number;
  /** true quando o texto mencionou só livro + capítulo. */
  chapterOnly: boolean;
  /** Trecho exato do texto que vira link. */
  label: string;
  /** Rótulo canônico, ex.: "Gênesis 1:1" ou "João 1:1–5". */
  canonical: string;
}

export type SegmentoTexto =
  | { type: 'text'; text: string }
  | { type: 'reference'; reference: ReferenciaNoTexto };

const MAX_VERSE = 176; // Salmo 119, o maior capítulo da Bíblia.

function semAcento(value: string): string {
  return value.normalize('NFD').replace(/[̀-ͯ]/g, '');
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

interface AliasLivro {
  alias: string;
  bookId: string;
  bookName: string;
  chapters: number;
  /** Nome completo (aceita capítulo sozinho) ou só abreviação. */
  nomeCompleto: boolean;
}

function montarAliases(): AliasLivro[] {
  const aliases: AliasLivro[] = [];
  const vistos = new Set<string>();
  const add = (alias: string, book: (typeof BIBLICAL_BOOKS)[number], nomeCompleto: boolean) => {
    if (!alias || vistos.has(alias)) return;
    vistos.add(alias);
    aliases.push({
      alias,
      bookId: book.id,
      bookName: book.name,
      chapters: book.chapters,
      nomeCompleto,
    });
  };
  // 1ª passada: formas exatas com acento. 2ª: sem acento, só onde
  // não colide — "Jo" é abreviação de João e não pode ser roubado
  // pela forma sem acento de "Jó".
  for (const book of BIBLICAL_BOOKS) {
    add(book.name, book, true);
    add(book.abbr, book, false);
    // "1Co" também aparece como "1 Co".
    const comEspaco = book.abbr.replace(/^(\d)(?=\D)/, '$1 ');
    if (comEspaco !== book.abbr) add(comEspaco, book, false);
  }
  for (const book of BIBLICAL_BOOKS) {
    add(semAcento(book.name), book, true);
    add(semAcento(book.abbr), book, false);
  }
  // Aliases editoriais frequentes nos textos em português.
  const extras: Array<[string, string]> = [
    ['Salmo', 'sal'],
    ['Cântico dos Cânticos', 'can'],
    ['Cantico dos Canticos', 'can'],
    ['Cânticos', 'can'],
    ['Atos dos Apóstolos', 'ato'],
    ['Atos dos Apostolos', 'ato'],
  ];
  for (const [alias, bookId] of extras) {
    const book = BIBLICAL_BOOKS.find((b) => b.id === bookId);
    if (book) add(alias, book, true);
  }
  // Mais longo primeiro: "1 João" antes de "João", "Atos dos
  // Apóstolos" antes de "Atos", "Salmos" antes de "Salmo".
  return aliases.sort((a, b) => b.alias.length - a.alias.length);
}

const ALIASES = montarAliases();
const ALIAS_POR_TEXTO = new Map(ALIASES.map((a) => [a.alias, a]));

// Livro + capítulo[:versículo[faixa|lista]] (+ continuação "; C:V").
// A fronteira inicial exige que antes não haja letra/dígito, para não
// linkar dentro de outra palavra. O nome do livro exige maiúscula
// inicial (ou dígito, nos livros numerados) — ver cabeçalho.
const PADRAO = new RegExp(
  String.raw`(?<![\p{L}\p{N}])(${ALIASES.map((a) => escapeRegExp(a.alias)).join('|')})\.?\s+(\d{1,3})(?:\s*:\s*(\d{1,3})(?:\s*[-–—]\s*(\d{1,3}))?((?:\s*,\s*\d{1,3}|\s+e\s+\d{1,3})*))?(?![\p{L}\p{N}])`,
  'gu',
);

// Continuação no mesmo livro: "; 3:16" logo depois de uma referência.
const CONTINUACAO = /^\s*;\s*(\d{1,3})\s*:\s*(\d{1,3})(?:\s*[-–—]\s*(\d{1,3}))?(?![\p{L}\p{N}])/u;

// Palavras que denunciam número comum depois de capítulo sozinho:
// "João 3 vezes", "Mateus 5 anos" não são referência.
const UNIDADES_COMUNS =
  /^\s+(vezes|anos?|dias?|meses|homens|mulheres|filhos|irmãos|discípulos|pessoas|capítulos?|versículos?|páginas?|minutos?|horas?)\b/iu;

function canonico(
  bookName: string,
  chapter: number,
  verseStart: number,
  verseEnd: number,
  chapterOnly: boolean,
): string {
  if (chapterOnly) return `${bookName} ${chapter}`;
  return verseEnd > verseStart
    ? `${bookName} ${chapter}:${verseStart}–${verseEnd}`
    : `${bookName} ${chapter}:${verseStart}`;
}

/**
 * Quebra o texto em segmentos de texto comum e referências
 * clicáveis, preservando cada caractere do original.
 */
export function segmentarReferencias(texto: string): SegmentoTexto[] {
  if (!texto) return [];
  const segmentos: SegmentoTexto[] = [];
  let cursor = 0;
  PADRAO.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = PADRAO.exec(texto)) !== null) {
    const [inteiro, aliasTexto, capTexto, versTexto, fimFaixa, lista] = match;
    const alias = ALIAS_POR_TEXTO.get(aliasTexto);
    if (!alias) continue;
    const chapter = Number(capTexto);
    const chapterOnly = versTexto === undefined;
    // Capítulo sozinho só com nome completo; abreviação sem
    // versículo ("Gn 1") é ambígua demais para linkar.
    if (chapterOnly && !alias.nomeCompleto) continue;
    if (chapter < 1 || chapter > alias.chapters) continue;
    const inicio = match.index;
    const fim = inicio + inteiro.length;
    if (chapterOnly && UNIDADES_COMUNS.test(texto.slice(fim))) continue;

    let verseStart = 1;
    let verseEnd = 1;
    if (!chapterOnly) {
      verseStart = Number(versTexto);
      verseEnd = verseStart;
      if (fimFaixa) verseEnd = Math.max(verseEnd, Number(fimFaixa));
      if (lista) {
        for (const numero of lista.match(/\d{1,3}/g) ?? []) {
          verseEnd = Math.max(verseEnd, Number(numero));
        }
      }
      if (verseStart < 1 || verseStart > MAX_VERSE || verseEnd > MAX_VERSE) {
        continue;
      }
    }

    if (inicio > cursor) {
      segmentos.push({ type: 'text', text: texto.slice(cursor, inicio) });
    }
    segmentos.push({
      type: 'reference',
      reference: {
        bookId: alias.bookId,
        bookName: alias.bookName,
        chapter,
        verseStart,
        verseEnd,
        chapterOnly,
        label: inteiro,
        canonical: canonico(alias.bookName, chapter, verseStart, verseEnd, chapterOnly),
      },
    });
    cursor = fim;

    // Continuação "; C:V" no mesmo livro vira link próprio.
    if (!chapterOnly) {
      let resto = texto.slice(cursor);
      let cont = CONTINUACAO.exec(resto);
      while (cont) {
        const capCont = Number(cont[1]);
        const versCont = Number(cont[2]);
        const fimCont = cont[3] ? Math.max(versCont, Number(cont[3])) : versCont;
        if (
          capCont < 1 ||
          capCont > alias.chapters ||
          versCont < 1 ||
          fimCont > MAX_VERSE
        ) {
          break;
        }
        const rotulo = cont[0].replace(/^\s*;\s*/, '');
        const antes = cont[0].slice(0, cont[0].length - rotulo.length);
        if (antes) segmentos.push({ type: 'text', text: antes });
        segmentos.push({
          type: 'reference',
          reference: {
            bookId: alias.bookId,
            bookName: alias.bookName,
            chapter: capCont,
            verseStart: versCont,
            verseEnd: fimCont,
            chapterOnly: false,
            label: rotulo,
            canonical: canonico(alias.bookName, capCont, versCont, fimCont, false),
          },
        });
        cursor += cont[0].length;
        resto = texto.slice(cursor);
        cont = CONTINUACAO.exec(resto);
      }
      PADRAO.lastIndex = cursor;
    }
  }
  if (cursor < texto.length) {
    segmentos.push({ type: 'text', text: texto.slice(cursor) });
  }
  return segmentos;
}

/** Só as referências de um texto, na ordem em que aparecem. */
export function referenciasNoTexto(texto: string): ReferenciaNoTexto[] {
  return segmentarReferencias(texto).flatMap((segmento) =>
    segmento.type === 'reference' ? [segmento.reference] : [],
  );
}
