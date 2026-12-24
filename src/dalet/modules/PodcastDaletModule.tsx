import { useEffect, useRef, useState } from 'react';
import { SumarioRevista } from '../ui/SumarioRevista';
import { ListaFaixas, PlayerDalet, type FaixaPlayer } from '../player/PlayerDalet';
import { EVENTO_RADIO_LIGOU, radioLigada } from '../player/radioDalet';
import { abrirVersiculo } from '../core/destinos';
import type { DaletModuleProps } from '../types/navigation';
import capaMoody from '../../assets/images/podcast/cartao-moody-perdao-v2.webp';
import capaMurray from '../../assets/images/podcast/cartao-murray-amor-v2.webp';
import {
  READER_MUSIC_TRACKS,
  READER_MUSIC_LICENSE_URL,
  readerMusicCredit,
} from '../services/readerMusicService';

/**
 * Podcast do Dalet (23 dez 2026). Leituras narradas de textos
 * em domínio público já publicados na Biblioteca: D. L. Moody,
 * "A bênção dos pecados perdoados" (Short Talks, 1900) e
 * Andrew Murray, "E no seu amor" (Abide in Christ, edição
 * Fleming H. Revell, 1895). Tradução e narração por IA, não
 * revisadas, seladas na tela. Progresso salvo no aparelho,
 * um por episódio. Página no padrão Genealogias; uma entrada
 * por função — o player daqui não duplica a narração do
 * Leitor nem a música de leitura.
 */

type Referencia = { rotulo: string; bookId: string; chapter: number; verse: number };

type Episodio = {
  id: string;
  autor: string;
  titulo: string;
  resumo: string;
  sobre: string;
  partes: string[];
  audioSrc: string;
  duracaoSegundos: number;
  chaveProgresso: string;
  capa: string;
  capaAlt: string;
  referencias: Referencia[];
};

const EPISODIOS: Episodio[] = [
  {
    id: 'murray-amor',
    autor: 'Andrew Murray · Clássicos da fé',
    titulo: 'O grande amor de Deus pelos homens',
    resumo:
      '“Como o Pai me amou, assim também eu vos amei: permanecei no meu amor.” ' +
      'Murray medita nesse amor: eterno, perfeito, gentil e imutável — o amor ' +
      'com que o Pai ama o Filho é a medida do amor com que Cristo ama os seus, ' +
      'e nele o crente encontra a sua morada.',
    sobre:
      'Texto de Andrew Murray (1828–1917), meditação 22, “E no seu amor”, de ' +
      'Abide in Christ (edição Fleming H. Revell, 1895), em domínio público. ' +
      'A tradução para o português e a narração foram geradas por inteligência ' +
      'artificial e ainda não foram revisadas. A nota final do texto, sobre a ' +
      'tradução inglesa, ficou fora da narração; o texto completo está na ' +
      'Biblioteca, em Clássicos da fé, para ler junto.',
    partes: [
      'A câmara secreta do seu amor',
      'Como o Pai me amou',
      'Um amor eterno e perfeito',
      'Um amor gentil e imutável',
      'Permanecer no seu amor',
    ],
    audioSrc: '/podcast/murray-grande-amor-de-deus.mp3',
    duracaoSegundos: 698,
    chaveProgresso: 'dalet-podcast-progresso-murray-amor-v1',
    capa: capaMurray,
    capaAlt: 'Ilustração: Jesus ensinando os discípulos numa colina ao entardecer, pintura clássica verde e dourada',
    referencias: [
      { rotulo: 'João 15:9', bookId: 'joa', chapter: 15, verse: 9 },
      { rotulo: 'João 3:16', bookId: 'joa', chapter: 3, verse: 16 },
      { rotulo: 'Jeremias 31:3', bookId: 'jer', chapter: 31, verse: 3 },
      { rotulo: 'Romanos 5:8', bookId: 'rom', chapter: 5, verse: 8 },
      { rotulo: 'Efésios 3:19', bookId: 'efe', chapter: 3, verse: 19 },
      { rotulo: '1 João 4:19', bookId: '1jo', chapter: 4, verse: 19 },
    ],
  },
  {
    id: 'moody-bencao',
    autor: 'D. L. Moody · Clássicos da fé',
    titulo: 'A bênção dos pecados perdoados',
    resumo:
      '“Bem-aventurado aquele cuja transgressão é perdoada, cujo pecado é ' +
      'coberto.” Moody mostra os dois modos de cobrir o pecado — o modo do ' +
      'homem e o modo de Deus — e as quatro expressões com que a Bíblia ' +
      'descreve o perdão: lançado nas profundezas do mar, atrás das costas ' +
      'de Deus, apagado como uma nuvem e removido para tão longe quanto o ' +
      'oriente está do ocidente.',
    sobre:
      'Texto de D. L. Moody (1837–1899), de Short Talks (edição Fleming H. ' +
      'Revell, 1900), em domínio público. A tradução para o português e a ' +
      'narração foram geradas por inteligência artificial e ainda não foram ' +
      'revisadas. O texto completo está na Biblioteca, em Clássicos da fé, ' +
      'para ler junto.',
    partes: [
      'O modo do homem de cobrir o pecado',
      'Nas profundezas do mar',
      'Atrás das costas de Deus',
      'Apagados como uma nuvem',
      'Removidos para tão longe quanto o oriente do ocidente',
    ],
    audioSrc: '/podcast/moody-bencao-pecados-perdoados.mp3',
    duracaoSegundos: 626,
    chaveProgresso: 'dalet-podcast-progresso-v1',
    capa: capaMoody,
    capaAlt: 'Ilustração: o pai abraçando o filho que volta, ao amanhecer, pintura clássica verde e dourada',
    referencias: [
      { rotulo: 'Salmo 32:1', bookId: 'sal', chapter: 32, verse: 1 },
      { rotulo: 'Provérbios 28:13', bookId: 'pro', chapter: 28, verse: 13 },
      { rotulo: 'Romanos 8:33', bookId: 'rom', chapter: 8, verse: 33 },
      { rotulo: 'Miqueias 7:19', bookId: 'miq', chapter: 7, verse: 19 },
      { rotulo: 'Isaías 38:17', bookId: 'isa', chapter: 38, verse: 17 },
      { rotulo: 'Isaías 44:22', bookId: 'isa', chapter: 44, verse: 22 },
      { rotulo: 'Salmo 103:12', bookId: 'sal', chapter: 103, verse: 12 },
      { rotulo: '1 João 1:9', bookId: '1jo', chapter: 1, verse: 9 },
    ],
  },
];

function formatarTempo(segundos: number): string {
  const total = Math.max(0, Math.floor(segundos));
  const min = Math.floor(total / 60);
  const seg = total % 60;
  return `${min}:${String(seg).padStart(2, '0')}`;
}

/**
 * Fundo musical instrumental do podcast (23 dez 2026, pedido de
 * Genildo): faixas de Kevin MacLeod CC BY 4.0 já escolhidas para
 * a leitura, desligado por padrão, volume baixo sob a voz,
 * escolha salva no aparelho. Só toca junto com um episódio.
 */
const CHAVE_FUNDO = 'dalet-podcast-fundo-musical-v1';
const VOLUME_FUNDO = 0.08;

function FundoMusical({ episodioTocando }: { episodioTocando: boolean }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [ligado, setLigado] = useState(false);
  const [faixaId, setFaixaId] = useState(READER_MUSIC_TRACKS[0].id);

  useEffect(() => {
    try {
      const salvo = JSON.parse(localStorage.getItem(CHAVE_FUNDO) ?? 'null') as
        | { ligado?: boolean; faixaId?: string }
        | null;
      if (salvo) {
        setLigado(salvo.ligado === true);
        if (READER_MUSIC_TRACKS.some((t) => t.id === salvo.faixaId)) {
          setFaixaId(salvo.faixaId as string);
        }
      }
    } catch {
      // sem armazenamento, fica desligado
    }
  }, []);

  const salvar = (novoLigado: boolean, novaFaixa: string) => {
    try {
      localStorage.setItem(CHAVE_FUNDO, JSON.stringify({ ligado: novoLigado, faixaId: novaFaixa }));
    } catch {
      // preferência é conforto
    }
  };

  const faixa = READER_MUSIC_TRACKS.find((t) => t.id === faixaId) ?? READER_MUSIC_TRACKS[0];

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = VOLUME_FUNDO;
    if (ligado && episodioTocando && !radioLigada()) {
      void audio.play().catch(() => undefined);
    } else {
      audio.pause();
    }
  }, [ligado, episodioTocando, faixaId]);
  useEffect(() => {
    const parar = () => audioRef.current?.pause();
    window.addEventListener(EVENTO_RADIO_LIGOU, parar);
    return () => window.removeEventListener(EVENTO_RADIO_LIGOU, parar);
  }, []);

  return (
    <div className="mt-6 rounded-2xl border border-black/10 bg-white/60 p-4 shadow-sm">
      <audio
        ref={audioRef}
        src={`${import.meta.env.BASE_URL}musicas/${faixa.file}`}
        loop
        preload="none"
      />
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          aria-pressed={ligado}
          onClick={() => {
            const novo = !ligado;
            setLigado(novo);
            salvar(novo, faixaId);
          }}
          className="rounded-full border border-black/15 px-5 py-2 text-sm font-semibold"
        >
          Fundo musical instrumental: {ligado ? 'ligado' : 'desligado'}
        </button>
        <label className="flex items-center gap-2 text-sm">
          Faixa
          <select
            value={faixaId}
            onChange={(e) => {
              setFaixaId(e.target.value);
              salvar(ligado, e.target.value);
            }}
            className="rounded-lg border border-black/15 bg-transparent px-2 py-1"
          >
            {READER_MUSIC_TRACKS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="mt-3 text-xs leading-relaxed">
        {readerMusicCredit(faixa)}{' '}
        <a href={READER_MUSIC_LICENSE_URL} target="_blank" rel="noreferrer" className="underline">
          Licença CC BY 4.0
        </a>
        . Toca baixinho, sob a voz, só enquanto o episódio toca.
      </p>
    </div>
  );
}

export default function PodcastDaletModule({ onNavigateModule, initialDestino, destinoRequestNonce }: DaletModuleProps) {
  const [tocando, setTocando] = useState(false);
  const [indice, setIndice] = useState(0);
  const episodio = EPISODIOS[indice];
  const faixas: FaixaPlayer[] = EPISODIOS.map(e=>({id:e.id,titulo:e.titulo,artista:e.autor,audioSrc:e.audioSrc,duracaoSegundos:e.duracaoSegundos,capa:e.capa,capaAlt:e.capaAlt}));

  // Cartão da inicial leva ao episódio exato.
  useEffect(() => {
    if (initialDestino?.tipo !== 'item-biblioteca') return;
    const alvo = document.getElementById(`podcast-episodio-${initialDestino.id}`);
    alvo?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [initialDestino, destinoRequestNonce]);
  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-5 lg:px-6">
      <SumarioRevista
        rotulo="DALET | PODCAST"
        titulo="DALET | PODCAST"
        chamada="Leituras narradas dos clássicos da fé, para ouvir com a Bíblia aberta."
        itens={[
          { id: 'podcast-episodios', rotulo: 'Episódios' },
          { id: 'podcast-sobre', rotulo: 'Sobre os episódios' },
          { id: 'podcast-referencias', rotulo: 'Referências bíblicas' },
        ]}
      />

      <section id="podcast-episodios" className="mx-auto max-w-2xl py-6">
        <h2 className="dalet-serif text-3xl font-semibold">Episódios</h2>
        <div className="mt-4">
          <PlayerDalet faixas={faixas} indice={indice} aoTrocar={setIndice} velocidadeControlavel
            aoVoltar={() => onNavigateModule('inicio')} rotuloVoltar="Voltar ao início"
            aoTocar={setTocando} posicaoInicial={(()=>{try{const v=Number(localStorage.getItem(episodio.chaveProgresso));return Number.isFinite(v)&&v>5&&v<episodio.duracaoSegundos-10?v:0;}catch{return 0;}})()} aoProgresso={s=>{try{localStorage.setItem(episodio.chaveProgresso,String(Math.floor(s)));}catch{}}} />
        </div>
        <p className="mt-3 text-sm">Duração {formatarTempo(episodio.duracaoSegundos)} · Narração por IA · Tradução por IA · não revisada</p>
        <p className="mt-2 text-[15px] leading-relaxed">{episodio.resumo}</p>
        <div className="mt-4"><ListaFaixas faixas={faixas} indice={indice} aoEscolher={setIndice} /></div>
        <FundoMusical episodioTocando={tocando} />
      </section>

      <section id="podcast-sobre" className="border-t border-black/10 py-8">
        <h2 className="dalet-serif text-3xl font-semibold">Sobre os episódios</h2>
        <div className="mt-4 grid gap-8 md:grid-cols-2">
          {EPISODIOS.map((episodio) => (
            <div key={episodio.id}>
              <h3 className="dalet-serif text-2xl font-semibold">{episodio.titulo}</h3>
              <p className="mt-3 text-[15px] leading-relaxed">{episodio.sobre}</p>
              <ol className="mt-4 list-decimal space-y-2 pl-6 text-[15px] leading-relaxed">
                {episodio.partes.map((parte) => (
                  <li key={parte}>{parte}</li>
                ))}
              </ol>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => onNavigateModule('biblioteca-biblica')}
          className="mt-6 rounded-full border border-black/15 px-5 py-2 text-sm font-semibold"
        >
          Ler na Biblioteca
        </button>
      </section>

      <section id="podcast-referencias" className="border-t border-black/10 py-8">
        <h2 className="dalet-serif text-3xl font-semibold">Referências bíblicas</h2>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed">
          Toque numa referência para abrir o Leitor no livro, capítulo e versículo
          exatos.
        </p>
        {EPISODIOS.map((episodio) => (
          <div key={episodio.id} className="mt-5">
            <h3 className="dalet-serif text-xl font-semibold">{episodio.titulo}</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {episodio.referencias.map((ref) => (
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
          </div>
        ))}
      </section>
    </div>
  );
}
