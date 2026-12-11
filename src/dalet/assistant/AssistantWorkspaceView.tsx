import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { DaletBottomSheet } from '../ui/DaletBottomSheet';
import { createAssistantAiService } from './assistantAiService';
import { INVESTIGATION_MODES } from './verifiableSourcesRetriever';
import type {
  AssistantHostBridge,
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
  const [activeTab, setActiveTab] = useState<'bancada' | 'salvos'>('bancada');
  const [selectedMode, setSelectedMode] = useState<InvestigationModeId>(initialMode);
  const [reference, setReference] = useState<string>(initialReference);
  const [strongCode, setStrongCode] = useState<string>(initialStrongCode);
  const [query, setQuery] = useState<string>(initialQuery);
  const [researcherNotes, setResearcherNotes] = useState<string>('');
  const [forceRefresh, setForceRefresh] = useState<boolean>(false);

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
        'Informe uma pergunta, referência bíblica ou código Strong para consultar as fontes e o Gemini.',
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
    setActiveTab('bancada');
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

  return (
    <div className="mx-auto max-w-[1440px] space-y-5 px-4 py-6 sm:px-6 lg:px-8">
      {/* Cabeçalho Editorial do Micronúcleo */}
      <header className="rounded-xl border border-[#E5E3DC] dark:border-[#323B36] bg-white dark:bg-[#1D2320] p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A6843E] dark:text-[#DFB85C]">
              Micronúcleo Independente · Gemini + Fontes Verificáveis
            </p>
            <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-[#1E241C] dark:text-[#F0EDE4]">
              Assistente de Investigação Bíblica
            </h1>
            <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">
              Instrumento auxiliar para investigar passagens, línguas originais, Strong, traduções,
              referências, história, arqueologia, genealogias, cronologia, esboços e comentários —
              com separação estrita entre fatos, hipóteses e interpretações, sem autoridade doutrinária.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('bancada')}
              className={`whitespace-nowrap shrink-0 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'bancada'
                  ? 'border-[#2C3B24] bg-[#2C3B24] text-white dark:border-[#6BC2B2] dark:bg-[#6BC2B2] dark:text-[#131715]'
                  : 'border-[#DCD8CD] bg-[#FAF9F5] text-[#2C3B24] hover:border-[#A6843E] dark:border-[#424E47] dark:bg-[#242B27] dark:text-[#C2C7C0] dark:hover:border-[#D5AA4A] dark:hover:text-[#F0EDE4]'
              }`}
            >
              Bancada de Investigação (15 Eixos)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('salvos')}
              className={`whitespace-nowrap shrink-0 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'salvos'
                  ? 'border-[#1A524F] bg-[#1A524F] text-white dark:border-[#6BC2B2] dark:bg-[#6BC2B2] dark:text-[#131715]'
                  : 'border-[#DCD8CD] bg-[#FAF9F5] text-[#1A524F] hover:border-[#1A524F] dark:border-[#424E47] dark:bg-[#242B27] dark:text-[#6BC2B2] dark:hover:border-[#6BC2B2]'
              }`}
            >
              Estudos Salvos &amp; Organização ({savedStudies.length})
            </button>
          </div>
        </div>
      </header>

      {activeTab === 'bancada' ? (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          {/* Coluna Esquerda: Seleção dos 15 Modos + Consulta + Prévia de Fontes Verificadas */}
          <div className="space-y-4 xl:col-span-5">
            <section className="rounded-xl border border-[#E5E3DC] dark:border-[#323B36] bg-white dark:bg-[#1D2320] p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-[#ECE8DD] dark:border-[#323B36] pb-2.5">
                <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#2C3B24] dark:text-[#82D0C2]">
                  1. Eixo de Investigação (15 Funcionalidades)
                </h2>
                <span className="font-mono text-[11px] tabular-nums text-[#787B72] dark:text-[#9AA39C]">
                  {activeModeMeta.numberLabel}/15
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                {INVESTIGATION_MODES.map((m) => {
                  const active = m.id === selectedMode;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleSelectMode(m.id)}
                      className={`rounded-lg border px-2.5 py-2 text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-[#2C3B24] bg-[#2C3B24] text-white dark:border-[#6BC2B2] dark:bg-[#6BC2B2] dark:text-[#131715]'
                          : 'border-[#DCD8CD] bg-[#FAF9F5] text-[#2C3B24] hover:border-[#A6843E] dark:border-[#323B36] dark:bg-[#242B27] dark:text-[#E5E2D9] dark:hover:border-[#D5AA4A]'
                      }`}
                    >
                      <span
                        className={`block font-mono text-[10px] tabular-nums ${
                          active ? 'text-[#E4C77B] dark:text-[#1F2A1A]' : 'text-[#A6843E] dark:text-[#DFB85C]'
                        }`}
                      >
                        {m.numberLabel}
                      </span>
                      <span className="block truncate text-xs font-semibold">
                        {m.shortLabel}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-lg border border-[#E5E3DC] dark:border-[#323B36] bg-[#FCFAF6] dark:bg-[#242B27] p-3">
                <p className="text-xs font-semibold text-[#1E241C] dark:text-[#F0EDE4]">
                  {activeModeMeta.label}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">
                  {activeModeMeta.description}
                </p>
                <p className="mt-1.5 font-mono text-[11px] text-[#1A524F] dark:text-[#6BC2B2]">
                  Fontes consultadas sob demanda: {activeModeMeta.sourcesLabel}
                </p>
              </div>

              {/* Formulário da Consulta */}
              <form onSubmit={handleInvestigate} className="space-y-3">
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="assistant-ref-input"
                      className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#52564E] dark:text-[#C2C7C0]"
                    >
                      Passagem (opcional)
                    </label>
                    <input
                      id="assistant-ref-input"
                      type="text"
                      value={reference}
                      onChange={(e) => setReference(e.target.value)}
                      placeholder="Ex.: Romanos 3:24"
                      className="mt-1 w-full rounded-lg border border-[#DCD8CD] dark:border-[#424E47] bg-[#FAF9F5] dark:bg-[#161B18] px-3 py-2 text-xs text-[#1E241C] dark:text-[#F0EDE4] placeholder:text-[#8A8D84] dark:placeholder:text-[#8A948D] focus:border-[#1A524F] dark:focus:border-[#6BC2B2] focus:bg-white dark:focus:bg-[#1D2320] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="assistant-strong-input"
                      className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#52564E] dark:text-[#C2C7C0]"
                    >
                      Código Strong (opcional)
                    </label>
                    <input
                      id="assistant-strong-input"
                      type="text"
                      value={strongCode}
                      onChange={(e) => setStrongCode(e.target.value)}
                      placeholder="Ex.: H7225 ou G3056"
                      className="mt-1 w-full rounded-lg border border-[#DCD8CD] dark:border-[#424E47] bg-[#FAF9F5] dark:bg-[#161B18] px-3 py-2 font-mono text-xs text-[#1E241C] dark:text-[#F0EDE4] placeholder:text-[#8A8D84] dark:placeholder:text-[#8A948D] focus:border-[#1A524F] dark:focus:border-[#6BC2B2] focus:bg-white dark:focus:bg-[#1D2320] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="assistant-query-input"
                    className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#52564E] dark:text-[#C2C7C0]"
                  >
                    Pergunta ou diretriz de pesquisa
                  </label>
                  <textarea
                    id="assistant-query-input"
                    rows={3}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={activeModeMeta.placeholder}
                    className="mt-1 w-full rounded-lg border border-[#DCD8CD] dark:border-[#424E47] bg-[#FAF9F5] dark:bg-[#161B18] p-3 text-xs leading-relaxed text-[#1E241C] dark:text-[#F0EDE4] placeholder:text-[#8A8D84] dark:placeholder:text-[#8A948D] focus:border-[#1A524F] dark:focus:border-[#6BC2B2] focus:bg-white dark:focus:bg-[#1D2320] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="assistant-notes-input"
                    className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#52564E] dark:text-[#C2C7C0]"
                  >
                    Notas do pesquisador (opcional)
                  </label>
                  <textarea
                    id="assistant-notes-input"
                    rows={2}
                    value={researcherNotes}
                    onChange={(e) => setResearcherNotes(e.target.value)}
                    placeholder="Inclua hipóteses pessoais ou delimitações para organizar o estudo..."
                    className="mt-1 w-full rounded-lg border border-[#DCD8CD] dark:border-[#424E47] bg-[#FAF9F5] dark:bg-[#161B18] p-2.5 text-xs leading-relaxed text-[#1E241C] dark:text-[#F0EDE4] placeholder:text-[#8A8D84] dark:placeholder:text-[#8A948D] focus:border-[#1A524F] dark:focus:border-[#6BC2B2] focus:bg-white dark:focus:bg-[#1D2320] focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <label className="flex items-center gap-2 text-xs text-[#52564E] dark:text-[#C2C7C0] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={forceRefresh}
                      onChange={(e) => setForceRefresh(e.target.checked)}
                      className="rounded border-[#DCD8CD] dark:border-[#46534C] text-[#1A524F] accent-[#6BC2B2]"
                    />
                    Ignorar cache nesta consulta
                  </label>

                  <button
                    type="submit"
                    disabled={loadingAi}
                    className="whitespace-nowrap rounded-lg border border-[#1A524F] bg-[#1A524F] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#143F3C] dark:border-[#6BC2B2] dark:bg-[#6BC2B2] dark:text-[#131715] dark:hover:bg-[#82D0C2] disabled:opacity-60 cursor-pointer"
                  >
                    {loadingAi ? 'Investigando com Gemini...' : 'Executar Investigação'}
                  </button>
                </div>
              </form>

              {errorMessage && (
                <div
                  role="alert"
                  className="rounded-lg border border-[#DFC7BE] dark:border-[#633831] bg-[#FCF6F3] dark:bg-[#2B1B19] p-3 text-xs text-[#844332] dark:text-[#F09B8C]"
                >
                  {errorMessage}
                </div>
              )}
            </section>

            {/* Prévia transparente das fontes verificáveis recuperadas sob demanda */}
            <section className="rounded-xl border border-[#E5E3DC] dark:border-[#323B36] bg-white dark:bg-[#1D2320] p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-[#ECE8DD] dark:border-[#323B36] pb-2">
                <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#2C3B24] dark:text-[#82D0C2]">
                  2. Contexto Verificável Enviado ao Gemini
                </h2>
                <span className="font-mono text-[11px] tabular-nums text-[#787B72] dark:text-[#9AA39C]">
                  {loadingPreview
                    ? 'Consultando...'
                    : `${previewSnippets.length} registros`}
                </span>
              </div>
              <p className="text-[11px] leading-relaxed text-[#6B6F66] dark:text-[#9AA39C]">
                Apenas estes registros filtrados sob demanda (sem carregar bases inteiras) serão enviados como contexto documental para a análise.
              </p>

              {previewSnippets.length > 0 ? (
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {previewSnippets.map((snip) => (
                    <button
                      key={snip.id}
                      type="button"
                      onClick={() => setInspectedSnippet(snip)}
                      className="w-full text-left rounded-lg border border-[#E5E3DC] dark:border-[#323B36] bg-[#FCFAF6] dark:bg-[#242B27] p-2.5 text-xs hover:border-[#1A524F] dark:hover:border-[#6BC2B2] transition-colors cursor-pointer"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-semibold text-[#1A524F] dark:text-[#6BC2B2]">
                          {snip.moduleSource}
                        </span>
                        <span className="font-mono text-[10px] text-[#787B72] dark:text-[#9AA39C]">
                          {snip.verificationStatus}
                        </span>
                      </div>
                      <p className="mt-0.5 font-medium text-[#1E241C] dark:text-[#F0EDE4]">
                        {snip.title}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-[11px] text-[#52564E] dark:text-[#C2C7C0]">
                        {snip.excerpt}
                      </p>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="rounded-lg border border-[#E5E3DC] dark:border-[#323B36] bg-[#FAF9F5] dark:bg-[#242B27] p-3 text-xs text-[#6B6F66] dark:text-[#9AA39C]">
                  Nenhum registro específico correspondente nas bases locais para este filtro; o assistente informará os limites documentais.
                </p>
              )}
            </section>
          </div>

          {/* Coluna Direita: Dossiê Completo */}
          <div className="xl:col-span-7">
            <InvestigationDossierView
              result={result}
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
        </div>
      ) : (
        /* Aba de Estudos Salvos & Organização */
        <section className="rounded-xl border border-[#E5E3DC] dark:border-[#323B36] bg-white dark:bg-[#1D2320] p-5 space-y-4">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between border-b border-[#ECE8DD] dark:border-[#323B36] pb-3">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#1E241C] dark:text-[#F0EDE4]">
                Estudos Salvos &amp; Cadernos Organizados
              </h2>
              <p className="text-xs text-[#52564E] dark:text-[#C2C7C0]">
                Reabra investigações anteriores, copie em Markdown ou organize estudos por tema e referência.
              </p>
            </div>
            <span className="font-mono text-xs tabular-nums text-[#787B72] dark:text-[#9AA39C]">
              {savedStudies.length} estudo{savedStudies.length === 1 ? '' : 's'}
            </span>
          </div>

          {savedStudies.length === 0 ? (
            <div className="rounded-lg border border-[#E5E3DC] dark:border-[#323B36] bg-[#FAF9F5] dark:bg-[#242B27] p-8 text-center">
              <p className="font-serif text-lg font-semibold text-[#1E241C] dark:text-[#F0EDE4]">
                Nenhum estudo salvo ainda.
              </p>
              <p className="mt-1 text-xs text-[#52564E] dark:text-[#C2C7C0]">
                Execute uma investigação na bancada e clique em &ldquo;Salvar estudo&rdquo; para arquivá-la aqui.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {savedStudies.map((study) => (
                <article
                  key={study.id}
                  className="flex flex-col justify-between rounded-xl border border-[#E5E3DC] dark:border-[#323B36] bg-[#FCFAF6] dark:bg-[#242B27] p-4 space-y-3"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#A6843E] dark:text-[#DFB85C]">
                      <span>{study.modeLabel}</span>
                      <span className="font-mono text-[#787B72] dark:text-[#9AA39C]">
                        {new Date(study.createdAt).toLocaleDateString('pt-BR')}
                      </span>
                    </div>
                    <h3 className="mt-1 font-serif text-xl font-semibold text-[#1E241C] dark:text-[#F0EDE4]">
                      {study.title}
                    </h3>
                    {(study.reference || study.strongCode) && (
                      <p className="mt-0.5 font-mono text-xs text-[#1A524F] dark:text-[#6BC2B2]">
                        {[study.reference, study.strongCode].filter(Boolean).join(' · ')}
                      </p>
                    )}
                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">
                      {study.result.directSynthesis}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 border-t border-[#ECE8DD] dark:border-[#323B36] pt-3">
                    <button
                      type="button"
                      onClick={() => setPreviewedStudy(study)}
                      className="whitespace-nowrap rounded-md border border-[#1A524F] bg-[#1A524F] px-3 py-1.5 text-xs font-semibold text-white dark:border-[#6BC2B2] dark:bg-[#6BC2B2] dark:text-[#131715] cursor-pointer"
                    >
                      Visualizar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleLoadSavedStudy(study)}
                      className="whitespace-nowrap rounded-md border border-[#2C3B24] bg-[#2C3B24] px-3 py-1.5 text-xs font-semibold text-white dark:border-[#3A453F] dark:bg-[#242B27] dark:text-[#F0EDE4] cursor-pointer"
                    >
                      Reabrir na bancada
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopySavedStudy(study)}
                      className="whitespace-nowrap rounded-md border border-[#DCD8CD] dark:border-[#424E47] bg-white dark:bg-[#1D2320] px-3 py-1.5 text-xs font-semibold text-[#2C3B24] dark:text-[#F0EDE4] cursor-pointer"
                    >
                      {copiedStudyId === study.id ? 'Copiado!' : 'Copiar'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSavedStudy(study.id)}
                      className="whitespace-nowrap rounded-md border border-[#E4D5CF] dark:border-[#633831] bg-white dark:bg-[#2B1B19] px-3 py-1.5 text-xs font-medium text-[#844332] dark:text-[#F09B8C] cursor-pointer"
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

      {/* Bottom Sheet de fonte documental verificável */}
      <DaletBottomSheet
        isOpen={Boolean(inspectedSnippet)}
        onClose={() => setInspectedSnippet(null)}
        size="md"
        subtitle={
          inspectedSnippet
            ? `${inspectedSnippet.moduleSource} · ${inspectedSnippet.verificationStatus}`
            : undefined
        }
        title={inspectedSnippet?.title ?? 'Fonte Documental'}
        ariaLabel="Detalhes completos da fonte documental verificável"
        contentClassName="p-4 sm:p-5 space-y-3"
      >
        {inspectedSnippet && (
          <div className="space-y-3 text-xs leading-relaxed">
            <div className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-4 text-sm text-[var(--dalet-ink)] leading-relaxed">
              {inspectedSnippet.excerpt}
            </div>
            <p className="text-[var(--dalet-ink-muted)]">
              Origem: <strong className="text-[var(--dalet-olive-950)]">{inspectedSnippet.moduleSource}</strong> · Estado:{' '}
              <span className="font-mono">{inspectedSnippet.verificationStatus}</span>
            </p>
          </div>
        )}
      </DaletBottomSheet>

      {/* Bottom Sheet de visualização rápida de estudo salvo */}
      <DaletBottomSheet
        isOpen={Boolean(previewedStudy)}
        onClose={() => setPreviewedStudy(null)}
        size="xl"
        subtitle={
          previewedStudy
            ? `${previewedStudy.modeLabel}${previewedStudy.reference ? ` · ${previewedStudy.reference}` : ''}`
            : undefined
        }
        title={previewedStudy?.title ?? 'Estudo Salvo'}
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
