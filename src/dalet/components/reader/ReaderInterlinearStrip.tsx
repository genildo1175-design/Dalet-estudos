/**
 * Faixa interlinear embaixo de cada versículo (botão do original
 * א/α, 13 dez 2026): palavras do original na ordem original —
 * hebraico em RTL no AT, grego em LTR no NT — cada uma com
 * transliteração, significado em português, morfologia e número
 * Strong conforme o "escolher o que aparece". Tocar numa palavra
 * com Strong abre a ficha. A faixa quebra em linhas, sem rolagem
 * horizontal, no celular e na web.
 *
 * Desempenho em capítulo longo (Salmo 119, 176 versículos):
 * cada faixa é memoizada e usa content-visibility para o navegador
 * não renderizar o que está fora da tela.
 */
import { memo, type CSSProperties } from 'react';
import type { InterlinearWordToken } from '../../data/interlinearData';
import type { ReaderDisplayPrefs } from '../../services/readerDisplayPrefs';

export interface ReaderInterlinearShow {
  transliteration: boolean;
  meaning: boolean;
  morphology: boolean;
  strong: boolean;
}

export function interlinearShowFromPrefs(
  prefs: ReaderDisplayPrefs,
): ReaderInterlinearShow {
  return {
    transliteration: prefs.interlinearTransliteration,
    meaning: prefs.interlinearMeaning,
    morphology: prefs.interlinearMorphology,
    strong: prefs.interlinearStrong,
  };
}

const SHOW_OPTIONS: {
  key: keyof ReaderInterlinearShow;
  prefKey: keyof ReaderDisplayPrefs;
  label: string;
}[] = [
  { key: 'transliteration', prefKey: 'interlinearTransliteration', label: 'Transliteração' },
  { key: 'meaning', prefKey: 'interlinearMeaning', label: 'Significado em português' },
  { key: 'morphology', prefKey: 'interlinearMorphology', label: 'Morfologia' },
  { key: 'strong', prefKey: 'interlinearStrong', label: 'Número Strong' },
];

/**
 * Controles da faixa, uma vez no topo do capítulo: "escolher o que
 * aparece" (salvo no aparelho) e o aviso honesto da Fase 2b.
 */
export function ReaderInterlinearControls({
  testament,
  show,
  onChangeShow,
}: {
  testament: 'AT' | 'NT';
  show: ReaderInterlinearShow;
  onChangeShow: (patch: Partial<ReaderDisplayPrefs>) => void;
}) {
  return (
    <div className="mb-3 rounded-xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)]/60 px-3 py-2.5">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--dalet-gold-700)]">
          {testament === 'AT' ? 'Hebraico' : 'Grego'} · escolher o que aparece
        </span>
        {SHOW_OPTIONS.map((option) => (
          <button
            key={option.key}
            type="button"
            aria-pressed={show[option.key]}
            onClick={() =>
              onChangeShow({ [option.prefKey]: !show[option.key] })
            }
            className={`min-h-[36px] rounded-full px-3 text-[13px] font-semibold cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
              show[option.key]
                ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                : 'border border-[var(--dalet-border)] text-[var(--dalet-ink-muted)]'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
      <p className="mt-1.5 text-xs leading-relaxed text-[var(--dalet-ink-subtle)]">
        Ordem do texto original ({testament === 'AT' ? 'MorphHB/WLC' : 'MorphGNT/SBLGNT'}).
        O significado em português é o do verbete Strong (traduzido por IA,
        não revisado), não a glosa exata da palavra neste versículo — a
        tradução palavra por palavra alinhada ainda não está na base.
        Toque numa palavra para abrir a ficha.
      </p>
    </div>
  );
}

interface ReaderInterlinearStripProps {
  tokens: InterlinearWordToken[];
  meaningByCode: Map<string, string>;
  testament: 'AT' | 'NT';
  verseNumber: number;
  verseText: string;
  showTransliteration: boolean;
  showMeaning: boolean;
  showMorphology: boolean;
  showStrong: boolean;
  onOpenToken: (
    token: InterlinearWordToken,
    verseNumber: number,
    verseText: string,
  ) => void;
}

export const ReaderInterlinearStrip = memo(function ReaderInterlinearStrip({
  tokens,
  meaningByCode,
  testament,
  verseNumber,
  verseText,
  showTransliteration,
  showMeaning,
  showMorphology,
  showStrong,
  onOpenToken,
}: ReaderInterlinearStripProps) {
  const rtl = testament === 'AT';
  return (
    <div
      dir={rtl ? 'rtl' : 'ltr'}
      className="mt-1.5 flex flex-wrap items-start gap-x-1 gap-y-1 border-t border-dashed border-[var(--dalet-border)] pt-1.5"
      style={
        {
          contentVisibility: 'auto',
          containIntrinsicSize: 'auto 76px',
        } as CSSProperties
      }
    >
      {tokens.map((token) => {
        const meaning = token.strongCode
          ? meaningByCode.get(token.strongCode.toUpperCase())
          : undefined;
        const content = (
          <>
            <span
              dir={rtl ? 'rtl' : 'ltr'}
              className="font-serif text-[21px] leading-tight text-[var(--dalet-wine)]"
            >
              {token.originalWord}
            </span>
            {showTransliteration && token.transliteration && (
              <span
                dir="ltr"
                className="text-[13px] italic leading-tight text-[var(--dalet-ink-muted)]"
              >
                {token.transliteration}
              </span>
            )}
            {showMeaning && meaning && (
              <span
                dir="ltr"
                className="max-w-[10rem] text-[13px] leading-tight text-[var(--dalet-ink)]"
              >
                {meaning}
              </span>
            )}
            {showMorphology && (token.partOfSpeech || token.morphology) && (
              <span
                dir="ltr"
                className="max-w-[10rem] text-[11px] leading-tight text-[var(--dalet-ink-subtle)]"
              >
                {token.partOfSpeech}
                {token.morphology ? ` · ${token.morphology}` : ''}
              </span>
            )}
            {showStrong && token.strongCode && (
              <span
                dir="ltr"
                className="text-[11px] font-semibold leading-tight text-[var(--dalet-gold-700)]"
              >
                {token.strongCode}
              </span>
            )}
          </>
        );
        const className =
          'inline-flex min-w-[44px] flex-col items-center gap-0.5 rounded-lg px-1.5 py-1 text-center';
        if (!token.strongCode) {
          return (
            <span
              key={token.id}
              title="Sem número Strong na base para esta palavra"
              className={className}
            >
              {content}
            </span>
          );
        }
        return (
          <button
            key={token.id}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenToken(token, verseNumber, verseText);
            }}
            aria-label={`Abrir a ficha de ${token.originalWord}${token.transliteration ? ` (${token.transliteration})` : ''} — ${token.strongCode}`}
            title={`Ficha Strong ${token.strongCode}`}
            className={`${className} cursor-pointer touch-manipulation hover:bg-[var(--dalet-gold-100)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]`}
          >
            {content}
          </button>
        );
      })}
    </div>
  );
});
