/**
 * Balão ancorado preso à tela (print de Genildo no celular,
 * 17 dez 2026).
 *
 * O seletor de cor ancorava com `absolute right-0` no botão da
 * paleta. No celular o botão fica no meio do cabeçalho (expandir e
 * fechar vêm depois), então o balão crescia para a esquerda e
 * estourava a tela: título e primeira coluna cortados. A mesma
 * causa valia para os menus do Workspace ancorados à direita.
 *
 * Correção na causa: o balão abre em portal no corpo da página,
 * com posição fixa calculada da âncora e presa às bordas da tela
 * (margem de 8px), largura no máximo a da tela menos as margens e
 * altura máxima com rolagem interna. Portal também livra o balão
 * do corte (`overflow-hidden`) e de qualquer `transform` do painel
 * que o contém. As variáveis de cor do painel são copiadas da
 * âncora, para o balão continuar na cor do painel dele.
 */
import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type RefObject,
} from 'react';

export interface BalaoAncoraEntrada {
  /** Borda direita do botão que abre o balão, na tela. */
  ancoraDireita: number;
  /** Borda inferior do botão que abre o balão, na tela. */
  ancoraBaixo: number;
  /** Largura que o balão quer ter. */
  larguraDesejada: number;
  larguraTela: number;
  alturaTela: number;
  margem?: number;
  deslocamento?: number;
}

export interface BalaoAncoraPosicao {
  left: number;
  top: number;
  width: number;
  maxHeight: number;
}

/**
 * Posição do balão presa à tela: alinhado à direita da âncora
 * quando cabe, empurrado para dentro quando estouraria qualquer
 * lado, nunca mais largo que a tela menos as margens.
 */
export function posicaoBalaoAncora(
  entrada: BalaoAncoraEntrada,
): BalaoAncoraPosicao {
  const margem = entrada.margem ?? 8;
  const deslocamento = entrada.deslocamento ?? 4;
  const width = Math.max(
    0,
    Math.min(entrada.larguraDesejada, entrada.larguraTela - margem * 2),
  );
  const left = Math.min(
    Math.max(entrada.ancoraDireita - width, margem),
    Math.max(margem, entrada.larguraTela - width - margem),
  );
  let top = entrada.ancoraBaixo + deslocamento;
  let maxHeight = entrada.alturaTela - top - margem;
  if (maxHeight < 200) {
    // Âncora baixa demais: o balão ocupa a altura útil e rola por
    // dentro, em vez de sair por baixo da tela.
    top = margem;
    maxHeight = entrada.alturaTela - margem * 2;
  }
  return { left, top, width, maxHeight: Math.max(0, maxHeight) };
}

/** Variáveis --dalet-* vigentes na âncora (cor do painel inclusa). */
function variaveisDoPainel(ancora: HTMLElement): CSSProperties {
  const computado = getComputedStyle(ancora);
  const vars: Record<string, string> = {};
  for (let i = 0; i < computado.length; i += 1) {
    const nome = computado[i];
    if (nome.startsWith('--dalet-')) {
      vars[nome] = computado.getPropertyValue(nome);
    }
  }
  return vars as CSSProperties;
}

export interface BalaoAncora {
  anchorRef: RefObject<HTMLDivElement | null>;
  popoverRef: RefObject<HTMLDivElement | null>;
  /** Estilo do balão em portal; escondido até medir a âncora. */
  style: CSSProperties;
  /** Verdadeiro se o alvo está no botão ou dentro do balão. */
  contem: (alvo: Node | null) => boolean;
}

/**
 * Mede a âncora e o balão ao abrir (e ao girar/redimensionar a
 * tela ou rolar a página) e devolve a posição fixa presa à tela.
 * A largura desejada é a que o balão mede com o teto da tela já
 * aplicado pela classe dele (`max-w-[calc(100vw-16px)]`).
 */
export function useBalaoAncora(
  open: boolean,
  deslocamento = 4,
): BalaoAncora {
  const anchorRef = useRef<HTMLDivElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const [style, setStyle] = useState<CSSProperties>({
    position: 'fixed',
    left: 8,
    top: 8,
    visibility: 'hidden',
  });

  const medir = useCallback(() => {
    const ancora = anchorRef.current;
    const balao = popoverRef.current;
    if (!ancora || !balao) return;
    const retangulo = ancora.getBoundingClientRect();
    // Largura natural do conteúdo, sem o teto da medição anterior.
    balao.style.width = '';
    const larguraDesejada = balao.offsetWidth;
    const posicao = posicaoBalaoAncora({
      ancoraDireita: retangulo.right,
      ancoraBaixo: retangulo.bottom,
      larguraDesejada,
      larguraTela: window.innerWidth,
      alturaTela: window.innerHeight,
      deslocamento,
    });
    setStyle({
      ...variaveisDoPainel(ancora),
      position: 'fixed',
      left: posicao.left,
      top: posicao.top,
      width: posicao.width,
      maxHeight: posicao.maxHeight,
      overflowY: 'auto',
      visibility: 'visible',
    });
  }, [deslocamento]);

  useLayoutEffect(() => {
    if (!open) {
      setStyle({ position: 'fixed', left: 8, top: 8, visibility: 'hidden' });
      return;
    }
    medir();
    window.addEventListener('resize', medir);
    window.addEventListener('scroll', medir, true);
    return () => {
      window.removeEventListener('resize', medir);
      window.removeEventListener('scroll', medir, true);
    };
  }, [open, medir]);

  const contem = useCallback(
    (alvo: Node | null) =>
      Boolean(
        alvo &&
          (anchorRef.current?.contains(alvo) ||
            popoverRef.current?.contains(alvo)),
      ),
    [],
  );

  return { anchorRef, popoverRef, style, contem };
}
