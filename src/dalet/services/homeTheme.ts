import { useCallback, useSyncExternalStore } from 'react';

export type DaletHomeTheme = 'light' | 'dark';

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

let currentTheme: DaletHomeTheme = getStoredHomeTheme();
const listeners = new Set<() => void>();

function notifyListeners(): void {
  listeners.forEach((listener) => listener());
}

export function setStoredHomeTheme(nextTheme: DaletHomeTheme): void {
  currentTheme = nextTheme;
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
 * Hook isolado na fronteira do DALET baseado em useSyncExternalStore
 * para sincronizar o tema da tela inicial entre o cabeçalho e a página inicial
 * sem atualizar outro componente durante a renderização.
 */
export function useDaletHomeTheme(): [DaletHomeTheme, () => void] {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const toggleTheme = useCallback(() => {
    const next: DaletHomeTheme = currentTheme === 'light' ? 'dark' : 'light';
    setStoredHomeTheme(next);
  }, []);

  return [theme, toggleTheme];
}
