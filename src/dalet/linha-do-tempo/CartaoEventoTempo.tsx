import { useState } from 'react';
import { ERAS } from './dados';
import { focoDoEvento, imagemDoEvento } from './imagens';
import { rotuloDataEvento } from './motor';
import type { EventoTempo, ReferenciaBiblica } from './contracts';

/**
 * O card da Linha do Tempo (18 dez 2026): um só, em três lugares —
 * flutuando na Perspectiva, na ficha da lista e ao tocar num ponto
 * do mapa do Atlas. Capa cinematográfica com o rosto inteiro
 * (ponto focal por imagem), título, data e resumo; "Todos os detalhes"
 * abre a ficha completa (detalhe, curiosidades, simultâneo, guerra,
 * profecia, pessoas, lugares e referências clicáveis), sem truncar
 * nada. O texto é sempre texto real do aplicativo.
 */
export interface CartaoEventoTempoProps {
  evento: EventoTempo;
  onAbrirVersiculo: (referencia: ReferenciaBiblica, tituloEvento: string) => void;
  /** Mostra "Ver no mapa" quando o evento tem lugar ou rota. */
  onVerMapa?: () => void;
  onFechar?: () => void;
  /** Começa com os detalhes abertos (ficha da lista e ponto do mapa). */
  detalhesAbertos?: boolean;
  /** Carrega a capa já (card central); os demais esperam. */
  capaPrioritaria?: boolean;
}

export function CartaoEventoTempo({
  evento,
  onAbrirVersiculo,
  onVerMapa,
  onFechar,
  detalhesAbertos = false,
  capaPrioritaria = false,
}: CartaoEventoTempoProps) {
  const [aberto, setAberto] = useState(detalhesAbertos);
  const era = ERAS.find((e) => e.id === evento.eraId);
  const cor = era?.cor ?? '#8a6d3b';

  return (
    <div className="flex min-h-0 w-full min-w-0 flex-1 flex-col">
      <figure className="relative shrink-0">
        <img
          src={imagemDoEvento(evento)}
          alt={`Ilustração da era ${era?.titulo ?? ''}: ${evento.titulo}`}
          loading={capaPrioritaria ? 'eager' : 'lazy'}
          decoding="async"
          className="h-[212px] w-full object-cover sm:h-[252px]"
          style={{ objectPosition: focoDoEvento(evento) }}
        />
        {onFechar ? (
          <button
            type="button"
            aria-label="Fechar card"
            onClick={(event) => {
              event.stopPropagation();
              onFechar();
            }}
            className="absolute right-2 top-2 flex h-[44px] w-[44px] items-center justify-center rounded-full bg-black/55 text-xl text-white"
          >
            ×
          </button>
        ) : null}
      </figure>

      <div className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden px-4 pb-4">
        <p
          className="pt-3 text-[11px] font-bold uppercase tracking-wide"
          style={{ color: cor }}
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

        <div className="sticky top-0 z-10 -mx-4 mt-3 flex flex-wrap gap-2 bg-white/95 px-4 py-2 backdrop-blur">
          <button
            type="button"
            aria-expanded={aberto}
            onClick={(event) => {
              event.stopPropagation();
              setAberto(!aberto);
            }}
            className="min-h-[44px] rounded-full bg-[#2C3B24] px-4 text-sm font-bold text-white"
          >
            {aberto ? 'Fechar detalhes' : 'Todos os detalhes'}
          </button>
          {onVerMapa ? (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onVerMapa();
              }}
              className="min-h-[44px] rounded-full border border-[#2C3B24] bg-white px-4 text-sm font-bold text-[#2C3B24]"
            >
              Ver no mapa
            </button>
          ) : null}
        </div>

        {aberto ? (
          <div>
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
                    key={`${referencia.bookId}-${referencia.chapter}-${referencia.verse}-${referencia.rotulo}`}
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      onAbrirVersiculo(referencia, evento.titulo);
                    }}
                    className="min-h-[44px] rounded-full bg-emerald-800 px-3 text-sm font-bold text-white"
                  >
                    {referencia.rotulo} no Leitor
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
