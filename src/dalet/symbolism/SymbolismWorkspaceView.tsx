import { useEffect, useRef, useState } from 'react';
import type { DaletDestino } from '../core/destinos';
import { oneOf, usePersistedState } from '../core/usePersistedState';
import { DaletBottomSheet } from '../ui/DaletBottomSheet';
import { SymbolConnectionNetwork } from './SymbolConnectionNetwork';
import { SymbolDossierPanel } from './SymbolDossierPanel';
import { getSymbolById } from './symbolismProvider';
import type {
  BiblicalSymbolEntry,
  SymbolCategoryId,
  SymbolismDataProvider,
  SymbolismDatasetSlice,
  SymbolismHostBridge,
} from './contracts';

interface SymbolismWorkspaceViewProps {
  provider: SymbolismDataProvider;
  hostBridge: SymbolismHostBridge;
  /** Pedido da busca universal: abrir o item exato (ver buscaTipos.ts). */
  initialDestino?: DaletDestino | null;
  destinoRequestNonce?: number;
}

type SymbolismViewMode = 'rede' | 'catalogo' | 'interpretacoes';

const QUICK_NUMBERS = ['1', '3', '7', '10', '12', '40', '70', '666'];

export function SymbolismWorkspaceView({
  provider,
  hostBridge,
  initialDestino,
  destinoRequestNonce,
}: SymbolismWorkspaceViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [numberQuery, setNumberQuery] = useState('');
  const [category, setCategory] = useState<SymbolCategoryId>('todas');
  const [viewMode, setViewMode] = usePersistedState<SymbolismViewMode>(
    'dalet-simbolismo-vista-v1',
    'rede',
    oneOf(['rede', 'catalogo', 'interpretacoes']),
  );
  const [dataset, setDataset] = useState<SymbolismDatasetSlice | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSymbol, setSelectedSymbol] =
    useState<BiblicalSymbolEntry | null>(null);
  const [symbolSheetOpen, setSymbolSheetOpen] = useState(false);
  // Alvo da busca universal: a recarga não pode substituí-lo.
  const buscaAlvoRef = useRef<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);

    provider
      .loadSymbolismData({ searchQuery, numberQuery, category })
      .then((slice) => {
        if (!active) return;
        setDataset(slice);
        setSelectedSymbol((prev) => {
          if (prev && prev.id === buscaAlvoRef.current) return prev;
          if (prev && slice.items.some((item) => item.id === prev.id)) {
            return slice.items.find((item) => item.id === prev.id) ?? prev;
          }
          return slice.items[0] ?? null;
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [provider, searchQuery, numberQuery, category]);

  const handleSelectSymbol = (symbol: BiblicalSymbolEntry) => {
    const resolved = getSymbolById(symbol.id) ?? symbol;
    setSelectedSymbol(resolved);
    setSymbolSheetOpen(true);
  };

  // Busca universal: `simbolo:<id>` abre o dossiê exato do símbolo.
  useEffect(() => {
    if (initialDestino?.tipo !== 'simbolo') return;
    const id = initialDestino.id;
    const alvo = getSymbolById(id);
    if (!alvo) return;
    buscaAlvoRef.current = id;
    setSearchQuery('');
    setNumberQuery('');
    setCategory('todas');
    handleSelectSymbol(alvo);
  }, [initialDestino, destinoRequestNonce]);

  const items = dataset?.items ?? [];
  const allCategories = dataset?.allCategories ?? [];

  return (
    <div className="mx-auto max-w-[1440px] space-y-5 px-4 py-6 sm:px-6 lg:px-8">
      {/* Cabeçalho do micronúcleo */}
      <header className="rounded-xl border border-[#E5E3DC] bg-white p-5 sm:p-6 dark:border-[#323B36] dark:bg-[#1D2320]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A6843E] dark:text-[#DFB85C]">
              Investigação simbólica, numérica e tipológica
            </p>
            <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-[#1E241C] dark:text-[#F0EDE4]">
              Simbolismo e Tipologia Bíblica
            </h1>
            <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">
              Investigação de símbolos, imagens, números e padrões de Gênesis até Apocalipse —
              distinguindo simbolismo explicitamente identificado pelo texto, padrões interpretativos
              e especulações, sem atribuir significado simbólico fixo a toda ocorrência.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setViewMode('rede')}
              className={`whitespace-nowrap shrink-0 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === 'rede'
                  ? 'border-[#2C3B24] bg-[#2C3B24] text-white dark:border-[#6BC2B2] dark:bg-[#6BC2B2] dark:text-[#131715]'
                  : 'border-[#DCD8CD] bg-[#FAF9F5] text-[#2C3B24] hover:border-[#A6843E] dark:border-[#3A453F] dark:bg-[#242B27] dark:text-[#C2C7C0] dark:hover:border-[#DFB85C]'
              }`}
            >
              Rede Visual &amp; Arco Gênesis–Apocalipse
            </button>
            <button
              type="button"
              onClick={() => setViewMode('catalogo')}
              className={`whitespace-nowrap shrink-0 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === 'catalogo'
                  ? 'border-[#1A524F] bg-[#1A524F] text-white dark:border-[#6BC2B2] dark:bg-[#6BC2B2] dark:text-[#131715]'
                  : 'border-[#DCD8CD] bg-[#FAF9F5] text-[#1A524F] hover:border-[#1A524F] dark:border-[#3A453F] dark:bg-[#242B27] dark:text-[#82D0C2] dark:hover:border-[#6BC2B2]'
              }`}
            >
              Catálogo &amp; Paralelos ({items.length})
            </button>
            <button
              type="button"
              onClick={() => setViewMode('interpretacoes')}
              className={`whitespace-nowrap shrink-0 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === 'interpretacoes'
                  ? 'border-[#A6843E] bg-[#A6843E] text-white dark:border-[#DFB85C] dark:bg-[#DFB85C] dark:text-[#141816]'
                  : 'border-[#DCD8CD] bg-[#FAF9F5] text-[#8C6D2E] hover:border-[#A6843E] dark:border-[#3A453F] dark:bg-[#242B27] dark:text-[#DFB85C] dark:hover:border-[#DFB85C]'
              }`}
            >
              Critério Epistêmico &amp; Leituras
            </button>
          </div>
        </div>

        {/* Pesquisa dupla: símbolo/termo + número bíblico */}
        <div className="mt-5 grid grid-cols-1 gap-3 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <label
              htmlFor="symbol-search-input"
              className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#52564E] dark:text-[#C2C7C0]"
            >
              Pesquisa por símbolo, palavra ou livro
            </label>
            <div className="mt-1.5 flex items-center gap-2">
              <input
                id="symbol-search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Ex.: luz, cordeiro, serpente, tabernáculo, Hebreus, Apocalipse..."
                className="w-full rounded-lg border border-[#DCD8CD] bg-[#FAF9F5] px-3.5 py-2.5 text-sm text-[#1E241C] placeholder:text-[#8A8D84] focus:border-[#1A524F] focus:bg-white focus:outline-none dark:border-[#424E47] dark:bg-[#161B18] dark:text-[#F0EDE4] dark:placeholder:text-[#8A948D] dark:focus:border-[#6BC2B2] dark:focus:bg-[#1D2320]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="whitespace-nowrap shrink-0 rounded-lg border border-[#DCD8CD] bg-white px-3 py-2.5 text-xs font-medium text-[#52564E] hover:border-[#1E241C] cursor-pointer dark:border-[#424E47] dark:bg-[#242B27] dark:text-[#C2C7C0] dark:hover:border-[#6BC2B2]"
                >
                  Limpar
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-6">
            <label
              htmlFor="number-search-input"
              className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#52564E] dark:text-[#C2C7C0]"
            >
              Pesquisa por número bíblico
            </label>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <input
                id="number-search-input"
                type="text"
                inputMode="numeric"
                value={numberQuery}
                onChange={(e) => setNumberQuery(e.target.value)}
                placeholder="Ex.: 7, 12, 40, 666"
                className="w-40 rounded-lg border border-[#DCD8CD] bg-[#FAF9F5] px-3 py-2 font-mono text-sm tabular-nums text-[#1E241C] placeholder:text-[#8A8D84] focus:border-[#1A524F] focus:bg-white focus:outline-none dark:border-[#424E47] dark:bg-[#161B18] dark:text-[#F0EDE4] dark:placeholder:text-[#8A948D] dark:focus:border-[#6BC2B2] dark:focus:bg-[#1D2320]"
              />
              <div className="flex flex-wrap gap-1.5">
                {QUICK_NUMBERS.map((num) => {
                  const active = numberQuery.trim() === num;
                  return (
                    <button
                      key={num}
                      type="button"
                      onClick={() =>
                        setNumberQuery((prev) => (prev.trim() === num ? '' : num))
                      }
                      className={`whitespace-nowrap rounded-md border px-2.5 py-1.5 font-mono text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                        active
                          ? 'border-[#1A524F] bg-[#1A524F] text-white dark:border-[#6BC2B2] dark:bg-[#6BC2B2] dark:text-[#131715]'
                          : 'border-[#DCD8CD] bg-[#FAF9F5] text-[#2C3B24] hover:border-[#1A524F] dark:border-[#3A453F] dark:bg-[#242B27] dark:text-[#82D0C2] dark:hover:border-[#6BC2B2]'
                      }`}
                    >
                      {num}
                    </button>
                  );
                })}
                {numberQuery && (
                  <button
                    type="button"
                    onClick={() => setNumberQuery('')}
                    className="whitespace-nowrap rounded-md border border-[#DCD8CD] bg-white px-2.5 py-1.5 text-xs font-medium text-[#52564E] hover:border-[#1E241C] cursor-pointer dark:border-[#424E47] dark:bg-[#242B27] dark:text-[#C2C7C0] dark:hover:border-[#6BC2B2]"
                  >
                    Limpar
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Filtro das 17 categorias */}
        <div className="mt-4 border-t border-[#ECE8DD] pt-4 dark:border-[#323B36]">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#52564E] dark:text-[#C2C7C0]">
              Categorias Investigadas (17 eixos)
            </span>
            <span className="font-mono text-xs tabular-nums text-[#787B72] dark:text-[#9AA39C]">
              {items.length} registro{items.length === 1 ? '' : 's'}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setCategory('todas')}
              className={`whitespace-nowrap rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                category === 'todas'
                  ? 'border-[#2C3B24] bg-[#2C3B24] text-white dark:border-[#6BC2B2] dark:bg-[#6BC2B2] dark:text-[#131715]'
                  : 'border-[#DCD8CD] bg-[#FAF9F5] text-[#383C34] hover:border-[#A6843E] dark:border-[#3A453F] dark:bg-[#242B27] dark:text-[#C2C7C0] dark:hover:border-[#DFB85C]'
              }`}
            >
              Todas as 17 Categorias
            </button>
            {allCategories.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`whitespace-nowrap rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'border-[#1A524F] bg-[#1A524F] text-white dark:border-[#6BC2B2] dark:bg-[#6BC2B2] dark:text-[#131715]'
                      : 'border-[#DCD8CD] bg-[#FAF9F5] text-[#383C34] hover:border-[#1A524F] dark:border-[#3A453F] dark:bg-[#242B27] dark:text-[#C2C7C0] dark:hover:border-[#6BC2B2]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {dataset?.notice && (
          <p className="mt-3 text-xs text-[#6B6F66] dark:text-[#9AA39C]">{dataset.notice}</p>
        )}
      </header>

      {/* Corpo principal em largura ampla (ficha abre em Bottom Sheet) */}
      <div className="space-y-5">
        <div className="space-y-5">
          {/* Seletor rápido horizontal quando na visualização de Rede */}
          {items.length > 0 && viewMode === 'rede' && (
            <section className="rounded-xl border border-[#E5E3DC] bg-white p-4 dark:border-[#323B36] dark:bg-[#1D2320]">
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#2C3B24] dark:text-[#82D0C2]">
                  Símbolos e Números Filtrados
                </h2>
                <span className="text-xs text-[#6B6F66] dark:text-[#9AA39C]">
                  Selecione para atualizar a rede e a ficha
                </span>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {items.map((item) => {
                  const isSelected = selectedSymbol?.id === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectSymbol(item)}
                      className={`rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-[#2C3B24] bg-[#F3F6F1] dark:border-[#6BC2B2] dark:bg-[#23322D]'
                          : 'border-[#E5E3DC] bg-[#FCFAF6] hover:border-[#A6843E] dark:border-[#323B36] dark:bg-[#242B27] dark:hover:border-[#DFB85C]'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#A6843E] dark:text-[#DFB85C]">
                          {item.categoryLabel}
                        </span>
                        <span className="font-mono text-[11px] tabular-nums text-[#787B72] dark:text-[#9AA39C]">
                          {item.occurrences.length} passagens
                        </span>
                      </div>
                      <p className="mt-0.5 font-serif text-base font-semibold text-[#1E241C] dark:text-[#F0EDE4]">
                        {item.title}
                      </p>
                      <p className="mt-1 line-clamp-2 text-xs text-[#52564E] dark:text-[#C2C7C0]">
                        {item.summary}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {loading ? (
            <div className="rounded-xl border border-[#E5E3DC] bg-white p-8 text-center text-sm text-[#52564E] dark:border-[#323B36] dark:bg-[#1D2320] dark:text-[#C2C7C0]">
              Carregando catálogo simbólico e tipológico sob demanda...
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-xl border border-[#E5E3DC] bg-white p-8 text-center dark:border-[#323B36] dark:bg-[#1D2320]">
              <p className="font-serif text-lg font-semibold text-[#1E241C] dark:text-[#F0EDE4]">
                Nenhum símbolo ou número encontrado para os filtros atuais.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setNumberQuery('');
                  setCategory('todas');
                }}
                className="mt-3 rounded-lg border border-[#1A524F] bg-[#1A524F] px-4 py-2 text-xs font-semibold text-white cursor-pointer dark:border-[#6BC2B2] dark:bg-[#6BC2B2] dark:text-[#131715]"
              >
                Restaurar todas as 17 categorias
              </button>
            </div>
          ) : viewMode === 'rede' ? (
            <SymbolConnectionNetwork
              entry={selectedSymbol}
              onSelectSymbol={handleSelectSymbol}
              hostBridge={hostBridge}
            />
          ) : viewMode === 'catalogo' ? (
            <section className="space-y-3">
              {items.map((item) => {
                const isSelected = selectedSymbol?.id === item.id;
                return (
                  <article
                    key={item.id}
                    className={`rounded-xl border bg-white p-5 transition-colors dark:bg-[#1D2320] ${
                      isSelected ? 'border-[#2C3B24] dark:border-[#6BC2B2]' : 'border-[#E5E3DC] dark:border-[#323B36]'
                    }`}
                  >
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A6843E] dark:text-[#DFB85C]">
                          {item.categoryLabel}
                        </span>
                        <h2 className="mt-0.5 font-serif text-2xl font-semibold text-[#1E241C] dark:text-[#F0EDE4]">
                          {item.title}
                        </h2>
                        <p className="mt-0.5 font-mono text-xs text-[#6B6F66] dark:text-[#9AA39C]">
                          {item.hebrewAndGreekTerms}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSelectSymbol(item)}
                        className={`whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                          isSelected
                            ? 'border-[#2C3B24] bg-[#2C3B24] text-white dark:border-[#6BC2B2] dark:bg-[#6BC2B2] dark:text-[#131715]'
                            : 'border-[#DCD8CD] bg-[#FAF9F5] text-[#2C3B24] hover:border-[#A6843E] dark:border-[#3A453F] dark:bg-[#242B27] dark:text-[#82D0C2] dark:hover:border-[#DFB85C]'
                        }`}
                      >
                        {isSelected ? 'Ficha Aberta' : 'Abrir Ficha & Rede'}
                      </button>
                    </div>

                    <p className="mt-2.5 text-sm leading-relaxed text-[#383C34] dark:text-[#D5DAD2]">
                      {item.summary}
                    </p>

                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <div className="rounded-lg border border-[#D4E2DC] bg-[#F4F9F6] p-2.5 dark:border-[#314A43] dark:bg-[#192824]">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#1A524F] dark:text-[#6BC2B2]">
                          Explícito no Texto
                        </p>
                        <p className="mt-1 line-clamp-3 text-xs text-[#25312D] dark:text-[#CDE0D9]">
                          {item.explicitTextualSymbolism}
                        </p>
                      </div>
                      <div className="rounded-lg border border-[#E4D5CF] bg-[#FCF7F5] p-2.5 dark:border-[#5D362E] dark:bg-[#2B1B19]">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#844332] dark:text-[#F09B8C]">
                          Especulações e Limites
                        </p>
                        <p className="mt-1 line-clamp-3 text-xs text-[#412E28] dark:text-[#E8CAC2]">
                          {item.speculationsAndLimits}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {item.bookParallels.map((p) => (
                        <span
                          key={p}
                          className="rounded-md border border-[#E5E3DC] bg-[#FAF9F5] px-2 py-1 text-[11px] text-[#383C34] dark:border-[#3A453F] dark:bg-[#242B27] dark:text-[#C2C7C0]"
                        >
                          {p}
                        </span>
                      ))}
                    </div>
                  </article>
                );
              })}
            </section>
          ) : (
            <section className="rounded-xl border border-[#E5E3DC] bg-white p-5 space-y-4 dark:border-[#323B36] dark:bg-[#1D2320]">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A6843E] dark:text-[#DFB85C]">
                  Controle Metodológico
                </p>
                <h2 className="mt-1 font-serif text-2xl font-semibold text-[#1E241C] dark:text-[#F0EDE4]">
                  Distinção entre Texto Explícito, Padrões e Especulação
                </h2>
                <p className="mt-1 text-sm text-[#52564E] dark:text-[#C2C7C0]">
                  Comparação direta dos três níveis epistêmicos para evitar alegorização arbitrária ou numerologia sem base contextual.
                </p>
              </div>

              <div className="space-y-3">
                {items.map((item) => {
                  const isSelected = selectedSymbol?.id === item.id;
                  return (
                    <div
                      key={item.id}
                      onClick={() => handleSelectSymbol(item)}
                      className={`cursor-pointer rounded-xl border p-4 transition-colors ${
                        isSelected
                          ? 'border-[#2C3B24] bg-[#F7F9F5] dark:border-[#6BC2B2] dark:bg-[#23322D]'
                          : 'border-[#E5E3DC] bg-[#FCFAF6] hover:border-[#A6843E] dark:border-[#323B36] dark:bg-[#242B27] dark:hover:border-[#DFB85C]'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-serif text-lg font-semibold text-[#1E241C] dark:text-[#F0EDE4]">
                          {item.title}
                        </h3>
                        <span className="text-[11px] font-semibold text-[#A6843E] dark:text-[#DFB85C]">
                          {item.categoryLabel}
                        </span>
                      </div>

                      <div className="mt-2.5 grid grid-cols-1 gap-2.5 md:grid-cols-3">
                        <div className="rounded-lg border border-[#D4E2DC] bg-white p-2.5 text-xs dark:border-[#314A43] dark:bg-[#19221E]">
                          <p className="font-semibold text-[#1A524F] dark:text-[#6BC2B2]">
                            Texto Explícito
                          </p>
                          <p className="mt-1 leading-relaxed text-[#383C34] dark:text-[#D5DAD2]">
                            {item.explicitTextualSymbolism}
                          </p>
                        </div>
                        <div className="rounded-lg border border-[#E5DEC9] bg-white p-2.5 text-xs dark:border-[#594722] dark:bg-[#211D15]">
                          <p className="font-semibold text-[#8F6C24] dark:text-[#DFB85C]">
                            Padrões e Tipologia
                          </p>
                          <p className="mt-1 leading-relaxed text-[#383C34] dark:text-[#E5DCC4]">
                            {item.interpretivePatterns}
                          </p>
                        </div>
                        <div className="rounded-lg border border-[#E4D5CF] bg-white p-2.5 text-xs dark:border-[#5D362E] dark:bg-[#261A18]">
                          <p className="font-semibold text-[#844332] dark:text-[#F09B8C]">
                            Especulações e Uso Literal
                          </p>
                          <p className="mt-1 leading-relaxed text-[#383C34] dark:text-[#E6CECA]">
                            {item.speculationsAndLimits}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>

        {/* Bottom Sheet da ficha simbólica e tipológica */}
        <DaletBottomSheet
          isOpen={symbolSheetOpen && Boolean(selectedSymbol)}
          onClose={() => setSymbolSheetOpen(false)}
          size="xl"
          subtitle={selectedSymbol?.categoryLabel}
          title={selectedSymbol?.title}
          ariaLabel="Ficha simbólica e tipológica"
          contentClassName="p-4 sm:p-5"
        >
          <SymbolDossierPanel
            entry={selectedSymbol}
            onSelectSymbol={handleSelectSymbol}
            hostBridge={hostBridge}
          />
        </DaletBottomSheet>
      </div>
    </div>
  );
}
