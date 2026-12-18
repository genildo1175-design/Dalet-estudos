import { useCallback, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { ERAS } from './dados';
import { FUNDO_TEMPO, focoDoEvento, imagemDoEvento } from './imagens';
import { rotuloDataEvento } from './motor';
import type { EventoTempo } from './contracts';

/**
 * Cards da Linha do Tempo em passagem HORIZONTAL 2D (decisão de
 * Genildo a partir dos prints do celular, 18 dez 2026): nada de
 * perspectiva nem giro, e nada de linha brilhosa com pontinhos
 * riscando o fundo. Atrás fica só a imagem dele, sem os dizeres,
 * com overlay escuro; na frente, os cards menores e retangulares
 * vão passando um do lado do outro na horizontal, como um
 * videozinho — movimento contínuo e lento, com controle de
 * velocidade na tela (− e +, escolha persistida) e
 * pausar/continuar. Vários cards visíveis lado a lado, o principal
 * em destaque no meio sem ocupar a tela. Card enxuto: só a imagem,
 * o título do assunto e a data. Ao tocar/clicar num card ou abrir
 * os detalhes, o movimento pausa para ele ler; fechar retoma.
 * Arrastar com o dedo funciona e não briga com o movimento.
 * Movimento reduzido: sem movimento contínuo, só manual.
 *
 * Tela cheia de verdade: a cena ocupa o viewport inteiro e o
 * assunto aberto é desenhado DENTRO do elemento em tela cheia
 * (sobreposicao), para os detalhes aparecerem por cima, sem
 * apresentar o card duas vezes.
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
/** Passagem lenta, como videozinho: 7 segundos por card em 1x. */
const MS_POR_CARD = 7000;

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

/**
 * Destaque do principal sem perspectiva: quem está no meio fica
 * inteiro e nítido; os vizinhos, um pouco menores e apagados,
 * lado a lado na horizontal.
 */
function destaqueEm(delta: number): { escala: number; opacidade: number } {
  const distancia = Math.min(Math.abs(delta), 2.5);
  return {
    escala: 1 - distancia * 0.09,
    opacidade: Math.max(0, 1 - distancia * 0.34),
  };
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

  // Movimento contínuo e lento na horizontal, com a velocidade
  // escolhida. Pausa com o assunto aberto, arrastando, aba
  // escondida ou movimento reduzido; fechar o assunto retoma.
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

  // Leveza: principal e vizinhos carregam já; o seguinte é
  // pré-carregado e o resto espera a vez.
  const indiceAtual = total === 0 ? 0 : Math.round(posicao) % total;
  useEffect(() => {
    const seguinte = eventos[(indiceAtual + 2) % Math.max(total, 1)];
    if (!seguinte) return;
    const img = new Image();
    img.src = imagemDoEvento(seguinte);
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

  // Vários cards lado a lado na horizontal; os das pontas entram e
  // saem apagando, sem corte seco na margem da cena.
  const visiveis = eventos
    .map((evento, i) => ({ evento, i, delta: deltaCircular(i, posicao, total) }))
    .filter(({ delta }) => Math.abs(delta) < 2.5);

  const botaoControle =
    'flex h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full px-2 text-xs font-bold sm:px-3 sm:text-[13px] ' +
    (expandido
      ? 'bg-white/10 text-amber-100'
      : 'border border-amber-100/40 bg-black/45 text-amber-50');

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
            : 'h-[330px] rounded-2xl border border-amber-100/25 sm:h-[430px] sm:rounded-3xl'
        }`}
        role="region"
        aria-label="Cards da linha do tempo passando na horizontal; arraste para o lado ou use as setas; toque no card do meio para abrir o assunto"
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
          if (arrasto.moveu) aplicarPosicao(arrasto.posicao - dx / 170);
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
        {/* Fundo: só a cena dourada de Genildo, sem os dizeres, com
            overlay escuro. Sem linha, nós ou pontos desenhados
            sobre ela: os cards passam na frente da imagem. */}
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

        <button
          type="button"
          onClick={alternarTelaCheia}
          aria-pressed={expandido}
          className="absolute right-2 top-2 z-40 flex h-[44px] items-center gap-1.5 rounded-full bg-black/60 px-3 text-xs font-bold text-amber-100 shadow-lg sm:right-3 sm:top-3 sm:text-[13px]"
        >
          <span aria-hidden="true">{expandido ? '⤢' : '⛶'}</span>
          {expandido ? 'Sair da tela cheia' : 'Tela cheia'}
        </button>

        {visiveis.map(({ evento, i, delta }) => {
          const era = ERAS.find((e) => e.id === evento.eraId);
          const principal = Math.abs(delta) < 0.5;
          const destaque = destaqueEm(delta);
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
              className="absolute left-1/2 top-1/2 flex aspect-[16/11] w-[min(64vw,300px)] max-w-[300px] cursor-pointer flex-col overflow-hidden rounded-2xl border bg-white shadow-2xl sm:w-[min(40vw,340px)] sm:max-w-[340px]"
              style={{
                transform: `translate(-50%, -50%) translate3d(calc(min(60vw, 285px) * ${delta.toFixed(3)}), 0, 0) scale(${destaque.escala.toFixed(3)})`,
                transformOrigin: '50% 50%',
                opacity: destaque.opacidade,
                zIndex: 30 - Math.round(Math.abs(delta) * 10),
                borderColor: `${era?.cor ?? '#8a6d3b'}88`,
                pointerEvents: destaque.opacidade < 0.15 ? 'none' : 'auto',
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
              <div className="min-w-0 shrink-0 px-3 py-2">
                <p
                  className="truncate text-[10px] font-bold uppercase tracking-wide"
                  style={{ color: era?.cor ?? '#8a6d3b' }}
                >
                  {era?.titulo} · {rotuloDataEvento(evento)}
                </p>
                <h3 className="mt-0.5 text-sm font-bold leading-snug text-stone-900 sm:text-base">
                  {evento.titulo}
                </h3>
              </div>
            </article>
          );
        })}

        <p className="pointer-events-none absolute inset-x-0 bottom-2 z-40 text-center text-[11px] font-semibold text-amber-100/90">
          Toque no card para abrir o assunto
        </p>
      </div>

      {/* Barra de controles contida e alinhada, numa fileira só
          também no celular: anterior, pausar/continuar, velocidade
          com − e +, contador e próximo. */}
      <div
        className={`flex items-center justify-between gap-1 ${
          expandido ? 'bg-[#171208] px-2 py-1.5' : 'mt-2'
        }`}
      >
        <button
          type="button"
          aria-label="Evento anterior"
          onClick={() => irPara(indiceAtual - 1)}
          className={botaoControle}
        >
          <span aria-hidden="true">←</span>
          <span className="ml-1 hidden sm:inline">Anterior</span>
        </button>
        <button
          type="button"
          aria-pressed={!tocando}
          aria-label={tocando ? 'Pausar o movimento' : 'Continuar o movimento'}
          onClick={() => setTocando(!tocando)}
          className={botaoControle}
        >
          {tocando ? '❚❚' : '▶'}
        </button>
        <button
          type="button"
          aria-label="Diminuir velocidade"
          disabled={velocidade <= VELOCIDADES[0]}
          onClick={() => trocarVelocidade(-1)}
          className={`${botaoControle} disabled:opacity-40`}
        >
          −
        </button>
        <span
          aria-label={`Velocidade ${String(velocidade).replace('.', ',')} vezes, evento ${indiceAtual + 1} de ${total}`}
          className={`shrink-0 whitespace-nowrap text-center text-[11px] font-bold sm:text-xs ${
            expandido ? 'text-amber-100' : 'text-amber-50'
          }`}
        >
          {String(velocidade).replace('.', ',')}x · {indiceAtual + 1}/{total}
        </span>
        <button
          type="button"
          aria-label="Aumentar velocidade"
          disabled={velocidade >= VELOCIDADES[VELOCIDADES.length - 1]}
          onClick={() => trocarVelocidade(1)}
          className={`${botaoControle} disabled:opacity-40`}
        >
          +
        </button>
        <button
          type="button"
          aria-label="Próximo evento"
          onClick={() => irPara(indiceAtual + 1)}
          className={botaoControle}
        >
          <span className="mr-1 hidden sm:inline">Próximo</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>

      {/* Assunto aberto dentro da cena: na tela cheia ele aparece
          por cima, sem apresentar o card duas vezes. */}
      {sobreposicao}
    </div>
  );
}
