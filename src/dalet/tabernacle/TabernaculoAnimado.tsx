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
  /** Ponto focal conferido cena a cena: rosto e peça inteiros. */
  foco: string;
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
    foco: '58% 42%',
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
    foco: '60% 42%',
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
    foco: '66% 42%',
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
    foco: '54% 42%',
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
    foco: '50% 42%',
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
    foco: '54% 45%',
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
    foco: '38% 45%',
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
    foco: '60% 48%',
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
    foco: '56% 45%',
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
    foco: '54% 48%',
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
    foco: '54% 48%',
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

  // Sair da tela cheia do navegador devolve a cena ao tamanho
  // normal. Sem isto e sem marcar o expandido ao entrar, a tela
  // cheia "não funcionava" no celular (print de Genildo, 18 dez
  // 2026): o navegador até entrava, mas o desenho continuava o da
  // página, com a cena pequena e o resto cortado. Mesmo desenho
  // já provado na cronologia e no mapa.
  useEffect(() => {
    const aoMudar = () => {
      if (!document.fullscreenElement) setExpandido(false);
    };
    document.addEventListener('fullscreenchange', aoMudar);
    return () => document.removeEventListener('fullscreenchange', aoMudar);
  }, []);

  const telaCheia = async () => {
    const el = cenaRef.current;
    if (!el) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        setExpandido(false);
        return;
      }
      if (expandido) {
        // Expandido na página (sem fullscreen): o botão volta.
        setExpandido(false);
        return;
      }
      if (el.requestFullscreen) {
        await el.requestFullscreen();
        setExpandido(true);
        return;
      }
      throw new Error('sem fullscreen');
    } catch {
      // Navegador sem fullscreen: expande na própria página,
      // ocupando a tela toda, e o botão volta.
      setExpandido((v) => !v);
    }
  };

  // Chip da parada atual sempre à vista na faixa que rola por
  // dentro, sem rolar a página.
  const faixaChipsRef = useRef<HTMLDivElement | null>(null);
  const chipAtualRef = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    const faixa = faixaChipsRef.current;
    const chip = chipAtualRef.current;
    if (!faixa || !chip) return;
    faixa.scrollTo({
      left: chip.offsetLeft - (faixa.clientWidth - chip.clientWidth) / 2,
      behavior: 'smooth',
    });
  }, [indice]);

  // Câmera avançando: aproxima devagar e cruza para a próxima cena no fim.
  const escala = 1 + progresso * 0.05;
  const opacidadeProxima = progresso > 0.85 ? (progresso - 0.85) / 0.15 : 0;

  const botaoControle =
    'flex h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-full px-[6px] text-[13px] transition-colors hover:border-amber-300/70 cursor-pointer sm:h-[44px] sm:min-w-[44px]';

  return (
    <section
      ref={cenaRef}
      aria-label="Trajeto animado do sacerdote pelo Tabernáculo"
      className={`overflow-hidden ${
        expandido
          ? 'fixed inset-0 z-[90] flex h-[100dvh] w-full flex-col bg-[#14100A] text-[#F0EDE4]'
          : '-mx-4 text-[#1E241C] dark:text-[#F0EDE4] sm:mx-0'
      }`}
    >
      {/* Cena livre (print de Genildo, 18 dez 2026): só a imagem
          se movendo, margem a margem no celular; título, texto,
          detalhes e referência ficam logo abaixo, fora da cena.
          Sobre a imagem só o botão de tela cheia, só símbolo. */}
      <div
        className={`relative w-full overflow-hidden bg-[#14100A] ${
          expandido
            ? 'min-h-0 flex-1'
            : 'h-[clamp(300px,calc(100dvh-370px),560px)] sm:h-[clamp(430px,calc(100dvh-285px),700px)] sm:rounded-xl'
        }`}
      >
        <img
          key={parada.id}
          src={parada.imagem}
          alt={parada.titulo}
          className="absolute inset-0 h-full w-full object-cover"
          style={{
            objectPosition: parada.foco,
            transform: `scale(${escala})`,
            transformOrigin: parada.foco,
          }}
          draggable={false}
        />
        {opacidadeProxima > 0 && (
          <img
            src={proxima.imagem}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover"
            style={{ opacity: opacidadeProxima, objectPosition: proxima.foco }}
            draggable={false}
          />
        )}
        <button
          type="button"
          onClick={telaCheia}
          aria-pressed={expandido}
          aria-label={expandido ? 'Sair da tela cheia' : 'Tela cheia'}
          className="absolute right-[10px] top-[10px] z-10 flex h-[44px] w-[44px] items-center justify-center rounded-full bg-black/55 text-[16px] font-bold text-amber-100 shadow-lg backdrop-blur-sm transition-colors hover:bg-black/75 cursor-pointer sm:right-3 sm:top-3"
        >
          <span aria-hidden="true">{expandido ? '⤢' : '⛶'}</span>
        </button>
      </div>

      {/* Faixa compacta logo abaixo da cena (print da web de
          Genildo, 18 dez 2026, 20:25): sem tarja preta comendo
          metade da tela. Título curto e botões numa linha; o
          texto completo fica depois dos controles e chips,
          rolando a página sem empurrar a cena. */}
      <div className={`flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 pt-3 sm:pt-3 ${expandido ? 'sm:px-5' : 'sm:px-1'}`}>
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A6843E] dark:text-amber-300">
            {parada.zona} · {indice + 1} de {PARADAS_TABERNACULO.length}
          </p>
          <h2 className="font-serif text-[20px] font-semibold leading-tight sm:text-[24px]">
            {parada.titulo}
          </h2>
        </div>
        <div className="flex shrink-0 flex-wrap gap-[8px]">
          <button
            type="button"
            onClick={() => onSelectElementById(parada.elementoId)}
            className="rounded-full border border-[#A6843E]/70 bg-[#A6843E]/10 px-[12px] py-[6px] text-[12px] font-semibold transition-colors hover:bg-[#A6843E]/20 cursor-pointer dark:border-amber-300/60 dark:bg-amber-300/10 dark:text-amber-100 dark:hover:bg-amber-300/20"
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
            className="rounded-full border border-[#1E241C]/25 px-[12px] py-[6px] text-[12px] font-semibold transition-colors hover:bg-black/5 cursor-pointer dark:border-white/35 dark:text-white dark:hover:bg-white/10"
          >
            {parada.referencia.rotulo}
          </button>
        </div>
      </div>

      {/* Controles juntinhos e centralizados numa fileira só,
          como na cronologia: tamanhos em px para a escala de
          letra do aparelho não estourar a fileira (print de
          Genildo, 18 dez 2026: círculos enormes, − e + em duas
          fileiras). */}
      <div className="flex flex-nowrap items-center justify-center gap-[6px] px-3 py-[8px] sm:gap-2">
        <button
          type="button"
          onClick={() => irPara(indice - 1)}
          aria-label="Parada anterior"
          className={`${botaoControle} border border-[#1E241C]/20 dark:border-white/20`}
        >
          ‹
        </button>
        <button
          type="button"
          onClick={alternarTocando}
          aria-label={tocando ? 'Pausar o trajeto' : 'Seguir o trajeto'}
          className={`${botaoControle} border border-amber-300/70 bg-amber-300/20 text-[#8A6D2F] hover:bg-amber-300/30 dark:bg-amber-300/15 dark:text-amber-100 dark:hover:bg-amber-300/25`}
        >
          {tocando ? '❚❚' : '▶'}
        </button>
        <button
          type="button"
          onClick={() => irPara(indice + 1)}
          aria-label="Próxima parada"
          className={`${botaoControle} border border-[#1E241C]/20 dark:border-white/20`}
        >
          ›
        </button>
        <span className="mx-[2px] h-[24px] w-px shrink-0 bg-[#1E241C]/15 dark:bg-white/15" aria-hidden="true" />
        <button
          type="button"
          onClick={() => mudarVelocidade(-0.25)}
          aria-label="Diminuir a velocidade"
          className={`${botaoControle} border border-[#1E241C]/20 dark:border-white/20`}
        >
          −
        </button>
        <span className="min-w-[36px] shrink-0 text-center text-[12px] font-bold tabular-nums text-[#8A6D2F] dark:text-amber-100">
          {velocidade.toLocaleString('pt-BR')}x
        </span>
        <button
          type="button"
          onClick={() => mudarVelocidade(0.25)}
          aria-label="Aumentar a velocidade"
          className={`${botaoControle} border border-[#1E241C]/20 dark:border-white/20`}
        >
          +
        </button>
      </div>

      {/* Jeito livre: paradas numa faixa só, rolando por dentro,
          sem comer a primeira tela do celular */}
      <div
        ref={faixaChipsRef}
        className="flex flex-nowrap gap-[6px] overflow-x-auto px-3 pb-[8px] [scrollbar-width:thin]"
        role="group"
        aria-label="Paradas do trajeto"
      >
        {PARADAS_TABERNACULO.map((item, i) => (
          <button
            key={item.id}
            ref={i === indice ? chipAtualRef : undefined}
            type="button"
            onClick={() => irPara(i)}
            aria-current={i === indice ? 'true' : undefined}
            className={`shrink-0 whitespace-nowrap rounded-full border px-[10px] py-[5px] text-[11px] font-semibold transition-colors cursor-pointer ${
              i === indice
                ? 'border-amber-300 bg-amber-300 text-stone-900'
                : 'border-[#1E241C]/20 hover:border-[#A6843E] dark:border-white/20 dark:text-stone-200 dark:hover:border-amber-300/70 dark:hover:text-amber-100'
            }`}
          >
            {item.titulo}
          </button>
        ))}
      </div>

      {!expandido && (
        <p className="max-w-3xl px-4 pb-1 text-sm leading-relaxed text-[#3F443C] dark:text-stone-200 sm:px-1">
          {parada.texto}
        </p>
      )}
    </section>
  );
}
