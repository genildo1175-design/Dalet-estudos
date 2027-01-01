import { Suspense, lazy, useEffect, useMemo } from 'react';
import { AbasBancada } from '../centro/AbasBancada';
import { oneOf, usePersistedState } from '../core/usePersistedState';
import { abrirVersiculo } from '../core/destinos';
import { ConcordanceView } from '../concordance/ConcordanceView';
import type {
  ConcordanceBookOption,
  ConcordanceHostBridge,
} from '../concordance/contracts';
import { createSupabaseConcordanceProvider } from '../concordance/supabaseProvider';
import { BIBLICAL_BOOKS } from '../data/biblicalBooks';
import type { DaletModuleProps } from '../types/navigation';

/**
 * Adaptador fino que conecta o micronúcleo independente de Concordância Bíblica
 * aos contratos de navegação da plataforma, sem acoplamento direto a outros módulos.
 */
function OcorrenciasConteudo({
  onSelectTool,
  onNavigateModule,
  onOpenContextPanel,
  initialDestino,
  selectedTool,
}: DaletModuleProps) {
  const provider = useMemo(() => createSupabaseConcordanceProvider(), []);

  const books = useMemo<ConcordanceBookOption[]>(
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

  const hostBridge = useMemo<ConcordanceHostBridge>(
    () => ({
      openVerseInReader: ({ bookId, bookName, chapter, verse, strongCodes }) => {
        onSelectTool({
          id: `concordancia-leitor-${bookName}-${chapter}-${verse}`,
          code: 'CONC-REF',
          title: `${bookName} ${chapter}:${verse}`,
          category: 'Concordância Bíblica',
          summary: `Passagem aberta a partir da Concordância Bíblica para leitura integral em ${bookName} ${chapter}:${verse}.`,
          availabilityLabel: 'Via Concordância',
          iconName: 'book',
          targetModuleId: 'leitura-biblica',
          contextNotes: [
            `Referência localizada: ${bookName} ${chapter}:${verse}`,
            strongCodes.length > 0
              ? `Códigos Strong associados: ${strongCodes.join(', ')}`
              : 'Sem códigos Strong adicionais selecionados.',
          ],
        });
        onOpenContextPanel();
        onNavigateModule('leitura-biblica', abrirVersiculo(bookId, chapter, verse));
      },
      openStrongEntry: (strongCode, contextReference) => {
        onSelectTool({
          id: `concordancia-strong-${strongCode}`,
          code: strongCode,
          title: `Strong ${strongCode}`,
          category: 'Dicionário Strong',
          summary: `Verbete ${strongCode} acionado a partir da ocorrência em ${contextReference}.`,
          availabilityLabel: 'Via Concordância',
          iconName: 'book-marked',
          targetModuleId: 'dicionario-strong',
          contextNotes: [
            `Código Strong: ${strongCode}`,
            `Ocorrência de origem: ${contextReference}`,
          ],
        });
        onOpenContextPanel();
        onNavigateModule('dicionario-strong');
      },
    }),
    [onNavigateModule, onOpenContextPanel, onSelectTool],
  );

  // Termo pedido por outra tela abre já buscado (defeito corrigido
  // em 1 jan 2027: o botão Concordância abria a página vazia).
  const termoInicial =
    initialDestino?.tipo === 'busca'
      ? initialDestino.termo
      : selectedTool?.targetModuleId === 'concordancia-biblica' &&
          selectedTool.code &&
          !selectedTool.code.startsWith('camada:')
        ? selectedTool.code
        : undefined;
  const strongInicial =
    termoInicial && /^[HG]\d+$/i.test(termoInicial.trim())
      ? termoInicial.trim().toUpperCase()
      : undefined;
  return (
    <ConcordanceView
      key={termoInicial ?? 'sem-termo'}
      books={books}
      provider={provider}
      hostBridge={hostBridge}
      pageSize={20}
      aberturaRevista
      initialTerm={strongInicial ? undefined : termoInicial}
      initialStrongFilter={strongInicial}
    />
  );
}

const PesquisaCamada = lazy(() =>
  import('../centro/PesquisaCamada').then((m) => ({ default: m.PesquisaConteudo })),
);

type CamadaConcordancia = 'ocorrencias' | 'pesquisa';

/**
 * Bancada única Concordância e Pesquisa (1 jan 2027): ocorrências e
 * pesquisa avançada com filtros na mesma bancada, sem duas páginas
 * sobre a mesma base.
 */
export default function ConcordanciaBiblicaModule(props: DaletModuleProps) {
  const [camada, setCamada] = usePersistedState<CamadaConcordancia>(
    'dalet-concordancia-camada-v1',
    'ocorrencias',
    oneOf(['ocorrencias', 'pesquisa']),
  );
  const { selectedTool } = props;
  useEffect(() => {
    if (selectedTool?.targetModuleId !== 'concordancia-biblica') return;
    if (selectedTool.code === 'camada:pesquisa') setCamada('pesquisa');
    else if (selectedTool.code === 'camada:ocorrencias') setCamada('ocorrencias');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTool?.id]);
  return (
    <div className="mx-auto w-full min-w-0 max-w-[1440px] space-y-5 px-4 py-3 sm:px-5 sm:py-4 lg:px-6">
      <AbasBancada
        rotulo="Camadas da bancada Concordância e Pesquisa"
        ativa={camada}
        onTrocar={setCamada}
        abas={[
          { id: 'ocorrencias', rotulo: 'Ocorrências' },
          { id: 'pesquisa', rotulo: 'Pesquisa avançada' },
        ]}
      />
      {camada === 'ocorrencias' ? (
        <OcorrenciasConteudo {...props} />
      ) : (
        <Suspense fallback={<p className="text-sm text-[var(--dalet-ink-muted)]">Carregando a camada…</p>}>
          <PesquisaCamada {...props} emBancada />
        </Suspense>
      )}
    </div>
  );
}
