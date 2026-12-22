import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { ChevronDown, Sparkles } from 'lucide-react';
import { DaletBottomSheet } from '../ui/DaletBottomSheet';
import { BannerRevista, SumarioRevista } from '../ui';
import IMG_ABRAAO_SARA from '../../assets/images/genealogias/abraao-sara-tendas.webp';
import {
  loadPersistedValue,
  oneOf,
  persistValue,
} from '../core/usePersistedState';
import { createAssistantAiService } from './assistantAiService';
import { INVESTIGATION_MODES } from './verifiableSourcesRetriever';
import {
  ASSISTANT_PREFILL_KEY,
  type AssistantHostBridge,
  AssistantInvestigationResult,
  type AssistantQuestionContext,
  GroundedSourceSnippet,
  InvestigationModeId,
  SavedInvestigationStudy,
} from './contracts';
import { InvestigationDossierView } from './InvestigationDossierView';
import {
  buildInvestigationMarkdown,
  createSavedStudyRecord,
  loadSavedStudies,
  persistSavedStudies,
} from './savedStudiesStore';

interface AssistantWorkspaceViewProps {
  initialMode?: InvestigationModeId;
  initialReference?: string;
  initialStrongCode?: string;
  initialQuery?: string;
  /** Busca universal: estudo salvo para abrir direto. */
  initialSavedStudyId?: string;
  savedStudyRequestNonce?: number;
  /**
   * Página cheia (padrão revista Genealogias, 22 dez 2026) ou
   * painel estreito do Workspace: no painel, sem manchete de
   * página, sem banner e sem sumário — só o cabeçalho enxuto.
   */
  variante?: 'pagina' | 'painel';
  hostBridge: AssistantHostBridge;
}

export function AssistantWorkspaceView({
  initialMode,
  initialReference = '',
  initialStrongCode = '',
  initialQuery = '',
  initialSavedStudyId,
  savedStudyRequestNonce,
  variante = 'pagina',
  hostBridge,
}: AssistantWorkspaceViewProps) {
  const aiService = useMemo(() => createAssistantAiService(), []);
  const [activeTab, setActiveTab] = useState<'perguntar' | 'salvos'>('perguntar');
  // Modo de investigação lembrado; um modo pedido por quem abre
  // (initialMode) ou o de um estudo salvo aberto não apaga a
  // escolha salva — só a troca nos botões grava.
  const [selectedMode, setSelectedMode] = useState<InvestigationModeId>(
    () =>
      initialMode ??
      loadPersistedValue(
        'dalet-assistente-modo-v1',
        'passagens',
        oneOf(INVESTIGATION_MODES.map((item) => item.id)),
      ),
  );
  const [reference, setReference] = useState<string>(initialReference);
  const [strongCode, setStrongCode] = useState<string>(initialStrongCode);
  const [query, setQuery] = useState<string>(initialQuery);
  const [researcherNotes, setResearcherNotes] = useState<string>('');
  const [forceRefresh, setForceRefresh] = useState<boolean>(false);
  const [showOptions, setShowOptions] = useState<boolean>(false);

  const [previewSnippets, setPreviewSnippets] = useState<GroundedSourceSnippet[]>([]);
  const [loadingPreview, setLoadingPreview] = useState<boolean>(false);
  const [loadingAi, setLoadingAi] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<AssistantInvestigationResult | null>(null);
  // Conversa: a última pergunta e a forma dela, para o seguimento
  // ("e no Novo Testamento?", "mostra mais 10"). Estado passageiro:
  // não persiste ao fechar o app, e "Nova conversa" limpa.
  const [lastExchange, setLastExchange] = useState<{
    query: string;
    context: AssistantQuestionContext | null;
  } | null>(null);

  const [savedStudies, setSavedStudies] = useState<SavedInvestigationStudy[]>(() =>
    loadSavedStudies(),
  );
  const [copiedStudyId, setCopiedStudyId] = useState<string | null>(null);
  const [inspectedSnippet, setInspectedSnippet] =
    useState<GroundedSourceSnippet | null>(null);
  const [previewedStudy, setPreviewedStudy] =
    useState<SavedInvestigationStudy | null>(null);

  const resultRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (initialMode) setSelectedMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (initialReference) setReference(initialReference);
  }, [initialReference]);

  useEffect(() => {
    if (initialStrongCode) setStrongCode(initialStrongCode);
  }, [initialStrongCode]);

  useEffect(() => {
    if (initialQuery) setQuery(initialQuery);
  }, [initialQuery]);

  // Pergunta trazida da busca comum ("Perguntar à IA"): preenche o campo.
  useEffect(() => {
    try {
      const prefill = window.localStorage.getItem(ASSISTANT_PREFILL_KEY);
      if (prefill) {
        window.localStorage.removeItem(ASSISTANT_PREFILL_KEY);
        setQuery(prefill);
        setActiveTab('perguntar');
      }
    } catch {
      // localStorage indisponível: segue sem pré-preenchimento
    }
  }, []);

  const activeModeMeta = useMemo(
    () =>
      INVESTIGATION_MODES.find((item) => item.id === selectedMode) ?? INVESTIGATION_MODES[0],
    [selectedMode],
  );

  // Carrega prévia das fontes locais verificáveis sob demanda com debounce leve
  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(async () => {
      setLoadingPreview(true);
      try {
        const snippets = await aiService.previewVerifiableSources({
          mode: selectedMode,
          query,
          reference,
          strongCode,
        });
        if (active) {
          setPreviewSnippets(snippets);
        }
      } catch {
        if (active) {
          setPreviewSnippets([]);
        }
      } finally {
        if (active) {
          setLoadingPreview(false);
        }
      }
    }, 180);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [aiService, selectedMode, query, reference, strongCode]);

  const handleSelectMode = (modeId: InvestigationModeId) => {
    setSelectedMode(modeId);
    persistValue('dalet-assistente-modo-v1', modeId);
    setErrorMessage(null);
  };

  const handleInvestigate = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);

    if (!query.trim() && !reference.trim() && !strongCode.trim()) {
      setErrorMessage(
        'Escreva uma pergunta no campo acima — por exemplo: “O que são os serafins?” ou “Romanos 8:28”.',
      );
      return;
    }

    setLoadingAi(true);
    try {
      const askedQuery =
        query.trim() || `Investigar ${activeModeMeta.label.toLowerCase()}`;
      const response = await aiService.runInvestigation({
        mode: selectedMode,
        query: askedQuery,
        reference: reference.trim(),
        strongCode: strongCode.trim(),
        researcherNotes: researcherNotes.trim(),
        forceRefresh,
        previousQuery: lastExchange?.query ?? '',
        previousContext: lastExchange?.context ?? null,
      });
      setResult(response);
      setLastExchange({
        query: askedQuery,
        context: response.questionContext ?? null,
      });
      setForceRefresh(false);
      window.setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Não foi possível concluir a investigação assistida.';
      setErrorMessage(msg);
    } finally {
      setLoadingAi(false);
    }
  };

  const handleSaveStudy = (customTitle: string) => {
    if (!result) return;
    const newEntry = createSavedStudyRecord({
      title: customTitle.trim() || result.summaryTitle,
      mode: selectedMode,
      modeLabel: activeModeMeta.label,
      reference: reference.trim(),
      strongCode: strongCode.trim(),
      query: query.trim(),
      researcherNotes: researcherNotes.trim(),
      result,
    });
    const nextList = [newEntry, ...savedStudies];
    persistSavedStudies(nextList);
    setSavedStudies(nextList);
  };

  const handleDeleteSavedStudy = (id: string) => {
    const nextList = savedStudies.filter((item) => item.id !== id);
    persistSavedStudies(nextList);
    setSavedStudies(nextList);
  };

  const handleLoadSavedStudy = (study: SavedInvestigationStudy) => {
    setSelectedMode(study.mode);
    setReference(study.reference);
    setStrongCode(study.strongCode);
    setQuery(study.query);
    setResearcherNotes(study.researcherNotes);
    setResult(study.result);
    setLastExchange({
      query: study.query,
      context: study.result.questionContext ?? null,
    });
    setActiveTab('perguntar');
  };

  // Estudo salvo pedido pela busca universal abre restaurado.
  useEffect(() => {
    if (!initialSavedStudyId) return;
    const estudo = loadSavedStudies().find(
      (item) => item.id === initialSavedStudyId,
    );
    if (estudo) handleLoadSavedStudy(estudo);
    // Só quando chega um pedido novo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialSavedStudyId, savedStudyRequestNonce]);

  const handleCopySavedStudy = async (study: SavedInvestigationStudy) => {
    const md = buildInvestigationMarkdown(study);
    try {
      await navigator.clipboard.writeText(md);
      setCopiedStudyId(study.id);
      window.setTimeout(() => setCopiedStudyId(null), 2000);
    } catch {
      // Clipboard indisponível
    }
  };

  const inputClass =
    'w-full rounded-xl border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] px-4 py-3 text-base text-[var(--dalet-ink)] placeholder:text-[var(--dalet-ink-subtle)] focus:border-[var(--dalet-linked-word)] focus:outline-none';
  const labelClass =
    'block text-sm font-semibold text-[var(--dalet-ink-muted)]';

  return (
    <div className={variante === 'pagina' ? 'mx-auto w-full min-w-0 max-w-[1440px] space-y-4 px-4 py-3 sm:px-5 sm:py-4 lg:px-6' : 'w-full min-w-0 space-y-4'}>
      {variante === 'pagina' ? (
        <>
          {/* Padrão revista Genealogias (22 dez 2026): manchete,
              sumário interno único, linha fina e banner. */}
          <SumarioRevista
            rotulo="DALET | INVESTIGAÇÃO"
            titulo="DALET | INVESTIGAÇÃO"
            chamada="Pergunte com calma: a resposta vem das bases do Dalet, com as fontes que foram consultadas."
            acompanharRolagem={false}
            secaoAtiva={activeTab}
            itens={[
              {
                id: 'perguntar',
                rotulo: 'Perguntar',
                onSelecionar: () => setActiveTab('perguntar'),
              },
              {
                id: 'salvos',
                rotulo: `Estudos salvos (${savedStudies.length})`,
                onSelecionar: () => setActiveTab('salvos'),
              },
            ]}
          />
          {activeTab === 'perguntar' && !result && (
            <BannerRevista
              imagem={IMG_ABRAAO_SARA}
              imagemAlt="Abraão e Sara junto às tendas em pintura clássica"
              selo="Investigação em destaque"
              titulo="Quem foi Abraão — e por que ele saiu de Ur?"
              rotuloAcessivel="Preencher a pergunta: quem foi Abraão, e por que ele saiu de Ur?"
              onAbrir={() =>
                setQuery('Quem foi Abraão — e por que ele saiu de Ur?')
              }
            />
          )}
        </>
      ) : (
        /* Painel do Workspace: cabeçalho enxuto, sem manchete de
           página cheia — título, frase curta e estudos salvos. */
        <header>
          <h2 className="font-serif text-[26px] font-semibold leading-tight tracking-tight text-[var(--dalet-olive-950)] sm:text-3xl">
            Assistente de Investigação
          </h2>
          <div className="mt-0.5 flex items-center justify-between gap-3">
            <p className="min-w-0 text-base text-[var(--dalet-ink-muted)]">
              Pergunte qualquer coisa sobre a Bíblia.
            </p>
            <button
              type="button"
              onClick={() =>
                setActiveTab((tab) =>
                  tab === 'salvos' ? 'perguntar' : 'salvos',
                )
              }
              className="min-h-[44px] shrink-0 whitespace-nowrap px-1 text-sm font-semibold text-[var(--dalet-linked-word)] underline-offset-4 hover:underline cursor-pointer"
            >
              {activeTab === 'salvos'
                ? 'Voltar à pergunta'
                : `Estudos salvos (${savedStudies.length})`}
            </button>
          </div>
        </header>
      )}

      {activeTab === 'perguntar' ? (
        <>
          {/* Campo de pergunta: primeiro e grande, como Genildo pediu */}
          <section className="rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-3.5 sm:p-5">
            <form onSubmit={handleInvestigate} className="space-y-3.5">
              <div>
                <label
                  htmlFor="assistant-query-input"
                  className="sr-only"
                >
                  O que você quer perguntar?
                </label>
                <textarea
                  id="assistant-query-input"
                  rows={3}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Escreva sua pergunta…"
                  className="w-full rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-4 text-[17px] leading-relaxed text-[var(--dalet-ink)] placeholder:text-[var(--dalet-ink-subtle)] focus:border-[var(--dalet-linked-word)] focus:outline-none"
                />
              </div>

              {lastExchange && (
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] px-3.5 py-2 text-[15px] leading-relaxed text-[var(--dalet-ink-muted)] [overflow-wrap:anywhere]">
                  <span className="min-w-0">
                    Continuando a conversa: “{lastExchange.query}” — você pode
                    perguntar “e no Novo Testamento?”, “e os maiores?” ou
                    “mostra mais 10”.
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setLastExchange(null);
                      setResult(null);
                      setQuery('');
                      setErrorMessage(null);
                    }}
                    className="min-h-[44px] shrink-0 font-semibold text-[var(--dalet-linked-word)] underline-offset-4 hover:underline cursor-pointer"
                  >
                    Nova conversa
                  </button>
                </div>
              )}

              <button
                type="submit"
                disabled={loadingAi}
                className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl border border-[var(--dalet-olive-900)] bg-[var(--dalet-olive-900)] px-6 py-3.5 text-[17px] font-semibold text-[var(--dalet-on-olive)] transition-opacity disabled:opacity-60 cursor-pointer sm:w-auto"
              >
                <Sparkles className="h-5 w-5 shrink-0" aria-hidden />
                {loadingAi ? 'Medindo na base e perguntando…' : 'Pergunte à IA'}
              </button>

              {errorMessage && (
                <div
                  role="alert"
                  className="rounded-xl border border-[var(--dalet-danger)] bg-[var(--dalet-surface-subtle)] p-4 text-base leading-relaxed text-[var(--dalet-danger)]"
                >
                  {errorMessage}
                </div>
              )}

              {/* Opções avançadas recolhidas: não escondem a pergunta */}
              <div className="border-t border-[var(--dalet-border)] pt-3">
                <button
                  type="button"
                  onClick={() => setShowOptions((v) => !v)}
                  aria-expanded={showOptions}
                  aria-label="Opções: passagem, Strong, tipo de investigação e notas"
                  className="flex min-h-[44px] items-center gap-1.5 text-[15px] font-semibold text-[var(--dalet-linked-word)] cursor-pointer"
                >
                  Opções
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 transition-transform ${showOptions ? 'rotate-180' : ''}`}
                    aria-hidden
                  />
                </button>

                {showOptions && (
                  <div className="mt-3 space-y-4">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label htmlFor="assistant-ref-input" className={labelClass}>
                          Passagem (opcional)
                        </label>
                        <input
                          id="assistant-ref-input"
                          type="text"
                          value={reference}
                          onChange={(e) => setReference(e.target.value)}
                          placeholder="Ex.: Romanos 3:24"
                          className={`mt-1.5 ${inputClass}`}
                        />
                      </div>
                      <div>
                        <label htmlFor="assistant-strong-input" className={labelClass}>
                          Código Strong (opcional)
                        </label>
                        <input
                          id="assistant-strong-input"
                          type="text"
                          value={strongCode}
                          onChange={(e) => setStrongCode(e.target.value)}
                          placeholder="Ex.: H7225 ou G3056"
                          className={`mt-1.5 font-mono ${inputClass}`}
                        />
                      </div>
                    </div>

                    <div>
                      <p className={labelClass}>
                        Tipo de investigação: {activeModeMeta.label}
                      </p>
                      <p className="mt-1 text-[15px] leading-relaxed text-[var(--dalet-ink-muted)]">
                        {activeModeMeta.description}
                      </p>
                      <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                        {INVESTIGATION_MODES.map((m) => {
                          const active = m.id === selectedMode;
                          return (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => handleSelectMode(m.id)}
                              className={`min-h-[44px] rounded-xl border px-3 py-2 text-left text-[15px] font-semibold transition-colors cursor-pointer ${
                                active
                                  ? 'border-[var(--dalet-olive-900)] bg-[var(--dalet-olive-900)] text-[var(--dalet-on-olive)]'
                                  : 'border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] text-[var(--dalet-olive-950)]'
                              }`}
                            >
                              {m.shortLabel}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="assistant-notes-input" className={labelClass}>
                        Suas notas (opcional)
                      </label>
                      <textarea
                        id="assistant-notes-input"
                        rows={2}
                        value={researcherNotes}
                        onChange={(e) => setResearcherNotes(e.target.value)}
                        placeholder="Hipóteses suas ou delimitações para organizar o estudo…"
                        className={`mt-1.5 ${inputClass}`}
                      />
                    </div>

                    <label className="flex min-h-[44px] items-center gap-2.5 text-[15px] text-[var(--dalet-ink-muted)] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={forceRefresh}
                        onChange={(e) => setForceRefresh(e.target.checked)}
                        className="h-5 w-5"
                      />
                      Perguntar de novo, sem usar a resposta guardada
                    </label>
                  </div>
                )}
              </div>
            </form>
          </section>

          {/* Resposta */}
          <div ref={resultRef} className="scroll-mt-4">
            <InvestigationDossierView
              result={result}
              loading={loadingAi}
              mode={selectedMode}
              modeLabel={activeModeMeta.label}
              reference={reference}
              strongCode={strongCode}
              query={query}
              researcherNotes={researcherNotes}
              onSaveStudy={handleSaveStudy}
              hostBridge={hostBridge}
            />
          </div>

          {/* Prévia transparente das fontes que serão enviadas à IA */}
          <details className="rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-3.5 sm:p-5">
            <summary className="min-h-[44px] cursor-pointer text-base font-semibold text-[var(--dalet-olive-950)]">
              Fontes do Dalet que acompanham a pergunta (
              {loadingPreview ? 'consultando…' : `${previewSnippets.length} registros`})
            </summary>
            <p className="mt-2 text-[15px] leading-relaxed text-[var(--dalet-ink-muted)]">
              Só estes textos, encontrados no acervo do Dalet a partir da sua
              pergunta, são enviados como contexto para a IA responder.
            </p>
            {previewSnippets.length > 0 ? (
              <div className="mt-3 space-y-2">
                {previewSnippets.map((snip) => (
                  <button
                    key={snip.id}
                    type="button"
                    onClick={() => setInspectedSnippet(snip)}
                    className="w-full rounded-xl border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-3.5 text-left cursor-pointer"
                  >
                    <span className="block text-sm font-semibold text-[var(--dalet-linked-word)]">
                      {snip.moduleSource}
                    </span>
                    <span className="mt-0.5 block text-base font-semibold text-[var(--dalet-ink)]">
                      {snip.title}
                    </span>
                    <span className="mt-0.5 line-clamp-2 block text-[15px] leading-relaxed text-[var(--dalet-ink-muted)]">
                      {snip.excerpt}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="mt-3 rounded-xl border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-3.5 text-[15px] leading-relaxed text-[var(--dalet-ink-muted)]">
                Nenhum registro específico nas bases locais para esta pergunta ainda;
                a IA informará os limites do que encontrou.
              </p>
            )}
          </details>
        </>
      ) : (
        /* Estudos salvos */
        <section className="rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-3.5 sm:p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--dalet-border)] pb-3">
            <h2 className="font-serif text-2xl font-semibold text-[var(--dalet-olive-950)]">
              Estudos salvos
            </h2>
            <span className="text-[15px] text-[var(--dalet-ink-subtle)]">
              {savedStudies.length} estudo{savedStudies.length === 1 ? '' : 's'}
            </span>
          </div>

          {savedStudies.length === 0 ? (
            <div className="py-8 text-center">
              <p className="font-serif text-xl font-semibold text-[var(--dalet-olive-950)]">
                Nenhum estudo salvo ainda.
              </p>
              <p className="mx-auto mt-1.5 max-w-md text-base leading-relaxed text-[var(--dalet-ink-muted)]">
                Faça uma pergunta ao Assistente e toque em “Salvar estudo” na resposta
                para guardá-la aqui.
              </p>
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
              {savedStudies.map((study) => (
                <article
                  key={study.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-gold-700)]">
                      <span>{study.modeLabel}</span>
                      <span className="text-[var(--dalet-ink-subtle)]">
                        {new Date(study.createdAt).toLocaleDateString('pt-BR')}
                      </span>
                    </div>
                    <h3 className="mt-1 font-serif text-xl font-semibold text-[var(--dalet-olive-950)]">
                      {study.title}
                    </h3>
                    {(study.reference || study.strongCode) && (
                      <p className="mt-0.5 font-mono text-[15px] text-[var(--dalet-linked-word)]">
                        {[study.reference, study.strongCode].filter(Boolean).join(' · ')}
                      </p>
                    )}
                    <p className="mt-2 line-clamp-3 text-[15px] leading-relaxed text-[var(--dalet-ink-muted)]">
                      {study.result.directSynthesis}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 border-t border-[var(--dalet-border)] pt-3">
                    <button
                      type="button"
                      onClick={() => setPreviewedStudy(study)}
                      className="min-h-[44px] whitespace-nowrap rounded-full border border-[var(--dalet-olive-900)] bg-[var(--dalet-olive-900)] px-4 py-2 text-[15px] font-semibold text-[var(--dalet-on-olive)] cursor-pointer"
                    >
                      Visualizar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleLoadSavedStudy(study)}
                      className="min-h-[44px] whitespace-nowrap rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 py-2 text-[15px] font-semibold text-[var(--dalet-olive-950)] cursor-pointer"
                    >
                      Reabrir
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopySavedStudy(study)}
                      className="min-h-[44px] whitespace-nowrap rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 py-2 text-[15px] font-semibold text-[var(--dalet-olive-950)] cursor-pointer"
                    >
                      {copiedStudyId === study.id ? 'Copiado!' : 'Copiar'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSavedStudy(study.id)}
                      className="min-h-[44px] whitespace-nowrap rounded-full border border-[var(--dalet-danger)] bg-[var(--dalet-surface)] px-4 py-2 text-[15px] font-semibold text-[var(--dalet-danger)] cursor-pointer"
                    >
                      Excluir
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Folha de baixo para cima: fonte documental */}
      <DaletBottomSheet
        isOpen={Boolean(inspectedSnippet)}
        onClose={() => setInspectedSnippet(null)}
        size="md"
        subtitle={
          inspectedSnippet
            ? `${inspectedSnippet.moduleSource} · ${inspectedSnippet.verificationStatus}`
            : undefined
        }
        title={inspectedSnippet?.title ?? 'Fonte'}
        ariaLabel="Detalhes completos da fonte"
        contentClassName="p-4 sm:p-5 space-y-3"
      >
        {inspectedSnippet && (
          <div className="space-y-3">
            <div className="rounded-xl border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-4 text-base leading-relaxed text-[var(--dalet-ink)]">
              {inspectedSnippet.excerpt}
            </div>
            <p className="text-[15px] text-[var(--dalet-ink-muted)]">
              Origem:{' '}
              <strong className="text-[var(--dalet-olive-950)]">
                {inspectedSnippet.moduleSource}
              </strong>{' '}
              · Estado: {inspectedSnippet.verificationStatus}
            </p>
          </div>
        )}
      </DaletBottomSheet>

      {/* Folha de baixo para cima: estudo salvo */}
      <DaletBottomSheet
        isOpen={Boolean(previewedStudy)}
        onClose={() => setPreviewedStudy(null)}
        size="xl"
        subtitle={
          previewedStudy
            ? `${previewedStudy.modeLabel}${previewedStudy.reference ? ` · ${previewedStudy.reference}` : ''}`
            : undefined
        }
        title={previewedStudy?.title ?? 'Estudo salvo'}
        ariaLabel="Visualização do estudo salvo"
        contentClassName="p-4 sm:p-5"
      >
        {previewedStudy && (
          <InvestigationDossierView
            result={previewedStudy.result}
            mode={previewedStudy.mode}
            modeLabel={previewedStudy.modeLabel}
            reference={previewedStudy.reference}
            strongCode={previewedStudy.strongCode}
            query={previewedStudy.query}
            researcherNotes={previewedStudy.researcherNotes}
            onSaveStudy={() => {}}
            hostBridge={hostBridge}
          />
        )}
      </DaletBottomSheet>
    </div>
  );
}
