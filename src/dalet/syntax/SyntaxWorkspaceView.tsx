import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import { oneOf, usePersistedState } from '../core/usePersistedState';
import {
  ArrowLeftRight,
  Database,
  Loader2,
  RotateCcw,
  Search,
} from 'lucide-react';
import { DaletBottomSheet } from '../ui/DaletBottomSheet';
import { SumarioRevista } from '../ui/SumarioRevista';
import { SyntaxContextInspector } from './SyntaxContextInspector';
import {
  SyntaxDiagramCanvas,
  type SelectedSyntaxElement,
} from './SyntaxDiagramCanvas';
import type {
  SyntaxDataProvider,
  SyntaxHostBridge,
  SyntaxLanguage,
  SyntaxPassageAnalysis,
  SyntaxQuery,
  SyntaxQueryResponse,
} from './contracts';

export interface SyntaxWorkspaceViewProps {
  provider: SyntaxDataProvider;
  hostBridge: SyntaxHostBridge;
  initialReference?: string;
}

export function SyntaxWorkspaceView({
  provider,
  hostBridge,
  initialReference,
}: SyntaxWorkspaceViewProps) {
  const [language, setLanguage] = usePersistedState<SyntaxLanguage | 'ALL'>(
    'dalet-sintaxe-idioma-v1',
    'ALL',
    oneOf(['ALL', 'hebraico', 'grego']),
  );
  const idiomaInicialRef = useRef(language);
  const [searchInput, setSearchInput] = useState(initialReference ?? '');
  const [isLoading, setIsLoading] = useState(false);
  const [response, setResponse] = useState<SyntaxQueryResponse | null>(null);
  const [activePassageId, setActivePassageId] = useState<string>('');
  const [selectedElement, setSelectedElement] =
    useState<SelectedSyntaxElement | null>(null);
  const [inspectorOpen, setInspectorOpen] = useState(false);

  const supabaseConnected = useMemo(
    () => provider.isSupabaseConfigured(),
    [provider],
  );

  const runQuery = useCallback(
    async (query: SyntaxQuery) => {
      setIsLoading(true);
      setInspectorOpen(false);
      try {
        const res = await provider.queryPassages(query);
        setResponse(res);
        if (res.passages.length > 0) {
          const first = res.passages[0];
          setActivePassageId(first.id);
          if (first.tokens[0]) {
            setSelectedElement({ kind: 'token', token: first.tokens[0] });
          } else {
            setSelectedElement(null);
          }
        } else {
          setActivePassageId('');
          setSelectedElement(null);
        }
      } finally {
        setIsLoading(false);
      }
    },
    [provider],
  );

  useEffect(() => {
    void runQuery({
      referenceOrTerm: initialReference?.trim() ?? '',
      language: idiomaInicialRef.current,
    });
  }, [initialReference, runQuery]);

  const activePassage = useMemo<SyntaxPassageAnalysis | null>(() => {
    if (!response || response.passages.length === 0) return null;
    return (
      response.passages.find((p) => p.id === activePassageId) ??
      response.passages[0]
    );
  }, [activePassageId, response]);

  const handleSelectPassage = (passage: SyntaxPassageAnalysis) => {
    setActivePassageId(passage.id);
    setInspectorOpen(false);
    setSelectedElement(
      passage.tokens[0]
        ? { kind: 'token', token: passage.tokens[0] }
        : null,
    );
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void runQuery({
      referenceOrTerm: searchInput.trim(),
      language,
    });
  };

  const handleLanguageChange = (nextLang: SyntaxLanguage | 'ALL') => {
    setLanguage(nextLang);
    void runQuery({
      referenceOrTerm: searchInput.trim(),
      language: nextLang,
    });
  };

  const handleReset = () => {
    setSearchInput('');
    setLanguage('ALL');
    void runQuery({ referenceOrTerm: '', language: 'ALL' });
  };

  return (
    <div className="min-w-0 space-y-5">
      {/* Padrão revista Genealogias (22 dez 2026): barra escura,
          linha, manchete, linha e então o assunto. Esta view só
          roda como página cheia (sem painel no Workspace). */}
      <SumarioRevista
        rotulo="DALET | ANÁLISE SINTÁTICA"
        titulo="DALET | ANÁLISE SINTÁTICA"
        chamada="Investigação estrutural das frases em hebraico e grego: sujeito, predicado, objetos, complementos, orações principais e subordinadas, conectivos, construções verbais e comparação com a ordem em português."
        itens={[
          { id: 'sintaxe-busca', rotulo: 'Busca e passagens' },
          { id: 'sintaxe-sintese', rotulo: 'Síntese estrutural' },
          { id: 'sintaxe-diagrama', rotulo: 'Diagrama' },
          { id: 'sintaxe-comparacao', rotulo: 'Comparação com o português' },
        ]}
      />
      {/* Controles (a abertura é a manchete) */}
      <section
        id="sintaxe-busca"
        className="scroll-mt-24 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4 sm:p-6"
      >
        <div className="flex flex-wrap items-start justify-end gap-4 border-b border-[var(--dalet-border)] pb-4">

          <div className="flex items-center gap-2 text-xs text-[var(--dalet-text-muted)]">
            <Database
              className="h-3.5 w-3.5 text-[var(--dalet-olive)]"
              strokeWidth={1.75}
            />
            <span>
              {supabaseConnected
                ? 'Análise sintática disponível'
                : 'Exemplos anotados · ETCBC / MorphGNT'}
            </span>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'ALL', label: 'Hebraico & Grego' },
              { id: 'hebraico', label: 'Hebraico (AT)' },
              { id: 'grego', label: 'Grego (NT)' },
            ] as const
          ).map((item) => {
            const active = language === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLanguageChange(item.id)}
                className={[
                  'rounded-md border px-3 py-1.5 text-xs font-medium transition-colors',
                  active
                    ? 'border-[var(--dalet-olive)] bg-[var(--dalet-olive)] text-[var(--dalet-on-olive)]'
                    : 'border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] text-[var(--dalet-text)] hover:border-[var(--dalet-border-strong)]',
                ].join(' ')}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--dalet-text-subtle)]"
              strokeWidth={1.75}
            />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Filtrar passagem ou termo (ex.: Gênesis 1:1, João 1:1, João 3:16, logos)..."
              aria-label="Filtrar análise sintática"
              className="h-11 w-full rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-surface)] pl-10 pr-4 text-sm text-[var(--dalet-text)] placeholder:text-[var(--dalet-text-subtle)] focus:border-[var(--dalet-olive)] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-[var(--dalet-olive)] bg-[var(--dalet-olive)] px-5 text-sm font-medium text-[var(--dalet-on-olive)] hover:bg-[var(--dalet-olive-deep)] disabled:opacity-50"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Search className="h-4 w-4" strokeWidth={1.75} />
              )}
              <span>Localizar</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex h-11 items-center justify-center gap-1.5 rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3 text-xs font-medium text-[var(--dalet-text-muted)] hover:border-[var(--dalet-border-strong)] hover:text-[var(--dalet-text)]"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span className="hidden sm:inline">Limpar</span>
            </button>
          </div>
        </form>

        {/* Seletor direto de passagens (navegação interlinear -> análise sintática) */}
        {response && response.passages.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--dalet-border)] pt-3.5">
            <span className="mr-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]">
              Passagens disponíveis:
            </span>
            {response.passages.map((p) => {
              const selected = activePassage?.id === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSelectPassage(p)}
                  className={[
                    'rounded border px-3 py-1 text-xs font-medium transition-colors',
                    selected
                      ? 'border-[var(--dalet-olive)] bg-[var(--dalet-olive)] text-[var(--dalet-on-olive)]'
                      : 'border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] text-[var(--dalet-text)] hover:border-[var(--dalet-border-strong)]',
                  ].join(' ')}
                >
                  {p.reference}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {response && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 py-3 text-xs">
          <p className="text-[var(--dalet-text-muted)]">{response.notice}</p>
          {response.fromCache && (
            <span className="font-mono text-[var(--dalet-gold)]">Cache local</span>
          )}
        </div>
      )}

      {isLoading && (
        <div className="flex flex-col items-center justify-center rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] py-12">
          <Loader2 className="h-6 w-6 animate-spin text-[var(--dalet-olive)]" />
          <p className="mt-3 text-sm text-[var(--dalet-text-muted)]">
            Analisando a estrutura…
          </p>
        </div>
      )}

      {!isLoading && response && !activePassage && (
        <div className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6">
          <h3 className="dalet-serif text-lg font-semibold text-[var(--dalet-text)]">
            Nenhuma estrutura sintática encontrada para este filtro
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--dalet-text-muted)]">
            {supabaseConnected
              ? 'Não há análise sintática anotada para a referência informada.'
              : 'Sem a análise sintática completa, nenhuma árvore é inventada. Use as passagens de exemplo acima.'}
          </p>
        </div>
      )}

      {!isLoading && activePassage && (
        <>
          {/* Síntese estrutural, conectivos e construções verbais */}
          <section
            id="sintaxe-sintese"
            className="scroll-mt-24 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4 sm:p-6"
          >
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:divide-x lg:divide-[var(--dalet-border)]">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-gold)]">
                  Estrutura & Ordem Original
                </p>
                <p className="mt-1.5 text-sm font-medium leading-relaxed text-[var(--dalet-text)]">
                  {activePassage.clauseStructureSummary}
                </p>
                <p className="mt-2 font-mono text-[11px] text-[var(--dalet-olive)]">
                  {activePassage.wordOrderPattern}
                </p>
              </div>

              <div className="lg:pl-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-gold)]">
                  Conectivos Identificados
                </p>
                <ul className="mt-1.5 space-y-1.5 text-xs leading-relaxed text-[var(--dalet-text-muted)]">
                  {activePassage.connectivesSummary.map((item) => (
                    <li key={item}>· {item}</li>
                  ))}
                </ul>
              </div>

              <div className="lg:pl-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-gold)]">
                  Construções Verbais
                </p>
                <ul className="mt-1.5 space-y-1.5 text-xs leading-relaxed text-[var(--dalet-text-muted)]">
                  {activePassage.verbalConstructionsSummary.map((item) => (
                    <li key={item}>· {item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* Diagrama + Comparação estrutural */}
          <div className="space-y-6">
            <div id="sintaxe-diagrama" className="scroll-mt-24">
              <SyntaxDiagramCanvas
                passage={activePassage}
                selected={selectedElement}
                onSelect={(element) => {
                  setSelectedElement(element);
                  setInspectorOpen(true);
                }}
              />
            </div>

              {/* Comparação entre ordem original e tradução portuguesa */}
              <section
                id="sintaxe-comparacao"
                className="scroll-mt-24 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4 sm:p-6"
              >
                <div className="flex items-center gap-2 border-b border-[var(--dalet-border)] pb-3">
                  <ArrowLeftRight
                    className="h-4 w-4 text-[var(--dalet-olive)]"
                    strokeWidth={1.75}
                  />
                  <h3 className="dalet-serif text-xl font-semibold text-[var(--dalet-text)]">
                    Comparação: Estrutura Original × Tradução Portuguesa
                  </h3>
                </div>

                <div className="mt-4 overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--dalet-text-subtle)]">
                        <th className="px-3 py-2">#</th>
                        <th className="px-3 py-2">Ordem Original</th>
                        <th className="px-3 py-2">Função</th>
                        <th className="px-3 py-2">Equivalente em Português</th>
                        <th className="px-3 py-2">Deslocamento Sintático</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--dalet-border)]">
                      {activePassage.orderComparison.map((row) => (
                        <tr key={row.position}>
                          <td className="px-3 py-2.5 font-mono tabular-nums text-[var(--dalet-text-subtle)]">
                            {row.position}
                          </td>
                          <td
                            dir={activePassage.language === 'hebraico' ? 'rtl' : 'ltr'}
                            lang={activePassage.language === 'hebraico' ? 'he' : 'el'}
                            className="dalet-serif px-3 py-2.5 text-base font-medium text-[var(--dalet-text)]"
                          >
                            {row.originalToken}
                          </td>
                          <td className="px-3 py-2.5 font-medium text-[var(--dalet-olive)]">
                            {row.originalRole}
                          </td>
                          <td className="px-3 py-2.5 font-medium text-[var(--dalet-text)]">
                            {row.portugueseEquivalent}
                          </td>
                          <td className="px-3 py-2.5 text-[var(--dalet-text-muted)]">
                            {row.shiftNote}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <p className="mt-4 border-t border-[var(--dalet-border)] pt-3 text-xs leading-relaxed text-[var(--dalet-text-muted)]">
                  {activePassage.portugueseTranslationNote}
                </p>
              </section>
          </div>

          <DaletBottomSheet
            isOpen={inspectorOpen && Boolean(selectedElement)}
            onClose={() => setInspectorOpen(false)}
            size="lg"
            panelColorId="sintaxe-inspetor"
            subtitle={`Explicação Contextual · ${activePassage.reference}`}
            title={
              selectedElement?.kind === 'token'
                ? selectedElement.token.surfaceForm
                : selectedElement?.kind === 'relation'
                  ? selectedElement.relation.relationLabel
                  : selectedElement?.kind === 'clause'
                    ? selectedElement.clause.title
                    : 'Análise Sintática'
            }
            ariaLabel="Explicação contextual da análise sintática"
            contentClassName="p-4 sm:p-5"
          >
            <SyntaxContextInspector
              passage={activePassage}
              selected={selectedElement}
              hostBridge={hostBridge}
            />
          </DaletBottomSheet>
        </>
      )}
    </div>
  );
}
