import { useMemo } from 'react';
import { abrirVersiculo } from '../core/destinos';
import { AssistantWorkspaceView } from '../assistant/AssistantWorkspaceView';
import { READER_ATLAS_FOCUS_KEY } from '../components/reader/readerShared';
import type { AssistantHostBridge } from '../assistant/contracts';
import type { DaletModuleProps } from '../types/navigation';

/**
 * Adaptador fino do micronúcleo independente Assistente de Investigação Bíblica.
 * Comunica-se com o restante da plataforma apenas por contratos, sem modificar CORE.
 */
export default function AssistenteInvestigacaoModule({
  onSelectTool,
  onNavigateModule,
  onOpenContextPanel,
  initialDestino,
  destinoRequestNonce,
}: DaletModuleProps) {
  // Busca universal: estudo salvo abre direto (estudo:<id>).
  const initialSavedStudyId =
    initialDestino?.tipo === 'estudo' ? initialDestino.id : undefined;
  const hostBridge = useMemo<AssistantHostBridge>(
    () => ({
      openVerseInReader: ({ bookId, bookName,
        chapter,
        verse,
        investigationTitle,
      }) => {
        onSelectTool({
          id: `ast-ref-${bookName}-${chapter}-${verse}`,
          code: 'AST-REF',
          title: `${bookName} ${chapter}:${verse}`,
          category: 'Assistente de Investigação',
          summary: `Passagem vinculada à investigação "${investigationTitle}" aberta no Leitor Bíblico.`,
          availabilityLabel: 'Via Assistente de Investigação',
          iconName: 'compass',
          targetModuleId: 'leitura-biblica',
          contextNotes: [
            `Investigação: ${investigationTitle}`,
            `Referência verificada: ${bookName} ${chapter}:${verse}`,
          ],
        });
        onOpenContextPanel();
        onNavigateModule('leitura-biblica', abrirVersiculo(bookId, chapter, verse));
      },
      openStrongEntry: (strongCode, contextTerm) => {
        onSelectTool({
          id: `ast-strong-${strongCode}`,
          code: strongCode,
          title: `Strong ${strongCode}`,
          category: 'Assistente de Investigação',
          summary: `Consulta de ${strongCode} originada de "${contextTerm}".`,
          availabilityLabel: 'Via Assistente de Investigação',
          iconName: 'book-marked',
          targetModuleId: 'dicionario-strong',
          contextNotes: [
            `Código Strong selecionado: ${strongCode}`,
            `Contexto de origem: ${contextTerm}`,
          ],
        });
        onOpenContextPanel();
        onNavigateModule('dicionario-strong');
      },
      openAtlas: (focus) => {
        try {
          window.localStorage.setItem(
            READER_ATLAS_FOCUS_KEY,
            JSON.stringify(focus),
          );
        } catch {
          // Sem armazenamento, o Atlas abre no enquadramento padrão.
        }
        onNavigateModule('atlas-biblico');
      },
    }),
    [onNavigateModule, onOpenContextPanel, onSelectTool],
  );

  return (
    <AssistantWorkspaceView
      hostBridge={hostBridge}
      initialSavedStudyId={initialSavedStudyId}
      savedStudyRequestNonce={destinoRequestNonce}
    />
  );
}
