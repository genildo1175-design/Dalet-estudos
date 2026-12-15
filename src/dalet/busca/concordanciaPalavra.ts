/**
 * Concordância da palavra — a lupa do Leitor (pedido de Genildo,
 * 14 dez 2026): procurar a palavra em toda a Bíblia, os 66 livros,
 * e escolher a ocorrência. Reaproveita a RPC dalet_concordance_search
 * (ARC, palavra inteira, total exato e contagem por livro) e, para a
 * CVC, a busca por trecho com total exato.
 *
 * Limites honestos sem SQL novo (migration 009 é decisão separada):
 * - a base é sensível a acento; variantes acentuadas seguras
 *   (coracao → coração) só entram quando a forma digitada acha zero,
 *   e a tela diz qual forma foi buscada;
 * - na CVC a busca é por trecho (pega plural e derivações), rotulada
 *   na tela; palavra inteira nas duas traduções pede a migration;
 * - a tabela verses_cvc tem linhas duplicadas com grafias diferentes
 *   do livro (ex.: "Obadias" e "obadias"); filtramos pelas chaves
 *   canônicas dos 66 livros — as mesmas da leitura do capítulo —
 *   para não mostrar o mesmo versículo duas vezes, e ordenamos em
 *   ordem bíblica no aparelho a partir das referências (sem baixar o
 *   texto de todas as ocorrências: só livro/capítulo/versículo em
 *   CSV, ~98 KB no pior caso medido, "senhor" com 6.877 versículos,
 *   guardado em cache na sessão).
 */

import { BIBLICAL_BOOKS } from '../data/biblicalBooks';
import {
  searchConcordanceOccurrences,
  type ConcordanceOccurrence,
} from '../services/advancedSearchService';
import { getCvcBookKey } from '../services/biblicalTextService';
import { searchDiscoverWords, type DiscoverWord } from '../services/discoverService';
import { getPublicSupabaseConfig } from '../services/supabaseClient';
import { normalizarBusca, termosBibliaRemota } from './buscaTexto';

export type TraducaoConcordancia = 'ARC' | 'CVC';

export type ModoConcordancia = 'palavra-inteira' | 'trecho' | 'strong';

export interface OcorrenciaPalavra {
  id: string;
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  text: string;
  /** Versículos com a palavra neste livro; null quando não se sabe. */
  bookCount: number | null;
  originalWord: string | null;
}

export interface PaginaConcordancia {
  itens: OcorrenciaPalavra[];
  /** Total de versículos que contêm a palavra (não de ocorrências). */
  total: number;
  /** Forma realmente buscada na base (pode ser a variante acentuada). */
  formaBuscada: string;
  modo: ModoConcordancia;
  traducao: TraducaoConcordancia;
}

export const PAGINA_CONCORDANCIA = 30;

const CODIGO_STRONG = /^([HG])(\d{1,4})$/i;

/** 'H7225'/'g3056' → código normalizado; null se não for código. */
export function codigoStrongDaConsulta(consulta: string): string | null {
  const match = CODIGO_STRONG.exec(consulta.trim());
  if (!match) return null;
  return `${match[1].toUpperCase()}${match[2].padStart(4, '0')}`;
}

/** Variante acentuada segura da consulta, se houver e for diferente. */
function varianteAcentuada(consulta: string): string | null {
  const termos = termosBibliaRemota(consulta);
  const variante = termos.find(
    (termo) => normalizarBusca(termo) === normalizarBusca(consulta) && termo !== consulta.trim(),
  );
  return variante ?? null;
}

interface EntradaCache {
  total: number;
  formaBuscada: string;
  modo: ModoConcordancia;
  traducao: TraducaoConcordancia;
  /** Páginas já baixadas, por deslocamento. */
  paginas: Map<number, OcorrenciaPalavra[]>;
  /** CVC: todas as referências em ordem bíblica (sem o texto). */
  referenciasCvc?: ReferenciaCvc[];
}

interface ReferenciaCvc {
  bookId: string;
  bookName: string;
  bookKey: string;
  chapter: number;
  verse: number;
  bookCount: number;
}

const cache = new Map<string, EntradaCache>();
const cacheVerbetes = new Map<string, DiscoverWord[]>();

function chaveCache(
  consulta: string,
  traducao: TraducaoConcordancia,
  incluirVariacoes: boolean,
  strongCode: string | null,
): string {
  return strongCode
    ? `strong:${strongCode}`
    : `${traducao}:${incluirVariacoes ? 'trecho' : 'inteira'}:${consulta.trim().toLowerCase()}`;
}

function mapearArc(item: ConcordanceOccurrence): OcorrenciaPalavra {
  return {
    id: item.id,
    bookId: item.bookId,
    bookName: item.bookName,
    chapter: item.chapter,
    verse: item.verse,
    text: item.text,
    bookCount: item.bookCount,
    originalWord: item.originalWord,
  };
}

async function paginaArc(
  forma: string,
  modo: 'palavra-inteira' | 'trecho' | 'strong',
  strongCode: string | null,
  deslocamento: number,
  signal: AbortSignal,
): Promise<{ itens: OcorrenciaPalavra[]; total: number }> {
  const pagina = await searchConcordanceOccurrences({
    term: forma,
    matchMode: modo === 'palavra-inteira' ? 'exact_word' : 'phrase',
    strongCode,
    limit: PAGINA_CONCORDANCIA,
    offset: deslocamento,
    signal,
  });
  return { itens: pagina.items.map(mapearArc), total: pagina.totalCount };
}

/* ------------------------------- CVC ------------------------------- */

const LIVRO_POR_CHAVE_CVC = new Map(
  BIBLICAL_BOOKS.map((book) => [getCvcBookKey(book), book]),
);
const CHAVES_CVC = [...LIVRO_POR_CHAVE_CVC.keys()];

function escaparIlike(valor: string): string {
  return valor.replace(/[\\%_]/g, '\\$&');
}

function cabecalhos(config: { anonKey: string }, extra?: Record<string, string>) {
  return {
    apikey: config.anonKey,
    Authorization: `Bearer ${config.anonKey}`,
    ...extra,
  };
}

function filtroCvc(forma: string): URLSearchParams {
  const params = new URLSearchParams();
  params.set('text', `ilike.*${escaparIlike(forma)}*`);
  params.set('book', `in.(${CHAVES_CVC.map((chave) => `"${chave}"`).join(',')})`);
  return params;
}

/**
 * Todas as referências CVC que contêm o trecho, em ordem bíblica e
 * com contagem por livro. Baixa só livro/capítulo/versículo em CSV
 * (o texto vem depois, só da página mostrada).
 */
async function referenciasCvc(
  forma: string,
  signal: AbortSignal,
): Promise<{ referencias: ReferenciaCvc[]; total: number }> {
  const config = getPublicSupabaseConfig();
  if (!config) {
    throw new Error('Base bíblica não configurada neste ambiente.');
  }

  const buscarBloco = async (deslocamento: number) => {
    const params = filtroCvc(forma);
    params.set('select', 'book,chapter,verse');
    params.set('order', 'id.asc');
    params.set('limit', '1000');
    params.set('offset', String(deslocamento));
    const resposta = await fetch(
      `${config.url}/rest/v1/verses_cvc?${params.toString()}`,
      {
        signal,
        headers: cabecalhos(config, {
          Accept: 'text/csv',
          Prefer: 'count=exact',
        }),
      },
    );
    if (!resposta.ok) {
      throw new Error(`Não foi possível consultar a CVC (HTTP ${resposta.status}).`);
    }
    const faixa = resposta.headers.get('content-range') ?? '';
    const total = Number(faixa.split('/')[1]) || 0;
    const csv = await resposta.text();
    const linhas = csv.trim().split('\n').slice(1).filter(Boolean);
    return { linhas, total };
  };

  const primeiro = await buscarBloco(0);
  const total = primeiro.total;
  let linhas = primeiro.linhas;
  if (total > 1000) {
    const blocos: number[] = [];
    for (let d = 1000; d < total; d += 1000) blocos.push(d);
    const restantes = await Promise.all(blocos.map(buscarBloco));
    for (const bloco of restantes) linhas = linhas.concat(bloco.linhas);
  }

  const referencias: ReferenciaCvc[] = [];
  for (const linha of linhas) {
    // CSV simples: a chave do livro não tem vírgula.
    const [bookKey, chapter, verse] = linha.split(',');
    const book = LIVRO_POR_CHAVE_CVC.get(bookKey);
    if (!book) continue;
    referencias.push({
      bookId: book.id,
      bookName: book.name,
      bookKey,
      chapter: Number(chapter),
      verse: Number(verse),
      bookCount: 0,
    });
  }
  const ordem = new Map(BIBLICAL_BOOKS.map((book) => [book.id, book.order]));
  referencias.sort(
    (a, b) =>
      (ordem.get(a.bookId) ?? 99) - (ordem.get(b.bookId) ?? 99) ||
      a.chapter - b.chapter ||
      a.verse - b.verse,
  );
  const contagem = new Map<string, number>();
  for (const ref of referencias) {
    contagem.set(ref.bookId, (contagem.get(ref.bookId) ?? 0) + 1);
  }
  for (const ref of referencias) {
    ref.bookCount = contagem.get(ref.bookId) ?? 0;
  }
  return { referencias, total };
}

/** Texto CVC só dos versículos da página mostrada. */
async function textosCvc(
  referencias: ReferenciaCvc[],
  signal: AbortSignal,
): Promise<OcorrenciaPalavra[]> {
  if (referencias.length === 0) return [];
  const config = getPublicSupabaseConfig();
  if (!config) {
    throw new Error('Base bíblica não configurada neste ambiente.');
  }
  const condicoes = referencias
    .map(
      (ref) =>
        `and(book.eq."${ref.bookKey}",chapter.eq.${ref.chapter},verse.eq.${ref.verse})`,
    )
    .join(',');
  const params = new URLSearchParams({
    select: 'book,chapter,verse,text',
    or: `(${condicoes})`,
  });
  const resposta = await fetch(
    `${config.url}/rest/v1/verses_cvc?${params.toString()}`,
    { signal, headers: cabecalhos(config) },
  );
  if (!resposta.ok) {
    throw new Error(`Não foi possível consultar a CVC (HTTP ${resposta.status}).`);
  }
  const linhas = (await resposta.json()) as Array<{
    book: string;
    chapter: number;
    verse: number;
    text: string;
  }>;
  const textoPorRef = new Map(
    linhas.map((linha) => [
      `${linha.book}|${linha.chapter}|${linha.verse}`,
      linha.text,
    ]),
  );
  return referencias.map((ref) => ({
    id: `cvc:${ref.bookId}:${ref.chapter}:${ref.verse}`,
    bookId: ref.bookId,
    bookName: ref.bookName,
    chapter: ref.chapter,
    verse: ref.verse,
    text: textoPorRef.get(`${ref.bookKey}|${ref.chapter}|${ref.verse}`) ?? '',
    bookCount: ref.bookCount,
    originalWord: null,
  }));
}

/* ---------------------------- Busca geral --------------------------- */

export interface BuscaConcordanciaOpcoes {
  consulta: string;
  traducao: TraducaoConcordancia;
  incluirVariacoes: boolean;
  /** Código Strong escolhido no verbete do topo (troca a lista). */
  strongCode?: string | null;
  deslocamento: number;
  signal: AbortSignal;
}

/**
 * Uma página de ocorrências (30) da palavra em toda a Bíblia, com
 * total exato. Cache por palavra+tradução+modo na sessão: voltar à
 * lista e "mostrar mais" não repetem o que já foi baixado.
 */
export async function buscarOcorrenciasPalavra(
  opcoes: BuscaConcordanciaOpcoes,
): Promise<PaginaConcordancia> {
  const consulta = opcoes.consulta.trim();
  const strongCode =
    opcoes.strongCode ?? codigoStrongDaConsulta(consulta);
  const chave = chaveCache(
    consulta,
    opcoes.traducao,
    opcoes.incluirVariacoes,
    strongCode,
  );
  const guardada = cache.get(chave);
  if (guardada) {
    const paginaGuardada = guardada.paginas.get(opcoes.deslocamento);
    if (paginaGuardada) {
      return {
        itens: paginaGuardada,
        total: guardada.total,
        formaBuscada: guardada.formaBuscada,
        modo: guardada.modo,
        traducao: guardada.traducao,
      };
    }
    // CVC com referências guardadas: só falta o texto desta página.
    if (guardada.referenciasCvc) {
      const itens = await textosCvc(
        guardada.referenciasCvc.slice(
          opcoes.deslocamento,
          opcoes.deslocamento + PAGINA_CONCORDANCIA,
        ),
        opcoes.signal,
      );
      guardada.paginas.set(opcoes.deslocamento, itens);
      return {
        itens,
        total: guardada.total,
        formaBuscada: guardada.formaBuscada,
        modo: guardada.modo,
        traducao: guardada.traducao,
      };
    }
    // ARC/Strong: página nova da mesma busca, forma já resolvida.
    const pagina = await paginaArc(
      guardada.formaBuscada,
      guardada.modo,
      strongCode,
      opcoes.deslocamento,
      opcoes.signal,
    );
    guardada.paginas.set(opcoes.deslocamento, pagina.itens);
    return {
      itens: pagina.itens,
      total: guardada.total,
      formaBuscada: guardada.formaBuscada,
      modo: guardada.modo,
      traducao: guardada.traducao,
    };
  }

  // Primeira página desta busca: resolve a forma (acento) se preciso.
  const modo: ModoConcordancia = strongCode
    ? 'strong'
    : opcoes.traducao === 'CVC' || opcoes.incluirVariacoes
      ? 'trecho'
      : 'palavra-inteira';
  const traducao: TraducaoConcordancia = strongCode ? 'ARC' : opcoes.traducao;

  const tentar = async (forma: string) => {
    if (traducao === 'CVC') {
      const { referencias, total } = await referenciasCvc(forma, opcoes.signal);
      const itens = await textosCvc(
        referencias.slice(0, PAGINA_CONCORDANCIA),
        opcoes.signal,
      );
      return { itens, total, referencias };
    }
    const pagina = await paginaArc(forma, modo, strongCode, 0, opcoes.signal);
    return { ...pagina, referencias: undefined as ReferenciaCvc[] | undefined };
  };

  let formaBuscada = strongCode ?? consulta;
  let resultado = await tentar(formaBuscada);
  if (!strongCode && resultado.total === 0) {
    const variante = varianteAcentuada(consulta);
    if (variante) {
      const comVariante = await tentar(variante);
      if (comVariante.total > 0) {
        formaBuscada = variante;
        resultado = comVariante;
      }
    }
  }

  const entrada: EntradaCache = {
    total: resultado.total,
    formaBuscada,
    modo,
    traducao,
    paginas: new Map([[0, resultado.itens]]),
    referenciasCvc: resultado.referencias,
  };
  cache.set(chave, entrada);
  return {
    itens: resultado.itens,
    total: resultado.total,
    formaBuscada,
    modo,
    traducao,
  };
}

/**
 * Verbetes Strong do topo da janela (o "dicionário da palavra"): até
 * 3, dos dois idiomas, reaproveitando a busca que já existe. Palavra
 * portuguesa pode corresponder a mais de um verbete — mostramos os
 * candidatos sem fingir correspondência única.
 */
export async function buscarVerbetesPalavra(
  consulta: string,
  signal: AbortSignal,
): Promise<DiscoverWord[]> {
  const termo = consulta.trim();
  if (!termo) return [];
  const chave = termo.toLowerCase();
  const guardados = cacheVerbetes.get(chave);
  if (guardados) return guardados;
  const verbetes = await searchDiscoverWords(termo, 3, signal);
  cacheVerbetes.set(chave, verbetes);
  return verbetes;
}
