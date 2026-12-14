/**
 * Progresso e favoritos de leitura da Biblioteca, guardados só no
 * aparelho (sem conta e sem sincronização, como o restante do app).
 */

export const BIBLIOTECA_LEITURA_STORAGE_KEY = 'dalet_biblioteca_leitura_v1';

export interface BibliotecaProgressoItem {
  /** 0..1 da rolagem da página de leitura. */
  progresso: number;
  favorito: boolean;
  /** Última abertura (ms), para ordenar "Continuar lendo". */
  atualizadoEm: number;
}

export type BibliotecaProgressoMapa = Record<string, BibliotecaProgressoItem>;

function lerMapa(): BibliotecaProgressoMapa {
  try {
    const bruto = window.localStorage.getItem(BIBLIOTECA_LEITURA_STORAGE_KEY);
    if (!bruto) return {};
    const parsed = JSON.parse(bruto) as unknown;
    if (!parsed || typeof parsed !== 'object') return {};
    const mapa: BibliotecaProgressoMapa = {};
    for (const [id, valor] of Object.entries(parsed as Record<string, unknown>)) {
      if (!valor || typeof valor !== 'object') continue;
      const v = valor as Partial<BibliotecaProgressoItem>;
      mapa[id] = {
        progresso:
          typeof v.progresso === 'number'
            ? Math.min(1, Math.max(0, v.progresso))
            : 0,
        favorito: v.favorito === true,
        atualizadoEm: typeof v.atualizadoEm === 'number' ? v.atualizadoEm : 0,
      };
    }
    return mapa;
  } catch {
    return {};
  }
}

function gravarMapa(mapa: BibliotecaProgressoMapa): void {
  try {
    window.localStorage.setItem(
      BIBLIOTECA_LEITURA_STORAGE_KEY,
      JSON.stringify(mapa),
    );
  } catch {
    // Aparelho sem espaço ou modo privado: a leitura continua sem salvar.
  }
}

export function carregarProgressoBiblioteca(): BibliotecaProgressoMapa {
  return lerMapa();
}

export function salvarProgressoItem(
  mapa: BibliotecaProgressoMapa,
  itemId: string,
  progresso: number,
): BibliotecaProgressoMapa {
  const atual = mapa[itemId] ?? { progresso: 0, favorito: false, atualizadoEm: 0 };
  const proximo: BibliotecaProgressoMapa = {
    ...mapa,
    [itemId]: {
      ...atual,
      progresso: Math.min(1, Math.max(0, progresso)),
      atualizadoEm: Date.now(),
    },
  };
  gravarMapa(proximo);
  return proximo;
}

export function alternarFavoritoItem(
  mapa: BibliotecaProgressoMapa,
  itemId: string,
): BibliotecaProgressoMapa {
  const atual = mapa[itemId] ?? { progresso: 0, favorito: false, atualizadoEm: 0 };
  const proximo: BibliotecaProgressoMapa = {
    ...mapa,
    [itemId]: { ...atual, favorito: !atual.favorito, atualizadoEm: Date.now() },
  };
  gravarMapa(proximo);
  return proximo;
}

/** Começado e não terminado (com folga para o fim da rolagem). */
export function estaComecado(item: BibliotecaProgressoItem | undefined): boolean {
  return !!item && item.progresso > 0.02 && item.progresso < 0.98;
}

export function estaTerminado(item: BibliotecaProgressoItem | undefined): boolean {
  return !!item && item.progresso >= 0.98;
}
