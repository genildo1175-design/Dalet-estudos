import { useMemo } from 'react';
import { abrirVersiculo } from '../core/destinos';
import { MorphologyWorkspaceView } from '../morphology/MorphologyWorkspaceView';
import type { MorphologyHostBridge } from '../morphology/contracts';
import { createMorphologyProvider } from '../morphology/morphologyProvider';
import type { DaletModuleProps } from '../types/navigation';

/**
 * Adaptador fino do micronúcleo independente de Análise Morfológica.
 * Mantém estado próprio e comunica-se apenas por contratos com os demais módulos.
 */
export default function AnaliseMorfologicaModule({
  selectedTool,
  onSelectTool,
  onNavigateModule,
  onOpenContextPanel,
}: DaletModuleProps) {
  const provider = useMemo(() => createMorphologyProvider(), []);

  const initialQueryText = useMemo(() => {
    if (
      selectedTool &&
      selectedTool.targetModuleId === 'analise-morfologica' &&
      selectedTool.code
    ) {
      return selectedTool.code;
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
          summary: `Verbete Strong ${strongCode} aberto a partir da Análise Morfológica.`,
          availabilityLabel: 'Via Análise Morfológica',
          iconName: 'book-marked',
          targetModuleId: 'dicionario-strong',
          contextNotes: [
            `Código Strong: ${strongCode}`,
            `Forma analisada: ${surfaceForm}`,
          ],
        });
        onOpenContextPanel();
        onNavigateModule('dicionario-strong');
      },
      openLexiconEntry: (language, lemma, strongCode) => {
        const targetModule =
          language === 'hebraico' ? 'lexico-hebraico' : 'lexico-grego';
        onSelectTool({
          id: `morfologia-lexico-${strongCode}`,
          code: strongCode,
          title: `${lemma} (${strongCode})`,
          category: language === 'hebraico' ? 'Léxico Hebraico' : 'Léxico Grego',
          summary: `Lema ${lemma} aberto a partir da Análise Morfológica.`,
          availabilityLabel: 'Via Análise Morfológica',
          iconName: language === 'hebraico' ? 'scroll' : 'lexicon',
          targetModuleId: targetModule,
          contextNotes: [
            `Lema consultado: ${lemma}`,
            `Identificador Strong: ${strongCode}`,
          ],
        });
        onOpenContextPanel();
        onNavigateModule(targetModule);
      },
      openVerseInReader: ({ bookId, bookName,
        chapter,
        verse,
        surfaceForm,
        strongCode,
      }) => {
        onSelectTool({
          id: `morfologia-leitor-${bookName}-${chapter}-${verse}`,
          code: strongCode,
          title: `${bookName} ${chapter}:${verse}`,
          category: 'Análise Morfológica',
          summary: `Passagem aberta para leitura contextual da forma ${surfaceForm}.`,
          availabilityLabel: 'Via Análise Morfológica',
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
    <div className="mx-auto w-full min-w-0 max-w-[1440px] px-4 py-3 sm:px-5 sm:py-4 lg:px-6">
      <MorphologyWorkspaceView
        provider={provider}
        hostBridge={hostBridge}
        initialQueryText={initialQueryText}
        pageSize={16}
        revista
      />
    </div>
  );
}
