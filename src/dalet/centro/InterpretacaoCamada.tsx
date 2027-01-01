import { useEffect, useMemo } from 'react';
import { abrirVersiculo } from '../core/destinos';
import { BIBLICAL_BOOKS } from '../data/biblicalBooks';
import { HermeneuticsLabView } from '../hermeneutics/HermeneuticsLabView';
import type {
  HermeneuticsBookOption,
  HermeneuticsHostBridge,
} from '../hermeneutics/contracts';
import { createHermeneuticsProvider } from '../hermeneutics/hermeneuticsProvider';
import type { DaletModuleProps } from '../types/navigation';
import { SumarioRevista } from '../ui';

/**
 * Interpretação (hermenêutica) como camada da bancada Exegese e
 * Hermenêutica (1 jan 2027): sem página própria duplicando a
 * bancada da mesma passagem.
 */
export function InterpretacaoConteudo({
  onSelectTool,
  onNavigateModule,
  onOpenContextPanel,
  emBancada = false,
}: DaletModuleProps & { emBancada?: boolean }) {
  const provider = useMemo(() => createHermeneuticsProvider(), []);

  const books = useMemo<HermeneuticsBookOption[]>(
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

  const hostBridge = useMemo<HermeneuticsHostBridge>(
    () => ({
      openVerseInReader: ({ bookId, bookName, chapter, verse }) => {
        onSelectTool({
          id: `herm-leitor-${bookName}-${chapter}-${verse}`,
          code: 'HRM-REF',
          title: `${bookName} ${chapter}:${verse}`,
          category: 'Laboratório de Hermenêutica',
          summary: `Leitura contextual de ${bookName} ${chapter}:${verse} acionada a partir do Laboratório de Hermenêutica.`,
          availabilityLabel: 'Via Laboratório de Hermenêutica',
          iconName: 'book',
          targetModuleId: 'leitura-biblica',
          contextNotes: [
            `Passagem selecionada: ${bookName} ${chapter}:${verse}`,
          ],
        });
        onOpenContextPanel();
        onNavigateModule('leitura-biblica', abrirVersiculo(bookId, chapter, verse));
      },
      openExegesisModule: (reference) => {
        onSelectTool({
          id: `herm-exegese-${reference}`,
          code: 'camada:investigacao',
          title: reference,
          category: 'Laboratório de Exegese',
          summary: `Investigação exegética de ${reference} aberta a partir da Hermenêutica.`,
          availabilityLabel: 'Via Laboratório de Hermenêutica',
          iconName: 'compass',
          targetModuleId: 'laboratorio-exegese',
          contextNotes: [`Passagem de origem: ${reference}`],
        });
        onOpenContextPanel();
        onNavigateModule('laboratorio-exegese');
      },
    }),
    [onNavigateModule, onOpenContextPanel, onSelectTool],
  );

  return (
    <div className="space-y-5">
      {/* Padrão revista Genealogias (22 dez 2026): barra escura,
          linha, manchete, linha e o assunto; margem ampla única. */}
      {!emBancada && (
      <SumarioRevista
        rotulo="DALET | LABORATÓRIO DE HERMENÊUTICA"
        titulo="DALET | LABORATÓRIO DE HERMENÊUTICA"
        chamada="Área de investigação interpretativa estruturada para examinar contextos, gênero literário, linguagem figurada, relações AT/NT, escolas históricas e distinguir o que o texto afirma, o que pode ser inferido, o que é teologia e o que permanece controverso."
        itens={[
          { id: 'lab-hermeneutica-passagem', rotulo: 'Passagem e investigação' },
          { id: 'lab-hermeneutica-contextos', rotulo: '01 · Contextos e gênero literário' },
          { id: 'lab-hermeneutica-recursos', rotulo: '02 · Recursos expressivos e proféticos' },
          { id: 'lab-hermeneutica-relacoes', rotulo: '03 · Relações intertestamentárias' },
          { id: 'lab-hermeneutica-historia', rotulo: '04 · História da interpretação e escolas' },
          { id: 'lab-hermeneutica-investigacao', rotulo: '05 · Investigação e distinção epistêmica' },
          { id: 'lab-hermeneutica-conclusoes', rotulo: '06 · Registro de conclusões' },
          { id: 'lab-hermeneutica-assistencia', rotulo: 'Assistência metodológica de IA' },
        ]}
      />
      )}
      <HermeneuticsLabView
        books={books}
        provider={provider}
        hostBridge={hostBridge}
        initialBookId="psa"
        initialChapter={23}
        initialVerse={1}
      />
    </div>
  );
}
