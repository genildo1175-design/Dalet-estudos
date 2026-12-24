import { useSyncExternalStore } from 'react';
import { SumarioRevista } from '../ui/SumarioRevista';
import {
  CREDITOS_RADIO,
  FAIXAS_RADIO,
  assinarRadio,
  estadoRadio,
  ligarRadio,
  pararRadio,
} from '../player/radioDalet';
import type { DaletModuleProps } from '../types/navigation';

/**
 * Rádio Dalet (redesenho de 24 dez 2026): rádio de verdade. Ligar
 * toca já, no ponto da grade, no miniplayer do canto que persiste
 * entre telas. Sem player grande, sem adiantar/atrasar. Esta página
 * guarda a grade e os créditos.
 */
export default function RadioDaletModule({ onNavigateModule }: DaletModuleProps) {
  const estado = useSyncExternalStore(assinarRadio, estadoRadio, estadoRadio);
  const faixa = FAIXAS_RADIO[estado.indice];
  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-5 lg:px-6">
      <SumarioRevista rotulo="DALET | RÁDIO" titulo="DALET | RÁDIO"
        chamada="Hinos instrumentais para ouvir."
        itens={[{ id: 'radio-agora', rotulo: 'Tocando agora' }, { id: 'radio-grade', rotulo: 'Grade' }, { id: 'radio-credito', rotulo: 'Crédito e licença' }]} />
      <section id="radio-agora" className="mx-auto max-w-2xl py-6">
        <h2 className="dalet-serif text-3xl font-semibold">Tocando agora</h2>
        {estado.ligada ? (
          <>
            <p className="mt-3 text-lg font-semibold">{faixa.titulo}</p>
            <p className="text-sm">{faixa.artista}</p>
            <button type="button" onClick={pararRadio}
              className="mt-4 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#173F1B] px-6 font-bold text-white cursor-pointer">
              Parar a rádio
            </button>
          </>
        ) : (
          <button type="button" onClick={ligarRadio}
            className="mt-4 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#173F1B] px-6 font-bold text-white cursor-pointer">
            Ligar a rádio
          </button>
        )}
        <button type="button" onClick={() => onNavigateModule('inicio')}
          className="ml-3 mt-4 inline-flex min-h-[48px] items-center rounded-full border border-black/20 px-5 font-semibold cursor-pointer">
          Voltar ao início
        </button>
      </section>
      <section id="radio-grade" className="mx-auto max-w-2xl border-t border-black/10 py-6">
        <h2 className="dalet-serif text-3xl font-semibold">Grade</h2>
        <ul className="mt-3 divide-y divide-black/10">
          {FAIXAS_RADIO.map((item, i) => (
            <li key={item.id} className="flex items-baseline justify-between gap-3 py-2.5">
              <span className={estado.ligada && i === estado.indice ? 'font-bold' : ''}>
                {item.titulo}
                <span className="block text-sm font-normal">{item.artista}</span>
              </span>
              {estado.ligada && i === estado.indice && (
                <span className="shrink-0 text-sm font-semibold">Tocando</span>
              )}
            </li>
          ))}
        </ul>
      </section>
      <section id="radio-credito" className="mx-auto max-w-2xl border-t border-black/10 py-6">
        <h2 className="dalet-serif text-3xl font-semibold">Crédito e licença</h2>
        {CREDITOS_RADIO.map((credito) => (
          <p key={credito} className="mt-2 text-[15px] leading-relaxed">{credito}</p>
        ))}
        <p className="mt-2 text-sm"><a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer" className="underline">Licença CC BY 4.0</a></p>
      </section>
    </div>
  );
}
