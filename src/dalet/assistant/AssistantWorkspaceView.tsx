import { useEffect, useMemo, useState } from 'react';
import { InvestigationDossierView } from './InvestigationDossierView';
import { createAssistantAiService } from './assistantAiService';
import {
  buildInvestigationMarkdown,
  createSavedStudyRecord,
  loadSavedStudies,
  persistSavedStudies,
} from './savedStudiesStore';
import { INVESTIGATION_MODES } from './verifiableSourcesRetriever';
import type {
  AssistantHostBridge,
  AssistantInvestigationResult,
  GroundedSourceSnippet,
  InvestigationModeId,
  SavedInvestigationStudy,
} from './contracts';

interface AssistantWorkspaceViewProps {
  hostBridge: AssistantHostBridge;
}

type WorkspaceTab = 'bancada' | 'salvos';

export function AssistantWorkspaceView({
  hostBridge,
}: AssistantWorkspaceViewProps) {
  const aiService = useMemo(() => createAssistantAiService(), []);

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('bancada');
  const [selectedMode, setSelectedMode] =
    useState<InvestigationModeId>('passagens');
  const [reference, setReference] = useState('Romanos 3:24');
  const [strongCode, setStrongCode] = useState('');
  const [query, setQuery] = useState(
    'Analise o contexto textual e os termos principais de Romanos 3:24 sem extrapolar os dados disponíveis.',
  );
  const [researcherNotes, setResearcherNotes] = useState('');
  const [forceRefresh, setForceRefresh] = useState(false);

  const [previewSnippets, setPreviewSnippets] = useState<GroundedSourceSnippet[]>(
    [],
  );
  const [loadingPreview, setLoadingPreview] = useState(false);

  const [loadingAi, setLoadingAi] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<AssistantInvestigationResult | null>(null);

  const [savedStudies, setSavedStudies] = useState<SavedInvestigationStudy[]>(() =>
    loadSavedStudies(),
  );
  const [copiedStudyId, setCopiedStudyId] = useState<string | null>(null);

  const activeModeMeta =
    INVESTIGATION_MODES.find((m) => m.id === selectedMode) ??
    INVESTIGATION_MODES[0];

  // Pré-carrega sob demanda apenas as fontes pertinentes ao eixo selecionado
  useEffect(() => {
    let active = true;
    setLoadingPreview(true);
    aiService
      .previewVerifiableSources({
        mode: selectedMode,
        query,
        reference,
        strongCode,
      })
      .then((snippets) => {
        if (active) setPreviewSnippets(snippets);
      })
      .catch(() => {
        if (active) setPreviewSnippets([]);
      })
      .finally(() => {
        if (active) setLoadingPreview(false);
      });

    return () => {
      active = false;
    };
  }, [aiService, selectedMode, reference, strongCode, query]);

  const handleSelectMode = (modeId: InvestigationModeId) => {
    const meta = INVESTIGATION_MODES.find((m) => m.id === modeId);
    setSelectedMode(modeId);
    setErrorMessage(null);
    if (meta) {
      if (meta.suggestedReference !== undefined) {
        setReference(meta.suggestedReference);
      } else {
        setReference('');
      }
      if (meta.suggestedStrong !== undefined) {
        setStrongCode(meta.suggestedStrong);
      } else {
        setStrongCode('');
      }
      setQuery(meta.suggestedQuery);
    }
  };

  const handleInvestigate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMessage(null);
    setLoadingAi(true);
    try {
      const response = await aiService.runInvestigation({
        mode: selectedMode,
        query,
        reference,
        strongCode,
        researcherNotes,
        forceRefresh,
      });
      setResult(response);
      setForceRefresh(false);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Erro ao executar a investigação assistida.';
      setErrorMessage(msg);
    } finally {
      setLoadingAi(false);
    }
  };

  const handleSaveStudy = (customTitle: string) => {
    if (!result) return;
    const record = createSavedStudyRecord({
      title: customTitle,
      mode: selectedMode,
      modeLabel: activeModeMeta.label,
      reference,
      strongCode,
      query,
      researcherNotes,
      result,
    });
    const updated = [record, ...savedStudies];
    setSavedStudies(updated);
    persistSavedStudies(updated);
  };

  const handleLoadSavedStudy = (study: SavedInvestigationStudy) => {
    setSelectedMode(study.mode);
    setReference(study.reference);
    setStrongCode(study.strongCode);
    setQuery(study.query);
    setResearcherNotes(study.researcherNotes);
    setResult(study.result);
    setErrorMessage(null);
    setActiveTab('bancada');
  };

  const handleDeleteSavedStudy = (id: string) => {
    const updated = savedStudies.filter((s) => s.id !== id);
    setSavedStudies(updated);
    persistSavedStudies(updated);
  };

  const handleCopySavedStudy = async (study: SavedInvestigationStudy) => {
    const md = buildInvestigationMarkdown({
      title: study.title,
      modeLabel: study.modeLabel,
      reference: study.reference,
      strongCode: study.strongCode,
      query: study.query,
      researcherNotes: study.researcherNotes,
      result: study.result,
    });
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
      <header className="rounded-xl border border-[#E5E3DC] bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A6843E]">
              Micronúcleo Independente · Gemini + Fontes Verificáveis
            </p>
            <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-[#1E241C]">
              Assistente de Investigação Bíblica
            </h1>
            <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-[#52564E]">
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
                  ? 'border-[#2C3B24] bg-[#2C3B24] text-white'
                  : 'border-[#DCD8CD] bg-[#FAF9F5] text-[#2C3B24] hover:border-[#A6843E]'
              }`}
            >
              Bancada de Investigação (15 Eixos)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('salvos')}
              className={`whitespace-nowrap shrink-0 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'salvos'
                  ? 'border-[#1A524F] bg-[#1A524F] text-white'
                  : 'border-[#DCD8CD] bg-[#FAF9F5] text-[#1A524F] hover:border-[#1A524F]'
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
            <section className="rounded-xl border border-[#E5E3DC] bg-white p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-[#ECE8DD] pb-2.5">
                <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#2C3B24]">
                  1. Eixo de Investigação (15 Funcionalidades)
                </h2>
                <span className="font-mono text-[11px] tabular-nums text-[#787B72]">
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
                          ? 'border-[#2C3B24] bg-[#2C3B24] text-white'
                          : 'border-[#DCD8CD] bg-[#FAF9F5] text-[#2C3B24] hover:border-[#A6843E]'
                      }`}
                    >
                      <span
                        className={`block font-mono text-[10px] tabular-nums ${
                          active ? 'text-[#E4C77B]' : 'text-[#A6843E]'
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

              <div className="rounded-lg border border-[#E5E3DC] bg-[#FCFAF6] p-3">
                <p className="text-xs font-semibold text-[#1E241C]">
                  {activeModeMeta.label}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#52564E]">
                  {activeModeMeta.description}
                </p>
                <p className="mt-1.5 font-mono text-[11px] text-[#1A524F]">
                  Fontes consultadas sob demanda: {activeModeMeta.sourcesLabel}
                </p>
              </div>

              {/* Formulário da Consulta */}
              <form onSubmit={handleInvestigate} className="space-y-3">
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="assistant-ref-input"
                      className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#52564E]"
                    >
                      Passagem (opcional)
                    </label>
                    <input
                      id="assistant-ref-input"
                      type="text"
                      value={reference}
                      onChange={(e) => setReference(e.target.value)}
                      placeholder="Ex.: Romanos 3:24"
                      className="mt-1 w-full rounded-lg border border-[#DCD8CD] bg-[#FAF9F5] px-3 py-2 text-xs text-[#1E241C] placeholder:text-[#8A8D84] focus:border-[#1A524F] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="assistant-strong-input"
                      className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#52564E]"
                    >
                      Código Strong (opcional)
                    </label>
                    <input
                      id="assistant-strong-input"
                      type="text"
                      value={strongCode}
                      onChange={(e) => setStrongCode(e.target.value)}
                      placeholder="Ex.: H7225 ou G3056"
                      className="mt-1 w-full rounded-lg border border-[#DCD8CD] bg-[#FAF9F5] px-3 py-2 font-mono text-xs text-[#1E241C] placeholder:text-[#8A8D84] focus:border-[#1A524F] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="assistant-query-input"
                    className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#52564E]"
                  >
                    Pergunta ou diretriz de pesquisa
                  </label>
                  <textarea
                    id="assistant-query-input"
                    rows={3}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={activeModeMeta.placeholder}
                    className="mt-1 w-full rounded-lg border border-[#DCD8CD] bg-[#FAF9F5] p-3 text-xs leading-relaxed text-[#1E241C] placeholder:text-[#8A8D84] focus:border-[#1A524F] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="assistant-notes-input"
                    className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#52564E]"
                  >
                    Notas do pesquisador (opcional)
                  </label>
                  <textarea
                    id="assistant-notes-input"
                    rows={2}
                    value={researcherNotes}
                    onChange={(e) => setResearcherNotes(e.target.value)}
                    placeholder="Inclua hipóteses pessoais ou delimitações para organizar o estudo..."
                    className="mt-1 w-full rounded-lg border border-[#DCD8CD] bg-[#FAF9F5] p-2.5 text-xs leading-relaxed text-[#1E241C] placeholder:text-[#8A8D84] focus:border-[#1A524F] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <label className="flex items-center gap-2 text-xs text-[#52564E] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={forceRefresh}
                      onChange={(e) => setForceRefresh(e.target.checked)}
                      className="rounded border-[#DCD8CD] text-[#1A524F]"
                    />
                    Ignorar cache nesta consulta
                  </label>

                  <button
                    type="submit"
                    disabled={loadingAi}
                    className="whitespace-nowrap rounded-lg border border-[#1A524F] bg-[#1A524F] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#143F3C] disabled:opacity-60 cursor-pointer"
                  >
                    {loadingAi ? 'Investigando com Gemini...' : 'Executar Investigação'}
                  </button>
                </div>
              </form>

              {errorMessage && (
                <div
                  role="alert"
                  className="rounded-lg border border-[#DFC7BE] bg-[#FCF6F3] p-3 text-xs text-[#844332]"
                >
                  {errorMessage}
                </div>
              )}
            </section>

            {/* Prévia transparente das fontes verificáveis recuperadas sob demanda */}
            <section className="rounded-xl border border-[#E5E3DC] bg-white p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-[#ECE8DD] pb-2">
                <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#2C3B24]">
                  2. Contexto Verificável Enviado ao Gemini
                </h2>
                <span className="font-mono text-[11px] tabular-nums text-[#787B72]">
                  {loadingPreview
                    ? 'Consultando...'
                    : `${previewSnippets.length} registros`}
                </span>
              </div>
              <p className="text-[11px] leading-relaxed text-[#6B6F66]">
                Apenas estes registros filtrados sob demanda (sem carregar bases inteiras) serão enviados como contexto documental para a análise.
              </p>

              {previewSnippets.length > 0 ? (
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {previewSnippets.map((snip) => (
                    <div
                      key={snip.id}
                      className="rounded-lg border border-[#E5E3DC] bg-[#FCFAF6] p-2.5 text-xs"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-semibold text-[#1A524F]">
                          {snip.moduleSource}
                        </span>
                        <span className="font-mono text-[10px] text-[#787B72]">
                          {snip.verificationStatus}
                        </span>
                      </div>
                      <p className="mt-0.5 font-medium text-[#1E241C]">
                        {snip.title}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-[11px] text-[#52564E]">
                        {snip.excerpt}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="rounded-lg border border-[#E5E3DC] bg-[#FAF9F5] p-3 text-xs text-[#6B6F66]">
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
        <section className="rounded-xl border border-[#E5E3DC] bg-white p-5 space-y-4">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between border-b border-[#ECE8DD] pb-3">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#1E241C]">
                Estudos Salvos &amp; Cadernos Organizados
              </h2>
              <p className="text-xs text-[#52564E]">
                Reabra investigações anteriores, copie em Markdown ou organize estudos por tema e referência.
              </p>
            </div>
            <span className="font-mono text-xs tabular-nums text-[#787B72]">
              {savedStudies.length} estudo{savedStudies.length === 1 ? '' : 's'}
            </span>
          </div>

          {savedStudies.length === 0 ? (
            <div className="rounded-lg border border-[#E5E3DC] bg-[#FAF9F5] p-8 text-center">
              <p className="font-serif text-lg font-semibold text-[#1E241C]">
                Nenhum estudo salvo ainda.
              </p>
              <p className="mt-1 text-xs text-[#52564E]">
                Execute uma investigação na bancada e clique em &ldquo;Salvar estudo&rdquo; para arquivá-la aqui.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {savedStudies.map((study) => (
                <article
                  key={study.id}
                  className="flex flex-col justify-between rounded-xl border border-[#E5E3DC] bg-[#FCFAF6] p-4 space-y-3"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#A6843E]">
                      <span>{study.modeLabel}</span>
                      <span className="font-mono text-[#787B72]">
                        {new Date(study.createdAt).toLocaleDateString('pt-BR')}
                      </span>
                    </div>
                    <h3 className="mt-1 font-serif text-xl font-semibold text-[#1E241C]">
                      {study.title}
                    </h3>
                    {(study.reference || study.strongCode) && (
                      <p className="mt-0.5 font-mono text-xs text-[#1A524F]">
                        {[study.reference, study.strongCode].filter(Boolean).join(' · ')}
                      </p>
                    )}
                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#52564E]">
                      {study.result.directSynthesis}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 border-t border-[#ECE8DD] pt-3">
                    <button
                      type="button"
                      onClick={() => handleLoadSavedStudy(study)}
                      className="whitespace-nowrap rounded-md border border-[#2C3B24] bg-[#2C3B24] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                    >
                      Reabrir estudo
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopySavedStudy(study)}
                      className="whitespace-nowrap rounded-md border border-[#DCD8CD] bg-white px-3 py-1.5 text-xs font-semibold text-[#2C3B24] cursor-pointer"
                    >
                      {copiedStudyId === study.id ? 'Copiado!' : 'Copiar'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSavedStudy(study.id)}
                      className="whitespace-nowrap rounded-md border border-[#E4D5CF] bg-white px-3 py-1.5 text-xs font-medium text-[#844332] cursor-pointer"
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
    </div>
  );
}
