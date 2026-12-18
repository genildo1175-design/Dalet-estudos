/**
 * Barra do modo de anotações evoluída (17 dez 2026, pedido de
 * Genildo a partir do print de Gênesis 1): contrato puro das
 * ferramentas dos dois modos. O modo vem da fonte única
 * (`core/modoApp.ts`, lido pela barra); aqui ficam só as decisões
 * testáveis fora do navegador.
 *
 * Nada de base nova: a cor continua nas chaves do Leitor
 * (`dalet_reader_highlights_v1` e palavra), a nota continua a
 * anotação única do Caderno (`dalet_caderno_v1`) e estilo,
 * categoria, etiqueta, projeto, referência cruzada e Strong da
 * marca moram na entrada `destaque` dessa mesma base única
 * (`aplicarMarcaNaBase` em `core/cadernoBase.ts`).
 */
import type { VerseHighlightTone } from './biblicalBooks';
import type { ModoApp } from './modoApp';

export type FerramentaAnotacao =
  | 'marker'
  | 'eraser'
  | 'note'
  | 'favorite'
  | 'range';

export const FERRAMENTAS_ANOTACAO: readonly FerramentaAnotacao[] = [
  'marker', 'eraser', 'note', 'favorite', 'range',
];

/** Faixa de versículos é do Estudo; no Simples ela volta a Marcar. */
export function ferramentaDoModo(
  ferramenta: FerramentaAnotacao,
  modo: ModoApp,
): FerramentaAnotacao {
  return modo === 'simples' && ferramenta === 'range'
    ? 'marker'
    : ferramenta;
}

export type EstiloMarca = 'marca' | 'sublinhado' | 'caixa' | 'margem';

export const ESTILOS_MARCA: readonly {
  id: EstiloMarca;
  label: string;
  ajuda: string;
}[] = [
  { id: 'marca', label: 'Marca-texto', ajuda: 'Fundo colorido atrás do texto.' },
  { id: 'sublinhado', label: 'Sublinhado', ajuda: 'Traço colorido embaixo do texto.' },
  { id: 'caixa', label: 'Caixa', ajuda: 'Contorno colorido ao redor do texto.' },
  { id: 'margem', label: 'Símbolo na margem', ajuda: 'Losango colorido ao lado do versículo.' },
];

export interface CategoriaMarca {
  id: string;
  label: string;
  significado: string;
  /** Etiqueta gravada no Caderno, ex.: "marca/promessa". */
  etiqueta: string;
}

/** Categorias com significado (Estudo): a cor passa a dizer algo. */
export const CATEGORIAS_MARCA: readonly CategoriaMarca[] = [
  { id: 'promessa', label: 'Promessa', significado: 'O que Deus promete.', etiqueta: 'marca/promessa' },
  { id: 'ordem', label: 'Ordem', significado: 'O que Deus manda fazer.', etiqueta: 'marca/ordem' },
  { id: 'oracao', label: 'Oração', significado: 'Texto para orar com ele.', etiqueta: 'marca/oracao' },
  { id: 'ensino', label: 'Ensino', significado: 'Doutrina e explicação central.', etiqueta: 'marca/ensino' },
  { id: 'aplicacao', label: 'Aplicação', significado: 'Para viver e ensinar.', etiqueta: 'marca/aplicacao' },
  { id: 'duvida', label: 'Dúvida', significado: 'Voltar depois e pesquisar.', etiqueta: 'marca/duvida' },
];

export function categoriaMarca(id: string): CategoriaMarca | null {
  return CATEGORIAS_MARCA.find((c) => c.id === id) ?? null;
}

/** Estilo + categoria guardados de uma marca (base única). */
export interface MarcaMeta {
  estilo: EstiloMarca;
  categoria: string;
}

export const MARCA_META_PADRAO: MarcaMeta = { estilo: 'marca', categoria: '' };

export function sanearEstiloMarca(raw: unknown): EstiloMarca | undefined {
  return ESTILOS_MARCA.some((e) => e.id === raw)
    ? (raw as EstiloMarca)
    : undefined;
}

export function sanearCategoriaMarca(raw: unknown): string | undefined {
  return typeof raw === 'string' &&
    (raw === '' || CATEGORIAS_MARCA.some((c) => c.id === raw))
    ? raw
    : undefined;
}

/** Versículos de uma faixa, em qualquer ordem de toque. */
export function faixaVersiculos(inicio: number, fim: number): number[] {
  const de = Math.min(inicio, fim);
  const ate = Math.max(inicio, fim);
  return Array.from({ length: ate - de + 1 }, (_, i) => de + i);
}

/** Código Strong válido no formato da base (H7225, G26). */
export function strongValido(codigo: string): boolean {
  return /^[HG]\d{1,5}$/i.test(codigo.trim());
}

export type TipoItemAnotacao = 'versiculo' | 'palavra' | 'nota' | 'favorito';

export const TIPO_ITEM_LABELS: Record<TipoItemAnotacao, string> = {
  versiculo: 'Versículo marcado',
  palavra: 'Palavra marcada',
  nota: 'Anotação escrita',
  favorito: 'Favorito',
};

/** Item da lista "ver marcas e notas" (capítulo ou livro). */
export interface ItemAnotacao {
  id: string;
  tipo: TipoItemAnotacao;
  bookId: string;
  chapter: number;
  verse: number;
  referencia: string;
  detalhe: string;
  cor: VerseHighlightTone | '';
  corLabel: string;
  categoria: string;
  texto: string;
}

function normalizar(s: string): string {
  return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

export interface FiltroItensAnotacao {
  termo?: string;
  categoria?: string;
  cor?: string;
  tipo?: string;
}

/** Busca/filtro da lista (Estudo); no Simples a lista vem inteira. */
export function filtrarItensAnotacao(
  itens: readonly ItemAnotacao[],
  filtro: FiltroItensAnotacao = {},
): ItemAnotacao[] {
  const termos = normalizar(filtro.termo ?? '').split(/\s+/).filter(Boolean);
  return itens.filter((item) => {
    if (filtro.categoria && item.categoria !== filtro.categoria) return false;
    if (filtro.cor && item.cor !== filtro.cor) return false;
    if (filtro.tipo && item.tipo !== filtro.tipo) return false;
    if (termos.length === 0) return true;
    const feno = normalizar([
      item.referencia, item.detalhe, item.texto, item.corLabel,
      categoriaMarca(item.categoria)?.label ?? '',
      TIPO_ITEM_LABELS[item.tipo],
    ].join('\n'));
    return termos.every((t) => feno.includes(t));
  });
}

/** Contagem honesta por tipo, para a lista não prometer o que não há. */
export function contarItensAnotacao(itens: readonly ItemAnotacao[]) {
  return {
    total: itens.length,
    versiculos: itens.filter((i) => i.tipo === 'versiculo').length,
    palavras: itens.filter((i) => i.tipo === 'palavra').length,
    notas: itens.filter((i) => i.tipo === 'nota').length,
    favoritos: itens.filter((i) => i.tipo === 'favorito').length,
  };
}

/**
 * Exportação das marcas e notas do capítulo em texto (Estudo),
 * no mesmo espírito da exportação do Caderno: arquivo .md com
 * referência, cor, categoria e o texto da nota quando existe.
 */
export function gerarExportacaoCapitulo(
  titulo: string,
  itens: readonly ItemAnotacao[],
): string {
  const linhas = [
    `# Marcas e anotações — ${titulo}`,
    '',
    'Exportado do Dalet Estudos. Fica neste aparelho, sem sincronização.',
    '',
  ];
  if (itens.length === 0) {
    linhas.push('Nenhuma marca ou anotação neste capítulo ainda.', '');
    return linhas.join('\n');
  }
  for (const item of itens) {
    const categoria = categoriaMarca(item.categoria);
    linhas.push(`## ${item.referencia} — ${TIPO_ITEM_LABELS[item.tipo]}`);
    if (item.corLabel) linhas.push(`- Cor: ${item.corLabel}`);
    if (categoria) {
      linhas.push(`- Categoria: ${categoria.label} (${categoria.significado})`);
    }
    if (item.detalhe) linhas.push(`- ${item.detalhe}`);
    if (item.texto) linhas.push('', item.texto);
    linhas.push('');
  }
  return linhas.join('\n');
}

/**
 * Correção do celular (17 dez 2026, print de Genildo em Gênesis 1):
 * a barra evoluída empilhava ferramentas nomeadas, cores e o painel
 * de opções sempre aberto dentro do cabeçalho fixo e cobria quase a
 * tela inteira — marcar exige ver o texto. Em coluna estreita
 * (celular em pé, painel do Workspace) ou tela baixa (celular
 * deitado, janela baixa), a barra vira faixa compacta fixa no topo
 * — onde já morava, dentro do cabeçalho fixo medido que alimenta o
 * `scroll-margin` dos versículos; embaixo já há a navegação do
 * celular e o áudio — com só o essencial (voltar, ferramenta atual,
 * cores, desfazer, recolher) e o resto numa gaveta com teto de
 * altura e rolagem própria. No computador com altura de sobra a
 * barra rica continua como estava.
 */
export const BARRA_ANOTACOES_LARGURA_COMPACTA_PX = 640;
export const BARRA_ANOTACOES_ALTURA_COMPACTA_PX = 640;
/** Teto da gaveta de opções no compacto: nunca cobre a tela toda. */
export const GAVETA_ANOTACOES_MAX_DVH = 40;
/**
 * Orçamento de altura da faixa compacta (fileira de 44px + cores de
 * 40px + respiros), sem contar o respiro do cabeçalho fixo (8px).
 * Recolhida, fica só a fileira.
 */
export const FAIXA_ANOTACOES_ALTURA_MAX_PX = 100;
export const FAIXA_ANOTACOES_RECOLHIDA_ALTURA_MAX_PX = 56;

export function barraAnotacoesCompacta(
  larguraColunaPx: number,
  alturaTelaPx: number,
): boolean {
  return (
    larguraColunaPx < BARRA_ANOTACOES_LARGURA_COMPACTA_PX ||
    alturaTelaPx < BARRA_ANOTACOES_ALTURA_COMPACTA_PX
  );
}
