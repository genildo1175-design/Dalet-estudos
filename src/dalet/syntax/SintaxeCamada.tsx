import { useMemo } from 'react';
import { abrirVersiculo } from '../core/destinos';
import { SyntaxWorkspaceView } from './SyntaxWorkspaceView';
import type { SyntaxHostBridge } from './contracts';
import { createSyntaxProvider } from './syntaxProvider';
import type { DaletModuleProps } from '../types/navigation';

/**
 * Sintaxe como camada da Bíblia Interlinear: mesmo motor e
 * mesmos dados, sem página rival nem cabeçalho repetido.
 */
export default function SintaxeCamada({
  selectedTool,
  onSelectTool,
  onNavigateModule,
  onOpenContextPanel,
}: DaletModuleProps) {
  const provider = useMemo(() => createSyntaxProvider(), []);
  const initialReference = useMemo(() => {
    if (
      selectedTool &&
      (selectedTool.targetModuleId === 'analise-sintatica' ||
        selectedTool.targetModuleId === 'biblia-interlinear') &&
      selectedTool.title &&
      selectedTool.code?.startsWith('camada:sintaxe')
    ) {
      return selectedTool.title === 'Sintaxe' ? undefined : selectedTool.title;
    }
    return undefined;
  }, [selectedTool]);

  const hostBridge = useMemo<SyntaxHostBridge>(
    () => ({
      openInterlinearPassage: (reference, language) => {
        onSelectTool({
          id: `sintaxe-interlinear-${reference}`,
          code: 'SINT-INT',
          title: reference,
          category: 'Bíblia Interlinear',
          summary: `Passagem aberta para inspeção interlinear palavra por palavra (${language === 'hebraico' ? 'AT Hebraico' : 'NT Grego'}).`,
          availabilityLabel: 'Via Bíblia Interlinear',
          iconName: 'columns',
          targetModuleId: 'biblia-interlinear',
          contextNotes: [
            `Origem: camada de Sintaxe (${reference})`,
            `Idioma original: ${language === 'hebraico' ? 'Hebraico Bíblico' : 'Grego Koiné'}`,
          ],
        });
        onOpenContextPanel();
        onNavigateModule('biblia-interlinear');
      },
      openVerseInReader: ({ bookId, bookName, chapter, verse, strongCode }) => {
        onSelectTool({
          id: `sintaxe-leitor-${bookName}-${chapter}-${verse}`,
          code: strongCode ?? 'SINT-REF',
          title: `${bookName} ${chapter}:${verse}`,
          category: 'Bíblia Interlinear · Sintaxe',
          summary: `Leitura do capítulo integral de ${bookName} ${chapter}:${verse} a partir da árvore sintática.`,
          availabilityLabel: 'Via Bíblia Interlinear',
          iconName: 'book',
          targetModuleId: 'leitura-biblica',
          contextNotes: [
            `Referência: ${bookName} ${chapter}:${verse}`,
            strongCode
              ? `Código Strong em destaque: ${strongCode}`
              : 'Passagem completa selecionada.',
          ],
        });
        onOpenContextPanel();
        onNavigateModule('leitura-biblica', abrirVersiculo(bookId, chapter, verse));
      },
      openMorphologyForToken: (surfaceForm, strongCode) => {
        onSelectTool({
          id: `sintaxe-morfologia-${strongCode}`,
          code: `camada:morfologia:${strongCode || surfaceForm}`,
          title: `${surfaceForm} (${strongCode})`,
          category: 'Bíblia Interlinear · Morfologia',
          summary: `Decomposição morfológica solicitada para "${surfaceForm}" a partir da camada de Sintaxe.`,
          availabilityLabel: 'Via Bíblia Interlinear',
          iconName: 'sliders',
          targetModuleId: 'biblia-interlinear',
          contextNotes: [
            `Forma original: ${surfaceForm}`,
            `Identificador Strong: ${strongCode}`,
          ],
        });
        onOpenContextPanel();
        onNavigateModule('analise-morfologica');
      },
    }),
    [onNavigateModule, onOpenContextPanel, onSelectTool],
  );

  return (
    <SyntaxWorkspaceView
      provider={provider}
      hostBridge={hostBridge}
      initialReference={initialReference}
      revista={false}
    />
  );
}
