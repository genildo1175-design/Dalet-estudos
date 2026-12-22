/**
 * Fileira horizontal (carrossel) da Biblioteca: prateleiras da aba
 * Ler e "Continuar lendo" usam este componente único.
 *
 * - Rodinha do mouse: a roda vertical rola a fileira de lado só
 *   enquanto houver para onde ir; nas pontas o evento não é
 *   consumido e a página volta a rolar (sem prender). A decisão
 *   mora em `fileiraCarrosselLogica.ts`, testável sem navegador.
 * - Trackpad de lado continua nativo (a lógica não consome o
 *   eixo horizontal dominante) e o toque/arraste também: nada de
 *   gesto próprio, é o overflow-x de sempre.
 * - Teclado: a fileira recebe foco (anel visível) e as setas
 *   esquerda/direita rolam; Home/End vão às pontas.
 * - Botões anterior/próximo discretos aparecem ao passar o mouse
 *   ou com foco dentro da fileira, só quando há para onde ir.
 * - Movimento reduzido: botões e teclado rolam sem animação; a
 *   rodinha anda 1:1 com o giro, sem suavização forçada.
 * - Nenhum scrollIntoView aqui: rolar a fileira nunca move a
 *   página (correção do sumário de 22 dez 2026 não se repete).
 */
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { DaletIcon } from '../ui/DaletIcons';
import { decisaoRodaFileira } from './fileiraCarrosselLogica';

interface FileiraCarrosselProps {
  /** Nome da fileira para leitor de tela e botões (ex.: título da prateleira). */
  rotulo: string;
  /** Margens externas da fileira (ex.: -mx-4 sm:mx-0), como antes. */
  className?: string;
  children: ReactNode;
}

const FOLGA_PONTA = 1;

export function FileiraCarrossel({
  rotulo,
  className = '',
  children,
}: FileiraCarrosselProps) {
  const fileiraRef = useRef<HTMLDivElement>(null);
  const [podeVoltar, setPodeVoltar] = useState(false);
  const [podeAvancar, setPodeAvancar] = useState(false);

  const medirPontas = useCallback(() => {
    const fileira = fileiraRef.current;
    if (!fileira) return;
    const maximo = fileira.scrollWidth - fileira.clientWidth;
    setPodeVoltar(fileira.scrollLeft > FOLGA_PONTA);
    setPodeAvancar(fileira.scrollLeft < maximo - FOLGA_PONTA);
  }, []);

  // Rodinha: listener não-passivo para poder preventDefault só
  // quando a fileira consome o giro. Fora disso, o evento segue
  // para a página como sempre seguiu.
  useEffect(() => {
    const fileira = fileiraRef.current;
    if (!fileira) return;
    let restaurarSnap: number | undefined;
    const aoRodar = (evento: WheelEvent) => {
      const decisao = decisaoRodaFileira(
        {
          scrollLeft: fileira.scrollLeft,
          scrollWidth: fileira.scrollWidth,
          clientWidth: fileira.clientWidth,
        },
        evento,
      );
      if (!decisao.consumir) return;
      evento.preventDefault();
      // O encaixe (scroll-snap) dos cartões puxaria giros curtos
      // de volta e a fileira pareceria travada: desliga durante o
      // giro e religa quando a rodinha para.
      fileira.style.scrollSnapType = 'none';
      window.clearTimeout(restaurarSnap);
      restaurarSnap = window.setTimeout(() => {
        fileira.style.scrollSnapType = '';
      }, 200);
      fileira.scrollLeft += decisao.deslocamento;
    };
    fileira.addEventListener('wheel', aoRodar, { passive: false });
    return () => {
      fileira.removeEventListener('wheel', aoRodar);
      window.clearTimeout(restaurarSnap);
    };
  }, []);

  // Botões só existem quando há excedente: medir ao montar, ao
  // redimensionar e quando os cartões mudam.
  useEffect(() => {
    medirPontas();
    const fileira = fileiraRef.current;
    if (!fileira || typeof ResizeObserver === 'undefined') return;
    const observador = new ResizeObserver(medirPontas);
    observador.observe(fileira);
    return () => observador.disconnect();
  }, [medirPontas, children]);

  const rolar = (direcao: 1 | -1) => {
    const fileira = fileiraRef.current;
    if (!fileira) return;
    const movimentoReduzido = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    fileira.scrollBy({
      left: direcao * fileira.clientWidth * 0.8,
      behavior: movimentoReduzido ? 'auto' : 'smooth',
    });
  };

  const aoTeclar = (evento: React.KeyboardEvent<HTMLDivElement>) => {
    const fileira = fileiraRef.current;
    if (!fileira) return;
    const movimentoReduzido = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const comportamento = movimentoReduzido ? 'auto' : 'smooth';
    if (evento.key === 'ArrowRight' || evento.key === 'ArrowLeft') {
      evento.preventDefault();
      fileira.scrollBy({
        left: (evento.key === 'ArrowRight' ? 1 : -1) * fileira.clientWidth * 0.8,
        behavior: comportamento,
      });
    } else if (evento.key === 'Home' || evento.key === 'End') {
      evento.preventDefault();
      fileira.scrollTo({
        left: evento.key === 'Home' ? 0 : fileira.scrollWidth,
        behavior: comportamento,
      });
    }
  };

  const classeBotao =
    'absolute top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-[var(--dalet-surface)] text-[var(--dalet-olive-950)] opacity-0 shadow-md ring-1 ring-[var(--dalet-border)] transition-opacity pointer-events-none group-hover/carrossel:pointer-events-auto group-hover/carrossel:opacity-100 group-focus-within/carrossel:pointer-events-auto group-focus-within/carrossel:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]';

  return (
    <div className={`group/carrossel relative min-w-0 max-w-full ${className}`}>
      <div
        ref={fileiraRef}
        role="group"
        aria-label={rotulo}
        tabIndex={0}
        onScroll={medirPontas}
        onKeyDown={aoTeclar}
        className="dalet-prateleira-fileira flex max-w-full gap-4 overflow-x-auto px-4 pb-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--dalet-gold-600)] sm:px-0"
      >
        {children}
      </div>
      {podeVoltar ? (
        <button
          type="button"
          aria-label={`Voltar em ${rotulo}`}
          onClick={() => rolar(-1)}
          className={`${classeBotao} left-1`}
        >
          <DaletIcon name="chevron-left" size={20} />
        </button>
      ) : null}
      {podeAvancar ? (
        <button
          type="button"
          aria-label={`Avançar em ${rotulo}`}
          onClick={() => rolar(1)}
          className={`${classeBotao} right-1`}
        >
          <DaletIcon name="chevron-right" size={20} />
        </button>
      ) : null}
    </div>
  );
}
