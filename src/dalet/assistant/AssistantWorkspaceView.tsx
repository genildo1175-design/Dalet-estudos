import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Sparkles } from 'lucide-react';
import { DaletBottomSheet } from '../ui/DaletBottomSheet';
import { createAssistantAiService } from './assistantAiService';
import { INVESTIGATION_MODES } from './verifiableSourcesRetriever';
import {
  ASSISTANT_PREFILL_KEY,
  type AssistantHostBridge,
  AssistantInvestigationResult,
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

const EXAMPLE_QUESTIONS = [
  'O que são os serafins?',
  'O que significa nascer de novo? (João 3)',
  'Explique Romanos 8:28',
];

interface AssistantWorkspaceViewProps {
  initialMode?: InvestigationModeId;
  initialReference?: string;
  initialStrongCode?: string;
  initialQuery?: string;
  hostBridge: AssistantHostBridge;
}

export function AssistantWorkspaceView({
  initialMode = 'passagens',
  initialReference = '',
  initialStrongCode = '',
  initialQuery = '',
  hostBridge,
}: AssistantWorkspaceViewProps) {
  const aiService = useMemo(() => createAssistantAiService(), []);
  const [activeTab, setActiveTab] = useState<'perguntar' | 'salvos'>('perguntar');
  const [selectedMode, setSelectedMode] = useState<InvestigationModeId>(initialMode);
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
      const response = await aiService.runInvestigation({
        mode: selectedMode,
        query: query.trim() || `Investigar ${activeModeMeta.label.toLowerCase()}`,
        reference: reference.trim(),
        strongCode: strongCode.trim(),
        researcherNotes: researcherNotes.trim(),
        forceRefresh,
      });
      setResult(response);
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
    setActiveTab('perguntar');
  };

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
    <div className="mx-auto max-w-[920px] space-y-5 px-4 py-5 sm:px-6">
      {/* Cabeçalho curto: a pergunta vem logo abaixo, sem nada no caminho */}
      <header>
        <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[var(--dalet-gold-700)]">
          IA + fontes verificáveis
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-[var(--dalet-olive-950)]">
          Assistente de Investigação
        </h1>
        <p className="mt-1.5 text-base leading-relaxed text-[var(--dalet-ink-muted)]">
          Pergunte qualquer coisa sobre a Bíblia. A IA consulta primeiro as bases do
          Dalet — texto, Strong, interlinear, referências cruzadas e comentários
          clássicos — e responde com as fontes e as referências para você conferir.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('perguntar')}
            className={`min-h-[44px] whitespace-nowrap rounded-full border px-4 py-2 text-[15px] font-semibold transition-colors cursor-pointer ${
              activeTab === 'perguntar'
                ? 'border-[var(--dalet-olive-900)] bg-[var(--dalet-olive-900)] text-[var(--dalet-on-olive)]'
                : 'border-[var(--dalet-border)] bg-[var(--dalet-surface)] text-[var(--dalet-olive-950)]'
            }`}
          >
            Perguntar
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('salvos')}
            className={`min-h-[44px] whitespace-nowrap rounded-full border px-4 py-2 text-[15px] font-semibold transition-colors cursor-pointer ${
              activeTab === 'salvos'
                ? 'border-[var(--dalet-olive-900)] bg-[var(--dalet-olive-900)] text-[var(--dalet-on-olive)]'
                : 'border-[var(--dalet-border)] bg-[var(--dalet-surface)] text-[var(--dalet-olive-950)]'
            }`}
          >
            Estudos salvos ({savedStudies.length})
          </button>
        </div>
      </header>

      {activeTab === 'perguntar' ? (
        <>
          {/* Campo de pergunta: primeiro e grande, como Genildo pediu */}
          <section className="rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4 sm:p-5">
            <form onSubmit={handleInvestigate} className="space-y-4">
              <div>
                <label
                  htmlFor="assistant-query-input"
                  className="block text-lg font-semibold text-[var(--dalet-olive-950)]"
                >
                  O que você quer perguntar?
                </label>
                <textarea
                  id="assistant-query-input"
                  rows={3}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Ex.: O que são os serafins? · Explique Romanos 8:28 · O que significa nascer de novo?"
                  className="mt-2 w-full rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-4 text-[17px] leading-relaxed text-[var(--dalet-ink)] placeholder:text-[var(--dalet-ink-subtle)] focus:border-[var(--dalet-linked-word)] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {EXAMPLE_QUESTIONS.map((example) => (
                  <button
                    key={example}
                    type="button"
                    onClick={() => setQuery(example)}
                    className="min-h-[40px] rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] px-3.5 py-1.5 text-sm font-medium text-[var(--dalet-olive-950)] cursor-pointer"
                  >
                    {example}
                  </button>
                ))}
              </div>

              <button
                type="submit"
                disabled={loadingAi}
                className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl border border-[var(--dalet-olive-900)] bg-[var(--dalet-olive-900)] px-6 py-3.5 text-[17px] font-semibold text-[var(--dalet-on-olive)] transition-opacity disabled:opacity-60 cursor-pointer sm:w-auto"
              >
                <Sparkles className="h-5 w-5 shrink-0" aria-hidden />
                {loadingAi ? 'Consultando as bases e perguntando à IA…' : 'Perguntar à IA'}
              </button>

              {loadingAi && (
                <p aria-live="polite" className="text-base text-[var(--dalet-ink-muted)]">
                  Aguarde um pouco: a IA está lendo as fontes do Dalet antes de responder.
                </p>
              )}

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
                  className="min-h-[44px] text-[15px] font-semibold text-[var(--dalet-linked-word)] cursor-pointer"
                >
                  {showOptions ? 'Ocultar opções' : 'Opções: passagem, Strong, tipo de investigação'}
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
                      <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3">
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
          <details className="rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4 sm:p-5">
            <summary className="min-h-[44px] cursor-pointer text-base font-semibold text-[var(--dalet-olive-950)]">
              Fontes do Dalet que acompanham a pergunta (
              {loadingPreview ? 'consultando…' : `${previewSnippets.length} registros`})
            </summary>
            <p className="mt-2 text-[15px] leading-relaxed text-[var(--dalet-ink-muted)]">
              Só estes registros, encontrados nas bases do Dalet a partir da sua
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
        <section className="rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4 sm:p-5">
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
            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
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
