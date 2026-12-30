/**
 * Menu Aa "LEITURA" do Leitor: tamanho da letra, espaço entre
 * linhas em passos, alinhamento e espaço entre versículos, 10
 * modelos de fonte do texto e 14 do subtítulo (com manuscritas,
 * tamanho, espaço e cor próprios), cor da fonte, cor das
 * palavras ligadas ao original, fundo/tema, leitura limpa e
 * marcadores. Arranjo compacto em grade (16 dez 2026, print de
 * Genildo: o cartão antigo esticava para baixo e cortava o fim).
 *
 * Abre na casca comum dos painéis (DaletBottomSheet), como os
 * outros: janela flutuante arrastável/gaveta/tela cheia no
 * computador, folha de baixo para cima no celular, com cor de fundo
 * própria do painel. Este componente é só o conteúdo — quem monta a
 * janela é o ReaderChapterHeader. Classificação Simples × Estudo
 * (regra de Genildo, 26 dez 2026): Simples = tamanho/espaços,
 * alinhamento, texto amplo, fontes e cores do texto e do
 * subtítulo, fundo, duas colunas e leitura limpa; Estudo = cor do
 * original, marcadores nos números e número Strong acima da
 * palavra (interruptor, tamanho e cor). Controle de Estudo não
 * aparece no Simples e a preferência salva não é apagada. Todas as
 * escolhas ficam salvas
 * neste aparelho e voltam iguais ao reiniciar, só mudando quando o
 * usuário mudar (readerDisplayPrefs + tema global + tamanho junto
 * da posição de leitura).
 *
 * A grade responde à largura do PAINEL (consulta de contêiner), não
 * da tela: em gaveta estreita à direita ou folha do celular são 3
 * colunas de fonte e controles empilhados, com nome inteiro; em
 * janela larga/tela cheia, 5 colunas e controles lado a lado
 * (correção do print de 17 dez 2026, gaveta desalinhada).
 */
import {
  DALET_THEME_LABELS,
  DALET_THEME_ORDER,
  type DaletHomeTheme,
} from '../../services/homeTheme';
import {
  READER_ALIGNMENT_OPTIONS,
  READER_FONT_FAMILIES,
  READER_HEADING_COLORS,
  READER_HEADING_FONT_FAMILIES,
  READER_HEADING_FONT_SIZE_MAX,
  READER_HEADING_FONT_SIZE_MIN,
  READER_LINE_SPACING_MAX,
  READER_LINE_SPACING_MIN,
  READER_LINKED_COLORS,
  READER_ORIGINAL_LINE_SIZE_MAX,
  READER_ORIGINAL_LINE_SIZE_MIN,
  READER_ORIGINAL_TRANSLATION_OPTIONS,
  READER_SPACING_PERCENT_MAX,
  READER_SPACING_PERCENT_MIN,
  READER_STRONG_ABOVE_COLORS,
  READER_STRONG_ABOVE_SIZE_MAX,
  READER_STRONG_ABOVE_SIZE_MIN,
  READER_TEXT_COLORS,
  readerFontFamilyStyle,
  stepReaderHeadingFontSize,
  stepReaderLineSpacing,
  stepReaderOriginalLineSize,
  stepReaderSpacingPercent,
  stepReaderStrongAboveSize,
  type ReaderDisplayPrefs,
  type ReaderHeadingFontFamily,
  type ReaderLinkedColorId,
  type ReaderStrongAboveColorId,
  type ReaderTextColorId,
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
  /** Modo Simples: só leitura e aparência — sem cor do original, marcadores nem número Strong (Estudo). */
  modoSimples?: boolean;
}

/** Amostra de fundo de cada tema (botões Claro/Linho/Escuro/Preto). */
const THEME_SWATCHES: Record<DaletHomeTheme, { bg: string; ink: string }> = {
  light: { bg: '#F5F5F0', ink: '#1C2119' },
  linen: { bg: '#FAF3E3', ink: '#5E2B6E' },
  dark: { bg: '#1D2320', ink: '#F0EDE4' },
  black: { bg: '#000000', ink: '#F5F2EA' },
};

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-sm font-medium leading-snug text-[var(--dalet-ink)]">
      {children}
    </p>
  );
}

function SwitchRow({
  title,
  description,
  checked,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <div className="flex min-h-11 items-center justify-between gap-3">
      <div className="min-w-0">
        <SectionLabel>{title}</SectionLabel>
        <p className="text-xs leading-snug text-[var(--dalet-ink-muted)]">
          {description}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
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
    </div>
  );
}

function Stepper({
  label,
  value,
  onMinus,
  onPlus,
  minusDisabled,
  plusDisabled,
  minusLabel,
  plusLabel,
}: {
  label: string;
  value: string;
  onMinus: () => void;
  onPlus: () => void;
  minusDisabled: boolean;
  plusDisabled: boolean;
  minusLabel: string;
  plusLabel: string;
}) {
  const buttonClass =
    'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[var(--dalet-border-strong)] text-base font-medium text-[var(--dalet-ink)] hover:border-[var(--dalet-wine)] disabled:opacity-40 cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]';
  return (
    <div className="flex min-h-11 items-center justify-between gap-2">
      <SectionLabel>{label}</SectionLabel>
      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={onMinus}
          disabled={minusDisabled}
          aria-label={minusLabel}
          title={minusLabel}
          className={buttonClass}
        >
          −
        </button>
        <span
          aria-live="polite"
          className="w-12 text-center font-dalet-mono text-sm text-[var(--dalet-ink)]"
        >
          {value}
        </span>
        <button
          type="button"
          onClick={onPlus}
          disabled={plusDisabled}
          aria-label={plusLabel}
          title={plusLabel}
          className={buttonClass}
        >
          +
        </button>
      </div>
    </div>
  );
}

function ColorSwatches<T extends string>({
  label,
  selectedLabel,
  options,
  value,
  onChange,
  isDarkTheme,
  fontFamily,
  previewText = 'Aa',
}: {
  label: string;
  selectedLabel: string;
  options: { id: T; label: string; swatch: string; swatchDark: string }[];
  value: T;
  onChange: (next: T) => void;
  isDarkTheme: boolean;
  fontFamily: string;
  /** Prévia dentro da amostra; padrão "Aa", Strong usa "H430". */
  previewText?: string;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <SectionLabel>{label}</SectionLabel>
        <span className="min-w-0 break-words text-right text-xs text-[var(--dalet-ink-muted)]">
          {selectedLabel}
        </span>
      </div>
      <div
        role="group"
        aria-label={label}
        className="mt-1.5 flex flex-wrap gap-1.5"
      >
        {options.map((color) => {
          const active = value === color.id;
          return (
            <button
              key={color.id}
              type="button"
              onClick={() => onChange(color.id)}
              aria-pressed={active}
              aria-label={`${label}: ${color.label}`}
              title={color.label}
              className={`inline-flex h-11 w-11 items-center justify-center rounded-lg border text-sm font-semibold transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                active
                  ? 'border-[var(--dalet-wine)] ring-1 ring-[var(--dalet-wine)]'
                  : 'border-[var(--dalet-border-strong)] hover:border-[var(--dalet-wine)]'
              }`}
              style={{
                color: isDarkTheme ? color.swatchDark : color.swatch,
                fontFamily,
              }}
            >
              {previewText}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Grade de 10 modelos de fonte, prévia "Aa" + nome na própria fonte. */
function FontGrid<T extends ReaderHeadingFontFamily>({
  label,
  ariaLabel,
  options,
  value,
  onChange,
}: {
  label: string;
  ariaLabel: string;
  options: { id: T; label: string; fontFamily: string }[];
  value: T;
  onChange: (next: T) => void;
}) {
  return (
    <div>
      <SectionLabel>{label}</SectionLabel>
      <div
        role="group"
        aria-label={ariaLabel}
        className="mt-1.5 grid grid-cols-3 gap-1.5 @min-[460px]:grid-cols-5"
      >
        {options.map((option) => {
          const active = value === option.id;
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onChange(option.id)}
              aria-pressed={active}
              aria-label={`${label}: ${option.label}`}
              className={`flex min-h-11 min-w-0 flex-col items-start gap-0.5 rounded-lg border px-2.5 py-1.5 text-left transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                active
                  ? 'border-[var(--dalet-wine)] ring-1 ring-[var(--dalet-wine)]'
                  : 'border-[var(--dalet-border-strong)] hover:border-[var(--dalet-wine)]'
              }`}
            >
              <span
                aria-hidden="true"
                className="shrink-0 text-[17px] leading-none text-[var(--dalet-ink)]"
                style={readerFontFamilyStyle(option.id)}
              >
                Aa
              </span>
              <span
                className={`w-full break-words text-xs leading-tight ${
                  active
                    ? 'font-semibold text-[var(--dalet-wine)]'
                    : 'text-[var(--dalet-ink)]'
                }`}
                style={readerFontFamilyStyle(option.id)}
              >
                {option.label}
              </span>
            </button>
          );
        })}
      </div>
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
  const textColorLabel =
    READER_TEXT_COLORS.find((item) => item.id === prefs.textColor)?.label ??
    '';
  const linkedColorLabel =
    READER_LINKED_COLORS.find((item) => item.id === prefs.linkedColor)
      ?.label ?? '';
  const jesusWordsColorLabel =
    READER_STRONG_ABOVE_COLORS.find(
      (item) => item.id === prefs.jesusWordsColor,
    )?.label ?? 'Vermelho vivo';
  const strongAboveColorLabel =
    READER_STRONG_ABOVE_COLORS.find(
      (item) => item.id === prefs.strongAboveWordColor,
    )?.label ?? '';
  const headingColorLabel =
    READER_HEADING_COLORS.find((item) => item.id === prefs.headingColor)
      ?.label ?? '';
  const transliterationColorLabel =
    READER_TEXT_COLORS.find((item) => item.id === prefs.originalTransliterationColor)?.label ?? '';
  const pronunciationColorLabel =
    READER_TEXT_COLORS.find((item) => item.id === prefs.originalPronunciationColor)?.label ?? '';
  const headingPreviewFontFamily = readerFontFamilyStyle(
    prefs.headingFontFamily,
  ).fontFamily;
  const previewFontFamily =
    readerFontFamilyStyle(prefs.fontFamily).fontFamily;

  return (
    <div className="@container min-w-0">
      {/* Tamanho e espaçamento lado a lado onde couber. */}
      <div className="grid grid-cols-1 gap-x-5 @min-[560px]:grid-cols-2">
        <Stepper
          label="Tamanho da letra"
          value={`${percent}%`}
          onMinus={() => updateFontSize(fontSizePx - 1)}
          onPlus={() => updateFontSize(fontSizePx + 1)}
          minusDisabled={fontSizePx <= MIN_FONT_SIZE}
          plusDisabled={fontSizePx >= MAX_FONT_SIZE}
          minusLabel="Diminuir tamanho da letra"
          plusLabel="Aumentar tamanho da letra"
        />
        <Stepper
          label="Espaço entre linhas"
          value={prefs.lineSpacingValue.toFixed(1).replace('.', ',')}
          onMinus={() =>
            onChangePrefs({
              lineSpacingValue: stepReaderLineSpacing(
                prefs.lineSpacingValue,
                -1,
              ),
            })
          }
          onPlus={() =>
            onChangePrefs({
              lineSpacingValue: stepReaderLineSpacing(
                prefs.lineSpacingValue,
                1,
              ),
            })
          }
          minusDisabled={prefs.lineSpacingValue <= READER_LINE_SPACING_MIN}
          plusDisabled={prefs.lineSpacingValue >= READER_LINE_SPACING_MAX}
          minusLabel="Diminuir espaço entre linhas"
          plusLabel="Aumentar espaço entre linhas"
        />
      </div>
      {/* Alinhamento do texto, texto amplo e espaço entre
          versículos. O amplo é interruptor próprio: margem bem
          pequena e número perto do texto, com qualquer alinhamento. */}
      <div className="mt-2.5 grid grid-cols-1 gap-x-5 gap-y-2.5 border-t border-[var(--dalet-border)] pt-2.5 @min-[560px]:grid-cols-2">
        <div>
          <SectionLabel>Alinhamento do texto</SectionLabel>
          <div
            role="group"
            aria-label="Alinhamento do texto bíblico"
            className="mt-1.5 grid grid-cols-4 gap-1"
          >
            {READER_ALIGNMENT_OPTIONS.map((option) => {
              const active = prefs.textAlignment === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() =>
                    onChangePrefs({ textAlignment: option.id })
                  }
                  aria-pressed={active}
                  className={`min-h-11 min-w-0 whitespace-nowrap rounded-lg border px-0.5 text-[11px] tracking-tight leading-tight transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                    active
                      ? 'border-[var(--dalet-wine)] font-semibold text-[var(--dalet-wine)] ring-1 ring-[var(--dalet-wine)]'
                      : 'border-[var(--dalet-border-strong)] text-[var(--dalet-ink)] hover:border-[var(--dalet-wine)]'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
          <SwitchRow
            title="Texto amplo"
            description="Margem bem pequena: o texto ocupa quase toda a tela e o número fica perto do versículo."
            checked={prefs.textWide}
            onChange={(next) => onChangePrefs({ textWide: next })}
          />
        </div>
        <Stepper
          label="Espaço entre versículos"
          value={`${prefs.verseSpacingPercent}%`}
          onMinus={() =>
            onChangePrefs({
              verseSpacingPercent: stepReaderSpacingPercent(
                prefs.verseSpacingPercent,
                -1,
              ),
            })
          }
          onPlus={() =>
            onChangePrefs({
              verseSpacingPercent: stepReaderSpacingPercent(
                prefs.verseSpacingPercent,
                1,
              ),
            })
          }
          minusDisabled={
            prefs.verseSpacingPercent <= READER_SPACING_PERCENT_MIN
          }
          plusDisabled={
            prefs.verseSpacingPercent >= READER_SPACING_PERCENT_MAX
          }
          minusLabel="Diminuir espaço entre versículos"
          plusLabel="Aumentar espaço entre versículos"
        />
      </div>
      {fontSizePx !== READER_DEFAULT_FONT_SIZE_PX && (
        <button
          type="button"
          onClick={() => updateFontSize(READER_DEFAULT_FONT_SIZE_PX)}
          className="min-h-11 text-[13px] font-medium text-[var(--dalet-wine)] hover:underline cursor-pointer touch-manipulation"
        >
          Voltar a letra ao padrão (100%)
        </button>
      )}

      {/* Dez modelos de fonte do texto e dez do subtítulo de seção,
          escolhas separadas, prévia na própria fonte. */}
      <div className="mt-2.5 grid grid-cols-1 gap-x-5 gap-y-2.5 border-t border-[var(--dalet-border)] pt-2.5">
        <FontGrid
          label="Modelo de fonte"
          ariaLabel="Modelo de fonte do texto bíblico"
          options={READER_FONT_FAMILIES}
          value={prefs.fontFamily}
          onChange={(next) => onChangePrefs({ fontFamily: next })}
        />
        <FontGrid
          label="Fonte do subtítulo"
          ariaLabel="Modelo de fonte dos subtítulos de seção"
          options={READER_HEADING_FONT_FAMILIES}
          value={prefs.headingFontFamily}
          onChange={(next) => onChangePrefs({ headingFontFamily: next })}
        />
        <Stepper
          label="Tamanho do subtítulo"
          value={`${prefs.headingFontSizePercent}%`}
          onMinus={() =>
            onChangePrefs({
              headingFontSizePercent: stepReaderHeadingFontSize(
                prefs.headingFontSizePercent,
                -1,
              ),
            })
          }
          onPlus={() =>
            onChangePrefs({
              headingFontSizePercent: stepReaderHeadingFontSize(
                prefs.headingFontSizePercent,
                1,
              ),
            })
          }
          minusDisabled={
            prefs.headingFontSizePercent <= READER_HEADING_FONT_SIZE_MIN
          }
          plusDisabled={
            prefs.headingFontSizePercent >= READER_HEADING_FONT_SIZE_MAX
          }
          minusLabel="Diminuir tamanho do subtítulo"
          plusLabel="Aumentar tamanho do subtítulo"
        />
        <Stepper
          label="Espaço do subtítulo"
          value={`${prefs.headingSpacingPercent}%`}
          onMinus={() =>
            onChangePrefs({
              headingSpacingPercent: stepReaderSpacingPercent(
                prefs.headingSpacingPercent,
                -1,
              ),
            })
          }
          onPlus={() =>
            onChangePrefs({
              headingSpacingPercent: stepReaderSpacingPercent(
                prefs.headingSpacingPercent,
                1,
              ),
            })
          }
          minusDisabled={
            prefs.headingSpacingPercent <= READER_SPACING_PERCENT_MIN
          }
          plusDisabled={
            prefs.headingSpacingPercent >= READER_SPACING_PERCENT_MAX
          }
          minusLabel="Diminuir espaço do subtítulo"
          plusLabel="Aumentar espaço do subtítulo"
        />
      </div>

      {/* Cor da fonte para todo o texto; cor do original só pinta as
          palavras ligadas quando a leitura limpa está desligada. */}
      <div className="mt-2.5 grid grid-cols-1 gap-x-5 gap-y-2.5 border-t border-[var(--dalet-border)] pt-2.5 @min-[560px]:grid-cols-2">
        <ColorSwatches<ReaderTextColorId>
          label="Cor da fonte"
          selectedLabel={textColorLabel}
          options={READER_TEXT_COLORS}
          value={prefs.textColor}
          onChange={(next) => onChangePrefs({ textColor: next })}
          isDarkTheme={isDarkTheme}
          fontFamily={previewFontFamily}
        />
        <div>
          <ColorSwatches<ReaderTextColorId>
            label="Cor do subtítulo"
            selectedLabel={headingColorLabel}
            options={READER_HEADING_COLORS}
            value={prefs.headingColor}
            onChange={(next) => onChangePrefs({ headingColor: next })}
            isDarkTheme={isDarkTheme}
            fontFamily={headingPreviewFontFamily}
          />
          <p className="mt-1 text-xs leading-snug text-[var(--dalet-ink-muted)]">
            Na leitura limpa, o subtítulo segue a cor da fonte.
          </p>
        </div>
        {!modoSimples && (
          <ColorSwatches<ReaderLinkedColorId>
            label="Cor do original"
            selectedLabel={linkedColorLabel}
            options={READER_LINKED_COLORS}
            value={prefs.linkedColor}
            onChange={(next) => onChangePrefs({ linkedColor: next })}
            isDarkTheme={isDarkTheme}
            fontFamily={previewFontFamily}
          />
        )}
      </div>

      {/* Fundo do app e interruptores. */}
      <div className="mt-2.5 grid grid-cols-1 gap-x-5 border-t border-[var(--dalet-border)] pt-2.5 @min-[560px]:grid-cols-2">
        <div>
          <div className="flex items-baseline justify-between gap-2">
            <SectionLabel>Fundo</SectionLabel>
            <span className="text-xs text-[var(--dalet-ink-muted)]">
              Vale para o app todo
            </span>
          </div>
          <div
            role="group"
            aria-label="Fundo do aplicativo"
            className="mt-1.5 grid grid-cols-4 gap-1.5"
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
                  className={`min-h-11 rounded-full border px-1 text-[13px] transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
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
        <div>
          <SwitchRow
            title="Texto em duas colunas"
            description="Como livro digital; em tela estreita fica uma coluna para não apertar."
            checked={prefs.twoColumns}
            onChange={(next) => onChangePrefs({ twoColumns: next })}
          />
          <SwitchRow
            title="Leitura limpa"
            description={
              modoSimples
                ? 'Uma cor só; toque vê o significado.'
                : 'Uma cor só; toque continua estudando a palavra.'
            }
            checked={prefs.cleanReading}
            onChange={(next) => onChangePrefs({ cleanReading: next })}
          />
          {!modoSimples && (
            <SwitchRow
              title="Marcadores nos números"
              description="Sinal onde há comentário, estudo ou marcação."
              checked={prefs.verseMarkers}
              onChange={(next) => onChangePrefs({ verseMarkers: next })}
            />
          )}
        </div>
      </div>

      {/* Palavras de Jesus em cor: nos dois modos (30 dez 2026).
          Trechos da Bíblia Portuguesa Mundial (domínio público),
          Novo Testamento inteiro. */}
      <div className="mt-2.5 grid grid-cols-1 gap-x-5 gap-y-2.5 border-t border-[var(--dalet-border)] pt-2.5 @min-[560px]:grid-cols-2">
        <SwitchRow
          title="Palavras de Jesus em cor"
          description="No Novo Testamento inteiro, inclusive Atos, citações nas cartas e Apocalipse. Trechos marcados na Bíblia Portuguesa Mundial, de domínio público."
          checked={prefs.jesusWords}
          onChange={(next) => onChangePrefs({ jesusWords: next })}
        />
        <ColorSwatches<ReaderStrongAboveColorId>
          label="Cor das palavras de Jesus"
          selectedLabel={jesusWordsColorLabel}
          options={READER_STRONG_ABOVE_COLORS}
          value={prefs.jesusWordsColor}
          onChange={(next) => onChangePrefs({ jesusWordsColor: next })}
          isDarkTheme={isDarkTheme}
          fontFamily={previewFontFamily}
          previewText="Eu sou"
        />
      </div>

      {/* Tradução embaixo do original na tela inteira: escolha no
          Aa (30 dez 2026). Só Modo Estudo, onde vivem os originais. */}
      {!modoSimples && (
      <div className="mt-2.5 border-t border-[var(--dalet-border)] pt-2.5">
        <SectionLabel>Tradução embaixo do original</SectionLabel>
        <p className="mt-0.5 text-xs leading-snug text-[var(--dalet-ink-muted)]">
          Na tela inteira do hebraico/grego, qual tradução aparece
          embaixo de cada linha. A escolha fica salva.
        </p>
        <div role="group" aria-label="Tradução embaixo do original"
          className="mt-1.5 grid grid-cols-2 gap-1.5 @min-[460px]:grid-cols-4">
          {READER_ORIGINAL_TRANSLATION_OPTIONS.map((option) => {
            const active = prefs.originalTranslation === option.id;
            return (
              <button key={option.id} type="button" aria-pressed={active}
                onClick={() => onChangePrefs({ originalTranslation: option.id })}
                className={`min-h-11 rounded-lg border px-2 text-[13px] leading-tight transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${active ? 'border-[var(--dalet-wine)] font-semibold text-[var(--dalet-wine)] ring-1 ring-[var(--dalet-wine)]' : 'border-[var(--dalet-border-strong)] text-[var(--dalet-ink)] hover:border-[var(--dalet-wine)]'}`}>
                {option.label}
              </button>
            );
          })}
        </div>
      </div>
      )}

      {/* Número Strong acima da palavra, tamanho e cor: só no Modo
          Estudo (regra de Genildo, 26 dez 2026) — no Simples a seção
          inteira sai da tela e a preferência salva fica guardada,
          voltando igual ao Estudo. Nasce desligado. Só palavra com
          correspondência confirmada com o original (hebraico e
          grego) ganha número. */}
      {!modoSimples && (
      <div className="mt-2.5 grid grid-cols-1 gap-x-5 gap-y-2.5 border-t border-[var(--dalet-border)] pt-2.5 @min-[560px]:grid-cols-2">
        <div>
          <SwitchRow
            title="Número Strong acima da palavra"
            description="Pequeno, sobre a palavra, onde há correspondência confirmada com o original (hebraico e grego). Sem correspondência, fica sem número."
            checked={prefs.strongAboveWord}
            onChange={(next) => onChangePrefs({ strongAboveWord: next })}
          />
          <SwitchRow
            title="Número Strong também nos originais"
            description="Na tela dividida, sobre a palavra em hebraico e grego onde a correspondência é confirmada. O aramaico ainda não tem essa base e fica sem número."
            checked={prefs.strongAboveOriginal}
            onChange={(next) => onChangePrefs({ strongAboveOriginal: next })}
          />
          <SwitchRow
            title="Transliteração embaixo do original"
            description="Ligada, aparece embaixo de cada linha do hebraico/grego (divisão e tela inteira), antes da tradução em português, sem o nome antes da linha."
            checked={prefs.previewTransliteration}
            onChange={(next) => onChangePrefs({ previewTransliteration: next })}
          />
          <SwitchRow
            title="Pronúncia embaixo do original"
            description="Ligada, aparece embaixo de cada linha do hebraico/grego (divisão e tela inteira), antes da tradução em português, sem o nome antes da linha."
            checked={prefs.previewPronunciation}
            onChange={(next) => onChangePrefs({ previewPronunciation: next })}
          />
          <Stepper
            label="Tamanho do número Strong"
            value={`${prefs.strongAboveWordSizePercent}%`}
            onMinus={() =>
              onChangePrefs({
                strongAboveWordSizePercent: stepReaderStrongAboveSize(
                  prefs.strongAboveWordSizePercent,
                  -1,
                ),
              })
            }
            onPlus={() =>
              onChangePrefs({
                strongAboveWordSizePercent: stepReaderStrongAboveSize(
                  prefs.strongAboveWordSizePercent,
                  1,
                ),
              })
            }
            minusDisabled={
              prefs.strongAboveWordSizePercent <=
              READER_STRONG_ABOVE_SIZE_MIN
            }
            plusDisabled={
              prefs.strongAboveWordSizePercent >=
              READER_STRONG_ABOVE_SIZE_MAX
            }
            minusLabel="Diminuir o tamanho do número Strong"
            plusLabel="Aumentar o tamanho do número Strong"
          />
          <p className="text-xs leading-snug text-[var(--dalet-ink-muted)]">
            100% é o tamanho de sempre. A escolha fica salva e volta
            igual ao fechar e reabrir.{' '}
            <span
              aria-hidden="true"
              className="font-bold text-[var(--dalet-strong-above)]"
              style={{
                fontSize: `${Math.max(9, (18 * 0.52 * prefs.strongAboveWordSizePercent) / 100)}px`,
              }}
            >
              H430
            </span>
          </p>
        </div>
        <ColorSwatches<ReaderStrongAboveColorId>
          label="Cor do número Strong"
          selectedLabel={strongAboveColorLabel}
          options={READER_STRONG_ABOVE_COLORS}
          value={prefs.strongAboveWordColor}
          onChange={(next) =>
            onChangePrefs({ strongAboveWordColor: next })
          }
          isDarkTheme={isDarkTheme}
          fontFamily={previewFontFamily}
          previewText="H430"
        />
      </div>
      )}

      {/* Fonte, cor e tamanho próprios das linhas embaixo do
          original (pedido de Genildo, 30 dez 2026): transliteração
          e pronúncia separadas, escolhas salvas. Só Modo Estudo. */}
      {!modoSimples && (
      <div className="mt-2.5 grid grid-cols-1 gap-x-5 gap-y-4 border-t border-[var(--dalet-border)] pt-2.5 @min-[560px]:grid-cols-2">
        <div className="min-w-0">
          <FontGrid
            label="Fonte da transliteração"
            ariaLabel="Fonte da transliteração embaixo do original"
            options={READER_FONT_FAMILIES}
            value={prefs.originalTransliterationFontFamily}
            onChange={(next) => onChangePrefs({ originalTransliterationFontFamily: next })}
          />
          <div className="mt-2.5">
            <ColorSwatches<ReaderTextColorId>
              label="Cor da transliteração"
              selectedLabel={transliterationColorLabel}
              options={READER_TEXT_COLORS}
              value={prefs.originalTransliterationColor}
              onChange={(next) => onChangePrefs({ originalTransliterationColor: next })}
              isDarkTheme={isDarkTheme}
              fontFamily={readerFontFamilyStyle(prefs.originalTransliterationFontFamily).fontFamily}
            />
          </div>
          <Stepper
            label="Tamanho da transliteração"
            value={`${prefs.originalTransliterationSizePercent}%`}
            onMinus={() => onChangePrefs({ originalTransliterationSizePercent: stepReaderOriginalLineSize(prefs.originalTransliterationSizePercent, -1) })}
            onPlus={() => onChangePrefs({ originalTransliterationSizePercent: stepReaderOriginalLineSize(prefs.originalTransliterationSizePercent, 1) })}
            minusDisabled={prefs.originalTransliterationSizePercent <= READER_ORIGINAL_LINE_SIZE_MIN}
            plusDisabled={prefs.originalTransliterationSizePercent >= READER_ORIGINAL_LINE_SIZE_MAX}
            minusLabel="Diminuir o tamanho da transliteração"
            plusLabel="Aumentar o tamanho da transliteração"
          />
        </div>
        <div className="min-w-0">
          <FontGrid
            label="Fonte da pronúncia do original"
            ariaLabel="Fonte da pronúncia embaixo do original"
            options={READER_FONT_FAMILIES}
            value={prefs.originalPronunciationFontFamily}
            onChange={(next) => onChangePrefs({ originalPronunciationFontFamily: next })}
          />
          <div className="mt-2.5">
            <ColorSwatches<ReaderTextColorId>
              label="Cor da pronúncia do original"
              selectedLabel={pronunciationColorLabel}
              options={READER_TEXT_COLORS}
              value={prefs.originalPronunciationColor}
              onChange={(next) => onChangePrefs({ originalPronunciationColor: next })}
              isDarkTheme={isDarkTheme}
              fontFamily={readerFontFamilyStyle(prefs.originalPronunciationFontFamily).fontFamily}
            />
          </div>
          <Stepper
            label="Tamanho da pronúncia do original"
            value={`${prefs.originalPronunciationSizePercent}%`}
            onMinus={() => onChangePrefs({ originalPronunciationSizePercent: stepReaderOriginalLineSize(prefs.originalPronunciationSizePercent, -1) })}
            onPlus={() => onChangePrefs({ originalPronunciationSizePercent: stepReaderOriginalLineSize(prefs.originalPronunciationSizePercent, 1) })}
            minusDisabled={prefs.originalPronunciationSizePercent <= READER_ORIGINAL_LINE_SIZE_MIN}
            plusDisabled={prefs.originalPronunciationSizePercent >= READER_ORIGINAL_LINE_SIZE_MAX}
            minusLabel="Diminuir o tamanho da pronúncia do original"
            plusLabel="Aumentar o tamanho da pronúncia do original"
          />
        </div>
      </div>
      )}
    </div>
  );
}
