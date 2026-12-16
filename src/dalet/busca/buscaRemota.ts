/**
 * Fontes remotas da busca universal: texto bíblico ARC e CVC e
 * verbetes Strong dos dois idiomas, sempre com cancelamento real
 * (AbortSignal) e poucas requisições pequenas por consulta.
 *
 * Limite honesto sem SQL novo: a busca no texto é por trecho exato e
 * sensível a acento na base; mitigamos com variantes acentuadas
 * seguras (coracao → coração) e dizemos isso na tela. A migration
 * 009 (busca sem acento) é decisão separada de Genildo.
 */

import { abrirStrong, abrirVersiculo } from '../core/destinos';
import { BIBLICAL_BOOKS } from '../data/biblicalBooks';
import { searchDiscoverWords } from '../services/discoverService';
import { dataPortal } from '../core/dataPortal';
import {
  normalizarBusca,
  palavrasConsulta,
  termosBibliaRemota,
  trechoAoRedor,
} from './buscaTexto';
import type { BuscaResultado } from './buscaTipos';

export interface BuscaRemotaPagina {
  resultados: BuscaResultado[];
  /** Há mais além desta página (sem contagem exata pesada). */
  temMais: boolean;
}

function escaparIlike(valor: string): string {
  return valor.replace(/[\\%_]/g, '\\$&');
}

interface LinhaVersiculo {
  book: string;
  chapter: number;
  verse: number;
  text: string;
}

function resolverLivro(nomeBruto: string) {
  const alvo = normalizarBusca(nomeBruto);
  return (
    BIBLICAL_BOOKS.find((book) => normalizarBusca(book.name) === alvo) ??
    BIBLICAL_BOOKS.find(
      (book) =>
        normalizarBusca(book.name).replace(/\s/g, '') ===
        alvo.replace(/\s/g, ''),
    ) ??
    null
  );
}

async function buscarTraducao(
  traducao: 'ARC' | 'CVC',
  termo: string,
  signal: AbortSignal,
  deslocamento: number,
  limite: number,
): Promise<LinhaVersiculo[]> {
  if (!dataPortal.isConfigured()) {
    const pagina = Math.floor(deslocamento / limite) + 1;
    const resposta = await fetch(
      `/api/bible/search?q=${encodeURIComponent(termo)}&version=${traducao}&page=${pagina}&pageSize=${limite}`,
      { signal },
    );
    if (!resposta.ok) {
      throw new Error('Falha ao pesquisar versículos no servidor.');
    }
    const payload = (await resposta.json()) as {
      items?: Array<{
        bookName: string;
        chapter: number;
        verseNumber: number;
        text: string;
      }>;
    };
    return (payload.items ?? []).map((item) => ({
      book: item.bookName,
      chapter: item.chapter,
      verse: item.verseNumber,
      text: item.text,
    }));
  }

  // REST direto pelo portal de dados, sem a biblioteca cliente do
  // Supabase no pacote; cancelamento real pelo AbortSignal.
  const params = new URLSearchParams({
    select: 'book,chapter,verse,text',
    text: `ilike.*${escaparIlike(termo)}*`,
    order: 'id.asc',
    limit: String(limite),
    offset: String(deslocamento),
  });
  if (traducao === 'ARC') params.set('version', 'eq.ARC');
  const resultado = await dataPortal.table<LinhaVersiculo[]>(
    traducao === 'ARC' ? 'verses' : 'verses_cvc',
    params,
    { signal },
  );
  if (resultado.status === 'ok') return resultado.data ?? [];
  if (resultado.status === 'error' && resultado.error.kind === 'aborted') {
    throw resultado.error;
  }
  const detalhe =
    resultado.status === 'absent'
      ? `HTTP ${resultado.httpStatus}`
      : resultado.error.message;
  throw new Error(`Erro na busca bíblica ${traducao}: ${detalhe}`);
}

function resultadoVersiculo(
  traducao: 'ARC' | 'CVC',
  linha: LinhaVersiculo,
  palavras: string[],
): BuscaResultado | null {
  const book = resolverLivro(String(linha.book ?? ''));
  if (!book) return null;
  const referencia = `${book.name} ${linha.chapter}:${linha.verse}`;
  const texto = String(linha.text ?? '').trim();
  return {
    id: `biblia:${traducao}:${book.id}:${linha.chapter}:${linha.verse}`,
    grupo: 'biblia',
    titulo: referencia,
    subtitulo: trechoAoRedor(texto, palavras, 170),
    caminho: ['Leitor', traducao, referencia],
    destino: {
      moduleId: 'leitura-biblica',
      destino: abrirVersiculo(book.id, linha.chapter, linha.verse, traducao),
    },
    pontuacao: traducao === 'ARC' ? 500 : 490,
  };
}

/**
 * Versículos ARC + CVC com o trecho procurado. Uma página por vez;
 * "ver todos" pede a próxima página ou abre a Pesquisa Avançada já
 * preenchida. No máximo 2 requisições por página (uma por tradução),
 * mais 2 só se a variante acentuada não achar nada.
 */
export async function buscarVersiculos(
  consulta: string,
  signal: AbortSignal,
  deslocamento = 0,
  limitePorTraducao = 8,
): Promise<BuscaRemotaPagina> {
  const termos = termosBibliaRemota(consulta);
  if (termos.length === 0) return { resultados: [], temMais: false };
  const palavras = palavrasConsulta(consulta);

  for (const termo of termos) {
    const [arc, cvc] = await Promise.all([
      buscarTraducao('ARC', termo, signal, deslocamento, limitePorTraducao + 1),
      buscarTraducao('CVC', termo, signal, deslocamento, limitePorTraducao + 1),
    ]);
    const temMais =
      arc.length > limitePorTraducao || cvc.length > limitePorTraducao;
    const resultados = [
      ...arc
        .slice(0, limitePorTraducao)
        .map((linha) => resultadoVersiculo('ARC', linha, palavras)),
      ...cvc
        .slice(0, limitePorTraducao)
        .map((linha) => resultadoVersiculo('CVC', linha, palavras)),
    ].filter((r): r is BuscaResultado => r !== null);
    if (resultados.length > 0 || deslocamento > 0) {
      return { resultados, temMais };
    }
  }
  return { resultados: [], temMais: false };
}

/**
 * Verbetes Strong hebraico + grego (código, escrita original,
 * transliteração ou significado em português) pela RPC que já existe.
 */
export async function buscarStrong(
  consulta: string,
  signal: AbortSignal,
  limite = 10,
): Promise<BuscaRemotaPagina> {
  const palavras = palavrasConsulta(consulta);
  const termo = palavras.length === 1 ? palavras[0] : consulta.trim();
  const verbetes = await searchDiscoverWords(termo, limite + 1, signal);
  const temMais = verbetes.length > limite;
  const resultados: BuscaResultado[] = verbetes.slice(0, limite).map((word) => {
    const idioma = word.language === 'hebrew' ? 'Hebraico' : 'Grego';
    return {
      id: `original:${word.code}`,
      grupo: 'original' as const,
      titulo: `${word.code} · ${word.originalWord}`,
      subtitulo: [word.transliteration, word.shortDefinitionPt]
        .filter(Boolean)
        .join(' — '),
      caminho: ['Dicionário Strong', idioma, word.code],
      destino: {
        moduleId: 'dicionario-strong' as const,
        destino: abrirStrong(word.code),
      },
      selo:
        word.definitionPtStatus === 'ia'
          ? 'Português por IA · não revisado'
          : word.definitionPtStatus === 'revisada'
            ? 'Português revisado'
            : undefined,
      pontuacao: 500,
    };
  });
  return { resultados, temMais };
}
