import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { abrirVersiculo } from '../core/destinos';
import { parseBibleReference } from '../core/bibleReference';
import { StrongEntryDetailView } from '../components/StrongEntryDetailView';
import {
  loadPersistedValue,
  oneOf,
  persistValue,
} from '../core/usePersistedState';
import { StudyContextBanner } from '../components/StudyContextBanner';
import {
  GREEK_MAX_ID,
  HEBREW_MAX_ID,
  parseStrongCode,
  strongService,
  type StrongLexicalEntry,
  type StrongLexiconArea,
  type StrongOccurrenceItem,
  type StrongSearchMode,
} from '../core/strongService';
import {
  resolveStrongEntry,
  searchStrongEntries,
} from '../services/strongLexiconService';
import {
  readStudyHandoffForModule,
  type StudyHandoffContext,
} from '../services/studyContextBridge';
import type { DaletModuleProps } from '../types/navigation';
import { DaletBottomSheet, DaletButton, DaletIcon, DaletSearchInput, EmptyState } from '../ui';
import { SumarioRevista } from '../ui/SumarioRevista';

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
    placeholder: 'Buscar no significado (tradução PT em revisão — poucos resultados por enquanto)...',
  },
];

export default function DicionarioStrongModule({
  selectedTool,
  onNavigateModule,
  onSelectTool,
  initialDestino,
  destinoRequestNonce,
}: DaletModuleProps) {
  const [incomingContext, setIncomingContext] =
    useState<StudyHandoffContext | null>(() =>
      readStudyHandoffForModule('dicionario-strong', selectedTool),
    );
  const directSelectedCode =
    selectedTool?.targetModuleId === 'dicionario-strong'
      ? (parseStrongCode(selectedTool.code)?.code ?? null)
      : null;
  const [activeArea, setActiveArea] = useState<StrongLexiconArea>(() =>
    directSelectedCode?.startsWith('G') || incomingContext?.testament === 'NT'
      ? 'grego'
      : 'hebraico',
  );
  // Modo de busca lembrado; destino da busca universal volta a
  // "todos os campos" na hora sem apagar a escolha salva.
  const [searchMode, setSearchMode] = useState<StrongSearchMode>(() =>
    loadPersistedValue(
      'dalet-strong-modo-busca-v1',
      'all',
      oneOf(SEARCH_MODES.map((item) => item.id)),
    ),
  );
  const [searchQuery, setSearchQuery] = useState(
    () => directSelectedCode ?? incomingContext?.selectedTerm ?? '',
  );
  const [selectedCode, setSelectedCode] = useState<string | null>(() => {
    if (directSelectedCode) return directSelectedCode;
    if (!incomingContext?.selectedTerm) return null;
    const area: StrongLexiconArea =
      incomingContext.testament === 'NT' ? 'grego' : 'hebraico';
    return parseStrongCode(incomingContext.selectedTerm, area)?.code ?? null;
  });

  useEffect(() => {
    // Cartões do Descobrir (e outras telas) podem abrir a ficha direto
    // pelo código Strong da ferramenta selecionada, sem depender de um
    // contexto de versículo do Leitor.
    if (selectedTool?.targetModuleId === 'dicionario-strong') {
      const parsed = parseStrongCode(selectedTool.code);
      if (parsed) {
        setActiveArea(parsed.area);
        setSearchQuery(parsed.code);
        setSelectedCode(parsed.code);
        return;
      }
    }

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

  // Busca universal: `strong:<CODE>` abre o verbete exato e
  // `q:<termo>` preenche a busca do dicionário (que roda sozinha ao
  // mudar searchQuery). Reaplica a cada pedido (nonce), mesmo já
  // estando nesta tela.
  useEffect(() => {
    if (!initialDestino) return;
    if (initialDestino.tipo === 'strong') {
      const parsed = parseStrongCode(initialDestino.code.trim());
      if (!parsed) return;
      setActiveArea(parsed.area);
      setSearchMode('all');
      setSearchQuery(parsed.code);
      setSelectedCode(parsed.code);
      return;
    }
    if (initialDestino.tipo === 'busca') {
      const termo = initialDestino.termo.trim();
      if (!termo) return;
      const parsed = parseStrongCode(termo);
      if (parsed) {
        setActiveArea(parsed.area);
        setSelectedCode(parsed.code);
      } else if (/[\u0370-\u03ff\u1f00-\u1fff]/.test(termo)) {
        setActiveArea('grego');
        setSelectedCode(null);
      } else if (/[\u0590-\u05ff]/.test(termo)) {
        setActiveArea('hebraico');
        setSelectedCode(null);
      } else {
        setSelectedCode(null);
      }
      setSearchMode('all');
      setSearchQuery(termo);
    }
  }, [initialDestino, destinoRequestNonce]);

  // Fonte primária: base Strong real no Supabase (14.197 verbetes) via
  // RPC. Os 8 verbetes demo (síncronos, abaixo) são FALLBACK APENAS:
  // usados quando o Supabase não está configurado ou a RPC falha.
  // Ver AJUSTE-BASE-NOVA.md.
  const [remoteEntries, setRemoteEntries] = useState<StrongLexicalEntry[] | null>(null);
  const [remoteDirectEntry, setRemoteDirectEntry] = useState<StrongLexicalEntry | null>(null);
  const [remoteSelectedEntry, setRemoteSelectedEntry] = useState<StrongLexicalEntry | null>(null);
  const [remoteSelectedMissing, setRemoteSelectedMissing] = useState(false);
  const [isLoadingRemote, setIsLoadingRemote] = useState(false);
  const [dataSource, setDataSource] = useState<'supabase' | 'demo'>('demo');
  const [remoteNotice, setRemoteNotice] = useState<string | null>(null);

  const demoResult = useMemo(
    () => searchStrongEntries(activeArea, searchQuery, searchMode),
    [activeArea, searchQuery, searchMode],
  );

  useEffect(() => {
    if (!strongService.isConfigured()) {
      setRemoteEntries(null);
      setRemoteDirectEntry(null);
      setDataSource('demo');
      setRemoteNotice(null);
      return;
    }
    let cancelled = false;
    setIsLoadingRemote(true);
    strongService.searchEntries(activeArea, searchQuery, searchMode)
      .then(({ entries, totalCount }) => {
        if (cancelled) return;
        setRemoteEntries(entries);
        setDataSource('supabase');
        setRemoteNotice(
          `${totalCount.toLocaleString('pt-BR')} ${totalCount === 1 ? 'verbete' : 'verbetes'} no dicionário Strong.`,
        );
        // Código digitado que não veio na página: busca direta na base.
        const parsed = parseStrongCode(searchQuery, activeArea);
        if (parsed && !entries.some((e) => e.code === parsed.code)) {
          strongService
            .getEntry(parsed.code)
            .then((result) => {
              if (!cancelled && result.status === 'ok') {
                setRemoteDirectEntry(result.entry);
              }
            })
            .catch(() => {
              // Sem entrada direta: o fallback demo cobre abaixo.
            });
        } else {
          setRemoteDirectEntry(null);
        }
      })
      .catch(() => {
        if (cancelled) return;
        setRemoteEntries(null);
        setRemoteDirectEntry(null);
        setDataSource('demo');
        setRemoteNotice(
          'O dicionário Strong não respondeu; exibindo verbetes de exemplo.',
        );
      })
      .finally(() => {
        if (!cancelled) setIsLoadingRemote(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeArea, searchQuery, searchMode]);

  useEffect(() => {
    if (!selectedCode) {
      setRemoteSelectedEntry(null);
      setRemoteSelectedMissing(false);
      return;
    }
    if (!strongService.isConfigured()) {
      setRemoteSelectedEntry(null);
      setRemoteSelectedMissing(false);
      return;
    }
    let cancelled = false;
    strongService
      .getEntry(selectedCode)
      .then((result) => {
        if (cancelled) return;
        if (result.status === 'ok') {
          setRemoteSelectedEntry(result.entry);
          setRemoteSelectedMissing(false);
        } else if (result.status === 'absent' || result.status === 'invalid') {
          // Base respondeu sem o verbete: número válido, mas nunca
          // atribuído por Strong (ex.: G2717) — não cair no demo.
          setRemoteSelectedEntry(null);
          setRemoteSelectedMissing(true);
        } else {
          // Falha de consulta não é ausência: fallback demo cobre,
          // sem declarar o verbete inexistente.
          setRemoteSelectedEntry(null);
          setRemoteSelectedMissing(false);
        }
      })
      .catch(() => {
        if (cancelled) return;
        setRemoteSelectedEntry(null);
        setRemoteSelectedMissing(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedCode]);

  const usingSupabase = dataSource === 'supabase';
  const entries = remoteEntries ?? demoResult.entries;
  const directParsedEntry = remoteDirectEntry ?? demoResult.directParsedEntry;
  const selectedEntry = remoteSelectedMissing
    ? null
    : (remoteSelectedEntry ?? (selectedCode ? resolveStrongEntry(selectedCode) : null));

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
    const ref = parseBibleReference(
      `${occurrence.bookName} ${occurrence.chapter}:${occurrence.verse}`,
    );
    onNavigateModule(
      'leitura-biblica',
      ref?.chapter
        ? abrirVersiculo(ref.bookId, ref.chapter, ref.verse ?? undefined)
        : undefined,
    );
  };

  return (
    <div className="@container mx-auto w-full max-w-[1440px] space-y-5 px-4 py-3 sm:px-5 sm:py-4 lg:px-6 min-w-0 pb-8">
      {/* Padrão revista Genealogias (22 dez 2026): barra de
          sumário escura, manchete DALET | página e o assunto.
          A faixa de contexto do Leitor entra depois da manchete. */}
      <SumarioRevista
        rotulo="DALET | DICIONÁRIO STRONG"
        titulo="DALET | DICIONÁRIO STRONG"
        chamada={
          usingSupabase
            ? 'Pesquise por código Strong, palavra original ou significado em português. Dicionário Strong completo, em hebraico e grego; as definições em português trazem a indicação “traduzida por IA — não revisada” e as demais seguem no inglês original de Strong.'
            : 'Pesquise por código Strong, palavra original ou significado em português. Estes verbetes são exemplos, enquanto o dicionário completo não responde.'
        }
        itens={[
          { id: 'strong-busca', rotulo: 'Busca no dicionário' },
          { id: 'strong-entradas', rotulo: 'Entradas lexicais' },
        ]}
      />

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
              availabilityLabel: 'Retorno do Dicionário Strong',
              iconName: 'book',
              targetModuleId: 'leitura-biblica',
              contextNotes: [`Passagem: ${incomingContext.reference}`],
            });
          }}
          onDismiss={() => setIncomingContext(null)}
        />
      )}

      {/* Seletor das duas áreas: Hebraico e Grego */}
      <header id="strong-busca" className="scroll-mt-24 min-w-0 rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-4 @[640px]:p-8 space-y-6">
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
          <p className="font-dalet-mono text-xs font-medium text-[var(--dalet-gold-700)]">
            H0001–H{HEBREW_MAX_ID} &amp; G0001–G{GREEK_MAX_ID}
          </p>

          {/* Seletor das duas áreas — em grade de 2 colunas no celular: as
              duas abas juntas (com `whitespace-nowrap`) somavam ~366px e
              estouravam a largura da tela (~328px úteis), criando a
              rolagem lateral vista no print. */}
          <div
            role="tablist"
            aria-label="Áreas do Dicionário Strong"
            className="grid w-full grid-cols-2 gap-1 rounded-md bg-[var(--dalet-ivory)] border border-[var(--dalet-border)] p-1 self-start @[560px]:w-auto @[560px]:inline-flex @[560px]:items-center shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeArea === 'hebraico'}
              onClick={() => setActiveArea('hebraico')}
              className={`min-w-0 px-3 py-2 rounded text-xs font-semibold text-center transition-colors cursor-pointer ${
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
              className={`min-w-0 px-3 py-2 rounded text-xs font-semibold text-center transition-colors cursor-pointer ${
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
                  onClick={() => {
                    setSearchMode(mode.id);
                    persistValue('dalet-strong-modo-busca-v1', mode.id);
                  }}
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

          <div className="flex flex-col gap-3 @[560px]:flex-row @[560px]:items-center">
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

      {isLoadingRemote && (
        <p className="text-xs text-[var(--dalet-ink-muted)]" role="status">
          Consultando o dicionário Strong…
        </p>
      )}

      {remoteSelectedMissing && selectedCode && (
        <section className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-5">
          <p className="text-sm text-[var(--dalet-ink-muted)]">
            <span className="font-dalet-mono font-semibold text-[var(--dalet-gold-700)]">
              {selectedCode}
            </span>{' '}
            é um código válido, mas não existe no dicionário Strong — esse número
            nunca foi atribuído por Strong (ex.: G2717 e G3203–G3302).
          </p>
        </section>
      )}

      {/* Acesso direto a qualquer código válido dentro da faixa H0001–H8674 / G0001–G5624 */}
      {directParsedEntry && !entries.some((e) => e.code === directParsedEntry.code) && (
        <section className="min-w-0 rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-gold-300)] p-5 flex flex-col gap-3 @[560px]:flex-row @[560px]:items-center @[560px]:justify-between">
          <div className="min-w-0 space-y-1">
            <p className="font-dalet-mono text-xs font-semibold text-[var(--dalet-gold-700)]">
              Identificador válido encontrado: {directParsedEntry.code}
            </p>
            <p className="text-sm text-[var(--dalet-ink-muted)]">
              {usingSupabase
                ? `Abrir a ficha completa de ${directParsedEntry.code} no dicionário Strong.`
                : `Abra a ficha de ${directParsedEntry.code}.`}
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
      <section id="strong-entradas" aria-labelledby="strong-entries-heading" className="scroll-mt-24 space-y-4">
        <div className="flex flex-col gap-1 @[560px]:flex-row @[560px]:items-end @[560px]:justify-between">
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
              {usingSupabase ? 'Entradas lexicais' : 'Entradas lexicais de exemplo'}
            </h3>
          </div>

          <span className="min-w-0 font-dalet-mono text-xs break-words text-[var(--dalet-ink-subtle)]">
            {entries.length} {entries.length === 1 ? 'entrada' : 'entradas'}{' '}
            {usingSupabase ? 'no acervo' : 'de exemplo'}
            {remoteNotice ? ` · ${remoteNotice}` : ''}
          </span>
        </div>

        {entries.length > 0 ? (
          <div className="grid grid-cols-1 @[720px]:grid-cols-2 gap-4">
            {entries.map((entry) => {
              const isHebrew = entry.area === 'hebraico';
              return (
                <article
                  key={entry.code}
                  className="min-w-0 rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-5 flex flex-col justify-between gap-4 hover:border-[var(--dalet-olive-700)]/70 transition-colors"
                >
                  <div className="min-w-0 space-y-2.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                      <span className="font-dalet-mono text-xs font-semibold text-[var(--dalet-gold-700)]">
                        {entry.code}
                      </span>
                      <span className="text-xs text-[var(--dalet-ink-subtle)]">
                        {entry.partOfSpeech}
                      </span>
                    </div>

                    <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1">
                      <h4
                        dir={isHebrew ? 'rtl' : 'ltr'}
                        lang={isHebrew ? 'he' : 'el'}
                        className="min-w-0 font-dalet-display text-3xl font-semibold break-words text-[var(--dalet-olive-950)]"
                      >
                        {entry.originalWord}
                      </h4>
                      <span className="min-w-0 text-sm italic break-words text-[var(--dalet-ink-muted)]">
                        {entry.transliteration}
                      </span>
                    </div>

                    <p className="text-xs break-words text-[var(--dalet-ink-subtle)]">
                      Raiz: {entry.rootInfo}
                    </p>

                    <p className="text-sm leading-relaxed break-words text-[var(--dalet-ink-muted)]">
                      {entry.definition}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[var(--dalet-border)] flex flex-wrap items-center justify-between gap-3">
                    <span className="min-w-0 font-dalet-mono text-xs break-words text-[var(--dalet-ink-subtle)]">
                      {(entry.occurrencesCount ?? entry.occurrences.length).toLocaleString('pt-BR')}{' '}
                      {(entry.occurrencesCount ?? entry.occurrences.length) === 1 ? 'ocorrência' : 'ocorrências'}
                      {entry.isDemonstrativeSample ? ' · exemplo' : ''}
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
            title="Nenhuma entrada encontrada"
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
