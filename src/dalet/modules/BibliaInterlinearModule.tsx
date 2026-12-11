import { useMemo, useState } from 'react';
import {
  InterlinearWordDetailPanel,
  type WordPanelFocusTab,
} from '../components/InterlinearWordDetailPanel';
import {
  INTERLINEAR_DEMO_PASSAGES,
  type InterlinearOrderMode,
  type InterlinearTestament,
  type InterlinearWordToken,
} from '../data/interlinearData';
import type { DaletModuleProps } from '../types/navigation';
import { DaletBottomSheet } from '../ui';

export default function BibliaInterlinearModule({
  onNavigateModule,
  onSelectTool,
}: DaletModuleProps) {
  const [testament, setTestament] = useState<InterlinearTestament>('AT');
  const [orderMode, setOrderMode] = useState<InterlinearOrderMode>('original');
  const [showPronunciation, setShowPronunciation] = useState(true);
  const [showMorphology, setShowMorphology] = useState(true);
  const [selectedTokenId, setSelectedTokenId] = useState<string>('at-1');
  const [panelFocusTab, setPanelFocusTab] = useState<WordPanelFocusTab>('lexical');
  const [wordSheetOpen, setWordSheetOpen] = useState(false);

  const passage = INTERLINEAR_DEMO_PASSAGES[testament];

  const orderedTokens = useMemo(() => {
    const list = [...passage.tokens];
    return orderMode === 'original'
      ? list.sort((a, b) => a.originalOrder - b.originalOrder)
      : list.sort((a, b) => a.portugueseOrder - b.portugueseOrder);
  }, [passage.tokens, orderMode]);

  const selectedToken = useMemo(
    () =>
      passage.tokens.find((t) => t.id === selectedTokenId) ?? passage.tokens[0] ?? null,
    [passage.tokens, selectedTokenId],
  );

  const handleSwitchTestament = (next: InterlinearTestament) => {
    setTestament(next);
    const nextFirst = INTERLINEAR_DEMO_PASSAGES[next].tokens[0];
    setSelectedTokenId(nextFirst.id);
    setPanelFocusTab('lexical');
    setWordSheetOpen(false);
  };

  const handleOpenStrongCode = (code: string, token: InterlinearWordToken) => {
    onSelectTool({
      id: `interlinear-strong-${token.id}`,
      code,
      title: `${code} · ${token.originalWord}`,
      category: `Bíblia Interlinear · ${passage.languageLabel}`,
      summary: `Acesso ao Dicionário Strong a partir de "${token.portugueseText}" (${passage.reference}).`,
      availabilityLabel: 'Integração Interlinear',
      iconName: 'book-marked',
      targetModuleId: 'dicionario-strong',
      contextNotes: [
        `Transliteração: ${token.transliteration}.`,
        `Classe: ${token.partOfSpeech}.`,
        `Morfologia: ${token.morphology}.`,
      ],
    });
    onNavigateModule('dicionario-strong');
  };

  const handleOpenReferenceInReader = (
    reference: string,
    token: InterlinearWordToken,
  ) => {
    onSelectTool({
      id: `interlinear-ref-${token.id}`,
      code: token.strongCode,
      title: reference,
      category: 'Referência relacionada',
      summary: `Referência associada ao termo ${token.originalWord} (${token.transliteration}).`,
      availabilityLabel: 'Acesso do Interlinear',
      iconName: 'book',
      targetModuleId: 'leitura-biblica',
      contextNotes: [
        `Origem da consulta: ${passage.reference}.`,
        `Palavra selecionada: ${token.originalWord} (${token.strongCode}).`,
      ],
    });
    onNavigateModule('leitura-biblica');
  };

  const isRtlDisplay = testament === 'AT' && orderMode === 'original';

  return (
    <div className="space-y-6">
      {/* Cabeçalho de controle: Hebraico/Grego, Ordem original/portuguesa e opções */}
      <header className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-6 sm:p-8 space-y-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-2">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-medium text-[var(--dalet-gold-700)]">
              <span>BÍBLIA INTERLINEAR</span>
              <span aria-hidden="true">·</span>
              <span>{passage.languageLabel}</span>
            </div>

            <h2 className="font-dalet-display text-3xl sm:text-4xl font-semibold text-[var(--dalet-olive-950)]">
              Alinhamento palavra por palavra
            </h2>

            <p className="text-sm sm:text-[15px] leading-relaxed text-[var(--dalet-ink-muted)]">
              Investigue cada palavra no idioma original alinhada à tradução portuguesa, consulte números Strong e compare a ordem sintática original.
            </p>
          </div>

          {/* Alternar entre Hebraico (AT) e Grego (NT) */}
          <div
            role="tablist"
            aria-label="Selecionar idioma por testamento"
            className="inline-flex items-center gap-1 rounded-md bg-[var(--dalet-ivory)] border border-[var(--dalet-border)] p-1 self-start shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={testament === 'AT'}
              onClick={() => handleSwitchTestament('AT')}
              className={`px-3.5 py-2 rounded text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                testament === 'AT'
                  ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                  : 'text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-ink)]'
              }`}
            >
              AT · Hebraico
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={testament === 'NT'}
              onClick={() => handleSwitchTestament('NT')}
              className={`px-3.5 py-2 rounded text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                testament === 'NT'
                  ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                  : 'text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-ink)]'
              }`}
            >
              NT · Grego
            </button>
          </div>
        </div>

        {/* Comparador de ordem sintática e visibilidade */}
        <div className="pt-4 border-t border-[var(--dalet-border)] flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[var(--dalet-ink-muted)]">
              Ordem de leitura:
            </span>
            <div
              role="group"
              aria-label="Comparar ordem do texto"
              className="inline-flex items-center gap-1 rounded-md bg-[var(--dalet-ivory)] border border-[var(--dalet-border)] p-1"
            >
              <button
                type="button"
                onClick={() => setOrderMode('original')}
                aria-pressed={orderMode === 'original'}
                className={`px-3 py-1 rounded text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  orderMode === 'original'
                    ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                    : 'text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-ink)]'
                }`}
              >
                Ordem original ({testament === 'AT' ? 'RTL' : 'Koiné'})
              </button>
              <button
                type="button"
                onClick={() => setOrderMode('portuguese')}
                aria-pressed={orderMode === 'portuguese'}
                className={`px-3 py-1 rounded text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  orderMode === 'portuguese'
                    ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                    : 'text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-ink)]'
                }`}
              >
                Ordem em português
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--dalet-ink)]">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showPronunciation}
                onChange={(e) => setShowPronunciation(e.target.checked)}
                className="h-4 w-4 rounded border-[var(--dalet-border-strong)] accent-[var(--dalet-olive-900)]"
              />
              <span>Exibir pronúncia</span>
            </label>

            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showMorphology}
                onChange={(e) => setShowMorphology(e.target.checked)}
                className="h-4 w-4 rounded border-[var(--dalet-border-strong)] accent-[var(--dalet-olive-900)]"
              />
              <span>Exibir morfologia</span>
            </label>
          </div>
        </div>
      </header>

      {/* Aviso transparente de conteúdo demonstrativo */}
      <div className="rounded-md bg-[var(--dalet-surface-subtle)] border border-[var(--dalet-gold-300)]/80 px-4 py-3 text-xs leading-relaxed text-[var(--dalet-ink-muted)]">
        <strong className="font-semibold text-[var(--dalet-gold-700)]">
          Conteúdo demonstrativo:
        </strong>{' '}
        {passage.sourceNotice}
      </div>

      {/* Área principal: Blocos alinhados em tela ampla (detalhes abrem em Bottom Sheet) */}
      <div className="space-y-5">
        <div className="space-y-5">
          {/* Comparação entre tradução portuguesa e ordem do texto original */}
          <section
            aria-label="Comparação entre tradução portuguesa e ordem original"
            className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-5 space-y-3"
          >
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--dalet-border)]">
              <h3 className="font-dalet-display text-xl font-semibold text-[var(--dalet-olive-950)]">
                {passage.reference}
              </h3>
              <span className="font-dalet-mono text-[11px] text-[var(--dalet-ink-subtle)]">
                Comparação sintática
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="space-y-1">
                <p className="text-xs font-medium text-[var(--dalet-gold-700)]">
                  Tradução portuguesa (demonstrativa)
                </p>
                <p className="text-[var(--dalet-ink)] leading-relaxed">
                  {passage.demoPortugueseSentence}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-medium text-[var(--dalet-olive-800)]">
                  Sequência na ordem do texto original
                </p>
                <p className="text-[var(--dalet-ink-muted)] leading-relaxed">
                  {passage.demoOriginalOrderSentence}
                </p>
              </div>
            </div>
          </section>

          {/* Alinhamento palavra por palavra */}
          <section
            aria-label="Alinhamento interlinear palavra por palavra"
            className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--dalet-ink-subtle)]">
              <span>
                Clique na palavra para abrir a ficha, no código Strong para o dicionário ou no termo original para dados linguísticos.
              </span>
              <span className="font-dalet-mono">
                {orderedTokens.length} unidades
              </span>
            </div>

            <div
              dir={isRtlDisplay ? 'rtl' : 'ltr'}
              className="flex flex-wrap gap-3"
            >
              {orderedTokens.map((token) => {
                const isSelected = selectedToken?.id === token.id;
                return (
                  <article
                    key={token.id}
                    dir="ltr"
                    className={`min-w-[148px] max-w-[210px] flex-1 rounded-md border p-3.5 flex flex-col justify-between gap-2 transition-all duration-150 ${
                      isSelected
                        ? 'bg-[var(--dalet-surface-subtle)] border-[var(--dalet-gold-600)] ring-1 ring-[var(--dalet-gold-500)]/45'
                        : 'bg-[var(--dalet-ivory)]/75 border-[var(--dalet-border)] hover:border-[var(--dalet-olive-700)]/65'
                    }`}
                  >
                    {/* Linha 1: Posição e número Strong clicável */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-dalet-mono text-[11px] text-[var(--dalet-ink-subtle)]">
                        #{orderMode === 'original' ? token.originalOrder : token.portugueseOrder}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleOpenStrongCode(token.strongCode, token)}
                        title={`Abrir ${token.strongCode} no Dicionário Strong`}
                        className="font-dalet-mono text-xs font-semibold text-[var(--dalet-gold-700)] hover:underline cursor-pointer focus-visible:outline-none focus-visible:underline"
                      >
                        {token.strongCode}
                      </button>
                    </div>

                    {/* Linha 2: Palavra original clicável (abre dados linguísticos) */}
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedTokenId(token.id);
                        setPanelFocusTab('linguistic');
                        setWordSheetOpen(true);
                      }}
                      title="Visualizar informações linguísticas"
                      className="py-1 text-left cursor-pointer focus-visible:outline-none focus-visible:underline"
                    >
                      <span
                        dir={testament === 'AT' ? 'rtl' : 'ltr'}
                        lang={testament === 'AT' ? 'he' : 'el'}
                        className="block font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)] hover:text-[var(--dalet-olive-700)] transition-colors"
                      >
                        {token.originalWord}
                      </span>
                    </button>

                    {/* Linha 3: Transliteração, pronúncia e tradução alinhada clicável (abre ficha lexical) */}
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedTokenId(token.id);
                        setPanelFocusTab('lexical');
                        setWordSheetOpen(true);
                      }}
                      className="text-left space-y-1 pt-2 border-t border-[var(--dalet-border)] cursor-pointer focus-visible:outline-none"
                    >
                      <p className="text-xs italic text-[var(--dalet-ink-muted)] truncate">
                        {token.transliteration}
                      </p>

                      {showPronunciation && (
                        <p className="text-[11px] text-[var(--dalet-ink-subtle)] truncate">
                          {token.pronunciation}
                        </p>
                      )}

                      <p className="text-sm font-semibold text-[var(--dalet-olive-900)]">
                        {token.portugueseText}
                      </p>

                      {showMorphology && (
                        <p className="text-[11px] leading-snug text-[var(--dalet-ink-subtle)] pt-0.5">
                          {token.partOfSpeech}
                        </p>
                      )}
                    </button>
                  </article>
                );
              })}
            </div>
          </section>
        </div>

        {/* Bottom Sheet de análise lexical e morfológica da palavra selecionada */}
        <DaletBottomSheet
          isOpen={wordSheetOpen && Boolean(selectedToken)}
          onClose={() => setWordSheetOpen(false)}
          size="lg"
          subtitle={
            selectedToken
              ? `${passage.reference} · ${selectedToken.strongCode}`
              : undefined
          }
          title={
            selectedToken
              ? `${selectedToken.originalWord} — ${selectedToken.portugueseText}`
              : 'Análise de Palavra'
          }
          ariaLabel="Detalhes da palavra no texto interlinear"
          contentClassName="p-4 sm:p-5"
        >
          <InterlinearWordDetailPanel
            token={selectedToken}
            testament={testament}
            focusTab={panelFocusTab}
            onChangeFocusTab={setPanelFocusTab}
            onOpenStrongCode={(code, token) => {
              setWordSheetOpen(false);
              handleOpenStrongCode(code, token);
            }}
            onOpenLanguagesLab={() => {
              setWordSheetOpen(false);
              onNavigateModule('laboratorio-idiomas');
            }}
            onOpenReferenceInReader={(reference, token) => {
              setWordSheetOpen(false);
              handleOpenReferenceInReader(reference, token);
            }}
          />
        </DaletBottomSheet>
      </div>
    </div>
  );
}
