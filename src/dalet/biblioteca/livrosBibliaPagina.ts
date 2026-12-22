/**
 * Lógica pura da página "Livros e capítulos" (aba Livros da Bíblia
 * da Biblioteca, elevada em 22 dez 2026 no arranjo aprovado por
 * Genildo): indicadores calculados do catálogo canônico, busca sem
 * acento e sem caixa, filtros e o saneamento do que fica salvo no
 * aparelho. Sem React e sem rede — a tela só apresenta o que sai
 * daqui, e a prova scripts/check-livros-capitulos.ts confere estes
 * números e comportamentos direto nos dados reais.
 */
import type { BiblicalTestament } from '../data/biblicalBooks';
import {
  BIBLIOTECA_BOOKS,
  BIBLIOTECA_CATEGORIES,
  type BibliotecaBookEntry,
  type BibliotecaCategoryId,
} from '../data/bibliotecaBiblicaData';

export type TestamentoFiltro = 'ALL' | BiblicalTestament;

export interface FiltrosLivros {
  busca: string;
  testamento: TestamentoFiltro;
  categoria: 'ALL' | BibliotecaCategoryId;
}

/**
 * Busca e filtros continuam como o usuário deixou ao reabrir
 * (regra de Genildo: opção mudada persiste no aparelho). Chave
 * própria e versionada; valor inválido ou categoria de outro
 * testamento volta ao padrão sem quebrar a página.
 */
export const CHAVE_FILTROS_LIVROS = 'dalet-livros-filtros-v1';

export const FILTROS_LIVROS_PADRAO: FiltrosLivros = {
  busca: '',
  testamento: 'ALL',
  categoria: 'ALL',
};

/** Minúsculas, sem acento e com espaços normalizados. */
export function normalizarBusca(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');
}

export interface IndicadoresLivros {
  livros: number;
  capitulos: number;
  antigoTestamento: number;
  novoTestamento: number;
}

/** Contagens reais, calculadas do catálogo — nunca número solto. */
export function indicadoresLivros(
  livros: readonly BibliotecaBookEntry[] = BIBLIOTECA_BOOKS,
): IndicadoresLivros {
  return {
    livros: livros.length,
    capitulos: livros.reduce((soma, livro) => soma + livro.chapters, 0),
    antigoTestamento: livros.filter((livro) => livro.testament === 'AT')
      .length,
    novoTestamento: livros.filter((livro) => livro.testament === 'NT')
      .length,
  };
}

/**
 * Busca por nome, abreviação e categoria (rótulo editorial e
 * categoria do catálogo), sem acento e sem caixa: "genesis" acha
 * Gênesis, "gn" acha pela abreviação, "poeticos" pela categoria.
 */
export function filtrarLivros(
  filtros: FiltrosLivros,
  livros: readonly BibliotecaBookEntry[] = BIBLIOTECA_BOOKS,
): BibliotecaBookEntry[] {
  const termo = normalizarBusca(filtros.busca);
  return livros.filter((livro) => {
    if (
      filtros.testamento !== 'ALL' &&
      livro.testament !== filtros.testamento
    ) {
      return false;
    }
    if (
      filtros.categoria !== 'ALL' &&
      livro.libraryCategoryId !== filtros.categoria
    ) {
      return false;
    }
    if (termo.length === 0) return true;
    const campos = [
      livro.name,
      livro.abbr,
      livro.libraryCategoryLabel,
      livro.category,
      livro.testamentLabel,
    ];
    return campos.some((campo) => normalizarBusca(campo).includes(termo));
  });
}

/** Saneia o valor salvo no aparelho antes de restaurar a página. */
export function sanearFiltrosLivros(
  bruto: unknown,
): FiltrosLivros | undefined {
  if (typeof bruto !== 'object' || bruto === null) return undefined;
  const registro = bruto as Record<string, unknown>;
  const busca = typeof registro.busca === 'string' ? registro.busca : '';
  const testamento: TestamentoFiltro =
    registro.testamento === 'AT' || registro.testamento === 'NT'
      ? registro.testamento
      : 'ALL';
  const categoriaBruta = registro.categoria;
  const categoriaValida = BIBLIOTECA_CATEGORIES.find(
    (categoria) => categoria.id === categoriaBruta,
  );
  const categoria: FiltrosLivros['categoria'] =
    categoriaValida &&
    (testamento === 'ALL' || categoriaValida.testament === testamento)
      ? categoriaValida.id
      : 'ALL';
  return { busca, testamento, categoria };
}
