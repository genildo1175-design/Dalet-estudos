import { useCallback, useEffect, useRef, useState } from 'react';
import { ERAS } from './dados';
import { CartaoEventoTempo } from './CartaoEventoTempo';
import { focoDoEvento, imagemDoEvento } from './imagens';
import type { EventoTempo, ReferenciaBiblica } from './contracts';

/**
 * Perspectiva da Linha do Tempo (correções de Genildo, 18 dez 2026):
 * a linha vem do horizonte ao longe, do lado direito, faz a curva de
 * distância chegando ao meio da tela e segue para a esquerda; os
 * cards vêm alinhados um atrás do outro sobre essa linha, o da
 * frente para e espera o usuário, e ao avançar passa para o lado
 * enquanto o próximo se aproxima. O card da frente cabe inteiro na
 * tela do celular, ocupando quase toda a largura, sem corte de
 * imagem, título ou botão. Tela cheia com botão próprio (API de
 * fullscreen; sem suporte, expande na página). Só transform e
 * opacity; arraste do dedo, setas, clique e avanço automático só se
 * o usuário ligar; movimento reduzido respeitado.
 */
export interface PerspectivaTempoProps {
  eventos: EventoTempo[];
  indice: number;
  onIndice: (indice: number) => void;
  onAbrirVersiculo: (referencia: ReferenciaBiblica, tituloEvento: string) => void;
  /** "Ver no mapa" do card central, quando o evento tem lugar/rota. */
  onVerMapa?: (evento: EventoTempo) => void;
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
    const escala = delta === 1 ? 0.8 : delta === 2 ? 0.64 : 0.52;
    const x = delta === 1 ? 34 : delta === 2 ? 58 : 74;
    const y = delta === 1 ? -9 : delta === 2 ? -16 : -21;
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
  onAbrirVersiculo,
  onVerMapa,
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
      <p className="rounded-2xl border border-stone-200 bg-white p-4 text-sm text-stone-600">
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
          className={`relative w-full overflow-hidden bg-gradient-to-b from-[#241a0c] via-[#3a2a12] to-[#171208] ${
            expandido
              ? 'min-h-0 flex-1'
              : 'h-[min(720px,calc(100dvh-210px))] min-h-[560px] rounded-3xl border border-[#3a2a12]'
          }`}
          style={{ perspective: '1200px' }}
          role="region"
          aria-label="Perspectiva da linha do tempo: arraste para o lado ou use as setas"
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
          {/* A linha: vem do horizonte à direita, curva de distância
              até o meio da tela e segue para a esquerda. */}
          <svg
            aria-hidden="true"
            className="absolute inset-0 h-full w-full"
            viewBox="0 0 1000 600"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="dalet-linha-tempo" x1="100%" y1="0%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="#f5d67b" stopOpacity="0.25" />
                <stop offset="38%" stopColor="#e9bc4f" stopOpacity="0.95" />
                <stop offset="55%" stopColor="#fff0bd" />
                <stop offset="100%" stopColor="#c9962e" stopOpacity="0.55" />
              </linearGradient>
            </defs>
            <path
              d="M 1010 215 C 830 250, 700 305, 560 352 C 430 396, 220 428, -10 448"
              fill="none"
              stroke="#e9bc4f"
              strokeOpacity="0.35"
              strokeWidth="16"
              strokeLinecap="round"
            />
            <path
              d="M 1010 215 C 830 250, 700 305, 560 352 C 430 396, 220 428, -10 448"
              fill="none"
              stroke="url(#dalet-linha-tempo)"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            {/* Nós das eras ao longo da linha, menores ao longe. */}
            {ERAS.map((era, i) => {
              const t = i / Math.max(ERAS.length - 1, 1);
              const x = 985 - t * 950;
              const y = 222 + Math.pow(t, 1.35) * 218;
              const r = 3 + t * 5;
              return (
                <circle
                  key={era.id}
                  cx={x}
                  cy={y}
                  r={r}
                  fill={era.cor}
                  stroke="#fff3cf"
                  strokeWidth="1.6"
                  opacity={0.55 + t * 0.45}
                />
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
                className="dalet-perspectiva-cartao absolute inset-x-2 top-3 mx-auto flex h-[calc(100%-24px)] w-auto max-w-[620px] flex-col overflow-hidden rounded-3xl border bg-white shadow-2xl sm:inset-x-4"
                style={{
                  transform: transformacao(delta, i),
                  transformOrigin: delta > 0 ? '85% 30%' : '50% 50%',
                  opacity:
                    Math.abs(delta) > 2 ? 0 : central ? 1 : delta > 0 ? 0.66 : 0.5,
                  zIndex: 30 - Math.abs(delta) * 5 + (delta > 0 ? 2 : 0),
                  borderColor: `${era?.cor ?? '#8a6d3b'}66`,
                  pointerEvents: Math.abs(delta) > 1 ? 'none' : 'auto',
                }}
                onClick={() => {
                  if (!central) onIndice(i);
                }}
              >
                {central ? (
                  <CartaoEventoTempo
                    key={evento.id}
                    evento={evento}
                    capaPrioritaria
                    onAbrirVersiculo={onAbrirVersiculo}
                    onVerMapa={
                      onVerMapa && (evento.rotaId || evento.lugares.length > 0)
                        ? () => onVerMapa(evento)
                        : undefined
                    }
                  />
                ) : (
                  <>
                    <img
                      src={imagemDoEvento(evento)}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="h-[190px] w-full shrink-0 object-cover sm:h-[230px]"
                      style={{ objectPosition: focoDoEvento(evento) }}
                    />
                    <div className="min-w-0 p-4">
                      <p
                        className="text-[11px] font-bold uppercase tracking-wide"
                        style={{ color: era?.cor ?? '#8a6d3b' }}
                      >
                        {era?.titulo} · {evento.data}
                      </p>
                      <h3 className="mt-1 text-lg font-bold leading-snug text-stone-900">
                        {evento.titulo}
                      </h3>
                      <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-stone-400">
                        {delta > 0
                          ? 'Vem aí — toque para aproximar'
                          : 'Já passou — toque para voltar'}
                      </p>
                    </div>
                  </>
                )}
              </article>
            );
          })}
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
                : 'border border-stone-300 bg-white text-stone-800'
            }`}
          >
            ← Anterior
          </button>
          <div className="text-center">
            <p
              className={`text-sm font-bold ${
                expandido ? 'text-amber-100' : 'text-stone-800'
              }`}
            >
              {indice + 1} de {total}
            </p>
            <button
              type="button"
              aria-pressed={avancoAutomatico}
              onClick={() => setAvancoAutomatico(!avancoAutomatico)}
              className={`min-h-[44px] px-2 text-xs font-bold underline ${
                expandido ? 'text-amber-200' : 'text-emerald-800'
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
                : 'border border-stone-300 bg-white text-stone-800'
            }`}
          >
            Próximo →
          </button>
        </div>
      </div>
    </div>
  );
}
