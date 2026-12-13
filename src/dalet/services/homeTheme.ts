import { useCallback, useSyncExternalStore } from 'react';

export type DaletHomeTheme = 'light' | 'linen' | 'dark' | 'black';

/** Ordem do ciclo dos botões de tema: Claro → Linho → Escuro → Preto → Claro. */
export const DALET_THEME_ORDER: DaletHomeTheme[] = [
  'light',
  'linen',
  'dark',
  'black',
];

export const DALET_THEME_LABELS: Record<DaletHomeTheme, string> = {
  light: 'Claro',
  linen: 'Linho',
  dark: 'Escuro',
  black: 'Preto',
};

export function getNextDaletTheme(theme: DaletHomeTheme): DaletHomeTheme {
  const index = DALET_THEME_ORDER.indexOf(theme);
  return DALET_THEME_ORDER[(index + 1) % DALET_THEME_ORDER.length];
}

function parseStoredTheme(value: string | null): DaletHomeTheme {
  return value === 'dark' || value === 'linen' || value === 'black'
    ? value
    : 'light';
}

export type DaletTheme = DaletHomeTheme;

const STORAGE_KEY = 'dalet-home-theme';

export function getStoredHomeTheme(): DaletHomeTheme {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return parseStoredTheme(saved);
  } catch {
    return 'light';
  }
}

function applyThemeToDocument(theme: DaletHomeTheme): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  // Escuro e Preto são temas escuros: a classe `dark` liga as
  // variantes dark: do Tailwind nos dois.
  root.classList.toggle('dark', theme === 'dark' || theme === 'black');
  root.setAttribute('data-dalet-theme', theme);
  // Linho é um tema claro quente (pergaminho): controles nativos claros.
  root.style.colorScheme =
    theme === 'dark' || theme === 'black' ? 'dark' : 'light';
}

let currentTheme: DaletHomeTheme = getStoredHomeTheme();
applyThemeToDocument(currentTheme);

const listeners = new Set<() => void>();

function notifyListeners(): void {
  listeners.forEach((listener) => listener());
}

export function setStoredHomeTheme(nextTheme: DaletHomeTheme): void {
  currentTheme = nextTheme;
  applyThemeToDocument(nextTheme);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, nextTheme);
    } catch {
      // Ignora restrições de armazenamento privado mantendo funcionamento em memória
    }
  }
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
    if (event.key === STORAGE_KEY) {
      currentTheme = parseStoredTheme(event.newValue);
      applyThemeToDocument(currentTheme);
      notifyListeners();
    }
  };

  window.addEventListener('storage', handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', handleStorage);
  };
}

function getSnapshot(): DaletHomeTheme {
  return currentTheme;
}

function getServerSnapshot(): DaletHomeTheme {
  return 'light';
}

/**
 * Hook global único do DALET ESTUDOS baseado em useSyncExternalStore
 * para sincronizar o tema (Claro, Linho/pergaminho, Escuro ou Preto) entre
 * cabeçalho, documento raiz, página inicial e todos os módulos.
 * O segundo retorno avança no ciclo Claro → Linho → Escuro → Preto;
 * o terceiro
 * escolhe um tema específico. A escolha fica salva neste aparelho.
 */
export function useDaletHomeTheme(): [
  DaletHomeTheme,
  () => void,
  (theme: DaletHomeTheme) => void,
] {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const toggleTheme = useCallback(() => {
    setStoredHomeTheme(getNextDaletTheme(currentTheme));
  }, []);

  const setTheme = useCallback((nextTheme: DaletHomeTheme) => {
    setStoredHomeTheme(nextTheme);
  }, []);

  return [theme, toggleTheme, setTheme];
}

export const useDaletTheme = useDaletHomeTheme;
