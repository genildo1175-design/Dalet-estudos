import { useMemo } from 'react';
import { GreekLexiconView } from '../greek-lexicon/GreekLexiconView';
import type { GreekLexiconHostBridge } from '../greek-lexicon/contracts';
import { createGreekLexiconProvider } from '../greek-lexicon/lexiconProvider';
import type { DaletModuleProps } from '../types/navigation';

/**
 * Adaptador fino do micronúcleo independente de Léxico Grego (Novo Testamento).
 * Comunica-se exclusivamente por contratos de navegação, sem dependências circulares.
 */
export default function LexicoGregoModule({
  onSelectTool,
  onNavigateModule,
  onOpenContextPanel,
}: DaletModuleProps) {
  const provider = useMemo(() => createGreekLexiconProvider(), []);

  const hostBridge = useMemo<GreekLexiconHostBridge>(
    () => ({
      openStrongEntry: (strongCode, greekWord) => {
        onSelectTool({
          id: `lexico-grego-strong-${strongCode}`,
          code: strongCode,
          title: `Strong ${strongCode} (${greekWord})`,
          category: 'Dicionário Strong',
          summary: `Verbete Strong ${strongCode} aberto a partir do Léxico Grego.`,
          availabilityLabel: 'Via Léxico Grego',
          iconName: 'book-marked',
          targetModuleId: 'dicionario-strong',
          contextNotes: [
            `Identificador Strong: ${strongCode}`,
            `Termo grego de origem: ${greekWord}`,
          ],
        });
        onOpenContextPanel();
        onNavigateModule('dicionario-strong');
      },
      openVerseInReader: ({
        bookName,
        chapter,
        verse,
        greekWord,
        strongCode,
      }) => {
        onSelectTool({
          id: `lexico-grego-leitor-${bookName}-${chapter}-${verse}`,
          code: strongCode ?? 'LEX-GR',
          title: `${bookName} ${chapter}:${verse}`,
          category: 'Léxico Grego',
          summary: `Leitura de ${bookName} ${chapter}:${verse} vinculada ao vocábulo ${greekWord}.`,
          availabilityLabel: 'Via Léxico Grego',
          iconName: 'book',
          targetModuleId: 'leitura-biblica',
          contextNotes: [
            `Passagem selecionada: ${bookName} ${chapter}:${verse}`,
            `Termo investigado: ${greekWord}${strongCode ? ` (${strongCode})` : ''}`,
          ],
        });
        onOpenContextPanel();
        onNavigateModule('leitura-biblica');
      },
      openConcordanceForWord: ({ greekWord, strongCode }) => {
        onSelectTool({
          id: `lexico-grego-conc-${greekWord}`,
          code: strongCode ?? 'CONC-GR',
          title: `Concordância · ${greekWord}`,
          category: 'Concordância Bíblica',
          summary: `Localização de ocorrências de ${greekWord} no Novo Testamento.`,
          availabilityLabel: 'Via Léxico Grego',
          iconName: 'search',
          targetModuleId: 'concordancia-biblica',
          contextNotes: [
            `Termo grego: ${greekWord}`,
            strongCode
              ? `Código Strong associado: ${strongCode}`
              : 'Pesquisa aberta na Concordância Bíblica.',
          ],
        });
        onOpenContextPanel();
        onNavigateModule('concordancia-biblica');
      },
    }),
    [onNavigateModule, onOpenContextPanel, onSelectTool],
  );

  return (
    <GreekLexiconView
      provider={provider}
      hostBridge={hostBridge}
      pageSize={12}
    />
  );
}
