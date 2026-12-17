/**
 * Constantes e helpers compartilhados do Leitor.
 *
 * Extraídos de LeituraBiblicaModule.tsx em 12 dez 2026, sem mudar
 * comportamento, para manter cada arquivo do Leitor abaixo de ~90 KB
 * (o envio ao GitHub pelo conector tem limite de ~128 KB por chamada).
 */
import type { VerseHighlightTone } from '../../data/biblicalBooks';
import type { ReaderDisplayPrefs } from '../../services/readerDisplayPrefs';

/**
 * O que a faixa interlinear mostra (ajustes salvos no aparelho).
 * Mora aqui, leve, para o Leitor simples não baixar a faixa
 * interlinear (preguiçosa, só no Estudo — lote 3 do Modo Simples).
 */
export interface ReaderInterlinearShow {
  transliteration: boolean;
  meaning: boolean;
  morphology: boolean;
  strong: boolean;
  alwaysOpen: boolean;
}

export function interlinearShowFromPrefs(
  prefs: ReaderDisplayPrefs,
): ReaderInterlinearShow {
  return {
    transliteration: prefs.interlinearTransliteration,
    meaning: prefs.interlinearMeaning,
    morphology: prefs.interlinearMorphology,
    strong: prefs.interlinearStrong,
    alwaysOpen: prefs.interlinearAlwaysOpen,
  };
}

export const MIN_FONT_SIZE = 15;
export const MAX_FONT_SIZE = 24;

/** Fundo do destaque por palavra (modo de anotações, modelo Strong). */
export const WORD_HIGHLIGHT_CLASS: Record<VerseHighlightTone, string> = {
  none: '',
  gold: 'bg-[#F7E7A8]/85 dark:bg-[#6B5716]/70 rounded-[3px] px-[1px]',
  olive: 'bg-[#CFE3C0]/90 dark:bg-[#33502E]/75 rounded-[3px] px-[1px]',
  ivory: 'bg-[#F5D9BE]/90 dark:bg-[#6B4526]/75 rounded-[3px] px-[1px]',
  slate: 'bg-[#C9D9EC]/90 dark:bg-[#33506E]/75 rounded-[3px] px-[1px]',
};

export function makeVerseKey(bookId: string, chapter: number, verse: number): string {
  return `${bookId}:${chapter}:${verse}`;
}

/** Ferramentas da barra direita da tela de leitura (ordem do levantamento). */
export type ReaderStudyToolId =
  | 'palavra'
  | 'chave-exegetica'
  | 'original'
  | 'comparar'
  | 'quando'
  | 'comentarios'
  | 'versiculo-vivo'
  | 'ate-onde-vai'
  | 'decorar'
  | 'raio-x'
  | 'resumo-livro';

export interface ReaderStudyToolRequest {
  id: ReaderStudyToolId;
  scope: 'verse' | 'chapter';
  /** Busca universal: autor de comentário para abrir já expandido. */
  focusAuthorId?: string;
}

export interface ReaderAtlasFocus {
  mapId: string;
  lat: number;
  lon: number;
  zoom: number;
  label: string;
}

export const READER_ATLAS_FOCUS_KEY = 'dalet_reader_atlas_focus_v1';

/**
 * Barrinha de ações do versículo (correção de 17 dez 2026): tocar
 * de novo no mesmo versículo fecha a barrinha; tocar em outro
 * versículo troca a seleção (e a barrinha) para ele. Escape e
 * toque fora fecham sem selecionar nada — quem decide isso é o
 * Leitor, dono da seleção; aqui fica só a decisão pura do toque.
 */
export function proximaSelecaoBarrinha(
  atual: number | null,
  tocado: number,
): number | null {
  return atual === tocado ? null : tocado;
}
