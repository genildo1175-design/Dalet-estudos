/**
 * Minha Biblioteca profissional — contrato de leitura unificada
 * (lote 1, 20 dez 2026).
 *
 * A Minha Biblioteca já existe na tela: categoria própria no menu
 * lateral com Favoritos, Anotações, Minha leitura e Histórico.
 * O que não existia era um contrato único para LER os quatro
 * submódulos sem cada tela reler as chaves do aparelho do seu
 * jeito. Este arquivo é esse contrato; os adaptadores somente
 * leitura moram em `minhaBibliotecaAdaptadores.ts`.
 *
 * Regras do contrato (auditoria de 20 dez 2026):
 * - Nada aqui cria base nova: cada item aponta para a base que já
 *   existe (`origem` diz qual chave/base o guarda) e o destino
 *   abre a tela dona daquele dado. Caderno, favoritos, histórico
 *   e progresso NÃO são duplicados.
 * - Tudo é `neste-aparelho`: armazenamento local do navegador,
 *   sem conta, sem sincronização e sem promessa de nuvem. O campo
 *   `armazenamento` é literal para nenhuma tela apresentar dado
 *   local como se estivesse na nuvem.
 * - `progresso` só existe onde há medição real (rolagem da
 *   leitura da Biblioteca). Posição do Leitor e passagens do
 *   histórico têm `progresso: null` — não há progresso de leitura
 *   da Bíblia medido hoje e o contrato não inventa um.
 * - Datas ausentes são `null`, nunca uma data inventada.
 */

import {
  abrirAnotacoes,
  abrirFavoritos,
  abrirHistorico,
  abrirMinhaLeitura,
  type DaletDestino,
} from '../core/destinos';
import type { DaletModuleId } from '../core/navigation';

/** Os quatro submódulos da Minha Biblioteca, como no menu lateral. */
export type MinhaBibliotecaSubmodulo =
  | 'favoritos'
  | 'anotacoes'
  | 'minha-leitura'
  | 'historico';

export interface MinhaBibliotecaSubmoduloInfo {
  id: MinhaBibliotecaSubmodulo;
  rotulo: string;
  /** Destino tipado que já abre este submódulo hoje. */
  destino: DaletDestino;
}

export const MINHA_BIBLIOTECA_SUBMODULOS: readonly MinhaBibliotecaSubmoduloInfo[] =
  [
    { id: 'favoritos', rotulo: 'Favoritos', destino: abrirFavoritos() },
    { id: 'anotacoes', rotulo: 'Anotações', destino: abrirAnotacoes() },
    { id: 'minha-leitura', rotulo: 'Minha leitura', destino: abrirMinhaLeitura() },
    { id: 'historico', rotulo: 'Histórico', destino: abrirHistorico() },
  ];

/** Natureza do item, para a tela escolher ícone e agrupamento. */
export type MinhaBibliotecaTipoItem =
  | 'versiculo'
  | 'leitura'
  | 'comentario'
  | 'ferramenta'
  | 'entrada-caderno'
  | 'passagem'
  | 'busca'
  | 'modulo';

/** Para onde o toque num item leva: módulo + destino tipado exato. */
export interface MinhaBibliotecaDestino {
  moduleId: DaletModuleId;
  destino?: DaletDestino;
}

/**
 * Um item da Minha Biblioteca já normalizado para leitura.
 * `id` é estável e prefixado pela fonte (ex.:
 * `favorito:versiculo:joa:3:16`), para a tela usar como chave e
 * para o mesmo dado não aparecer duas vezes vindo de duas bases.
 */
export interface MinhaBibliotecaItem {
  id: string;
  submodulo: MinhaBibliotecaSubmodulo;
  tipo: MinhaBibliotecaTipoItem;
  titulo: string;
  /** Linha de apoio curta; vazia quando a base não tem o dado. */
  subtitulo: string;
  /** Referência bíblica legível, quando o item tem uma. */
  referencia: string | null;
  /** Chave/base existente que guarda o dado (procedência honesta). */
  origem: string;
  armazenamento: 'neste-aparelho';
  favorito: boolean;
  fixado: boolean;
  /** 0..1 só onde há medição real; `null` = sem progresso medido. */
  progresso: number | null;
  /** ISO 8601 quando a base guarda a data; `null` quando não guarda. */
  criadoEm: string | null;
  atualizadoEm: string | null;
  destino: MinhaBibliotecaDestino;
  /**
   * Organização do lote 2 (Favoritos completos): pasta, etiquetas,
   * observação e coleções temáticas moram na entrada `favorito` do
   * Caderno (`dalet_caderno_v1`), a base única que já existe — sem
   * base nova nem cópia. Item sem organização traz vazio, nunca
   * valor inventado. Etiqueta de coleção tem a forma
   * `colecao/<slug>` e `colecoes` traz o nome legível dela.
   */
  pasta: string;
  etiquetas: string[];
  observacao: string;
  colecoes: string[];
}

/** Leitura unificada dos quatro submódulos, num retrato só. */
export interface MinhaBibliotecaLeitura {
  favoritos: MinhaBibliotecaItem[];
  anotacoes: MinhaBibliotecaItem[];
  minhaLeitura: MinhaBibliotecaItem[];
  historico: MinhaBibliotecaItem[];
  totais: Record<MinhaBibliotecaSubmodulo, number>;
  armazenamento: 'neste-aparelho';
}

/**
 * Armazenamento que os adaptadores aceitam: SÓ leitura.
 * Não há `setItem` nem `removeItem` no tipo de propósito — o lote 1
 * não grava, não migra e não apaga chave nenhuma. Quem grava
 * continua sendo a tela dona de cada base.
 */
export interface MinhaBibliotecaArmazenamentoLeitura {
  getItem(chave: string): string | null;
  keys(): string[];
}
