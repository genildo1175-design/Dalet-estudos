/**
 * Dono único das consultas semânticas (camada 1 piloto do sistema
 * semântico isolado, 15 dez 2026).
 *
 * Módulo isolado: só fala com o core por contrato — verbete pelo dono
 * único do Strong (`core/strongService.ts`), amostra de ocorrências
 * pelo portal de dados (`core/dataPortal.ts`, mesma RPC da
 * concordância) e tipos em `core/semanticaContrato.ts`. Não importa
 * Leitor, busca nem outra ferramenta; quem hospeda a aba compõe.
 *
 * Como o sentido nasce, sem IA e sem custo novo: procura a palavra
 * em português nos dois idiomas da base Strong e mantém só os
 * verbetes cuja definição em português traz a palavra inteira. Cada
 * verbete é um sentido sustentado por um original. Contagem é a da
 * base (`occurrences_count`); amostra é a concordância do código.
 * Nada é inventado: sem verbete correspondente, resultado ausente;
 * falha de consulta é erro, nunca ausência.
 */
import {
  dataPortal,
  type DataPortal,
} from '../core/dataPortal';
import {
  parseStrongCode,
  strongService,
  type StrongLexicalEntry,
  type StrongService,
} from '../core/strongService';
import type {
  OcorrenciaSentido,
  ResultadoSentidos,
  SentidoDaPalavra,
} from '../core/semanticaContrato';

export const SELO_SENTIDOS =
  'Sentidos agrupados pelo original (Strong), sem revisão editorial.';

const MAX_SENTIDOS = 12;
const BUSCA_POR_IDIOMA = 20;
const AMOSTRA_POR_SENTIDO = 3;

function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
}

/** A definição traz a palavra inteira (sem acento/caixa)? */
export function definicaoTrazPalavra(
  definition: string,
  termo: string,
): boolean {
  const palavra = normalizar(termo.trim());
  if (!palavra) return false;
  const escapada = palavra.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?<![\\p{L}])${escapada}(?![\\p{L}])`, 'iu').test(
    normalizar(definition),
  );
}

/**
 * Força do casamento para ordenar os sentidos: definição que começa
 * com a palavra vale mais que menção no meio; depois, mais
 * ocorrências primeiro. Só ordena, não cria nem descarta sentido.
 */
function forcaDoSentido(entry: StrongLexicalEntry, termo: string): number {
  const definicao = normalizar(entry.definition)
    .trim()
    .replace(/^(o|a|um|uma)\s+/, '');
  const palavra = normalizar(termo.trim());
  let forca = 0;
  if (definicao.startsWith(palavra)) forca += 4;
  // Primeiro sentido da definição (antes de ';' ou ',') traz a palavra.
  const primeiro = definicao.split(/[;,]/)[0] ?? '';
  if (definicaoTrazPalavra(primeiro, termo)) forca += 2;
  return forca;
}

interface LinhaAmostra {
  book_id?: string;
  book_name?: string;
  chapter?: number;
  verse?: number;
  verse_text?: string;
}

export interface SemanticaDeps {
  strong?: StrongService;
  portal?: DataPortal;
}

export function createSemanticaService(deps: SemanticaDeps = {}) {
  const strong = deps.strong ?? strongService;
  const portal = deps.portal ?? dataPortal;

  /** Amostra de ocorrências do código, pela mesma RPC da concordância. */
  async function amostra(
    code: string,
    signal?: AbortSignal,
  ): Promise<OcorrenciaSentido[]> {
    const resultado = await portal.rpc<LinhaAmostra[]>(
      'dalet_concordance_search',
      {
        p_term: null,
        p_match_mode: 'phrase',
        p_testament: null,
        p_book_id: null,
        p_chapter: null,
        p_verse: null,
        p_original_script: null,
        p_strong_filter: code,
        p_sort_by: 'book_order',
        p_limit: AMOSTRA_POR_SENTIDO,
        p_offset: 0,
      },
      { signal },
    );
    if (resultado.status !== 'ok' || !Array.isArray(resultado.data)) {
      // Amostra é conferência, não o sentido: se ela falhar, o cartão
      // continua com contagem e botão de ocorrências, sem inventar texto.
      return [];
    }
    return resultado.data
      .filter((linha) => linha.book_id && linha.chapter && linha.verse)
      .map((linha) => ({
        bookId: linha.book_id ?? '',
        bookName: linha.book_name ?? '',
        chapter: linha.chapter ?? 1,
        verse: linha.verse ?? 1,
        text: linha.verse_text ?? '',
      }));
  }

  async function montarSentido(
    entry: StrongLexicalEntry,
    signal?: AbortSignal,
  ): Promise<SentidoDaPalavra> {
    return {
      code: entry.code,
      originalWord: entry.originalWord,
      transliteration: entry.transliteration,
      pronunciation: entry.pronunciation,
      language: entry.area,
      partOfSpeech: entry.partOfSpeech,
      definitionPt: entry.definition,
      definitionPtStatus: entry.definitionPtStatus ?? null,
      totalOcorrencias:
        typeof entry.occurrencesCount === 'number'
          ? entry.occurrencesCount
          : null,
      amostra: await amostra(entry.code, signal),
    };
  }

  /**
   * Sentidos da palavra em português (ou de um código Strong, que
   * devolve o próprio verbete como sentido único).
   */
  async function buscarSentidos(
    termoBruto: string,
    signal?: AbortSignal,
  ): Promise<ResultadoSentidos> {
    const termo = termoBruto.trim();
    if (termo.length < 2) return { status: 'ausente', termo };

    const codigo = parseStrongCode(termo);
    if (codigo && /^[HG]\d/i.test(termo)) {
      const resultado = await strong.getEntry(codigo.code);
      if (resultado.status === 'ok') {
        return {
          status: 'ok',
          pagina: {
            termo: codigo.code,
            sentidos: [await montarSentido(resultado.entry, signal)],
            selo: SELO_SENTIDOS,
          },
        };
      }
      if (resultado.status === 'absent' || resultado.status === 'invalid') {
        return { status: 'ausente', termo: codigo.code };
      }
      return {
        status: 'erro',
        mensagem:
          'Não foi possível consultar os sentidos agora. Tente de novo.',
      };
    }

    const buscas = await Promise.allSettled([
      strong.searchEntries('hebraico', termo, 'portuguese', BUSCA_POR_IDIOMA, signal),
      strong.searchEntries('grego', termo, 'portuguese', BUSCA_POR_IDIOMA, signal),
    ]);
    const entradas: StrongLexicalEntry[] = [];
    let algumaRespondeu = false;
    for (const busca of buscas) {
      if (busca.status === 'fulfilled') {
        algumaRespondeu = true;
        entradas.push(...busca.value.entries);
      }
    }
    if (!algumaRespondeu) {
      return {
        status: 'erro',
        mensagem:
          'Não foi possível consultar os sentidos agora. Tente de novo.',
      };
    }

    const porCodigo = new Map<string, StrongLexicalEntry>();
    for (const entry of entradas) {
      if (!definicaoTrazPalavra(entry.definition, termo)) continue;
      if (!porCodigo.has(entry.code)) porCodigo.set(entry.code, entry);
    }
    const candidatos = [...porCodigo.values()]
      .sort(
        (a, b) =>
          forcaDoSentido(b, termo) - forcaDoSentido(a, termo) ||
          // Ordem bíblica dos idiomas: hebraico antes do grego.
          (a.area === b.area ? 0 : a.area === 'hebraico' ? -1 : 1) ||
          (b.occurrencesCount ?? 0) - (a.occurrencesCount ?? 0) ||
          a.code.localeCompare(b.code),
      )
      .slice(0, MAX_SENTIDOS);

    if (candidatos.length === 0) return { status: 'ausente', termo };

    const sentidos = await Promise.all(
      candidatos.map((entry) => montarSentido(entry, signal)),
    );
    return {
      status: 'ok',
      pagina: { termo, sentidos, selo: SELO_SENTIDOS },
    };
  }

  return { buscarSentidos };
}

export type SemanticaService = ReturnType<typeof createSemanticaService>;

/** Dono único das consultas semânticas no aplicativo. */
export const semanticaService: SemanticaService = createSemanticaService();
