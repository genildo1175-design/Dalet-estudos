import { useCallback, useEffect, useRef, useState } from 'react';
import { ERAS } from './dados';
import { FUNDO_TEMPO, focoDoEvento, imagemDoEvento } from './imagens';
import { rotuloDataEvento } from './motor';
import type { EventoTempo } from './contracts';

/**
 * Perspectiva da Linha do Tempo (desenho de Genildo, 18 dez 2026):
 * ao fundo, a cena dourada dele sem os dizeres, com overlay escuro
 * para leitura; sobre ela, a linha dourada vem de uma perspectiva
 * lá do fundo, com os cards pequenos ao longe aumentando à medida
 * que se aproximam. Cada ponto da linha é um card, e o card é
 * enxuto: só a imagem, o título do assunto e a data. O da frente
 * para e espera o usuário — sem ocupar a tela toda em cima e
 * embaixo, sobra respiro mostrando o fundo e a linha — e ao clicar
 * abre o assunto completo. Os que já passaram saem alternadamente
 * para os lados; os próximos vêm menores e mais altos rumo ao
 * horizonte. Tela cheia com botão próprio. Só transform e opacity;
 * arraste do dedo, setas, clique e avanço automático só se o
 * usuário ligar; movimento reduzido respeitado.
 */
export interface PerspectivaTempoProps {
  eventos: EventoTempo[];
  indice: number;
  onIndice: (indice: number) => void;
  /** Clique no card da frente abre o assunto completo. */
  onAbrirEvento: (evento: EventoTempo) => void;
}

const JANELA = 3;

/**
 * Posição de cada card sobre a linha em perspectiva. O central nunca
 * se desloca para o lado (cabe inteiro, sem corte); os que vêm atrás
 * sobem para o horizonte à direita, menores; os que já passaram
 * saem alternadamente para a esquerda e para a direita.
 */
function transformacao(delta: number, indiceEvento: number): string {
  if (delta === 0) return 'translate3d(0, 0, 0) scale(1)';
  if (delta > 0) {
    const escala = delta === 1 ? 0.74 : delta === 2 ? 0.56 : 0.42;
    const x = delta === 1 ? 44 : delta === 2 ? 70 : 88;
    const y = delta === 1 ? -13 : delta === 2 ? -21 : -27;
    return `translate3d(${x}%, ${y}%, 0) scale(${escala})`;
  }
  const lado = indiceEvento % 2 === 0 ? -1 : 1;
  if (delta === -1) {
    return `translate3d(${lado * 72}%, 4%, 0) scale(0.78) rotateY(${-lado * 38}deg)`;
  }
  return `translate3d(${lado * 118}%, 7%, 0) scale(0.62) rotateY(${-lado * 52}deg)`;
}

export function PerspectivaTempo({
  eventos,
  indice,
  onIndice,
  onAbrirEvento,
}: PerspectivaTempoProps) {
  const [avancoAutomatico, setAvancoAutomatico] = useState(false);
  const [expandido, setExpandido] = useState(false);
  const toqueX = useRef<number | null>(null);
  const cenaRef = useRef<HTMLDivElement | null>(null);
  const total = eventos.length;
  const atual = eventos[indice];

  useEffect(() => {
    if (!avancoAutomatico || total === 0) return;
    const reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setInterval(
      () => onIndice(indice >= total - 1 ? 0 : indice + 1),
      reduzido ? 12000 : 7000,
    );
    return () => window.clearInterval(timer);
  }, [avancoAutomatico, indice, total, onIndice]);

  // Leveza: só o card atual carrega já; o próximo é pré-carregado.
  useEffect(() => {
    const proximo = eventos[indice + 1];
    if (!proximo) return;
    const img = new Image();
    img.src = imagemDoEvento(proximo);
  }, [eventos, indice]);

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
      // própria página, ocupando a tela útil, e o botão volta.
      setExpandido((valor) => !valor);
    }
  }, []);

  if (!atual) {
    return (
      <p className="rounded-2xl border border-amber-100/30 bg-black/50 p-4 text-sm text-amber-50">
        Nenhum evento neste filtro. Limpe a busca ou escolha outra era.
      </p>
    );
  }

  const visiveis = eventos
    .map((evento, i) => ({ evento, i, delta: i - indice }))
    .filter(({ delta }) => Math.abs(delta) <= JANELA);

  return (
    <div>
      <style>{`.dalet-perspectiva-cartao{transition:transform 680ms cubic-bezier(0.22,0.9,0.28,1),opacity 680ms ease;will-change:transform,opacity}@media (prefers-reduced-motion: reduce){.dalet-perspectiva-cartao{transition:none}}`}</style>
      <div
        ref={cenaRef}
        className={
          expandido
            ? 'fixed inset-0 z-[90] flex flex-col bg-[#171208]'
            : 'relative'
        }
      >
        <div
          className={`relative w-full overflow-hidden ${
            expandido
              ? 'min-h-0 flex-1'
              : 'h-[min(680px,calc(100dvh-190px))] min-h-[520px] rounded-3xl border border-amber-100/25'
          }`}
          style={{ perspective: '1200px' }}
          role="region"
          aria-label="Perspectiva da linha do tempo: arraste para o lado ou use as setas; toque no card da frente para abrir o assunto"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === 'ArrowRight' && indice < total - 1) onIndice(indice + 1);
            if (event.key === 'ArrowLeft' && indice > 0) onIndice(indice - 1);
          }}
          onTouchStart={(event) => {
            toqueX.current = event.touches[0].clientX;
          }}
          onTouchEnd={(event) => {
            if (toqueX.current === null) return;
            const dx = event.changedTouches[0].clientX - toqueX.current;
            toqueX.current = null;
            if (dx <= -48 && indice < total - 1) onIndice(indice + 1);
            if (dx >= 48 && indice > 0) onIndice(indice - 1);
          }}
        >
          {/* Fundo: a cena dourada de Genildo, sem os dizeres, com
              overlay escuro para leitura. Carrega uma vez. */}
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
            className="absolute inset-0 bg-gradient-to-b from-[#171208]/72 via-[#171208]/38 to-[#171208]/84"
          />

          {/* A linha em perspectiva: nasce lá do fundo, no horizonte
              à direita, curva com profundidade até o meio da tela e
              segue para a esquerda. Cada ponto brilhante é um card. */}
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
            {/* Brilho do ponto de fuga: o horizonte ao longe, visível
                à direita e acima do card da frente. */}
            <circle cx="945" cy="105" r="120" fill="url(#dalet-horizonte)" />
            <circle cx="945" cy="105" r="7" fill="#fff3cf" />
            <circle cx="945" cy="105" r="16" fill="none" stroke="#f5d67b" strokeOpacity="0.7" strokeWidth="2" />
            <path
              d="M 945 105 C 855 150, 720 225, 575 300 C 440 370, 215 425, -10 455"
              fill="none"
              stroke="#e9bc4f"
              strokeOpacity="0.35"
              strokeWidth="18"
              strokeLinecap="round"
            />
            <path
              d="M 945 105 C 855 150, 720 225, 575 300 C 440 370, 215 425, -10 455"
              fill="none"
              stroke="url(#dalet-linha-tempo)"
              strokeWidth="5"
              strokeLinecap="round"
            />
            {/* Pontos brilhantes das eras ao longo da linha, menores
                ao longe e maiores perto, como na referência. */}
            {ERAS.map((era, i) => {
              const t = i / Math.max(ERAS.length - 1, 1);
              const x = 930 - t * 905;
              const y = 112 + Math.pow(t, 1.3) * 330;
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
            const central = delta === 0;
            return (
              <article
                key={evento.id}
                aria-hidden={!central}
                role={central ? 'button' : undefined}
                tabIndex={central ? 0 : -1}
                aria-label={
                  central
                    ? `${evento.titulo}, ${rotuloDataEvento(evento)}. Toque para abrir o assunto completo.`
                    : undefined
                }
                className="dalet-perspectiva-cartao absolute inset-x-3 top-[15%] mx-auto flex h-[64%] w-auto max-w-[560px] cursor-pointer flex-col overflow-hidden rounded-3xl border bg-white shadow-2xl sm:inset-x-4"
                style={{
                  transform: transformacao(delta, i),
                  transformOrigin: delta > 0 ? '85% 30%' : '50% 50%',
                  opacity:
                    Math.abs(delta) > 2 ? 0 : central ? 1 : delta > 0 ? 0.72 : 0.55,
                  zIndex: 30 - Math.abs(delta) * 5 + (delta > 0 ? 2 : 0),
                  borderColor: `${era?.cor ?? '#8a6d3b'}88`,
                  pointerEvents: Math.abs(delta) > 1 ? 'none' : 'auto',
                }}
                onClick={() => {
                  if (central) onAbrirEvento(evento);
                  else onIndice(i);
                }}
                onKeyDown={(event) => {
                  if (central && (event.key === 'Enter' || event.key === ' ')) {
                    event.preventDefault();
                    onAbrirEvento(evento);
                  }
                }}
              >
                {/* Card enxuto: só a imagem, o título e a data. */}
                <img
                  src={imagemDoEvento(evento)}
                  alt=""
                  loading={central ? 'eager' : 'lazy'}
                  decoding="async"
                  className="min-h-0 w-full flex-1 object-cover"
                  style={{ objectPosition: focoDoEvento(evento) }}
                />
                <div className="min-w-0 shrink-0 px-4 py-3">
                  <p
                    className="text-[11px] font-bold uppercase tracking-wide"
                    style={{ color: era?.cor ?? '#8a6d3b' }}
                  >
                    {era?.titulo} · {rotuloDataEvento(evento)}
                  </p>
                  <h3 className="mt-0.5 text-lg font-bold leading-snug text-stone-900 sm:text-xl">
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

        <div
          className={`flex items-center justify-between gap-2 ${
            expandido ? 'bg-[#171208] px-3 py-2' : 'mt-3'
          }`}
        >
          <button
            type="button"
            aria-label="Evento anterior"
            disabled={indice === 0}
            onClick={() => onIndice(indice - 1)}
            className={`min-h-[48px] rounded-full px-4 text-sm font-bold disabled:opacity-40 ${
              expandido
                ? 'bg-white/10 text-amber-100'
                : 'border border-amber-100/40 bg-black/45 text-amber-50'
            }`}
          >
            ← Anterior
          </button>
          <div className="text-center">
            <p
              className={`text-sm font-bold ${
                expandido ? 'text-amber-100' : 'text-amber-50'
              }`}
            >
              {indice + 1} de {total}
            </p>
            <button
              type="button"
              aria-pressed={avancoAutomatico}
              onClick={() => setAvancoAutomatico(!avancoAutomatico)}
              className={`min-h-[44px] px-2 text-xs font-bold underline ${
                expandido ? 'text-amber-200' : 'text-amber-100'
              }`}
            >
              {avancoAutomatico ? 'Parar avanço automático' : 'Avançar sozinho'}
            </button>
          </div>
          <button
            type="button"
            aria-label="Próximo evento"
            disabled={indice >= total - 1}
            onClick={() => onIndice(indice + 1)}
            className={`min-h-[48px] rounded-full px-4 text-sm font-bold disabled:opacity-40 ${
              expandido
                ? 'bg-white/10 text-amber-100'
                : 'border border-amber-100/40 bg-black/45 text-amber-50'
            }`}
          >
            Próximo →
          </button>
        </div>
      </div>
    </div>
  );
}
