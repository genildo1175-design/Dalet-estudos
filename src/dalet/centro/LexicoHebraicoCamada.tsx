import { useEffect, useMemo, useState } from 'react';
import { abrirBusca, abrirVersiculo } from '../core/destinos';
import { StudyContextBanner } from '../components/StudyContextBanner';
import { HebrewLexiconView } from '../hebrew-lexicon/HebrewLexiconView';
import type { HebrewLexiconHostBridge } from '../hebrew-lexicon/contracts';
import { createHebrewLexiconProvider } from '../hebrew-lexicon/lexiconProvider';
import {
  readStudyHandoffForModule,
  type StudyHandoffContext,
} from '../services/studyContextBridge';
import type { DaletModuleProps } from '../types/navigation';

/**
 * Adaptador fino do micronúcleo independente de Léxico Hebraico.
 * Comunica-se com o restante da plataforma apenas pelos contratos de navegação.
 */
export function LexicoHebraicoConteudo({
  selectedTool,
  onSelectTool,
  onNavigateModule,
  onOpenContextPanel,
  emBancada = false,
}: DaletModuleProps & { emBancada?: boolean }) {
  const provider = useMemo(() => createHebrewLexiconProvider(), []);
  const [incomingContext, setIncomingContext] =
    useState<StudyHandoffContext | null>(() =>
      readStudyHandoffForModule('lexico-hebraico', selectedTool),
    );
  const [appliedTerm, setAppliedTerm] = useState<string | undefined>(
    () =>
      readStudyHandoffForModule('lexico-hebraico', selectedTool)?.selectedTerm,
  );

  useEffect(() => {
    const nextCtx = readStudyHandoffForModule('lexico-hebraico', selectedTool);
    if (nextCtx) {
      setIncomingContext(nextCtx);
      setAppliedTerm(nextCtx.selectedTerm);
    }
  }, [selectedTool]);

  const hostBridge = useMemo<HebrewLexiconHostBridge>(
    () => ({
      openStrongEntry: (strongCode, hebrewWord) => {
        onNavigateModule('dicionario-strong');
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
      },
      openVerseInReader: ({ bookId, bookName,
        chapter,
        verse,
        hebrewWord,
        strongCode,
      }) => {
        onNavigateModule('leitura-biblica', abrirVersiculo(bookId, chapter, verse));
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
      },
      openConcordanceForWord: ({ hebrewWord, strongCode }) => {
        onNavigateModule('concordancia-biblica', abrirBusca(strongCode ?? hebrewWord));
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
      },
    }),
    [onNavigateModule, onOpenContextPanel, onSelectTool],
  );

  return (
    <div className="w-full min-w-0 space-y-5">
      {incomingContext && (
        <StudyContextBanner
          context={incomingContext}
          onApplyTerm={(term) => setAppliedTerm(term)}
          onReturnToReader={() => {
            onNavigateModule(
              'leitura-biblica',
              abrirVersiculo(
                incomingContext.bookId,
                incomingContext.chapter,
                incomingContext.verse,
                incomingContext.translationId === 'CVC' ? 'CVC' : 'ARC',
              ),
            );
            onSelectTool({
              id: `return-reader-${incomingContext.handoffId}`,
              code: incomingContext.translationId,
              title: incomingContext.reference,
              category: 'Leitura Bíblica',
              summary: `Retorno à passagem ${incomingContext.reference} (${incomingContext.translationId}).`,
              availabilityLabel: 'Retorno do Léxico Hebraico',
              iconName: 'book',
              targetModuleId: 'leitura-biblica',
              contextNotes: [`Passagem: ${incomingContext.reference}`],
            });
          }}
          onDismiss={() => setIncomingContext(null)}
        />
      )}

      <HebrewLexiconView
        provider={provider}
        hostBridge={hostBridge}
        initialStrongOrTerm={appliedTerm}
        pageSize={12}
        revista={!emBancada}
      />
    </div>
  );
}
