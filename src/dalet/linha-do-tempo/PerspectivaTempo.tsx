import { useEffect, useRef, useState } from 'react';
import { ERAS } from './dados';
import { rotuloDataEvento } from './motor';
import type { EventoTempo, ReferenciaBiblica } from './contracts';

/**
 * Perspectiva profissional da Linha do Tempo (correção de Genildo,
 * 18 dez 2026): cartões menores sobre uma linha do tempo desenhada
 * com traço em gradiente e nós por evento. O cartão vem de frente,
 * em profundidade, cresce ao chegar ao centro revelando a informação
 * por camadas — data e selo, título, resumo e, no centro, o detalhe
 * completo com curiosidades, simultâneo, guerra, profecia e
 * referências, sem truncar nada (rolagem dentro do cartão). Ao
 * avançar, o cartão passa alternadamente para a esquerda e para a
 * direita, e o próximo vem atrás. Só transform e opacity; arraste
 * do dedo, setas, clique e avanço opcional; movimento reduzido
 * respeitado. Leve no celular: sem imagem, sem vídeo, sem rede.
 */
export interface PerspectivaTempoProps {
  eventos: EventoTempo[];
  indice: number;
  onIndice: (indice: number) => void;
  onAbrirVersiculo: (referencia: ReferenciaBiblica, tituloEvento: string) => void;
}

const JANELA = 3;

function transformacao(delta: number, indiceEvento: number): string {
  if (delta === 0) return 'translate(-50%, -50%) scale(1) rotateY(0deg)';
  if (delta > 0) {
    const escala = delta === 1 ? 0.84 : 0.68;
    const sobe = delta === 1 ? -56 : -60;
    return `translate(-50%, ${sobe}%) scale(${escala}) rotateY(0deg)`;
  }
  const lado = indiceEvento % 2 === 0 ? -1 : 1;
  if (delta === -1) {
    return `translate(calc(-50% + ${lado * 76}%), -50%) scale(0.78) rotateY(${-lado * 44}deg)`;
  }
  return `translate(calc(-50% + ${lado * 128}%), -50%) scale(0.62) rotateY(${-lado * 58}deg)`;
}

export function PerspectivaTempo({
  eventos,
  indice,
  onIndice,
  onAbrirVersiculo,
}: PerspectivaTempoProps) {
  const [avancoAutomatico, setAvancoAutomatico] = useState(false);
  const toqueX = useRef<number | null>(null);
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
        className="relative h-[540px] overflow-hidden rounded-3xl border border-stone-200 bg-gradient-to-b from-[#f7f2e7] via-[#efe7d6] to-[#e7dcc4]"
        style={{ perspective: '1100px' }}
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
        {/* Linha do tempo desenhada: trilho com gradiente, brilho e nós. */}
        <div aria-hidden="true" className="absolute inset-x-0 top-1/2 -translate-y-1/2">
          <div className="h-[10px] w-full bg-gradient-to-r from-transparent via-[#8a6d3b]/25 to-transparent blur-[3px]" />
          <div className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-gradient-to-r from-transparent via-[#8a6d3b] to-transparent shadow-[0_1px_0_rgba(255,255,255,0.7)]" />
        </div>
        {visiveis.map(({ evento, i, delta }) => {
          const era = ERAS.find((e) => e.id === evento.eraId);
          const central = delta === 0;
          const lado = i % 2 === 0 ? -1 : 1;
          const noX =
            delta === 0
              ? '50%'
              : delta > 0
                ? '50%'
                : `calc(50% + ${lado * (delta === -1 ? 38 : 64)}%)`;
          return (
            <span
              key={`no-${evento.id}`}
              aria-hidden="true"
              className="absolute top-1/2 z-0 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow"
              style={{
                left: noX,
                width: central ? 18 : 11,
                height: central ? 18 : 11,
                backgroundColor: era?.cor ?? '#8a6d3b',
                opacity: Math.abs(delta) > 2 ? 0 : central ? 1 : 0.75,
                boxShadow: central
                  ? `0 0 0 6px ${(era?.cor ?? '#8a6d3b')}33, 0 2px 8px rgba(60,45,20,0.35)`
                  : '0 1px 4px rgba(60,45,20,0.3)',
              }}
            />
          );
        })}

        {visiveis.map(({ evento, i, delta }) => {
          const era = ERAS.find((e) => e.id === evento.eraId);
          const central = delta === 0;
          return (
            <article
              key={evento.id}
              aria-hidden={!central}
              className="dalet-perspectiva-cartao absolute left-1/2 top-1/2 flex w-[min(348px,88vw)] flex-col overflow-hidden rounded-3xl border bg-white shadow-2xl"
              style={{
                height: central ? 492 : 420,
                transform: transformacao(delta, i),
                opacity: Math.abs(delta) > 2 ? 0 : central ? 1 : delta > 0 ? 0.62 : 0.55,
                zIndex: 30 - Math.abs(delta) * 5 + (delta > 0 ? 2 : 0),
                borderColor: `${era?.cor ?? '#8a6d3b'}55`,
                pointerEvents: Math.abs(delta) > 1 ? 'none' : 'auto',
              }}
              onClick={() => {
                if (!central) onIndice(i);
              }}
            >
              <div
                className="h-2 w-full shrink-0"
                style={{
                  background: `linear-gradient(90deg, ${era?.cor ?? '#8a6d3b'}, ${(era?.cor ?? '#8a6d3b')}88)`,
                }}
              />
              <div className="min-h-0 flex-1 overflow-y-auto p-4">
                <p
                  className="text-[11px] font-bold uppercase tracking-wide"
                  style={{ color: era?.cor ?? '#8a6d3b' }}
                >
                  {era?.titulo} · {rotuloDataEvento(evento)}
                  {evento.fonteHistorica ? ' · fonte histórica' : ''}
                </p>
                <h3 className="mt-1 text-xl font-bold leading-snug text-stone-900">
                  {evento.titulo}
                </h3>
                <p className="mt-1.5 text-sm font-medium leading-relaxed text-stone-700">
                  {evento.resumo}
                </p>
                {central ? (
                  <>
                    <p className="mt-3 text-sm leading-relaxed text-stone-800">
                      {evento.detalhe}
                    </p>
                    {evento.curiosidades ? (
                      <div className="mt-3 rounded-2xl bg-amber-50 p-3">
                        <p className="text-[11px] font-bold uppercase tracking-wide text-amber-800">
                          Detalhe e curiosidades
                        </p>
                        <p className="mt-1 text-sm leading-relaxed text-stone-800">
                          {evento.curiosidades}
                        </p>
                      </div>
                    ) : null}
                    {evento.simultaneo ? (
                      <p className="mt-3 text-sm leading-relaxed text-stone-700">
                        <strong>Ao mesmo tempo:</strong> {evento.simultaneo}
                      </p>
                    ) : null}
                    {evento.guerra ? (
                      <p className="mt-2 text-sm leading-relaxed text-stone-700">
                        <strong>Guerra:</strong> {evento.guerra}
                      </p>
                    ) : null}
                    {evento.profecia ? (
                      <p className="mt-2 text-sm leading-relaxed text-stone-700">
                        <strong>Profecia:</strong> {evento.profecia}
                      </p>
                    ) : null}
                    {evento.pessoas.length > 0 ? (
                      <p className="mt-3 text-sm text-stone-600">
                        <strong>Pessoas:</strong> {evento.pessoas.join(', ')}
                      </p>
                    ) : null}
                    {evento.lugares.length > 0 ? (
                      <p className="mt-1 text-sm text-stone-600">
                        <strong>Lugares:</strong>{' '}
                        {evento.lugares.map((lugar) => lugar.nome).join(', ')}
                      </p>
                    ) : null}
                    {evento.referencias.length > 0 ? (
                      <div className="mt-3 flex flex-wrap gap-2 pb-1">
                        {evento.referencias.map((referencia) => (
                          <button
                            key={`${referencia.bookId}-${referencia.chapter}-${referencia.verse}`}
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              onAbrirVersiculo(referencia, evento.titulo);
                            }}
                            className="min-h-[44px] rounded-full bg-emerald-800 px-3 text-sm font-bold text-white"
                          >
                            {referencia.rotulo}
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </>
                ) : (
                  <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-stone-400">
                    {delta > 0 ? 'Vem aí — toque para aproximar' : 'Já passou — toque para voltar'}
                  </p>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <button
          type="button"
          aria-label="Evento anterior"
          disabled={indice === 0}
          onClick={() => onIndice(indice - 1)}
          className="min-h-[48px] rounded-full border border-stone-300 bg-white px-4 text-sm font-bold text-stone-800 disabled:opacity-40"
        >
          ← Anterior
        </button>
        <div className="text-center">
          <p className="text-sm font-bold text-stone-800">
            {indice + 1} de {total}
          </p>
          <button
            type="button"
            aria-pressed={avancoAutomatico}
            onClick={() => setAvancoAutomatico(!avancoAutomatico)}
            className="min-h-[44px] px-2 text-xs font-bold text-emerald-800 underline"
          >
            {avancoAutomatico ? 'Parar avanço automático' : 'Avançar sozinho'}
          </button>
        </div>
        <button
          type="button"
          aria-label="Próximo evento"
          disabled={indice >= total - 1}
          onClick={() => onIndice(indice + 1)}
          className="min-h-[48px] rounded-full border border-stone-300 bg-white px-4 text-sm font-bold text-stone-800 disabled:opacity-40"
        >
          Próximo →
        </button>
      </div>
    </div>
  );
}
