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
  loading?: boolean;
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
  loading = false,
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
    // Tela limpa antes de perguntar (pedido de Genildo, 13 dez 2026):
    // sem cartão de espera; só o estado de carregamento, compacto.
    if (!loading) return null;
    return (
      <section
        aria-live="polite"
        className="rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4 text-center sm:p-5"
      >
        <p className="text-base font-semibold text-[var(--dalet-olive-950)]">
          Consultando as bases e perguntando à IA…
        </p>
        <p className="mt-1 text-[15px] leading-relaxed text-[var(--dalet-ink-muted)]">
          A IA lê primeiro as fontes Dalet. Isso leva alguns segundos.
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
      <section className="rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-5 space-y-4">
        <div className="flex flex-col gap-3 border-b border-[var(--dalet-border)] pb-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.14em] text-[var(--dalet-gold-700)]">
              <span>{modeLabel}</span>
              <span className="text-[var(--dalet-ink-subtle)]">·</span>
              <span className="rounded-full border border-[var(--dalet-gold-300)] bg-[var(--dalet-gold-100)] px-2 py-0.5 normal-case tracking-normal text-[var(--dalet-gold-700)]">
                {result.seal ??
                  'Resposta gerada por IA a partir do acervo do Dalet · não revisada'}
              </span>
              {result.fromCache && (
                <>
                  <span className="text-[var(--dalet-ink-subtle)]">·</span>
                  <span className="text-[var(--dalet-linked-word)]">Resposta salva</span>
                </>
              )}
            </div>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-[var(--dalet-olive-950)]">
              {result.summaryTitle}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyMarkdown}
              className="whitespace-nowrap rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] min-h-[44px] px-4 py-2 text-[15px] font-semibold text-[var(--dalet-olive-950)] transition-colors  cursor-pointer"
            >
              {copiedState === 'copied' ? 'Estudo copiado' : 'Copiar estudo'}
            </button>
            <button
              type="button"
              onClick={handleDownloadMarkdown}
              className="whitespace-nowrap rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] min-h-[44px] px-4 py-2 text-[15px] font-semibold text-[var(--dalet-linked-word)] transition-colors  cursor-pointer"
            >
              Exportar .md
            </button>
          </div>
        </div>

        {/* Barra para nomear e salvar estudo */}
        <div className="flex flex-col gap-2 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-3 sm:flex-row sm:items-center">
          <input
            type="text"
            value={customTitle}
            onChange={(e) => setCustomTitle(e.target.value)}
            placeholder={`Título para salvar (padrão: ${result.summaryTitle})`}
            className="w-full rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 py-2.5 text-base text-[var(--dalet-ink)] placeholder:text-[var(--dalet-ink-subtle)] focus:border-[var(--dalet-linked-word)] focus:outline-none"
          />
          <button
            type="button"
            onClick={handleSave}
            className="whitespace-nowrap shrink-0 rounded-md border min-h-[44px] border-[var(--dalet-olive-900)] bg-[var(--dalet-olive-900)] px-4 py-2 text-[15px] font-semibold text-[var(--dalet-on-olive)] cursor-pointer"
          >
            {savedNotice ? 'Estudo salvo!' : 'Salvar estudo'}
          </button>
        </div>

        {/* Aviso não doutrinário e alerta de dados insuficientes */}
        <div className="rounded-lg border border-[var(--dalet-gold-300)] bg-[var(--dalet-gold-100)] p-3.5">
          <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-[var(--dalet-gold-700)]">
            Estatuto Epistêmico · Sem Autoridade Doutrinária
          </p>
          <p className="mt-1 text-[15px] leading-relaxed text-[var(--dalet-ink)]">
            {result.nonAuthoritativeNotice}
          </p>
        </div>

        {(!result.hasSufficientData || result.insufficientDataNotice.trim()) && (
          <div className="rounded-lg border border-[var(--dalet-danger)] bg-[var(--dalet-surface-subtle)] p-3.5">
            <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-[var(--dalet-danger)]">
              Transparência Documental · Limite de Dados
            </p>
            <p className="mt-1 text-[15px] leading-relaxed text-[var(--dalet-ink)]">
              {result.insufficientDataNotice ||
                'Não há dados completos no acervo para alguns detalhes; confira sempre no texto.'}
            </p>
          </div>
        )}

        <div>
          <h3 className="text-[15px] font-semibold uppercase tracking-[0.12em] text-[var(--dalet-olive-950)]">
            Síntese Investigativa
          </h3>
          {result.understoodAs?.trim() && (
            <p className="mt-1.5 text-[15px] leading-relaxed text-[var(--dalet-ink-muted)] [overflow-wrap:anywhere]">
              Entendi assim: {result.understoodAs}
            </p>
          )}
          <p className="mt-1.5 whitespace-pre-line text-[17px] leading-relaxed text-[var(--dalet-ink)] [overflow-wrap:anywhere]">
            {result.directSynthesis}
          </p>
          {result.measuredCriterion?.trim() && (
            <p className="mt-2 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-3 text-[15px] leading-relaxed text-[var(--dalet-ink-muted)] [overflow-wrap:anywhere]">
              {result.measuredCriterion}
              {result.measuredTiming?.trim() && (
                <>
                  <br />
                  {result.measuredTiming}
                </>
              )}
            </p>
          )}
        </div>
      </section>

      {/* Base interna consultada: comentários clássicos com autor
          citado, verbetes no original e imagem/mapa curado.
          Seção vazia simplesmente não aparece (pedido de Genildo). */}
      {(result.classicCommentaries?.length ?? 0) > 0 && (
        <section className="rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-5 space-y-3">
          <h3 className="text-[15px] font-semibold uppercase tracking-[0.12em] text-[var(--dalet-olive-950)]">
            Nos comentários clássicos
          </h3>
          <div className="space-y-3">
            {result.classicCommentaries!.map((item, idx) => (
              <article
                key={`classic-${idx}`}
                className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-4"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-serif text-lg font-semibold text-[var(--dalet-olive-950)]">
                    {item.authorName}{' '}
                    <span className="text-[15px] font-normal text-[var(--dalet-ink-muted)]">
                      ({item.authorYears})
                    </span>
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      hostBridge.openVerseInReader({
                        bookId: item.bookId,
                        bookName: item.bookName,
                        chapter: item.chapter,
                        verse: item.verseStart,
                        investigationTitle: result.summaryTitle,
                      })
                    }
                    className="min-h-[44px] font-semibold text-[var(--dalet-linked-word)] hover:underline cursor-pointer"
                  >
                    {item.label} — Abrir no Leitor →
                  </button>
                </div>
                <p className="mt-1.5 text-base leading-relaxed text-[var(--dalet-ink)]">
                  {item.excerpt}
                </p>
                <p className="mt-2 text-[13px] leading-relaxed text-[var(--dalet-ink-muted)]">
                  {item.credit} · {item.seal}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}

      {(result.originalWords?.length ?? 0) > 0 && (
        <section className="rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-5 space-y-3">
          <h3 className="text-[15px] font-semibold uppercase tracking-[0.12em] text-[var(--dalet-olive-950)]">
            No original
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {result.originalWords!.map((word) => (
              <article
                key={word.code}
                className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-4"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p
                    className="font-serif text-3xl font-semibold text-[var(--dalet-olive-950)]"
                    dir={word.language === 'hebraico' ? 'rtl' : 'ltr'}
                  >
                    {word.original}
                  </p>
                  <span className="text-[13px] font-semibold uppercase tracking-[0.12em] text-[var(--dalet-ink-muted)]">
                    {word.language}
                  </span>
                </div>
                <p className="mt-1 text-[15px] text-[var(--dalet-ink-muted)]">
                  {word.transliteration}
                  {word.occurrences != null &&
                    ` · ${word.occurrences} ocorrência(s) na Bíblia`}
                </p>
                <p className="mt-1.5 text-base leading-relaxed text-[var(--dalet-ink)]">
                  {word.definitionPt}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    hostBridge.openStrongEntry(word.code, result.summaryTitle)
                  }
                  className="mt-2 min-h-[44px] font-semibold text-[var(--dalet-linked-word)] hover:underline cursor-pointer"
                >
                  Strong {word.code} — abrir ficha →
                </button>
              </article>
            ))}
          </div>
          <p className="text-[13px] leading-relaxed text-[var(--dalet-ink-muted)]">
            Definições em português traduzidas por IA a partir do verbete
            Strong · não revisadas.
          </p>
        </section>
      )}

      {(result.media?.length ?? 0) > 0 && (
        <section className="rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-5 space-y-3">
          <h3 className="text-[15px] font-semibold uppercase tracking-[0.12em] text-[var(--dalet-olive-950)]">
            Imagem e mapa
          </h3>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {result.media!.map((item) => (
              <figure
                key={item.id}
                className="overflow-hidden rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)]"
              >
                {item.kind === 'image' && item.src && (
                  <img
                    src={item.src}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    width={960}
                    height={640}
                    className="max-h-[420px] w-full object-cover"
                  />
                )}
                <figcaption className="space-y-1.5 p-4">
                  <p className="font-serif text-lg font-semibold text-[var(--dalet-olive-950)]">
                    {item.title}
                  </p>
                  <p className="text-[15px] leading-relaxed text-[var(--dalet-ink)]">
                    {item.caption}
                  </p>
                  <p className="text-[13px] leading-relaxed text-[var(--dalet-ink-muted)]">
                    {item.credit}
                  </p>
                  {item.kind === 'map' && item.atlasFocus && (
                    <button
                      type="button"
                      onClick={() => hostBridge.openAtlas(item.atlasFocus!)}
                      className="min-h-[44px] font-semibold text-[var(--dalet-linked-word)] hover:underline cursor-pointer"
                    >
                      Abrir no Atlas bíblico →
                    </button>
                  )}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* Separação obrigatória: Fatos vs Hipóteses vs Interpretações */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-olive-50)] p-4 space-y-2.5">
          <div className="flex items-center justify-between border-b border-[var(--dalet-border)] pb-2">
            <h3 className="text-[15px] font-semibold uppercase tracking-[0.12em] text-[var(--dalet-linked-word)]">
              1. Fatos Documentados
            </h3>
            <span className="font-mono text-[13px] tabular-nums text-[var(--dalet-linked-word)]">
              {result.textualAndHistoricalFacts.length}
            </span>
          </div>
          {result.textualAndHistoricalFacts.length > 0 ? (
            <ul className="space-y-2 text-base leading-relaxed text-[var(--dalet-ink)]">
              {result.textualAndHistoricalFacts.map((fact, idx) => (
                <li
                  key={`fact-${idx}`}
                  className="rounded-md bg-[var(--dalet-surface)] p-2.5 border border-[var(--dalet-border)]"
                >
                  {fact}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[15px] italic text-[var(--dalet-ink-muted)]">
              Nenhum fato documental adicional listado.
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-[var(--dalet-gold-300)] bg-[var(--dalet-gold-100)] p-4 space-y-2.5">
          <div className="flex items-center justify-between border-b border-[var(--dalet-gold-300)] pb-2">
            <h3 className="text-[15px] font-semibold uppercase tracking-[0.12em] text-[var(--dalet-gold-700)]">
              2. Hipóteses Testáveis
            </h3>
            <span className="font-mono text-[13px] tabular-nums text-[var(--dalet-gold-700)]">
              {result.hypotheses.length}
            </span>
          </div>
          {result.hypotheses.length > 0 ? (
            <ul className="space-y-2 text-base leading-relaxed text-[var(--dalet-ink)]">
              {result.hypotheses.map((hyp, idx) => (
                <li
                  key={`hyp-${idx}`}
                  className="rounded-md bg-[var(--dalet-surface)] p-2.5 border border-[var(--dalet-gold-300)]"
                >
                  {hyp}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[15px] italic text-[var(--dalet-ink-muted)]">
              Nenhuma hipótese especulativa adicionada.
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-4 space-y-2.5">
          <div className="flex items-center justify-between border-b border-[var(--dalet-border)] pb-2">
            <h3 className="text-[15px] font-semibold uppercase tracking-[0.12em] text-[var(--dalet-danger)]">
              3. Interpretações Comparadas
            </h3>
            <span className="font-mono text-[13px] tabular-nums text-[var(--dalet-danger)]">
              {result.interpretations.length}
            </span>
          </div>
          {result.interpretations.length > 0 ? (
            <ul className="space-y-2 text-base leading-relaxed text-[var(--dalet-ink)]">
              {result.interpretations.map((interp, idx) => (
                <li
                  key={`interp-${idx}`}
                  className="rounded-md bg-[var(--dalet-surface)] p-2.5 border border-[var(--dalet-border)]"
                >
                  {interp}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[15px] italic text-[var(--dalet-ink-muted)]">
              Nenhuma interpretação secundária listada.
            </p>
          )}
        </div>
      </section>

      {/* Esboço / Organização de Estudo + Perguntas de Investigação */}
      {(result.studyOutline.length > 0 || result.investigationQuestions.length > 0) && (
        <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {result.studyOutline.length > 0 && (
            <div className="rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-5 space-y-3">
              <h3 className="text-[15px] font-semibold uppercase tracking-[0.12em] text-[var(--dalet-olive-950)]">
                Esboço &amp; Organização de Estudo
              </h3>
              <div className="space-y-3">
                {result.studyOutline.map((sec, idx) => (
                  <div
                    key={`outline-${idx}`}
                    className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-3.5"
                  >
                    <p className="font-serif text-base font-semibold text-[var(--dalet-olive-950)]">
                      {idx + 1}. {sec.sectionTitle}
                    </p>
                    <ul className="mt-1.5 list-disc pl-4 space-y-1 text-[15px] text-[var(--dalet-ink)]">
                      {sec.keyPoints.map((pt, pIdx) => (
                        <li key={`pt-${idx}-${pIdx}`}>{pt}</li>
                      ))}
                    </ul>
                    {sec.supportingRefs && (
                      <p className="mt-2 font-mono text-[13px] text-[var(--dalet-linked-word)]">
                        Referências: {sec.supportingRefs}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {result.investigationQuestions.length > 0 && (
            <div className="rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-5 space-y-3">
              <h3 className="text-[15px] font-semibold uppercase tracking-[0.12em] text-[var(--dalet-olive-950)]">
                Perguntas para Investigação nas Escrituras
              </h3>
              <ol className="space-y-2 text-base leading-relaxed text-[var(--dalet-ink)]">
                {result.investigationQuestions.map((q, idx) => (
                  <li
                    key={`question-${idx}`}
                    className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-3"
                  >
                    <span className="mr-1.5 font-mono font-semibold tabular-nums text-[var(--dalet-gold-700)]">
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
        <div className="rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-[15px] font-semibold uppercase tracking-[0.12em] text-[var(--dalet-olive-950)]">
              Referências Bíblicas Indicadas
            </h3>
            <span className="font-mono text-[13px] tabular-nums text-[var(--dalet-ink-subtle)]">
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
                    className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-3 text-[15px]"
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
                      className="font-semibold text-[var(--dalet-linked-word)] hover:underline cursor-pointer"
                    >
                      {ref.bookName} {ref.chapter}:{ref.verse} — Abrir no Leitor →
                    </button>
                    <p className="mt-1 leading-relaxed text-[var(--dalet-ink)]">
                      {ref.relevanceNote}
                    </p>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-[15px] italic text-[var(--dalet-ink-subtle)]">
              Nenhuma referência bíblica específica informada.
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-[15px] font-semibold uppercase tracking-[0.12em] text-[var(--dalet-olive-950)]">
              Fontes Consultadas &amp; Base Verificável
            </h3>
            <span className="font-mono text-[13px] tabular-nums text-[var(--dalet-ink-subtle)]">
              {result.consultedSources.length + result.groundedSnippets.length} registros
            </span>
          </div>

          <div className="space-y-2">
            {result.consultedSources.map((src, idx) => (
              <div
                key={`csrc-${idx}`}
                className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-2.5 text-[15px]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-[var(--dalet-olive-950)]">
                    {src.sourceName}
                  </span>
                  <span className="font-mono text-[13px] uppercase text-[var(--dalet-ink-subtle)]">
                    {src.status.replace(/_/g, ' ')}
                  </span>
                </div>
                <p className="mt-0.5 text-[var(--dalet-ink-muted)]">{src.scopeOrEntry}</p>
              </div>
            ))}

            {result.groundedSnippets.map((snip) => (
              <div
                key={snip.id}
                className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-olive-50)] p-2.5 text-[15px]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-[var(--dalet-linked-word)]">
                    {snip.moduleSource} · {snip.title}
                  </span>
                  <span className="font-mono text-[13px] uppercase text-[var(--dalet-ink-muted)]">
                    {snip.verificationStatus}
                  </span>
                </div>
                <p className="mt-1 text-[var(--dalet-ink)]">{snip.excerpt}</p>
                {snip.strongCodes && snip.strongCodes.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {snip.strongCodes.map((code) => (
                      <button
                        key={code}
                        type="button"
                        onClick={() => hostBridge.openStrongEntry(code, snip.title)}
                        className="rounded border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-2 py-0.5 font-mono text-[13px] font-semibold text-[var(--dalet-linked-word)]  cursor-pointer"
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
