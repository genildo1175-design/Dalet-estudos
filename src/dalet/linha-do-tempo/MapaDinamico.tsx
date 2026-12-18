/**
 * Mapa dinâmico leve da Linha do Tempo: SVG próprio com projeção
 * simples, rota se desenhando e marcador avançando. Sem MapLibre,
 * sem vídeo, sem imagem externa. Animação só com transform/opacity
 * e stroke-dashoffset, via requestAnimationFrame; pausa com a aba
 * escondida e respeita prefers-reduced-motion (avanço por paradas).
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ParadaRota, RotaTempo } from './contracts';
import { comprimentosRota, fracoesParadas, pontoNaRota, projetarParadas } from './motor';

const LARGURA = 800;
const ALTURA = 520;
const DURACAO_BASE_MS = 18000;
const VELOCIDADES = [0.5, 1, 2, 4];

interface MapaDinamicoProps {
  rota: RotaTempo;
  onParada: (parada: ParadaRota) => void;
}

export function MapaDinamico({ rota, onParada }: MapaDinamicoProps) {
  const [progresso, setProgresso] = useState(0);
  const [tocando, setTocando] = useState(false);
  const [indiceVelocidade, setIndiceVelocidade] = useState(1);
  const quadroRef = useRef<number | null>(null);
  const ultimoTempoRef = useRef<number | null>(null);
  const progressoRef = useRef(0);
  progressoRef.current = progresso;

  const pontos = useMemo(
    () => projetarParadas(rota.paradas, LARGURA, ALTURA),
    [rota],
  );
  const { total } = useMemo(() => comprimentosRota(pontos), [pontos]);
  const fracoes = useMemo(() => fracoesParadas(pontos), [pontos]);
  const { ponto: marcador, paradaAtual } = pontoNaRota(pontos, progresso);
  const velocidade = VELOCIDADES[indiceVelocidade];

  // Trocar de rota recomeça do início, parado.
  useEffect(() => {
    setProgresso(0);
    setTocando(false);
  }, [rota.id]);

  useEffect(() => {
    if (!tocando) return;
    const reduzido =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduzido) {
      // Sem movimento suave: avança parada a parada.
      const timer = window.setInterval(() => {
        const atual = progressoRef.current;
        const proxima = fracoes.find((f) => f > atual + 1e-6);
        if (proxima === undefined) {
          setTocando(false);
          return;
        }
        setProgresso(proxima);
      }, 1400);
      return () => window.clearInterval(timer);
    }

    const passo = (tempo: number) => {
      if (document.hidden) {
        ultimoTempoRef.current = tempo;
        quadroRef.current = requestAnimationFrame(passo);
        return;
      }
      if (ultimoTempoRef.current === null) ultimoTempoRef.current = tempo;
      const delta = tempo - ultimoTempoRef.current;
      ultimoTempoRef.current = tempo;
      const novo =
        progressoRef.current + (delta * velocidade) / DURACAO_BASE_MS;
      if (novo >= 1) {
        setProgresso(1);
        setTocando(false);
        return;
      }
      setProgresso(novo);
      quadroRef.current = requestAnimationFrame(passo);
    };
    quadroRef.current = requestAnimationFrame(passo);
    const aoEsconder = () => {
      if (document.hidden) ultimoTempoRef.current = null;
    };
    document.addEventListener('visibilitychange', aoEsconder);
    return () => {
      if (quadroRef.current !== null) cancelAnimationFrame(quadroRef.current);
      ultimoTempoRef.current = null;
      document.removeEventListener('visibilitychange', aoEsconder);
    };
  }, [tocando, velocidade, fracoes]);

  const alternarPlay = () => {
    if (!tocando && progresso >= 1) setProgresso(0);
    setTocando((v) => !v);
  };

  const irParaParada = (indice: number) => {
    setTocando(false);
    setProgresso(fracoes[indice] ?? 0);
    onParada(rota.paradas[indice]);
  };

  const caminho = pontos
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(' ');

  return (
    <div className="w-full max-w-full overflow-hidden">
      <svg
        viewBox={`0 0 ${LARGURA} ${ALTURA}`}
        className="block h-auto w-full max-w-full rounded-xl"
        role="img"
        aria-label={`Mapa esquemático: ${rota.titulo}`}
        style={{
          background:
            'linear-gradient(160deg,#E8EFE3 0%,#DCE9E4 45%,#CFE3EC 100%)',
        }}
      >
        {/* Grade esquemática leve (sem imagem externa) */}
        {Array.from({ length: 9 }, (_, i) => (
          <line
            key={`v${i}`}
            x1={(LARGURA / 8) * i}
            y1={0}
            x2={(LARGURA / 8) * i}
            y2={ALTURA}
            stroke="#FFFFFF"
            strokeOpacity={0.45}
            strokeWidth={1}
          />
        ))}
        {Array.from({ length: 7 }, (_, i) => (
          <line
            key={`h${i}`}
            x1={0}
            y1={(ALTURA / 6) * i}
            x2={LARGURA}
            y2={(ALTURA / 6) * i}
            stroke="#FFFFFF"
            strokeOpacity={0.45}
            strokeWidth={1}
          />
        ))}
        <text x={LARGURA - 34} y={34} fontSize={22} fill="#5B6B5B" aria-hidden="true">
          N↑
        </text>

        {/* Trechos: terra sólida, mar tracejado azul */}
        {rota.paradas.slice(1).map((parada, i) => {
          const a = pontos[i];
          const b = pontos[i + 1];
          const mar = parada.trecho === 'mar';
          return (
            <line
              key={`trecho-${i}`}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke={mar ? '#2563EB' : '#9CA3AF'}
              strokeWidth={3}
              strokeLinecap="round"
              strokeDasharray={mar ? '2 8' : undefined}
              opacity={0.65}
            />
          );
        })}

        {/* Rota se desenhando conforme o progresso */}
        <path
          d={caminho}
          fill="none"
          stroke={rota.cor}
          strokeWidth={4.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={total}
          strokeDashoffset={total * (1 - progresso)}
        />

        {/* Paradas clicáveis */}
        {rota.paradas.map((parada, i) => {
          const p = pontos[i];
          const atual = i === paradaAtual;
          return (
            <g key={`${parada.nome}-${i}`}>
              <circle
                cx={p.x}
                cy={p.y}
                r={18}
                fill="transparent"
                style={{ cursor: 'pointer' }}
                onClick={() => irParaParada(i)}
              >
                <title>{`${parada.nome} — ${parada.referencia.rotulo}`}</title>
              </circle>
              <circle
                cx={p.x}
                cy={p.y}
                r={atual ? 8 : 5.5}
                fill={atual ? rota.cor : '#FFFFFF'}
                stroke={rota.cor}
                strokeWidth={2.5}
                pointerEvents="none"
                style={{ transition: 'r 200ms ease, fill 200ms ease' }}
              />
              {(parada.principal || atual) && (
                <text
                  x={p.x + 10}
                  y={p.y - 8}
                  fontSize={atual ? 19 : 16}
                  fontWeight={atual ? 700 : 600}
                  fill="#24301D"
                  pointerEvents="none"
                  style={{
                    paintOrder: 'stroke',
                    stroke: '#F5F7F0',
                    strokeWidth: 4,
                  }}
                >
                  {parada.nome}
                </text>
              )}
            </g>
          );
        })}

        {/* Marcador que avança */}
        <g
          style={{
            transform: `translate(${marcador.x}px, ${marcador.y}px)`,
            transition: 'opacity 200ms ease',
          }}
        >
          <circle r={13} fill={rota.cor} opacity={0.25} />
          <circle r={6.5} fill={rota.cor} stroke="#FFFFFF" strokeWidth={2.5} />
        </g>
      </svg>

      {/* Controles: toque de 44px, velocidade com − e + */}
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={alternarPlay}
          aria-label={tocando ? 'Pausar a rota' : 'Tocar a rota'}
          className="inline-flex h-[44px] min-w-[44px] items-center justify-center rounded-full bg-[#2C3B24] px-4 text-sm font-semibold text-white"
        >
          {tocando ? '❚❚ Pausar' : progresso >= 1 ? '↺ Rever' : '▶ Tocar'}
        </button>
        <div className="flex items-center gap-1" aria-label="Velocidade da animação">
          <button
            type="button"
            aria-label="Diminuir velocidade"
            disabled={indiceVelocidade === 0}
            onClick={() => setIndiceVelocidade((i) => Math.max(0, i - 1))}
            className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-full border border-[#C9D2C0] bg-white text-lg font-bold disabled:opacity-40"
          >
            −
          </button>
          <span className="min-w-[44px] text-center text-sm font-semibold">
            {velocidade}×
          </span>
          <button
            type="button"
            aria-label="Aumentar velocidade"
            disabled={indiceVelocidade === VELOCIDADES.length - 1}
            onClick={() =>
              setIndiceVelocidade((i) => Math.min(VELOCIDADES.length - 1, i + 1))
            }
            className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-full border border-[#C9D2C0] bg-white text-lg font-bold disabled:opacity-40"
          >
            +
          </button>
        </div>
        <span className="text-sm text-[#4B5563]">
          Parada {paradaAtual + 1} de {rota.paradas.length}:{' '}
          <strong>{rota.paradas[paradaAtual]?.nome}</strong>
        </span>
      </div>
      <input
        type="range"
        min={0}
        max={1000}
        value={Math.round(progresso * 1000)}
        aria-label="Progresso da rota — arraste para avançar ou voltar"
        onChange={(e) => {
          setTocando(false);
          setProgresso(Number(e.target.value) / 1000);
        }}
        className="mt-1 h-[44px] w-full max-w-full accent-[#2C3B24]"
      />
      <p className="text-xs text-[#6B7280]">
        Mapa esquemático leve, sem imagem externa. Linha cheia = por terra;
        tracejada azul = por mar. {rota.selo ?? 'Traçado esquemático entre as paradas.'}
      </p>
    </div>
  );
}
