import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDownRight,
  Ban,
  Check,
  GitFork,
  Layers,
  Pencil,
  Users,
} from 'lucide-react';
import type { BiblicalBook } from '../data/biblicalBooks';
import {
  findVerseScopePilot,
  type VerseScopeStepTone,
} from '../data/verseScopePilots';
import type { ExegesisPassageDossier } from '../exegesis/contracts';
import { createExegesisProvider } from '../exegesis/exegesisProvider';
import type { BibleTranslationId } from '../services/biblicalTextService';
import { getBookIdLookupCandidates } from '../services/studyContextBridge';
import { DaletIcon } from '../ui/DaletIcons';

interface VerseScopeSheetProps {
  book: BiblicalBook;
  chapter: number;
  verseNumber: number;
  verseText: string;
  translationId: BibleTranslationId;
  onOpenStrongStudy: (code: string) => void;
  onJumpToReference: (bookId: string, chapter: number, verse: number) => void;
  onOpenFullLab: () => void;
}

type ScopeTab = 'resumo' | 'provas';

const STEP_STYLE_BY_TONE: Record<
  VerseScopeStepTone,
  {
    borderClass: string;
    badgeClass: string;
    iconClass: string;
  }
> = {
  emerald: {
    borderClass: 'border-l-4 border-l-emerald-600',
    badgeClass: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
    iconClass: 'text-emerald-600 dark:text-emerald-400',
  },
  blue: {
    borderClass: 'border-l-4 border-l-blue-600',
    badgeClass: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300',
    iconClass: 'text-blue-600 dark:text-blue-400',
  },
  amber: {
    borderClass: 'border-l-4 border-l-amber-600',
    badgeClass: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
    iconClass: 'text-amber-600 dark:text-amber-400',
  },
  rose: {
    borderClass: 'border-l-4 border-l-rose-600',
    badgeClass: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
    iconClass: 'text-rose-600 dark:text-rose-400',
  },
  violet: {
    borderClass: 'border-l-4 border-l-violet-600',
    badgeClass: 'bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300',
    iconClass: 'text-violet-600 dark:text-violet-400',
  },
};

function renderStepIcon(number: 1 | 2 | 3 | 4 | 5, className: string) {
  switch (number) {
    case 1:
      return <Check size={16} strokeWidth={2.2} className={className} aria-hidden="true" />;
    case 2:
      return <Pencil size={15} strokeWidth={2} className={className} aria-hidden="true" />;
    case 3:
      return <ArrowDownRight size={16} strokeWidth={2.2} className={className} aria-hidden="true" />;
    case 4:
      return <Ban size={15} strokeWidth={2} className={className} aria-hidden="true" />;
    case 5:
      return <Layers size={15} strokeWidth={2} className={className} aria-hidden="true" />;
  }
}

/**
 * Painel "Até onde o texto vai" em janela inferior (Bottom Sheet).
 * Combina leitura guiada ("Em 30 segundos" — texto, tradução, limites e escolas
 * interpretativas no piloto) com as provas reais do Supabase ("Ver as provas":
 * palavras no original com Strong em português, comparação ARC × CVC e
 * referências cruzadas clicáveis), sem inventar conteúdo onde não há base.
 */
export function VerseScopeSheet({
  book,
  chapter,
  verseNumber,
  verseText,
  translationId,
  onOpenStrongStudy,
  onJumpToReference,
  onOpenFullLab,
}: VerseScopeSheetProps) {
  const [activeTab, setActiveTab] = useState<ScopeTab>('resumo');
  const [dossier, setDossier] = useState<ExegesisPassageDossier | null>(null);
  const [loading, setLoading] = useState(true);

  const provider = useMemo(() => createExegesisProvider(), []);

  const pilot = useMemo(
    () =>
      findVerseScopePilot(
        getBookIdLookupCandidates(book.id),
        chapter,
        verseNumber,
      ),
    [book.id, chapter, verseNumber],
  );

  useEffect(() => {
    setActiveTab('resumo');
  }, [book.id, chapter, verseNumber]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    provider
      .loadPassageDossier(
        {
          id: book.id,
          order: book.order,
          name: book.name,
          abbr: book.abbr,
          testament: book.testament,
          chapters: book.chapters,
        },
        chapter,
        verseNumber,
        translationId,
      )
      .then((loaded) => {
        if (!active) return;
        setDossier(loaded);
      })
      .catch(() => {
        if (!active) return;
        setDossier(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [provider, book, chapter, verseNumber, translationId]);

  const originalLine = useMemo(() => {
    if (!dossier?.originalWords.length) return '';
    return dossier.originalWords.map((w) => w.surfaceForm).join(' ');
  }, [dossier]);

  const isHebrew = book.testament === 'AT';

  return (
    <div className="space-y-4">
      {/* Seletor em pílula: Em 30 segundos | Ver as provas */}
      <div
        role="tablist"
        aria-label="Modos de leitura do texto"
        className="grid grid-cols-2 rounded-full bg-[var(--dalet-ivory)] border border-[var(--dalet-border)] p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'resumo'}
          onClick={() => setActiveTab('resumo')}
          className={`min-h-[40px] rounded-full px-3 text-sm font-semibold transition-all cursor-pointer touch-manipulation ${
            activeTab === 'resumo'
              ? 'bg-[var(--dalet-surface)] text-[#5B2D90] dark:text-violet-300 shadow-sm'
              : 'text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-ink)]'
          }`}
        >
          Em 30 segundos
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'provas'}
          onClick={() => setActiveTab('provas')}
          className={`min-h-[40px] rounded-full px-3 text-sm font-semibold transition-all cursor-pointer touch-manipulation ${
            activeTab === 'provas'
              ? 'bg-[var(--dalet-surface)] text-[#5B2D90] dark:text-violet-300 shadow-sm'
              : 'text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-ink)]'
          }`}
        >
          Ver as provas
        </button>
      </div>

      {activeTab === 'resumo' ? (
        pilot ? (
          <div className="space-y-4">
            <div
              role="note"
              className="rounded-xl border border-amber-300 bg-amber-50 dark:border-amber-800/60 dark:bg-amber-950/30 px-3.5 py-2.5 space-y-1"
            >
              <span className="inline-flex items-center rounded-full bg-amber-200/80 dark:bg-amber-900/60 px-2 py-0.5 text-[11px] font-bold uppercase tracking-[0.05em] text-amber-900 dark:text-amber-200">
                Piloto editorial · não revisado
              </span>
              <p className="text-xs leading-relaxed text-amber-900/90 dark:text-amber-100/90">
                Os cartões abaixo são redação editorial piloto, escrita à mão
                só para Gênesis 1:1, João 1:1 e Efésios 2:8, ainda sem
                revisão. As provas reais das bases (original, Strong em
                português, ARC × CVC e referências cruzadas) ficam na aba
                “Ver as provas” — são coisas separadas.
              </p>
            </div>
            {/* Cartões 1 a 5 — igual à referência visual */}
            {pilot.steps.map((step) => {
              const style = STEP_STYLE_BY_TONE[step.tone];
              return (
                <section
                  key={step.number}
                  className={`rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] ${style.borderClass} p-4 space-y-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]`}
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${style.badgeClass}`}
                    >
                      {step.number}
                    </span>
                    {renderStepIcon(step.number, style.iconClass)}
                    <h4 className="text-base font-bold text-[var(--dalet-olive-950)] leading-snug">
                      {step.title}
                    </h4>
                  </div>
                  <p className="text-[15px] leading-relaxed text-[var(--dalet-ink)] break-words">
                    {step.body}
                  </p>
                </section>
              );
            })}

            {/* Onde as igrejas se separam */}
            <section className="pt-2 space-y-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-[#5B2D90] dark:text-violet-300">
                  <GitFork size={18} strokeWidth={1.9} aria-hidden="true" />
                  <h4 className="font-dalet-display text-xl font-semibold text-[var(--dalet-olive-950)]">
                    Onde as igrejas se separam
                  </h4>
                </div>
                <p className="text-xs leading-relaxed text-[var(--dalet-ink-muted)]">
                  A mesma régua vale para todas as igrejas: apoio no texto, passo
                  interpretativo e limite.
                </p>
              </div>

              <div className="space-y-3">
                {pilot.traditions.map((trad) => (
                  <div
                    key={trad.title}
                    className="rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4 space-y-3 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                  >
                    <h5 className="text-base font-bold text-[var(--dalet-olive-950)] leading-snug">
                      {trad.title}
                    </h5>
                    <p className="text-sm italic leading-relaxed text-[var(--dalet-ink)] break-words">
                      {trad.summary}
                    </p>

                    <div className="space-y-1">
                      <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-emerald-700 dark:text-emerald-400">
                        Apoio no texto
                      </p>
                      <p className="text-sm leading-relaxed text-[var(--dalet-ink)] break-words">
                        {trad.textSupport}
                      </p>
                    </div>

                    <div className="space-y-1">
                      <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-amber-700 dark:text-amber-400">
                        Passo interpretativo
                      </p>
                      <p className="text-sm leading-relaxed text-[var(--dalet-ink)] break-words">
                        {trad.interpretiveStep}
                      </p>
                    </div>

                    <div className="space-y-1">
                      <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-rose-700 dark:text-rose-400">
                        Limite
                      </p>
                      <p className="text-sm leading-relaxed text-[var(--dalet-ink)] break-words">
                        {trad.limit}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Em que todas concordam */}
            <section className="rounded-2xl border border-emerald-600/55 bg-emerald-50/35 dark:bg-emerald-950/20 p-4 space-y-2">
              <div className="flex items-center gap-2">
                <Users
                  size={18}
                  strokeWidth={1.85}
                  className="text-emerald-700 dark:text-emerald-400 shrink-0"
                  aria-hidden="true"
                />
                <h4 className="font-dalet-display text-lg font-semibold text-[var(--dalet-olive-950)]">
                  Em que todas concordam
                </h4>
              </div>
              <p className="text-sm leading-relaxed text-[var(--dalet-ink)] break-words">
                {pilot.consensusBody}
              </p>
            </section>

            {/* Botão para ver os tokens reais do Supabase */}
            <button
              type="button"
              onClick={() => setActiveTab('provas')}
              className="w-full min-h-[44px] rounded-xl border border-violet-300 dark:border-violet-800/60 bg-[#F4EFFB] dark:bg-violet-950/30 px-4 py-2.5 flex items-center justify-between gap-2 text-sm font-semibold text-[#5B2D90] dark:text-violet-200 hover:brightness-95 transition-all cursor-pointer"
            >
              <span>Ver palavras no original, Strong e traduções</span>
              <DaletIcon name="chevron-right" size={16} />
            </button>

            {/* Fontes citadas pela redação do piloto (não sustentam sozinhas os cartões) */}
            <footer className="pt-3 border-t border-[var(--dalet-border)] space-y-2.5">
              <p className="text-[11px] font-bold uppercase tracking-[0.07em] text-[var(--dalet-ink-muted)]">
                Fontes citadas pela redação do piloto (não sustentam sozinhas os cartões)
              </p>
              <ul className="space-y-1 text-xs leading-relaxed text-[var(--dalet-ink-muted)]">
                {pilot.pilotSources.map((src) => (
                  <li key={src} className="break-words">
                    • {src}
                  </li>
                ))}
              </ul>
              <p className="text-xs italic leading-relaxed text-[var(--dalet-ink-muted)]">
                {pilot.methodologyNote}
              </p>
            </footer>
          </div>
        ) : (
          /* Versículos sem piloto editorial: dados 100% reais do Supabase, zero invenção */
          <div className="space-y-4">
            {loading ? (
              <div className="rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-5 text-sm text-[var(--dalet-ink-muted)]">
                Carregando palavras no original, definições em português e referências reais…
              </div>
            ) : (
              <>
                <section className="rounded-2xl border border-[var(--dalet-border)] border-l-4 border-l-emerald-600 bg-[var(--dalet-surface)] p-4 space-y-2.5">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold bg-emerald-50 text-emerald-700">
                      1
                    </span>
                    <Check size={16} className="text-emerald-600" aria-hidden="true" />
                    <h4 className="text-base font-bold text-[var(--dalet-olive-950)]">
                      Está escrito (texto e original)
                    </h4>
                  </div>
                  <p className="font-serif text-base leading-relaxed text-[var(--dalet-ink)]">
                    “{verseText}”
                  </p>
                  {dossier && dossier.originalWords.length > 0 && (
                    <div className="pt-2 border-t border-[var(--dalet-border)] space-y-1.5">
                      <p className="text-xs font-medium text-[var(--dalet-ink-muted)]">
                        Termos reais no {isHebrew ? 'hebraico' : 'grego'} ({dossier.originalWords.length} palavras — toque para abrir no Strong em português):
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {dossier.originalWords.map((w) => (
                          <button
                            key={w.id}
                            type="button"
                            disabled={!w.strongCode}
                            onClick={() => {
                              if (w.strongCode) onOpenStrongStudy(w.strongCode);
                            }}
                            className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-ivory)] px-2.5 py-1.5 text-left text-xs hover:border-violet-500 transition-colors cursor-pointer disabled:opacity-70"
                          >
                            <span className="font-serif text-sm font-semibold text-[var(--dalet-olive-950)]">
                              {w.surfaceForm}
                            </span>
                            {w.strongCode && (
                              <span className="ml-1.5 font-dalet-mono text-[11px] font-semibold text-[#5B2D90]">
                                {w.strongCode}
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </section>

                <section className="rounded-2xl border border-[var(--dalet-border)] border-l-4 border-l-blue-600 bg-[var(--dalet-surface)] p-4 space-y-2.5">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold bg-blue-50 text-blue-700">
                      2
                    </span>
                    <Pencil size={15} className="text-blue-600" aria-hidden="true" />
                    <h4 className="text-base font-bold text-[var(--dalet-olive-950)]">
                      Comparação das traduções (ARC × CVC)
                    </h4>
                  </div>
                  {dossier && dossier.translationComparisons.length > 0 ? (
                    <div className="space-y-2">
                      {dossier.translationComparisons.map((tr) => (
                        <div
                          key={tr.id}
                          className="rounded-xl bg-[var(--dalet-ivory)]/70 border border-[var(--dalet-border)] p-3 space-y-1"
                        >
                          <p className="text-[11px] font-bold uppercase tracking-[0.05em] text-blue-700 dark:text-blue-300">
                            {tr.approachLabel}
                          </p>
                          <p className="text-sm leading-relaxed text-[var(--dalet-ink)] break-words">
                            {tr.rendering}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-[var(--dalet-ink-muted)]">
                      Carregue o texto completo na aba Ver as provas.
                    </p>
                  )}
                </section>

                <section className="rounded-2xl border border-[var(--dalet-border)] border-l-4 border-l-violet-600 bg-[var(--dalet-surface)] p-4 space-y-2.5">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold bg-violet-50 text-violet-700">
                      5
                    </span>
                    <Layers size={15} className="text-violet-600" aria-hidden="true" />
                    <h4 className="text-base font-bold text-[var(--dalet-olive-950)]">
                      Depende de outros textos ({dossier?.crossReferences.length ?? 0} conexões)
                    </h4>
                  </div>
                  {dossier && dossier.crossReferences.length > 0 ? (
                    <div className="space-y-1.5">
                      {dossier.crossReferences.slice(0, 4).map((cr) => (
                        <button
                          key={cr.id}
                          type="button"
                          onClick={() => onJumpToReference(cr.bookId, cr.chapter, cr.verse)}
                          className="w-full rounded-xl border border-[var(--dalet-border)] bg-[var(--dalet-ivory)]/55 px-3 py-2 text-left hover:border-violet-500 transition-colors cursor-pointer"
                        >
                          <span className="text-xs font-semibold text-[#5B2D90] dark:text-violet-300">
                            {cr.bookName} {cr.chapter}:{cr.verse}
                          </span>
                          <p className="text-xs text-[var(--dalet-ink-muted)] line-clamp-2 mt-0.5">
                            {cr.note}
                          </p>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-[var(--dalet-ink-muted)]">
                      Nenhuma referência cruzada carregada para este versículo.
                    </p>
                  )}
                </section>

                {/* Estado honesto: sem estudo doutrinário inventado */}
                <div className="rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-ivory)]/75 p-4 space-y-1.5">
                  <p className="text-xs font-semibold text-[var(--dalet-olive-950)]">
                    Camada comparativa entre tradições (piloto)
                  </p>
                  <p className="text-xs leading-relaxed text-[var(--dalet-ink-muted)]">
                    Os quadros editoriais “Inferência permitida”, “Não está escrito” e “Onde
                    as igrejas se separam” ainda não foram redigidos para {book.name}{' '}
                    {chapter}:{verseNumber} (hoje disponíveis no piloto em Gênesis 1:1, João
                    1:1 e Efésios 2:8) — nada foi inventado aqui. Toque em{' '}
                    <strong>Ver as provas</strong> para estudar todas as palavras no original
                    em português.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTab('provas')}
                  className="w-full min-h-[44px] rounded-xl border border-violet-300 bg-[#F4EFFB] px-4 py-2.5 flex items-center justify-between gap-2 text-sm font-semibold text-[#5B2D90] hover:brightness-95 transition-all cursor-pointer"
                >
                  <span>Abrir análise palavra por palavra em português</span>
                  <DaletIcon name="chevron-right" size={16} />
                </button>
              </>
            )}
          </div>
        )
      ) : (
        /* Aba "Ver as provas": EXIGE CONTEXTO + A PERGUNTA REAL + tokens originais em PT + ARC×CVC + refs */
        <div className="space-y-4">
          {/* Card superior lilás com o versículo — igual Screenshot 011052 */}
          <section className="rounded-2xl border border-violet-200 dark:border-violet-800/50 bg-[#F4EFFB] dark:bg-violet-950/25 p-4 space-y-3">
            <span className="inline-flex items-center rounded-full bg-[#6D3BB3] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.06em] text-white">
              {pilot ? pilot.contextBadge : `TEXTO · ${translationId}`}
            </span>

            <p className="font-dalet-display text-xl sm:text-2xl leading-snug text-[var(--dalet-olive-950)] break-words">
              {pilot ? pilot.verseQuote : `“${verseText}”`}
            </p>

            {originalLine && (
              <p
                dir={isHebrew ? 'rtl' : 'ltr'}
                className="pt-2 border-t border-violet-200/70 dark:border-violet-800/40 font-serif text-lg leading-relaxed text-[var(--dalet-olive-900)] break-words"
              >
                {originalLine}
              </p>
            )}
          </section>

          {/* Card A PERGUNTA REAL / FRONTEIRA DO TEXTO (nos versículos piloto) */}
          {pilot && (
            <section className="rounded-2xl border border-violet-300 dark:border-violet-700/60 bg-[var(--dalet-surface)] p-4 space-y-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.07em] text-[#6D3BB3] dark:text-violet-300">
                A pergunta real
              </p>
              <p className="font-dalet-display text-lg sm:text-xl leading-snug text-[var(--dalet-olive-950)] break-words">
                {pilot.realQuestion}
              </p>
              <div className="rounded-xl bg-[#F4EFFB] dark:bg-violet-950/30 p-3.5 space-y-1.5">
                <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#6D3BB3] dark:text-violet-300">
                  Fronteira do texto
                </p>
                <p className="text-sm leading-relaxed text-[var(--dalet-ink)] break-words">
                  {pilot.textBoundary}
                </p>
              </div>
            </section>
          )}

          {/* Provas lexicais reais: Palavra por palavra no original com Strong em português */}
          <section className="space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-[0.07em] text-[var(--dalet-gold-700)]">
              Provas no original · {isHebrew ? 'Hebraico' : 'Grego'} e Strong em português
            </p>

            {loading ? (
              <p className="text-xs text-[var(--dalet-ink-muted)]">
                Carregando tokens interlineares e definições Strong…
              </p>
            ) : dossier && dossier.originalWords.length > 0 ? (
              <div className="space-y-2">
                {dossier.originalWords.map((word) => (
                  <button
                    key={word.id}
                    type="button"
                    disabled={!word.strongCode}
                    onClick={() => {
                      if (word.strongCode) onOpenStrongStudy(word.strongCode);
                    }}
                    className="w-full rounded-xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-3.5 text-left hover:border-violet-400 transition-colors cursor-pointer disabled:cursor-default space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-baseline gap-2 min-w-0">
                        <span className="font-serif text-xl font-semibold text-[var(--dalet-olive-950)]">
                          {word.surfaceForm}
                        </span>
                        {word.transliteration && (
                          <span className="text-xs text-[var(--dalet-ink-muted)]">
                            {word.transliteration}
                          </span>
                        )}
                      </div>
                      {word.strongCode && (
                        <span className="rounded-full bg-[#F4EFFB] dark:bg-violet-950/50 border border-violet-200 dark:border-violet-800 px-2.5 py-0.5 font-dalet-mono text-[11px] font-semibold text-[#5B2D90] dark:text-violet-200 shrink-0">
                          {word.strongCode}
                        </span>
                      )}
                    </div>

                    <p className="text-sm font-medium text-[var(--dalet-ink)] break-words">
                      {word.gloss}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--dalet-ink-subtle)]">
                      <span>
                        {word.partOfSpeech}
                        {word.morphologySummary ? ` · ${word.morphologySummary}` : ''}
                      </span>
                      {word.strongCode && (
                        <span className="font-medium text-[#5B2D90] dark:text-violet-300">
                          Abrir no Strong →
                        </span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[var(--dalet-ink-muted)]">
                Este versículo não possui tokens interlineares cadastrados nesta base.
              </p>
            )}
          </section>

          {/* Comparação real ARC × CVC */}
          {dossier && dossier.translationComparisons.length > 0 && (
            <section className="space-y-2.5 pt-2 border-t border-[var(--dalet-border)]">
              <p className="text-[11px] font-bold uppercase tracking-[0.07em] text-[var(--dalet-gold-700)]">
                Comparação real · ARC × CVC
              </p>
              <div className="space-y-2">
                {dossier.translationComparisons.map((tr) => (
                  <div
                    key={tr.id}
                    className="rounded-xl border border-[var(--dalet-border)] bg-[var(--dalet-ivory)]/55 p-3 space-y-1"
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--dalet-olive-800)]">
                      {tr.approachLabel}
                    </p>
                    <p className="font-serif text-sm leading-relaxed text-[var(--dalet-ink)] break-words">
                      {tr.rendering}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Referências cruzadas reais */}
          {dossier && dossier.crossReferences.length > 0 && (
            <section className="space-y-2.5 pt-2 border-t border-[var(--dalet-border)]">
              <p className="text-[11px] font-bold uppercase tracking-[0.07em] text-[var(--dalet-gold-700)]">
                Referências cruzadas reais ({dossier.crossReferences.length})
              </p>
              <div className="space-y-1.5">
                {dossier.crossReferences.slice(0, 6).map((cr) => (
                  <button
                    key={cr.id}
                    type="button"
                    onClick={() => onJumpToReference(cr.bookId, cr.chapter, cr.verse)}
                    className="w-full rounded-xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-3 text-left hover:border-violet-400 transition-colors cursor-pointer space-y-0.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#5B2D90] dark:text-violet-300">
                        {cr.bookName} {cr.chapter}:{cr.verse}
                      </span>
                      <span className="font-dalet-mono text-[10px] text-[var(--dalet-ink-subtle)]">
                        {cr.relationType}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--dalet-ink-muted)] line-clamp-2 break-words">
                      {cr.note}
                    </p>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Fontes + atalho para o Laboratório completo */}
          {dossier && (
            <footer className="pt-3 border-t border-[var(--dalet-border)] space-y-3">
              <div className="space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-[0.07em] text-[var(--dalet-ink-muted)]">
                  Bases utilizadas
                </p>
                <ul className="space-y-1 text-xs text-[var(--dalet-ink-muted)]">
                  {dossier.bibliographicSources.map((src) => (
                    <li key={src.id} className="break-words">
                      • {src.citation}
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={onOpenFullLab}
                className="w-full min-h-[42px] rounded-xl border border-[var(--dalet-border-strong)] bg-[var(--dalet-ivory)] px-3.5 py-2 flex items-center justify-between gap-2 text-xs font-semibold text-[var(--dalet-olive-950)] hover:border-[var(--dalet-olive-700)] transition-colors cursor-pointer"
              >
                <span>Abrir no Laboratório completo (caderno e exportação)</span>
                <DaletIcon name="compass" size={15} />
              </button>
            </footer>
          )}
        </div>
      )}
    </div>
  );
}
