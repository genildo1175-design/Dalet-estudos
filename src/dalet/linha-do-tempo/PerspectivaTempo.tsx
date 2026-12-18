/**
 * Modelo Perspectiva da Linha do Tempo: a cena vem de frente,
 * aproximando, e passa para o lado ao avançar — a próxima já vem
 * chegando atrás. CSS 3D (transform/opacity) com ilustração
 * esquemática própria em SVG por era, sem imagem externa e sem
 * vídeo: leve no celular. Respeita prefers-reduced-motion.
 */
import { useRef } from 'react';
import type { EraTempo, EventoTempo } from './contracts';
import { ROTULO_CERTEZA } from './contracts';

/** Ilustração esquemática leve por motivo de era (SVG próprio). */
function IlustracaoEra({ motivo, cor }: { motivo: string; cor: string }) {
  const comum = {
    fill: 'none',
    stroke: cor,
    strokeWidth: 5,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  return (
    <svg
      viewBox="0 0 320 180"
      className="h-full w-full"
      role="img"
      aria-label="Ilustração esquemática da era"
      preserveAspectRatio="xMidYMid slice"
    >
      <rect width="320" height="180" fill={cor} opacity={0.14} />
      <circle cx="262" cy="38" r="20" fill={cor} opacity={0.35} />
      <path d="M0 150 Q80 118 160 140 T320 132 V180 H0 Z" fill={cor} opacity={0.22} />
      {motivo === 'sol' && (
        <g {...comum}>
          <circle cx="160" cy="82" r="30" />
          <path d="M160 34v14M160 116v14M112 82h14M194 82h14M126 48l10 10M184 106l10 10M194 48l-10 10M136 106l-10 10" />
        </g>
      )}
      {motivo === 'tenda' && (
        <g {...comum}>
          <path d="M70 142 L160 52 L250 142" />
          <path d="M160 52 L160 142 M128 142 L160 96 L192 142" />
        </g>
      )}
      {(motivo === 'mar' || motivo === 'peixe') && (
        <g {...comum}>
          <path d="M30 78 Q65 58 100 78 T170 78 T240 78 T310 78" />
          <path d="M30 112 Q65 92 100 112 T170 112 T240 112 T310 112" />
          {motivo === 'peixe' && <path d="M120 132 Q160 108 205 132 Q160 152 120 132 Z M205 132 L232 116 V148 Z" />}
        </g>
      )}
      {(motivo === 'muralha' || motivo === 'torre') && (
        <g {...comum}>
          <path d="M84 146 V70 h24 v-16 h28 v16 h48 v-16 h28 v16 h24 v76" />
          <path d="M142 146 v-38 a18 18 0 0 1 36 0 v38" />
        </g>
      )}
      {motivo === 'espada' && (
        <g {...comum}>
          <path d="M104 140 L216 28 M216 28 l-6 26 M216 28 l-26 6" />
          <path d="M92 116 l24 24 M84 148 l20-20" />
        </g>
      )}
      {motivo === 'coroa' && (
        <g {...comum}>
          <path d="M76 132 L64 66 L118 104 L160 48 L202 104 L256 66 L244 132 Z" />
          <path d="M76 148 h168" />
        </g>
      )}
      {motivo === 'reinos' && (
        <g {...comum}>
          <path d="M160 36 V150 M64 150 h192" />
          <path d="M92 96 l-22-34 30 12 14-22 14 22 30-12-22 34 Z" />
          <path d="M196 96 l-14-22 22 10 12-18 12 18 22-10-14 22 Z" />
        </g>
      )}
      {(motivo === 'pergaminho' || motivo === 'livro') && (
        <g {...comum}>
          <path d="M92 44 h116 a20 20 0 0 1 20 20 v72 H112 a20 20 0 0 1-20-20 Z" />
          <path d="M112 76 h88 M112 100 h72" />
        </g>
      )}
      {motivo === 'correntes' && (
        <g {...comum}>
          <circle cx="118" cy="92" r="30" />
          <circle cx="202" cy="92" r="30" />
          <path d="M142 76 l36 32 M178 76 l-36 32" />
        </g>
      )}
      {(motivo === 'templo' || motivo === 'colunas') && (
        <g {...comum}>
          <path d="M56 62 L160 28 L264 62 Z" />
          <path d="M84 78 v58 M128 78 v58 M192 78 v58 M236 78 v58 M64 148 h192" />
        </g>
      )}
      {(motivo === 'estrela' || motivo === 'chama') && (
        <g {...comum}>
          <path d="M160 30 l14 38 40 2 -32 25 11 39 -33-23 -33 23 11-39 -32-25 40-2 Z" />
        </g>
      )}
      {motivo === 'globo' && (
        <g {...comum}>
          <circle cx="160" cy="92" r="52" />
          <path d="M108 92 h104 M160 40 c26 30 26 74 0 104 c-26-30-26-74 0-104" />
        </g>
      )}
    </svg>
  );
}

interface PerspectivaTempoProps {
  eventos: EventoTempo[];
  eras: EraTempo[];
  indice: number;
  onIndice: (indice: number) => void;
  onAbrirFicha: (evento: EventoTempo) => void;
}

export function PerspectivaTempo({
  eventos,
  eras,
  indice,
  onIndice,
  onAbrirFicha,
}: PerspectivaTempoProps) {
  const toqueXRef = useRef<number | null>(null);
  const eraPorId = new Map(eras.map((e) => [e.id, e]));
  const total = eventos.length;
  const atual = eventos[indice];

  const ir = (novo: number) => {
    if (total === 0) return;
    onIndice(Math.min(Math.max(novo, 0), total - 1));
  };

  if (!atual) {
    return (
      <p className="rounded-xl border border-[#E5E7EB] bg-white p-5 text-sm">
        Nenhum evento neste filtro. Limpe a busca ou escolha outra era.
      </p>
    );
  }

  const cena = (deslocamento: number) => {
    const evento = eventos[indice + deslocamento];
    if (!evento) return null;
    const era = eraPorId.get(evento.eraId);
    const central = deslocamento === 0;
    const transform = central
      ? 'translateX(0) translateZ(0) rotateY(0deg) scale(1)'
      : deslocamento < 0
        ? 'translateX(-62%) translateZ(-260px) rotateY(38deg) scale(0.82)'
        : 'translateX(62%) translateZ(-260px) rotateY(-38deg) scale(0.82)';
    return (
      <article
        key={evento.id}
        aria-hidden={!central}
        className="lt-cena absolute inset-0 overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-sm"
        style={{
          transform,
          opacity: central ? 1 : 0.45,
          zIndex: central ? 3 : 1,
          pointerEvents: central ? 'auto' : 'none',
        }}
      >
        <div className="h-[46%] w-full">
          <IlustracaoEra motivo={era?.motivo ?? 'sol'} cor={era?.cor ?? '#2C3B24'} />
        </div>
        <div className="space-y-1.5 p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#8B6B2B]">
            {era?.titulo} · {evento.data} · {ROTULO_CERTEZA[evento.certeza]}
          </p>
          <h3 className="text-xl font-bold leading-tight text-[#24301D]">
            {evento.titulo}
          </h3>
          <p className="text-sm leading-snug text-[#374151]">{evento.resumo}</p>
          <p className="text-[11px] text-[#6B7280]">
            Ilustração esquemática da era, desenhada no aplicativo.
          </p>
        </div>
      </article>
    );
  };

  return (
    <div className="w-full max-w-full overflow-hidden">
      <style>{`
        .lt-palco { perspective: 900px; }
        .lt-cena { transition: transform 620ms cubic-bezier(.22,.8,.28,1), opacity 620ms ease; will-change: transform, opacity; }
        @media (prefers-reduced-motion: reduce) {
          .lt-cena { transition: none; }
        }
      `}</style>
      <div
        className="lt-palco relative mx-auto h-[420px] w-full max-w-[560px]"
        role="group"
        aria-label="Linha do tempo em perspectiva: avance para o próximo tempo"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') ir(indice + 1);
          if (e.key === 'ArrowLeft') ir(indice - 1);
        }}
        onTouchStart={(e) => {
          toqueXRef.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          const inicio = toqueXRef.current;
          const fim = e.changedTouches[0]?.clientX ?? null;
          toqueXRef.current = null;
          if (inicio === null || fim === null) return;
          if (inicio - fim > 48) ir(indice + 1);
          else if (fim - inicio > 48) ir(indice - 1);
        }}
        onClick={() => ir(indice + 1)}
      >
        {cena(-1)}
        {cena(1)}
        {cena(0)}
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => ir(indice - 1)}
          disabled={indice === 0}
          aria-label="Tempo anterior"
          className="inline-flex h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#C9D2C0] bg-white px-4 text-sm font-semibold disabled:opacity-40"
        >
          ← Anterior
        </button>
        <span className="text-sm font-semibold text-[#374151]">
          {indice + 1} de {total}
        </span>
        <button
          type="button"
          onClick={() => ir(indice + 1)}
          disabled={indice >= total - 1}
          aria-label="Próximo tempo"
          className="inline-flex h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#C9D2C0] bg-white px-4 text-sm font-semibold disabled:opacity-40"
        >
          Próximo →
        </button>
        <button
          type="button"
          onClick={() => onAbrirFicha(atual)}
          className="inline-flex h-[44px] min-w-[44px] items-center justify-center rounded-full bg-[#2C3B24] px-4 text-sm font-semibold text-white"
        >
          Abrir ficha completa
        </button>
      </div>
      <p className="mt-1 text-center text-xs text-[#6B7280]">
        Toque na cena, arraste o dedo ou use as setas: o tempo vem de frente e
        passa para o lado.
      </p>
    </div>
  );
}
