/**
 * Opção do usuário salva neste aparelho (regra de Genildo, 17 dez
 * 2026: uma vez mudada qualquer opção, ao reiniciar continua da
 * mesma forma que o usuário deixou, só mudando quando ele mudar).
 *
 * Mesmo uso de `useState`, mas o valor inicial vem do
 * localStorage (saneado) e toda mudança grava na hora. Sem escolha
 * salva, vale o padrão de quem chamou — nada muda para quem nunca
 * mexeu. Estado passageiro (navegação, busca digitada, cartão
 * expandido) NÃO usa isto: continua só na sessão.
 */
import {
  useState,
  type Dispatch,
  type SetStateAction,
} from 'react';

export function loadPersistedValue<T>(
  key: string,
  fallback: T,
  sanitize?: (raw: unknown) => T | undefined,
): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed: unknown = JSON.parse(raw);
    if (sanitize) return sanitize(parsed) ?? fallback;
    return parsed as T;
  } catch {
    return fallback;
  }
}

export function persistValue<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Armazenamento indisponível: a escolha vale só nesta sessão.
  }
}

export function usePersistedState<T>(
  key: string,
  fallback: T,
  sanitize?: (raw: unknown) => T | undefined,
): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValueState] = useState<T>(() =>
    loadPersistedValue(key, fallback, sanitize),
  );
  const setValue: Dispatch<SetStateAction<T>> = (action) => {
    setValueState((prev) => {
      const next =
        typeof action === 'function'
          ? (action as (value: T) => T)(prev)
          : action;
      persistValue(key, next);
      return next;
    });
  };
  return [value, setValue];
}

/** Saneador de escolha entre valores conhecidos (seletores/abas). */
export function oneOf<T extends string>(
  options: readonly T[],
): (raw: unknown) => T | undefined {
  return (raw) =>
    typeof raw === 'string' && options.includes(raw as T)
      ? (raw as T)
      : undefined;
}

export function booleanValue(raw: unknown): boolean | undefined {
  return typeof raw === 'boolean' ? raw : undefined;
}

export function stringArrayValue(raw: unknown): string[] | undefined {
  return Array.isArray(raw) && raw.every((item) => typeof item === 'string')
    ? (raw as string[])
    : undefined;
}
