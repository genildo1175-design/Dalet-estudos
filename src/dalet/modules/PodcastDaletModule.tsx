import { useEffect, useRef, useState } from 'react';
import { SumarioRevista } from '../ui/SumarioRevista';
import { abrirVersiculo } from '../core/destinos';
import type { DaletModuleProps } from '../types/navigation';
import capaMoody from '../../assets/images/podcast/capa-moody-bencao.webp';

/**
 * Podcast do Dalet — episódio piloto (23 dez 2026).
 * Leitura narrada de texto já publicado na Biblioteca:
 * D. L. Moody, "A bênção dos pecados perdoados" (Short Talks,
 * 1900, domínio público). Tradução e narração por IA, não
 * revisadas, seladas na tela. Progresso salvo no aparelho.
 * Página no padrão Genealogias; uma entrada por função —
 * o player daqui não duplica a narração do Leitor nem a
 * música de leitura.
 */

const AUDIO_SRC = '/podcast/moody-bencao-pecados-perdoados.mp3';
const DURACAO_SEGUNDOS = 626;
const CHAVE_PROGRESSO = 'dalet-podcast-progresso-v1';

const REFERENCIAS: { rotulo: string; bookId: string; chapter: number; verse: number }[] = [
  { rotulo: 'Salmo 32:1', bookId: 'sal', chapter: 32, verse: 1 },
  { rotulo: 'Provérbios 28:13', bookId: 'pro', chapter: 28, verse: 13 },
  { rotulo: 'Romanos 8:33', bookId: 'rom', chapter: 8, verse: 33 },
  { rotulo: 'Miqueias 7:19', bookId: 'miq', chapter: 7, verse: 19 },
  { rotulo: 'Isaías 38:17', bookId: 'isa', chapter: 38, verse: 17 },
  { rotulo: 'Isaías 44:22', bookId: 'isa', chapter: 44, verse: 22 },
  { rotulo: 'Salmo 103:12', bookId: 'sal', chapter: 103, verse: 12 },
  { rotulo: '1 João 1:9', bookId: '1jo', chapter: 1, verse: 9 },
];

const PARTES = [
  'O modo do homem de cobrir o pecado',
  'Nas profundezas do mar',
  'Atrás das costas de Deus',
  'Apagados como uma nuvem',
  'Removidos para tão longe quanto o oriente do ocidente',
];

function formatarTempo(segundos: number): string {
  const total = Math.max(0, Math.floor(segundos));
  const min = Math.floor(total / 60);
  const seg = total % 60;
  return `${min}:${String(seg).padStart(2, '0')}`;
}

export default function PodcastDaletModule({ onNavigateModule }: DaletModuleProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [tocando, setTocando] = useState(false);
  const [posicao, setPosicao] = useState(0);
  const [duracao, setDuracao] = useState(DURACAO_SEGUNDOS);
  const [velocidade, setVelocidade] = useState(1);

  // Progresso salvo no aparelho: reabrir volta onde parou.
  useEffect(() => {
    try {
      const salvo = Number(localStorage.getItem(CHAVE_PROGRESSO));
      if (Number.isFinite(salvo) && salvo > 5 && salvo < DURACAO_SEGUNDOS - 10) {
        setPosicao(salvo);
      }
    } catch {
      // sem armazenamento, o episódio começa do início
    }
  }, []);

  const salvarProgresso = (segundos: number) => {
    try {
      localStorage.setItem(CHAVE_PROGRESSO, String(Math.floor(segundos)));
    } catch {
      // aparelho sem espaço: ouvir continua normal
    }
  };

  const alternar = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      if (audio.currentTime < 1 && posicao > 5) audio.currentTime = posicao;
      void audio.play();
    } else {
      audio.pause();
    }
  };

  const buscar = (segundos: number) => {
    const audio = audioRef.current;
    setPosicao(segundos);
    salvarProgresso(segundos);
    if (audio) audio.currentTime = segundos;
  };

  const mudarVelocidade = (valor: number) => {
    setVelocidade(valor);
    if (audioRef.current) audioRef.current.playbackRate = valor;
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-5 lg:px-6">
      <SumarioRevista
        rotulo="DALET | PODCAST"
        titulo="DALET | PODCAST"
        chamada="Leituras narradas dos clássicos da fé, para ouvir com a Bíblia aberta."
        itens={[
          { id: 'podcast-episodio', rotulo: 'Episódio' },
          { id: 'podcast-sobre', rotulo: 'Sobre o episódio' },
          { id: 'podcast-referencias', rotulo: 'Referências bíblicas' },
        ]}
      />

      <section id="podcast-episodio" className="py-8">
        <h2 className="dalet-serif text-3xl font-semibold">Episódio</h2>
        <div className="mt-6 grid gap-6 md:grid-cols-[320px_1fr] md:items-start">
          <img
            src={capaMoody}
            alt="Ilustração: Bíblia aberta sob luz dourada, entre cortinas verdes"
            className="w-full rounded-2xl border border-black/10 shadow"
            loading="lazy"
          />
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8a6d2f]">
              D. L. Moody · Clássicos da fé
            </p>
            <h3 className="dalet-serif mt-2 text-4xl font-semibold leading-tight">
              A bênção dos pecados perdoados
            </h3>
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed">
              “Bem-aventurado aquele cuja transgressão é perdoada, cujo pecado é
              coberto.” Moody mostra os dois modos de cobrir o pecado — o modo do
              homem e o modo de Deus — e as quatro expressões com que a Bíblia
              descreve o perdão: lançado nas profundezas do mar, atrás das costas
              de Deus, apagado como uma nuvem e removido para tão longe quanto o
              oriente está do ocidente.
            </p>
            <p className="mt-3 text-sm">
              Duração {formatarTempo(DURACAO_SEGUNDOS)} · Narração por IA · Tradução
              por IA · não revisada
            </p>

            <div className="mt-6 rounded-2xl border border-black/10 bg-white/60 p-4 shadow-sm">
              <audio
                ref={audioRef}
                src={AUDIO_SRC}
                preload="metadata"
                onPlay={() => setTocando(true)}
                onPause={() => setTocando(false)}
                onEnded={() => {
                  setTocando(false);
                  setPosicao(0);
                  salvarProgresso(0);
                }}
                onLoadedMetadata={(e) => {
                  if (Number.isFinite(e.currentTarget.duration)) {
                    setDuracao(e.currentTarget.duration);
                  }
                  e.currentTarget.playbackRate = velocidade;
                }}
                onTimeUpdate={(e) => {
                  setPosicao(e.currentTarget.currentTime);
                  salvarProgresso(e.currentTarget.currentTime);
                }}
              />
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={alternar}
                  aria-label={tocando ? 'Pausar o episódio' : 'Ouvir o episódio'}
                  className="rounded-full bg-[#1d3a24] px-6 py-3 text-sm font-semibold text-[#f3e9c8] shadow transition hover:bg-[#27492e]"
                >
                  {tocando ? 'Pausar' : posicao > 5 ? 'Continuar ouvindo' : 'Ouvir'}
                </button>
                <button
                  type="button"
                  onClick={() => buscar(Math.max(0, posicao - 15))}
                  className="rounded-full border border-black/15 px-4 py-2 text-sm font-medium"
                >
                  −15 s
                </button>
                <button
                  type="button"
                  onClick={() => buscar(Math.min(duracao, posicao + 15))}
                  className="rounded-full border border-black/15 px-4 py-2 text-sm font-medium"
                >
                  +15 s
                </button>
                <span className="text-sm tabular-nums" aria-live="off">
                  {formatarTempo(posicao)} / {formatarTempo(duracao)}
                </span>
                <label className="ml-auto flex items-center gap-2 text-sm">
                  Velocidade
                  <select
                    value={velocidade}
                    onChange={(e) => mudarVelocidade(Number(e.target.value))}
                    className="rounded-lg border border-black/15 bg-transparent px-2 py-1"
                  >
                    <option value={0.75}>0,75×</option>
                    <option value={1}>1×</option>
                    <option value={1.25}>1,25×</option>
                    <option value={1.5}>1,5×</option>
                  </select>
                </label>
              </div>
              <input
                type="range"
                min={0}
                max={Math.floor(duracao)}
                step={1}
                value={Math.floor(posicao)}
                onChange={(e) => buscar(Number(e.target.value))}
                aria-label="Posição do episódio"
                className="mt-4 w-full accent-[#1d3a24]"
              />
              {posicao > 5 && !tocando ? (
                <p className="mt-2 text-sm">Você parou em {formatarTempo(posicao)}.</p>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <section id="podcast-sobre" className="border-t border-black/10 py-8">
        <h2 className="dalet-serif text-3xl font-semibold">Sobre o episódio</h2>
        <div className="mt-4 grid gap-6 md:grid-cols-2">
          <div>
            <p className="text-[15px] leading-relaxed">
              Texto de D. L. Moody (1837–1899), de <em>Short Talks</em> (edição
              Fleming H. Revell, 1900), em domínio público. A tradução para o
              português e a narração foram geradas por inteligência artificial e
              ainda não foram revisadas. O texto completo está na Biblioteca, em
              Clássicos da fé, para ler junto.
            </p>
            <button
              type="button"
              onClick={() => onNavigateModule('biblioteca-biblica')}
              className="mt-4 rounded-full border border-black/15 px-5 py-2 text-sm font-semibold"
            >
              Ler na Biblioteca
            </button>
          </div>
          <ol className="list-decimal space-y-2 pl-6 text-[15px] leading-relaxed">
            {PARTES.map((parte) => (
              <li key={parte}>{parte}</li>
            ))}
          </ol>
        </div>
      </section>

      <section id="podcast-referencias" className="border-t border-black/10 py-8">
        <h2 className="dalet-serif text-3xl font-semibold">Referências bíblicas</h2>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed">
          Toque numa referência para abrir o Leitor no livro, capítulo e versículo
          exatos.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {REFERENCIAS.map((ref) => (
            <button
              key={ref.rotulo}
              type="button"
              onClick={() =>
                onNavigateModule(
                  'leitura-biblica',
                  abrirVersiculo(ref.bookId, ref.chapter, ref.verse),
                )
              }
              className="rounded-full border border-[#8a6d2f]/50 px-4 py-2 text-sm font-medium transition hover:bg-[#f3e9c8]/60"
            >
              {ref.rotulo}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
