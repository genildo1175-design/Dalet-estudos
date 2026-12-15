/**
 * Estado do Workspace dentro do Leitor (Lote 0): configuração na
 * sessão e interceptação da ferramenta pedida.
 *
 * Com o Modo Estudo ligado, ferramenta pedida pela fileira de
 * ferramentas ou pelos cartões do capítulo troca o painel
 * secundário em vez de abrir a janela de estudo — mesma ferramenta,
 * um lugar só, sem duplicar. Desligado, nada disto interfere: a
 * janela de estudo abre como sempre.
 */
import { useEffect, useRef, useState } from 'react';
import type { ReaderStudyToolRequest } from '../components/reader/readerShared';
import {
  WORKSPACE_CONFIG_PADRAO,
  type WorkspaceConfig,
} from './workspaceTipos';

export function useWorkspaceLeitor(input: {
  studyMode: boolean;
  studyToolRequest: ReaderStudyToolRequest | null;
  clearStudyToolRequest: () => void;
  /** Versículo de contexto, para restaurar a posição ao alternar. */
  contextVerseNumber: number | null;
}) {
  const [config, setConfig] = useState<WorkspaceConfig>(
    WORKSPACE_CONFIG_PADRAO,
  );
  const { studyMode, studyToolRequest, clearStudyToolRequest } = input;
  useEffect(() => {
    if (!studyMode || !studyToolRequest) return;
    setConfig((prev) => ({
      ...prev,
      layout: prev.layout === 'tela-unica' ? 'dupla-vertical' : prev.layout,
      secondaryModuleId: `ferramenta:${studyToolRequest.id}`,
    }));
    clearStudyToolRequest();
  }, [studyMode, studyToolRequest, clearStudyToolRequest]);

  // Ligar/desligar troca a casca ao redor da coluna e a rolagem
  // recomeça: traz o versículo de contexto de volta à vista para a
  // posição de leitura não se perder na troca.
  const firstRenderRef = useRef(true);
  const verseRef = useRef(input.contextVerseNumber);
  verseRef.current = input.contextVerseNumber;
  useEffect(() => {
    if (firstRenderRef.current) {
      firstRenderRef.current = false;
      return;
    }
    const verse = verseRef.current;
    if (!verse) return;
    const frame = requestAnimationFrame(() => {
      document
        .getElementById(`dalet-verse-${verse}`)
        ?.scrollIntoView({ block: 'center' });
    });
    return () => cancelAnimationFrame(frame);
  }, [studyMode]);

  return { config, setConfig };
}
