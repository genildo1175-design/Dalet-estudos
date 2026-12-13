/**
 * Faixa interlinear embaixo de cada versículo (botão do original
 * א/α, 13 dez 2026; visual ajustado no mesmo dia a partir dos prints
 * de Genildo — só arranjo, identidade do Dalet).
 *
 * Por versículo, com o original ligado:
 * - sem nome da língua ocupando a faixa: só dois botões pequenos à
 *   direita — recolher/expandir a faixa daquele versículo e o botão
 *   de ajustes (três tracinhos com pontinhos);
 * - cartões pequenos, uniformes e alinhados em grade (4 por linha
 *   no celular), um por palavra do original, na ordem original
 *   (hebraico RTL: primeiro cartão à direita): original,
 *   transliteração em itálico, significado em português em cor e
 *   pontinho dourado quando há Strong. Tocar num cartão com Strong
 *   abre a ficha; token sem Strong fica sem pontinho e sem toque,
 *   honesto. A grade é fixa: o conteúdo nunca alarga o cartão nem
 *   cria rolagem horizontal da página;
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
    <div className="mt-1.5">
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
            className={`min-h-[34px] rounded-full px-3 text-[13px] font-semibold cursor-pointer touch-manipulation transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
              show[option.key]
                ? 'border border-[var(--dalet-wine)] bg-[var(--dalet-wine)]/10 text-[var(--dalet-wine)]'
                : 'border border-[var(--dalet-border)] text-[var(--dalet-ink-muted)]'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
      <p className="mt-1.5 text-[11px] leading-snug text-[var(--dalet-ink-subtle)]">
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
  const roundButtonClass =
    'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border cursor-pointer touch-manipulation transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]';

  return (
    <div
      className="mt-1.5 w-full min-w-0"
      style={
        {
          contentVisibility: 'auto',
          containIntrinsicSize: expanded ? 'auto 132px' : 'auto 36px',
        } as CSSProperties
      }
    >
      {/* Controles discretos da faixa: sem nome da língua. */}
      <div className="flex h-8 items-center justify-end gap-1.5">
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
            size={16}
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
          <DaletIcon name="sliders" size={16} />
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
          className="mt-1.5 grid w-full min-w-0 auto-rows-fr grid-cols-4 gap-1.5 sm:grid-cols-6 lg:grid-cols-8"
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
                    className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-[var(--dalet-gold-500)]"
                  />
                )}
                <span
                  dir={rtl ? 'rtl' : 'ltr'}
                  className="w-full min-w-0 break-words font-serif text-[20px] leading-[1.15] text-[var(--dalet-ink)] [overflow-wrap:anywhere] sm:text-[22px]"
                >
                  {token.originalWord}
                </span>
                {show.transliteration && token.transliteration && (
                  <span
                    dir="ltr"
                    className="line-clamp-2 w-full min-w-0 break-words text-[11px] italic leading-[1.15] text-[var(--dalet-ink-muted)] [overflow-wrap:anywhere] sm:text-xs"
                  >
                    {token.transliteration}
                  </span>
                )}
                {show.meaning && (
                  <span
                    dir="ltr"
                    title={meaning}
                    className="line-clamp-2 w-full min-w-0 break-words text-xs font-semibold leading-[1.15] text-[var(--dalet-linked-word)] [overflow-wrap:anywhere] sm:text-[13px]"
                  >
                    {meaning ?? '—'}
                  </span>
                )}
                {show.morphology && (token.partOfSpeech || token.morphology) && (
                  <span
                    dir="ltr"
                    title={`${token.partOfSpeech ?? ''}${token.morphology ? ` · ${token.morphology}` : ''}`}
                    className="line-clamp-3 w-full min-w-0 break-words text-[10px] leading-[1.15] text-[var(--dalet-ink-subtle)] [overflow-wrap:anywhere]"
                  >
                    {token.partOfSpeech}
                    {token.morphology ? ` · ${token.morphology}` : ''}
                  </span>
                )}
                {show.strong && token.strongCode && (
                  <span
                    dir="ltr"
                    className="w-full min-w-0 break-words text-[10px] font-semibold leading-[1.15] text-[var(--dalet-gold-700)] sm:text-[11px]"
                  >
                    {token.strongCode}
                  </span>
                )}
              </>
            );
            const cardClass =
              'relative flex h-full min-h-[76px] w-full min-w-0 flex-col items-center justify-start gap-0.5 overflow-hidden rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-1.5 py-1.5 text-center shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:min-h-[84px] sm:px-2';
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
