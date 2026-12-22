/**
 * Lógica pura da página "Livros e capítulos" (aba Livros da Bíblia
 * da Biblioteca, elevada em 22 dez 2026 no arranjo aprovado por
 * Genildo): indicadores calculados do catálogo canônico, busca sem
 * acento e sem caixa, filtros e o saneamento do que fica salvo no
 * aparelho. Sem React e sem rede — a tela só apresenta o que sai
 * daqui, e a prova scripts/check-livros-capitulos.ts confere estes
 * números e comportamentos direto nos dados reais.
 */
import {
  abrirFerramentaEstudo,
  abrirVersiculo,
  type DaletDestino,
} from '../core/destinos';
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

/* --- Página interna do livro (Lote 2, 22 dez 2026) --- */

/** Livro anterior e próximo na ordem canônica (null nas pontas). */
export function vizinhosDoLivro(
  livro: BibliotecaBookEntry,
  livros: readonly BibliotecaBookEntry[] = BIBLIOTECA_BOOKS,
): { anterior: BibliotecaBookEntry | null; proximo: BibliotecaBookEntry | null } {
  const indice = livros.findIndex((item) => item.id === livro.id);
  if (indice < 0) return { anterior: null, proximo: null };
  return {
    anterior: indice > 0 ? livros[indice - 1] : null,
    proximo: indice < livros.length - 1 ? livros[indice + 1] : null,
  };
}

/** Capítulos reais do livro, do catálogo — nunca quantidade fixa. */
export function capitulosDoLivro(livro: BibliotecaBookEntry): number[] {
  return Array.from({ length: livro.chapters }, (_, i) => i + 1);
}

/**
 * Contrato tipado livro → Leitor: livro, capítulo, versículo
 * (quando houver) e tradução preservada, no destino que o Leitor
 * já entende (`abrirVersiculo`). Capítulo fora do livro é
 * limitado ao intervalo real e versículo inválido some — destino
 * inventado nunca é navegação. Substitui a ponte antiga, que
 * montava um item de ferramenta sem versículo nem tradução.
 */
export function destinoLeitorDoLivro(
  livro: BibliotecaBookEntry,
  capitulo: number,
  traducao: 'ARC' | 'CVC',
  versiculo?: number,
): DaletDestino {
  const capituloReal = Math.min(
    Math.max(1, Math.trunc(capitulo) || 1),
    livro.chapters,
  );
  const versiculoReal =
    versiculo !== undefined && Number.isInteger(versiculo) && versiculo >= 1
      ? versiculo
      : undefined;
  return abrirVersiculo(
    livro.id,
    capituloReal,
    versiculoReal,
    traducao === 'CVC' ? 'CVC' : 'ARC',
  );
}

/* --- Continuar lendo e tradução (Lote 3, 22 dez 2026) --- */

export type TraducaoLivros = 'ARC' | 'CVC';

export interface ReferenciaLeitura {
  livro: BibliotecaBookEntry;
  capitulo: number;
  versiculo?: number;
  traducao: TraducaoLivros;
  rotulo: string;
}

/**
 * Última referência REAL do aparelho: vem do histórico do Leitor
 * (primeiro item, o mais recente). Sem histórico, devolve null e a
 * tela declara o estado vazio — a posição padrão de primeira
 * abertura (Gênesis 1) nunca é apresentada como leitura feita.
 */
export function continuarLendo(
  historico: readonly {
    bookId: string;
    chapter: number;
    verse: number | null;
    translationId: TraducaoLivros;
  }[],
  livros: readonly BibliotecaBookEntry[] = BIBLIOTECA_BOOKS,
): ReferenciaLeitura | null {
  const ultimo = historico[0];
  if (!ultimo) return null;
  const livro = livros.find((item) => item.id === ultimo.bookId);
  if (!livro) return null;
  const capitulo = Math.min(
    Math.max(1, Math.trunc(ultimo.chapter) || 1),
    livro.chapters,
  );
  const versiculo =
    ultimo.verse !== null && Number.isInteger(ultimo.verse) && ultimo.verse >= 1
      ? ultimo.verse
      : undefined;
  return {
    livro,
    capitulo,
    versiculo,
    traducao: ultimo.translationId === 'CVC' ? 'CVC' : 'ARC',
    rotulo: versiculo
      ? `${livro.name} ${capitulo}:${versiculo}`
      : `${livro.name} ${capitulo}`,
  };
}

/** Favoritos recentes reais do Leitor, mais novos primeiro (máx. 3). */
export function favoritosRecentes(
  favoritos: readonly {
    bookId: string;
    chapter: number;
    verse: number;
    translationId?: TraducaoLivros;
    reference: string;
    createdAt?: string;
  }[],
  limite = 3,
  livros: readonly BibliotecaBookEntry[] = BIBLIOTECA_BOOKS,
): ReferenciaLeitura[] {
  return [...favoritos]
    .sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''))
    .flatMap((fav) => {
      const ref = continuarLendo(
        [{ ...fav, verse: fav.verse, translationId: fav.translationId ?? 'ARC' }],
        livros,
      );
      return ref ? [{ ...ref, rotulo: fav.reference || ref.rotulo }] : [];
    })
    .slice(0, Math.max(0, limite));
}

/* --- Ferramentas do capítulo no Modo Estudo (Lote 4) --- */

export interface FerramentaCapitulo {
  /** Id no registro de painéis do ambiente de estudo. */
  id: string;
  rotulo: string;
  /** Cobertura parcial declarada, quando a base não cobre tudo. */
  nota?: string;
}

/**
 * Só ferramentas reais já registradas no ambiente de estudo —
 * nenhum atalho para função inexistente ou demonstração. A prova
 * confere cada id contra o registro; esta lista não importa o
 * ambiente, para o Modo Simples continuar sem baixá-lo. Léxico
 * acompanha o testamento do livro (hebraico no AT, grego no NT).
 */
export function ferramentasDoCapitulo(
  livro: BibliotecaBookEntry,
): FerramentaCapitulo[] {
  return [
    { id: 'leitor', rotulo: 'Bíblia principal' },
    { id: 'ferramenta:comparar', rotulo: 'Comparar versões' },
    { id: 'catalogo:interlinear', rotulo: 'Bíblia Interlinear' },
    { id: 'ferramenta:original', rotulo: 'Original' },
    { id: 'catalogo:strong', rotulo: 'Dicionário Strong' },
    livro.testament === 'AT'
      ? { id: 'catalogo:lexico-hebraico', rotulo: 'Léxico Hebraico' }
      : { id: 'catalogo:lexico-grego', rotulo: 'Léxico Grego' },
    { id: 'catalogo:morfologia', rotulo: 'Análise Morfológica' },
    { id: 'catalogo:ficha-palavra', rotulo: 'Ficha da palavra', nota: 'abre ao clicar numa palavra do texto' },
    { id: 'catalogo:nomes-biblicos', rotulo: 'Nomes bíblicos' },
    { id: 'catalogo:referencias-cruzadas', rotulo: 'Referências Cruzadas' },
    { id: 'catalogo:concordancia', rotulo: 'Concordância Bíblica' },
    { id: 'ferramenta:comentarios', rotulo: 'Comentários' },
    { id: 'ferramenta:chave-exegetica', rotulo: 'Chave exegética', nota: 'cobertura parcial declarada na ferramenta' },
    { id: 'ferramenta:resumo-livro', rotulo: 'Resumo do livro', nota: 'cobertura parcial declarada na ferramenta' },
    { id: 'catalogo:pesquisa-avancada', rotulo: 'Pesquisa Avançada' },
    { id: 'catalogo:laboratorio-exegese', rotulo: 'Laboratório de Exegese' },
    { id: 'catalogo:assistente', rotulo: 'Assistente de Estudo Bíblico' },
    { id: 'catalogo:caderno', rotulo: 'Caderno de Anotações' },
  ];
}

/** Contrato tipado capítulo → ferramenta do ambiente de estudo. */
export function destinoFerramentaDoLivro(
  livro: BibliotecaBookEntry,
  capitulo: number,
  ferramentaId: string,
  traducao: TraducaoLivros,
): DaletDestino {
  const capituloReal = Math.min(
    Math.max(1, Math.trunc(capitulo) || 1),
    livro.chapters,
  );
  return abrirFerramentaEstudo(
    ferramentaId,
    livro.id,
    capituloReal,
    undefined,
    traducao === 'CVC' ? 'CVC' : 'ARC',
  );
}

/* --- Capítulos lidos e favoritos (fechamento, 22 dez 2026) --- */

/**
 * Registro local dos capítulos que o usuário marcou como lidos,
 * salvo só neste aparelho. Progresso sai apenas deste registro —
 * abrir um capítulo não marca nada sozinho e nenhum número é
 * estimado.
 */
export const CHAVE_CAPITULOS_LIDOS = 'dalet-livros-capitulos-lidos-v1';

export type CapitulosLidos = Record<string, number[]>;

export const CAPITULOS_LIDOS_PADRAO: CapitulosLidos = {};

/**
 * Saneia o registro salvo: só livros reais do catálogo, capítulos
 * inteiros dentro do intervalo do livro, sem duplicar e em ordem.
 * Livro sem capítulo válido some do registro.
 */
export function sanearCapitulosLidos(
  bruto: unknown,
  livros: readonly BibliotecaBookEntry[] = BIBLIOTECA_BOOKS,
): CapitulosLidos | undefined {
  if (typeof bruto !== 'object' || bruto === null || Array.isArray(bruto)) {
    return undefined;
  }
  const registro = bruto as Record<string, unknown>;
  const saneado: CapitulosLidos = {};
  for (const livro of livros) {
    const lista = registro[livro.id];
    if (!Array.isArray(lista)) continue;
    const validos = [
      ...new Set(
        lista.filter(
          (capitulo): capitulo is number =>
            typeof capitulo === 'number' &&
            Number.isInteger(capitulo) &&
            capitulo >= 1 &&
            capitulo <= livro.chapters,
        ),
      ),
    ].sort((a, b) => a - b);
    if (validos.length > 0) saneado[livro.id] = validos;
  }
  return saneado;
}

export function capituloEstaLido(
  registro: CapitulosLidos,
  livro: BibliotecaBookEntry,
  capitulo: number,
): boolean {
  return (registro[livro.id] ?? []).includes(capitulo);
}

/**
 * Liga ou desliga a marca de lido de um capítulo, devolvendo um
 * registro novo e saneado. Capítulo fora do livro não muda nada.
 */
export function alternarCapituloLido(
  registro: CapitulosLidos,
  livro: BibliotecaBookEntry,
  capitulo: number,
): CapitulosLidos {
  const atual = sanearCapitulosLidos(registro) ?? {};
  if (
    !Number.isInteger(capitulo) ||
    capitulo < 1 ||
    capitulo > livro.chapters
  ) {
    return atual;
  }
  const lista = atual[livro.id] ?? [];
  const nova = lista.includes(capitulo)
    ? lista.filter((item) => item !== capitulo)
    : [...lista, capitulo].sort((a, b) => a - b);
  const proximo = { ...atual };
  if (nova.length > 0) proximo[livro.id] = nova;
  else delete proximo[livro.id];
  return proximo;
}

export interface ProgressoLeitura {
  lidos: number;
  total: number;
  /** Percentual inteiro, calculado do registro real. */
  percentual: number;
}

export function progressoDoLivro(
  registro: CapitulosLidos,
  livro: BibliotecaBookEntry,
): ProgressoLeitura {
  const lidos = (sanearCapitulosLidos(registro)?.[livro.id] ?? []).length;
  return {
    lidos,
    total: livro.chapters,
    percentual:
      livro.chapters > 0 ? Math.round((lidos / livro.chapters) * 100) : 0,
  };
}

/** Progresso de todos os livros: lidos do registro, total do catálogo. */
export function progressoGeral(
  registro: CapitulosLidos,
  livros: readonly BibliotecaBookEntry[] = BIBLIOTECA_BOOKS,
): ProgressoLeitura {
  const saneado = sanearCapitulosLidos(registro, livros) ?? {};
  const lidos = Object.values(saneado).reduce(
    (soma, lista) => soma + lista.length,
    0,
  );
  const total = livros.reduce((soma, livro) => soma + livro.chapters, 0);
  return {
    lidos,
    total,
    percentual: total > 0 ? Math.round((lidos / total) * 100) : 0,
  };
}

/**
 * Favoritar livro ou capítulo usa a base única que já guarda os
 * Favoritos — nenhum sistema novo. Aqui ficam só o id
 * determinístico e os campos da entrada (lógica pura); quem grava
 * na base é livrosFavoritos.ts.
 */
export function idFavoritoLivro(bookId: string): string {
  return `livros:favorito:livro:${bookId}`;
}

export function idFavoritoCapitulo(bookId: string, capitulo: number): string {
  return `livros:favorito:capitulo:${bookId}:${capitulo}`;
}

export interface EntradaFavoritoLivro {
  id: string;
  tipo: 'favorito';
  origem: 'livros-capitulos';
  titulo: string;
  referencia: string;
  bookId: string;
  chapter: number | null;
  verse: null;
  extra: { tipoFavorito: 'livro' | 'capitulo' };
}

export function entradaFavoritoLivro(
  livro: BibliotecaBookEntry,
): EntradaFavoritoLivro {
  return {
    id: idFavoritoLivro(livro.id),
    tipo: 'favorito',
    origem: 'livros-capitulos',
    titulo: livro.name,
    referencia: livro.name,
    bookId: livro.id,
    chapter: null,
    verse: null,
    extra: { tipoFavorito: 'livro' },
  };
}

export function entradaFavoritoCapitulo(
  livro: BibliotecaBookEntry,
  capitulo: number,
): EntradaFavoritoLivro {
  const capituloReal = Math.min(
    Math.max(1, Math.trunc(capitulo) || 1),
    livro.chapters,
  );
  const rotulo = `${livro.name} ${capituloReal}`;
  return {
    id: idFavoritoCapitulo(livro.id, capituloReal),
    tipo: 'favorito',
    origem: 'livros-capitulos',
    titulo: rotulo,
    referencia: rotulo,
    bookId: livro.id,
    chapter: capituloReal,
    verse: null,
    extra: { tipoFavorito: 'capitulo' },
  };
}
