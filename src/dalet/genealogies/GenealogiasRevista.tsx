import CAPA_ADAO_NOE from '../../assets/images/genealogias/capa-adao-noe.webp';
import CAPA_NOE_ABRAAO from '../../assets/images/genealogias/capa-noe-abraao.webp';
import CAPA_ABRAAO from '../../assets/images/genealogias/capa-abraao-patriarcas.webp';
import CAPA_REIS from '../../assets/images/genealogias/capa-reis-israel-juda.webp';
import CAPA_POS_EXILICO from '../../assets/images/genealogias/capa-pos-exilico.webp';
import CAPA_JESUS from '../../assets/images/genealogias/capa-genealogia-jesus.webp';
import CAPA_PROFECIAS from '../../assets/images/genealogias/capa-profecias-messianicas.webp';
import CAPA_CURIOSIDADES from '../../assets/images/genealogias/capa-curiosidades-genealogicas.webp';
import type { GenealogyLineageSection } from './contracts';

/**
 * DALET | GENEALOGIAS — estrutura da revista (lote 1, 19 dez
 * 2026): oito publicações com capa própria, sumário navegável e
 * capítulos. O que já existe — árvore focal, busca, 85 pessoas
 * e 4 comparações — entra como recurso dentro da revista; a
 * página antiga não fica por baixo. Capítulo futuro aparece
 * como “em breve”, sem fingir artigo pronto.
 */

export interface CapituloGenealogias {
  titulo: string;
  descricao: string;
  /** Recurso já existente: recorte da árvore/busca. */
  secao?: GenealogyLineageSection;
  /** Âncora na própria página. */
  ancora?: string;
}

export interface PublicacaoGenealogias {
  id: string;
  numero: string;
  titulo: string;
  periodo: string;
  chamada: string;
  capa: string;
  capaAlt: string;
  legenda: string;
  capitulos: CapituloGenealogias[];
}

export const PUBLICACOES_GENEALOGIAS: PublicacaoGenealogias[] = [
  {
    id: 'adao-noe',
    numero: 'Publicação I',
    titulo: 'Adão até Noé',
    periodo: 'Gênesis 1–5',
    chamada:
      'As dez gerações de Adão a Noé, os ramos de Caim e de Sete e as idades que ligam a criação ao Dilúvio.',
    capa: CAPA_ADAO_NOE,
    capaAlt:
      'Jardim antigo e patriarcas idosos sob céu dourado, com a arca ao longe',
    legenda:
      'Das origens ao Dilúvio — ilustração a partir de Gênesis 1–5, sem retrato histórico dos patriarcas.',
    capitulos: [
      { titulo: 'Artigo: dez gerações até o Dilúvio', descricao: 'Adão e Eva, Caim e Abel, Sete, Enoque, Matusalém, Lameque e Noé, com os dois ramos diferenciados.', ancora: 'genealogias-adao-noe-artigo' },
      { titulo: 'Árvore de Adão e Sete', descricao: 'A linhagem de Sete pessoa por pessoa, com antepassados, filhos e ficha de cada nome.', secao: 'adao_sete', ancora: 'genealogias-arvore' },
      { titulo: 'Descendência de Caim', descricao: 'O ramo de Caim até os filhos de Lameque, sem idades registradas.', secao: 'caim', ancora: 'genealogias-arvore' },
      { titulo: 'Caim × Sete', descricao: 'Comparação das duas listas antediluvianas, nomes parecidos e contraste teológico.', ancora: 'genealogias-comparacao-cmp-sete-caim' },
      { titulo: 'Tabela cronológica das gerações', descricao: 'Idade ao gerar, anos depois, total de vida e posição na linhagem, geração por geração, tradição por tradição.', ancora: 'genealogias-adao-noe-tabela' },
      { titulo: 'Calculadora de Adão até Noé', descricao: 'Soma dos intervalos até Noé e até o Dilúvio, sem confundir descendente mencionado com primeiro filho.', ancora: 'genealogias-adao-noe-calculadora' },
      { titulo: 'Sobreposição de gerações', descricao: 'Quem viveu na mesma época e quantas gerações Adão alcançou, em gráfico leve.', ancora: 'genealogias-adao-noe-sobreposicao' },
      { titulo: 'Curiosidades das primeiras gerações', descricao: 'Matusalém, Enoque, anos até o Dilúvio e por que Caim e Sete são apresentados separados.', ancora: 'genealogias-adao-noe-curiosidades' },
    ],
  },
  {
    id: 'noe-abraao',
    numero: 'Publicação II',
    titulo: 'Noé até Abraão',
    periodo: 'Gênesis 6–11',
    chamada:
      'Sem, Cam e Jafé, a origem das nações, Babel e a linhagem que chega a Terá e Abraão.',
    capa: CAPA_NOE_ABRAAO,
    capaAlt:
      'Arca nas montanhas e famílias com caravanas dispersando-se pelos vales',
    legenda:
      'Depois do Dilúvio, as famílias se espalham — ilustração a partir de Gênesis 6–11.',
    capitulos: [
      { titulo: 'Artigo: das águas à chamada', descricao: 'Noé, Sem, Cam e Jafé, as nações, Babel e a linhagem de Sem até Terá.', ancora: 'genealogias-noe-abraao-artigo' },
      { titulo: 'Árvore de Noé e Sem', descricao: 'A linhagem de Sem até Abraão, com idades e lacunas declaradas.', secao: 'noe_sem', ancora: 'genealogias-arvore' },
      { titulo: 'Tabela de Gênesis 11', descricao: 'Idade ao gerar, anos depois, total de vida e ano de nascimento na contagem, tradição por tradição.', ancora: 'genealogias-noe-abraao-tabela' },
      { titulo: 'O que a genealogia não conta', descricao: 'Gerações omitidas, “gerou” como ancestral e genealogia biológica, familiar, legal e dinástica.', ancora: 'genealogias-noe-abraao-lacunas' },
      { titulo: 'Laboratório das tradições textuais', descricao: 'Massorético, Samaritano e Septuaginta em conjuntos separados, nunca misturados, pessoa por pessoa.', ancora: 'genealogias-laboratorio-tradicoes' },
      { titulo: 'Massorético × Septuaginta em Gênesis 11', descricao: 'Cainã II, os cem anos a mais e o que muda na cronologia pós-diluviana.', ancora: 'genealogias-comparacao-cmp-gn11-tm-lxx' },
    ],
  },
  {
    id: 'abraao-patriarcas',
    numero: 'Publicação III',
    titulo: 'Abraão, patriarcas e doze tribos',
    periodo: 'Gênesis 12–50',
    chamada:
      'Abraão e Sara, Isaque, Jacó, as mães das tribos e os doze filhos que formam Israel.',
    capa: CAPA_ABRAAO,
    capaAlt:
      'Abraão e Sara idosos diante das tendas e de um altar de pedra, com os filhos adultos ao fundo em Canaã',
    legenda:
      'A família da promessa em Canaã — ilustração a partir de Gênesis 12–50.',
    capitulos: [
      { titulo: 'Artigo: a família de Abraão', descricao: 'Abraão e Sara, Ló, Ismael, Isaque, Rebeca, Esaú, Jacó e as mães das tribos, José e Judá com Tamar.', ancora: 'genealogias-abraao-patriarcas-artigo' },
      { titulo: 'Árvore de Abraão, Isaque e Jacó', descricao: 'A família patriarcal pessoa por pessoa, com cônjuges, filhos e referências.', secao: 'abraao_isaque_jaco', ancora: 'genealogias-arvore' },
      { titulo: 'Árvore das doze tribos', descricao: 'Os doze filhos de Jacó agrupados pelas mães, com ficha de cada tribo.', ancora: 'genealogias-abraao-patriarcas-tribos' },
      { titulo: 'Ficha de cada tribo', descricao: 'Hebraico, significado, mãe, descendência, território, bênçãos de Jacó e de Moisés.', ancora: 'genealogias-abraao-patriarcas-ficha-tribo' },
      { titulo: 'Variações nas listas das tribos', descricao: 'Levi, José, Efraim e Manassés: por que as listas mudam conforme o contexto.', ancora: 'genealogias-comparacao-cmp-doze-tribos' },
      { titulo: 'Primogenitura e direito familiar', descricao: 'Efraim e Manassés, Levi, herança, adoção e o destaque de Judá na linhagem.', ancora: 'genealogias-abraao-patriarcas-curiosidades' },
    ],
  },
  {
    id: 'reis-israel-juda',
    numero: 'Publicação IV',
    titulo: 'Reis de Israel e de Judá',
    periodo: '1 Samuel–2 Reis · 1–2 Crônicas',
    chamada:
      'Da casa de Jessé e Davi à divisão do reino, às sucessões do Norte e do Sul e ao exílio.',
    capa: CAPA_REIS,
    capaAlt:
      'Jerusalém antiga e palácio de pedra com trono, coroas douradas e dois estandartes lisos',
    legenda:
      'A casa de Davi e os dois reinos — ilustração a partir de Samuel, Reis e Crônicas.',
    capitulos: [
      { titulo: 'Artigo: de Davi ao exílio', descricao: 'Jessé, Davi, Salomão e Natã, a divisão, as casas do Norte, Atalia e Joás, Ezequias, Josias, Jeconias e Zedequias.', ancora: 'genealogias-reis-artigo' },
      { titulo: 'Árvore da casa de Davi', descricao: 'Jessé, Davi, Salomão e os descendentes já fichados até Zorobabel.', secao: 'casa_davi', ancora: 'genealogias-arvore' },
      { titulo: 'Árvores dos dois reinos', descricao: 'Norte e Sul linhagem por linhagem, clicáveis até a ficha de cada rei.', ancora: 'genealogias-reis-arvores' },
      { titulo: 'Tabelas de reinado', descricao: 'Parentesco, sucessão, duração do reinado e divergências Reis × Crônicas declaradas.', ancora: 'genealogias-reis-tabelas' },
      { titulo: 'Descendência × sucessão ao trono', descricao: 'Família e política nem sempre andam juntas: golpes, usurpação e reis nomeados por estrangeiros.', ancora: 'genealogias-reis-sucessao' },
    ],
  },
  {
    id: 'pos-exilico',
    numero: 'Publicação V',
    titulo: 'Genealogias pós-exílicas',
    periodo: '1 Crônicas 1–9 · Esdras · Neemias',
    chamada:
      'As famílias que voltaram da Babilônia e reconstruíram linhagens, sacerdócio e identidade.',
    capa: CAPA_POS_EXILICO,
    capaAlt:
      'Famílias retornando a Jerusalém, com muros e templo reconstruído em pedra ao entardecer',
    legenda:
      'O retorno do exílio e a reconstrução — ilustração a partir de Esdras e Neemias.',
    capitulos: [
      { titulo: 'Artigo: o retorno e as listas', descricao: 'Famílias que voltaram, sacerdotes, levitas, descendentes de Davi e quem não comprovou a genealogia.', ancora: 'genealogias-pos-exilico-artigo' },
      { titulo: 'Os grupos do retorno', descricao: 'Famílias, sacerdócio, servidores, casa de Davi e quem ficou sem prova, grupo por grupo.', ancora: 'genealogias-pos-exilico-grupos' },
      { titulo: 'Esdras 2 × Neemias 7', descricao: 'A mesma assembleia contada duas vezes, divergências declaradas sem correção silenciosa.', ancora: 'genealogias-pos-exilico-listas' },
      { titulo: 'Identidade familiar depois do exílio', descricao: 'O nome como documento, terra e função, listas vivas e a fronteira da comunidade.', ancora: 'genealogias-pos-exilico-identidade' },
    ],
  },
  {
    id: 'genealogia-jesus',
    numero: 'Publicação VI',
    titulo: 'Genealogia de Jesus Cristo',
    periodo: 'Mateus 1 · Lucas 3',
    chamada:
      'Filho de Davi, filho de Abraão, filho de Adão: as duas genealogias de Jesus nome por nome.',
    capa: CAPA_JESUS,
    capaAlt:
      'Gerações em luz dourada conduzindo a Belém, com Maria, José e o menino Jesus',
    legenda:
      'A linhagem que chega a Jesus — ilustração a partir de Mateus 1 e Lucas 3.',
    capitulos: [
      { titulo: 'Artigo: Mateus, filho de Davi e de Abraão', descricao: 'Os três blocos de quatorze gerações, nome por nome, com os omitidos declarados.', ancora: 'genealogias-jesus-mateus' },
      { titulo: 'As mulheres da genealogia', descricao: 'Tamar, Raabe, Rute, a mulher de Urias e Maria na lista de Mateus.', ancora: 'genealogias-jesus-mulheres' },
      { titulo: 'Artigo: Lucas, de Jesus a Adão', descricao: 'A árvore em sentido inverso por Natã, “como se cuidava, filho de José” e quem é Eli.', ancora: 'genealogias-jesus-lucas' },
      { titulo: 'Comparador Mateus × Lucas', descricao: 'Listas completas lado a lado por trecho, coincidências, divergências e hipóteses com limites.', ancora: 'genealogias-jesus-comparador' },
      { titulo: 'Árvore de Jesus em Mateus 1', descricao: 'De Abraão a Jesus pela linhagem real de Davi e Salomão.', secao: 'mateus_jesus', ancora: 'genealogias-arvore' },
      { titulo: 'Árvore de Jesus em Lucas 3', descricao: 'De Jesus de volta até Adão, por Natã, filho de Davi.', secao: 'lucas_jesus', ancora: 'genealogias-arvore' },
      { titulo: 'Mateus × Lucas: comparação escrita', descricao: 'Omissões, mulheres, Eli e Jacó e as hipóteses com seus limites.', ancora: 'genealogias-comparacao-cmp-mateus-lucas' },
    ],
  },
  {
    id: 'profecias-messianicas',
    numero: 'Publicação VII',
    titulo: 'Genealogia e profecias messiânicas',
    periodo: 'Gênesis–Miqueias · Novo Testamento',
    chamada:
      'Descendência da mulher, de Abraão, de Judá e de Davi: as promessas que a genealogia carrega.',
    capa: CAPA_PROFECIAS,
    capaAlt:
      'Ramo novo brotando de tronco antigo sob estrela sobre Belém em luz dourada',
    legenda:
      'O rebento de Jessé e a estrela sobre Belém — ilustração a partir de Isaías 11 e Miqueias 5.',
    capitulos: [
      { titulo: 'Descendência da mulher e de Abraão', descricao: 'Gênesis 3:15, 12, 17 e 22:18 com fundamento, contexto e interpretação declarada.', ancora: 'genealogias-profecias-mulher-abraao' },
      { titulo: 'Judá, Davi e o rebento de Jessé', descricao: 'Gênesis 49:10, Números 24:17, 2 Samuel 7, Salmo 89 e Isaías 11.', ancora: 'genealogias-profecias-juda-davi' },
      { titulo: 'Belém e o Filho de Davi', descricao: 'Isaías 7 e 9, Jeremias 23:5 e Miqueias 5:2 sem forçar a leitura.', ancora: 'genealogias-profecias-belem' },
      { titulo: 'Último Adão', descricao: 'Filho de Davi, filho de Abraão e cabeça de uma nova humanidade.', ancora: 'genealogias-profecias-ultimo-adao' },
    ],
  },
  {
    id: 'curiosidades',
    numero: 'Publicação VIII',
    titulo: 'Grandes curiosidades genealógicas',
    periodo: 'Artigos de investigação',
    chamada:
      'Quantas gerações, quanto tempo, quem viveu junto: as perguntas que as genealogias levantam.',
    capa: CAPA_CURIOSIDADES,
    capaAlt:
      'Pergaminhos antigos sem escrita legível, árvore genealógica luminosa e ampulheta em mesa de estudo',
    legenda:
      'Investigação genealógica — ilustração de estudo, sem documento histórico retratado.',
    capitulos: [
      { titulo: 'Quantas gerações, quanto tempo?', descricao: 'Adão, Abraão e Jesus com lista, tradição, critério e modelo declarados.', ancora: 'genealogias-curiosidades-geracoes-tempo' },
      { titulo: 'Quem viveu junto — e onde estão as mulheres?', descricao: 'Sobreposição de vidas e mulheres nomeadas quando a linhagem muda de rumo.', ancora: 'genealogias-curiosidades-contemporaneos-mulheres' },
      { titulo: 'Listas extensas, interrompidas e em duas direções', descricao: 'Recordes por critério, linhas que param e listas que descem ou sobem.', ancora: 'genealogias-curiosidades-listas' },
      { titulo: 'Primogênitos, tribos, herança e sacerdócio', descricao: 'Por que genealogia era identidade, terra e função em Israel.', ancora: 'genealogias-curiosidades-identidade' },
    ],
  },
];

interface GenealogiasRevistaProps {
  publicacaoId: string;
  onEscolherPublicacao: (id: string) => void;
  onAbrirCapitulo: (capitulo: CapituloGenealogias) => void;
}

export function GenealogiasRevista({
  publicacaoId,
  onEscolherPublicacao,
  onAbrirCapitulo,
}: GenealogiasRevistaProps) {
  const publicacao =
    PUBLICACOES_GENEALOGIAS.find((item) => item.id === publicacaoId) ??
    PUBLICACOES_GENEALOGIAS[0];

  return (
    <section aria-labelledby="genealogias-revista-heading" className="space-y-5">
      <div className="border-y-2 border-[#1E241C] py-4 text-center dark:border-[#F0EDE4]">
        <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#A6843E] dark:text-[#DFB85C]">
          Revista eletrônica de estudos bíblicos
        </p>
        <h2
          id="genealogias-revista-heading"
          className="mt-1 font-serif text-[32px] font-semibold leading-tight tracking-tight text-[#1E241C] dark:text-[#F0EDE4] sm:text-[44px]"
        >
          DALET <span className="text-[#A6843E] dark:text-[#DFB85C]">|</span>{' '}
          GENEALOGIAS
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">
          Das origens da humanidade à genealogia de Jesus Cristo — oito
          publicações de genealogia, cronologia e história das gerações,
          distinguindo texto bíblico, tradição textual, cálculo e hipótese.
        </p>
      </div>

      <div
        className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
        role="group"
        aria-label="Publicações da revista"
      >
        {PUBLICACOES_GENEALOGIAS.map((item) => {
          const ativa = item.id === publicacao.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onEscolherPublicacao(item.id)}
              aria-pressed={ativa}
              className={`group min-w-0 overflow-hidden rounded-2xl border text-left transition-colors cursor-pointer ${
                ativa
                  ? 'border-[#C69B3A] bg-[#14100A]'
                  : 'border-[#E5E3DC] bg-white hover:border-[#A6843E] dark:border-[#323B36] dark:bg-[#1D2320] dark:hover:border-[#DFB85C]'
              }`}
            >
              <img
                src={item.capa}
                alt={item.capaAlt}
                width={960}
                height={540}
                loading="lazy"
                decoding="async"
                className="aspect-[16/10] w-full object-cover"
              />
              <span className="block p-4">
                <span
                  className={`block text-[10px] font-bold uppercase tracking-[0.2em] ${
                    ativa
                      ? 'text-[#DFB85C]'
                      : 'text-[#A6843E] dark:text-[#DFB85C]'
                  }`}
                >
                  {item.numero} · {item.periodo}
                </span>
                <span
                  className={`mt-1 block font-serif text-[21px] font-semibold leading-snug ${
                    ativa
                      ? 'text-[#F5EBD0]'
                      : 'text-[#1E241C] dark:text-[#F0EDE4]'
                  }`}
                >
                  {item.titulo}
                </span>
                <span
                  className={`mt-1.5 block text-sm leading-relaxed ${
                    ativa
                      ? 'text-[#E8DFC8]'
                      : 'text-[#52564E] dark:text-[#C2C7C0]'
                  }`}
                >
                  {item.chamada}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div
        id="genealogias-sumario"
        className="scroll-mt-20 overflow-hidden rounded-2xl border border-[#3A2E18] bg-[#14100A]"
      >
        <div className="p-5 sm:p-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#DFB85C]">
            {publicacao.numero} · sumário
          </p>
          <h3 className="mt-1 font-serif text-[26px] font-semibold leading-tight text-[#F5EBD0] sm:text-[32px]">
            {publicacao.titulo}
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-[#C9B98F]">
            {publicacao.legenda}
          </p>
          <ol className="mt-4 divide-y divide-white/10">
            {publicacao.capitulos.map((capitulo, indice) => {
              const disponivel = Boolean(capitulo.ancora || capitulo.secao);
              return (
                <li key={capitulo.titulo}>
                  {disponivel ? (
                    <button
                      type="button"
                      onClick={() => onAbrirCapitulo(capitulo)}
                      className="grid w-full grid-cols-[44px_1fr_auto] items-baseline gap-3 py-3 text-left cursor-pointer"
                    >
                      <span className="font-serif text-[19px] font-semibold tabular-nums text-[#DFB85C]">
                        {String(indice + 1).padStart(2, '0')}
                      </span>
                      <span className="min-w-0">
                        <span className="block font-serif text-[17px] font-semibold leading-snug text-[#F5EBD0]">
                          {capitulo.titulo}
                        </span>
                        <span className="mt-0.5 block text-sm leading-relaxed text-[#C9B98F]">
                          {capitulo.descricao}
                        </span>
                      </span>
                      <span aria-hidden="true" className="text-[#DFB85C]">
                        →
                      </span>
                    </button>
                  ) : (
                    <div className="grid grid-cols-[44px_1fr_auto] items-baseline gap-3 py-3">
                      <span className="font-serif text-[19px] font-semibold tabular-nums text-[#8A7A55]">
                        {String(indice + 1).padStart(2, '0')}
                      </span>
                      <span className="min-w-0">
                        <span className="block font-serif text-[17px] font-semibold leading-snug text-[#C9B98F]">
                          {capitulo.titulo}
                        </span>
                        <span className="mt-0.5 block text-sm leading-relaxed text-[#8A7A55]">
                          {capitulo.descricao}
                        </span>
                      </span>
                      <span className="rounded-full border border-[#C69B3A]/50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-[#DFB85C]">
                        Em breve
                      </span>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
          <nav aria-label="Fechamento editorial" className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#DFB85C]">
              Fechamento editorial
            </span>
            {[
              { titulo: 'Marcadores', ancora: 'genealogias-marcadores' },
              { titulo: 'Glossário', ancora: 'genealogias-glossario' },
              { titulo: 'Bibliografia', ancora: 'genealogias-bibliografia' },
              { titulo: 'Notas e PDF', ancora: 'genealogias-notas' },
            ].map((item) => (
              <button
                key={item.ancora}
                type="button"
                onClick={() =>
                  onAbrirCapitulo({ titulo: item.titulo, descricao: '', ancora: item.ancora })
                }
                className="rounded-full border border-[#C69B3A]/60 px-3 py-1.5 text-xs font-bold text-[#DFB85C] cursor-pointer"
              >
                {item.titulo}
              </button>
            ))}
          </nav>
        </div>
      </div>
    </section>
  );
}
