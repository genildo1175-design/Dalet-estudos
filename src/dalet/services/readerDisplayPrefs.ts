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

export type ReaderFontFamily = 'classica' | 'moderna' | 'confortavel';
export type ReaderLineSpacing = 'normal' | 'amplo';
export type ReaderLinkedColorId =
  | 'petroleo'
  | 'azul'
  | 'roxo'
  | 'verde'
  | 'vinho'
  | 'marrom';

export interface ReaderDisplayPrefs {
  /** Texto de uma cor só: desliga a pintura das palavras ligadas. */
  cleanReading: boolean;
  fontFamily: ReaderFontFamily;
  lineSpacing: ReaderLineSpacing;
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
}

export const READER_DISPLAY_PREFS_KEY = 'dalet_reader_display_prefs_v1';

export const DEFAULT_READER_DISPLAY_PREFS: ReaderDisplayPrefs = {
  cleanReading: false,
  fontFamily: 'classica',
  lineSpacing: 'normal',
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
};

/**
 * Famílias reais do texto bíblico. Clássica é a serifada de livro que
 * o Leitor já usava; Moderna é a sem serifa da interface; Confortável
 * é a Lora (carregada no index.html) com respiro entre letras, pensada
 * para leitura longa e olhos cansados.
 */
export const READER_FONT_FAMILIES: {
  id: ReaderFontFamily;
  label: string;
  fontFamily: string;
  letterSpacing?: string;
}[] = [
  {
    id: 'classica',
    label: 'Clássica',
    fontFamily: "Georgia, 'Times New Roman', 'Nimbus Roman', serif",
  },
  {
    id: 'moderna',
    label: 'Moderna',
    fontFamily:
      "'Plus Jakarta Sans', system-ui, -apple-system, 'Segoe UI', sans-serif",
  },
  {
    id: 'confortavel',
    label: 'Confortável',
    fontFamily: "'Lora', Georgia, 'Times New Roman', serif",
    letterSpacing: '0.012em',
  },
];

export function readerFontFamilyStyle(
  id: ReaderFontFamily,
): { fontFamily: string; letterSpacing?: string } {
  const option =
    READER_FONT_FAMILIES.find((item) => item.id === id) ??
    READER_FONT_FAMILIES[0];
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

function sanitizePrefs(raw: unknown): ReaderDisplayPrefs {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_READER_DISPLAY_PREFS };
  const value = raw as Partial<ReaderDisplayPrefs>;
  return {
    cleanReading: value.cleanReading === true,
    fontFamily: READER_FONT_FAMILIES.some((item) => item.id === value.fontFamily)
      ? (value.fontFamily as ReaderFontFamily)
      : DEFAULT_READER_DISPLAY_PREFS.fontFamily,
    lineSpacing: value.lineSpacing === 'amplo' ? 'amplo' : 'normal',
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
  };
}

export function loadReaderDisplayPrefs(): ReaderDisplayPrefs {
  if (typeof window === 'undefined') return { ...DEFAULT_READER_DISPLAY_PREFS };
  try {
    const raw = window.localStorage.getItem(READER_DISPLAY_PREFS_KEY);
    return sanitizePrefs(raw ? JSON.parse(raw) : null);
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
