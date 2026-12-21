import {
  BIBLIOTECA_COLECOES,
  type BibliotecaColecaoId,
} from './bibliotecaTipos';
import imgEstante from '../../assets/images/biblioteca-estante-larga-seis-livros-v5.webp';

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
 * já está nela) e sem função duplicada.
 *
 * Ajuste de Genildo (21 dez 2026 às 12:19, com print): saíram a
 * linha de contagens embaixo da imagem (nome e número de cada
 * prateleira, um depois do outro) e a descrição de toque na
 * lombada, que ocupavam muito espaço; o
 * espaço verde-oliva acima da imagem diminuiu (selo e título numa
 * faixa compacta só) e, no mesmo espaço, a imagem aumentou: o
 * contêiner passou da proporção anterior, 2,10, para 1920/1024, ou seja,
 * a imagem aparece 12% maior em largura e altura, com corte de
 * 5,4% em cada lateral (cortina e hera das pontas) — os seis
 * livros e o globo original continuam inteiros e sem esticar. A
 * contagem de cada prateleira continua no nome acessível de cada
 * livro e o total no selo "Sua estante".
 *
 * Imagem estática (pedido de Genildo em 21 dez 2026 às 08:34):
 * a animação colocada sobre a estante foi retirada por inteiro —
 * nada gira, balança ou tremula sobre a imagem, e não há botão de
 * movimento sobre ela. O globo que se vê é o globo original
 * pintado na própria imagem larga, como estava no começo, sem
 * camada nem textura por cima. Só os seis livros seguem clicáveis
 * dentro da imagem.
 *
 * A imagem segue a mesma largura dos outros banners da aplicação
 * (largura inteira do conteúdo, como a faixa .mb-imagem das
 * revistas, sem teto de largura nem respiro lateral), no
 * contêiner 1920/1024 (proporção 1,875) com a imagem centrada
 * (object-position 50% 50%), sem esticar nem amassar globo,
 * livros ou nomes.
 *
 * As áreas são coordenadas proporcionais (%) do contêiner
 * 1920/1024, recalculadas das medidas sobre a imagem
 * (1920 × 913) com o corte lateral de 5,4% de cada lado
 * (visível: 89,2% da largura da imagem), na mesma ordem de
 * BIBLIOTECA_COLECOES.
 */
const AREAS_LIVROS: Array<{
  esquerda: string;
  topo: string;
  largura: string;
  altura: string;
}> = [
  { esquerda: '39.9%', topo: '9.4%', largura: '18.6%', altura: '31.2%' },
  { esquerda: '59.3%', topo: '9.4%', largura: '18.5%', altura: '31.2%' },
  { esquerda: '79.2%', topo: '9.4%', largura: '18.3%', altura: '31.2%' },
  { esquerda: '40.1%', topo: '45.1%', largura: '18.3%', altura: '32.1%' },
  { esquerda: '59.4%', topo: '45.2%', largura: '18.4%', altura: '32.0%' },
  { esquerda: '79.0%', topo: '45.2%', largura: '18.3%', altura: '32.0%' },
];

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

  return (
    <section
      aria-label="Prateleiras da Biblioteca"
      className="bib-estante relative overflow-hidden ring-1 ring-black/25"
      style={{
        background:
          'radial-gradient(120% 90% at 50% 0%, #2c3a26 0%, #1a2417 55%, #121a10 100%)',
      }}
    >
      {/* Faixa verde-oliva compacta (21 dez 2026 às 12:19): só o
          selo com o total e o título, lado a lado quando cabem,
          sem descrição embaixo — o espaço que sobra vai para a
          imagem, que ficou maior no mesmo bloco. */}
      <div className="bib-estante-titulo flex flex-wrap items-baseline gap-x-3 gap-y-0.5 px-4 pb-2 pt-3 text-white sm:px-6 sm:pb-2.5 sm:pt-3.5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E4C77B]">
          Sua estante · {total} {total === 1 ? 'leitura' : 'leituras'}
        </p>
        <h3 className="font-dalet-display text-[22px] font-semibold leading-tight sm:text-[26px]">
          Escolha um livro e comece a ler
        </h3>
      </div>

      {/* A imagem larga estática da estante, com o globo original
          dela e os seis livros clicáveis dentro dela: largura
          inteira do bloco, como os outros banners da aplicação
          (sem teto de largura nem respiro lateral), contêiner
          1920/1024 fixo com a imagem centrada e corte de 5,4% em
          cada lateral, para as áreas em % caírem sempre sobre o
          mesmo livro, em qualquer tela e sem rolagem horizontal
          no celular. Nada sobre a imagem além das áreas
          clicáveis dos livros, e nada embaixo dela. */}
      <div>
        <div className="bib-estante-arte relative aspect-[1920/1024] w-full overflow-hidden">
          <img
            src={imgEstante}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            width={1920}
            height={913}
            className="absolute inset-0 h-full w-full object-cover object-center"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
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
        </div>
      </div>
    </section>
  );
}
