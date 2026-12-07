import { useMemo } from 'react';
import { HebrewLexiconView } from '../hebrew-lexicon/HebrewLexiconView';
import type { HebrewLexiconHostBridge } from '../hebrew-lexicon/contracts';
import { createHebrewLexiconProvider } from '../hebrew-lexicon/lexiconProvider';
import type { DaletModuleProps } from '../types/navigation';

/**
 * Adaptador fino do micronúcleo independente de Léxico Hebraico.
 * Comunica-se com o restante da plataforma apenas pelos contratos de navegação.
 */
export default function LexicoHebraicoModule({
  onSelectTool,
  onNavigateModule,
  onOpenContextPanel,
}: DaletModuleProps) {
  const provider = useMemo(() => createHebrewLexiconProvider(), []);

  const hostBridge = useMemo<HebrewLexiconHostBridge>(
    () => ({
      openStrongEntry: (strongCode, hebrewWord) => {
        onSelectTool({
          id: `lexico-hebraico-strong-${strongCode}`,
          code: strongCode,
          title: `Strong ${strongCode} (${hebrewWord})`,
          category: 'Dicionário Strong',
          summary: `Verbete Strong ${strongCode} aberto a partir do Léxico Hebraico.`,
          availabilityLabel: 'Via Léxico Hebraico',
          iconName: 'book-marked',
          targetModuleId: 'dicionario-strong',
          contextNotes: [
            `Identificador Strong: ${strongCode}`,
            `Termo hebraico de origem: ${hebrewWord}`,
          ],
        });
        onOpenContextPanel();
        onNavigateModule('dicionario-strong');
      },
      openVerseInReader: ({
        bookName,
        chapter,
        verse,
        hebrewWord,
        strongCode,
      }) => {
        onSelectTool({
          id: `lexico-hebraico-leitor-${bookName}-${chapter}-${verse}`,
          code: strongCode ?? 'LEX-HEB',
          title: `${bookName} ${chapter}:${verse}`,
          category: 'Léxico Hebraico',
          summary: `Leitura contextual de ${bookName} ${chapter}:${verse} vinculada ao termo ${hebrewWord}.`,
          availabilityLabel: 'Via Léxico Hebraico',
          iconName: 'book',
          targetModuleId: 'leitura-biblica',
          contextNotes: [
            `Passagem selecionada: ${bookName} ${chapter}:${verse}`,
            `Termo investigado: ${hebrewWord}${strongCode ? ` (${strongCode})` : ''}`,
          ],
        });
        onOpenContextPanel();
        onNavigateModule('leitura-biblica');
      },
      openConcordanceForWord: ({ hebrewWord, strongCode }) => {
        onSelectTool({
          id: `lexico-hebraico-conc-${hebrewWord}`,
          code: strongCode ?? 'CONC-HEB',
          title: `Concordância · ${hebrewWord}`,
          category: 'Concordância Bíblica',
          summary: `Rastreamento de ocorrências de ${hebrewWord} no Antigo Testamento.`,
          availabilityLabel: 'Via Léxico Hebraico',
          iconName: 'search',
          targetModuleId: 'concordancia-biblica',
          contextNotes: [
            `Termo de busca: ${hebrewWord}`,
            strongCode
              ? `Código Strong relacionado: ${strongCode}`
              : 'Consulta aberta na Concordância Bíblica.',
          ],
        });
        onOpenContextPanel();
        onNavigateModule('concordancia-biblica');
      },
    }),
    [onNavigateModule, onOpenContextPanel, onSelectTool],
  );

  return (
    <HebrewLexiconView
      provider={provider}
      hostBridge={hostBridge}
      pageSize={12}
    />
  );
}
