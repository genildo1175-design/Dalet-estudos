import {
  BookMarked,
  BookOpen,
  Layers,
  ScrollText,
  ShieldCheck,
} from 'lucide-react';
import type {
  MorphologicalAnalysisRecord,
  MorphologyHostBridge,
} from './contracts';

export interface MorphologicalWordPanelProps {
  record: MorphologicalAnalysisRecord | null;
  hostBridge: MorphologyHostBridge;
}

/**
 * Painel independente de Análise Morfológica.
 * Pode ser acoplado a qualquer seleção interlinear apenas via contrato de dados,
 * exibindo forma original, lema, identificação gramatical, explicação e fonte/classificação.
 */
export function MorphologicalWordPanel({
  record,
  hostBridge,
}: MorphologicalWordPanelProps) {
  if (!record) {
    return (
      <aside
        aria-label="Painel independente de análise morfológica"
        className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6"
      >
        <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--dalet-gold)]">
          Painel Morfológico Independente
        </p>
        <h3 className="dalet-serif mt-1 text-xl font-semibold text-[var(--dalet-text)]">
          Selecione uma palavra no interlinear
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[var(--dalet-text-muted)]">
          Clique em qualquer termo das linhas interlineares ou nos resultados
          tagueados para inspecionar forma original, lema, identificação
          gramatical, explicação e sistema de classificação utilizado.
        </p>
      </aside>
    );
  }

  const isHebrew = record.language === 'hebraico';

  return (
    <aside
      aria-label="Painel independente de análise morfológica"
      className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6 space-y-5"
    >
      {/* Cabeçalho: Forma original + Lema + Código de classificação */}
      <div className="border-b border-[var(--dalet-border)] pb-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--dalet-gold)]">
            {isHebrew ? 'Morfologia Hebraica (AT)' : 'Morfologia Grega (NT)'} ·{' '}
            {record.reference}
          </span>
          <span className="font-mono text-xs text-[var(--dalet-olive)]">
            {record.grammaticalCode}
          </span>
        </div>

        <div className="mt-3 flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.06em] text-[var(--dalet-text-subtle)]">
              Forma original
            </p>
            <h3
              dir={isHebrew ? 'rtl' : 'ltr'}
              lang={isHebrew ? 'he' : 'el'}
              className="dalet-serif mt-0.5 text-3xl font-semibold text-[var(--dalet-text)]"
            >
              {record.surfaceForm}
            </h3>
            <p className="mt-0.5 text-xs italic text-[var(--dalet-text-muted)]">
              {record.transliteration} · &ldquo;{record.portugueseGloss}&rdquo;
            </p>
          </div>

          <div className="text-right">
            <p className="text-[11px] uppercase tracking-[0.06em] text-[var(--dalet-text-subtle)]">
              Lema
            </p>
            <p
              dir={isHebrew ? 'rtl' : 'ltr'}
              lang={isHebrew ? 'he' : 'el'}
              className="dalet-serif mt-0.5 text-2xl font-medium text-[var(--dalet-olive)]"
            >
              {record.lemma}
            </p>
            <p className="mt-0.5 font-mono text-[11px] text-[var(--dalet-text-muted)]">
              {record.lemmaTransliteration} · {record.strongCode}
            </p>
          </div>
        </div>
      </div>

      {/* Identificação gramatical sintética */}
      <div>
        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]">
          <Layers className="h-3.5 w-3.5 text-[var(--dalet-olive)]" strokeWidth={1.75} />
          <span>Identificação Gramatical</span>
        </div>
        <p className="mt-1.5 text-sm font-semibold text-[var(--dalet-text)]">
          {record.grammaticalIdentification}
        </p>
      </div>

      {/* Tabela morfológica específica por idioma */}
      {isHebrew && record.hebrew && (
        <div className="space-y-3 border-t border-[var(--dalet-border)] pt-4">
          <dl className="grid grid-cols-1 gap-x-4 gap-y-2.5 text-xs sm:grid-cols-2">
            <div>
              <dt className="text-[var(--dalet-text-subtle)]">Classe gramatical</dt>
              <dd className="mt-0.5 font-medium text-[var(--dalet-text)]">
                {record.hebrew.partOfSpeech}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--dalet-text-subtle)]">Estado</dt>
              <dd className="mt-0.5 font-medium text-[var(--dalet-text)]">
                {record.hebrew.state}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--dalet-text-subtle)]">Gênero</dt>
              <dd className="mt-0.5 font-medium text-[var(--dalet-text)]">
                {record.hebrew.gender}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--dalet-text-subtle)]">Número</dt>
              <dd className="mt-0.5 font-medium text-[var(--dalet-text)]">
                {record.hebrew.number}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--dalet-text-subtle)]">Pessoa</dt>
              <dd className="mt-0.5 font-medium text-[var(--dalet-text)]">
                {record.hebrew.person}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--dalet-text-subtle)]">Voz</dt>
              <dd className="mt-0.5 font-medium text-[var(--dalet-text)]">
                {record.hebrew.voice}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-[var(--dalet-text-subtle)]">
                Tempo e aspecto verbal
              </dt>
              <dd className="mt-0.5 font-medium text-[var(--dalet-text)]">
                {record.hebrew.tenseAspect}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-[var(--dalet-text-subtle)]">
                Conjugação / padrão verbal ou nominal
              </dt>
              <dd className="mt-0.5 font-medium text-[var(--dalet-text)]">
                {record.hebrew.conjugationPattern}
              </dd>
            </div>
          </dl>

          {/* Prefixos e sufixos */}
          <div className="border-t border-[var(--dalet-border)] pt-3 text-xs">
            <p className="font-semibold text-[var(--dalet-text)]">
              Prefixos e Sufixos Identificados
            </p>
            {record.hebrew.prefixes.length === 0 &&
            record.hebrew.suffixes.length === 0 ? (
              <p className="mt-1 text-[var(--dalet-text-subtle)]">
                Nenhum prefixo ou sufixo destacável neste token.
              </p>
            ) : (
              <ul className="mt-1.5 space-y-1 text-[var(--dalet-text-muted)]">
                {record.hebrew.prefixes.map((p, idx) => (
                  <li key={`${p.segment}-${idx}`}>
                    Prefixo{' '}
                    <span dir="rtl" lang="he" className="font-semibold text-[var(--dalet-olive)]">
                      {p.segment}
                    </span>{' '}
                    — {p.label}
                  </li>
                ))}
                {record.hebrew.suffixes.map((s, idx) => (
                  <li key={`${s.segment}-${idx}`}>
                    Sufixo{' '}
                    <span dir="rtl" lang="he" className="font-semibold text-[var(--dalet-olive)]">
                      {s.segment}
                    </span>{' '}
                    — {s.label}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {!isHebrew && record.greek && (
        <dl className="grid grid-cols-1 gap-x-4 gap-y-2.5 border-t border-[var(--dalet-border)] pt-4 text-xs sm:grid-cols-2">
          <div>
            <dt className="text-[var(--dalet-text-subtle)]">Classe gramatical</dt>
            <dd className="mt-0.5 font-medium text-[var(--dalet-text)]">
              {record.greek.partOfSpeech}
            </dd>
          </div>
          <div>
            <dt className="text-[var(--dalet-text-subtle)]">Caso gramatical</dt>
            <dd className="mt-0.5 font-medium text-[var(--dalet-text)]">
              {record.greek.grammaticalCase}
            </dd>
          </div>
          <div>
            <dt className="text-[var(--dalet-text-subtle)]">Gênero</dt>
            <dd className="mt-0.5 font-medium text-[var(--dalet-text)]">
              {record.greek.gender}
            </dd>
          </div>
          <div>
            <dt className="text-[var(--dalet-text-subtle)]">Número</dt>
            <dd className="mt-0.5 font-medium text-[var(--dalet-text)]">
              {record.greek.number}
            </dd>
          </div>
          <div>
            <dt className="text-[var(--dalet-text-subtle)]">Pessoa</dt>
            <dd className="mt-0.5 font-medium text-[var(--dalet-text)]">
              {record.greek.person}
            </dd>
          </div>
          <div>
            <dt className="text-[var(--dalet-text-subtle)]">Tempo verbal</dt>
            <dd className="mt-0.5 font-medium text-[var(--dalet-text)]">
              {record.greek.tense}
            </dd>
          </div>
          <div>
            <dt className="text-[var(--dalet-text-subtle)]">Voz</dt>
            <dd className="mt-0.5 font-medium text-[var(--dalet-text)]">
              {record.greek.voice}
            </dd>
          </div>
          <div>
            <dt className="text-[var(--dalet-text-subtle)]">Modo</dt>
            <dd className="mt-0.5 font-medium text-[var(--dalet-text)]">
              {record.greek.mood}
            </dd>
          </div>
        </dl>
      )}

      {/* Explicação gramatical */}
      <div className="border-t border-[var(--dalet-border)] pt-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]">
          Explicação Gramatical
        </p>
        <p className="mt-1.5 text-xs leading-relaxed text-[var(--dalet-text)]">
          {record.explanation}
        </p>
      </div>

      {/* Fonte e classificação utilizada */}
      <div className="rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-3 text-[11px]">
        <div className="flex items-start gap-2">
          <ShieldCheck
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--dalet-olive)]"
            strokeWidth={1.75}
          />
          <div className="space-y-0.5">
            <p className="font-semibold text-[var(--dalet-text)]">
              Classificação: {record.classificationSystem}
            </p>
            <p className="text-[var(--dalet-text-muted)]">
              Fonte: {record.sourceName}
            </p>
          </div>
        </div>
      </div>

      {/* Navegação por contratos */}
      <div className="flex flex-wrap gap-2 border-t border-[var(--dalet-border)] pt-3">
        <button
          type="button"
          onClick={() =>
            hostBridge.openLexiconEntry(
              record.language,
              record.lemma,
              record.strongCode,
            )
          }
          className="inline-flex items-center gap-1.5 rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-surface-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--dalet-text)] hover:border-[var(--dalet-olive)] hover:text-[var(--dalet-olive)]"
        >
          <ScrollText className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>Abrir no Léxico</span>
        </button>

        <button
          type="button"
          onClick={() =>
            hostBridge.openStrongEntry(record.strongCode, record.surfaceForm)
          }
          className="inline-flex items-center gap-1.5 rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-surface-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--dalet-text)] hover:border-[var(--dalet-olive)] hover:text-[var(--dalet-olive)]"
        >
          <BookMarked className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>Strong {record.strongCode}</span>
        </button>

        <button
          type="button"
          onClick={() =>
            hostBridge.openVerseInReader({
              bookId: record.bookId,
              bookName: record.bookName,
              chapter: record.chapter,
              verse: record.verse,
              surfaceForm: record.surfaceForm,
              strongCode: record.strongCode,
            })
          }
          className="inline-flex items-center gap-1.5 rounded-md border border-[var(--dalet-olive)] px-3 py-1.5 text-xs font-medium text-[var(--dalet-olive)] hover:bg-[var(--dalet-olive)] hover:text-[var(--dalet-on-olive)]"
        >
          <BookOpen className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>Abrir no Leitor</span>
        </button>
      </div>
    </aside>
  );
}
