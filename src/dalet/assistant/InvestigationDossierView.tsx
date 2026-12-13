import { useState } from 'react';
import { BIBLICAL_BOOKS } from '../data/biblicalBooks';
import { buildInvestigationMarkdown } from './savedStudiesStore';
import type {
  AssistantHostBridge,
  AssistantInvestigationResult,
  InvestigationModeId,
} from './contracts';

interface InvestigationDossierViewProps {
  result: AssistantInvestigationResult | null;
  mode: InvestigationModeId;
  modeLabel: string;
  reference: string;
  strongCode: string;
  query: string;
  researcherNotes: string;
  onSaveStudy: (customTitle: string) => void;
  hostBridge: AssistantHostBridge;
}

function findBookIdByName(bookName: string): string {
  const norm = bookName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

  const match = BIBLICAL_BOOKS.find(
    (b) =>
      b.name
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase() === norm ||
      b.abbr
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase() === norm,
  );
  return match?.id ?? 'gen';
}

export function InvestigationDossierView({
  result,
  modeLabel,
  reference,
  strongCode,
  query,
  researcherNotes,
  onSaveStudy,
  hostBridge,
}: InvestigationDossierViewProps) {
  const [customTitle, setCustomTitle] = useState('');
  const [copiedState, setCopiedState] = useState<'idle' | 'copied'>('idle');
  const [savedNotice, setSavedNotice] = useState(false);

  if (!result) {
    return (
      <section className="rounded-xl border border-[#E5E3DC] dark:border-[#323B36] bg-white dark:bg-[#1D2320] p-8 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A6843E] dark:text-[#DFB85C]">
          Resultado da Investigação
        </p>
        <h2 className="mt-1.5 font-serif text-2xl font-semibold text-[#1E241C] dark:text-[#F0EDE4]">
          Selecione um dos 15 eixos e execute a consulta
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">
          O assistente consulta primeiro as bases verificáveis do Dalet (Strong, Léxicos,
          Comparador, Referências Cruzadas, Arqueologia, Genealogias, Cronologia e Comentários),
          limita o contexto enviado à IA e separa fatos, hipóteses e interpretações.
        </p>
      </section>
    );
  }

  const effectiveTitle = customTitle.trim() || result.summaryTitle;

  const handleCopyMarkdown = async () => {
    const md = buildInvestigationMarkdown({
      title: effectiveTitle,
      modeLabel,
      reference,
      strongCode,
      query,
      researcherNotes,
      result,
    });
    try {
      await navigator.clipboard.writeText(md);
      setCopiedState('copied');
      window.setTimeout(() => setCopiedState('idle'), 2200);
    } catch {
      // Clipboard indisponível no contexto atual
    }
  };

  const handleDownloadMarkdown = () => {
    const md = buildInvestigationMarkdown({
      title: effectiveTitle,
      modeLabel,
      reference,
      strongCode,
      query,
      researcherNotes,
      result,
    });
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${effectiveTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/gi, '-')
      .replace(/^-|-$/g, '') || 'estudo-dalet'}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleSave = () => {
    onSaveStudy(effectiveTitle);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2400);
  };

  return (
    <div className="space-y-4">
      {/* Cabeçalho do Dossiê + Ações de Copiar e Salvar */}
      <section className="rounded-xl border border-[#E5E3DC] dark:border-[#323B36] bg-white dark:bg-[#1D2320] p-5 space-y-4">
        <div className="flex flex-col gap-3 border-b border-[#ECE8DD] dark:border-[#323B36] pb-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A6843E] dark:text-[#DFB85C]">
              <span>{modeLabel}</span>
              <span className="text-[#B8AE97] dark:text-[#5F665E]">·</span>
              <span className="rounded-full border border-[#E5DEC9] dark:border-[#594722] bg-[#FBF9F3] dark:bg-[#282215] px-2 py-0.5 normal-case tracking-normal text-[#8F6C24] dark:text-[#E5C16C]">
                {result.seal ??
                  'Resposta gerada por IA a partir das bases do Dalet · não revisada'}
              </span>
              {result.fromCache && (
                <>
                  <span className="text-[#B8AE97] dark:text-[#5F665E]">·</span>
                  <span className="text-[#1A524F] dark:text-[#6BC2B2]">Resposta em cache</span>
                </>
              )}
            </div>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-[#1E241C] dark:text-[#F0EDE4]">
              {result.summaryTitle}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyMarkdown}
              className="whitespace-nowrap rounded-lg border border-[#DCD8CD] dark:border-[#424E47] bg-[#FAF9F5] dark:bg-[#242B27] px-3 py-1.5 text-xs font-semibold text-[#2C3B24] dark:text-[#F0EDE4] transition-colors hover:border-[#2C3B24] dark:hover:border-[#6BC2B2] cursor-pointer"
            >
              {copiedState === 'copied' ? 'Estudo copiado' : 'Copiar estudo'}
            </button>
            <button
              type="button"
              onClick={handleDownloadMarkdown}
              className="whitespace-nowrap rounded-lg border border-[#DCD8CD] dark:border-[#424E47] bg-[#FAF9F5] dark:bg-[#242B27] px-3 py-1.5 text-xs font-semibold text-[#1A524F] dark:text-[#6BC2B2] transition-colors hover:border-[#1A524F] dark:hover:border-[#6BC2B2] cursor-pointer"
            >
              Exportar .md
            </button>
          </div>
        </div>

        {/* Barra para nomear e salvar estudo */}
        <div className="flex flex-col gap-2 rounded-lg border border-[#E5E3DC] dark:border-[#323B36] bg-[#FCFAF6] dark:bg-[#242B27] p-3 sm:flex-row sm:items-center">
          <input
            type="text"
            value={customTitle}
            onChange={(e) => setCustomTitle(e.target.value)}
            placeholder={`Título para salvar (padrão: ${result.summaryTitle})`}
            className="w-full rounded-md border border-[#DCD8CD] dark:border-[#424E47] bg-white dark:bg-[#161B18] px-3 py-1.5 text-xs text-[#1E241C] dark:text-[#F0EDE4] placeholder:text-[#8A8D84] dark:placeholder:text-[#8A948D] focus:border-[#1A524F] dark:focus:border-[#6BC2B2] focus:outline-none"
          />
          <button
            type="button"
            onClick={handleSave}
            className="whitespace-nowrap shrink-0 rounded-md border border-[#2C3B24] bg-[#2C3B24] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1E2B18] dark:border-[#6BC2B2] dark:bg-[#6BC2B2] dark:text-[#131715] dark:hover:bg-[#82D0C2] cursor-pointer"
          >
            {savedNotice ? 'Estudo salvo!' : 'Salvar estudo'}
          </button>
        </div>

        {/* Aviso não doutrinário e alerta de dados insuficientes */}
        <div className="rounded-lg border border-[#E5DEC9] dark:border-[#594722] bg-[#FBF9F3] dark:bg-[#282215] p-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8F6C24] dark:text-[#E5C16C]">
            Estatuto Epistêmico · Sem Autoridade Doutrinária
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#3B3629] dark:text-[#EFE4CA]">
            {result.nonAuthoritativeNotice}
          </p>
        </div>

        {(!result.hasSufficientData || result.insufficientDataNotice.trim()) && (
          <div className="rounded-lg border border-[#DFC7BE] dark:border-[#633831] bg-[#FCF6F3] dark:bg-[#2B1B19] p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#844332] dark:text-[#F09B8C]">
              Transparência Documental · Limite de Dados
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#412E28] dark:text-[#F3D8D3]">
              {result.insufficientDataNotice ||
                'Não há dados completos nas fontes conectadas para alguns detalhes solicitados; evite preencher lacunas sem verificação textual direta.'}
            </p>
          </div>
        )}

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#2C3B24] dark:text-[#82D0C2]">
            Síntese Investigativa
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[#252A22] dark:text-[#E2DFD7]">
            {result.directSynthesis}
          </p>
        </div>
      </section>

      {/* Separação obrigatória: Fatos vs Hipóteses vs Interpretações */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-[#D4E2DC] dark:border-[#2C4E47] bg-[#F4F9F6] dark:bg-[#172824] p-4 space-y-2.5">
          <div className="flex items-center justify-between border-b border-[#D4E2DC] dark:border-[#2C4E47] pb-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#1A524F] dark:text-[#88D4C7]">
              1. Fatos Documentados
            </h3>
            <span className="font-mono text-[11px] tabular-nums text-[#1A524F] dark:text-[#88D4C7]">
              {result.textualAndHistoricalFacts.length}
            </span>
          </div>
          {result.textualAndHistoricalFacts.length > 0 ? (
            <ul className="space-y-2 text-xs leading-relaxed text-[#25312D] dark:text-[#D5EAE5]">
              {result.textualAndHistoricalFacts.map((fact, idx) => (
                <li
                  key={`fact-${idx}`}
                  className="rounded-md bg-white/80 dark:bg-[#1D2320] p-2.5 border border-[#DCE8E3] dark:border-[#2C4E47]"
                >
                  {fact}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs italic text-[#52625D] dark:text-[#9FC4BC]">
              Nenhum fato documental adicional listado.
            </p>
          )}
        </div>

        <div className="rounded-xl border border-[#E5DEC9] dark:border-[#594722] bg-[#FBF9F3] dark:bg-[#282215] p-4 space-y-2.5">
          <div className="flex items-center justify-between border-b border-[#E5DEC9] dark:border-[#594722] pb-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8F6C24] dark:text-[#E5C16C]">
              2. Hipóteses Testáveis
            </h3>
            <span className="font-mono text-[11px] tabular-nums text-[#8F6C24] dark:text-[#E5C16C]">
              {result.hypotheses.length}
            </span>
          </div>
          {result.hypotheses.length > 0 ? (
            <ul className="space-y-2 text-xs leading-relaxed text-[#3B3629] dark:text-[#EFE4CA]">
              {result.hypotheses.map((hyp, idx) => (
                <li
                  key={`hyp-${idx}`}
                  className="rounded-md bg-white/80 dark:bg-[#1D2320] p-2.5 border border-[#EAE3D2] dark:border-[#594722]"
                >
                  {hyp}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs italic text-[#6B624D] dark:text-[#C5B796]">
              Nenhuma hipótese especulativa adicionada.
            </p>
          )}
        </div>

        <div className="rounded-xl border border-[#E4D5CF] dark:border-[#633831] bg-[#FCF7F5] dark:bg-[#2B1B19] p-4 space-y-2.5">
          <div className="flex items-center justify-between border-b border-[#E4D5CF] dark:border-[#633831] pb-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#844332] dark:text-[#F09B8C]">
              3. Interpretações Comparadas
            </h3>
            <span className="font-mono text-[11px] tabular-nums text-[#844332] dark:text-[#F09B8C]">
              {result.interpretations.length}
            </span>
          </div>
          {result.interpretations.length > 0 ? (
            <ul className="space-y-2 text-xs leading-relaxed text-[#412E28] dark:text-[#F3D8D3]">
              {result.interpretations.map((interp, idx) => (
                <li
                  key={`interp-${idx}`}
                  className="rounded-md bg-white/80 dark:bg-[#1D2320] p-2.5 border border-[#EBDDD8] dark:border-[#633831]"
                >
                  {interp}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs italic text-[#6F5851] dark:text-[#D0ABA4]">
              Nenhuma interpretação secundária listada.
            </p>
          )}
        </div>
      </section>

      {/* Esboço / Organização de Estudo + Perguntas de Investigação */}
      {(result.studyOutline.length > 0 || result.investigationQuestions.length > 0) && (
        <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {result.studyOutline.length > 0 && (
            <div className="rounded-xl border border-[#E5E3DC] dark:border-[#323B36] bg-white dark:bg-[#1D2320] p-5 space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#2C3B24] dark:text-[#82D0C2]">
                Esboço &amp; Organização de Estudo
              </h3>
              <div className="space-y-3">
                {result.studyOutline.map((sec, idx) => (
                  <div
                    key={`outline-${idx}`}
                    className="rounded-lg border border-[#E5E3DC] dark:border-[#323B36] bg-[#FCFAF6] dark:bg-[#242B27] p-3.5"
                  >
                    <p className="font-serif text-base font-semibold text-[#1E241C] dark:text-[#F0EDE4]">
                      {idx + 1}. {sec.sectionTitle}
                    </p>
                    <ul className="mt-1.5 list-disc pl-4 space-y-1 text-xs text-[#383C34] dark:text-[#C2C7C0]">
                      {sec.keyPoints.map((pt, pIdx) => (
                        <li key={`pt-${idx}-${pIdx}`}>{pt}</li>
                      ))}
                    </ul>
                    {sec.supportingRefs && (
                      <p className="mt-2 font-mono text-[11px] text-[#1A524F] dark:text-[#6BC2B2]">
                        Referências: {sec.supportingRefs}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {result.investigationQuestions.length > 0 && (
            <div className="rounded-xl border border-[#E5E3DC] dark:border-[#323B36] bg-white dark:bg-[#1D2320] p-5 space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#2C3B24] dark:text-[#82D0C2]">
                Perguntas para Investigação nas Escrituras
              </h3>
              <ol className="space-y-2 text-xs leading-relaxed text-[#383C34] dark:text-[#C2C7C0]">
                {result.investigationQuestions.map((q, idx) => (
                  <li
                    key={`question-${idx}`}
                    className="rounded-lg border border-[#E5E3DC] dark:border-[#323B36] bg-[#FAF9F5] dark:bg-[#242B27] p-3"
                  >
                    <span className="mr-1.5 font-mono font-semibold tabular-nums text-[#A6843E] dark:text-[#DFB85C]">
                      0{idx + 1}.
                    </span>
                    {q}
                  </li>
                ))}
              </ol>
            </div>
          )}
        </section>
      )}

      {/* Referências Bíblicas + Fontes Consultadas + Dados Reais Recuperados */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-[#E5E3DC] dark:border-[#323B36] bg-white dark:bg-[#1D2320] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#2C3B24] dark:text-[#82D0C2]">
              Referências Bíblicas Indicadas
            </h3>
            <span className="font-mono text-[11px] tabular-nums text-[#787B72] dark:text-[#9AA39C]">
              {result.biblicalReferences.length} passagens
            </span>
          </div>

          {result.biblicalReferences.length > 0 ? (
            <div className="space-y-2">
              {result.biblicalReferences.map((ref, idx) => {
                const bookId = findBookIdByName(ref.bookName);
                return (
                  <div
                    key={`bref-${idx}`}
                    className="rounded-lg border border-[#E5E3DC] dark:border-[#323B36] bg-[#FAF9F5] dark:bg-[#242B27] p-3 text-xs"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        hostBridge.openVerseInReader({
                          bookId,
                          bookName: ref.bookName,
                          chapter: ref.chapter || 1,
                          verse: ref.verse || 1,
                          investigationTitle: result.summaryTitle,
                        })
                      }
                      className="font-semibold text-[#1A524F] dark:text-[#6BC2B2] hover:underline cursor-pointer"
                    >
                      {ref.bookName} {ref.chapter}:{ref.verse} — Abrir no Leitor →
                    </button>
                    <p className="mt-1 leading-relaxed text-[#383C34] dark:text-[#C2C7C0]">
                      {ref.relevanceNote}
                    </p>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs italic text-[#787B72] dark:text-[#9AA39C]">
              Nenhuma referência bíblica específica informada.
            </p>
          )}
        </div>

        <div className="rounded-xl border border-[#E5E3DC] dark:border-[#323B36] bg-white dark:bg-[#1D2320] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#2C3B24] dark:text-[#82D0C2]">
              Fontes Consultadas &amp; Base Verificável
            </h3>
            <span className="font-mono text-[11px] tabular-nums text-[#787B72] dark:text-[#9AA39C]">
              {result.consultedSources.length + result.groundedSnippets.length} registros
            </span>
          </div>

          <div className="space-y-2">
            {result.consultedSources.map((src, idx) => (
              <div
                key={`csrc-${idx}`}
                className="rounded-lg border border-[#E5E3DC] dark:border-[#323B36] bg-[#FCFAF6] dark:bg-[#242B27] p-2.5 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-[#1E241C] dark:text-[#F0EDE4]">
                    {src.sourceName}
                  </span>
                  <span className="font-mono text-[10px] uppercase text-[#6B6F66] dark:text-[#9AA39C]">
                    {src.status.replace(/_/g, ' ')}
                  </span>
                </div>
                <p className="mt-0.5 text-[#52564E] dark:text-[#C2C7C0]">{src.scopeOrEntry}</p>
              </div>
            ))}

            {result.groundedSnippets.map((snip) => (
              <div
                key={snip.id}
                className="rounded-lg border border-[#D4DDD9] dark:border-[#2C4E47] bg-[#F6FAF8] dark:bg-[#172824] p-2.5 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-[#1A524F] dark:text-[#88D4C7]">
                    {snip.moduleSource} · {snip.title}
                  </span>
                  <span className="font-mono text-[10px] uppercase text-[#52564E] dark:text-[#B5D6CE]">
                    {snip.verificationStatus}
                  </span>
                </div>
                <p className="mt-1 text-[#383C34] dark:text-[#D5EAE5]">{snip.excerpt}</p>
                {snip.strongCodes && snip.strongCodes.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {snip.strongCodes.map((code) => (
                      <button
                        key={code}
                        type="button"
                        onClick={() => hostBridge.openStrongEntry(code, snip.title)}
                        className="rounded border border-[#1A524F]/30 dark:border-[#6BC2B2]/40 bg-white dark:bg-[#1D2320] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#1A524F] dark:text-[#6BC2B2] hover:border-[#1A524F] dark:hover:border-[#6BC2B2] cursor-pointer"
                      >
                        Strong {code} →
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
