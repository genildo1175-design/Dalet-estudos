import { useMemo } from 'react';
import { abrirVersiculo } from '../core/destinos';
import { MorphologyWorkspaceView } from './MorphologyWorkspaceView';
import type { MorphologyHostBridge } from './contracts';
import { createMorphologyProvider } from './morphologyProvider';
import type { DaletModuleProps } from '../types/navigation';

/**
 * Morfologia como camada da Bíblia Interlinear: mesmo motor e
 * mesmos dados, sem página rival nem cabeçalho repetido.
 */
export default function MorfologiaCamada({
  selectedTool,
  onSelectTool,
  onNavigateModule,
  onOpenContextPanel,
}: DaletModuleProps) {
  const provider = useMemo(() => createMorphologyProvider(), []);
  const initialQueryText = useMemo(() => {
    if (
      selectedTool &&
      (selectedTool.targetModuleId === 'analise-morfologica' ||
        selectedTool.targetModuleId === 'biblia-interlinear') &&
      selectedTool.code
    ) {
      return selectedTool.code.replace(/^camada:morfologia:?/, '') || undefined;
    }
    return undefined;
  }, [selectedTool]);

  const hostBridge = useMemo<MorphologyHostBridge>(
    () => ({
      openStrongEntry: (strongCode, surfaceForm) => {
        onSelectTool({
          id: `morfologia-strong-${strongCode}`,
          code: strongCode,
          title: `Strong ${strongCode} (${surfaceForm})`,
          category: 'Dicionário Strong',
          summary: `Verbete Strong ${strongCode} aberto a partir da camada de Morfologia.`,
          availabilityLabel: 'Via Bíblia Interlinear',
          iconName: 'book-marked',
          targetModuleId: 'dicionario-strong',
          contextNotes: [`Código Strong: ${strongCode}`, `Forma analisada: ${surfaceForm}`],
        });
        onOpenContextPanel();
        onNavigateModule('dicionario-strong');
      },
      openLexiconEntry: (language, lemma, strongCode) => {
        const targetModule = language === 'hebraico' ? 'lexico-hebraico' : 'lexico-grego';
        onSelectTool({
          id: `morfologia-lexico-${strongCode}`,
          code: strongCode,
          title: `${lemma} (${strongCode})`,
          category: language === 'hebraico' ? 'Léxico Hebraico' : 'Léxico Grego',
          summary: `Lema ${lemma} aberto a partir da camada de Morfologia.`,
          availabilityLabel: 'Via Bíblia Interlinear',
          iconName: language === 'hebraico' ? 'scroll' : 'lexicon',
          targetModuleId: targetModule,
          contextNotes: [`Lema consultado: ${lemma}`, `Identificador Strong: ${strongCode}`],
        });
        onOpenContextPanel();
        onNavigateModule(targetModule);
      },
      openVerseInReader: ({ bookId, bookName, chapter, verse, surfaceForm, strongCode }) => {
        onSelectTool({
          id: `morfologia-leitor-${bookName}-${chapter}-${verse}`,
          code: strongCode,
          title: `${bookName} ${chapter}:${verse}`,
          category: 'Bíblia Interlinear · Morfologia',
          summary: `Passagem aberta para leitura contextual da forma ${surfaceForm}.`,
          availabilityLabel: 'Via Bíblia Interlinear',
          iconName: 'book',
          targetModuleId: 'leitura-biblica',
          contextNotes: [
            `Referência: ${bookName} ${chapter}:${verse}`,
            `Forma analisada: ${surfaceForm} (${strongCode})`,
          ],
        });
        onOpenContextPanel();
        onNavigateModule('leitura-biblica', abrirVersiculo(bookId, chapter, verse));
      },
    }),
    [onNavigateModule, onOpenContextPanel, onSelectTool],
  );

  return (
    <MorphologyWorkspaceView
      provider={provider}
      hostBridge={hostBridge}
      initialQueryText={initialQueryText}
      pageSize={16}
      revista={false}
    />
  );
}
