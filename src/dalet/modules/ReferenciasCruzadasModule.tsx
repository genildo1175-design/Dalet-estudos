import { useEffect, useMemo, useState } from 'react';
import { abrirVersiculo } from '../core/destinos';
import { StudyContextBanner } from '../components/StudyContextBanner';
import { CrossReferencesWorkspaceView } from '../cross-references/CrossReferencesWorkspaceView';
import type {
  CrossRefBookOption,
  CrossRefHostBridge,
} from '../cross-references/contracts';
import { createCrossRefProvider } from '../cross-references/crossRefProvider';
import { BIBLICAL_BOOKS } from '../data/biblicalBooks';
import {
  readStudyHandoffForModule,
  type StudyHandoffContext,
} from '../services/studyContextBridge';
import type { DaletModuleProps } from '../types/navigation';

/**
 * Adaptador fino do micronúcleo independente Referências Cruzadas.
 * Comunica-se exclusivamente por contratos sem alterar o CORE ou outros módulos.
 */
export default function ReferenciasCruzadasModule({
  selectedTool,
  onSelectTool,
  onNavigateModule,
  onOpenContextPanel,
}: DaletModuleProps) {
  const [incomingContext, setIncomingContext] =
    useState<StudyHandoffContext | null>(() =>
      readStudyHandoffForModule('referencias-cruzadas', selectedTool),
    );
  const [keywordRequest, setKeywordRequest] = useState<{
    term: string;
    nonce: number;
  } | null>(null);

  useEffect(() => {
    const nextCtx = readStudyHandoffForModule(
      'referencias-cruzadas',
      selectedTool,
    );
    if (nextCtx) {
      setIncomingContext(nextCtx);
    }
  }, [selectedTool]);

  const books = useMemo<CrossRefBookOption[]>(
    () =>
      BIBLICAL_BOOKS.map((book) => ({
        id: book.id,
        order: book.order,
        name: book.name,
        abbr: book.abbr,
        testament: book.testament,
        chapters: book.chapters,
      })),
    [],
  );

  const provider = useMemo(() => createCrossRefProvider(books), [books]);

  const hostBridge = useMemo<CrossRefHostBridge>(
    () => ({
      openVerseInReader: ({ bookId, bookName, chapter, verse, relationLabel }) => {
        onNavigateModule('leitura-biblica', abrirVersiculo(bookId, chapter, verse));
        onSelectTool({
          id: `xref-leitor-${bookName}-${chapter}-${verse}`,
          code: 'XREF-LEITOR',
          title: `${bookName} ${chapter}:${verse}`,
          category: 'Referências Cruzadas',
          summary: `Leitura contextual de ${bookName} ${chapter}:${verse} acionada pela rede de referências cruzadas.`,
          availabilityLabel: 'Via Referências Cruzadas',
          iconName: 'link',
          targetModuleId: 'leitura-biblica',
          contextNotes: [
            `Passagem de destino: ${bookName} ${chapter}:${verse}`,
            relationLabel ? `Natureza da conexão: ${relationLabel}` : '',
          ].filter(Boolean),
        });
        onOpenContextPanel();
      },
    }),
    [onNavigateModule, onOpenContextPanel, onSelectTool],
  );

  return (
    <CrossReferencesWorkspaceView
      books={books}
      provider={provider}
      hostBridge={hostBridge}
      initialBookId={incomingContext?.bookId ?? 'gen'}
      initialChapter={incomingContext?.chapter ?? 3}
      initialVerse={incomingContext?.verse ?? null}
      keywordRequest={keywordRequest}
      aberturaRevista
      faixaContexto={
        incomingContext ? (
          <StudyContextBanner
            context={incomingContext}
            onApplyTerm={(term) =>
              setKeywordRequest({ term, nonce: Date.now() })
            }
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
                availabilityLabel: 'Retorno de Referências Cruzadas',
                iconName: 'book',
                targetModuleId: 'leitura-biblica',
                contextNotes: [`Passagem: ${incomingContext.reference}`],
              });
            }}
            onDismiss={() => setIncomingContext(null)}
          />
        ) : undefined
      }
    />
  );
}
