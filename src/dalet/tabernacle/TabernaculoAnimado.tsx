import { useEffect, useRef, useState } from 'react';
import type { TabernacleHostBridge } from './contracts';
import IMG_CHEGADA from '../../assets/images/tabernaculo/chegada-atrio.webp';
import IMG_PORTA from '../../assets/images/tabernaculo/porta-atrio.webp';
import IMG_ALTAR from '../../assets/images/tabernaculo/altar-holocausto.webp';
import IMG_BACIA from '../../assets/images/tabernaculo/bacia-bronze.webp';
import IMG_ENTRADA from '../../assets/images/tabernaculo/entrada-tenda.webp';
import IMG_LUGAR_SANTO from '../../assets/images/tabernaculo/lugar-santo.webp';
import IMG_CANDELABRO from '../../assets/images/tabernaculo/candelabro.webp';
import IMG_MESA from '../../assets/images/tabernaculo/mesa-paes.webp';
import IMG_INCENSO_VEU from '../../assets/images/tabernaculo/altar-incenso-veu.webp';
import IMG_SANTO_SANTOS from '../../assets/images/tabernaculo/santo-dos-santos.webp';
import IMG_ARCA from '../../assets/images/tabernaculo/arca-alianca.webp';

/**
 * Trajeto animado do sacerdote pelo Tabernáculo (18 dez 2026).
 * Leve por camadas: só a cena atual e a próxima carregam; sem vídeo.
 * Cada parada abre a ficha que já existe na página (sem duplicar
 * conteúdo) e as referências abrem no Leitor pela ponte do módulo.
 */

interface ParadaTrajeto {
  id: string;
  titulo: string;
  zona: string;
  texto: string;
  imagem: string;
  elementoId: string;
  referencia: { bookId: string; bookName: string; chapter: number; verse: number; rotulo: string };
}

export const PARADAS_TABERNACULO: ParadaTrajeto[] = [
  {
    id: 'chegada',
    titulo: 'Chegada ao átrio',
    zona: 'Ao redor do Tabernáculo',
    texto:
      'As cortinas de linho branco cercam o átrio no meio do acampamento. O sacerdote se aproxima da única entrada, do lado leste.',
    imagem: IMG_CHEGADA,
    elementoId: 'patio-externo',
    referencia: { bookId: 'exo', bookName: 'Êxodo', chapter: 27, verse: 9, rotulo: 'Êxodo 27:9' },
  },
  {
    id: 'porta',
    titulo: 'A porta do átrio',
    zona: 'Primeira porta',
    texto:
      'A porta bordada em azul, púrpura e carmesim é o caminho de entrada. Quem vem oferecer o sacrifício entra por aqui, trazendo a oferta ao sacerdote.',
    imagem: IMG_PORTA,
    elementoId: 'patio-externo',
    referencia: { bookId: 'exo', bookName: 'Êxodo', chapter: 27, verse: 16, rotulo: 'Êxodo 27:16' },
  },
  {
    id: 'altar',
    titulo: 'Altar do holocausto',
    zona: 'Átrio',
    texto:
      'Logo na entrada, o altar de bronze recebe os sacrifícios. O fogo arde continuamente e o sangue é aspergido ao redor do altar.',
    imagem: IMG_ALTAR,
    elementoId: 'altar-bronze',
    referencia: { bookId: 'exo', bookName: 'Êxodo', chapter: 27, verse: 1, rotulo: 'Êxodo 27:1' },
  },
  {
    id: 'bacia',
    titulo: 'Bacia de bronze',
    zona: 'Átrio',
    texto:
      'Entre o altar e a tenda, o sacerdote lava as mãos e os pés na bacia de bronze antes de entrar para ministrar.',
    imagem: IMG_BACIA,
    elementoId: 'pia-bronze',
    referencia: { bookId: 'exo', bookName: 'Êxodo', chapter: 30, verse: 18, rotulo: 'Êxodo 30:18' },
  },
  {
    id: 'entrada-tenda',
    titulo: 'Entrada da tenda',
    zona: 'Porta da tenda',
    texto:
      'A cortina bordada da entrada separa o átrio do interior. Só os sacerdotes entram para o serviço diário do Lugar Santo.',
    imagem: IMG_ENTRADA,
    elementoId: 'lugar-santo',
    referencia: { bookId: 'exo', bookName: 'Êxodo', chapter: 26, verse: 36, rotulo: 'Êxodo 26:36' },
  },
  {
    id: 'lugar-santo',
    titulo: 'O Lugar Santo',
    zona: 'Primeiro compartimento',
    texto:
      'Dentro, a luz do candelabro ilumina as tábuas cobertas de ouro. À esquerda a menorá, à direita a mesa dos pães e, ao fundo, o altar do incenso diante do véu.',
    imagem: IMG_LUGAR_SANTO,
    elementoId: 'lugar-santo',
    referencia: { bookId: 'heb', bookName: 'Hebreus', chapter: 9, verse: 2, rotulo: 'Hebreus 9:2' },
  },
  {
    id: 'candelabro',
    titulo: 'Candelabro de ouro',
    zona: 'Lugar Santo',
    texto:
      'As sete lâmpadas da menorá ardem com azeite puro de oliveiras batidas. O sacerdote as prepara de manhã e ao entardecer.',
    imagem: IMG_CANDELABRO,
    elementoId: 'candelabro',
    referencia: { bookId: 'exo', bookName: 'Êxodo', chapter: 25, verse: 31, rotulo: 'Êxodo 25:31' },
  },
  {
    id: 'mesa',
    titulo: 'Mesa dos pães da proposição',
    zona: 'Lugar Santo',
    texto:
      'Doze pães ficam continuamente sobre a mesa de ouro, renovados a cada sábado diante do Senhor.',
    imagem: IMG_MESA,
    elementoId: 'mesa-paes',
    referencia: { bookId: 'exo', bookName: 'Êxodo', chapter: 25, verse: 23, rotulo: 'Êxodo 25:23' },
  },
  {
    id: 'incenso-veu',
    titulo: 'Altar do incenso e o véu',
    zona: 'Diante do véu',
    texto:
      'O incenso sobe de manhã e à tarde no altar de ouro, bem diante do véu bordado com querubins que separa o Lugar Santo do Santo dos Santos.',
    imagem: IMG_INCENSO_VEU,
    elementoId: 'altar-incenso',
    referencia: { bookId: 'exo', bookName: 'Êxodo', chapter: 30, verse: 1, rotulo: 'Êxodo 30:1' },
  },
  {
    id: 'santo-dos-santos',
    titulo: 'O Santo dos Santos',
    zona: 'Segundo compartimento',
    texto:
      'Atrás do véu fica o lugar mais santo. Só o sumo sacerdote entrava, uma vez por ano, no Dia da Expiação, com sangue e incenso.',
    imagem: IMG_SANTO_SANTOS,
    elementoId: 'santo-dos-santos',
    referencia: { bookId: 'lev', bookName: 'Levítico', chapter: 16, verse: 2, rotulo: 'Levítico 16:2' },
  },
  {
    id: 'arca',
    titulo: 'Arca da Aliança',
    zona: 'Santo dos Santos',
    texto:
      'Sobre a arca, os querubins estendem as asas sobre o propiciatório, onde o sangue da expiação era aspergido. Ali Deus prometeu falar com o seu povo.',
    imagem: IMG_ARCA,
    elementoId: 'arca-alianca',
    referencia: { bookId: 'exo', bookName: 'Êxodo', chapter: 25, verse: 10, rotulo: 'Êxodo 25:10' },
  },
];

const CHAVE_VELOCIDADE = 'dalet-tabernaculo-velocidade-v1';
const CHAVE_TOCANDO = 'dalet-tabernaculo-tocando-v1';
const DURACAO_PARADA_MS = 7000;

interface TabernaculoAnimadoProps {
  hostBridge: TabernacleHostBridge;
  onSelectElementById: (id: string) => void;
}

export function TabernaculoAnimado({ hostBridge, onSelectElementById }: TabernaculoAnimadoProps) {
  const [indice, setIndice] = useState(0);
  const [progresso, setProgresso] = useState(0);
  const [velocidade, setVelocidade] = useState(() => {
    try {
      const salvo = Number(window.localStorage.getItem(CHAVE_VELOCIDADE));
      return salvo >= 0.5 && salvo <= 2 ? salvo : 1;
    } catch {
      return 1;
    }
  });
  const [tocando, setTocando] = useState(() => {
    try {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
      return window.localStorage.getItem(CHAVE_TOCANDO) !== '0';
    } catch {
      return true;
    }
  });
  const [expandido, setExpandido] = useState(false);
  const cenaRef = useRef<HTMLElement | null>(null);
  const visivelRef = useRef(true);
  const progressoRef = useRef(0);

  const parada = PARADAS_TABERNACULO[indice];
  const proxima = PARADAS_TABERNACULO[(indice + 1) % PARADAS_TABERNACULO.length];

  // Só a próxima cena é pré-carregada: camadas leves, sem baixar tudo.
  useEffect(() => {
    const img = new Image();
    img.src = proxima.imagem;
  }, [proxima.imagem]);

  // Pausa fora da tela e com a aba escondida.
  useEffect(() => {
    const el = cenaRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entradas) => {
        visivelRef.current = entradas[0]?.isIntersecting ?? true;
      },
      { threshold: 0.15 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!tocando) return;
    let raf = 0;
    let ultimo = performance.now();
    let ultimoQuadro = 0;
    const passo = (agora: number) => {
      raf = requestAnimationFrame(passo);
      const dt = agora - ultimo;
      ultimo = agora;
      if (!visivelRef.current || document.hidden) return;
      progressoRef.current += (dt * velocidade) / DURACAO_PARADA_MS;
      if (progressoRef.current >= 1) {
        progressoRef.current = 0;
        setIndice((i) => (i + 1) % PARADAS_TABERNACULO.length);
        setProgresso(0);
        return;
      }
      // ~20 quadros/s bastam para o avanço da câmera e poupam o aparelho.
      if (agora - ultimoQuadro >= 50) {
        ultimoQuadro = agora;
        setProgresso(progressoRef.current);
      }
    };
    raf = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(raf);
  }, [tocando, velocidade]);

  const irPara = (novo: number) => {
    progressoRef.current = 0;
    setProgresso(0);
    setIndice(((novo % PARADAS_TABERNACULO.length) + PARADAS_TABERNACULO.length) % PARADAS_TABERNACULO.length);
  };

  const alternarTocando = () => {
    setTocando((atual) => {
      try {
        window.localStorage.setItem(CHAVE_TOCANDO, atual ? '0' : '1');
      } catch {
        /* sem armazenamento, segue só nesta visita */
      }
      return !atual;
    });
  };

  const mudarVelocidade = (delta: number) => {
    setVelocidade((atual) => {
      const nova = Math.min(2, Math.max(0.5, Math.round((atual + delta) * 4) / 4));
      try {
        window.localStorage.setItem(CHAVE_VELOCIDADE, String(nova));
      } catch {
        /* idem */
      }
      return nova;
    });
  };

  const telaCheia = async () => {
    const el = cenaRef.current;
    if (!el) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        setExpandido(false);
      } else if (el.requestFullscreen) {
        await el.requestFullscreen();
      } else {
        setExpandido((v) => !v);
      }
    } catch {
      setExpandido((v) => !v);
    }
  };

  // Câmera avançando: aproxima devagar e cruza para a próxima cena no fim.
  const escala = 1 + progresso * 0.12;
  const opacidadeProxima = progresso > 0.85 ? (progresso - 0.85) / 0.15 : 0;

  return (
    <section
      ref={cenaRef}
      aria-label="Trajeto animado do sacerdote pelo Tabernáculo"
      className={`overflow-hidden rounded-xl border border-[#3A2F1A] bg-[#14100A] text-[#F0EDE4] ${
        expandido ? 'fixed inset-0 z-50 flex flex-col rounded-none' : ''
      }`}
    >
      <div className={`relative w-full overflow-hidden ${expandido ? 'min-h-0 flex-1' : 'aspect-[16/10] max-h-[520px] sm:aspect-[16/8]'}`}>
        <img
          key={parada.id}
          src={parada.imagem}
          alt={parada.titulo}
          className="absolute inset-0 h-full w-full object-cover object-[center_35%]"
          style={{ transform: `scale(${escala})` }}
          draggable={false}
        />
        {opacidadeProxima > 0 && (
          <img
            src={proxima.imagem}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover object-[center_35%]"
            style={{ opacity: opacidadeProxima }}
            draggable={false}
          />
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/85 to-transparent" />
        <button
          type="button"
          onClick={telaCheia}
          aria-label="Tela cheia"
          className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full bg-black/55 text-lg text-amber-100 backdrop-blur-sm transition-colors hover:bg-black/75 cursor-pointer"
        >
          ⛶
        </button>
        <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-300">
            {parada.zona} · {indice + 1} de {PARADAS_TABERNACULO.length}
          </p>
          <h2 className="mt-0.5 font-serif text-2xl font-semibold leading-tight sm:text-3xl">
            {parada.titulo}
          </h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-stone-200">{parada.texto}</p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onSelectElementById(parada.elementoId)}
              className="rounded-full border border-amber-300/60 bg-black/45 px-3.5 py-1.5 text-xs font-semibold text-amber-100 backdrop-blur-sm transition-colors hover:bg-black/70 cursor-pointer"
            >
              Detalhes desta peça
            </button>
            <button
              type="button"
              onClick={() =>
                hostBridge.openVerseInReader({
                  bookId: parada.referencia.bookId,
                  bookName: parada.referencia.bookName,
                  chapter: parada.referencia.chapter,
                  verse: parada.referencia.verse,
                  elementName: parada.titulo,
                })
              }
              className="rounded-full border border-white/35 bg-black/45 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-sm transition-colors hover:bg-black/70 cursor-pointer"
            >
              {parada.referencia.rotulo}
            </button>
          </div>
        </div>
      </div>

      {/* Controles juntinhos e centralizados, como na cronologia */}
      <div className="flex flex-wrap items-center justify-center gap-1.5 px-3 py-2.5 sm:gap-2">
        <button
          type="button"
          onClick={() => irPara(indice - 1)}
          aria-label="Parada anterior"
          className="flex h-10 min-w-10 items-center justify-center rounded-full border border-white/20 px-2 text-sm text-stone-100 transition-colors hover:border-amber-300/70 cursor-pointer sm:h-11 sm:min-w-11"
        >
          ‹
        </button>
        <button
          type="button"
          onClick={alternarTocando}
          aria-label={tocando ? 'Pausar o trajeto' : 'Seguir o trajeto'}
          className="flex h-10 min-w-10 items-center justify-center rounded-full border border-amber-300/70 bg-amber-300/15 px-2 text-sm text-amber-100 transition-colors hover:bg-amber-300/25 cursor-pointer sm:h-11 sm:min-w-11"
        >
          {tocando ? '❚❚' : '▶'}
        </button>
        <button
          type="button"
          onClick={() => irPara(indice + 1)}
          aria-label="Próxima parada"
          className="flex h-10 min-w-10 items-center justify-center rounded-full border border-white/20 px-2 text-sm text-stone-100 transition-colors hover:border-amber-300/70 cursor-pointer sm:h-11 sm:min-w-11"
        >
          ›
        </button>
        <span className="mx-1 h-6 w-px bg-white/15" aria-hidden="true" />
        <button
          type="button"
          onClick={() => mudarVelocidade(-0.25)}
          aria-label="Diminuir a velocidade"
          className="flex h-10 min-w-10 items-center justify-center rounded-full border border-white/20 px-2 text-sm text-stone-100 transition-colors hover:border-amber-300/70 cursor-pointer sm:h-11 sm:min-w-11"
        >
          −
        </button>
        <span className="min-w-10 text-center text-xs font-bold tabular-nums text-amber-100">
          {velocidade.toLocaleString('pt-BR')}x
        </span>
        <button
          type="button"
          onClick={() => mudarVelocidade(0.25)}
          aria-label="Aumentar a velocidade"
          className="flex h-10 min-w-10 items-center justify-center rounded-full border border-white/20 px-2 text-sm text-stone-100 transition-colors hover:border-amber-300/70 cursor-pointer sm:h-11 sm:min-w-11"
        >
          +
        </button>
      </div>

      {/* Jeito livre: pular para qualquer parada */}
      <div className="flex flex-wrap justify-center gap-1.5 px-3 pb-3.5" role="group" aria-label="Paradas do trajeto">
        {PARADAS_TABERNACULO.map((item, i) => (
          <button
            key={item.id}
            type="button"
            onClick={() => irPara(i)}
            aria-current={i === indice ? 'true' : undefined}
            className={`whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
              i === indice
                ? 'border-amber-300 bg-amber-300 text-stone-900'
                : 'border-white/20 text-stone-200 hover:border-amber-300/70 hover:text-amber-100'
            }`}
          >
            {item.titulo}
          </button>
        ))}
      </div>
    </section>
  );
}
