import { useCallback, useSyncExternalStore } from 'react';

/**
 * Contrato de modo do aplicativo (lote 1 do Modo Simples, 16 dez
 * 2026, desenho em dalet-modo-simples/DESENHO.md): um app só, dois
 * modos. `simples` é a Bíblia limpa para o usuário comum (ler,
 * escutar, significado simples, anotar); `estudo` abre tudo que é
 * avançado. Cada módulo do registro declara em quais modos aparece
 * (`modos` em DaletModuleDefinition); menu, inicial, barra inferior
 * e busca vão ler essa declaração nos lotes seguintes — neste lote
 * nada some da tela ainda.
 *
 * Não confundir com o interruptor do Leitor: ele continua existindo
 * dentro do Estudo, ligando o Workspace na sessão. São dois níveis:
 * modo do app (simples/estudo, salvo no aparelho) e Workspace do
 * Leitor (sessão, só no estudo).
 *
 * Padrão sem rebaixar quem já usa: preferência salva manda; sem
 * preferência, quem já tinha uso salvo neste aparelho (ambientes do
 * Workspace, tema ou aparência da letra) começa em `estudo`, como
 * hoje; aparelho novo começa em `simples`.
 */

export type ModoApp = 'simples' | 'estudo';

export const MODOS_APP: readonly ModoApp[] = ['simples', 'estudo'];

export const MODO_APP_LABELS: Record<ModoApp, string> = {
  simples: 'Simples',
  estudo: 'Modo Estudo',
};

/** Chave versionada da preferência neste aparelho. */
export const MODO_APP_STORAGE_KEY = 'dalet-modo-app-v1';

/**
 * Sinais de uso anterior neste aparelho, para o padrão não rebaixar
 * quem já usa o app. São chaves literais de outros donos (ambientes
 * do Workspace, tema da inicial, aparência da letra): o core só lê a
 * existência, nunca o conteúdo, e não importa esses módulos.
 */
export const MODO_APP_SINAIS_USO_ANTERIOR: readonly string[] = [
  'dalet_workspace_ambientes_v1',
  'dalet-home-theme',
  'dalet-font-scale',
  'dalet-font-style',
];

export interface ModoAppStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function parseModoApp(value: string | null): ModoApp | null {
  return value === 'simples' || value === 'estudo' ? value : null;
}

/**
 * Resolve o modo de abertura: preferência salva válida manda; sem
 * ela, uso anterior neste aparelho mantém `estudo` e aparelho novo
 * começa em `simples`.
 */
export function resolverModoInicial(
  preferenciaSalva: string | null,
  jaUsavaNesteAparelho: boolean,
): ModoApp {
  return parseModoApp(preferenciaSalva) ??
    (jaUsavaNesteAparelho ? 'estudo' : 'simples');
}

function defaultStorage(): ModoAppStorage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function lerModoApp(
  storage: ModoAppStorage | null = defaultStorage(),
): ModoApp {
  if (!storage) return 'simples';
  try {
    const jaUsava = MODO_APP_SINAIS_USO_ANTERIOR.some(
      (key) => storage.getItem(key) !== null,
    );
    return resolverModoInicial(storage.getItem(MODO_APP_STORAGE_KEY), jaUsava);
  } catch {
    return 'simples';
  }
}

export function salvarModoApp(
  modo: ModoApp,
  storage: ModoAppStorage | null = defaultStorage(),
): void {
  if (!storage) return;
  try {
    storage.setItem(MODO_APP_STORAGE_KEY, modo);
  } catch {
    // Armazenamento privado/restrito: o modo vale em memória.
  }
}

/** O módulo aparece neste modo? Lê a declaração do registro. */
export function moduloVisivelNoModo(
  definicao: { modos: readonly ModoApp[] },
  modo: ModoApp,
): boolean {
  return definicao.modos.includes(modo);
}

/** Filtra definições do registro para um modo, na ordem do registro. */
export function modulosDoModo<T extends { modos: readonly ModoApp[] }>(
  definicoes: readonly T[],
  modo: ModoApp,
): T[] {
  return definicoes.filter((definicao) => moduloVisivelNoModo(definicao, modo));
}

let currentModo: ModoApp = lerModoApp();
const listeners = new Set<() => void>();

function notifyListeners(): void {
  listeners.forEach((listener) => listener());
}

export function getModoApp(): ModoApp {
  return currentModo;
}

/** Troca o modo na hora, salva no aparelho e avisa quem escuta. */
export function setModoApp(modo: ModoApp): void {
  if (modo === currentModo) return;
  currentModo = modo;
  salvarModoApp(modo);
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
    if (event.key === MODO_APP_STORAGE_KEY) {
      currentModo = lerModoApp();
      notifyListeners();
    }
  };
  window.addEventListener('storage', handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', handleStorage);
  };
}

function getSnapshot(): ModoApp {
  return currentModo;
}

function getServerSnapshot(): ModoApp {
  return 'simples';
}

/**
 * Hook global do modo do app: modo atual e troca que vale na hora
 * para o aplicativo inteiro e fica salva neste aparelho. Neste lote
 * nenhuma tela lê o hook ainda; o botão entra no lote 2.
 */
export function useModoApp(): {
  modo: ModoApp;
  setModo: (modo: ModoApp) => void;
} {
  const modo = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const setModo = useCallback((next: ModoApp) => {
    setModoApp(next);
  }, []);
  return { modo, setModo };
}
