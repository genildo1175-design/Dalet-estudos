import { useState } from 'react';
import { SumarioRevista } from '../ui/SumarioRevista';
import { ListaFaixas, PlayerDalet, type FaixaPlayer } from '../player/PlayerDalet';
import type { DaletModuleProps } from '../types/navigation';

/** Rádio Dalet: hinos instrumentais. Faixa de Scott Buckley,
 * CC BY 4.0, crédito visível. Player modular fora do core. */
const FAIXAS: FaixaPlayer[] = [{
  id: 'o-come-all-ye-faithful',
  titulo: 'O Come All Ye Faithful',
  artista: 'Scott Buckley · instrumental',
  audioSrc: '/radio/scott-buckley-o-come-all-ye-faithful.mp3',
  duracaoSegundos: 146,
}];
const CREDITO = "'O Come All Ye Faithful' by Scott Buckley - released under CC-BY 4.0. www.scottbuckley.com.au";

export default function RadioDaletModule({ onNavigateModule }: DaletModuleProps) {
  const [indice, setIndice] = useState(0);
  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-5 lg:px-6">
      <SumarioRevista rotulo="DALET | RÁDIO" titulo="DALET | RÁDIO"
        chamada="Hinos instrumentais para ouvir."
        itens={[{ id: 'radio-agora', rotulo: 'Tocando agora' }, { id: 'radio-grade', rotulo: 'Grade' }, { id: 'radio-credito', rotulo: 'Crédito e licença' }]} />
      <section id="radio-agora" className="mx-auto max-w-2xl py-6">
        <h2 className="dalet-serif text-3xl font-semibold">Tocando agora</h2>
        <div className="mt-4">
          <PlayerDalet faixas={FAIXAS} indice={indice} aoTrocar={setIndice}
            aoVoltar={() => onNavigateModule('inicio')} rotuloVoltar="Voltar ao início" />
        </div>
        <p className="mt-3 text-sm">A seguir: {FAIXAS[(indice + 1) % FAIXAS.length].titulo}</p>
      </section>
      <section id="radio-grade" className="mx-auto max-w-2xl border-t border-black/10 py-6">
        <h2 className="dalet-serif text-3xl font-semibold">Grade</h2>
        <div className="mt-3"><ListaFaixas faixas={FAIXAS} indice={indice} aoEscolher={setIndice} /></div>
      </section>
      <section id="radio-credito" className="mx-auto max-w-2xl border-t border-black/10 py-6">
        <h2 className="dalet-serif text-3xl font-semibold">Crédito e licença</h2>
        <p className="mt-2 text-[15px] leading-relaxed">{CREDITO}</p>
        <p className="mt-2 text-sm"><a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer" className="underline">Licença CC BY 4.0</a></p>
      </section>
    </div>
  );
}
