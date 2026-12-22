/**
 * Publica o contexto bíblico principal do Leitor no contrato de
 * painel do Workspace (Lote 0). A revisão sobe a cada troca de
 * livro, capítulo, versículo ou tradução.
 */
import { useRef } from 'react';
import type { PanelContext } from './workspaceTipos';

export function usePanelContext(input: {
  bookId: string;
  chapter: number;
  verse: number | null;
  translationId: string;
  /** Palavra clicada no texto principal (21 dez 2026). */
  word?: string;
  /** Código Strong da palavra clicada, quando confirmado. */
  strongCode?: string;
}): PanelContext {
  const key = `${input.bookId}:${input.chapter}:${input.verse ?? ''}:${
    input.translationId
  }:${input.word ?? ''}:${input.strongCode ?? ''}`;
  const revisionRef = useRef(0);
  const keyRef = useRef(key);
  if (keyRef.current !== key) {
    keyRef.current = key;
    revisionRef.current += 1;
  }
  return {
    bookId: input.bookId,
    chapter: input.chapter,
    verse: input.verse,
    translationId: input.translationId,
    word: input.word,
    strongCode: input.strongCode,
    revision: revisionRef.current,
  };
}
