/**
 * Menu Aa "LEITURA" do Leitor (13 dez 2026, arranjo pedido por
 * Genildo a partir de print de referência): tamanho da letra com
 * porcentagem, leitura limpa, família da letra, fundo/tema do app
 * todo, cor das palavras ligadas ao original, espaço entre linhas e
 * marcadores nos números dos versículos.
 *
 * Na web abre como cartão flutuante ancorado no cabeçalho; no celular
 * sobe de baixo para cima (folha). Este componente é só o conteúdo —
 * quem decide o invólucro é o ReaderChapterHeader. Todas as escolhas
 * ficam salvas neste aparelho (readerDisplayPrefs + tema global +
 * tamanho junto da posição de leitura).
 */
import {
  DALET_THEME_LABELS,
  DALET_THEME_ORDER,
  type DaletHomeTheme,
} from '../../services/homeTheme';
import {
  READER_FONT_FAMILIES,
  READER_LINKED_COLORS,
  readerFontFamilyStyle,
  type ReaderDisplayPrefs,
} from '../../services/readerDisplayPrefs';
import { READER_DEFAULT_FONT_SIZE_PX } from '../../services/readerPersistenceService';
import { MAX_FONT_SIZE, MIN_FONT_SIZE } from './readerShared';

export interface ReaderReadingSettingsProps {
  fontSizePx: number;
  updateFontSize: (nextSize: number) => void;
  prefs: ReaderDisplayPrefs;
  onChangePrefs: (patch: Partial<ReaderDisplayPrefs>) => void;
  homeTheme: DaletHomeTheme;
  setHomeTheme: (theme: DaletHomeTheme) => void;
  /** Modo Simples (lote 3): sem cor do original nem marcadores técnicos. */
  modoSimples?: boolean;
}

/** Amostra de fundo de cada tema (botões Claro/Linho/Escuro/Preto). */
const THEME_SWATCHES: Record<DaletHomeTheme, { bg: string; ink: string }> = {
  light: { bg: '#F5F5F0', ink: '#1C2119' },
  linen: { bg: '#FAF3E3', ink: '#5E2B6E' },
  dark: { bg: '#1D2320', ink: '#F0EDE4' },
  black: { bg: '#000000', ink: '#F5F2EA' },
};

function RowLabel({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div className="min-w-0">
      <p className="text-[15px] font-medium leading-snug text-[var(--dalet-ink)]">
        {title}
      </p>
      {description && (
        <p className="mt-0.5 text-[13px] leading-snug text-[var(--dalet-ink-muted)]">
          {description}
        </p>
      )}
    </div>
  );
}

function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="shrink-0 cursor-pointer rounded-full p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] touch-manipulation"
    >
      <span
        aria-hidden="true"
        className={`relative block h-7 w-12 rounded-full transition-colors ${
          checked
            ? 'bg-[var(--dalet-wine)]'
            : 'bg-[var(--dalet-border-strong)]'
        }`}
      >
        <span
          className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${
            checked ? 'left-[22px]' : 'left-0.5'
          }`}
        />
      </span>
    </button>
  );
}

function PillGroup<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  renderLabel,
}: {
  options: { id: T; label: string }[];
  value: T;
  onChange: (next: T) => void;
  ariaLabel: string;
  renderLabel?: (option: { id: T; label: string }) => React.ReactNode;
}) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="flex shrink-0 flex-wrap justify-end gap-1.5"
    >
      {options.map((option) => {
        const active = value === option.id;
        return (
          <button
            key={option.id}
            type="button"
            onClick={() => onChange(option.id)}
            aria-pressed={active}
            className={`min-h-[40px] rounded-full border px-3.5 text-sm transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
              active
                ? 'border-[var(--dalet-wine)] font-semibold text-[var(--dalet-wine)] ring-1 ring-[var(--dalet-wine)]'
                : 'border-[var(--dalet-border-strong)] text-[var(--dalet-ink)] hover:border-[var(--dalet-wine)]'
            }`}
          >
            {renderLabel ? renderLabel(option) : option.label}
          </button>
        );
      })}
    </div>
  );
}

export function ReaderReadingSettings({
  fontSizePx,
  updateFontSize,
  prefs,
  onChangePrefs,
  homeTheme,
  setHomeTheme,
  modoSimples = false,
}: ReaderReadingSettingsProps) {
  const percent = Math.round((fontSizePx / READER_DEFAULT_FONT_SIZE_PX) * 100);
  const isDarkTheme = homeTheme === 'dark' || homeTheme === 'black';
  const linkedColorLabel =
    READER_LINKED_COLORS.find((item) => item.id === prefs.linkedColor)
      ?.label ?? '';

  return (
    <div className="space-y-1">
      <p className="pb-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--dalet-gold-700)]">
        Leitura
      </p>

      {/* Tamanho da letra: A− porcentagem A+, padrão 18 = 100% */}
      <div className="flex items-center justify-between gap-3 py-2.5">
        <RowLabel
          title="Tamanho da letra"
          description={
            fontSizePx === READER_DEFAULT_FONT_SIZE_PX
              ? `Padrão de ${READER_DEFAULT_FONT_SIZE_PX}px`
              : `${fontSizePx}px · padrão ${READER_DEFAULT_FONT_SIZE_PX}px`
          }
        />
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => updateFontSize(fontSizePx - 1)}
            disabled={fontSizePx <= MIN_FONT_SIZE}
            aria-label="Diminuir tamanho da letra"
            title="Diminuir letra"
            className="inline-flex h-10 w-11 items-center justify-center rounded-lg border border-[var(--dalet-border-strong)] text-sm font-medium text-[var(--dalet-ink)] hover:border-[var(--dalet-wine)] disabled:opacity-40 cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
          >
            A−
          </button>
          <span
            aria-live="polite"
            className="w-12 text-center font-dalet-mono text-sm text-[var(--dalet-ink)]"
          >
            {percent}%
          </span>
          <button
            type="button"
            onClick={() => updateFontSize(fontSizePx + 1)}
            disabled={fontSizePx >= MAX_FONT_SIZE}
            aria-label="Aumentar tamanho da letra"
            title="Aumentar letra"
            className="inline-flex h-10 w-11 items-center justify-center rounded-lg border border-[var(--dalet-border-strong)] text-base font-medium text-[var(--dalet-ink)] hover:border-[var(--dalet-wine)] disabled:opacity-40 cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
          >
            A+
          </button>
        </div>
      </div>
      {fontSizePx !== READER_DEFAULT_FONT_SIZE_PX && (
        <button
          type="button"
          onClick={() => updateFontSize(READER_DEFAULT_FONT_SIZE_PX)}
          className="-mt-1 mb-1 text-[13px] font-medium text-[var(--dalet-wine)] hover:underline cursor-pointer touch-manipulation"
        >
          Voltar ao padrão (100%)
        </button>
      )}

      {/* Leitura limpa: uma cor só, toque continua abrindo a ficha */}
      <div className="flex items-center justify-between gap-3 border-t border-[var(--dalet-border)] py-3">
        <RowLabel
          title="Leitura limpa"
          description={
            modoSimples
              ? 'Texto de uma cor só. Toque numa palavra para ver o significado.'
              : 'Texto de uma cor só. As palavras continuam abrindo o estudo no original ao toque.'
          }
        />
        <Switch
          checked={prefs.cleanReading}
          onChange={(next) => onChangePrefs({ cleanReading: next })}
          label="Leitura limpa"
        />
      </div>

      {/* Família da letra do texto bíblico */}
      <div className="flex items-center justify-between gap-3 border-t border-[var(--dalet-border)] py-3">
        <RowLabel title="Letra" />
        <PillGroup
          ariaLabel="Família da letra do texto"
          options={READER_FONT_FAMILIES}
          value={prefs.fontFamily}
          onChange={(next) => onChangePrefs({ fontFamily: next })}
          renderLabel={(option) => (
            <span style={readerFontFamilyStyle(option.id)}>
              {option.label}
            </span>
          )}
        />
      </div>

      {/* Fundo/tema — vale para o app todo */}
      <div className="flex items-center justify-between gap-3 border-t border-[var(--dalet-border)] py-3">
        <RowLabel
          title="Fundo"
          description="Vale para o app todo. Linho é o pergaminho."
        />
        <div
          role="group"
          aria-label="Fundo do aplicativo"
          className="flex shrink-0 flex-wrap justify-end gap-1.5"
        >
          {DALET_THEME_ORDER.map((themeOption) => {
            const active = homeTheme === themeOption;
            const swatch = THEME_SWATCHES[themeOption];
            return (
              <button
                key={themeOption}
                type="button"
                onClick={() => setHomeTheme(themeOption)}
                aria-pressed={active}
                className={`min-h-[40px] rounded-full border px-3.5 text-sm transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                  active
                    ? 'border-[var(--dalet-wine)] font-semibold ring-1 ring-[var(--dalet-wine)]'
                    : 'border-[var(--dalet-border-strong)] hover:border-[var(--dalet-wine)]'
                }`}
                style={{ backgroundColor: swatch.bg, color: swatch.ink }}
              >
                {DALET_THEME_LABELS[themeOption]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Cor das palavras ligadas ao original — só no Estudo */}
      {!modoSimples && (
      <div className="flex items-center justify-between gap-3 border-t border-[var(--dalet-border)] py-3">
        <RowLabel
          title="Cor do original"
          description={linkedColorLabel}
        />
        <div
          role="group"
          aria-label="Cor das palavras ligadas ao original"
          className="flex shrink-0 flex-wrap justify-end gap-1.5"
        >
          {READER_LINKED_COLORS.map((color) => {
            const active = prefs.linkedColor === color.id;
            return (
              <button
                key={color.id}
                type="button"
                onClick={() => onChangePrefs({ linkedColor: color.id })}
                aria-pressed={active}
                aria-label={`Palavras no original em ${color.label.toLowerCase()}`}
                title={color.label}
                className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border text-sm font-semibold transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                  active
                    ? 'border-[var(--dalet-wine)] ring-1 ring-[var(--dalet-wine)]'
                    : 'border-[var(--dalet-border-strong)] hover:border-[var(--dalet-wine)]'
                }`}
                style={{
                  color: isDarkTheme ? color.swatchDark : color.swatch,
                  fontFamily: readerFontFamilyStyle(prefs.fontFamily)
                    .fontFamily,
                }}
              >
                Aa
              </button>
            );
          })}
        </div>
      </div>
      )}

      {/* Espaço entre linhas */}
      <div className="flex items-center justify-between gap-3 border-t border-[var(--dalet-border)] py-3">
        <RowLabel title="Espaço entre linhas" />
        <PillGroup
          ariaLabel="Espaço entre linhas"
          options={[
            { id: 'normal' as const, label: 'Normal' },
            { id: 'amplo' as const, label: 'Amplo' },
          ]}
          value={prefs.lineSpacing}
          onChange={(next) => onChangePrefs({ lineSpacing: next })}
        />
      </div>

      {/* Marcadores nos números — só no Estudo (conteúdo extra) */}
      {!modoSimples && (
      <div className="flex items-center justify-between gap-3 border-t border-[var(--dalet-border)] py-3">
        <RowLabel
          title="Marcadores nos números"
          description="Sinal nos versículos com comentário, estudo ou marcação sua."
        />
        <Switch
          checked={prefs.verseMarkers}
          onChange={(next) => onChangePrefs({ verseMarkers: next })}
          label="Marcadores nos números dos versículos"
        />
      </div>
      )}
    </div>
  );
}
