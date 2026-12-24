import { useState } from 'react';
import { SumarioRevista } from '../ui/SumarioRevista';
import { ListaFaixas, PlayerDalet, type FaixaPlayer } from '../player/PlayerDalet';
import type { DaletModuleProps } from '../types/navigation';

/** Rádio Dalet: hinos instrumentais. Scott Buckley CC BY 4.0 e
 * banda da Força Aérea dos EUA, domínio público, créditos visíveis.
 * Player modular fora do core. */
const FAIXAS: FaixaPlayer[] = [
  {
    id: 'o-come-all-ye-faithful',
    titulo: 'O Come All Ye Faithful',
    artista: 'Scott Buckley · instrumental',
    audioSrc: '/radio/scott-buckley-o-come-all-ye-faithful.mp3',
    duracaoSegundos: 146,
  },
  {
    id: 'amazing-grace-usaf-band',
    titulo: 'Amazing Grace',
    artista: 'Banda da Força Aérea dos EUA · cordas',
    audioSrc: '/radio/amazing-grace-usaf-band.mp3',
    duracaoSegundos: 125,
  },
  {
    id: 'ride-on-shining-glory',
    titulo: 'Ride On, Shining Glory',
    artista: 'Sascha Ende',
    audioSrc: '/radio/sascha-ende-ride-on-shining-glory.mp3',
    duracaoSegundos: 310,
  },
  {
    id: 'amazing-grace-sascha-ende',
    titulo: 'Amazing Grace',
    artista: 'Sascha Ende · instrumental',
    audioSrc: '/radio/sascha-ende-amazing-grace.mp3',
    duracaoSegundos: 360,
  },
  {
    id: 'emotional-piano',
    titulo: 'Emotional Piano',
    artista: 'Sascha Ende · piano',
    audioSrc: '/radio/sascha-ende-emotional-piano.mp3',
    duracaoSegundos: 168,
  },
];
const CREDITOS = [
  "'O Come All Ye Faithful' by Scott Buckley - released under CC-BY 4.0. www.scottbuckley.com.au",
  "'Amazing Grace' — United States Air Force Band Strolling Strings, domínio público, via Wikimedia Commons.",
  "'Ride On, Shining Glory', 'Amazing Grace' e 'Emotional Piano' by Sascha Ende - released under CC-BY 4.0. ende.app",
];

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
        {CREDITOS.map((credito) => (
          <p key={credito} className="mt-2 text-[15px] leading-relaxed">{credito}</p>
        ))}
        <p className="mt-2 text-sm"><a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer" className="underline">Licença CC BY 4.0</a></p>
      </section>
    </div>
  );
}
