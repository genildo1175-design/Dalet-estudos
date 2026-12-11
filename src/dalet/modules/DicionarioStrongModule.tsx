import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { StrongEntryDetailView } from '../components/StrongEntryDetailView';
import { StudyContextBanner } from '../components/StudyContextBanner';
import {
  GREEK_MAX_ID,
  HEBREW_MAX_ID,
  parseStrongCode,
  resolveStrongEntry,
  searchStrongEntries,
  type StrongLexicalEntry,
  type StrongLexiconArea,
  type StrongOccurrenceItem,
  type StrongSearchMode,
} from '../services/strongLexiconService';
import {
  readStudyHandoffForModule,
  type StudyHandoffContext,
} from '../services/studyContextBridge';
import type { DaletModuleProps } from '../types/navigation';
import { DaletBottomSheet, DaletButton, DaletIcon, DaletSearchInput, EmptyState } from '../ui';

const SEARCH_MODES: { id: StrongSearchMode; label: string; placeholder: string }[] = [
  {
    id: 'all',
    label: 'Todos os campos',
    placeholder: 'Código (H1697, G3056), palavra original ou significado...',
  },
  {
    id: 'code',
    label: 'Código Strong',
    placeholder: 'Digite de H0001–H8674 ou G0001–G5624...',
  },
  {
    id: 'original',
    label: 'Palavra original',
    placeholder: 'Escrita original ou transliteração (ex.: ברא, λόγος)...',
  },
  {
    id: 'portuguese',
    label: 'Significado em português',
    placeholder: 'Buscar no significado demonstrativo (ex.: palavra, amor, graça)...',
  },
];

export default function DicionarioStrongModule({
  selectedTool,
  onNavigateModule,
  onSelectTool,
}: DaletModuleProps) {
  const [incomingContext, setIncomingContext] =
    useState<StudyHandoffContext | null>(() =>
      readStudyHandoffForModule('dicionario-strong', selectedTool),
    );
  const [activeArea, setActiveArea] = useState<StrongLexiconArea>(() =>
    incomingContext?.testament === 'NT' ? 'grego' : 'hebraico',
  );
  const [searchMode, setSearchMode] = useState<StrongSearchMode>('all');
  const [searchQuery, setSearchQuery] = useState(
    () => incomingContext?.selectedTerm ?? '',
  );
  const [selectedCode, setSelectedCode] = useState<string | null>(() => {
    if (!incomingContext?.selectedTerm) return null;
    const area: StrongLexiconArea =
      incomingContext.testament === 'NT' ? 'grego' : 'hebraico';
    return parseStrongCode(incomingContext.selectedTerm, area)?.code ?? null;
  });

  useEffect(() => {
    const nextCtx = readStudyHandoffForModule('dicionario-strong', selectedTool);
    if (!nextCtx) return;
    const nextArea: StrongLexiconArea =
      nextCtx.testament === 'NT' ? 'grego' : 'hebraico';
    setIncomingContext(nextCtx);
    setActiveArea(nextArea);
    if (nextCtx.selectedTerm) {
      setSearchQuery(nextCtx.selectedTerm);
      const parsed = parseStrongCode(nextCtx.selectedTerm, nextArea);
      setSelectedCode(parsed ? parsed.code : null);
    }
  }, [selectedTool]);

  const selectedEntry = useMemo(
    () => (selectedCode ? resolveStrongEntry(selectedCode) : null),
    [selectedCode],
  );

  const { entries, directParsedEntry } = useMemo(
    () => searchStrongEntries(activeArea, searchQuery, searchMode),
    [activeArea, searchQuery, searchMode],
  );

  const activeModeMeta =
    SEARCH_MODES.find((m) => m.id === searchMode) ?? SEARCH_MODES[0];

  const handleOpenCode = (code: string) => {
    const parsed = parseStrongCode(code, activeArea);
    if (parsed) {
      setActiveArea(parsed.area);
      setSelectedCode(parsed.code);
    }
  };

  const handleSearchSubmit = (event: FormEvent) => {
    event.preventDefault();
    const parsed = parseStrongCode(searchQuery, activeArea);
    if (parsed) {
      setActiveArea(parsed.area);
      setSelectedCode(parsed.code);
    }
  };

  const handleOpenVerseInReader = (
    occurrence: StrongOccurrenceItem,
    entry: StrongLexicalEntry,
  ) => {
    onSelectTool({
      id: `strong-occ-${occurrence.id}`,
      code: entry.code,
      title: `${occurrence.reference} · ${entry.originalWord}`,
      category: `Dicionário Strong · ${entry.area === 'hebraico' ? 'Hebraico' : 'Grego'}`,
      summary: `Passagem aberta a partir do verbete ${entry.code} (${entry.transliteration}).`,
      availabilityLabel: 'Acesso do Dicionário Strong',
      iconName: 'book-marked',
      targetModuleId: 'leitura-biblica',
      contextNotes: [
        `Identificador: ${entry.code} (${entry.partOfSpeech}).`,
        `Referência selecionada: ${occurrence.reference}.`,
        'Integrado ao Leitor Bíblico via painel contextual.',
      ],
    });
    onNavigateModule('leitura-biblica');
  };

  return (
    <div className="space-y-7">
      {incomingContext && (
        <StudyContextBanner
          context={incomingContext}
          onApplyTerm={(term) => {
            setSearchQuery(term);
            const parsed = parseStrongCode(term, activeArea);
            if (parsed) {
              setActiveArea(parsed.area);
              setSelectedCode(parsed.code);
            }
          }}
          onReturnToReader={() => {
            onNavigateModule('leitura-biblica');
            onSelectTool({
              id: `return-reader-${incomingContext.handoffId}`,
              code: incomingContext.translationId,
              title: incomingContext.reference,
              category: 'Leitura Bíblica',
              summary: `Retorno à passagem ${incomingContext.reference} (${incomingContext.translationId}).`,
              availabilityLabel: 'Retorno do Dicionário Strong',
              iconName: 'book',
              targetModuleId: 'leitura-biblica',
              contextNotes: [`Passagem: ${incomingContext.reference}`],
            });
          }}
          onDismiss={() => setIncomingContext(null)}
        />
      )}

      {/* Cabeçalho e seletor das duas áreas: Hebraico e Grego */}
      <header className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-2">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-medium text-[var(--dalet-gold-700)]">
              <span>DICIONÁRIO STRONG</span>
              <span aria-hidden="true">·</span>
              <span className="font-dalet-mono">
                H0001–H{HEBREW_MAX_ID} &amp; G0001–G{GREEK_MAX_ID}
              </span>
            </div>

            <h2 className="font-dalet-display text-3xl sm:text-4xl font-semibold text-[var(--dalet-olive-950)]">
              Léxico estrutural hebraico e grego
            </h2>

            <p className="text-sm sm:text-[15px] leading-relaxed text-[var(--dalet-ink-muted)]">
              Pesquise por código Strong, palavra original ou significado em português. Entradas exibem amostras demonstrativas identificadas até a integração com dicionários licenciados.
            </p>
          </div>

          {/* Seletor das duas áreas */}
          <div
            role="tablist"
            aria-label="Áreas do Dicionário Strong"
            className="inline-flex items-center gap-1 rounded-md bg-[var(--dalet-ivory)] border border-[var(--dalet-border)] p-1 self-start shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeArea === 'hebraico'}
              onClick={() => setActiveArea('hebraico')}
              className={`px-4 py-2 rounded text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                activeArea === 'hebraico'
                  ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                  : 'text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-ink)]'
              }`}
            >
              Hebraico (H0001–H8674)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeArea === 'grego'}
              onClick={() => setActiveArea('grego')}
              className={`px-4 py-2 rounded text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                activeArea === 'grego'
                  ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                  : 'text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-ink)]'
              }`}
            >
              Grego (G0001–G5624)
            </button>
          </div>
        </div>

        {/* Barra de pesquisa com os 3 modos exigidos */}
        <form onSubmit={handleSearchSubmit} className="space-y-4 pt-2 border-t border-[var(--dalet-border)]">
          <div className="flex flex-wrap items-center gap-1.5">
            {SEARCH_MODES.map((mode) => {
              const active = searchMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setSearchMode(mode.id)}
                  aria-pressed={active}
                  className={`px-3 py-1.5 rounded-md border text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--dalet-olive-900)] border-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                      : 'bg-[var(--dalet-surface)] border-[var(--dalet-border)] text-[var(--dalet-ink-muted)] hover:border-[var(--dalet-olive-700)]'
                  }`}
                >
                  {mode.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <DaletSearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder={activeModeMeta.placeholder}
              aria-label={`Pesquisar no Dicionário Strong (${activeModeMeta.label})`}
              containerClassName="flex-1"
            />
            <DaletButton
              type="submit"
              variant="primary"
              size="lg"
              leadingIcon={<DaletIcon name="search" size={16} />}
            >
              Consultar
            </DaletButton>
          </div>
        </form>
      </header>

      {/* Acesso direto a qualquer código válido dentro da faixa H0001–H8674 / G0001–G5624 */}
      {directParsedEntry && !entries.some((e) => e.code === directParsedEntry.code) && (
        <section className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-gold-300)] p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="font-dalet-mono text-xs font-semibold text-[var(--dalet-gold-700)]">
              Identificador válido encontrado: {directParsedEntry.code}
            </p>
            <p className="text-sm text-[var(--dalet-ink-muted)]">
              Abra a página individual estrutural para {directParsedEntry.code} (aguardando dicionário licenciado, sem definição inventada).
            </p>
          </div>
          <DaletButton
            variant="primary"
            size="sm"
            trailingIcon={<DaletIcon name="arrow-right" size={14} />}
            onClick={() => handleOpenCode(directParsedEntry.code)}
          >
            Abrir {directParsedEntry.code}
          </DaletButton>
        </section>
      )}

      {/* Lista de entradas demonstrativas da área selecionada */}
      <section aria-labelledby="strong-entries-heading" className="space-y-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium tracking-[0.06em] text-[var(--dalet-gold-700)]">
              {activeArea === 'hebraico'
                ? 'Léxico Hebraico · H0001 até H8674'
                : 'Léxico Grego · G0001 até G5624'}
            </p>
            <h3
              id="strong-entries-heading"
              className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]"
            >
              Entradas lexicais demonstrativas
            </h3>
          </div>

          <span className="font-dalet-mono text-xs text-[var(--dalet-ink-subtle)]">
            {entries.length} {entries.length === 1 ? 'entrada' : 'entradas'} na amostra
          </span>
        </div>

        {entries.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {entries.map((entry) => {
              const isHebrew = entry.area === 'hebraico';
              return (
                <article
                  key={entry.code}
                  className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-5 flex flex-col justify-between gap-4 hover:border-[var(--dalet-olive-700)]/70 transition-colors"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="font-dalet-mono text-xs font-semibold text-[var(--dalet-gold-700)]">
                        {entry.code}
                      </span>
                      <span className="text-xs text-[var(--dalet-ink-subtle)]">
                        {entry.partOfSpeech}
                      </span>
                    </div>

                    <div className="flex items-baseline gap-3">
                      <h4
                        dir={isHebrew ? 'rtl' : 'ltr'}
                        lang={isHebrew ? 'he' : 'el'}
                        className="font-dalet-display text-3xl font-semibold text-[var(--dalet-olive-950)]"
                      >
                        {entry.originalWord}
                      </h4>
                      <span className="text-sm italic text-[var(--dalet-ink-muted)]">
                        {entry.transliteration}
                      </span>
                    </div>

                    <p className="text-xs text-[var(--dalet-ink-subtle)]">
                      Raiz: {entry.rootInfo}
                    </p>

                    <p className="text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
                      {entry.definition}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[var(--dalet-border)] flex items-center justify-between gap-3">
                    <span className="font-dalet-mono text-xs text-[var(--dalet-ink-subtle)]">
                      {entry.occurrences.length}{' '}
                      {entry.occurrences.length === 1 ? 'ocorrência' : 'ocorrências'} demo
                    </span>

                    <DaletButton
                      variant="subtle"
                      size="sm"
                      trailingIcon={<DaletIcon name="arrow-right" size={14} />}
                      onClick={() => handleOpenCode(entry.code)}
                    >
                      Abrir entrada
                    </DaletButton>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <EmptyState
            title="Nenhuma entrada encontrada na amostra"
            description={
              activeArea === 'hebraico'
                ? 'Você também pode digitar qualquer código válido de H0001 até H8674 (ex.: H0430) para abrir a ficha estrutural correspondente.'
                : 'Você também pode digitar qualquer código válido de G0001 até G5624 (ex.: G1411) para abrir a ficha estrutural correspondente.'
            }
            actionLabel="Limpar pesquisa"
            onAction={() => setSearchQuery('')}
          />
        )}
      </section>

      <DaletBottomSheet
        isOpen={Boolean(selectedEntry)}
        onClose={() => setSelectedCode(null)}
        size="xl"
        subtitle={
          selectedEntry
            ? `Dicionário Strong · ${selectedEntry.area === 'hebraico' ? 'Hebraico' : 'Grego'} (${selectedEntry.code})`
            : undefined
        }
        title={
          selectedEntry
            ? `${selectedEntry.originalWord} (${selectedEntry.transliteration})`
            : 'Entrada Strong'
        }
        ariaLabel="Ficha lexical Strong"
        contentClassName="p-4 sm:p-6"
      >
        {selectedEntry && (
          <StrongEntryDetailView
            entry={selectedEntry}
            onBackToIndex={() => setSelectedCode(null)}
            onSelectStrongCode={handleOpenCode}
            onOpenVerseInReader={(occurrence, entry) => {
              setSelectedCode(null);
              handleOpenVerseInReader(occurrence, entry);
            }}
          />
        )}
      </DaletBottomSheet>
    </div>
  );
}
