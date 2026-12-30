/**
 * Preferências de exibição do Leitor (menu Aa "LEITURA", 13 dez 2026,
 * arranjo pedido por Genildo a partir de print de referência):
 * leitura limpa, família da letra, cor das palavras ligadas ao
 * original, espaço entre linhas, marcadores nos números e o bloco
 * superior fixo recolhido ou expandido.
 *
 * Tudo fica salvo neste aparelho (localStorage), sem sincronização —
 * o app ainda não tem login. O tamanho da letra continua salvo junto
 * da posição de leitura (readerPersistenceService) e o fundo/tema é o
 * tema global do app (homeTheme).
 */
import { garantirFonteLora, garantirFonteMono } from '../core/fontesSobDemanda';

export type ReaderFontFamily =
  | 'classica'
  | 'moderna'
  | 'confortavel'
  | 'elegante'
  | 'livro'
  | 'jornal'
  | 'humanista'
  | 'redonda'
  | 'sistema'
  | 'monoespacada';
/** Formato antigo salvo no aparelho; migrado para lineSpacingValue. */
export type ReaderLineSpacing = 'normal' | 'amplo';
export type ReaderLinkedColorId =
  | 'petroleo'
  | 'azul'
  | 'roxo'
  | 'verde'
  | 'vinho'
  | 'marrom';

export type ReaderTextColorId = 'padrao' | ReaderLinkedColorId;
/** Cor viva do número Strong acima da palavra (menu Aa). */
export type ReaderStrongAboveColorId =
  | 'vermelho'
  | 'laranja'
  | 'ambar'
  | 'verde'
  | 'turquesa'
  | 'azul'
  | 'roxo'
  | 'rosa';
/** Fontes manuscritas só para o subtítulo (pilhas do aparelho). */
export type ReaderHandwritingFontFamily =
  | 'manuscrita'
  | 'caligrafia'
  | 'caderno'
  | 'bilhete';
export type ReaderHeadingFontFamily =
  | ReaderFontFamily
  | ReaderHandwritingFontFamily;
/** Alinhamento do texto bíblico (menu Aa). */
export type ReaderTextAlignment =
  | 'esquerda'
  | 'centralizado'
  | 'justificado'
  | 'direita';

export interface ReaderDisplayPrefs {
  /** Texto de uma cor só: desliga a pintura das palavras ligadas. */
  cleanReading: boolean;
  fontFamily: ReaderFontFamily;
  /**
   * Fonte dos subtítulos de seção (títulos entre versículos),
   * escolha separada da fonte do texto. Sem escolha salva, nasce
   * igual à fonte do texto — o visual de sempre, sem salto.
   */
  headingFontFamily: ReaderHeadingFontFamily;
  /**
   * Tamanho do subtítulo de seção, em porcentagem do tamanho da
   * letra do texto (70% a 150%, passo 5). Padrão 95%: com a letra
   * padrão de 18px dá 17px, o tamanho de sempre, sem salto. Como é
   * porcentagem, acompanha o tamanho da letra quando ele muda.
   */
  headingFontSizePercent: number;
  /** Cor do subtítulo de seção; 'padrao' é o vinho de cada tema. */
  headingColor: ReaderTextColorId;
  /**
   * Alinhamento do texto bíblico. 'esquerda' e 'centralizado'
   * usam coluna centrada com margens iguais dos dois lados
   * (26 dez 2026, a pedido de Genildo): na esquerda as linhas
   * encostam à esquerda dentro da coluna; no centralizado, cada
   * linha fica no centro. O 'justificado' alarga a coluna para
   * quase toda a largura.
   */
  textAlignment: ReaderTextAlignment;
  /**
   * Texto amplo (26 dez 2026): margem bem pequena, texto ocupando
   * quase toda a tela e número do versículo perto do texto.
   * Interruptor próprio, separado do alinhamento, para valer com
   * qualquer alinhamento sem duplicar opção.
   * Desligado por padrão; a escolha fica salva neste aparelho.
   */
  textWide: boolean;
  /**
   * Espaço entre versículos, em porcentagem do respiro de hoje
   * (0% a 300%, passo 25). Padrão 100%: igual ao de sempre.
   */
  verseSpacingPercent: number;
  /**
   * Espaço antes/depois do subtítulo de seção, em porcentagem do
   * de hoje (0% a 300%, passo 25). Padrão 100%: sem salto.
   */
  headingSpacingPercent: number;
  /** Altura da linha do texto bíblico (1,4 a 2,2, passo 0,1). */
  lineSpacingValue: number;
  /** Cor escolhida para a fonte do texto bíblico. */
  textColor: ReaderTextColorId;
  linkedColor: ReaderLinkedColorId;
  /** Pontinho nos números dos versículos com conteúdo extra real. */
  verseMarkers: boolean;
  /** Cabeçalho + cartões recolhidos: faixa fina com livro/capítulo e a seta. */
  headerCollapsed: boolean;
  /** Menu lateral web recolhido: faixa estreita só com símbolo e ícones. */
  webSidebarCollapsed: boolean;
  /**
   * Botão do original (א/α): ligado, cada versículo ganha embaixo a
   * faixa interlinear (original na ordem original, transliteração e
   * significado em português). Desligado por padrão — o Leitor abre
   * limpo; a escolha fica lembrada neste aparelho.
   */
  interlinear: boolean;
  /** "Escolher o que aparece" na faixa interlinear. */
  interlinearTransliteration: boolean;
  interlinearMeaning: boolean;
  interlinearMorphology: boolean;
  interlinearStrong: boolean;
  /**
   * "Sempre aberto": ligado, ao acionar o botão do original a faixa
   * abre em todos os versículos; desligado, cada versículo abre pela
   * setinha do cabeçalho da faixa. Recolher/expandir um versículo
   * continua possível nos dois modos.
   */
  interlinearAlwaysOpen: boolean;
  /**
   * Texto bíblico em duas colunas, como livro digital (20 dez
   * 2026). Desligado por padrão; a escolha fica salva neste
   * aparelho. Em área estreita a tela mantém uma coluna para não
   * apertar o texto, sem apagar a escolha.
   */
  twoColumns: boolean;
  /**
   * Número Strong pequeno acima de cada palavra do texto bíblico
   * (20 dez 2026). Desligado por padrão; ligado, só palavra com
   * correspondência confirmada com o original (hebraico no AT,
   * grego no NT, mesmo mapeamento honesto do toque/pintura) ganha
   * número — palavra sem correspondência fica sem, nunca inventado.
   */
  strongAboveWord: boolean;
  /** Cor do número Strong acima da palavra; persiste com o interruptor. */
  strongAboveWordColor: ReaderStrongAboveColorId;
  /**
   * Tamanho do número Strong acima da palavra, em porcentagem do
   * tamanho de sempre (70% a 160%, passo 10; 100% = 0,52em da
   * letra, piso de 9px). Escolha salva neste aparelho e volta
   * igual ao fechar e reabrir (20 dez 2026).
   */
  strongAboveWordSizePercent: number;
  /**
   * Número Strong acima da palavra também nos originais da tela
   * dividida (30 dez 2026, pedido de Genildo): hebraico e grego,
   * só onde o interlinear confirma a correspondência palavra a
   * palavra. Aramaico (Peshitta) não tem essa base: fica sem
   * número, nunca inventado. Desligado por padrão; cor e tamanho
   * são os mesmos do número no português.
   */
  strongAboveOriginal: boolean;
  /**
   * Palavras de Jesus em cor (30 dez 2026, pedido de Genildo):
   * Novo Testamento inteiro, trechos da Bíblia Portuguesa
   * Mundial (domínio público). Nasce ligado em vermelho;
   * desligar ou trocar a cor fica salvo neste aparelho.
   * Vale nos dois modos; leitura limpa continua uma cor só.
   */
  jesusWords: boolean;
  jesusWordsColor: ReaderStrongAboveColorId;
  /**
   * Tradução mostrada embaixo de cada linha na tela inteira do
   * original (30 dez 2026, pedido de Genildo: escolher no Aa).
   * 'atual' acompanha a tradução da leitura; ARC/CVC fixa uma;
   * 'nenhuma' mostra só o original. Escolha salva neste aparelho.
   */
  originalTranslation: ReaderOriginalTranslation;
  /** Prévia da ficha ao passar o mouse (30 dez 2026): transliteração e pronúncia só entram no balão se o usuário ligar no Aa. Nascem desligadas. */
  previewTransliteration: boolean;
  previewPronunciation: boolean;
  /** Fonte, cor e tamanho próprios das linhas embaixo do original. */
  originalTransliterationFontFamily: ReaderFontFamily;
  originalTransliterationColor: ReaderTextColorId;
  originalTransliterationSizePercent: number;
  originalPronunciationFontFamily: ReaderFontFamily;
  originalPronunciationColor: ReaderTextColorId;
  originalPronunciationSizePercent: number;
}

/** Tradução embaixo do original na tela inteira (menu Aa). */
export type ReaderOriginalTranslation = 'atual' | 'ARC' | 'CVC' | 'nenhuma';

export const READER_ORIGINAL_TRANSLATION_OPTIONS: {
  id: ReaderOriginalTranslation;
  label: string;
}[] = [
  { id: 'atual', label: 'A da leitura' },
  { id: 'ARC', label: 'ARC' },
  { id: 'CVC', label: 'CVC' },
  { id: 'nenhuma', label: 'Sem tradução' },
];

export const READER_DISPLAY_PREFS_KEY = 'dalet_reader_display_prefs_v1';

export const DEFAULT_READER_DISPLAY_PREFS: ReaderDisplayPrefs = {
  cleanReading: false,
  fontFamily: 'classica',
  headingFontFamily: 'classica',
  headingFontSizePercent: 95,
  headingColor: 'padrao',
  textAlignment: 'esquerda',
  textWide: false,
  verseSpacingPercent: 100,
  headingSpacingPercent: 100,
  lineSpacingValue: 1.8,
  textColor: 'padrao',
  linkedColor: 'petroleo',
  verseMarkers: true,
  headerCollapsed: false,
  webSidebarCollapsed: false,
  interlinear: false,
  interlinearTransliteration: true,
  interlinearMeaning: true,
  interlinearMorphology: false,
  interlinearStrong: true,
  interlinearAlwaysOpen: true,
  twoColumns: false,
  strongAboveWord: false,
  strongAboveWordColor: 'vermelho',
  strongAboveWordSizePercent: 100,
  strongAboveOriginal: false,
  jesusWords: true,
  jesusWordsColor: 'vermelho',
  originalTranslation: 'atual',
  previewTransliteration: false,
  previewPronunciation: false,
  originalTransliterationFontFamily: 'classica',
  originalTransliterationColor: 'padrao',
  originalTransliterationSizePercent: 100,
  originalPronunciationFontFamily: 'classica',
  originalPronunciationColor: 'padrao',
  originalPronunciationSizePercent: 100,
};

/**
 * Dez modelos reais do texto bíblico, sem baixar fonte nova: as três
 * escolhas antigas continuam com os mesmos ids (Clássica, Moderna e
 * Confortável), Elegante e Mono espaçada usam fontes já carregadas no
 * index.html (Cormorant Garamond e JetBrains Mono) e as demais são
 * pilhas do sistema do aparelho. Os fallbacks no fim de cada pilha
 * mantêm hebraico/grego legíveis se algum termo original aparecer no
 * texto; a faixa interlinear tem tipografia própria e não muda.
 */
const ORIGINAL_FALLBACKS =
  "'Noto Sans Hebrew', 'Noto Sans', 'Segoe UI Symbol', sans-serif";

export const READER_FONT_FAMILIES: {
  id: ReaderFontFamily;
  label: string;
  fontFamily: string;
  letterSpacing?: string;
}[] = [
  {
    id: 'classica',
    label: 'Clássica',
    fontFamily: `Georgia, 'Times New Roman', 'Nimbus Roman', ${ORIGINAL_FALLBACKS}, serif`,
  },
  {
    id: 'moderna',
    label: 'Moderna',
    fontFamily: `'Plus Jakarta Sans', system-ui, -apple-system, 'Segoe UI', ${ORIGINAL_FALLBACKS}, sans-serif`,
  },
  {
    id: 'confortavel',
    label: 'Confortável',
    fontFamily: `'Lora', Georgia, 'Times New Roman', ${ORIGINAL_FALLBACKS}, serif`,
    letterSpacing: '0.012em',
  },
  {
    id: 'elegante',
    label: 'Elegante',
    fontFamily: `'Cormorant Garamond', Garamond, Georgia, ${ORIGINAL_FALLBACKS}, serif`,
    letterSpacing: '0.008em',
  },
  {
    id: 'livro',
    label: 'Livro',
    fontFamily: `'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, ${ORIGINAL_FALLBACKS}, serif`,
  },
  {
    id: 'jornal',
    label: 'Jornal',
    fontFamily: `'Times New Roman', Times, 'Nimbus Roman', ${ORIGINAL_FALLBACKS}, serif`,
  },
  {
    id: 'humanista',
    label: 'Humanista',
    fontFamily: `Verdana, Geneva, Tahoma, ${ORIGINAL_FALLBACKS}, sans-serif`,
    letterSpacing: '-0.01em',
  },
  {
    id: 'redonda',
    label: 'Redonda',
    fontFamily: `'Trebuchet MS', 'Segoe UI', Candara, ${ORIGINAL_FALLBACKS}, sans-serif`,
  },
  {
    id: 'sistema',
    label: 'Do aparelho',
    fontFamily: `system-ui, -apple-system, Roboto, Arial, ${ORIGINAL_FALLBACKS}, sans-serif`,
  },
  {
    id: 'monoespacada',
    label: 'Mono espaçada',
    fontFamily: `'JetBrains Mono', ui-monospace, 'Courier New', ${ORIGINAL_FALLBACKS}, monospace`,
    letterSpacing: '-0.025em',
  },
];

/**
 * Modelos para os subtítulos de seção: os dez do texto mais quatro
 * de escrita à mão, escolha independente. As manuscritas são
 * pilhas do aparelho (fontes que já vêm no Windows/Android/iOS,
 * com reserva genérica `cursive`): nada novo para baixar e nada
 * pesando no celular; o desenho exato depende do aparelho. A
 * prévia no menu Aa mostra o nome na própria fonte.
 */
export const READER_HANDWRITING_FONT_FAMILIES: {
  id: ReaderHandwritingFontFamily;
  label: string;
  fontFamily: string;
  letterSpacing?: string;
}[] = [
  {
    id: 'manuscrita',
    label: 'Manuscrita',
    fontFamily: `'Segoe Script', 'Brush Script MT', 'Apple Chancery', 'URW Chancery L', cursive`,
  },
  {
    id: 'caligrafia',
    label: 'Caligrafia',
    fontFamily: `'Lucida Handwriting', 'Apple Chancery', 'Segoe Script', 'Z003', cursive`,
  },
  {
    id: 'caderno',
    label: 'Caderno',
    fontFamily: `'Comic Sans MS', 'Chalkboard SE', 'Comic Neue', 'Segoe Print', cursive`,
  },
  {
    id: 'bilhete',
    label: 'Bilhete',
    fontFamily: `'Bradley Hand', 'Segoe Print', 'Comic Sans MS', cursive`,
  },
];

export const READER_HEADING_FONT_FAMILIES: {
  id: ReaderHeadingFontFamily;
  label: string;
  fontFamily: string;
  letterSpacing?: string;
}[] = [...READER_FONT_FAMILIES, ...READER_HANDWRITING_FONT_FAMILIES];

export function readerFontFamilyStyle(
  id: ReaderHeadingFontFamily,
): { fontFamily: string; letterSpacing?: string } {
  const option =
    READER_HEADING_FONT_FAMILIES.find((item) => item.id === id) ??
    READER_FONT_FAMILIES[0];
  if (option.id === 'confortavel') garantirFonteLora();
  if (option.id === 'monoespacada') garantirFonteMono();
  return {
    fontFamily: option.fontFamily,
    letterSpacing: option.letterSpacing,
  };
}

/**
 * Cores das palavras ligadas ao original. `swatch` é a cor da amostra
 * no menu e do texto nos temas claros (Claro/Linho); `swatchDark` é a
 * variante clara usada nos temas Escuro/Preto. Os valores do texto
 * vivem em dalet-theme.css (html[data-dalet-linked-color=...]) e
 * foram escolhidos com contraste acima de 4,5:1 sobre os fundos.
 */
export const READER_LINKED_COLORS: {
  id: ReaderLinkedColorId;
  label: string;
  swatch: string;
  swatchDark: string;
}[] = [
  { id: 'petroleo', label: 'Verde-petróleo', swatch: '#2F5D62', swatchDark: '#8FD0C2' },
  { id: 'azul', label: 'Azul', swatch: '#2456A6', swatchDark: '#8FB4F0' },
  { id: 'roxo', label: 'Roxo', swatch: '#6D3BB3', swatchDark: '#C4A6F5' },
  { id: 'verde', label: 'Verde', swatch: '#2E6B34', swatchDark: '#8FD69A' },
  { id: 'vinho', label: 'Vinho', swatch: '#9C2B3F', swatchDark: '#F0A3B0' },
  { id: 'marrom', label: 'Marrom', swatch: '#7A4A21', swatchDark: '#E0B07F' },
];

/**
 * Paleta viva do número Strong acima da palavra. `swatch` é o tom
 * dos temas claros (Claro/Linho e painel claro) e `swatchDark` o
 * dos temas Escuro/Preto e painel escuro; os dois foram conferidos
 * com contraste acima de 4,5:1 sobre as superfícies dos temas e
 * das 15 cores de painel (prova em check-leitura-aa.ts). Os valores
 * do texto vivem em dalet-theme.css
 * (html[data-dalet-strong-above-color=...]).
 */
export const READER_STRONG_ABOVE_COLORS: {
  id: ReaderStrongAboveColorId;
  label: string;
  swatch: string;
  swatchDark: string;
}[] = [
  { id: 'vermelho', label: 'Vermelho vivo', swatch: '#991B1B', swatchDark: '#FFA39E' },
  { id: 'laranja', label: 'Laranja vivo', swatch: '#9A3412', swatchDark: '#FFB74D' },
  { id: 'ambar', label: 'Âmbar', swatch: '#92400E', swatchDark: '#FFD54F' },
  { id: 'verde', label: 'Verde vivo', swatch: '#166534', swatchDark: '#69F0AE' },
  { id: 'turquesa', label: 'Turquesa', swatch: '#115E59', swatchDark: '#64FFDA' },
  { id: 'azul', label: 'Azul vivo', swatch: '#1D4ED8', swatchDark: '#A8C7FA' },
  { id: 'roxo', label: 'Roxo vivo', swatch: '#6D28D9', swatchDark: '#D1B3FF' },
  { id: 'rosa', label: 'Rosa vivo', swatch: '#9D174D', swatchDark: '#FFA8C5' },
];

export const READER_STRONG_ABOVE_SIZE_MIN = 70;
export const READER_STRONG_ABOVE_SIZE_MAX = 160;
export const READER_STRONG_ABOVE_SIZE_STEP = 10;

/** Normaliza qualquer valor salvo para a faixa e o passo atuais. */
export function normalizeReaderStrongAboveSize(value: unknown): number {
  const numeric = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(numeric)) {
    return DEFAULT_READER_DISPLAY_PREFS.strongAboveWordSizePercent;
  }
  const stepped =
    Math.round(numeric / READER_STRONG_ABOVE_SIZE_STEP) *
    READER_STRONG_ABOVE_SIZE_STEP;
  return Math.min(
    READER_STRONG_ABOVE_SIZE_MAX,
    Math.max(READER_STRONG_ABOVE_SIZE_MIN, stepped),
  );
}

export function stepReaderStrongAboveSize(
  current: number,
  direction: -1 | 1,
): number {
  return normalizeReaderStrongAboveSize(
    current + direction * READER_STRONG_ABOVE_SIZE_STEP,
  );
}

/** Tamanho das linhas de transliteração/pronúncia: 70% a 160%. */
export const READER_ORIGINAL_LINE_SIZE_MIN = 70;
export const READER_ORIGINAL_LINE_SIZE_MAX = 160;
export function normalizeReaderOriginalLineSize(value: unknown): number {
  const numeric = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(numeric)) return 100;
  const stepped = Math.round(numeric / 10) * 10;
  return Math.min(READER_ORIGINAL_LINE_SIZE_MAX, Math.max(READER_ORIGINAL_LINE_SIZE_MIN, stepped));
}
export function stepReaderOriginalLineSize(current: number, direction: -1 | 1): number {
  return normalizeReaderOriginalLineSize(current + direction * 10);
}

/**
 * Altura da linha com o número Strong ligado: no tamanho de sempre
 * (100%) o respiro é 1,9, como já era; número maior pede um pouco
 * mais de respiro para não encostar na linha de cima, e número
 * menor não aperta a linha abaixo do respiro de sempre.
 * Espaçamento maior escolhido no Aa continua valendo.
 */
export function readerStrongAboveLineHeight(
  lineSpacingValue: number,
  sizePercent: number,
): number {
  const extra = Math.max(
    0,
    (normalizeReaderStrongAboveSize(sizePercent) - 100) / 200,
  );
  return Math.max(lineSpacingValue, Number((1.9 + extra).toFixed(2)));
}

export const READER_LINE_SPACING_MIN = 1.4;
export const READER_LINE_SPACING_MAX = 2.2;
export const READER_LINE_SPACING_STEP = 0.1;

/** Normaliza qualquer valor salvo para a faixa e o passo atuais. */
export function normalizeReaderLineSpacing(value: unknown): number {
  const numeric = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(numeric)) return DEFAULT_READER_DISPLAY_PREFS.lineSpacingValue;
  const stepped =
    Math.round(numeric / READER_LINE_SPACING_STEP) * READER_LINE_SPACING_STEP;
  return Math.min(
    READER_LINE_SPACING_MAX,
    Math.max(READER_LINE_SPACING_MIN, Number(stepped.toFixed(1))),
  );
}

export function stepReaderLineSpacing(current: number, direction: -1 | 1): number {
  return normalizeReaderLineSpacing(
    current + direction * READER_LINE_SPACING_STEP,
  );
}

export const READER_HEADING_FONT_SIZE_MIN = 70;
export const READER_HEADING_FONT_SIZE_MAX = 150;
export const READER_HEADING_FONT_SIZE_STEP = 5;

/** Normaliza qualquer valor salvo para a faixa e o passo atuais. */
export function normalizeReaderHeadingFontSize(value: unknown): number {
  const numeric = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(numeric)) {
    return DEFAULT_READER_DISPLAY_PREFS.headingFontSizePercent;
  }
  const stepped =
    Math.round(numeric / READER_HEADING_FONT_SIZE_STEP) *
    READER_HEADING_FONT_SIZE_STEP;
  return Math.min(
    READER_HEADING_FONT_SIZE_MAX,
    Math.max(READER_HEADING_FONT_SIZE_MIN, stepped),
  );
}

export function stepReaderHeadingFontSize(
  current: number,
  direction: -1 | 1,
): number {
  return normalizeReaderHeadingFontSize(
    current + direction * READER_HEADING_FONT_SIZE_STEP,
  );
}

/**
 * Pixels do subtítulo a partir da letra do texto: porcentagem
 * escolhida, com piso de 12px para nunca ficar ilegível. No padrão
 * (18px × 95%) dá 17px, igual ao tamanho anterior (letra − 1).
 */
export function readerHeadingFontSizePx(
  textFontSizePx: number,
  percent: number,
): number {
  return Math.max(
    12,
    Math.round((textFontSizePx * normalizeReaderHeadingFontSize(percent)) / 100),
  );
}

/**
 * Cor da fonte do texto bíblico. Reaproveita a paleta já conferida
 * das palavras ligadas, com variante clara para Escuro/Preto, mais o
 * padrão de cada tema. Com leitura limpa ligada, esta é a cor única
 * de todo o texto; desligada, as palavras ligadas mantêm a cor do
 * original escolhida ao lado.
 */
export const READER_TEXT_COLORS: {
  id: ReaderTextColorId;
  label: string;
  swatch: string;
  swatchDark: string;
}[] = [
  { id: 'padrao', label: 'Padrão do tema', swatch: '#1C2119', swatchDark: '#F0EDE4' },
  ...READER_LINKED_COLORS,
];

/**
 * Cor do subtítulo de seção: mesma paleta conferida da cor da
 * fonte, com variante clara para Escuro/Preto. 'padrao' é o vinho
 * de cada tema, a cor de sempre do subtítulo, sem salto. Com a
 * leitura limpa ligada, o subtítulo segue a cor da fonte (uma cor
 * só) e esta escolha volta a valer ao desligar.
 */
export const READER_HEADING_COLORS: {
  id: ReaderTextColorId;
  label: string;
  swatch: string;
  swatchDark: string;
}[] = [
  { id: 'padrao', label: 'Padrão do tema', swatch: '#7A2434', swatchDark: '#E8A3AD' },
  ...READER_LINKED_COLORS,
];

export const READER_ALIGNMENT_OPTIONS: {
  id: ReaderTextAlignment;
  label: string;
}[] = [
  { id: 'esquerda', label: 'Esquerda' },
  { id: 'centralizado', label: 'Centralizado' },
  { id: 'justificado', label: 'Justificado' },
  { id: 'direita', label: 'Direita' },
];

export const READER_SPACING_PERCENT_MIN = 0;
export const READER_SPACING_PERCENT_MAX = 300;
export const READER_SPACING_PERCENT_STEP = 25;

/** Normaliza qualquer valor salvo para a faixa e o passo atuais. */
export function normalizeReaderSpacingPercent(value: unknown): number {
  const numeric = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(numeric)) return 100;
  const stepped =
    Math.round(numeric / READER_SPACING_PERCENT_STEP) *
    READER_SPACING_PERCENT_STEP;
  return Math.min(
    READER_SPACING_PERCENT_MAX,
    Math.max(READER_SPACING_PERCENT_MIN, stepped),
  );
}

export function stepReaderSpacingPercent(
  current: number,
  direction: -1 | 1,
): number {
  return normalizeReaderSpacingPercent(
    current + direction * READER_SPACING_PERCENT_STEP,
  );
}

/**
 * Respiro base entre versículos, em px, como sempre foi: acompanha
 * o espaço entre linhas em três degraus. O controle do Aa escala
 * este valor (100% = o de hoje, sem salto).
 */
export function readerVerseGapBasePx(lineSpacingValue: number): number {
  return lineSpacingValue >= 2 ? 12 : lineSpacingValue <= 1.5 ? 4 : 6;
}

export function sanitizeReaderDisplayPrefs(raw: unknown): ReaderDisplayPrefs {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_READER_DISPLAY_PREFS };
  const value = raw as Partial<ReaderDisplayPrefs> & {
    lineSpacing?: ReaderLineSpacing;
  };
  const fontFamily = READER_FONT_FAMILIES.some(
    (item) => item.id === value.fontFamily,
  )
    ? (value.fontFamily as ReaderFontFamily)
    : DEFAULT_READER_DISPLAY_PREFS.fontFamily;
  return {
    cleanReading: value.cleanReading === true,
    fontFamily,
    // Migração sem salto: quem nunca escolheu fonte de subtítulo
    // continua vendo o subtítulo na fonte do texto, como sempre foi.
    headingFontFamily: READER_HEADING_FONT_FAMILIES.some(
      (item) => item.id === value.headingFontFamily,
    )
      ? (value.headingFontFamily as ReaderHeadingFontFamily)
      : fontFamily,
    headingColor: READER_HEADING_COLORS.some(
      (item) => item.id === value.headingColor,
    )
      ? (value.headingColor as ReaderTextColorId)
      : DEFAULT_READER_DISPLAY_PREFS.headingColor,
    // 'centralizado' voltou a ser opção válida (26 dez 2026):
    // quem o tinha salvo volta a vê-lo; inválido volta à esquerda.
    textAlignment:
      READER_ALIGNMENT_OPTIONS.some(
        (item) => item.id === value.textAlignment,
      )
        ? (value.textAlignment as ReaderTextAlignment)
        : DEFAULT_READER_DISPLAY_PREFS.textAlignment,
    textWide: value.textWide === true,
    verseSpacingPercent: normalizeReaderSpacingPercent(
      value.verseSpacingPercent,
    ),
    headingSpacingPercent: normalizeReaderSpacingPercent(
      value.headingSpacingPercent,
    ),
    headingFontSizePercent: normalizeReaderHeadingFontSize(
      value.headingFontSizePercent,
    ),
    // Migração sem salto: Normal era 1,84 e Amplo, 2,02; os valores
    // numéricos mais próximos são 1,8 e 2,0.
    lineSpacingValue:
      typeof value.lineSpacingValue === 'number'
        ? normalizeReaderLineSpacing(value.lineSpacingValue)
        : value.lineSpacing === 'amplo'
          ? 2
          : DEFAULT_READER_DISPLAY_PREFS.lineSpacingValue,
    textColor: READER_TEXT_COLORS.some((item) => item.id === value.textColor)
      ? (value.textColor as ReaderTextColorId)
      : DEFAULT_READER_DISPLAY_PREFS.textColor,
    linkedColor: READER_LINKED_COLORS.some((item) => item.id === value.linkedColor)
      ? (value.linkedColor as ReaderLinkedColorId)
      : DEFAULT_READER_DISPLAY_PREFS.linkedColor,
    verseMarkers: value.verseMarkers !== false,
    headerCollapsed: value.headerCollapsed === true,
    webSidebarCollapsed: value.webSidebarCollapsed === true,
    interlinear: value.interlinear === true,
    interlinearTransliteration: value.interlinearTransliteration !== false,
    interlinearMeaning: value.interlinearMeaning !== false,
    interlinearMorphology: value.interlinearMorphology === true,
    interlinearStrong: value.interlinearStrong !== false,
    interlinearAlwaysOpen: value.interlinearAlwaysOpen !== false,
    twoColumns: value.twoColumns === true,
    strongAboveWord: value.strongAboveWord === true,
    strongAboveWordColor: READER_STRONG_ABOVE_COLORS.some(
      (item) => item.id === value.strongAboveWordColor,
    )
      ? (value.strongAboveWordColor as ReaderStrongAboveColorId)
      : DEFAULT_READER_DISPLAY_PREFS.strongAboveWordColor,
    strongAboveWordSizePercent: normalizeReaderStrongAboveSize(
      value.strongAboveWordSizePercent,
    ),
    strongAboveOriginal: value.strongAboveOriginal === true,
    jesusWords: value.jesusWords !== false,
    jesusWordsColor: READER_STRONG_ABOVE_COLORS.some(
      (item) => item.id === value.jesusWordsColor,
    )
      ? (value.jesusWordsColor as ReaderStrongAboveColorId)
      : DEFAULT_READER_DISPLAY_PREFS.jesusWordsColor,
    originalTranslation: READER_ORIGINAL_TRANSLATION_OPTIONS.some(
      (item) => item.id === value.originalTranslation,
    )
      ? (value.originalTranslation as ReaderOriginalTranslation)
      : DEFAULT_READER_DISPLAY_PREFS.originalTranslation,
    previewTransliteration: value.previewTransliteration === true,
    previewPronunciation: value.previewPronunciation === true,
    originalTransliterationFontFamily: READER_FONT_FAMILIES.some((item) => item.id === value.originalTransliterationFontFamily)
      ? (value.originalTransliterationFontFamily as ReaderFontFamily)
      : DEFAULT_READER_DISPLAY_PREFS.originalTransliterationFontFamily,
    originalTransliterationColor: READER_TEXT_COLORS.some((item) => item.id === value.originalTransliterationColor)
      ? (value.originalTransliterationColor as ReaderTextColorId)
      : DEFAULT_READER_DISPLAY_PREFS.originalTransliterationColor,
    originalTransliterationSizePercent: normalizeReaderOriginalLineSize(value.originalTransliterationSizePercent),
    originalPronunciationFontFamily: READER_FONT_FAMILIES.some((item) => item.id === value.originalPronunciationFontFamily)
      ? (value.originalPronunciationFontFamily as ReaderFontFamily)
      : DEFAULT_READER_DISPLAY_PREFS.originalPronunciationFontFamily,
    originalPronunciationColor: READER_TEXT_COLORS.some((item) => item.id === value.originalPronunciationColor)
      ? (value.originalPronunciationColor as ReaderTextColorId)
      : DEFAULT_READER_DISPLAY_PREFS.originalPronunciationColor,
    originalPronunciationSizePercent: normalizeReaderOriginalLineSize(value.originalPronunciationSizePercent),
  };
}

export function loadReaderDisplayPrefs(): ReaderDisplayPrefs {
  if (typeof window === 'undefined') return { ...DEFAULT_READER_DISPLAY_PREFS };
  try {
    const raw = window.localStorage.getItem(READER_DISPLAY_PREFS_KEY);
    return sanitizeReaderDisplayPrefs(raw ? JSON.parse(raw) : null);
  } catch {
    return { ...DEFAULT_READER_DISPLAY_PREFS };
  }
}

export function persistReaderDisplayPrefs(prefs: ReaderDisplayPrefs): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(READER_DISPLAY_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Armazenamento indisponível: a escolha vale só nesta sessão.
  }
}

/**
 * A cor escolhida vira atributo no <html>; dalet-theme.css troca o
 * token --dalet-linked-word conforme o tema (claro × escuro/preto).
 * 'petroleo' é a cor padrão de cada tema, sem sobrescrita.
 */
export function applyReaderLinkedColor(color: ReaderLinkedColorId): void {
  if (typeof document === 'undefined') return;
  if (color === 'petroleo') {
    document.documentElement.removeAttribute('data-dalet-linked-color');
  } else {
    document.documentElement.setAttribute('data-dalet-linked-color', color);
  }
}

/**
 * A cor da fonte vira atributo no <html>; dalet-theme.css troca o
 * token --dalet-reader-text conforme o tema (claro × escuro/preto).
 * 'padrao' remove o atributo e volta à tinta de cada tema.
 */
export function applyReaderTextColor(color: ReaderTextColorId): void {
  if (typeof document === 'undefined') return;
  if (color === 'padrao') {
    document.documentElement.removeAttribute('data-dalet-reader-text-color');
  } else {
    document.documentElement.setAttribute('data-dalet-reader-text-color', color);
  }
}

/**
 * A cor do subtítulo vira atributo no <html>; dalet-theme.css troca
 * o token --dalet-reader-heading conforme o tema. 'padrao' remove o
 * atributo e volta ao vinho de cada tema, a cor de sempre.
 */
export function applyReaderHeadingColor(color: ReaderTextColorId): void {
  if (typeof document === 'undefined') return;
  if (color === 'padrao') {
    document.documentElement.removeAttribute(
      'data-dalet-reader-heading-color',
    );
  } else {
    document.documentElement.setAttribute(
      'data-dalet-reader-heading-color',
      color,
    );
  }
}

/**
 * Interruptor "Modo Estudo" do Leitor (Workspace). Era só da sessão
 * (decisão de 14 dez 2026); a regra de 17 dez 2026 — opção mudada
 * volta igual ao reiniciar — passa a valer também para ele. Sem
 * escolha salva, entra desligado, como sempre.
 */
export const READER_STUDY_MODE_KEY = 'dalet_reader_study_mode_v1';

export function loadReaderStudyMode(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(READER_STUDY_MODE_KEY) === '1';
  } catch {
    return false;
  }
}

export function persistReaderStudyMode(on: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(READER_STUDY_MODE_KEY, on ? '1' : '0');
  } catch {
    // Armazenamento indisponível: a escolha vale só nesta sessão.
  }
}

/**
 * A cor do número Strong vira atributo no <html>; dalet-theme.css
 * troca o token --dalet-strong-above conforme o tema e o modo do
 * painel. O atributo vai sempre (inclusive na cor padrão), para o
 * tom certo valer também dentro de painel claro/escuro.
 */
export function applyReaderStrongAboveColor(
  color: ReaderStrongAboveColorId,
): void {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute(
    'data-dalet-strong-above-color',
    color,
  );
}

/** Cor das palavras de Jesus: atributo no <html>, token no CSS. */
export function applyReaderJesusWordsColor(
  color: ReaderStrongAboveColorId,
): void {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-dalet-jesus-color', color);
}
