import { useCallback, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { ERAS } from './dados';
import { FUNDO_TEMPO, focoDoEvento, imagemDoEvento } from './imagens';
import { rotuloDataEvento } from './motor';
import type { EventoTempo } from './contracts';

/**
 * Perspectiva da Linha do Tempo (desenho de Genildo, 18 dez 2026):
 * ao fundo, a cena dourada dele sem os dizeres, com overlay escuro;
 * sobre ela, a linha dourada vem do horizonte à direita e sai pela
 * esquerda. O movimento é contínuo e lento, com controle de
 * velocidade na tela (− e +, escolha persistida) e pausar/continuar:
 * um card bem pequenininho aparece no canto direito, lá atrás,
 * cresce girando até o meio — card principal menor e retangular
 * largo (metade da área do desenho anterior, proporção 16:10),
 * pegando a linha mais embaixo — e depois diminui girando por trás
 * e sai pela esquerda. Só três cards na tela por vez: entrando à
 * direita atrás, principal no meio, saindo à esquerda atrás.
 * Card enxuto: só a imagem, o título do assunto e a data. Ao
 * tocar/clicar num card ou abrir os detalhes, o movimento pausa
 * para ele ler; fechar retoma. Arrastar com o dedo funciona e não
 * briga com o movimento. Movimento reduzido: sem movimento
 * contínuo, só manual.
 *
 * Tela cheia de verdade: a cena ocupa o viewport inteiro (fundo,
 * linha e cards proporcionais) e o assunto aberto é desenhado
 * DENTRO do elemento em tela cheia (sobreposicao), para os
 * detalhes aparecerem por cima, sem apresentar o card duas vezes.
 */
export interface PerspectivaTempoProps {
  eventos: EventoTempo[];
  indice: number;
  onIndice: (indice: number) => void;
  /** Clique no card principal abre o assunto completo. */
  onAbrirEvento: (evento: EventoTempo) => void;
  /** Assunto aberto: pausa o movimento enquanto ele lê. */
  pausadoExterno?: boolean;
  /** Assunto aberto desenhado dentro da cena (vale na tela cheia). */
  sobreposicao?: ReactNode;
}

const CHAVE_VELOCIDADE = 'dalet-linha-tempo-velocidade-v1';
const VELOCIDADES = [0.5, 1, 1.5, 2];
/** Um card por vez, lento: 9 segundos por card na velocidade 1x. */
const MS_POR_CARD = 9000;

function lerVelocidadeSalva(): number {
  try {
    const salvo = Number(window.localStorage.getItem(CHAVE_VELOCIDADE));
    return VELOCIDADES.includes(salvo) ? salvo : 1;
  } catch {
    return 1;
  }
}

function movimentoReduzido(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/** Diferença circular mais curta entre o evento e a posição atual. */
function deltaCircular(i: number, posicao: number, total: number): number {
  let delta = (i - posicao) % total;
  if (delta > total / 2) delta -= total;
  if (delta < -total / 2) delta += total;
  return delta;
}

interface Quadro {
  x: number; // fração de min(38vw, 300px)
  y: number; // % da altura do card
  escala: number;
  giro: number; // rotateY em graus
  opacidade: number;
}

/**
 * O giro de três cards: pequenininho no canto direito lá atrás,
 * crescendo até o meio, diminuindo girando por trás e saindo pela
 * esquerda. Quadros-chave interpolados pela posição contínua.
 */
const QUADROS: Array<[number, Quadro]> = [
  [-1.5, { x: -1.25, y: 2, escala: 0.34, giro: 68, opacidade: 0 }],
  [-1, { x: -0.92, y: -6, escala: 0.52, giro: 52, opacidade: 0.62 }],
  [0, { x: 0, y: 0, escala: 1, giro: 0, opacidade: 1 }],
  [1, { x: 0.95, y: -46, escala: 0.3, giro: -58, opacidade: 0.88 }],
  [1.5, { x: 1.2, y: -72, escala: 0.18, giro: -72, opacidade: 0 }],
];

function quadroEm(delta: number): Quadro {
  for (let k = 0; k < QUADROS.length - 1; k += 1) {
    const [d0, q0] = QUADROS[k];
    const [d1, q1] = QUADROS[k + 1];
    if (delta >= d0 && delta <= d1) {
      const t = (delta - d0) / (d1 - d0);
      const suave = t * t * (3 - 2 * t);
      return {
        x: q0.x + (q1.x - q0.x) * suave,
        y: q0.y + (q1.y - q0.y) * suave,
        escala: q0.escala + (q1.escala - q0.escala) * suave,
        giro: q0.giro + (q1.giro - q0.giro) * suave,
        opacidade: q0.opacidade + (q1.opacidade - q0.opacidade) * suave,
      };
    }
  }
  return QUADROS[delta < 0 ? 0 : QUADROS.length - 1][1];
}

export function PerspectivaTempo({
  eventos,
  indice,
  onIndice,
  onAbrirEvento,
  pausadoExterno = false,
  sobreposicao,
}: PerspectivaTempoProps) {
  const total = eventos.length;
  const [posicao, setPosicao] = useState(indice);
  const [tocando, setTocando] = useState(() => !movimentoReduzido());
  const [velocidade, setVelocidade] = useState<number>(() => lerVelocidadeSalva());
  const [expandido, setExpandido] = useState(false);
  const posicaoRef = useRef(indice);
  const ultimoIndiceRef = useRef(indice);
  const alvoRef = useRef<number | null>(null);
  const arrastoRef = useRef<{ x: number; posicao: number; moveu: boolean } | null>(
    null,
  );
  const cliqueSuprimidoRef = useRef(0);
  const cenaRef = useRef<HTMLDivElement | null>(null);

  const aplicarPosicao = useCallback(
    (nova: number) => {
      if (total === 0) return;
      const normalizada = ((nova % total) + total) % total;
      posicaoRef.current = normalizada;
      setPosicao(normalizada);
      const arredondado = Math.round(normalizada) % total;
      if (arredondado !== ultimoIndiceRef.current) {
        ultimoIndiceRef.current = arredondado;
        onIndice(arredondado);
      }
    },
    [total, onIndice],
  );

  // Mudança vinda de fora (filtro, lista, busca): a cena acompanha.
  useEffect(() => {
    if (total === 0) return;
    if (indice === ultimoIndiceRef.current) return;
    ultimoIndiceRef.current = indice;
    alvoRef.current = null;
    posicaoRef.current = indice;
    setPosicao(indice);
  }, [indice, total]);

  // Movimento contínuo e lento, com a velocidade escolhida. Pausa
  // com o assunto aberto, arrastando, aba escondida ou movimento
  // reduzido; fechar o assunto retoma de onde parou.
  useEffect(() => {
    if (total <= 1 || pausadoExterno) return;
    if (movimentoReduzido()) return;
    let quadro = 0;
    let anterior = performance.now();
    const passo = (agora: number) => {
      const dt = Math.min(agora - anterior, 100);
      anterior = agora;
      if (!document.hidden && !arrastoRef.current) {
        if (alvoRef.current !== null) {
          const alvo = alvoRef.current;
          const diferenca = deltaCircular(alvo, posicaoRef.current, total);
          const avanco = (dt / 420) * Math.sign(diferenca);
          if (Math.abs(diferenca) <= Math.abs(avanco) || Math.abs(diferenca) < 0.002) {
            alvoRef.current = null;
            aplicarPosicao(alvo);
          } else {
            aplicarPosicao(posicaoRef.current + avanco);
          }
        } else if (tocando) {
          aplicarPosicao(
            posicaoRef.current + (dt / MS_POR_CARD) * velocidade,
          );
        }
      }
      quadro = requestAnimationFrame(passo);
    };
    quadro = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(quadro);
  }, [total, tocando, velocidade, pausadoExterno, aplicarPosicao]);

  const irPara = useCallback(
    (destino: number) => {
      if (total === 0) return;
      if (movimentoReduzido()) {
        aplicarPosicao(destino);
        return;
      }
      alvoRef.current = ((destino % total) + total) % total;
    },
    [total, aplicarPosicao],
  );

  const trocarVelocidade = useCallback((passo: number) => {
    setVelocidade((atual) => {
      const pos = VELOCIDADES.indexOf(atual);
      const nova =
        VELOCIDADES[Math.min(Math.max(pos + passo, 0), VELOCIDADES.length - 1)];
      try {
        window.localStorage.setItem(CHAVE_VELOCIDADE, String(nova));
      } catch {
        // Armazenamento restrito: a velocidade vale nesta sessão.
      }
      return nova;
    });
  }, []);

  // Leveza: só o card principal carrega já; o próximo é pré-carregado.
  const indiceAtual = total === 0 ? 0 : Math.round(posicao) % total;
  useEffect(() => {
    const proximo = eventos[(indiceAtual + 1) % Math.max(total, 1)];
    if (!proximo) return;
    const img = new Image();
    img.src = imagemDoEvento(proximo);
  }, [eventos, indiceAtual, total]);

  // Sair da tela cheia do navegador devolve a cena ao tamanho normal.
  useEffect(() => {
    const aoMudar = () => {
      if (!document.fullscreenElement) setExpandido(false);
    };
    document.addEventListener('fullscreenchange', aoMudar);
    return () => document.removeEventListener('fullscreenchange', aoMudar);
  }, []);

  const alternarTelaCheia = useCallback(async () => {
    const cena = cenaRef.current;
    if (!cena) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        setExpandido(false);
        return;
      }
      if (cena.requestFullscreen) {
        await cena.requestFullscreen();
        setExpandido(true);
        return;
      }
      throw new Error('sem fullscreen');
    } catch {
      // Navegador sem fullscreen (ex.: alguns celulares): expande na
      // própria página, ocupando a tela toda, e o botão volta.
      setExpandido((valor) => !valor);
    }
  }, []);

  if (total === 0) {
    return (
      <p className="rounded-2xl border border-amber-100/30 bg-black/50 p-4 text-sm text-amber-50">
        Nenhum evento neste filtro. Limpe a busca ou escolha outra era.
      </p>
    );
  }

  // Só três cards na tela: entrando à direita, principal, saindo à
  // esquerda (os extremos do giro entram/saem com opacidade zero).
  const visiveis = eventos
    .map((evento, i) => ({ evento, i, delta: deltaCircular(i, posicao, total) }))
    .filter(({ delta }) => Math.abs(delta) < 1.5);

  const botaoControle = `flex min-h-[48px] items-center justify-center rounded-full px-3 text-sm font-bold ${
    expandido
      ? 'bg-white/10 text-amber-100'
      : 'border border-amber-100/40 bg-black/45 text-amber-50'
  }`;

  return (
    <div
      ref={cenaRef}
      className={
        expandido
          ? 'fixed inset-0 z-[90] flex h-[100dvh] w-full flex-col bg-[#171208]'
          : 'relative'
      }
      style={expandido ? { width: '100%', height: '100%' } : undefined}
    >
      <div
        className={`relative w-full overflow-hidden ${
          expandido
            ? 'min-h-0 flex-1'
            : 'h-[min(680px,calc(100dvh-190px))] min-h-[520px] rounded-3xl border border-amber-100/25'
        }`}
        style={{ perspective: '1200px' }}
        role="region"
        aria-label="Perspectiva da linha do tempo: os cards giram devagar da direita para a esquerda; arraste para o lado ou use as setas; toque no card principal para abrir o assunto"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') irPara(indiceAtual + 1);
          if (event.key === 'ArrowLeft') irPara(indiceAtual - 1);
        }}
        onTouchStart={(event) => {
          arrastoRef.current = {
            x: event.touches[0].clientX,
            posicao: posicaoRef.current,
            moveu: false,
          };
          alvoRef.current = null;
        }}
        onTouchMove={(event) => {
          const arrasto = arrastoRef.current;
          if (!arrasto) return;
          const dx = event.touches[0].clientX - arrasto.x;
          if (Math.abs(dx) > 8) arrasto.moveu = true;
          if (arrasto.moveu) aplicarPosicao(arrasto.posicao - dx / 190);
        }}
        onTouchEnd={() => {
          const arrasto = arrastoRef.current;
          arrastoRef.current = null;
          if (arrasto?.moveu) {
            cliqueSuprimidoRef.current = Date.now();
            irPara(Math.round(posicaoRef.current));
          }
        }}
      >
        {/* Fundo: a cena dourada de Genildo, sem os dizeres, com
            overlay um pouco mais escuro dando ênfase aos cards e
            aos dizeres, sem esconder a cena. Carrega uma vez. */}
        <img
          src={FUNDO_TEMPO}
          alt=""
          aria-hidden="true"
          loading="eager"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: '50% 42%' }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#171208]/86 via-[#171208]/58 to-[#171208]/92"
        />

        {/* A linha em perspectiva: nasce lá do fundo, no horizonte
            à direita, curva com profundidade até o meio da tela,
            mais embaixo, e sai pela esquerda, acompanhando o giro
            dos cards. Cada ponto brilhante é um card. */}
        <svg
          aria-hidden="true"
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 1000 600"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="dalet-linha-tempo" x1="100%" y1="0%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#f5d67b" stopOpacity="0.35" />
              <stop offset="30%" stopColor="#e9bc4f" stopOpacity="0.95" />
              <stop offset="52%" stopColor="#fff0bd" />
              <stop offset="100%" stopColor="#c9962e" stopOpacity="0.55" />
            </linearGradient>
            <radialGradient id="dalet-horizonte" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffe9a8" stopOpacity="0.95" />
              <stop offset="35%" stopColor="#f5c95c" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#f5c95c" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="945" cy="105" r="120" fill="url(#dalet-horizonte)" />
          <circle cx="945" cy="105" r="7" fill="#fff3cf" />
          <circle cx="945" cy="105" r="16" fill="none" stroke="#f5d67b" strokeOpacity="0.7" strokeWidth="2" />
          <path
            d="M 945 105 C 860 165, 735 270, 590 385 C 455 490, 220 535, -10 555"
            fill="none"
            stroke="#e9bc4f"
            strokeOpacity="0.35"
            strokeWidth="18"
            strokeLinecap="round"
          />
          <path
            d="M 945 105 C 860 165, 735 270, 590 385 C 455 490, 220 535, -10 555"
            fill="none"
            stroke="url(#dalet-linha-tempo)"
            strokeWidth="5"
            strokeLinecap="round"
          />
          {ERAS.map((era, i) => {
            const t = i / Math.max(ERAS.length - 1, 1);
            const x = 930 - t * 905;
            const y = 112 + Math.pow(t, 1.25) * 430;
            const r = 2.5 + t * 6;
            return (
              <g key={era.id}>
                <circle cx={x} cy={y} r={r * 2.6} fill="url(#dalet-horizonte)" />
                <circle
                  cx={x}
                  cy={y}
                  r={r}
                  fill="#fff3cf"
                  stroke={era.cor}
                  strokeWidth="2"
                  opacity={0.65 + t * 0.35}
                />
              </g>
            );
          })}
        </svg>

        <button
          type="button"
          onClick={alternarTelaCheia}
          aria-pressed={expandido}
          className="absolute right-3 top-3 z-40 flex min-h-[44px] items-center gap-2 rounded-full bg-black/60 px-4 text-sm font-bold text-amber-100 shadow-lg"
        >
          <span aria-hidden="true">{expandido ? '⤢' : '⛶'}</span>
          {expandido ? 'Sair da tela cheia' : 'Tela cheia'}
        </button>

        {visiveis.map(({ evento, i, delta }) => {
          const era = ERAS.find((e) => e.id === evento.eraId);
          const principal = Math.abs(delta) < 0.5;
          const quadro = quadroEm(delta);
          return (
            <article
              key={evento.id}
              aria-hidden={!principal}
              role={principal ? 'button' : undefined}
              tabIndex={principal ? 0 : -1}
              aria-label={
                principal
                  ? `${evento.titulo}, ${rotuloDataEvento(evento)}. Toque para abrir o assunto completo.`
                  : undefined
              }
              className="absolute inset-x-3 bottom-[9%] mx-auto flex aspect-[16/10] w-[min(88vw,420px)] max-w-[420px] cursor-pointer flex-col overflow-hidden rounded-3xl border bg-white shadow-2xl sm:inset-x-4"
              style={{
                transform: `translate3d(calc(min(38vw, 300px) * ${quadro.x.toFixed(3)}), ${quadro.y.toFixed(1)}%, 0) rotateY(${quadro.giro.toFixed(1)}deg) scale(${quadro.escala.toFixed(3)})`,
                transformOrigin: '50% 50%',
                opacity: quadro.opacidade,
                zIndex: 30 - Math.round(Math.abs(delta) * 10),
                borderColor: `${era?.cor ?? '#8a6d3b'}88`,
                pointerEvents: quadro.opacidade < 0.15 ? 'none' : 'auto',
                willChange: 'transform, opacity',
              }}
              onClick={() => {
                if (Date.now() - cliqueSuprimidoRef.current < 350) return;
                if (principal) onAbrirEvento(evento);
                else irPara(i);
              }}
              onKeyDown={(event) => {
                if (principal && (event.key === 'Enter' || event.key === ' ')) {
                  event.preventDefault();
                  onAbrirEvento(evento);
                }
              }}
            >
              {/* Card enxuto: só a imagem, o título e a data. */}
              <img
                src={imagemDoEvento(evento)}
                alt=""
                loading={principal ? 'eager' : 'lazy'}
                decoding="async"
                className="min-h-0 w-full flex-1 object-cover"
                style={{ objectPosition: focoDoEvento(evento) }}
              />
              <div className="min-w-0 shrink-0 px-4 py-2.5">
                <p
                  className="text-[11px] font-bold uppercase tracking-wide"
                  style={{ color: era?.cor ?? '#8a6d3b' }}
                >
                  {era?.titulo} · {rotuloDataEvento(evento)}
                </p>
                <h3 className="mt-0.5 text-base font-bold leading-snug text-stone-900 sm:text-lg">
                  {evento.titulo}
                </h3>
              </div>
            </article>
          );
        })}

        <p className="pointer-events-none absolute inset-x-0 bottom-3 z-40 text-center text-xs font-semibold text-amber-100/90">
          Toque no card para abrir o assunto
        </p>
      </div>

      {/* Controles do giro: anterior/próximo, pausar/continuar e
          velocidade com − e +, escolha persistida. */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2 ${
          expandido ? 'bg-[#171208] px-3 py-2' : 'mt-3'
        }`}
      >
        <button
          type="button"
          aria-label="Evento anterior"
          onClick={() => irPara(indiceAtual - 1)}
          className={botaoControle}
        >
          ← Anterior
        </button>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-pressed={!tocando}
            aria-label={tocando ? 'Pausar o movimento' : 'Continuar o movimento'}
            onClick={() => setTocando(!tocando)}
            className={`${botaoControle} min-w-[48px]`}
          >
            {tocando ? '❚❚' : '▶'}
          </button>
          <button
            type="button"
            aria-label="Diminuir velocidade"
            disabled={velocidade <= VELOCIDADES[0]}
            onClick={() => trocarVelocidade(-1)}
            className={`${botaoControle} min-w-[48px] disabled:opacity-40`}
          >
            −
          </button>
          <span
            aria-label={`Velocidade ${String(velocidade).replace('.', ',')} vezes`}
            className={`min-w-[44px] text-center text-sm font-bold ${
              expandido ? 'text-amber-100' : 'text-amber-50'
            }`}
          >
            {String(velocidade).replace('.', ',')}x
          </span>
          <button
            type="button"
            aria-label="Aumentar velocidade"
            disabled={velocidade >= VELOCIDADES[VELOCIDADES.length - 1]}
            onClick={() => trocarVelocidade(1)}
            className={`${botaoControle} min-w-[48px] disabled:opacity-40`}
          >
            +
          </button>
        </div>
        <p
          className={`text-sm font-bold ${
            expandido ? 'text-amber-100' : 'text-amber-50'
          }`}
        >
          {indiceAtual + 1} de {total}
        </p>
        <button
          type="button"
          aria-label="Próximo evento"
          onClick={() => irPara(indiceAtual + 1)}
          className={botaoControle}
        >
          Próximo →
        </button>
      </div>

      {/* Assunto aberto dentro da cena: na tela cheia ele aparece
          por cima, sem apresentar o card duas vezes. */}
      {sobreposicao}
    </div>
  );
}
