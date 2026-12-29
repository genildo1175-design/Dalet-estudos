import { useCallback, useSyncExternalStore } from 'react';
import { garantirFonteLora } from './fontesSobDemanda';

/**
 * Aparência da letra do aplicativo inteiro (14 dez 2026, pedido de
 * Genildo): fora do Leitor bíblico as fontes viviam em 11–14px e ele
 * tinha dificuldade; o texto bíblico (18px, Aa próprio do Leitor)
 * estava bom e NÃO é tocado por este controle — ele é px inline e
 * não acompanha a escala.
 *
 * Como funciona:
 * - A escala mexe no tamanho de fonte raiz (`html`). Textos e
 *   espaçamentos em `rem` do Tailwind crescem juntos, proporcional,
 *   como um zoom só da interface. Áreas de toque só aumentam.
 * - Os textos em px fixo (`text-[11px]` e semelhantes) acompanham
 *   pela regra central em `src/styles/dalet-theme.css`, que
 *   multiplica cada tamanho conhecido por `--dalet-font-scale`.
 * - O estilo troca a família do texto das páginas: Padrão (Plus
 *   Jakarta Sans) ou Leitura confortável (Lora, já carregada no
 *   index.html). Títulos continuam Cormorant Garamond nos dois.
 *
 * Padrão já em 115%, para o ganho ser imediato. A escolha fica salva
 * neste aparelho, igual ao tema (homeTheme.ts).
 */

export type DaletFontStyle = 'padrao' | 'confortavel';

export interface DaletAppearance {
  /** Escala da letra da interface, em porcentagem (100–140). */
  fontScalePercent: number;
  fontStyle: DaletFontStyle;
}

export const DALET_FONT_SCALE_MIN = 100;
export const DALET_FONT_SCALE_MAX = 140;
export const DALET_FONT_SCALE_STEP = 5;
export const DALET_FONT_SCALE_DEFAULT = 115;

export const DALET_FONT_STYLE_LABELS: Record<DaletFontStyle, string> = {
  padrao: 'Padrão',
  confortavel: 'Leitura confortável',
};

const SCALE_STORAGE_KEY = 'dalet-font-scale';
const STYLE_STORAGE_KEY = 'dalet-font-style';

function clampScale(value: number): number {
  if (!Number.isFinite(value)) return DALET_FONT_SCALE_DEFAULT;
  const stepped =
    Math.round(value / DALET_FONT_SCALE_STEP) * DALET_FONT_SCALE_STEP;
  return Math.min(
    DALET_FONT_SCALE_MAX,
    Math.max(DALET_FONT_SCALE_MIN, stepped),
  );
}

function parseStoredScale(value: string | null): number {
  if (value === null) return DALET_FONT_SCALE_DEFAULT;
  return clampScale(Number(value));
}

function parseStoredStyle(value: string | null): DaletFontStyle {
  return value === 'confortavel' ? 'confortavel' : 'padrao';
}

function getStoredAppearance(): DaletAppearance {
  if (typeof window === 'undefined') {
    return {
      fontScalePercent: DALET_FONT_SCALE_DEFAULT,
      fontStyle: 'padrao',
    };
  }
  try {
    return {
      fontScalePercent: parseStoredScale(
        window.localStorage.getItem(SCALE_STORAGE_KEY),
      ),
      fontStyle: parseStoredStyle(
        window.localStorage.getItem(STYLE_STORAGE_KEY),
      ),
    };
  } catch {
    return {
      fontScalePercent: DALET_FONT_SCALE_DEFAULT,
      fontStyle: 'padrao',
    };
  }
}

function applyAppearanceToDocument(appearance: DaletAppearance): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  // Fonte raiz em %: 115% = 18,4px sobre o padrão do navegador.
  // Media queries (breakpoints) usam o tamanho inicial do navegador,
  // não este valor — os cortes sm/md/lg não mudam de lugar.
  root.style.fontSize = `${appearance.fontScalePercent}%`;
  root.style.setProperty(
    '--dalet-font-scale',
    String(appearance.fontScalePercent / 100),
  );
  root.setAttribute('data-dalet-font-style', appearance.fontStyle);
  if (appearance.fontStyle === 'confortavel') garantirFonteLora();
}

let currentAppearance: DaletAppearance = getStoredAppearance();
applyAppearanceToDocument(currentAppearance);

const listeners = new Set<() => void>();

function notifyListeners(): void {
  listeners.forEach((listener) => listener());
}

function persist(appearance: DaletAppearance): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      SCALE_STORAGE_KEY,
      String(appearance.fontScalePercent),
    );
    window.localStorage.setItem(STYLE_STORAGE_KEY, appearance.fontStyle);
  } catch {
    // Ignora restrições de armazenamento privado mantendo funcionamento em memória
  }
}

export function setDaletFontScalePercent(nextPercent: number): void {
  currentAppearance = {
    ...currentAppearance,
    fontScalePercent: clampScale(nextPercent),
  };
  applyAppearanceToDocument(currentAppearance);
  persist(currentAppearance);
  notifyListeners();
}

export function setDaletFontStyle(nextStyle: DaletFontStyle): void {
  currentAppearance = { ...currentAppearance, fontStyle: nextStyle };
  applyAppearanceToDocument(currentAppearance);
  persist(currentAppearance);
  notifyListeners();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);

  if (typeof window === 'undefined') {
    return () => {
      listeners.delete(listener);
    };
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key === SCALE_STORAGE_KEY || event.key === STYLE_STORAGE_KEY) {
      currentAppearance = getStoredAppearance();
      applyAppearanceToDocument(currentAppearance);
      notifyListeners();
    }
  };

  window.addEventListener('storage', handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', handleStorage);
  };
}

function getSnapshot(): DaletAppearance {
  return currentAppearance;
}

const SERVER_SNAPSHOT: DaletAppearance = {
  fontScalePercent: DALET_FONT_SCALE_DEFAULT,
  fontStyle: 'padrao',
};

function getServerSnapshot(): DaletAppearance {
  return SERVER_SNAPSHOT;
}

/**
 * Hook global da aparência da letra: escala e estilo atuais, com
 * ajustadores que valem na hora para o aplicativo inteiro e ficam
 * salvos neste aparelho.
 */
export function useDaletAppearance(): {
  appearance: DaletAppearance;
  setFontScalePercent: (percent: number) => void;
  setFontStyle: (style: DaletFontStyle) => void;
} {
  const appearance = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  const setFontScalePercent = useCallback((percent: number) => {
    setDaletFontScalePercent(percent);
  }, []);

  const setFontStyle = useCallback((style: DaletFontStyle) => {
    setDaletFontStyle(style);
  }, []);

  return { appearance, setFontScalePercent, setFontStyle };
}
