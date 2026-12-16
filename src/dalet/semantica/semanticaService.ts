/**
 * Dono único das consultas semânticas (camadas 1 e 2 do sistema
 * semântico isolado, 15 dez 2026). Camada 2: palavras ligadas pela
 * família da raiz (`root_code`) com a categoria gramatical da base
 * indicada; mesma categoria sozinha não liga, e campo semântico que
 * a base não sustenta (coração × espírito × alma) não é inventado.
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
  PalavraLigada,
  ResultadoSentidos,
  SentidoDaPalavra,
} from '../core/semanticaContrato';

export const SELO_SENTIDOS =
  'Sentidos agrupados pelo original (Strong), sem revisão editorial.';

const MAX_SENTIDOS = 12;
const BUSCA_POR_IDIOMA = 20;
const AMOSTRA_POR_SENTIDO = 3;
const MAX_LIGADAS = 12;

const SELECT_LIGADAS =
  'strong_number,original_word,transliteration,language,root_code,pos_category,definition_pt,definition_pt_status,occurrences_count';

interface LinhaLigada {
  strong_number: string;
  original_word: string;
  transliteration: string | null;
  language: string;
  root_code: string | null;
  pos_category: string | null;
  definition_pt: string | null;
  definition_pt_status: 'ia' | 'revisada' | null;
  occurrences_count: number | null;
}

/** Primeiro sentido da definição, curto, sem inventar texto. */
function definicaoCurta(definition: string | null): string {
  const texto = (definition ?? '').replace(/^[{\s]+/, '').trim();
  const primeiro = texto.split(/[;]/)[0]?.trim() ?? '';
  return primeiro.length > 90 ? `${primeiro.slice(0, 87).trimEnd()}…` : primeiro;
}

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
   * Palavras ligadas (camada 2): família da raiz dos sentidos, só o
   * que `root_code`/`pos_category` da base sustentam. Consultas pelo
   * dono do Strong (`fetchRows`), nunca Supabase na mão. Falha aqui
   * não derruba os sentidos: devolve o que conseguiu e sinaliza.
   */
  async function buscarLigadas(
    codigosSentidos: string[],
    signal?: AbortSignal,
  ): Promise<{ ligadas: PalavraLigada[]; indisponiveis: boolean }> {
    const sentidosSet = new Set(codigosSentidos);
    const linhas = (params: Record<string, string>) =>
      strong.fetchRows<LinhaLigada>(
        { select: SELECT_LIGADAS, ...params },
        { signal },
      );

    const sentidosRes = await linhas({
      strong_number: `in.(${codigosSentidos.join(',')})`,
      limit: String(codigosSentidos.length),
    });
    if (sentidosRes.status !== 'ok') {
      return { ligadas: [], indisponiveis: true };
    }
    const sentidosRows = sentidosRes.data;
    const rootCodes = [
      ...new Set(
        sentidosRows
          .map((row) => row.root_code?.toUpperCase())
          .filter((code): code is string => Boolean(code)),
      ),
    ];

    const [raizesRes, irmasRes, derivadasRes] = await Promise.all([
      rootCodes.length
        ? linhas({
            strong_number: `in.(${rootCodes.join(',')})`,
            limit: String(rootCodes.length),
          })
        : Promise.resolve(null),
      rootCodes.length
        ? linhas({
            root_code: `in.(${rootCodes.join(',')})`,
            order: 'occurrences_count.desc.nullslast',
            limit: '60',
          })
        : Promise.resolve(null),
      linhas({
        root_code: `in.(${codigosSentidos.join(',')})`,
        order: 'occurrences_count.desc.nullslast',
        limit: '60',
      }),
    ]);
    const indisponiveis = [raizesRes, irmasRes, derivadasRes].some(
      (res) => res !== null && res.status !== 'ok',
    );

    const categoriaDoSentido = new Map(
      sentidosRows.map((row) => [
        row.strong_number.toUpperCase(),
        row.pos_category,
      ]),
    );
    const sentidoDaRaiz = new Map<string, string>();
    for (const row of sentidosRows) {
      if (row.root_code && !sentidoDaRaiz.has(row.root_code.toUpperCase())) {
        sentidoDaRaiz.set(
          row.root_code.toUpperCase(),
          row.strong_number.toUpperCase(),
        );
      }
    }

    const prioridade = { raiz: 0, 'mesma-raiz': 1, derivada: 2 } as const;
    const porCodigo = new Map<string, PalavraLigada>();
    const adicionar = (
      row: LinhaLigada,
      relacao: PalavraLigada['relacao'],
      deCodigo: string,
    ) => {
      const code = row.strong_number.toUpperCase();
      if (sentidosSet.has(code)) return;
      const existente = porCodigo.get(code);
      if (existente && prioridade[existente.relacao] <= prioridade[relacao]) {
        return;
      }
      const category = row.pos_category;
      const mesmaCategoria =
        category !== null && category === categoriaDoSentido.get(deCodigo);
      const base =
        relacao === 'raiz'
          ? `raiz de ${deCodigo}`
          : relacao === 'mesma-raiz'
            ? `mesma raiz de ${deCodigo}`
            : `derivada de ${deCodigo}`;
      const relacaoRotulo = mesmaCategoria
        ? `${base} · mesma categoria (${category})`
        : category
          ? `${base} · ${category}`
          : base;
      porCodigo.set(code, {
        code,
        originalWord: row.original_word,
        transliteration: row.transliteration ?? '',
        language: row.language === 'greek' ? 'grego' : 'hebraico',
        category,
        definitionPtCurta: definicaoCurta(row.definition_pt),
        definitionPtStatus: row.definition_pt_status,
        totalOcorrencias: row.occurrences_count,
        relacao,
        relacaoRotulo,
        deCodigo,
      });
    };

    if (raizesRes?.status === 'ok') {
      for (const row of raizesRes.data) {
        const de = sentidoDaRaiz.get(row.strong_number.toUpperCase());
        if (de) adicionar(row, 'raiz', de);
      }
    }
    if (irmasRes?.status === 'ok') {
      for (const row of irmasRes.data) {
        const de = row.root_code
          ? sentidoDaRaiz.get(row.root_code.toUpperCase())
          : undefined;
        if (de) adicionar(row, 'mesma-raiz', de);
      }
    }
    if (derivadasRes?.status === 'ok') {
      for (const row of derivadasRes.data) {
        if (row.root_code) {
          adicionar(row, 'derivada', row.root_code.toUpperCase());
        }
      }
    }

    const ligadas = [...porCodigo.values()]
      .sort(
        (a, b) =>
          prioridade[a.relacao] - prioridade[b.relacao] ||
          (b.totalOcorrencias ?? 0) - (a.totalOcorrencias ?? 0) ||
          a.code.localeCompare(b.code),
      )
      .slice(0, MAX_LIGADAS);
    return { ligadas, indisponiveis };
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
        const { ligadas, indisponiveis } = await buscarLigadas(
          [codigo.code],
          signal,
        );
        return {
          status: 'ok',
          pagina: {
            termo: codigo.code,
            sentidos: [await montarSentido(resultado.entry, signal)],
            palavrasLigadas: ligadas,
            ligadasIndisponiveis: indisponiveis || undefined,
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

    const [sentidos, { ligadas, indisponiveis }] = await Promise.all([
      Promise.all(candidatos.map((entry) => montarSentido(entry, signal))),
      buscarLigadas(
        candidatos.map((entry) => entry.code),
        signal,
      ),
    ]);
    return {
      status: 'ok',
      pagina: {
        termo,
        sentidos,
        palavrasLigadas: ligadas,
        ligadasIndisponiveis: indisponiveis || undefined,
        selo: SELO_SENTIDOS,
      },
    };
  }

  return { buscarSentidos };
}

export type SemanticaService = ReturnType<typeof createSemanticaService>;

/** Dono único das consultas semânticas no aplicativo. */
export const semanticaService: SemanticaService = createSemanticaService();
