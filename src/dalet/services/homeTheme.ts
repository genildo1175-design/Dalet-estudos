import { useCallback, useSyncExternalStore } from 'react';

export type DaletHomeTheme = 'light' | 'dark';
export type DaletTheme = DaletHomeTheme;

const STORAGE_KEY = 'dalet-home-theme';

export function getStoredHomeTheme(): DaletHomeTheme {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function applyThemeToDocument(theme: DaletHomeTheme): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  root.setAttribute('data-dalet-theme', theme);
  root.style.colorScheme = theme;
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
      currentTheme = event.newValue === 'dark' ? 'dark' : 'light';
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
 * para sincronizar o tema claro/escuro entre cabeçalho, documento raiz,
 * página inicial e todos os módulos e micronúcleos.
 */
export function useDaletHomeTheme(): [DaletHomeTheme, () => void] {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const toggleTheme = useCallback(() => {
    const next: DaletHomeTheme = currentTheme === 'light' ? 'dark' : 'light';
    setStoredHomeTheme(next);
  }, []);

  return [theme, toggleTheme];
}

export const useDaletTheme = useDaletHomeTheme;
