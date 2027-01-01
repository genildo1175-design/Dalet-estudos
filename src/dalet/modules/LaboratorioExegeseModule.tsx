import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { AbasBancada } from '../centro/AbasBancada';
import { oneOf, usePersistedState } from '../core/usePersistedState';
import { abrirVersiculo } from '../core/destinos';
import { StudyContextBanner } from '../components/StudyContextBanner';
import { BIBLICAL_BOOKS } from '../data/biblicalBooks';
import { ExegesisLabView } from '../exegesis/ExegesisLabView';
import type {
  ExegesisBookOption,
  ExegesisHostBridge,
} from '../exegesis/contracts';
import { createExegesisProvider } from '../exegesis/exegesisProvider';
import {
  readStudyHandoffForModule,
  type StudyHandoffContext,
} from '../services/studyContextBridge';
import type { DaletModuleProps } from '../types/navigation';
import { SumarioRevista } from '../ui';

/**
 * Investigação como camada da bancada Exegese e Hermenêutica
 * (1 jan 2027): método e interpretação moram na mesma bancada,
 * sem páginas rivais para a mesma passagem.
 */
function InvestigacaoConteudo({
  selectedTool,
  onSelectTool,
  onNavigateModule,
  onOpenContextPanel,
}: DaletModuleProps) {
  const provider = useMemo(() => createExegesisProvider(), []);
  const [incomingContext, setIncomingContext] =
    useState<StudyHandoffContext | null>(() =>
      readStudyHandoffForModule('laboratorio-exegese', selectedTool),
    );

  useEffect(() => {
    const nextCtx = readStudyHandoffForModule('laboratorio-exegese', selectedTool);
    if (nextCtx) {
      setIncomingContext(nextCtx);
    }
  }, [selectedTool]);

  const books = useMemo<ExegesisBookOption[]>(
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

  const hostBridge = useMemo<ExegesisHostBridge>(
    () => ({
      openVerseInReader: ({ bookId, bookName, chapter, verse, strongCode }) => {
        onNavigateModule('leitura-biblica', abrirVersiculo(bookId, chapter, verse));
        onSelectTool({
          id: `exegese-leitor-${bookName}-${chapter}-${verse}`,
          code: strongCode ?? 'EXE-REF',
          title: `${bookName} ${chapter}:${verse}`,
          category: 'Laboratório de Exegese',
          summary: `Leitura contextual de ${bookName} ${chapter}:${verse} acionada a partir do estudo exegético.`,
          availabilityLabel: 'Via Laboratório de Exegese',
          iconName: 'book',
          targetModuleId: 'leitura-biblica',
          contextNotes: [
            `Referência em estudo: ${bookName} ${chapter}:${verse}`,
            strongCode ? `Código Strong: ${strongCode}` : 'Texto completo.',
          ],
        });
        onOpenContextPanel();
      },
      openStrongEntry: (strongCode, surfaceForm) => {
        onNavigateModule('dicionario-strong');
        onSelectTool({
          id: `exegese-strong-${strongCode}`,
          code: strongCode,
          title: `Strong ${strongCode} (${surfaceForm})`,
          category: 'Dicionário Strong',
          summary: `Consulta lexical Strong ${strongCode} aberta pelo Laboratório de Exegese.`,
          availabilityLabel: 'Via Laboratório de Exegese',
          iconName: 'book-marked',
          targetModuleId: 'dicionario-strong',
          contextNotes: [
            `Código Strong: ${strongCode}`,
            `Termo selecionado: ${surfaceForm}`,
          ],
        });
        onOpenContextPanel();
      },
      openLexicon: (language, lemma, strongCode) => {
        const target = 'dicionario-strong' as const;
        onNavigateModule(target);
        onSelectTool({
          id: `exegese-lexico-${strongCode}`,
          code: `camada:lexico-${language}:${strongCode}`,
          title: `${lemma} (${strongCode})`,
          category: language === 'hebraico' ? 'Dicionário Strong · Léxico Hebraico' : 'Dicionário Strong · Léxico Grego',
          summary: `Investigação lexical de ${lemma} solicitada a partir do Laboratório de Exegese.`,
          availabilityLabel: 'Via Laboratório de Exegese',
          iconName: language === 'hebraico' ? 'scroll' : 'lexicon',
          targetModuleId: target,
          contextNotes: [`Lema: ${lemma}`, `Strong: ${strongCode}`],
        });
        onOpenContextPanel();
      },
      openMorphology: (surfaceForm, strongCode) => {
        onNavigateModule('biblia-interlinear');
        onSelectTool({
          id: `exegese-morf-${strongCode}`,
          code: `camada:morfologia:${strongCode || surfaceForm}`,
          title: `${surfaceForm} (${strongCode})`,
          category: 'Bíblia Interlinear · Morfologia',
          summary: `Análise morfológica detalhada de "${surfaceForm}" solicitada pela Exegese.`,
          availabilityLabel: 'Via Laboratório de Exegese',
          iconName: 'sliders',
          targetModuleId: 'analise-morfologica',
          contextNotes: [`Forma original: ${surfaceForm}`, `Strong: ${strongCode}`],
        });
        onOpenContextPanel();
      },
      openSyntax: (reference) => {
        onNavigateModule('biblia-interlinear');
        onSelectTool({
          id: `exegese-sintaxe-${reference}`,
          code: 'camada:sintaxe',
          title: reference,
          category: 'Bíblia Interlinear · Sintaxe',
          summary: `Estrutura de orações e dependências de ${reference} aberta pelo Laboratório de Exegese.`,
          availabilityLabel: 'Via Laboratório de Exegese',
          iconName: 'git-fork',
          targetModuleId: 'biblia-interlinear',
          contextNotes: [`Passagem de origem: ${reference}`],
        });
        onOpenContextPanel();
      },
    }),
    [onNavigateModule, onOpenContextPanel, onSelectTool],
  );

  return (
    <div className="space-y-5">
      {/* Padrão revista Genealogias (22 dez 2026): barra escura,
          linha, manchete, linha e o assunto; margem ampla única.
          O painel do Workspace usa a variante enxuta da vista. */}
      <SumarioRevista
        rotulo="DALET | EXEGESE E HERMENÊUTICA"
        titulo="DALET | EXEGESE E HERMENÊUTICA"
        chamada="Uma bancada só para a passagem: investigação em 7 etapas, método e interpretação em camadas, sem preencher o mesmo contexto duas vezes."
        itens={[
          { id: 'lab-exegese-passagem', rotulo: 'Passagem e roteiro' },
          { id: 'lab-exegese-texto', rotulo: '01 · Texto bíblico' },
          { id: 'lab-exegese-observacao', rotulo: '02 · Observação' },
          { id: 'lab-exegese-contexto', rotulo: '03 · Contexto' },
          { id: 'lab-exegese-linguistica', rotulo: '04 · Investigação linguística' },
          { id: 'lab-exegese-interpretacao', rotulo: '05 · Interpretação' },
          { id: 'lab-exegese-relacoes', rotulo: '06 · Relações bíblicas' },
          { id: 'lab-exegese-conclusao', rotulo: '07 · Conclusão e fontes' },
          { id: 'lab-exegese-assistencia', rotulo: 'Assistência metodológica de IA' },
        ]}
      />
      {incomingContext && (
        <StudyContextBanner
          context={incomingContext}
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
              availabilityLabel: 'Retorno do Laboratório de Exegese',
              iconName: 'book',
              targetModuleId: 'leitura-biblica',
              contextNotes: [`Passagem: ${incomingContext.reference}`],
            });
          }}
          onDismiss={() => setIncomingContext(null)}
        />
      )}

      <ExegesisLabView
        books={books}
        provider={provider}
        hostBridge={hostBridge}
        initialBookId={incomingContext?.bookId ?? 'gen'}
        initialChapter={incomingContext?.chapter ?? 1}
        initialVerse={incomingContext?.verse ?? 1}
        initialTranslationId={incomingContext?.translationId}
        variante="pagina"
      />
    </div>
  );
}

const MetodoCamada = lazy(() =>
  import('../centro/MetodoExegeseCamada').then((m) => ({ default: m.MetodoExegeseConteudo })),
);
const InterpretacaoCamada = lazy(() =>
  import('../centro/InterpretacaoCamada').then((m) => ({
    default: m.InterpretacaoConteudo,
  })),
);

type CamadaExegese = 'investigacao' | 'metodo' | 'interpretacao';

/**
 * Bancada única Exegese e Hermenêutica: Investigação, Método e
 * Interpretação como camadas preguiçosas; só a aberta carrega.
 */
export default function LaboratorioExegeseModule(props: DaletModuleProps) {
  const [camada, setCamada] = usePersistedState<CamadaExegese>(
    'dalet-exegese-camada-v1',
    'investigacao',
    oneOf(['investigacao', 'metodo', 'interpretacao']),
  );
  const { selectedTool } = props;
  useEffect(() => {
    if (selectedTool?.targetModuleId !== 'laboratorio-exegese') return;
    if (selectedTool.code === 'camada:metodo') setCamada('metodo');
    else if (selectedTool.code === 'camada:interpretacao') setCamada('interpretacao');
    else if (selectedTool.code === 'camada:investigacao') setCamada('investigacao');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTool?.id]);
  return (
    <div className="mx-auto w-full min-w-0 max-w-[1440px] space-y-5 px-4 py-3 sm:px-5 sm:py-4 lg:px-6">
      <AbasBancada
        rotulo="Camadas da bancada Exegese e Hermenêutica"
        ativa={camada}
        onTrocar={setCamada}
        abas={[
          { id: 'investigacao', rotulo: 'Investigação' },
          { id: 'metodo', rotulo: 'Método' },
          { id: 'interpretacao', rotulo: 'Interpretação' },
        ]}
      />
      {camada === 'investigacao' ? (
        <InvestigacaoConteudo {...props} />
      ) : (
        <Suspense fallback={<p className="text-sm text-[var(--dalet-ink-muted)]">Carregando a camada…</p>}>
          {camada === 'metodo' ? (
            <MetodoCamada onTrocarCamada={setCamada} />
          ) : (
            <InterpretacaoCamada {...props} emBancada />
          )}
        </Suspense>
      )}
    </div>
  );
}
