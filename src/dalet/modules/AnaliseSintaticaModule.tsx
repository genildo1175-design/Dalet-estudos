import { useMemo } from 'react';
import { abrirVersiculo } from '../core/destinos';
import { SyntaxWorkspaceView } from '../syntax/SyntaxWorkspaceView';
import type { SyntaxHostBridge } from '../syntax/contracts';
import { createSyntaxProvider } from '../syntax/syntaxProvider';
import type { DaletModuleProps } from '../types/navigation';

/**
 * Adaptador fino do micronúcleo independente de Análise Sintática.
 * Sem dependências diretas de outros micronúcleos; comunicação apenas via contratos.
 */
export default function AnaliseSintaticaModule({
  selectedTool,
  onSelectTool,
  onNavigateModule,
  onOpenContextPanel,
}: DaletModuleProps) {
  const provider = useMemo(() => createSyntaxProvider(), []);

  const initialReference = useMemo(() => {
    if (
      selectedTool &&
      selectedTool.targetModuleId === 'analise-sintatica' &&
      selectedTool.title
    ) {
      return selectedTool.title;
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
          availabilityLabel: 'Via Análise Sintática',
          iconName: 'columns',
          targetModuleId: 'biblia-interlinear',
          contextNotes: [
            `Origem: Análise Sintática (${reference})`,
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
          category: 'Análise Sintática',
          summary: `Leitura do capítulo integral de ${bookName} ${chapter}:${verse} a partir da árvore sintática.`,
          availabilityLabel: 'Via Análise Sintática',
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
          code: strongCode || surfaceForm,
          title: `${surfaceForm} (${strongCode})`,
          category: 'Análise Morfológica',
          summary: `Decomposição morfológica solicitada para "${surfaceForm}" a partir da Análise Sintática.`,
          availabilityLabel: 'Via Análise Sintática',
          iconName: 'sliders',
          targetModuleId: 'analise-morfologica',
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
    <div className="mx-auto w-full min-w-0 max-w-[1440px] px-4 py-3 sm:px-5 sm:py-4 lg:px-6">
      <SyntaxWorkspaceView
        provider={provider}
        hostBridge={hostBridge}
        initialReference={initialReference}
      />
    </div>
  );
}
