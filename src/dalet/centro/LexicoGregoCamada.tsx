import { useEffect, useMemo, useState } from 'react';
import { abrirBusca, abrirVersiculo } from '../core/destinos';
import { StudyContextBanner } from '../components/StudyContextBanner';
import { GreekLexiconView } from '../greek-lexicon/GreekLexiconView';
import type { GreekLexiconHostBridge } from '../greek-lexicon/contracts';
import { createGreekLexiconProvider } from '../greek-lexicon/lexiconProvider';
import {
  readStudyHandoffForModule,
  type StudyHandoffContext,
} from '../services/studyContextBridge';
import type { DaletModuleProps } from '../types/navigation';

/**
 * Adaptador fino do micronúcleo independente de Léxico Grego (Novo Testamento).
 * Comunica-se exclusivamente por contratos de navegação, sem dependências circulares.
 */
export function LexicoGregoConteudo({
  selectedTool,
  onSelectTool,
  onNavigateModule,
  onOpenContextPanel,
  emBancada = false,
}: DaletModuleProps & { emBancada?: boolean }) {
  const provider = useMemo(() => createGreekLexiconProvider(), []);
  const [incomingContext, setIncomingContext] =
    useState<StudyHandoffContext | null>(() =>
      readStudyHandoffForModule('lexico-grego', selectedTool),
    );
  const [appliedTerm, setAppliedTerm] = useState<string | undefined>(
    () =>
      readStudyHandoffForModule('lexico-grego', selectedTool)?.selectedTerm,
  );

  useEffect(() => {
    const nextCtx = readStudyHandoffForModule('lexico-grego', selectedTool);
    if (nextCtx) {
      setIncomingContext(nextCtx);
      setAppliedTerm(nextCtx.selectedTerm);
    }
  }, [selectedTool]);

  const hostBridge = useMemo<GreekLexiconHostBridge>(
    () => ({
      openStrongEntry: (strongCode, greekWord) => {
        onNavigateModule('dicionario-strong');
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
      },
      openVerseInReader: ({ bookId, bookName,
        chapter,
        verse,
        greekWord,
        strongCode,
      }) => {
        onNavigateModule('leitura-biblica', abrirVersiculo(bookId, chapter, verse));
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
      },
      openConcordanceForWord: ({ greekWord, strongCode }) => {
        onNavigateModule('concordancia-biblica', abrirBusca(strongCode ?? greekWord));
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
              availabilityLabel: 'Retorno do Léxico Grego',
              iconName: 'book',
              targetModuleId: 'leitura-biblica',
              contextNotes: [`Passagem: ${incomingContext.reference}`],
            });
          }}
          onDismiss={() => setIncomingContext(null)}
        />
      )}

      <GreekLexiconView
        provider={provider}
        hostBridge={hostBridge}
        initialStrongOrTerm={appliedTerm}
        pageSize={12}
        revista={!emBancada}
      />
    </div>
  );
}
