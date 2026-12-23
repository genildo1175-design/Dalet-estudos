import { useEffect, useRef, useState } from 'react';
import { SumarioRevista } from '../ui/SumarioRevista';

/**
 * Rádio Dalet (23 dez 2026, pedido de Genildo): sequência
 * contínua pelo relógio — quem entra no mesmo horário ouve
 * o mesmo ponto da grade. Nesta etapa, uma faixa só, escolhida
 * e ouvida por Genildo: "O Come All Ye Faithful", de Scott
 * Buckley, CC BY 4.0, crédito visível na tela. Página no
 * padrão Genealogias; uma entrada por função, no menu Ouvir,
 * ao lado do Podcast, sem duplicar o player dele.
 */

const FAIXA = {
  titulo: 'O Come All Ye Faithful',
  tituloPt: 'Vinde, fiéis, vinde',
  autor: 'Scott Buckley',
  audioSrc: '/radio/scott-buckley-o-come-all-ye-faithful.mp3',
  duracaoSegundos: 146,
  credito:
    "'O Come All Ye Faithful' by Scott Buckley - released under CC-BY 4.0. www.scottbuckley.com.au",
  licencaUrl: 'https://creativecommons.org/licenses/by/4.0/',
};

function formatarTempo(segundos: number): string {
  const total = Math.max(0, Math.floor(segundos));
  const min = Math.floor(total / 60);
  const seg = total % 60;
  return `${min}:${String(seg).padStart(2, '0')}`;
}

/** Ponto da grade pelo relógio: todos ouvem o mesmo trecho. */
function posicaoNoRelogio(duracao: number): number {
  return (Date.now() / 1000) % duracao;
}

export default function RadioDaletModule() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [tocando, setTocando] = useState(false);
  const [posicao, setPosicao] = useState(0);
  const [duracao, setDuracao] = useState(FAIXA.duracaoSegundos);

  // Relógio da grade andando mesmo com a rádio pausada.
  useEffect(() => {
    const relogio = window.setInterval(() => {
      if (!tocando) setPosicao(posicaoNoRelogio(duracao));
    }, 1000);
    return () => window.clearInterval(relogio);
  }, [tocando, duracao]);

  const alternar = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      // Entra no ponto do relógio, como numa emissora.
      audio.currentTime = posicaoNoRelogio(duracao);
      void audio.play();
    } else {
      audio.pause();
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-5 lg:px-6">
      <SumarioRevista
        rotulo="DALET | RÁDIO"
        titulo="DALET | RÁDIO"
        chamada="Hinos instrumentais em sequência contínua, pelo relógio."
        itens={[
          { id: 'radio-agora', rotulo: 'Tocando agora' },
          { id: 'radio-grade', rotulo: 'Grade' },
          { id: 'radio-credito', rotulo: 'Crédito e licença' },
        ]}
      />

      <section id="radio-agora" className="py-8">
        <h2 className="dalet-serif text-3xl font-semibold">Tocando agora</h2>
        <div className="mt-6 rounded-2xl border border-black/10 bg-white/60 p-5 shadow-sm">
          <audio
            ref={audioRef}
            src={FAIXA.audioSrc}
            loop
            preload="metadata"
            onPlay={() => setTocando(true)}
            onPause={() => setTocando(false)}
            onLoadedMetadata={(e) => {
              if (Number.isFinite(e.currentTarget.duration)) {
                setDuracao(e.currentTarget.duration);
              }
            }}
            onTimeUpdate={(e) => setPosicao(e.currentTarget.currentTime)}
          />
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8a6d2f]">
            {FAIXA.autor} · instrumental
          </p>
          <h3 className="dalet-serif mt-2 text-4xl font-semibold leading-tight">
            {FAIXA.titulo}
          </h3>
          <p className="mt-2 text-[15px] leading-relaxed">
            {FAIXA.tituloPt} — hino clássico em arranjo orquestral, para ouvir
            com a Bíblia aberta. A rádio entra no ponto do relógio: quem abre
            no mesmo horário ouve o mesmo trecho.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={alternar}
              aria-label={tocando ? 'Pausar a Rádio Dalet' : 'Ouvir a Rádio Dalet'}
              className="rounded-full bg-[#1d3a24] px-6 py-3 text-sm font-semibold text-[#f3e9c8] shadow transition hover:bg-[#27492e]"
            >
              {tocando ? 'Pausar' : 'Ouvir a rádio'}
            </button>
            <span className="text-sm tabular-nums" aria-live="off">
              {formatarTempo(posicao)} / {formatarTempo(duracao)}
            </span>
          </div>
          <div
            className="mt-4 h-2 w-full overflow-hidden rounded-full bg-black/10"
            role="progressbar"
            aria-label="Posição na faixa"
            aria-valuemin={0}
            aria-valuemax={Math.floor(duracao)}
            aria-valuenow={Math.floor(posicao)}
          >
            <div
              className="h-full bg-[#1d3a24] transition-[width] duration-500"
              style={{ width: `${duracao > 0 ? (posicao / duracao) * 100 : 0}%` }}
            />
          </div>
          <p className="mt-4 text-sm">
            A seguir: {FAIXA.titulo} — {FAIXA.autor}
          </p>
        </div>
      </section>

      <section id="radio-grade" className="border-t border-black/10 py-8">
        <h2 className="dalet-serif text-3xl font-semibold">Grade</h2>
        <ol className="mt-4 space-y-3">
          <li className="flex flex-wrap items-baseline gap-x-3 rounded-2xl border border-black/10 bg-white/60 px-5 py-4 shadow-sm">
            <span className="dalet-serif text-xl font-semibold">{FAIXA.titulo}</span>
            <span className="text-sm">{FAIXA.autor}</span>
            <span className="ml-auto text-sm tabular-nums">
              {formatarTempo(FAIXA.duracaoSegundos)} · em sequência contínua
            </span>
          </li>
        </ol>
      </section>

      <section id="radio-credito" className="border-t border-black/10 py-8">
        <h2 className="dalet-serif text-3xl font-semibold">Crédito e licença</h2>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed">{FAIXA.credito}</p>
        <p className="mt-2 text-sm">
          <a href={FAIXA.licencaUrl} target="_blank" rel="noreferrer" className="underline">
            Licença CC BY 4.0
          </a>
        </p>
      </section>
    </div>
  );
}
