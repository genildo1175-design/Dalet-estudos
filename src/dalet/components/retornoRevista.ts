/**
 * Retorno exato das revistas ao Leitor (DALET | GENEALOGIAS,
 * lote 1, 19 dez 2026): ao ir ao texto completo, a revista
 * guarda publicação, capítulo/seção, rolagem, árvore e
 * personagem; o botão de retorno continua visível no Leitor e
 * a página restaura o ponto ao voltar. Só nesta sessão.
 */

export type ModuloRevista =
  | 'genealogias-biblicas'
  | 'tabernaculo-templo'
  | 'calendario-festas'
  | 'dicionario-nomes'
  | 'centro-estudos'
  | 'escatologia'
  | 'simbolismo-tipologia'
  | 'devocional'
  | 'central-oracao'
  | 'dicionario-strong';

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
        retorno.moduleId !== 'tabernaculo-templo' &&
        retorno.moduleId !== 'calendario-festas' &&
        retorno.moduleId !== 'dicionario-nomes' &&
        retorno.moduleId !== 'centro-estudos' &&
        retorno.moduleId !== 'escatologia' &&
        retorno.moduleId !== 'simbolismo-tipologia' &&
        retorno.moduleId !== 'devocional' &&
        retorno.moduleId !== 'central-oracao' &&
        retorno.moduleId !== 'dicionario-strong') ||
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

/**
 * Pilha de pontos de leitura dentro da revista (pedido de
 * Genildo, 19 dez 2026): ao clicar em algo do texto e a página
 * saltar para outro ponto, o ponto exato anterior fica guardado;
 * o botão ao lado da seta de topo volta exatamente para onde ele
 * estava, passo a passo quando houve mais de um salto. Só nesta
 * sessão, uma pilha por revista, sem duplicar o retorno exato da
 * janela flutuante do versículo nem o retorno do Leitor.
 */

export interface PontoLeitura {
  scrollTop: number;
  estado?: Record<string, unknown>;
  criadoEm: number;
}

const MAXIMO_PONTOS = 20;

function chavePontos(moduleId: ModuloRevista): string {
  return `dalet-pontos-leitura-${moduleId}-v1`;
}

export function lerPilhaPontos(moduleId: ModuloRevista): PontoLeitura[] {
  try {
    const bruto = window.sessionStorage.getItem(chavePontos(moduleId));
    if (!bruto) return [];
    const lista = JSON.parse(bruto) as unknown;
    if (!Array.isArray(lista)) return [];
    return lista.filter(
      (item): item is PontoLeitura =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as PontoLeitura).scrollTop === 'number',
    );
  } catch {
    return [];
  }
}

function gravarPilhaPontos(
  moduleId: ModuloRevista,
  pilha: PontoLeitura[],
): void {
  try {
    window.sessionStorage.setItem(
      chavePontos(moduleId),
      JSON.stringify(pilha.slice(-MAXIMO_PONTOS)),
    );
  } catch {
    /* sem armazenamento, a pilha continua na tela */
  }
}

export function empilharPontoLeitura(
  moduleId: ModuloRevista,
  ponto: PontoLeitura,
): PontoLeitura[] {
  const pilha = lerPilhaPontos(moduleId);
  const ultimo = pilha[pilha.length - 1];
  if (
    ultimo &&
    Math.abs(ultimo.scrollTop - ponto.scrollTop) < 4 &&
    JSON.stringify(ultimo.estado ?? null) ===
      JSON.stringify(ponto.estado ?? null)
  ) {
    return pilha;
  }
  const nova = [...pilha, ponto].slice(-MAXIMO_PONTOS);
  gravarPilhaPontos(moduleId, nova);
  return nova;
}

export function desempilharPontoLeitura(
  moduleId: ModuloRevista,
): { ponto: PontoLeitura | null; pilha: PontoLeitura[] } {
  const pilha = lerPilhaPontos(moduleId);
  const ponto = pilha[pilha.length - 1] ?? null;
  const nova = pilha.slice(0, -1);
  gravarPilhaPontos(moduleId, nova);
  return { ponto, pilha: nova };
}

/**
 * Rolagem das revistas (correção das observações do lote 8 dos
 * Tempos de Deus, 19 dez 2026): quem rola é sempre a área
 * central (#dalet-workspace) e o movimento respeita
 * prefers-reduced-motion. Só navegação: nenhuma chave nem
 * valor guardado muda.
 */

export function comportamentoRolagemRevista(): ScrollBehavior {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ? 'auto'
    : 'smooth';
}

/**
 * Rola até o início de uma âncora da revista (ex.: o sumário da
 * publicação escolhida no card). Espera dois quadros para a
 * troca de publicação já estar desenhada; a margem de rolagem
 * da âncora (scroll-mt-20) deixa o título abaixo da barra fixa.
 */
export function rolarParaAncoraRevista(id: string): void {
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      document
        .getElementById(id)
        ?.scrollIntoView({
          behavior: comportamentoRolagemRevista(),
          block: 'start',
        });
    }),
  );
}

let retornoExatoEmCurso = 0;

/**
 * Volta ao ponto exato guardado (botão ↩ e retorno do Leitor).
 * Uma rolagem só até o scrollTop guardado não basta: restaurar
 * a publicação troca o artigo (inclusive o carregamento sob
 * demanda) e recarrega listas, então a altura da página muda
 * depois da rolagem — a posição era cortada pelo fim da página
 * ainda curta ou deslocada pelo assentamento do conteúdo, e a
 * volta parava um pouco acima do ponto. Aqui a posição é
 * reaplicada quadro a quadro até a altura assentar, com a
 * ancoragem de rolagem do navegador desligada só durante a
 * volta; qualquer gesto de rolagem do usuário cancela a
 * correção na hora e devolve o controle a ele.
 */
export function rolarParaPontoExatoRevista(
  scrollTop: number,
  opcoes?: { suave?: boolean },
): void {
  const area = document.getElementById('dalet-workspace');
  if (!area) return;
  const curso = ++retornoExatoEmCurso;
  const suave =
    opcoes?.suave === true && comportamentoRolagemRevista() === 'smooth';
  const ancoragemAnterior = area.style.overflowAnchor;
  area.style.overflowAnchor = 'none';

  let cancelado = false;
  const cancelar = () => {
    cancelado = true;
  };
  const gestos: (keyof WindowEventMap)[] = [
    'wheel',
    'touchstart',
    'pointerdown',
    'keydown',
  ];
  gestos.forEach((gesto) =>
    window.addEventListener(gesto, cancelar, { passive: true }),
  );
  const encerrar = () => {
    gestos.forEach((gesto) => window.removeEventListener(gesto, cancelar));
    if (curso === retornoExatoEmCurso) {
      area.style.overflowAnchor = ancoragemAnterior;
    }
  };

  // Um quadro para o estado restaurado desenhar antes de rolar.
  requestAnimationFrame(() => {
    if (cancelado || curso !== retornoExatoEmCurso) {
      encerrar();
      return;
    }
    if (suave) {
      area.scrollTo({ top: scrollTop, behavior: 'smooth' });
    } else {
      area.scrollTop = scrollTop;
    }

    const inicio = performance.now();
    let faseSuave = suave;
    let ultimoScrollTop = area.scrollTop;
    let quadrosParado = 0;
    let ultimaAltura = area.scrollHeight;
    let quadrosEstavel = 0;

    const passo = () => {
      if (cancelado || curso !== retornoExatoEmCurso) {
        encerrar();
        return;
      }
      const decorrido = performance.now() - inicio;
      if (faseSuave) {
        // Espera a animação chegar (ou parar, se a página ainda
        // curta cortou o destino) antes de corrigir.
        quadrosParado =
          Math.abs(area.scrollTop - ultimoScrollTop) < 0.5
            ? quadrosParado + 1
            : 0;
        ultimoScrollTop = area.scrollTop;
        if (
          Math.abs(area.scrollTop - scrollTop) <= 1 ||
          quadrosParado >= 4 ||
          decorrido > 1400
        ) {
          faseSuave = false;
        }
      } else {
        if (Math.abs(area.scrollTop - scrollTop) > 0.5) {
          area.scrollTop = scrollTop;
        }
        quadrosEstavel =
          area.scrollHeight === ultimaAltura ? quadrosEstavel + 1 : 0;
        ultimaAltura = area.scrollHeight;
        const noPonto = Math.abs(area.scrollTop - scrollTop) <= 0.5;
        if ((noPonto && quadrosEstavel >= 18) || decorrido > 3500) {
          encerrar();
          return;
        }
      }
      requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  });
}
