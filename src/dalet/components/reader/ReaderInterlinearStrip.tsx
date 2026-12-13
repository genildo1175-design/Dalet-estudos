/**
 * Faixa interlinear embaixo de cada versículo (botão do original
 * א/α, 13 dez 2026; visual ajustado no mesmo dia a partir dos prints
 * de Genildo — só arranjo, identidade do Dalet).
 *
 * Por versículo, com o original ligado:
 * - cabeçalho da faixa: "HEBRAICO ∧ · da direita para a esquerda"
 *   (grego: "GREGO ∧ · da esquerda para a direita") e, à direita,
 *   dois botões redondos — recolher/expandir a faixa daquele
 *   versículo e o botão de ajustes (três tracinhos com pontinhos);
 * - cartões de palavra lado a lado, um por palavra do original, na
 *   ordem original (hebraico RTL: primeiro cartão à direita):
 *   original grande, transliteração em itálico, significado em
 *   português em cor e pontinho dourado quando há Strong. Tocar
 *   num cartão com Strong abre a ficha; token sem Strong fica sem
 *   pontinho e sem toque, honesto. Os cartões quebram em linhas —
 *   sem rolagem horizontal da página, no celular e na web;
 * - ajustes em pílulas ligadas/desligadas, com os nomes de Genildo:
 *   Pronúncia (transliteração), Significado, Gramática (morfologia),
 *   Strong e "Sempre aberto" (a faixa abre em todos os versículos
 *   ao ligar o original; desligado, cada versículo abre pela
 *   setinha). Escolhas salvas no aparelho, valendo para o capítulo.
 *
 * Desempenho em capítulo longo (Salmo 119, 176 versículos): cada
 * faixa é memoizada e usa content-visibility para o navegador não
 * renderizar o que está fora da tela.
 */
import { memo, type CSSProperties } from 'react';
import { DaletIcon } from '../../ui';
import type { InterlinearWordToken } from '../../data/interlinearData';
import type { ReaderDisplayPrefs } from '../../services/readerDisplayPrefs';

export interface ReaderInterlinearShow {
  transliteration: boolean;
  meaning: boolean;
  morphology: boolean;
  strong: boolean;
  alwaysOpen: boolean;
}

export function interlinearShowFromPrefs(
  prefs: ReaderDisplayPrefs,
): ReaderInterlinearShow {
  return {
    transliteration: prefs.interlinearTransliteration,
    meaning: prefs.interlinearMeaning,
    morphology: prefs.interlinearMorphology,
    strong: prefs.interlinearStrong,
    alwaysOpen: prefs.interlinearAlwaysOpen,
  };
}

const SHOW_OPTIONS: {
  key: keyof ReaderInterlinearShow;
  prefKey: keyof ReaderDisplayPrefs;
  label: string;
  title: string;
}[] = [
  {
    key: 'transliteration',
    prefKey: 'interlinearTransliteration',
    label: 'Pronúncia',
    title: 'Transliteração — como a palavra é falada',
  },
  {
    key: 'meaning',
    prefKey: 'interlinearMeaning',
    label: 'Significado',
    title: 'Significado em português do verbete Strong',
  },
  {
    key: 'morphology',
    prefKey: 'interlinearMorphology',
    label: 'Gramática',
    title: 'Morfologia — classe e forma da palavra',
  },
  {
    key: 'strong',
    prefKey: 'interlinearStrong',
    label: 'Strong',
    title: 'Número Strong da palavra',
  },
  {
    key: 'alwaysOpen',
    prefKey: 'interlinearAlwaysOpen',
    label: 'Sempre aberto',
    title:
      'Ligado, a faixa abre em todos os versículos ao ligar o original; desligado, cada versículo abre pela setinha',
  },
];

/**
 * Pílulas de ajustes da faixa (botão de tracinhos do cabeçalho):
 * o que aparece nos cartões, salvo no aparelho e valendo para o
 * capítulo todo, mais o aviso honesto da Fase 2b.
 */
function ReaderInterlinearSettings({
  testament,
  show,
  onChangeShow,
}: {
  testament: 'AT' | 'NT';
  show: ReaderInterlinearShow;
  onChangeShow: (patch: Partial<ReaderDisplayPrefs>) => void;
}) {
  return (
    <div className="mt-2">
      <div className="flex flex-wrap items-center gap-1.5">
        {SHOW_OPTIONS.map((option) => (
          <button
            key={option.key}
            type="button"
            aria-pressed={show[option.key]}
            title={option.title}
            onClick={(e) => {
              e.stopPropagation();
              onChangeShow({ [option.prefKey]: !show[option.key] });
            }}
            className={`min-h-[40px] rounded-full px-3.5 text-sm font-semibold cursor-pointer touch-manipulation transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
              show[option.key]
                ? 'border border-[var(--dalet-wine)] bg-[var(--dalet-wine)]/10 text-[var(--dalet-wine)]'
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
        Toque num cartão para abrir a ficha.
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
  show: ReaderInterlinearShow;
  /** Faixa deste versículo expandida (cartões visíveis). */
  expanded: boolean;
  onToggleExpanded: (verseNumber: number) => void;
  /** Pílulas de ajustes abertas neste versículo. */
  settingsOpen: boolean;
  onToggleSettings: (verseNumber: number) => void;
  onChangeShow: (patch: Partial<ReaderDisplayPrefs>) => void;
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
  show,
  expanded,
  onToggleExpanded,
  settingsOpen,
  onToggleSettings,
  onChangeShow,
  onOpenToken,
}: ReaderInterlinearStripProps) {
  const rtl = testament === 'AT';
  const languageLabel = rtl ? 'HEBRAICO' : 'GREGO';
  const directionLabel = rtl
    ? 'da direita para a esquerda'
    : 'da esquerda para a direita';
  const roundButtonClass =
    'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border cursor-pointer touch-manipulation transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]';

  return (
    <div
      className="mt-2 border-l-2 border-[var(--dalet-gold-500)] pl-2.5 sm:pl-3"
      style={
        {
          contentVisibility: 'auto',
          containIntrinsicSize: expanded ? 'auto 150px' : 'auto 44px',
        } as CSSProperties
      }
    >
      {/* Cabeçalho da faixa: língua + direção, recolher e ajustes. */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleExpanded(verseNumber);
          }}
          aria-expanded={expanded}
          aria-label={`${expanded ? 'Recolher' : 'Expandir'} o ${rtl ? 'hebraico' : 'grego'} do versículo ${verseNumber}`}
          title={`${expanded ? 'Recolher' : 'Expandir'} a faixa deste versículo`}
          className="flex min-w-0 flex-1 items-center gap-1.5 text-left cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] rounded"
        >
          <span className="shrink-0 text-[13px] font-bold uppercase tracking-[0.08em] text-[var(--dalet-wine)]">
            {languageLabel}
          </span>
          <DaletIcon
            name={expanded ? 'chevron-up' : 'chevron-down'}
            size={15}
            className="shrink-0 text-[var(--dalet-wine)]"
          />
          <span className="truncate text-[13px] text-[var(--dalet-ink-muted)]">
            {directionLabel}
          </span>
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleExpanded(verseNumber);
          }}
          aria-expanded={expanded}
          aria-label={`${expanded ? 'Recolher' : 'Expandir'} a faixa do versículo ${verseNumber}`}
          title={expanded ? 'Recolher esta faixa' : 'Expandir esta faixa'}
          className={`${roundButtonClass} border-[var(--dalet-border)] text-[var(--dalet-wine)] hover:bg-[var(--dalet-gold-100)]`}
        >
          <DaletIcon
            name={expanded ? 'chevrons-up' : 'chevrons-down'}
            size={18}
          />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleSettings(verseNumber);
          }}
          aria-expanded={settingsOpen}
          aria-label="Ajustes da faixa — escolher o que aparece"
          title="Ajustes: Pronúncia, Significado, Gramática, Strong, Sempre aberto"
          className={`${roundButtonClass} ${
            settingsOpen
              ? 'border-[var(--dalet-wine)] bg-[var(--dalet-wine)]/10 text-[var(--dalet-wine)]'
              : 'border-[var(--dalet-border)] text-[var(--dalet-wine)] hover:bg-[var(--dalet-gold-100)]'
          }`}
        >
          <DaletIcon name="sliders" size={18} />
        </button>
      </div>

      {settingsOpen && (
        <ReaderInterlinearSettings
          testament={testament}
          show={show}
          onChangeShow={onChangeShow}
        />
      )}

      {expanded && (
        <div
          dir={rtl ? 'rtl' : 'ltr'}
          className="mt-2 flex flex-wrap items-stretch gap-1.5"
        >
          {tokens.map((token) => {
            const meaning = token.strongCode
              ? meaningByCode.get(token.strongCode.toUpperCase())
              : undefined;
            const content = (
              <>
                {token.strongCode && (
                  <span
                    aria-hidden="true"
                    className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[var(--dalet-gold-500)]"
                  />
                )}
                <span
                  dir={rtl ? 'rtl' : 'ltr'}
                  className="max-w-full font-serif text-[24px] leading-snug text-[var(--dalet-ink)] [overflow-wrap:anywhere]"
                >
                  {token.originalWord}
                </span>
                {show.transliteration && token.transliteration && (
                  <span
                    dir="ltr"
                    className="max-w-full text-[13px] italic leading-tight text-[var(--dalet-ink-muted)] [overflow-wrap:anywhere]"
                  >
                    {token.transliteration}
                  </span>
                )}
                {show.meaning && (
                  <span
                    dir="ltr"
                    className="max-w-[9rem] text-sm font-semibold leading-tight text-[var(--dalet-linked-word)]"
                  >
                    {meaning ?? '—'}
                  </span>
                )}
                {show.morphology && (token.partOfSpeech || token.morphology) && (
                  <span
                    dir="ltr"
                    className="max-w-[9rem] text-[11px] leading-tight text-[var(--dalet-ink-subtle)]"
                  >
                    {token.partOfSpeech}
                    {token.morphology ? ` · ${token.morphology}` : ''}
                  </span>
                )}
                {show.strong && token.strongCode && (
                  <span
                    dir="ltr"
                    className="text-[11px] font-semibold leading-tight text-[var(--dalet-gold-700)]"
                  >
                    {token.strongCode}
                  </span>
                )}
              </>
            );
            const cardClass =
              'relative inline-flex min-w-[64px] flex-col items-center justify-start gap-0.5 rounded-xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-2.5 py-2 text-center shadow-[0_1px_2px_rgba(0,0,0,0.04)]';
            if (!token.strongCode) {
              return (
                <span
                  key={token.id}
                  title="Sem número Strong na base para esta palavra"
                  className={cardClass}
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
                className={`${cardClass} cursor-pointer touch-manipulation transition-colors hover:border-[var(--dalet-gold-500)] hover:bg-[var(--dalet-gold-100)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]`}
              >
                {content}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
});
