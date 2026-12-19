/**
 * Retorno exato das revistas ao Leitor (DALET | GENEALOGIAS,
 * lote 1, 19 dez 2026): ao ir ao texto completo, a revista
 * guarda publicação, capítulo/seção, rolagem, árvore e
 * personagem; o botão de retorno continua visível no Leitor e
 * a página restaura o ponto ao voltar. Só nesta sessão.
 */

export type ModuloRevista = 'genealogias-biblicas' | 'tabernaculo-templo';

export interface RetornoRevista {
  moduleId: ModuloRevista;
  rotulo: string;
  scrollTop: number;
  estado?: Record<string, unknown>;
  pendente: true;
  criadoEm: number;
}

const CHAVE_RETORNO = 'dalet-retorno-revista-v1';

export function guardarRetornoRevista(
  moduleId: ModuloRevista,
  rotulo: string,
  estado?: Record<string, unknown>,
): void {
  try {
    const retorno: RetornoRevista = {
      moduleId,
      rotulo,
      scrollTop: document.getElementById('dalet-workspace')?.scrollTop ?? 0,
      estado,
      pendente: true,
      criadoEm: Date.now(),
    };
    window.sessionStorage.setItem(CHAVE_RETORNO, JSON.stringify(retorno));
  } catch {
    /* sem armazenamento, o voltar do aplicativo continua valendo */
  }
}

export function lerRetornoRevista(): RetornoRevista | null {
  try {
    const bruto = window.sessionStorage.getItem(CHAVE_RETORNO);
    if (!bruto) return null;
    const retorno = JSON.parse(bruto) as Partial<RetornoRevista>;
    if (
      (retorno.moduleId !== 'genealogias-biblicas' &&
        retorno.moduleId !== 'tabernaculo-templo') ||
      typeof retorno.rotulo !== 'string' ||
      typeof retorno.scrollTop !== 'number' ||
      retorno.pendente !== true
    ) {
      return null;
    }
    return retorno as RetornoRevista;
  } catch {
    return null;
  }
}

export function consumirRetornoRevista(
  moduleId: ModuloRevista,
): RetornoRevista | null {
  const retorno = lerRetornoRevista();
  if (!retorno || retorno.moduleId !== moduleId) return null;
  try {
    window.sessionStorage.removeItem(CHAVE_RETORNO);
  } catch {
    /* a restauração abaixo continua valendo nesta tela */
  }
  return retorno;
}

export function limparRetornoRevista(): void {
  try {
    window.sessionStorage.removeItem(CHAVE_RETORNO);
  } catch {
    /* nada a limpar sem armazenamento */
  }
}

/** Estado vivo da revista, lido pelo adaptador ao ir ao Leitor. */
export function guardarEstadoRevista(
  chave: string,
  estado: Record<string, unknown>,
): void {
  try {
    window.sessionStorage.setItem(chave, JSON.stringify(estado));
  } catch {
    /* a escolha continua na tela mesmo sem guardar */
  }
}

export function lerEstadoRevista(
  chave: string,
): Record<string, unknown> | undefined {
  try {
    const bruto = window.sessionStorage.getItem(chave);
    if (!bruto) return undefined;
    const estado = JSON.parse(bruto) as unknown;
    return estado && typeof estado === 'object'
      ? (estado as Record<string, unknown>)
      : undefined;
  } catch {
    return undefined;
  }
}
