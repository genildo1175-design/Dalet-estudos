import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { ERAS } from './dados';
import { FUNDO_TEMPO, focoDoEvento, imagemDoEvento } from './imagens';
import { rotuloDataEvento } from './motor';
import type { EventoTempo } from './contracts';

/**
 * Cards da Linha do Tempo em passagem HORIZONTAL 2D (decisão de
 * Genildo a partir dos prints do celular, 18 dez 2026): nada de
 * perspectiva nem giro. No celular cabem DOIS cards inteiros lado
 * a lado, com um espacinho pequeno e igual entre um
 * e outro e nas margens; nesse espaço aparece uma linha
 * horizontal fina ligando um card ao outro — é a linha do tempo.
 * Nada de linha diagonal brilhosa com pontinhos riscando o fundo:
 * atrás ficam os painéis das eras dele, com os dizeres do topo,
 * a linha da imagem e só os títulos das eras, sob overlay leve
 * para os dizeres aparecerem e a interface continuar legível. Na web são SETE cards aparecendo
 * na tela (pedido de Genildo, 18 dez 2026, 12:43), com a mesma
 * distância entre eles que já existia e cards menores se preciso,
 * sem espaço sobrando dos lados. Entrada e saída com fade suave
 * nas duas pontas: quem entra aparece levemente, sem salto, e
 * quem sai apaga no mesmo ritmo. A faixa dos
 * cards passa na PARTE INFERIOR da cena (pedido de Genildo,
 * 18 dez 2026, 11:46): espaço livre maior acima mostrando a
 * imagem de fundo, card um pouco menor na web e altura justa ao
 * conteúdo — só imagem e dizeres, sem espaço branco sobrando
 * embaixo, com títulos longos quebrando linha. Movimento
 * contínuo e lento como videozinho, velocidade na tela (− e +,
 * escolha persistida) e pausar/continuar. Card enxuto: imagem
 * pequena, título do assunto e data. Ao tocar/clicar num card ou
 * abrir os detalhes, o movimento pausa para ele ler; fechar
 * retoma. Arrastar com o dedo funciona e não briga com o
 * movimento. Movimento reduzido: sem movimento contínuo.
 *
 * Tela cheia de verdade: a cena ocupa o viewport inteiro e o
 * assunto aberto é desenhado DENTRO do elemento em tela cheia
 * (sobreposicao), para os detalhes aparecerem por cima, sem
 * apresentar o card duas vezes.
 */
export interface PerspectivaTempoProps {
  eventos: EventoTempo[];
  indice: number;
  onIndice: (indice: number) => void;
  /** Clique no card principal abre o assunto completo. */
  onAbrirEvento: (evento: EventoTempo) => void;
  /** Assunto aberto: pausa o movimento enquanto ele lê. */
  pausadoExterno?: boolean;
  /** Assunto aberto desenhado dentro da cena (vale na tela cheia). */
  sobreposicao?: ReactNode;
  /** Botão de anotações: envia a imagem do card atual ao Caderno. */
  onAnotar?: (evento: EventoTempo) => void;
  /**
   * Grupo da música da História, entregue pelo hospedeiro: entra
   * na mesma barra de baixo, do lado esquerdo, com os controles
   * dos cards do lado direito — sem barra extra em cima do
   * painel (pedido de Genildo, 18 dez 2026, 15:20).
   */
  controlesMusica?: ReactNode;
}

const CHAVE_VELOCIDADE = 'dalet-linha-tempo-velocidade-v1';
const VELOCIDADES = [0.5, 1, 1.5, 2];
/** Passagem lenta, como videozinho: 7 segundos por card em 1x. */
const MS_POR_CARD = 7000;

function lerVelocidadeSalva(): number {
  try {
    const salvo = Number(window.localStorage.getItem(CHAVE_VELOCIDADE));
    return VELOCIDADES.includes(salvo) ? salvo : 1;
  } catch {
    return 1;
  }
}

function movimentoReduzido(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/** Diferença circular mais curta entre o evento e a posição atual. */
function deltaCircular(i: number, posicao: number, total: number): number {
  let delta = (i - posicao) % total;
  if (delta > total / 2) delta -= total;
  if (delta < -total / 2) delta += total;
  return delta;
}

/**
 * Destaque discreto do principal, sem empurrar os vizinhos: os
 * cards inteiros da fileira ficam nítidos, o principal com borda
 * dourada; só quem entra ou sai pelas pontas apaga.
 */
function destaqueEm(
  delta: number,
  cardsInteiros: number,
): { escala: number; opacidade: number } {
  // Fade in e fade out simétricos, ao longo de um card inteiro de
  // passagem: quem entra (delta de cardsInteiros até
  // cardsInteiros - 1) aparece levemente, de 0 a 1, sem salto;
  // quem sai (delta de 0 até -1) apaga no mesmo ritmo. Curva suave
  // nas pontas, para não haver degrau ao arrastar nem ao retomar.
  const suave = (t: number) => {
    const x = Math.min(1, Math.max(0, t));
    return x * x * (3 - 2 * x);
  };
  const saindo = delta < 0 ? suave(1 + delta) : 1;
  const entrando =
    delta > cardsInteiros - 1 ? suave(cardsInteiros - delta) : 1;
  return {
    escala: Math.abs(delta) < 0.5 ? 1 : 0.985,
    opacidade: Math.max(0, Math.min(saindo, entrando)),
  };
}

export function PerspectivaTempo({
  eventos,
  indice,
  onIndice,
  onAbrirEvento,
  pausadoExterno = false,
  sobreposicao,
  onAnotar,
  controlesMusica,
}: PerspectivaTempoProps) {
  const total = eventos.length;
  const [posicao, setPosicao] = useState(indice);
  const [tocando, setTocando] = useState(() => !movimentoReduzido());
  const [velocidade, setVelocidade] = useState<number>(() => lerVelocidadeSalva());
  const [expandido, setExpandido] = useState(false);
  const posicaoRef = useRef(indice);
  const ultimoIndiceRef = useRef(indice);
  const alvoRef = useRef<number | null>(null);
  const arrastoRef = useRef<{ x: number; posicao: number; moveu: boolean } | null>(
    null,
  );
  const cliqueSuprimidoRef = useRef(0);
  const [alvoNonce, setAlvoNonce] = useState(0);
  const [cenaVisivel, setCenaVisivel] = useState(true);
  const cenaRef = useRef<HTMLDivElement | null>(null);
  const palcoRef = useRef<HTMLDivElement | null>(null);
  const [larguraPalco, setLarguraPalco] = useState(0);

  // Geometria medida do palco: dois cards inteiros no celular
  // (três ou mais na web), com respiro igual entre eles e nas
  // margens, em qualquer largura.
  useEffect(() => {
    const palco = palcoRef.current;
    if (!palco) return;
    const observador = new ResizeObserver(() => {
      setLarguraPalco(palco.clientWidth);
    });
    observador.observe(palco);
    setLarguraPalco(palco.clientWidth);
    return () => observador.disconnect();
  }, []);

  const aplicarPosicao = useCallback(
    (nova: number) => {
      if (total === 0) return;
      const normalizada = ((nova % total) + total) % total;
      posicaoRef.current = normalizada;
      setPosicao(normalizada);
      const arredondado = Math.round(normalizada) % total;
      if (arredondado !== ultimoIndiceRef.current) {
        ultimoIndiceRef.current = arredondado;
        onIndice(arredondado);
      }
    },
    [total, onIndice],
  );

  // Mudança vinda de fora (filtro, lista, busca): a cena acompanha.
  useEffect(() => {
    if (total === 0) return;
    if (indice === ultimoIndiceRef.current) return;
    ultimoIndiceRef.current = indice;
    alvoRef.current = null;
    posicaoRef.current = indice;
    setPosicao(indice);
  }, [indice, total]);

  // Fora da tela não há trabalho: o movimento só roda com a cena
  // visível (rapidez em aparelho fraco, 18 dez 2026).
  useEffect(() => {
    const cena = cenaRef.current;
    if (!cena || typeof IntersectionObserver === 'undefined') return;
    const observador = new IntersectionObserver(
      (entradas) => setCenaVisivel(entradas[0]?.isIntersecting ?? true),
      { threshold: 0.05 },
    );
    observador.observe(cena);
    return () => observador.disconnect();
  }, []);

  // Movimento contínuo e lento na horizontal, com a velocidade
  // escolhida. Pausa com o assunto aberto, arrastando, aba
  // escondida, cena fora da tela ou movimento reduzido; fechar o
  // assunto retoma. Pausado e sem destino, nenhum quadro roda.
  // A passagem é lenta (7s por card): atualizar a ~30 quadros por
  // segundo basta e corta metade das re-renderizações.
  useEffect(() => {
    if (total <= 1 || pausadoExterno || !cenaVisivel) return;
    if (!tocando && alvoRef.current === null) return;
    if (movimentoReduzido()) return;
    let quadro = 0;
    let anterior = performance.now();
    let ultimoDesenho = 0;
    const passo = (agora: number) => {
      if (agora - ultimoDesenho < 32 && alvoRef.current === null) {
        quadro = requestAnimationFrame(passo);
        return;
      }
      const dt = Math.min(agora - anterior, 100);
      anterior = agora;
      ultimoDesenho = agora;
      if (!document.hidden && !arrastoRef.current) {
        if (alvoRef.current !== null) {
          const alvo = alvoRef.current;
          const diferenca = deltaCircular(alvo, posicaoRef.current, total);
          const avanco = (dt / 420) * Math.sign(diferenca);
          if (Math.abs(diferenca) <= Math.abs(avanco) || Math.abs(diferenca) < 0.002) {
            alvoRef.current = null;
            aplicarPosicao(alvo);
          } else {
            aplicarPosicao(posicaoRef.current + avanco);
          }
        } else if (tocando) {
          aplicarPosicao(
            posicaoRef.current + (dt / MS_POR_CARD) * velocidade,
          );
        }
      }
      if (tocando || alvoRef.current !== null) {
        quadro = requestAnimationFrame(passo);
      }
    };
    quadro = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(quadro);
  }, [total, tocando, velocidade, pausadoExterno, cenaVisivel, alvoNonce, aplicarPosicao]);

  const irPara = useCallback(
    (destino: number) => {
      if (total === 0) return;
      if (movimentoReduzido()) {
        aplicarPosicao(destino);
        return;
      }
      alvoRef.current = ((destino % total) + total) % total;
      setAlvoNonce((n) => n + 1);
    },
    [total, aplicarPosicao],
  );

  const trocarVelocidade = useCallback((passo: number) => {
    setVelocidade((atual) => {
      const pos = VELOCIDADES.indexOf(atual);
      const nova =
        VELOCIDADES[Math.min(Math.max(pos + passo, 0), VELOCIDADES.length - 1)];
      try {
        window.localStorage.setItem(CHAVE_VELOCIDADE, String(nova));
      } catch {
        // Armazenamento restrito: a velocidade vale nesta sessão.
      }
      return nova;
    });
  }, []);

  // Leveza: principal e vizinhos carregam já; o seguinte é
  // pré-carregado e o resto espera a vez.
  const indiceAtual = total === 0 ? 0 : Math.round(posicao) % total;
  useEffect(() => {
    const seguinte = eventos[(indiceAtual + 7) % Math.max(total, 1)];
    if (!seguinte) return;
    const img = new Image();
    img.src = imagemDoEvento(seguinte);
  }, [eventos, indiceAtual, total]);

  // Sair da tela cheia do navegador devolve a cena ao tamanho normal.
  useEffect(() => {
    const aoMudar = () => {
      if (!document.fullscreenElement) setExpandido(false);
    };
    document.addEventListener('fullscreenchange', aoMudar);
    return () => document.removeEventListener('fullscreenchange', aoMudar);
  }, []);

  const alternarTelaCheia = useCallback(async () => {
    const cena = cenaRef.current;
    if (!cena) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        setExpandido(false);
        return;
      }
      if (cena.requestFullscreen) {
        await cena.requestFullscreen();
        setExpandido(true);
        return;
      }
      throw new Error('sem fullscreen');
    } catch {
      // Navegador sem fullscreen (ex.: alguns celulares): expande na
      // própria página, ocupando a tela toda, e o botão volta.
      setExpandido((valor) => !valor);
    }
  }, []);

  if (total === 0) {
    return (
      <p className="rounded-2xl border border-amber-100/30 bg-black/50 p-4 text-sm text-amber-50">
        Nenhum evento neste filtro. Limpe a busca ou escolha outra era.
      </p>
    );
  }

  // Dois cards inteiros lado a lado no celular (respiro pequeno e
  // igual entre eles e nas margens); na web, SETE cards aparecendo
  // na tela com a mesma distância entre eles (respiro de 14px),
  // cards menores se preciso e sem espaço sobrando dos lados —
  // a largura sai da conta exata dos sete com os respiros. Quem
  // entra ou sai pelas pontas apaga em fade, sem corte seco.
  const respiro = larguraPalco > 0 && larguraPalco < 640 ? 10 : 14;
  const cardsInteiros = larguraPalco > 0 && larguraPalco < 640 ? 2 : 7;
  const larguraCard =
    larguraPalco > 0
      ? Math.max(
          64,
          (larguraPalco - (cardsInteiros + 1) * respiro) / cardsInteiros,
        )
      : 140;
  const passoCard = larguraCard + respiro;
  const eraPorId = useMemo(() => new Map(ERAS.map((e) => [e.id, e])), []);
  const alcance = cardsInteiros / 2 + 0.55;
  const visiveis = eventos
    .map((evento, i) => {
      const delta = deltaCircular(i, posicao, total);
      return {
        evento,
        i,
        delta,
        deslocamento: delta - (cardsInteiros - 1) / 2,
      };
    })
    .filter(({ deslocamento }) => Math.abs(deslocamento) < alcance);

  const botaoControle =
    'flex h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-full px-1.5 text-[11px] font-bold sm:h-[44px] sm:min-w-[44px] sm:px-3 sm:text-[13px] ' +
    (expandido
      ? 'bg-white/10 text-amber-100'
      : 'border border-amber-100/40 bg-black/45 text-amber-50');

  // Uma barra só embaixo (pedido de Genildo, 18 dez 2026, 15:20):
  // reaproveita a barra dos cards e põe nela a música — do lado
  // esquerdo o que é da música (parar/continuar, as três faixas,
  // volume e crédito, entregues pelo hospedeiro) e do lado
  // direito o que é dos cards (anterior, pausar/continuar,
  // velocidade com − e +, contador, anotar e próximo), cada grupo
  // juntinho por dentro. Some a barra de música de cima do painel
  // e a primeira tela ganha o espaço de volta. No celular os dois
  // grupos empilham dentro da mesma barra (música em cima, cards
  // embaixo, centrados), sem estourar a largura; na web ficam lado
  // a lado. Em tela cheia, a mesma barra aparece dentro dela,
  // sobre a cena.
  const controles = (
    <div
      onTouchStart={(event) => event.stopPropagation()}
      className={
        expandido
          ? 'absolute bottom-2 left-1/2 z-50 w-[min(1100px,calc(100%-16px))] -translate-x-1/2 rounded-2xl bg-black/70 px-1 py-0.5 shadow-2xl backdrop-blur sm:px-2 sm:py-1'
          : 'mx-auto mt-1 w-full max-w-[1100px] rounded-2xl bg-black/45 px-1 py-0.5 sm:px-2 sm:py-1'
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5">
        {controlesMusica}
        {controlesMusica ? (
          <span
            aria-hidden="true"
            className="hidden h-6 w-px bg-amber-100/25 xl:block"
          />
        ) : null}
        <div
          role="group"
          aria-label="Controles dos cards"
          className={`flex items-center justify-center gap-1 sm:gap-2 ${
            controlesMusica ? 'max-sm:mx-auto' : 'mx-auto'
          }`}
        >
      <button
        type="button"
        aria-label="Evento anterior"
        onClick={() => irPara(indiceAtual - 1)}
        className={botaoControle}
      >
        <span aria-hidden="true">←</span>
        <span className="ml-1 hidden sm:inline">Anterior</span>
      </button>
      <button
        type="button"
        aria-pressed={!tocando}
        aria-label={tocando ? 'Pausar o movimento' : 'Continuar o movimento'}
        onClick={() => setTocando(!tocando)}
        className={botaoControle}
      >
        {tocando ? '❚❚' : '▶'}
      </button>
      <button
        type="button"
        aria-label="Diminuir velocidade"
        disabled={velocidade <= VELOCIDADES[0]}
        onClick={() => trocarVelocidade(-1)}
        className={`${botaoControle} disabled:opacity-40`}
      >
        −
      </button>
      <span
        aria-label={`Velocidade ${String(velocidade).replace('.', ',')} vezes, evento ${indiceAtual + 1} de ${total}`}
        className={`shrink-0 whitespace-nowrap text-center text-[11px] font-bold sm:text-xs ${
          expandido ? 'text-amber-100' : 'text-amber-50'
        }`}
      >
        {String(velocidade).replace('.', ',')}x · {indiceAtual + 1}/{total}
      </span>
      <button
        type="button"
        aria-label="Aumentar velocidade"
        disabled={velocidade >= VELOCIDADES[VELOCIDADES.length - 1]}
        onClick={() => trocarVelocidade(1)}
        className={`${botaoControle} disabled:opacity-40`}
      >
        +
      </button>
      {onAnotar ? (
        <button
          type="button"
          aria-label="Enviar imagem deste card para as anotações"
          title="Anotar sobre este card"
          onClick={() => {
            const atual = eventos[indiceAtual];
            if (atual) onAnotar(atual);
          }}
          className={botaoControle}
        >
          <span aria-hidden="true">✎</span>
          <span className="ml-1 hidden sm:inline">Anotar</span>
        </button>
      ) : null}
      <button
        type="button"
        aria-label="Próximo evento"
        onClick={() => irPara(indiceAtual + 1)}
        className={botaoControle}
      >
        <span className="mr-1 hidden sm:inline">Próximo</span>
        <span aria-hidden="true">→</span>
      </button>
        </div>
      </div>
    </div>
  );

  return (
    <div
      ref={cenaRef}
      className={
        expandido
          ? 'fixed inset-0 z-[90] flex h-[100dvh] w-full flex-col bg-[#171208]'
          : 'relative'
      }
      style={expandido ? { width: '100%', height: '100%' } : undefined}
    >
      <div
        ref={palcoRef}
        className={`relative w-full overflow-hidden ${
          expandido
            ? 'min-h-0 flex-1'
            : 'h-[224px] rounded-2xl border border-amber-100/25 sm:h-[clamp(300px,calc(100dvh-420px),440px)] sm:rounded-3xl'
        }`}
        role="region"
        aria-label="Cards da linha do tempo ligados por uma linha, passando na horizontal; arraste para o lado ou use as setas; toque num card para abrir o assunto"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') irPara(indiceAtual + 1);
          if (event.key === 'ArrowLeft') irPara(indiceAtual - 1);
        }}
        onTouchStart={(event) => {
          arrastoRef.current = {
            x: event.touches[0].clientX,
            posicao: posicaoRef.current,
            moveu: false,
          };
          alvoRef.current = null;
        }}
        onTouchMove={(event) => {
          const arrasto = arrastoRef.current;
          if (!arrasto) return;
          const dx = event.touches[0].clientX - arrasto.x;
          if (Math.abs(dx) > 8) arrasto.moveu = true;
          if (arrasto.moveu) aplicarPosicao(arrasto.posicao - dx / Math.max(passoCard, 60));
        }}
        onTouchEnd={() => {
          const arrasto = arrastoRef.current;
          arrastoRef.current = null;
          if (arrasto?.moveu) {
            cliqueSuprimidoRef.current = Date.now();
            irPara(Math.round(posicaoRef.current));
          }
        }}
      >
        {/* Fundo: painéis das eras de Genildo, ancorados no topo
            para os dizeres do topo aparecerem na cena e a linha
            da imagem com os títulos das eras ficar na faixa dos
            cards, visível nos espaços entre eles. Overlay leve:
            escurece só o bastante para os textos da interface e
            a legenda continuarem legíveis. Sem diagonal, nós ou
            pontos desenhados pelo aplicativo sobre ela. */}
        <img
          src={FUNDO_TEMPO}
          alt=""
          aria-hidden="true"
          loading="eager"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: '50% 0%' }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#171208]/38 via-[#171208]/12 to-[#171208]/58"
        />

        {/* A linha do tempo: linha horizontal fina atrás dos
            cards, aparecendo nos espacinhos entre um e outro e
            ligando os cards. Nada de diagonal nem pontinhos. */}
        <div
          aria-hidden="true"
          className={`absolute left-0 right-0 z-10 h-[2px] ${
            expandido
              ? 'bottom-[214px] sm:bottom-[182px]'
              : 'bottom-[90px] sm:bottom-[112px]'
          }`}
          style={{
            background:
              'linear-gradient(90deg, transparent, rgba(233,188,79,0.8) 10%, rgba(233,188,79,0.8) 90%, transparent)',
          }}
        />

        <button
          type="button"
          onClick={alternarTelaCheia}
          aria-pressed={expandido}
          aria-label={expandido ? 'Sair da tela cheia' : 'Tela cheia'}
          className="absolute right-1.5 top-1.5 z-40 flex h-[44px] w-[44px] items-center justify-center rounded-full bg-black/60 text-base font-bold text-amber-100 shadow-lg sm:right-3 sm:top-3"
        >
          {/* Só o símbolo, sem o nome sujando a tela (pedido de
              Genildo, 18 dez 2026); o rótulo acessível fica. */}
          <span aria-hidden="true">{expandido ? '⤢' : '⛶'}</span>
        </button>

        {visiveis.map(({ evento, i, delta, deslocamento }) => {
          const era = eraPorId.get(evento.eraId);
          const principal = Math.abs(delta) < 0.5;
          const destaque = destaqueEm(delta, cardsInteiros);
          const clicavel = delta > -0.75 && delta < cardsInteiros - 0.25;
          return (
            <article
              key={evento.id}
              aria-hidden={!principal}
              role={principal ? 'button' : undefined}
              tabIndex={principal ? 0 : -1}
              aria-label={
                principal
                  ? `${evento.titulo}, ${rotuloDataEvento(evento)}. Toque para abrir o assunto completo.`
                  : undefined
              }
              className={`absolute left-1/2 z-20 flex cursor-pointer flex-col overflow-hidden rounded-xl border bg-white shadow-2xl sm:rounded-2xl ${
                expandido
                  ? 'bottom-[150px] sm:bottom-[104px]'
                  : 'bottom-[26px] sm:bottom-[34px]'
              }`}
              style={{
                width: `${larguraCard.toFixed(1)}px`,
                transform: `translate(-50%, 0) translate3d(${(deslocamento * passoCard).toFixed(1)}px, 0, 0) scale(${destaque.escala.toFixed(3)})`,
                transformOrigin: '50% 100%',
                opacity: destaque.opacidade,
                zIndex: principal ? 30 : 24,
                borderWidth: principal ? 2 : 1,
                borderColor: principal
                  ? '#f2c14e'
                  : `${era?.cor ?? '#8a6d3b'}88`,
                pointerEvents: destaque.opacidade < 0.15 ? 'none' : 'auto',
                willChange: 'transform, opacity',
              }}
              onClick={() => {
                if (Date.now() - cliqueSuprimidoRef.current < 350) return;
                if (clicavel) onAbrirEvento(evento);
                else irPara(i);
              }}
              onKeyDown={(event) => {
                if (principal && (event.key === 'Enter' || event.key === ' ')) {
                  event.preventDefault();
                  onAbrirEvento(evento);
                }
              }}
            >
              {/* Card enxuto e pequeno: imagem, título e data,
                  legíveis mesmo cabendo dois na tela. Altura justa
                  ao conteúdo: imagem em proporção fixa e dizeres
                  logo abaixo, sem branco sobrando; título longo
                  quebra linha e o card cresce só o necessário,
                  ancorado embaixo. */}
              <img
                src={imagemDoEvento(evento)}
                alt=""
                loading={delta > -0.5 && delta < cardsInteiros - 0.5 ? 'eager' : 'lazy'}
                decoding="async"
                className="aspect-[16/9] w-full shrink-0 object-cover"
                style={{ objectPosition: focoDoEvento(evento) }}
              />
              <div className="min-w-0 px-2 py-1.5">
                <p
                  className="text-[9px] font-bold uppercase leading-tight tracking-tight sm:text-[10px]"
                  style={{ color: era?.cor ?? '#8a6d3b' }}
                >
                  <span className="sm:hidden">{evento.data}</span>
                  <span className="hidden sm:inline">
                    {era?.titulo} · {rotuloDataEvento(evento)}
                  </span>
                </p>
                <h3 className="mt-0.5 text-xs font-bold leading-tight text-stone-900 sm:text-[13px]">
                  {evento.titulo}
                </h3>
              </div>
            </article>
          );
        })}

        <p
          className={`pointer-events-none absolute inset-x-0 z-40 text-center text-[11px] font-semibold text-amber-100/90 ${
            expandido ? 'bottom-[102px] sm:bottom-16' : 'bottom-1.5'
          }`}
        >
          Toque no card para abrir o assunto
        </p>

        {/* Em tela cheia os controles aparecem sobre a cena. */}
        {expandido ? controles : null}
      </div>

      {!expandido ? controles : null}

      {/* Assunto aberto dentro da cena: na tela cheia ele aparece
          por cima, sem apresentar o card duas vezes. */}
      {sobreposicao}
    </div>
  );
}
