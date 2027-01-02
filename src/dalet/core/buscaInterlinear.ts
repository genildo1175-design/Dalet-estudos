import { BIBLICAL_BOOKS } from './biblicalBooks';
import { dataPortal } from './dataPortal';
import {
  ocorrenciasInterlinear,
  type OcorrenciaInterlinear,
} from './interlinearArquivos';
import {
  buscarNosIndicesLocal,
  carregarIndicesBuscaLocal,
  lerCapituloBaseBaixado,
} from './downloadsOfflineLeitura';

/**
 * Buscas do interlinear sem a tabela do Supabase (1 jan 2027).
 *
 * A Pesquisa Avançada (número Strong e raiz), a Concordância com
 * filtro Strong, a Análise Morfológica e a amostra de sentidos
 * liam interlinear_words (291 MB) por RPCs do Supabase. Agora:
 * - número Strong: ocorrências dos arquivos por faixa
 *   (core/interlinearArquivos.ts), filtradas e paginadas aqui, com
 *   o texto ARC do versículo (e vizinhos, quando pedidos) vindo da
 *   tabela verses numa só consulta em lote — verses continua no
 *   Supabase, é pequena;
 * - raiz/morfologia (trecho em qualquer token): função do servidor
 *   /api/busca-interlinear sobre o índice compacto por testamento;
 *   o celular só recebe a página.
 *
 * Com isso nenhum chamador passa filtro Strong à RPC de
 * concordância nem chama a RPC de morfologia: a tabela pode ser
 * apagada na etapa seguinte, com aprovação própria.
 */

export interface OcorrenciaStrongComTexto {
  bookId: string;
  bookOrder: number;
  bookName: string;
  bookAbbr: string;
  testament: 'AT' | 'NT';
  chapter: number;
  verse: number;
  tokenOrder: number;
  originalWord: string;
  verseText: string;
  prevVerse: { verse: number; text: string } | null;
  nextVerse: { verse: number; text: string } | null;
  /** Ocorrências do código neste livro (dentro dos filtros). */
  bookOccurrenceCount: number;
}

export interface PaginaOcorrenciasStrong {
  items: OcorrenciaStrongComTexto[];
  totalCount: number;
}

export interface FiltrosOcorrenciasStrong {
  testament?: 'AT' | 'NT' | null;
  bookId?: string | null;
  chapter?: number | null;
  verse?: number | null;
  /** 'hebraico' = AT, 'grego' = NT (mesmo filtro da RPC antiga). */
  originalScript?: string | null;
  sortBy?: 'book_order' | 'occurrence_frequency';
  /** Busca também versículo anterior/posterior (concordância). */
  comVizinhos?: boolean;
}

const LIVRO_POR_ID = new Map(BIBLICAL_BOOKS.map((livro) => [livro.id, livro]));

async function textosArc(
  ocorrencias: OcorrenciaInterlinear[],
  comVizinhos: boolean,
  signal?: AbortSignal,
): Promise<Map<string, string>> {
  const textos = new Map<string, string>();
  const chaves = new Map<
    string,
    { book: string; bookId: string; chapter: number; verse: number }
  >();
  for (const ocorrencia of ocorrencias) {
    const livro = LIVRO_POR_ID.get(ocorrencia.book_id);
    if (!livro) continue;
    const versiculos = comVizinhos
      ? [ocorrencia.verse - 1, ocorrencia.verse, ocorrencia.verse + 1]
      : [ocorrencia.verse];
    for (const verse of versiculos) {
      if (verse < 1) continue;
      const chave = `${livro.name}|${ocorrencia.chapter}|${verse}`;
      if (!chaves.has(chave)) {
        chaves.set(chave, {
          book: livro.name, bookId: livro.id,
          chapter: ocorrencia.chapter, verse,
        });
      }
    }
  }
  if (chaves.size === 0) return textos;
  // Base baixada primeiro (Fase 2 offline): o texto ARC já está no
  // aparelho e a ocorrência abre sem internet. Só o que faltar na
  // Base vai ao Supabase, na mesma consulta em lote de sempre.
  const capitulosBase = new Map<string, Promise<Array<{ verse: number; text: string }> | null>>();
  for (const [chave, v] of [...chaves]) {
    const chaveCapitulo = `${v.bookId}|${v.chapter}`;
    let promessa = capitulosBase.get(chaveCapitulo);
    if (!promessa) {
      promessa = lerCapituloBaseBaixado('ARC', v.bookId, v.chapter);
      capitulosBase.set(chaveCapitulo, promessa);
    }
    const linhas = await promessa;
    const linha = linhas?.find((l) => Number(l.verse) === v.verse);
    if (linha) {
      textos.set(chave, linha.text);
      chaves.delete(chave);
    }
  }
  if (chaves.size === 0) return textos;
  const orValue = [...chaves.values()]
    .map((v) => `and(book.eq.${v.book},chapter.eq.${v.chapter},verse.eq.${v.verse})`)
    .join(',');
  const params = new URLSearchParams({
    select: 'book,chapter,verse,text',
    version: 'eq.ARC',
    or: `(${orValue})`,
  });
  const resultado = await dataPortal.table<
    { book: string; chapter: number; verse: number; text: string }[]
  >('verses', params, { signal });
  if (resultado.status === 'ok') {
    for (const v of resultado.data) {
      textos.set(`${v.book}|${v.chapter}|${v.verse}`, v.text);
    }
  }
  return textos;
}

/**
 * Ocorrências de um código Strong com texto ARC, nos mesmos
 * filtros/ordem/total da RPC antiga. Código fora do formato volta
 * página vazia honesta.
 */
export async function ocorrenciasStrongComTexto(
  code: string,
  filtros: FiltrosOcorrenciasStrong,
  limit: number,
  offset: number,
  signal?: AbortSignal,
): Promise<PaginaOcorrenciasStrong> {
  // Só dígitos ganham H (ou G no filtro grego), como na RPC antiga.
  const codigo = /^\d{1,4}$/.test(code.trim())
    ? `${filtros.originalScript === 'grego' ? 'G' : 'H'}${code.trim()}`
    : code;
  const todas = await ocorrenciasInterlinear(codigo);
  const filtradas = todas.filter((ocorrencia) => {
    const livro = LIVRO_POR_ID.get(ocorrencia.book_id);
    if (!livro) return false;
    if (filtros.testament && livro.testament !== filtros.testament) return false;
    if (filtros.bookId && livro.id !== filtros.bookId) return false;
    if (filtros.chapter != null && ocorrencia.chapter !== filtros.chapter) return false;
    if (filtros.verse != null && ocorrencia.verse !== filtros.verse) return false;
    if (filtros.originalScript === 'hebraico' && livro.testament !== 'AT') return false;
    if (filtros.originalScript === 'grego' && livro.testament !== 'NT') return false;
    return true;
  });

  const porLivro = new Map<string, number>();
  for (const ocorrencia of filtradas) {
    porLivro.set(
      ocorrencia.book_id,
      (porLivro.get(ocorrencia.book_id) ?? 0) + 1,
    );
  }
  const ordenadas =
    filtros.sortBy === 'occurrence_frequency'
      ? [...filtradas].sort(
          (a, b) =>
            (porLivro.get(b.book_id) ?? 0) - (porLivro.get(a.book_id) ?? 0),
        )
      : filtradas;

  const limite = Math.min(Math.max(1, limit), 100);
  const pagina = ordenadas.slice(
    Math.max(0, offset),
    Math.max(0, offset) + limite,
  );
  const textos = await textosArc(pagina, filtros.comVizinhos ?? false, signal);

  return {
    totalCount: filtradas.length,
    items: pagina.map((ocorrencia) => {
      const livro = LIVRO_POR_ID.get(ocorrencia.book_id)!;
      const texto = (verse: number) =>
        textos.get(`${livro.name}|${ocorrencia.chapter}|${verse}`);
      const anterior = texto(ocorrencia.verse - 1);
      const seguinte = texto(ocorrencia.verse + 1);
      return {
        bookId: livro.id,
        bookOrder: livro.order,
        bookName: livro.name,
        bookAbbr: livro.abbr,
        testament: livro.testament,
        chapter: ocorrencia.chapter,
        verse: ocorrencia.verse,
        tokenOrder: ocorrencia.token_order,
        originalWord: ocorrencia.original_word,
        verseText: texto(ocorrencia.verse) ?? '',
        prevVerse:
          anterior != null
            ? { verse: ocorrencia.verse - 1, text: anterior }
            : null,
        nextVerse:
          seguinte != null
            ? { verse: ocorrencia.verse + 1, text: seguinte }
            : null,
        bookOccurrenceCount: porLivro.get(ocorrencia.book_id) ?? 0,
      };
    }),
  };
}

/* ------------------------------------------------------------------ */
/* Raiz/morfologia: função do servidor sobre o índice                  */
/* ------------------------------------------------------------------ */

export interface ItemMorfologiaServidor {
  id: string;
  language: 'hebraico' | 'grego';
  reference: string;
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  surfaceForm: string;
  transliteration: string;
  lemma: string;
  lemmaTransliteration: string;
  strongCode: string;
  portugueseGloss: string;
  grammaticalCode: string;
  classificationSystem: string;
  sourceName: string;
  isDemonstrativeSpecimen: boolean;
  grammaticalIdentification: string;
  explanation: string;
}

export async function buscarMorfologiaNoServidor(opcoes: {
  term: string;
  language: 'hebraico' | 'grego' | 'ALL';
  posFilter: string;
  limit: number;
  offset: number;
  signal?: AbortSignal;
}): Promise<{ items: ItemMorfologiaServidor[]; totalCount: number }> {
  // Pacote Busca baixado: raiz/morfologia busca no aparelho, nos
  // índices busca-at/nt, com a mesma semântica da função do
  // servidor (Fase 2 offline). Sem pacote, servidor como hoje.
  const indices = await carregarIndicesBuscaLocal();
  if (indices) {
    const resultado = buscarNosIndicesLocal(
      indices,
      {
        termo: opcoes.term,
        idioma: opcoes.language === 'ALL' ? null : opcoes.language,
        classe:
          opcoes.posFilter && opcoes.posFilter !== 'ALL'
            ? opcoes.posFilter
            : null,
        limite: opcoes.limit,
        deslocamento: opcoes.offset,
      },
      BIBLICAL_BOOKS,
    );
    return {
      items: resultado.items as unknown as ItemMorfologiaServidor[],
      totalCount: resultado.totalCount,
    };
  }
  const params = new URLSearchParams({
    termo: opcoes.term,
    limite: String(Math.min(Math.max(1, opcoes.limit), 100)),
    deslocamento: String(Math.max(0, opcoes.offset)),
  });
  if (opcoes.language !== 'ALL') params.set('idioma', opcoes.language);
  if (opcoes.posFilter && opcoes.posFilter !== 'ALL') {
    params.set('classe', opcoes.posFilter);
  }
  const resposta = await fetch(`/api/busca-interlinear?${params.toString()}`, {
    signal: opcoes.signal,
  });
  if (!resposta.ok) {
    throw new Error(`busca do interlinear HTTP ${resposta.status}`);
  }
  const dados = (await resposta.json()) as {
    items?: ItemMorfologiaServidor[];
    total_count?: number;
  };
  const items = Array.isArray(dados.items) ? dados.items : [];
  return {
    items,
    totalCount:
      typeof dados.total_count === 'number' ? dados.total_count : items.length,
  };
}
