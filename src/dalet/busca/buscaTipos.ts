/**
 * Contrato da busca universal do Dalet (fase 1, 14 dez 2026).
 *
 * A lupa é a porta de entrada de tudo que já existe no aplicativo:
 * cada resultado carrega o grupo, o caminho visível de onde mora
 * ("Biblioteca › Personagens › Abraão") e um destino tipado que abre
 * o item exato — nunca só a tela geral quando o item é conhecido.
 *
 * Destinos usam a navegação que já existe: módulo + `sectionId`
 * (a mesma via da Biblioteca), com estas convenções:
 * - leitura-biblica:      `ref:<bookId>:<cap>:<vers|0>:<ARC|CVC>`
 *                         `comentario:<authorId>:<bookId>:<cap>:<vers>`
 * - dicionario-strong:    `strong:<CODE>` · `q:<termo>`
 * - pesquisa-avancada:    `q:<termo>`
 * - biblioteca-biblica:   `item:<itemId>` (além de ler:/livros/…)
 * - enciclopedia-personagens: `personagem:<id>`
 * - povos-civilizacoes:   `povo:<id>`
 * - atlas-biblico:        `lugar:<placeId>` · `cidade:<nome codificado>`
 * - biblioteca-comentarios: `autor:<nome codificado>`
 * - cronologia-biblica:   `evento:<id>`
 * - arqueologia-biblica:  `artefato:<id>`
 * - calendario-festas:    `festa:<id>` · `mes:<id>`
 * - genealogias-biblicas: `pessoa:<id>`
 * - simbolismo-tipologia: `simbolo:<id>`
 * - tabernaculo-templo:   `elemento:<id>`
 * - notas-estudo:         `nota:<id>`
 * - assistente-investigacao: `estudo:<id>` (estudo salvo no aparelho)
 * - inicio:               `quiz`
 */

import type { DaletModuleId } from '../types/navigation';

export type BuscaGrupoId =
  | 'biblia'
  | 'original'
  | 'assuntos'
  | 'pessoas'
  | 'lugares'
  | 'biblioteca'
  | 'comentarios'
  | 'notas'
  | 'ferramentas';

export interface BuscaGrupo {
  id: BuscaGrupoId;
  /** Rótulo do grupo nos resultados e no chip. */
  rotulo: string;
  /** Ordem de exibição dos grupos (menor primeiro). */
  ordem: number;
}

export const BUSCA_GRUPOS: BuscaGrupo[] = [
  { id: 'biblia', rotulo: 'Na Bíblia', ordem: 1 },
  { id: 'original', rotulo: 'No original', ordem: 2 },
  { id: 'pessoas', rotulo: 'Pessoas e povos', ordem: 3 },
  { id: 'lugares', rotulo: 'Lugares', ordem: 4 },
  { id: 'biblioteca', rotulo: 'Biblioteca', ordem: 5 },
  { id: 'comentarios', rotulo: 'Comentários', ordem: 6 },
  { id: 'assuntos', rotulo: 'Assuntos', ordem: 7 },
  { id: 'notas', rotulo: 'Suas notas', ordem: 8 },
  { id: 'ferramentas', rotulo: 'Ferramentas', ordem: 9 },
];

export const BUSCA_GRUPO_POR_ID: Record<BuscaGrupoId, BuscaGrupo> =
  Object.fromEntries(BUSCA_GRUPOS.map((grupo) => [grupo.id, grupo])) as Record<
    BuscaGrupoId,
    BuscaGrupo
  >;

/** Para onde o toque num resultado leva: módulo + seção/item exato. */
export interface BuscaDestino {
  moduleId: DaletModuleId;
  sectionId?: string;
}

/** Um resultado pronto para a tela, já com caminho visível. */
export interface BuscaResultado {
  /** Id estável do resultado (grupo + item), para chave e dedupe. */
  id: string;
  grupo: BuscaGrupoId;
  titulo: string;
  /** Linha de apoio curta (trecho, resumo, etiqueta). */
  subtitulo?: string;
  /** Caminho visível, ex.: ["Biblioteca", "Personagens", "Abraão"]. */
  caminho: string[];
  destino: BuscaDestino;
  /** Selo de origem quando o dado pede (IA, domínio público…). */
  selo?: string;
  /** Maior = mais relevante dentro do grupo. */
  pontuacao: number;
}

/**
 * Item do índice estático/local: texto pesquisável separado por peso
 * (título casa mais forte que corpo) + o resultado sem pontuação.
 */
export interface BuscaItemIndice {
  resultado: Omit<BuscaResultado, 'pontuacao'>;
  /** Título normalizado (sem acento/caixa) para casar e pontuar. */
  tituloNorm: string;
  /** Apelidos/sinônimos normalizados (nome moderno, abreviação…). */
  apelidosNorm: string;
  /** Corpo pesquisável normalizado (ficha, leitura, descrição…). */
  corpoNorm: string;
  /**
   * Conjuntos de palavras pré-calculados pelo serviço na primeira
   * busca, para não repartir o corpo inteiro a cada tecla no celular.
   */
  palavrasPreCalculadas?: {
    titulo: Set<string>;
    apelidos: Set<string>;
    corpo: Set<string>;
  };
}

export interface BuscaGrupoResultados {
  grupo: BuscaGrupo;
  resultados: BuscaResultado[];
  /** Total conhecido do grupo (pode ser maior que o carregado). */
  total: number;
  /** true quando ainda há mais para carregar (remoto paginado). */
  temMais: boolean;
}

export type BuscaEstadoFonte = 'ok' | 'erro' | 'indisponivel';

export interface BuscaResposta {
  consulta: string;
  grupos: BuscaGrupoResultados[];
  totalResultados: number;
  /** Estado das fontes remotas, para aviso honesto sem fingir zero. */
  fontes: {
    biblia: BuscaEstadoFonte;
    original: BuscaEstadoFonte;
    indice: BuscaEstadoFonte;
  };
  /** Referência/código reconhecido direto na consulta, se houver. */
  direto: BuscaResultado | null;
}
