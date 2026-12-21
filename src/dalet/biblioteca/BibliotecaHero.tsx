import { useEffect, useRef, useState } from 'react';
import {
  BIBLIOTECA_COLECOES,
  type BibliotecaColecaoId,
} from './bibliotecaTipos';
import imgEstante from '../../assets/images/biblioteca-estante-larga-seis-livros-v5.webp';
import imgGloboTextura from '../../assets/images/biblioteca-estante-globo-textura-v2.webp';

/**
 * Estante da Biblioteca em revista digital (21 dez 2026, correção
 * de Genildo às 00:34 com foto de referência): a cena é a da foto
 * dele, no modelo de imagem da aplicação — biblioteca clássica,
 * janela arqueada com cidade antiga, mesa com mapa antigo, globo,
 * cadeira de couro e estante de madeira. Em vez dos doze livros da
 * referência, a estante traz os seis livros grandes da nossa
 * Biblioteca (3 colunas × 2 fileiras na imagem larga), cada um com ícone e nome
 * legível na própria capa, conferidos um a um no arquivo final:
 * Clássicos da fé, Sermões de Spurgeon, Notas de Mackintosh,
 * Personagens da Bíblia, Povos e mundos e Conheça cada livro.
 * Cada livro da imagem é uma área clicável sobre a própria capa,
 * abrindo a prateleira real correspondente nos mesmos destinos de
 * sempre, com nome acessível, foco visível e indicação discreta ao
 * passar o mouse ou tocar. Sem rótulo repetido sobre a capa (o nome
 * já está nela) e sem função duplicada: a linha de contagens
 * abaixo é só legenda.
 *
 * Correção de Genildo em 21 dez 2026 às 00:47: o globo em
 * movimento ficou amassado (o canvas estava em elipse 202 × 160).
 * A imagem inteira foi refeita no padrão da casa, pintura
 * clássica sóbria, com o globo perfeitamente redondo (esfera de
 * 200 × 200 medida no arquivo) e o canvas do giro em círculo
 * 1:1 sobre ela, sem achatar nem deformar. Nomes das seis capas
 * conferidos um a um no arquivo final, todos certos, sem rótulo
 * composto por cima.
 *
 * Movimento lento (pedido de Genildo, 21 dez 2026 às 00:38): a
 * imagem é estática, então o globo gira por um canvas leve em
 * círculo 1:1 sobre a esfera, com textura de mapa-múndi antigo
 * gerada no mesmo estilo sóbrio da pintura (a imagem só mostra a
 * frente; amostrar e espelhar a frente deformava no giro, então a
 * textura traz o mapa inteiro e o verso gira de verdade), e as
 * árvores balançam por camadas recortadas da
 * própria imagem sobre a janela e as plantas. Livros, nomes, mesa
 * e janela não se deformam; as áreas clicáveis ficam por cima.
 * Pausa fora da tela e com a aba escondida, respeito à redução de
 * movimento do aparelho e botão de pausar/retomar com a escolha
 * guardada neste aparelho. Se a textura não carregar, fica a
 * imagem estática de sempre.
 *
 * Ajuste de Genildo em 21 dez 2026 às 00:58: movimento também
 * na chama acesa da lamparina da parede (tremulando devagar e
 * natural, com a luz acompanhando sem piscar forte, por camadas
 * leves de CSS sobre o vidro da lamparina) e na vegetação lá
 * fora da janela (copa da árvore à esquerda e arbustos embaixo,
 * balanço lento pelas máscaras recortadas da própria imagem).
 * Pausa fora da tela, redução de movimento e pausar/retomar
 * valem para tudo: globo, vegetação, plantas e chama.
 *
 * Ajuste de Genildo em 21 dez 2026 às 00:54: a imagem segue a
 * mesma largura dos outros banners da aplicação (largura inteira
 * do conteúdo, como a faixa .mb-imagem das revistas, sem o teto
 * de 1080px nem respiro lateral), mais larga e mais baixa: a
 * cena foi estendida para a direita com a continuação natural da
 * estante (1920 × 913, proporção 2,10 contra 8:5 de antes) e os
 * seis livros se espalharam em 3 colunas × 2 fileiras na parte
 * estendida, sem esticar nem amassar globo, livros ou nomes.
 * Nomes conferidos um a um no arquivo final, todos certos.
 *
 * As áreas são coordenadas proporcionais (%) medidas sobre a
 * imagem (1920 × 913, proporção mantida no contêiner, sem
 * corte), na mesma ordem de BIBLIOTECA_COLECOES.
 */
const AREAS_LIVROS: Array<{
  esquerda: string;
  topo: string;
  largura: string;
  altura: string;
}> = [
  { esquerda: '41.0%', topo: '9.4%', largura: '16.6%', altura: '31.2%' },
  { esquerda: '58.3%', topo: '9.4%', largura: '16.5%', altura: '31.2%' },
  { esquerda: '76.0%', topo: '9.4%', largura: '16.3%', altura: '31.2%' },
  { esquerda: '41.2%', topo: '45.1%', largura: '16.3%', altura: '32.1%' },
  { esquerda: '58.4%', topo: '45.2%', largura: '16.4%', altura: '32.0%' },
  { esquerda: '75.9%', topo: '45.2%', largura: '16.3%', altura: '32.0%' },
];

const CHAVE_MOVIMENTO = 'dalet-biblioteca-estante-movimento-v1';
/** Uma volta completa do globo em 60 segundos: giro bem lento. */
const VOLTA_GLOBO_MS = 60000;

interface BibliotecaHeroProps {
  /** Quantidade real de leituras por coleção. */
  contagens: Partial<Record<BibliotecaColecaoId, number>>;
  onAbrirColecao: (colecaoId: BibliotecaColecaoId) => void;
}

export function BibliotecaHero({ contagens, onAbrirColecao }: BibliotecaHeroProps) {
  const total = BIBLIOTECA_COLECOES.reduce(
    (soma, colecao) => soma + (contagens[colecao.id] ?? 0),
    0,
  );
  const arteRef = useRef<HTMLDivElement | null>(null);
  const globoRef = useRef<HTMLCanvasElement | null>(null);
  const visivelRef = useRef(true);
  const [naTela, setNaTela] = useState(true);
  const [movendo, setMovendo] = useState(() => {
    try {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
      return window.localStorage.getItem(CHAVE_MOVIMENTO) !== '0';
    } catch {
      return true;
    }
  });

  // Pausa fora da tela: o observador só marca a visibilidade.
  useEffect(() => {
    const el = arteRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entradas) => {
        const visivel = entradas[0]?.isIntersecting ?? true;
        visivelRef.current = visivel;
        // Pausa também as animações de CSS (vegetação, plantas e
        // chama), não só o canvas do globo.
        setNaTela(visivel);
      },
      { threshold: 0.12 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Globo girando devagar: canvas leve, colunas da textura com
  // encurtamento nas bordas da esfera, sombreamento fixo por cima.
  useEffect(() => {
    if (!movendo) return;
    const canvas = globoRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let raf = 0;
    let cancelado = false;
    let fase = 0.12; // África de frente no início, como na imagem
    let ultimo = performance.now();
    let ultimoQuadro = 0;
    const textura = new Image();
    textura.decoding = 'async';

    const desenhar = (agora: number) => {
      raf = requestAnimationFrame(desenhar);
      const dt = agora - ultimo;
      ultimo = agora;
      if (!visivelRef.current || document.hidden) return;
      if (agora - ultimoQuadro < 33) return; // cerca de 30 quadros/s
      ultimoQuadro = agora;
      fase -= (dt * Math.PI * 2) / VOLTA_GLOBO_MS;
      const larguraCss = canvas.clientWidth;
      const alturaCss = canvas.clientHeight;
      if (!larguraCss || !alturaCss) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const largura = Math.round(larguraCss * dpr);
      const altura = Math.round(alturaCss * dpr);
      if (canvas.width !== largura || canvas.height !== altura) {
        canvas.width = largura;
        canvas.height = altura;
      }
      ctx.clearRect(0, 0, largura, altura);
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(largura / 2, altura / 2, largura / 2, altura / 2, 0, 0, Math.PI * 2);
      ctx.clip();
      const passo = 2;
      for (let x = 0; x < largura; x += passo) {
        const nx = ((x + passo / 2) / largura) * 2 - 1;
        const corda = altura * Math.sqrt(Math.max(0, 1 - nx * nx));
        if (corda < 1) continue;
        const lon = Math.asin(Math.max(-1, Math.min(1, nx))) + fase;
        const tx = (((lon + Math.PI) / (Math.PI * 2)) % 1 + 1) % 1;
        ctx.drawImage(
          textura,
          tx * textura.naturalWidth,
          0,
          Math.max(1, textura.naturalWidth / largura),
          textura.naturalHeight,
          x,
          (altura - corda) / 2,
          passo + 0.6,
          corda,
        );
      }
      // Luz fixa da cena: brilho à esquerda, sombra à direita.
      const luz = ctx.createRadialGradient(
        largura * 0.34,
        altura * 0.32,
        largura * 0.08,
        largura * 0.52,
        altura * 0.52,
        largura * 0.72,
      );
      luz.addColorStop(0, 'rgba(255,244,214,0.20)');
      luz.addColorStop(0.55, 'rgba(255,244,214,0)');
      luz.addColorStop(1, 'rgba(59,32,6,0.34)');
      ctx.fillStyle = luz;
      ctx.fillRect(0, 0, largura, altura);
      ctx.restore();
      ctx.beginPath();
      ctx.ellipse(largura / 2, altura / 2, largura / 2 - 0.5, altura / 2 - 0.5, 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(90,55,20,0.45)';
      ctx.lineWidth = Math.max(1, dpr);
      ctx.stroke();
    };

    textura.onload = () => {
      if (cancelado) return;
      ultimo = performance.now();
      raf = requestAnimationFrame(desenhar);
    };
    textura.onerror = () => {
      // Sem textura, fica a imagem estática de sempre.
      canvas.style.display = 'none';
    };
    textura.src = imgGloboTextura;
    return () => {
      cancelado = true;
      cancelAnimationFrame(raf);
    };
  }, [movendo]);

  const alternarMovimento = () => {
    setMovendo((atual) => {
      const proximo = !atual;
      try {
        window.localStorage.setItem(CHAVE_MOVIMENTO, proximo ? '1' : '0');
      } catch {
        // Sem guardar, a escolha vale só nesta visita.
      }
      return proximo;
    });
  };

  return (
    <section
      aria-label="Prateleiras da Biblioteca"
      className="bib-estante relative overflow-hidden ring-1 ring-black/25"
      style={{
        background:
          'radial-gradient(120% 90% at 50% 0%, #2c3a26 0%, #1a2417 55%, #121a10 100%)',
      }}
    >
      <div className="bib-estante-titulo space-y-1.5 p-4 pb-3 text-white sm:p-6 sm:pb-4">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E4C77B]">
          Sua estante · {total} {total === 1 ? 'leitura' : 'leituras'}
        </p>
        <h3 className="font-dalet-display text-3xl font-semibold leading-tight sm:text-4xl">
          Escolha um livro e comece a ler
        </h3>
        <p className="text-[15px] leading-relaxed text-white/85">
          Toque numa lombada para abrir a prateleira.
        </p>
      </div>

      {/* A imagem da estante com os livros clicáveis dentro dela:
          largura inteira do bloco, como os outros banners da
          aplicação (sem teto de largura nem respiro lateral),
          proporção 1920/913 fixa e sem corte, para as áreas em %
          caírem sempre sobre o mesmo livro, em qualquer tela e
          sem rolagem horizontal no celular. Camadas de movimento
          por cima da imagem e abaixo dos livros: árvores
          recortadas da própria imagem e o canvas do globo sobre
          a esfera. */}
      <div>
        <div
          ref={arteRef}
          className={`bib-estante-arte relative aspect-[1920/913] w-full overflow-hidden${movendo ? ' bib-estante-movendo' : ''}${naTela ? '' : ' bib-estante-fora-tela'}`}
        >
          <img
            src={imgEstante}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            width={1920}
            height={913}
            className="absolute inset-0 h-full w-full object-cover"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
          <img
            src={imgEstante}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            width={1920}
            height={913}
            className="bib-arvores-janela pointer-events-none absolute inset-0 h-full w-full object-cover"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
          <img
            src={imgEstante}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            width={1920}
            height={913}
            className="bib-plantas-penduradas pointer-events-none absolute inset-0 h-full w-full object-cover"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
          <div aria-hidden="true" className="bib-lamparina pointer-events-none absolute">
            <div className="bib-lamparina-luz" />
            <div className="bib-lamparina-chama" />
            <div className="bib-lamparina-nucleo" />
          </div>
          <canvas
            ref={globoRef}
            aria-hidden="true"
            className="bib-globo pointer-events-none absolute"
          />
          {BIBLIOTECA_COLECOES.map((colecao, indice) => {
            const area = AREAS_LIVROS[indice % AREAS_LIVROS.length];
            const leituras = contagens[colecao.id] ?? 0;
            return (
              <button
                key={colecao.id}
                type="button"
                onClick={() => onAbrirColecao(colecao.id)}
                aria-label={`Abrir a prateleira ${colecao.titulo}, ${leituras} ${leituras === 1 ? 'leitura' : 'leituras'}`}
                className="bib-livro-imagem absolute z-10 cursor-pointer rounded-[6px] focus-visible:outline-none"
                style={{
                  left: area.esquerda,
                  top: area.topo,
                  width: area.largura,
                  height: area.altura,
                }}
              >
              </button>
            );
          })}
          <button
            type="button"
            onClick={alternarMovimento}
            aria-pressed={movendo}
            aria-label={movendo ? 'Pausar o movimento da estante' : 'Retomar o movimento da estante'}
            className="bib-movimento-botao absolute bottom-2 left-2 z-20 cursor-pointer rounded-full px-3 py-1.5 text-[12px] font-semibold text-white focus-visible:outline-none"
          >
            {movendo ? '❚❚ Pausar movimento' : '▶ Retomar movimento'}
          </button>
        </div>
      </div>

      <p className="bib-estante-contagens px-4 pb-4 pt-3 text-center text-[12px] leading-relaxed text-white/70 sm:px-6 sm:pb-5">
        {BIBLIOTECA_COLECOES.map(
          (colecao) => `${colecao.titulo}: ${contagens[colecao.id] ?? 0}`,
        ).join(' · ')}
      </p>
    </section>
  );
}
