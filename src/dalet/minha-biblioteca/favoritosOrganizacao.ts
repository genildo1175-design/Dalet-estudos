/**
 * Minha Biblioteca profissional — Favoritos completos (lote 2,
 * 20 dez 2026): lógica pura da tela de Favoritos.
 *
 * Busca por referência ou conteúdo, ordenação por data,
 * referência/título ou categoria, filtro por categoria, pasta,
 * etiqueta e coleção, seleção múltipla e exportação real
 * (texto/Markdown/JSON gerados dos itens visíveis ou
 * selecionados, para baixar ou copiar neste aparelho).
 *
 * Níveis progressivos, sem função fictícia — cada nível só mostra
 * o que já funciona de verdade neste lote:
 * - `basico`: lista reunida, busca, ordenação, categoria, abrir e
 *   remover com confirmação;
 * - `estudante`: + pastas, etiquetas, observação, seleção
 *   múltipla e organização em lote;
 * - `professor`: + coleções temáticas e exportação.
 * O nível é o unificado da Minha Biblioteca (lote 6,
 * `nivelMinhaBiblioteca.ts`); a ordenação continua nesta chave
 * de preferência da tela, sem dado do usuário nela.
 */

import type {
  MinhaBibliotecaItem,
  MinhaBibliotecaTipoItem,
} from './minhaBibliotecaTipos';

import type { NivelMinhaBiblioteca } from './nivelMinhaBiblioteca';

/** Nível unificado da Minha Biblioteca (lote 6). */
export type NivelFavoritos = NivelMinhaBiblioteca;

export const NIVEIS_FAVORITOS: readonly {
  id: NivelFavoritos;
  rotulo: string;
  descricao: string;
}[] = [
  {
    id: 'basico',
    rotulo: 'Básico',
    descricao: 'Lista, busca, ordenação e abrir no lugar certo.',
  },
  {
    id: 'estudante',
    rotulo: 'Estudante',
    descricao: 'Pastas, etiquetas, observação e seleção múltipla.',
  },
  {
    id: 'professor',
    rotulo: 'Professor',
    descricao: 'Coleções temáticas e exportação da lista.',
  },
];

export type OrdenacaoFavoritos = 'recentes' | 'antigos' | 'referencia' | 'categoria';

export const ORDENACOES_FAVORITOS: readonly {
  id: OrdenacaoFavoritos;
  rotulo: string;
}[] = [
  { id: 'recentes', rotulo: 'Mais recentes primeiro' },
  { id: 'antigos', rotulo: 'Mais antigos primeiro' },
  { id: 'referencia', rotulo: 'Referência / título (A–Z)' },
  { id: 'categoria', rotulo: 'Por categoria' },
];

/** Categoria visível do favorito, a partir do tipo da fonte real. */
export type CategoriaFavorito =
  | 'versiculos'
  | 'leituras'
  | 'comentarios'
  | 'ferramentas'
  | 'caderno';

export const CATEGORIAS_FAVORITOS: readonly {
  id: CategoriaFavorito;
  rotulo: string;
}[] = [
  { id: 'versiculos', rotulo: 'Versículos' },
  { id: 'leituras', rotulo: 'Leituras' },
  { id: 'comentarios', rotulo: 'Comentários' },
  { id: 'ferramentas', rotulo: 'Ferramentas' },
  { id: 'caderno', rotulo: 'Do Caderno' },
];

const CATEGORIA_POR_TIPO: Record<MinhaBibliotecaTipoItem, CategoriaFavorito> = {
  versiculo: 'versiculos',
  leitura: 'leituras',
  comentario: 'comentarios',
  ferramenta: 'ferramentas',
  'entrada-caderno': 'caderno',
  passagem: 'caderno',
  busca: 'ferramentas',
  modulo: 'ferramentas',
};

export function categoriaDoFavorito(
  item: MinhaBibliotecaItem,
): CategoriaFavorito {
  return CATEGORIA_POR_TIPO[item.tipo];
}

export function rotuloCategoria(categoria: CategoriaFavorito): string {
  return (
    CATEGORIAS_FAVORITOS.find((c) => c.id === categoria)?.rotulo ?? categoria
  );
}

/* ---------- preferências que persistem neste aparelho ---------- */

export const FAVORITOS_PREFS_STORAGE_KEY = 'dalet-favoritos-prefs-v1';

export interface FavoritosPrefs {
  nivel: NivelFavoritos;
  ordenacao: OrdenacaoFavoritos;
}

export function parseFavoritosPrefs(
  bruto: string | null,
  padrao: FavoritosPrefs,
): FavoritosPrefs {
  try {
    const parsed = bruto ? (JSON.parse(bruto) as unknown) : null;
    if (!parsed || typeof parsed !== 'object') return padrao;
    const p = parsed as Partial<FavoritosPrefs>;
    return {
      nivel: NIVEIS_FAVORITOS.some((n) => n.id === p.nivel)
        ? (p.nivel as NivelFavoritos)
        : padrao.nivel,
      ordenacao: ORDENACOES_FAVORITOS.some((o) => o.id === p.ordenacao)
        ? (p.ordenacao as OrdenacaoFavoritos)
        : padrao.ordenacao,
    };
  } catch {
    return padrao;
  }
}

/* ---------- busca, filtro e ordenação ---------- */

export function normalizarTexto(valor: string): string {
  return valor
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export interface FiltroFavoritos {
  termo?: string;
  categoria?: CategoriaFavorito | '';
  pasta?: string;
  etiqueta?: string;
  colecao?: string;
}

/**
 * Busca por referência ou conteúdo: título, referência, linha de
 * apoio, observação, pasta, etiquetas, coleções e categoria.
 * Todos os termos precisam aparecer (sem acento, sem caixa).
 */
export function filtrarFavoritos(
  itens: MinhaBibliotecaItem[],
  filtro: FiltroFavoritos,
): MinhaBibliotecaItem[] {
  const termos = normalizarTexto(filtro.termo ?? '')
    .split(/\s+/)
    .filter(Boolean);
  return itens.filter((item) => {
    if (filtro.categoria && categoriaDoFavorito(item) !== filtro.categoria) {
      return false;
    }
    if (filtro.pasta && item.pasta !== filtro.pasta) return false;
    if (filtro.etiqueta && !item.etiquetas.includes(filtro.etiqueta)) {
      return false;
    }
    if (filtro.colecao && !item.colecoes.includes(filtro.colecao)) {
      return false;
    }
    if (termos.length === 0) return true;
    const feno = normalizarTexto(
      [
        item.titulo,
        item.referencia ?? '',
        item.subtitulo,
        item.observacao,
        item.pasta,
        ...item.etiquetas,
        ...item.colecoes,
        rotuloCategoria(categoriaDoFavorito(item)),
      ].join('\n'),
    );
    return termos.every((termo) => feno.includes(termo));
  });
}

function dataDoItem(item: MinhaBibliotecaItem): string {
  return item.criadoEm ?? item.atualizadoEm ?? '';
}

export function ordenarFavoritos(
  itens: MinhaBibliotecaItem[],
  ordenacao: OrdenacaoFavoritos,
): MinhaBibliotecaItem[] {
  const ordemCategoria = new Map(
    CATEGORIAS_FAVORITOS.map((c, i) => [c.id, i]),
  );
  return [...itens].sort((a, b) => {
    if (a.fixado !== b.fixado) return a.fixado ? -1 : 1;
    if (ordenacao === 'categoria') {
      const diff =
        (ordemCategoria.get(categoriaDoFavorito(a)) ?? 99) -
        (ordemCategoria.get(categoriaDoFavorito(b)) ?? 99);
      if (diff !== 0) return diff;
      return (a.referencia ?? a.titulo).localeCompare(
        b.referencia ?? b.titulo,
        'pt-BR',
      );
    }
    if (ordenacao === 'referencia') {
      return (a.referencia ?? a.titulo).localeCompare(
        b.referencia ?? b.titulo,
        'pt-BR',
      );
    }
    const dataA = dataDoItem(a);
    const dataB = dataDoItem(b);
    // Sem data guardada vai para o fim nas duas ordens de data:
    // a base não guarda a data e ela não é inventada.
    if (!dataA && !dataB) return a.titulo.localeCompare(b.titulo, 'pt-BR');
    if (!dataA) return 1;
    if (!dataB) return -1;
    return ordenacao === 'antigos'
      ? dataA.localeCompare(dataB)
      : dataB.localeCompare(dataA);
  });
}

/* ---------- seleção múltipla ---------- */

export function alternarSelecao(
  selecionados: ReadonlySet<string>,
  id: string,
): Set<string> {
  const proximo = new Set(selecionados);
  if (proximo.has(id)) proximo.delete(id);
  else proximo.add(id);
  return proximo;
}

/** Seleciona todos os visíveis; se já estão todos, limpa os visíveis. */
export function alternarSelecaoVisiveis(
  selecionados: ReadonlySet<string>,
  visiveis: MinhaBibliotecaItem[],
): Set<string> {
  const todosSelecionados =
    visiveis.length > 0 && visiveis.every((item) => selecionados.has(item.id));
  const proximo = new Set(selecionados);
  for (const item of visiveis) {
    if (todosSelecionados) proximo.delete(item.id);
    else proximo.add(item.id);
  }
  return proximo;
}

/* ---------- exportação real (baixar/copiar neste aparelho) ---------- */

function linhaExportacao(item: MinhaBibliotecaItem): string[] {
  const linhas = [
    `- **${item.titulo}** (${rotuloCategoria(categoriaDoFavorito(item))})`,
  ];
  if (item.referencia && item.referencia !== item.titulo) {
    linhas.push(`  - Referência: ${item.referencia}`);
  }
  if (item.pasta) linhas.push(`  - Pasta: ${item.pasta}`);
  if (item.etiquetas.length > 0) {
    linhas.push(`  - Etiquetas: ${item.etiquetas.join(', ')}`);
  }
  if (item.colecoes.length > 0) {
    linhas.push(`  - Coleções: ${item.colecoes.join(', ')}`);
  }
  if (item.observacao) linhas.push(`  - Observação: ${item.observacao}`);
  const data = dataDoItem(item);
  if (data) linhas.push(`  - Favoritado em: ${data.slice(0, 10)}`);
  return linhas;
}

export function exportarFavoritosMarkdown(
  itens: MinhaBibliotecaItem[],
  titulo = 'Favoritos — Dalet Estudos',
): string {
  return [
    `# ${titulo}`,
    '',
    `${itens.length} ${itens.length === 1 ? 'favorito' : 'favoritos'} exportado(s) deste aparelho.`,
    '',
    ...itens.flatMap(linhaExportacao),
    '',
  ].join('\n');
}

export function exportarFavoritosJSON(itens: MinhaBibliotecaItem[]): string {
  return JSON.stringify(
    {
      aplicativo: 'Dalet Estudos',
      exportadoEm: new Date().toISOString(),
      armazenamento: 'neste-aparelho',
      favoritos: itens.map((item) => ({
        id: item.id,
        categoria: rotuloCategoria(categoriaDoFavorito(item)),
        titulo: item.titulo,
        referencia: item.referencia,
        pasta: item.pasta,
        etiquetas: item.etiquetas,
        colecoes: item.colecoes,
        observacao: item.observacao,
        criadoEm: item.criadoEm,
        origem: item.origem,
      })),
    },
    null,
    2,
  );
}

/** Slug estável da etiqueta de coleção a partir do nome digitado. */
export function slugColecao(nome: string): string {
  return normalizarTexto(nome)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}
