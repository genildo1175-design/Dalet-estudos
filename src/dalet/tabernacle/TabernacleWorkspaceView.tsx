import { useEffect, useRef, useState } from 'react';
import type { DaletDestino } from '../core/destinos';
import { SanctuaryElementDossierPanel } from './SanctuaryElementDossierPanel';
import { TabernacleFloorplanDiagram } from './TabernacleFloorplanDiagram';
import { TabernaculoAnimado } from './TabernaculoAnimado';
import {
  ConstructionHistoryTimeline,
  TempleComparisonTable,
} from './TempleComparisonAndHistoryView';
import { getElementById } from './tabernacleProvider';
import type {
  SanctuaryElementCategory,
  SanctuaryElementEntry,
  TabernacleDataProvider,
  TabernacleDatasetSlice,
  TabernacleHostBridge,
} from './contracts';

interface TabernacleWorkspaceViewProps {
  provider: TabernacleDataProvider;
  hostBridge: TabernacleHostBridge;
  /** Pedido da busca universal: abrir o item exato (ver buscaTipos.ts). */
  initialDestino?: DaletDestino | null;
  destinoRequestNonce?: number;
}

type TabernacleViewMode = 'planta' | 'comparacao' | 'historico';

const CATEGORY_FILTERS: { id: SanctuaryElementCategory; label: string }[] = [
  { id: 'todas', label: 'Todos' },
  { id: 'ambientes', label: 'Ambientes e Véu' },
  { id: 'objetos', label: 'Objetos Sagrados' },
  { id: 'templos', label: 'Templos Históricos' },
];

export function TabernacleWorkspaceView({
  provider,
  hostBridge,
  initialDestino,
  destinoRequestNonce,
}: TabernacleWorkspaceViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState<SanctuaryElementCategory>('todas');
  const [viewMode, setViewMode] = useState<TabernacleViewMode>('planta');
  const [dataset, setDataset] = useState<TabernacleDatasetSlice | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedElement, setSelectedElement] =
    useState<SanctuaryElementEntry | null>(null);
  const detalheRef = useRef<HTMLDivElement | null>(null);
  const rolarAoDetalhe = () =>
    requestAnimationFrame(() =>
      detalheRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
    );
  // Alvo da busca universal: a recarga não pode substituí-lo.
  const buscaAlvoRef = useRef<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);

    provider
      .loadTabernacleData({ searchQuery, category })
      .then((slice) => {
        if (!active) return;
        setDataset(slice);
        setSelectedElement((prev) => {
          if (prev && prev.id === buscaAlvoRef.current) return prev;
          if (prev && slice.elements.some((el) => el.id === prev.id)) {
            return slice.elements.find((el) => el.id === prev.id) ?? prev;
          }
          return slice.elements[0] ?? null;
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [provider, searchQuery, category]);

  const handleSelectElementById = (id: string) => {
    const found =
      dataset?.elements.find((el) => el.id === id) ?? getElementById(id);
    if (found) {
      setSelectedElement(found);
      rolarAoDetalhe();
    }
  };

  // Busca universal: `elemento:<id>` abre o dossiê exato do elemento.
  useEffect(() => {
    if (initialDestino?.tipo !== 'elemento') return;
    const id = initialDestino.id;
    const alvo = getElementById(id);
    if (!alvo) return;
    buscaAlvoRef.current = id;
    setSearchQuery('');
    setCategory('todas');
    setSelectedElement(alvo);
    rolarAoDetalhe();
  }, [initialDestino, destinoRequestNonce]);

  const elements = dataset?.elements ?? [];
  // Leve por camadas: só a imagem do assunto aberto e a do próximo.
  useEffect(() => {
    if (!selectedElement || elements.length === 0) return;
    const idx = elements.findIndex((el) => el.id === selectedElement.id);
    const proximo = elements[(idx + 1) % elements.length];
    if (proximo?.didacticImageUrl) {
      const img = new Image();
      img.src = proximo.didacticImageUrl;
    }
  }, [selectedElement, elements]);
  const comparisons = dataset?.comparisons ?? [];
  const historyTimeline = dataset?.historyTimeline ?? [];

  // A animação abre a página (print da web de Genildo, 18 dez
  // 2026, 20:25): cena grande e livre na primeira tela, sem o
  // cabeçalho empurrando a imagem nem tarja preta comendo a
  // vista. Cabeçalho, busca, filtros e todas as informações
  // continuam logo abaixo, sem perder nada.
  const cabecalho = (
      <header className="rounded-xl border border-[#E5E3DC] bg-white p-5 sm:p-6 dark:border-[#323B36] dark:bg-[#1D2320]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A6843E] dark:text-[#DFB85C]">
              Arquitetura sagrada e história do culto
            </p>
            <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-[#1E241C] dark:text-[#F0EDE4]">
              Tabernáculo e Templo
            </h1>
            <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">
              Planta interativa, ambientes, mobiliário, medidas em côvados, materiais, função
              litúrgica e histórico dos templos bíblicos — distinguindo dados textuais, fontes
              arqueológicas e reconstruções didáticas hipotéticas.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setViewMode('planta')}
              className={`whitespace-nowrap shrink-0 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === 'planta'
                  ? 'border-[#2C3B24] bg-[#2C3B24] text-white dark:border-[#6BC2B2] dark:bg-[#6BC2B2] dark:text-[#131715]'
                  : 'border-[#DCD8CD] bg-[#FAF9F5] text-[#2C3B24] hover:border-[#A6843E] dark:border-[#3A453F] dark:bg-[#242B27] dark:text-[#C2C7C0] dark:hover:border-[#DFB85C]'
              }`}
            >
              Planta Interativa &amp; Elementos
            </button>
            <button
              type="button"
              onClick={() => setViewMode('comparacao')}
              className={`whitespace-nowrap shrink-0 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === 'comparacao'
                  ? 'border-[#1A524F] bg-[#1A524F] text-white dark:border-[#6BC2B2] dark:bg-[#6BC2B2] dark:text-[#131715]'
                  : 'border-[#DCD8CD] bg-[#FAF9F5] text-[#1A524F] hover:border-[#1A524F] dark:border-[#3A453F] dark:bg-[#242B27] dark:text-[#82D0C2] dark:hover:border-[#6BC2B2]'
              }`}
            >
              Comparação Tabernáculo vs. Templos
            </button>
            <button
              type="button"
              onClick={() => setViewMode('historico')}
              className={`whitespace-nowrap shrink-0 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === 'historico'
                  ? 'border-[#2C3B24] bg-[#2C3B24] text-white dark:border-[#6BC2B2] dark:bg-[#6BC2B2] dark:text-[#131715]'
                  : 'border-[#DCD8CD] bg-[#FAF9F5] text-[#2C3B24] hover:border-[#A6843E] dark:border-[#3A453F] dark:bg-[#242B27] dark:text-[#C2C7C0] dark:hover:border-[#DFB85C]'
              }`}
            >
              Histórico das Construções
            </button>
          </div>
        </div>

        {/* Barra de pesquisa e filtros */}
        <div className="mt-5 flex flex-col gap-3 border-t border-[#EFECE4] pt-4 lg:flex-row lg:items-center lg:justify-between dark:border-[#323B36]">
          <div className="relative w-full lg:max-w-md">
            <label htmlFor="tabernacle-search-input" className="sr-only">
              Pesquisar ambientes, objetos, materiais ou templos
            </label>
            <input
              id="tabernacle-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar Arca, Menorá, Véu, Acácia, Salomão, Herodes..."
              className="w-full rounded-lg border border-[#D9D5C9] bg-[#FAF9F5] px-3.5 py-2 text-sm text-[#1E241C] placeholder:text-[#8A8D84] focus:border-[#1A524F] focus:bg-white focus:outline-none dark:border-[#424E47] dark:bg-[#161B18] dark:text-[#F0EDE4] dark:placeholder:text-[#8A948D] dark:focus:border-[#6BC2B2] dark:focus:bg-[#1D2320]"
            />
          </div>

          <div
            className="flex flex-wrap gap-1.5"
            role="group"
            aria-label="Filtros por categoria de elemento"
          >
            {CATEGORY_FILTERS.map((item) => {
              const active = category === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCategory(item.id)}
                  className={`whitespace-nowrap shrink-0 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'border-[#1A524F] bg-[#1A524F] text-white dark:border-[#6BC2B2] dark:bg-[#6BC2B2] dark:text-[#131715]'
                      : 'border-[#E2DFD6] bg-white text-[#4A4E46] hover:border-[#A6843E] hover:text-[#1E241C] dark:border-[#3A453F] dark:bg-[#242B27] dark:text-[#C2C7C0] dark:hover:border-[#DFB85C] dark:hover:text-[#F0EDE4]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>
  );

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-4 px-4 py-3 sm:px-5 sm:py-4 lg:px-6">
      {viewMode === 'planta' && (
        <TabernaculoAnimado
          hostBridge={hostBridge}
          onSelectElementById={handleSelectElementById}
        />
      )}

      {cabecalho}

      {/* Conteúdo principal */}
      {loading && !dataset ? (
        <div className="rounded-xl border border-[#E5E3DC] bg-white p-10 text-center text-sm text-[#6B6F66] dark:border-[#323B36] dark:bg-[#1D2320] dark:text-[#9AA39C]">
          Carregando planta interativa e fichas do Tabernáculo e Templos...
        </div>
      ) : viewMode === 'comparacao' ? (
        <TempleComparisonTable rows={comparisons} />
      ) : viewMode === 'historico' ? (
        <ConstructionHistoryTimeline
          entries={historyTimeline}
          hostBridge={hostBridge}
        />
      ) : (
        <div className="min-w-0 space-y-5">
          <TabernacleFloorplanDiagram
            selectedElementId={selectedElement?.id ?? ''}
            onSelectElementById={handleSelectElementById}
          />

          {/* Catálogo estruturado dos 13 elementos */}
          <section
            aria-labelledby="catalogo-elementos-heading"
            className="rounded-xl border border-[#E5E3DC] bg-white p-5 space-y-4 dark:border-[#323B36] dark:bg-[#1D2320]"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A6843E] dark:text-[#DFB85C]">
                  Índice
                </p>
                <h2
                  id="catalogo-elementos-heading"
                  className="font-serif text-2xl font-semibold text-[#1E241C] dark:text-[#F0EDE4]"
                >
                  Ambientes, Mobiliário e Templos
                </h2>
              </div>
              <span className="text-xs text-[#6B6F66] dark:text-[#9AA39C]">
                Selecione qualquer item para abrir sua ficha explicativa
              </span>
            </div>

            {elements.length === 0 ? (
              <div className="rounded-lg border border-[#EFECE4] bg-[#FAF9F5] p-6 text-center text-sm text-[#52564E] dark:border-[#323B36] dark:bg-[#242B27] dark:text-[#C2C7C0]">
                Nenhum item corresponde aos filtros informados.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                {elements.map((item) => {
                  const active = selectedElement?.id === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSelectedElement(item);
                        rolarAoDetalhe();
                      }}
                        className={`flex flex-col overflow-hidden rounded-xl border text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-[#1A524F] bg-[#EEF6F5] dark:border-[#6BC2B2] dark:bg-[#1D312D]'
                            : 'border-[#E5E3DC] bg-[#FCFAF6] hover:border-[#A6843E] hover:bg-white dark:border-[#323B36] dark:bg-[#242B27] dark:hover:border-[#DFB85C] dark:hover:bg-[#29312D]'
                        }`}
                      >
                        {/* Imagem do próprio assunto no topo do card
                            (18 dez 2026, 21:04): miniatura leve,
                            preguiçosa, inteira na proporção 16:9 —
                            sem cortar rosto nem peça. */}
                        {item.cardImageUrl && (
                          <img
                            src={item.cardImageUrl}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            width={480}
                            height={270}
                            className="aspect-[16/9] w-full shrink-0 object-cover"
                          />
                        )}
                        <div className="flex flex-1 flex-col justify-between p-4">
                        <div>
                          <div className="flex items-baseline justify-between gap-2 text-xs text-[#6E7669] dark:text-[#9AA39C]">
                            <span>
                              <strong className="font-mono tabular-nums text-[#2C3B24] dark:text-[#82D0C2]">
                                {String(item.orderNumber).padStart(2, '0')}
                              </strong>{' '}
                              · {item.categoryLabel}
                            </span>
                            <span
                              dir="rtl"
                              className="font-serif text-sm text-[#1A524F] dark:text-[#6BC2B2]"
                            >
                              {item.hebrewTerm.split('/')[0].trim()}
                            </span>
                          </div>
                          <h3 className="mt-1 font-serif text-lg font-semibold text-[#1E241C] dark:text-[#F0EDE4]">
                            {item.name}
                          </h3>
                          <p className="mt-1 text-xs leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">
                            {item.liturgicalFunction}
                          </p>
                        </div>

                        <p className="mt-2.5 border-t border-[#ECE8DD] pt-2 text-[11px] font-mono tabular-nums leading-relaxed text-[#6B6F66] dark:border-[#3A453F] dark:text-[#9AA39C]">
                          {item.biblicalDimensions}
                        </p>
                        </div>
                      </button>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* Ficha do assunto na própria página (print de Genildo,
          18 dez 2026, 20:45): a gaveta por cima cortava o índice
          e os textos ao lado. Aqui nada fica por cima de nada:
          índice inteiro, ficha inteira, sem rolagem horizontal. */}
      {viewMode === 'planta' && selectedElement && (
        <div ref={detalheRef} className="min-w-0 scroll-mt-4">
          <SanctuaryElementDossierPanel
            element={selectedElement}
            hostBridge={hostBridge}
          />
          <div className="mt-3 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                const idx = elements.findIndex((el) => el.id === selectedElement.id);
                const anterior = elements[(idx - 1 + elements.length) % elements.length];
                if (anterior) { setSelectedElement(anterior); rolarAoDetalhe(); }
              }}
              className="rounded-lg border border-[#DCD8CD] bg-white px-3.5 py-2 text-xs font-semibold text-[#2C3B24] hover:border-[#A6843E] cursor-pointer dark:border-[#3A453F] dark:bg-[#242B27] dark:text-[#C2C7C0]"
            >
              ← Assunto anterior
            </button>
            <button
              type="button"
              onClick={() => {
                const idx = elements.findIndex((el) => el.id === selectedElement.id);
                const proximo = elements[(idx + 1) % elements.length];
                if (proximo) { setSelectedElement(proximo); rolarAoDetalhe(); }
              }}
              className="rounded-lg border border-[#DCD8CD] bg-white px-3.5 py-2 text-xs font-semibold text-[#2C3B24] hover:border-[#A6843E] cursor-pointer dark:border-[#3A453F] dark:bg-[#242B27] dark:text-[#C2C7C0]"
            >
              Próximo assunto →
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
