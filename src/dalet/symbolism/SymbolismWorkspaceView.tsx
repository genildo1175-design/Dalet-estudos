import { useEffect, useState } from 'react';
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
}

type SymbolismViewMode = 'rede' | 'catalogo' | 'interpretacoes';

const QUICK_NUMBERS = ['1', '3', '7', '10', '12', '40', '70', '666'];

export function SymbolismWorkspaceView({
  provider,
  hostBridge,
}: SymbolismWorkspaceViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [numberQuery, setNumberQuery] = useState('');
  const [category, setCategory] = useState<SymbolCategoryId>('todas');
  const [viewMode, setViewMode] = useState<SymbolismViewMode>('rede');
  const [dataset, setDataset] = useState<SymbolismDatasetSlice | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSymbol, setSelectedSymbol] =
    useState<BiblicalSymbolEntry | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);

    provider
      .loadSymbolismData({ searchQuery, numberQuery, category })
      .then((slice) => {
        if (!active) return;
        setDataset(slice);
        setSelectedSymbol((prev) => {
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
  };

  const items = dataset?.items ?? [];
  const allCategories = dataset?.allCategories ?? [];

  return (
    <div className="mx-auto max-w-[1440px] space-y-5 px-4 py-6 sm:px-6 lg:px-8">
      {/* Cabeçalho do micronúcleo */}
      <header className="rounded-xl border border-[#E5E3DC] bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A6843E]">
              Micronúcleo de Investigação Simbólica, Numérica &amp; Tipológica
            </p>
            <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-[#1E241C]">
              Simbolismo e Tipologia Bíblica
            </h1>
            <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-[#52564E]">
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
                  ? 'border-[#2C3B24] bg-[#2C3B24] text-white'
                  : 'border-[#DCD8CD] bg-[#FAF9F5] text-[#2C3B24] hover:border-[#A6843E]'
              }`}
            >
              Rede Visual &amp; Arco Gênesis–Apocalipse
            </button>
            <button
              type="button"
              onClick={() => setViewMode('catalogo')}
              className={`whitespace-nowrap shrink-0 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === 'catalogo'
                  ? 'border-[#1A524F] bg-[#1A524F] text-white'
                  : 'border-[#DCD8CD] bg-[#FAF9F5] text-[#1A524F] hover:border-[#1A524F]'
              }`}
            >
              Catálogo &amp; Paralelos ({items.length})
            </button>
            <button
              type="button"
              onClick={() => setViewMode('interpretacoes')}
              className={`whitespace-nowrap shrink-0 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === 'interpretacoes'
                  ? 'border-[#A6843E] bg-[#A6843E] text-white'
                  : 'border-[#DCD8CD] bg-[#FAF9F5] text-[#8C6D2E] hover:border-[#A6843E]'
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
              className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#52564E]"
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
                className="w-full rounded-lg border border-[#DCD8CD] bg-[#FAF9F5] px-3.5 py-2.5 text-sm text-[#1E241C] placeholder:text-[#8A8D84] focus:border-[#1A524F] focus:bg-white focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="whitespace-nowrap shrink-0 rounded-lg border border-[#DCD8CD] bg-white px-3 py-2.5 text-xs font-medium text-[#52564E] hover:border-[#1E241C] cursor-pointer"
                >
                  Limpar
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-6">
            <label
              htmlFor="number-search-input"
              className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#52564E]"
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
                className="w-40 rounded-lg border border-[#DCD8CD] bg-[#FAF9F5] px-3 py-2 font-mono text-sm tabular-nums text-[#1E241C] placeholder:text-[#8A8D84] focus:border-[#1A524F] focus:bg-white focus:outline-none"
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
                          ? 'border-[#1A524F] bg-[#1A524F] text-white'
                          : 'border-[#DCD8CD] bg-[#FAF9F5] text-[#2C3B24] hover:border-[#1A524F]'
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
                    className="whitespace-nowrap rounded-md border border-[#DCD8CD] bg-white px-2.5 py-1.5 text-xs font-medium text-[#52564E] hover:border-[#1E241C] cursor-pointer"
                  >
                    Limpar
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Filtro das 17 categorias */}
        <div className="mt-4 border-t border-[#ECE8DD] pt-4">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#52564E]">
              Categorias Investigadas (17 eixos)
            </span>
            <span className="font-mono text-xs tabular-nums text-[#787B72]">
              {items.length} registro{items.length === 1 ? '' : 's'}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setCategory('todas')}
              className={`whitespace-nowrap rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                category === 'todas'
                  ? 'border-[#2C3B24] bg-[#2C3B24] text-white'
                  : 'border-[#DCD8CD] bg-[#FAF9F5] text-[#383C34] hover:border-[#A6843E]'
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
                      ? 'border-[#1A524F] bg-[#1A524F] text-white'
                      : 'border-[#DCD8CD] bg-[#FAF9F5] text-[#383C34] hover:border-[#1A524F]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {dataset?.notice && (
          <p className="mt-3 text-xs text-[#6B6F66]">{dataset.notice}</p>
        )}
      </header>

      {/* Corpo principal em 2 colunas: área analítica + ficha lateral */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="space-y-5 xl:col-span-7">
          {/* Seletor rápido horizontal quando na visualização de Rede */}
          {items.length > 0 && viewMode === 'rede' && (
            <section className="rounded-xl border border-[#E5E3DC] bg-white p-4">
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#2C3B24]">
                  Símbolos e Números Filtrados
                </h2>
                <span className="text-xs text-[#6B6F66]">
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
                          ? 'border-[#2C3B24] bg-[#F3F6F1]'
                          : 'border-[#E5E3DC] bg-[#FCFAF6] hover:border-[#A6843E]'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#A6843E]">
                          {item.categoryLabel}
                        </span>
                        <span className="font-mono text-[11px] tabular-nums text-[#787B72]">
                          {item.occurrences.length} passagens
                        </span>
                      </div>
                      <p className="mt-0.5 font-serif text-base font-semibold text-[#1E241C]">
                        {item.title}
                      </p>
                      <p className="mt-1 line-clamp-2 text-xs text-[#52564E]">
                        {item.summary}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {loading ? (
            <div className="rounded-xl border border-[#E5E3DC] bg-white p-8 text-center text-sm text-[#52564E]">
              Carregando catálogo simbólico e tipológico sob demanda...
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-xl border border-[#E5E3DC] bg-white p-8 text-center">
              <p className="font-serif text-lg font-semibold text-[#1E241C]">
                Nenhum símbolo ou número encontrado para os filtros atuais.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setNumberQuery('');
                  setCategory('todas');
                }}
                className="mt-3 rounded-lg border border-[#1A524F] bg-[#1A524F] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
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
                    className={`rounded-xl border bg-white p-5 transition-colors ${
                      isSelected ? 'border-[#2C3B24]' : 'border-[#E5E3DC]'
                    }`}
                  >
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A6843E]">
                          {item.categoryLabel}
                        </span>
                        <h2 className="mt-0.5 font-serif text-2xl font-semibold text-[#1E241C]">
                          {item.title}
                        </h2>
                        <p className="mt-0.5 font-mono text-xs text-[#6B6F66]">
                          {item.hebrewAndGreekTerms}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSelectSymbol(item)}
                        className={`whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                          isSelected
                            ? 'border-[#2C3B24] bg-[#2C3B24] text-white'
                            : 'border-[#DCD8CD] bg-[#FAF9F5] text-[#2C3B24] hover:border-[#A6843E]'
                        }`}
                      >
                        {isSelected ? 'Ficha Aberta' : 'Abrir Ficha & Rede'}
                      </button>
                    </div>

                    <p className="mt-2.5 text-sm leading-relaxed text-[#383C34]">
                      {item.summary}
                    </p>

                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <div className="rounded-lg border border-[#D4E2DC] bg-[#F4F9F6] p-2.5">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#1A524F]">
                          Explícito no Texto
                        </p>
                        <p className="mt-1 line-clamp-3 text-xs text-[#25312D]">
                          {item.explicitTextualSymbolism}
                        </p>
                      </div>
                      <div className="rounded-lg border border-[#E4D5CF] bg-[#FCF7F5] p-2.5">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#844332]">
                          Especulações e Limites
                        </p>
                        <p className="mt-1 line-clamp-3 text-xs text-[#412E28]">
                          {item.speculationsAndLimits}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {item.bookParallels.map((p) => (
                        <span
                          key={p}
                          className="rounded-md border border-[#E5E3DC] bg-[#FAF9F5] px-2 py-1 text-[11px] text-[#383C34]"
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
            <section className="rounded-xl border border-[#E5E3DC] bg-white p-5 space-y-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A6843E]">
                  Controle Metodológico
                </p>
                <h2 className="mt-1 font-serif text-2xl font-semibold text-[#1E241C]">
                  Distinção entre Texto Explícito, Padrões e Especulação
                </h2>
                <p className="mt-1 text-sm text-[#52564E]">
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
                          ? 'border-[#2C3B24] bg-[#F7F9F5]'
                          : 'border-[#E5E3DC] bg-[#FCFAF6] hover:border-[#A6843E]'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-serif text-lg font-semibold text-[#1E241C]">
                          {item.title}
                        </h3>
                        <span className="text-[11px] font-semibold text-[#A6843E]">
                          {item.categoryLabel}
                        </span>
                      </div>

                      <div className="mt-2.5 grid grid-cols-1 gap-2.5 md:grid-cols-3">
                        <div className="rounded-lg border border-[#D4E2DC] bg-white p-2.5 text-xs">
                          <p className="font-semibold text-[#1A524F]">
                            Texto Explícito
                          </p>
                          <p className="mt-1 leading-relaxed text-[#383C34]">
                            {item.explicitTextualSymbolism}
                          </p>
                        </div>
                        <div className="rounded-lg border border-[#E5DEC9] bg-white p-2.5 text-xs">
                          <p className="font-semibold text-[#8F6C24]">
                            Padrões e Tipologia
                          </p>
                          <p className="mt-1 leading-relaxed text-[#383C34]">
                            {item.interpretivePatterns}
                          </p>
                        </div>
                        <div className="rounded-lg border border-[#E4D5CF] bg-white p-2.5 text-xs">
                          <p className="font-semibold text-[#844332]">
                            Especulações e Uso Literal
                          </p>
                          <p className="mt-1 leading-relaxed text-[#383C34]">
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

        {/* Coluna direita: Ficha individual completa */}
        <div className="xl:col-span-5">
          <SymbolDossierPanel
            entry={selectedSymbol}
            onSelectSymbol={handleSelectSymbol}
            hostBridge={hostBridge}
          />
        </div>
      </div>
    </div>
  );
}
