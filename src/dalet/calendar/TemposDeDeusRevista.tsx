import CAPA_QUARTO_DIA from '../../assets/images/tempos-de-deus/capa-quarto-dia.webp';
import CAPA_LABORATORIO from '../../assets/images/tempos-de-deus/capa-laboratorio-astronomico.webp';
import CAPA_TEMPO_REDENCAO from '../../assets/images/tempos-de-deus/capa-tempo-redencao.webp';
import CAPA_FESTAS from '../../assets/images/tempos-de-deus/capa-festas-senhor.webp';
import CAPA_SIMBOLOS from '../../assets/images/tempos-de-deus/capa-simbolos-festas.webp';
import CAPA_JESUS from '../../assets/images/tempos-de-deus/capa-jesus-festas.webp';
import CAPA_MINISTERIO from '../../assets/images/tempos-de-deus/capa-calendario-ministerio.webp';
import CAPA_APOCALIPSE from '../../assets/images/tempos-de-deus/capa-festas-apocalipse.webp';
import CAPA_CALENDARIOS from '../../assets/images/tempos-de-deus/capa-calendarios-antiguidade.webp';
import CAPA_SACRIFICIOS from '../../assets/images/tempos-de-deus/capa-sacrificios-sacerdocio.webp';
import CAPA_DANIEL from '../../assets/images/tempos-de-deus/capa-calendario-daniel.webp';
import CAPA_FECHAMENTO from '../../assets/images/tempos-de-deus/capa-fechamento-tempos.webp';

/**
 * DALET | OS TEMPOS DE DEUS — estrutura da revista (lote 1,
 * 19 dez 2026): onze publicações e o fechamento, cada um com
 * capa própria, sumário navegável e capítulos. A grade dos
 * 12 meses, a linha do tempo anual, a comparação de sistemas,
 * a busca, os filtros e as fichas das festas são recursos
 * dentro da revista; a página antiga não fica por baixo.
 * Capítulo ainda sem artigo aparece como “em breve”, sem
 * fingir conteúdo pronto nem mostrar bastidor.
 */

export type VistaCalendario = 'calendario' | 'linha_tempo' | 'sistemas';

export interface CapituloTempos {
  titulo: string;
  descricao: string;
  /** Âncora na própria página, quando o capítulo já existe. */
  ancora?: string;
  /** Recurso do calendário anual que o capítulo abre. */
  vista?: VistaCalendario;
}

export interface PublicacaoTempos {
  id: string;
  numero: string;
  titulo: string;
  periodo: string;
  chamada: string;
  capa: string;
  capaAlt: string;
  legenda: string;
  capitulos: CapituloTempos[];
}

export const PUBLICACOES_TEMPOS: PublicacaoTempos[] = [
  {
    id: 'quarto-dia',
    numero: 'Publicação I',
    titulo: 'O quarto dia: Sol, Lua, estrelas e os tempos determinados',
    periodo: 'Gênesis 1:14–19',
    chamada:
      'Os luminares criados para sinais, tempos determinados, dias e anos — e o fio que liga a criação às festas do Senhor.',
    capa: CAPA_QUARTO_DIA,
    capaAlt:
      'Sol dourado nascente, Lua crescente e estrelas sobre paisagem antiga escura',
    legenda:
      'Os luminares no quarto dia — ilustração a partir de Gênesis 1:14–19.',
    capitulos: [
      { titulo: 'Exegese de Gênesis 1:14–19, palavra por palavra', descricao: 'Ma’or, shemesh, yareach, kochavim, otot, mo’adim, yamim e shanim: hebraico, pronúncia, significado e ocorrências.', ancora: 'tempos-quarto-exegese' },
      { titulo: 'Por que os luminares aparecem no quarto dia?', descricao: 'Luz do primeiro dia, governo do dia e da noite e o significado literário e teológico da sequência.', ancora: 'tempos-quarto-porque' },
      { titulo: 'Os luminares e o calendário bíblico', descricao: 'Sol e dia, Lua e mês, estações, colheitas e tempos determinados, de Êxodo 12 a Levítico 23.', ancora: 'tempos-quarto-calendario' },
      { titulo: 'O quarto dia no restante da Bíblia', descricao: 'Sol, Lua, estrelas e tempos do Antigo ao Novo Testamento, com a natureza de cada conexão declarada.', ancora: 'tempos-quarto-restante' },
      { titulo: 'Sol e Lua na consumação', descricao: 'Gênesis 1 diante de Isaías 60 e Apocalipse 21:23; 22:5, sem transformar imagem profética em afirmação astronômica.', ancora: 'tempos-quarto-consumacao' },
    ],
  },
  {
    id: 'laboratorio-astronomico',
    numero: 'Publicação II',
    titulo: 'Laboratório astronômico',
    periodo: 'Céu, Lua, Sol e estações',
    chamada:
      'O ciclo da Lua, o começo dos meses, as estações do ano e o ritmo agrícola de Israel, para ver e tocar.',
    capa: CAPA_LABORATORIO,
    capaAlt:
      'Esfera armilar de bronze e fases da Lua no céu escuro, com observador de costas ao longe',
    legenda:
      'Observação dos luminares — ilustração de estudo, sem instrumento histórico retratado.',
    capitulos: [
      { titulo: 'O ciclo lunar, fase por fase', descricao: 'Da Lua nova à cheia e de volta, avançando e recuando no ciclo sinódico.', ancora: 'tempos-lab-ciclo-lunar' },
      { titulo: 'Lua nova e o início dos meses', descricao: 'Conjunção invisível, primeiro crescente visível e calendário calculado, sem confundir os três.', ancora: 'tempos-lab-lua-nova' },
      { titulo: 'Sol, estações e o ano agrícola', descricao: 'Solstícios, equinócios, inclinação do eixo e a duração do dia em Jerusalém.', ancora: 'tempos-lab-estacoes' },
      { titulo: 'Ciclos celestes e o ano agrícola', descricao: 'Cevada, trigo, vindima, azeitonas, chuvas e seca, mês a mês, ligados às festas.', ancora: 'tempos-lab-agricultura' },
      { titulo: 'Simulador do calendário lunissolar', descricao: 'Ano e mês à escolha, fases da Lua, meses hebraicos, festas e comparação com o gregoriano, com o método declarado.', ancora: 'tempos-lab-simulador' },
    ],
  },
  {
    id: 'tempo-redencao',
    numero: 'Publicação III',
    titulo: 'Do princípio ao fim: o tempo na história da redenção',
    periodo: 'Gênesis–Apocalipse',
    chamada:
      'Da organização do tempo na criação à nova criação: dezoito etapas ligadas aos textos bíblicos.',
    capa: CAPA_TEMPO_REDENCAO,
    capaAlt:
      'Caminho luminoso atravessando jardim, deserto e Jerusalém antiga até uma cidade celestial ao longe',
    legenda:
      'O tempo na história da redenção — ilustração do percurso de Gênesis a Apocalipse.',
    capitulos: [
      { titulo: 'Criação, Dilúvio e aliança com Abraão', descricao: 'O tempo organizado, os ciclos naturais depois do Dilúvio e a promessa a Abraão.', ancora: 'tempos-redencao-origens' },
      { titulo: 'Êxodo, tempos determinados e calendário sacerdotal', descricao: 'Êxodo 12:2, Levítico 23, Números 28–29 e o descanso do jubileu.', ancora: 'tempos-redencao-exodo' },
      { titulo: 'Monarquia, exílio, restauração e Segundo Templo', descricao: 'O calendário atravessando reinos, cativeiro e reconstrução.', ancora: 'tempos-redencao-reinos' },
      { titulo: 'Jesus, Pentecostes, tempos proféticos e nova criação', descricao: 'As festas no ministério, a morte e a ressurreição e o fim da história.', ancora: 'tempos-redencao-cristo' },
    ],
  },
  {
    id: 'festas-senhor',
    numero: 'Publicação IV',
    titulo: 'As festas do Senhor',
    periodo: 'Levítico 23',
    chamada:
      'Páscoa, Pães Asmos, Primícias, Pentecostes, Trombetas, Expiação e Tabernáculos, festa por festa.',
    capa: CAPA_FESTAS,
    capaAlt:
      'Mesa antiga com pães ázimos, cordeiro, ramos de palmeira, trombeta de chifre e trigo sob céu dourado',
    legenda:
      'As solenidades de Levítico 23 — ilustração a partir do texto bíblico.',
    capitulos: [
      { titulo: 'Calendário anual: os 12 meses e as solenidades', descricao: 'Grade dos meses lunissolares, estações, ciclo agrícola e ficha de cada festa.', ancora: 'tempos-calendario-anual', vista: 'calendario' },
      { titulo: 'Linha do tempo anual das festas', descricao: 'O ano bíblico mês a mês, das chuvas às colheitas e às convocações sagradas.', ancora: 'tempos-calendario-anual', vista: 'linha_tempo' },
      { titulo: 'Pessach — a Páscoa', descricao: 'Êxodo 12, cordeiro, sangue e primogenitura, do ritual original ao Cordeiro de Deus, com selo de evidência.', ancora: 'tempos-festas-pascoa' },
      { titulo: 'Chag ha-Matzot — os Pães Asmos', descricao: 'Sete dias sem fermento: pressa do Êxodo, pureza e os asmos da sinceridade e da verdade.', ancora: 'tempos-festas-azimos' },
      { titulo: 'Primícias e o molho do Ômer', descricao: 'A primeira cevada movida diante do Senhor e o debate do dia da contagem, fariseus e saduceus.', ancora: 'tempos-festas-primicias' },
      { titulo: 'Shavuot — Semanas, Pentecostes', descricao: 'Cinquenta dias até o trigo novo, Rute na respiga, Atos 2 e a ligação Sinai–Pentecostes declarada.', ancora: 'tempos-festas-shavuot' },
      { titulo: 'Calculadora da contagem do Ômer', descricao: 'Os cinquenta dias dia a dia, nos métodos rabínico e saduceu, com método e limites declarados.', ancora: 'tempos-festas-omer' },
      { titulo: 'Yom Teruah — a Festa das Trombetas', descricao: 'O toque que convoca e desperta, Rosh Hashaná como desenvolvimento posterior e as trombetas do Novo Testamento com selo.', ancora: 'tempos-festas-trombetas' },
      { titulo: 'Yom Kippur — o Dia da Expiação', descricao: 'Levítico 16 completo: sumo sacerdote, dois bodes, sangue e propiciatório, até Hebreus 7–10.', ancora: 'tempos-festas-expiacao' },
      { titulo: 'Diagrama de Levítico 16 passo a passo', descricao: 'O caminho do sumo sacerdote animado, do átrio atrás do véu ao bode enviado ao deserto.', ancora: 'tempos-festas-expiacao-diagrama' },
      { titulo: 'Sukkot — a Festa dos Tabernáculos', descricao: 'Cabanas, água, luz e alegria da colheita; João 7–8 no contexto da festa, com a tradição declarada.', ancora: 'tempos-festas-tabernaculos' },
      { titulo: 'Sábados, ano sabático e jubileu', descricao: 'O ritmo de sete dias, sete anos e cinquenta anos, com a prática histórica debatida declarada.', ancora: 'tempos-festas-descanso' },
      { titulo: 'Fora de Levítico 23 — Dedicação e Purim', descricao: 'Hanucá e Purim com origem e fonte declaradas, sem enfiar as duas na lista do Sinai.', ancora: 'tempos-festas-dedicacao-purim' },
    ],
  },
  {
    id: 'simbolos-festas',
    numero: 'Publicação V',
    titulo: 'O significado dos símbolos nas festas do Senhor',
    periodo: 'Símbolos e conexões',
    chamada:
      'Cordeiro, sangue, fermento, água, trombetas, cabanas e luz: cada símbolo do seu uso original a Apocalipse.',
    capa: CAPA_SIMBOLOS,
    capaAlt:
      'Cordeiro, pães ázimos, cálice, trigo, trombeta, incenso e ramos sobre mesa de pedra escura',
    legenda:
      'Os símbolos das festas — ilustração de estudo a partir de Levítico 23.',
    capitulos: [
      { titulo: 'Cordeiro, sangue e pães sem fermento', descricao: 'Função original, profetas, Evangelhos, cartas e Apocalipse, com o nível da evidência declarado.', ancora: 'tempos-simbolos-cordeiro' },
      { titulo: 'Água, vinho, trigo, cevada e primeira colheita', descricao: 'O que a colheita dizia a Israel e como o Novo Testamento retoma essas imagens.', ancora: 'tempos-simbolos-colheita' },
      { titulo: 'Trombetas, fogo, incenso, véu e bode emissário', descricao: 'Som, presença e expiação nos símbolos do santuário e das festas.', ancora: 'tempos-simbolos-santuario' },
      { titulo: 'Cabanas, ramos, luz, descanso e alegria', descricao: 'Peregrinação e presença divina, de Levítico 23 à nova criação.', ancora: 'tempos-simbolos-cabanas' },
      { titulo: 'Rede de conexões dos símbolos', descricao: 'Cada símbolo ligado aos outros, com selo de evidência em cada ligação.', ancora: 'tempos-simbolos-rede' },
    ],
  },
  {
    id: 'jesus-festas',
    numero: 'Publicação VI',
    titulo: 'Jesus Cristo: a realidade para a qual as sombras apontavam',
    periodo: 'Antigo e Novo Testamento',
    chamada:
      'A publicação central: o que o Novo Testamento declara, o que corresponde por tipologia e o que é interpretação.',
    capa: CAPA_JESUS,
    capaAlt:
      'Jesus de costas ao longe entrando em Jerusalém antiga durante festa, com palmeiras e templo de pedra',
    legenda:
      'Jesus e as festas — ilustração a partir dos Evangelhos, sem retrato histórico.',
    capitulos: [
      { titulo: 'Cristo, o Cordeiro, e os pães sem fermento', descricao: 'João 1:29, João 19, 1 Coríntios 5 e 1 Pedro 1, distinguindo ritual original e leitura cristológica.', ancora: 'tempos-jesus-tabela' },
      { titulo: 'Primícias, Pentecostes e o Espírito', descricao: '1 Coríntios 15 e Atos 2, com a relação Sinai–Pentecostes declarada como interpretação.', ancora: 'tempos-jesus-primicias' },
      { titulo: 'Sombra e realidade: Colossenses 2 e Hebreus 8–10', descricao: 'O que os textos afirmam e o que eles não afirmam sobre cada festa.', ancora: 'tempos-jesus-artigos' },
      { titulo: 'Tabernáculos, presença divina e nova criação', descricao: 'João 7–8, Zacarias 14 e Apocalipse 21 sem forçar cumprimento cronológico.', ancora: 'tempos-jesus-tabernaculos' },
    ],
  },
  {
    id: 'calendario-ministerio',
    numero: 'Publicação VII',
    titulo: 'O calendário no ministério de Jesus',
    periodo: 'Mateus · Marcos · Lucas · João',
    chamada:
      'As Páscoas, os Tabernáculos, a Dedicação, a última ceia e a ressurreição na cronologia dos quatro Evangelhos.',
    capa: CAPA_MINISTERIO,
    capaAlt:
      'Peregrinos antigos subindo a Jerusalém em diferentes estações, com o templo ao longe',
    legenda:
      'As festas no ministério de Jesus — ilustração a partir dos Evangelhos.',
    capitulos: [
      { titulo: 'As festas durante o ministério', descricao: 'Páscoa da infância, festas em João, Tabernáculos e Dedicação, evento por evento.', ancora: 'tempos-ministerio-cronologia' },
      { titulo: 'Cronologia comparativa dos quatro Evangelhos', descricao: 'Mateus, Marcos, Lucas e João lado a lado, clicável até cada texto.', ancora: 'tempos-ministerio-comparador' },
      { titulo: 'A última Páscoa e a crucificação', descricao: 'As diferenças cronológicas, as hipóteses acadêmicas e os limites das reconstruções.', ancora: 'tempos-ministerio-ultima-ceia' },
      { titulo: 'Ressurreição, ascensão e Pentecostes', descricao: 'Primícias, quarenta dias e os cinquenta dias até Atos 2.', ancora: 'tempos-ministerio-ressurreicao-primicias' },
    ],
  },
  {
    id: 'festas-apocalipse',
    numero: 'Publicação VIII',
    titulo: 'As festas e o Apocalipse',
    periodo: 'Do santuário terrestre à presença eterna',
    chamada:
      'Cordeiro, trombetas, taças, colheita e tabernáculo de Deus com os homens, sem calendário profético inventado.',
    capa: CAPA_APOCALIPSE,
    capaAlt:
      'Cidade celestial luminosa, rio de luz e árvore da vida sob glória dourada',
    legenda:
      'A nova Jerusalém — ilustração a partir de Apocalipse 21–22.',
    capitulos: [
      { titulo: 'O Cordeiro e o santuário celestial', descricao: 'Apocalipse 4–5 diante de Êxodo, Levítico e Isaías, conexão por conexão.' },
      { titulo: 'Trombetas, taças, ceifa e vindima', descricao: 'Apocalipse 8–16 e as imagens das festas, com o nível da evidência declarado.' },
      { titulo: 'Água viva, luz e tabernáculo', descricao: 'Apocalipse 21–22: a presença eterna de Deus e o fim da noite.' },
    ],
  },
  {
    id: 'calendarios-antiguidade',
    numero: 'Publicação IX',
    titulo: 'Os diferentes calendários da antiguidade',
    periodo: 'Israel e o antigo Oriente',
    chamada:
      'Israelita, babilônico, persa, de 364 dias, de Qumran e rabínico: nem todos contavam o tempo do mesmo jeito.',
    capa: CAPA_CALENDARIOS,
    capaAlt:
      'Tábuas de argila e pergaminhos em branco, astrolábio de bronze, Lua e Sol sobre ruínas antigas',
    legenda:
      'Calendários da antiguidade — ilustração de estudo, sem documento histórico retratado.',
    capitulos: [
      { titulo: 'Bíblico, rabínico e gregoriano comparados', descricao: 'Base, início do ano, meses e intercalação dos três sistemas, sem anacronismo.', ancora: 'tempos-calendario-anual', vista: 'sistemas' },
      { titulo: 'Babilônico, persa e Segundo Templo', descricao: 'Como os vizinhos de Israel e os judeus do Segundo Templo marcavam meses e festas.' },
      { titulo: 'Calendário de 364 dias, Qumran, Jubileus e 1 Enoque', descricao: 'O calendário solar dos manuscritos e as divergências documentadas.' },
      { titulo: 'Conversor e comparador de datas', descricao: 'Gregorianas e hebraicas calculadas com método e limite declarados.' },
    ],
  },
  {
    id: 'sacrificios-sacerdocio',
    numero: 'Publicação X',
    titulo: 'As festas, os sacrifícios e o sacerdócio',
    periodo: 'Levítico · Números 28–29 · Hebreus',
    chamada:
      'Sacrifícios diários e adicionais, serviço sacerdotal e purificação do santuário, ligados ao DALET | SANTUÁRIO.',
    capa: CAPA_SACRIFICIOS,
    capaAlt:
      'Sacerdote de costas diante do altar de bronze com incenso e candelabro dourado ao lado',
    legenda:
      'O serviço sacerdotal nas festas — ilustração a partir de Levítico e Números.',
    capitulos: [
      { titulo: 'Sacrifícios diários e adicionais das festas', descricao: 'Números 28–29 festa por festa: ofertas, cereais e libações.' },
      { titulo: 'O ritual do Dia da Expiação', descricao: 'Levítico 16 passo a passo: sumo sacerdote, dois bodes, sangue e propiciatório.' },
      { titulo: 'Do altar terreno ao sumo sacerdote eterno', descricao: 'Hebreus 7–10 e as ligações navegáveis com o DALET | SANTUÁRIO, sem repetir o conteúdo dele.' },
    ],
  },
  {
    id: 'calendario-daniel',
    numero: 'Publicação XI',
    titulo: 'O calendário e as profecias de Daniel',
    periodo: 'Daniel 7–12',
    chamada:
      'Setenta semanas, tempo, tempos e metade de um tempo, 1.290 e 1.335 dias — e como cada escola lê esses números.',
    capa: CAPA_DANIEL,
    capaAlt:
      'Profeta idoso de costas olhando céu estrelado e impérios antigos ao longe, com pergaminho em branco',
    legenda:
      'Daniel e os tempos proféticos — ilustração a partir de Daniel 7–12.',
    capitulos: [
      { titulo: 'Setenta semanas e o sacrifício contínuo', descricao: 'Daniel 8–9 com os métodos de interpretação explicados.' },
      { titulo: 'Tempo, tempos, 1.290 e 1.335 dias', descricao: 'Daniel 7 e 10–12 sem data especulativa nem consenso fingido.' },
      { titulo: 'Preterista, futurista, historicista e idealista', descricao: 'As quatro escolas lado a lado, com o que cada uma afirma e onde divergem.' },
    ],
  },
  {
    id: 'fechamento',
    numero: 'Fechamento editorial',
    titulo: 'Glossário, bibliografia e pesquisa',
    periodo: 'Instrumentos da revista',
    chamada:
      'Termos hebraicos e gregos, fontes verificáveis, pesquisa acadêmica, marcadores, notas e PDF.',
    capa: CAPA_FECHAMENTO,
    capaAlt:
      'Mesa de estudo antiga com pergaminhos em branco, esfera armilar, ampulheta, ramos e trigo',
    legenda:
      'Instrumentos de estudo da revista — ilustração, sem documento histórico retratado.',
    capitulos: [
      { titulo: 'Como esta revista classifica a evidência', descricao: 'Os cinco níveis que acompanham cada conexão entre textos, do explícito à hipótese.', ancora: 'tempos-evidencia' },
      { titulo: 'Glossário hebraico e grego', descricao: 'Mo’ed, chag, pessach, kairos, chronos e os demais termos, com busca e ocorrências.' },
      { titulo: 'Bibliografia por publicação', descricao: 'Fontes verificáveis com selo do tipo de fonte, sem título inventado.' },
      { titulo: 'Pesquisa, marcadores, notas e PDF', descricao: 'Consulta acadêmica, continuar lendo, notas no Caderno e a revista em PDF.' },
    ],
  },
];

interface TemposDeDeusRevistaProps {
  publicacaoId: string;
  onEscolherPublicacao: (id: string) => void;
  onAbrirCapitulo: (capitulo: CapituloTempos) => void;
}

export function TemposDeDeusRevista({
  publicacaoId,
  onEscolherPublicacao,
  onAbrirCapitulo,
}: TemposDeDeusRevistaProps) {
  const publicacao =
    PUBLICACOES_TEMPOS.find((item) => item.id === publicacaoId) ??
    PUBLICACOES_TEMPOS[0];

  return (
    <section aria-labelledby="tempos-revista-heading" className="space-y-5">
      <div className="border-y-2 border-[#1E241C] py-4 text-center dark:border-[#F0EDE4]">
        <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#A6843E] dark:text-[#DFB85C]">
          Revista eletrônica de estudos bíblicos
        </p>
        <h2
          id="tempos-revista-heading"
          className="mt-1 font-serif text-[30px] font-semibold leading-tight tracking-tight text-[#1E241C] dark:text-[#F0EDE4] sm:text-[44px]"
        >
          DALET <span className="text-[#A6843E] dark:text-[#DFB85C]">|</span>{' '}
          OS TEMPOS DE DEUS
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">
          Da criação dos luminares à consumação de todas as coisas em Jesus
          Cristo — calendário, festas do Senhor, simbologia e cumprimento das
          Escrituras, de Gênesis a Apocalipse.
        </p>
      </div>

      <div
        className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-4"
        role="group"
        aria-label="Publicações da revista"
      >
        {PUBLICACOES_TEMPOS.map((item) => {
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
              <span className="block p-3 sm:p-4">
                <span
                  className={`block text-[10px] font-bold uppercase tracking-[0.18em] ${
                    ativa
                      ? 'text-[#DFB85C]'
                      : 'text-[#A6843E] dark:text-[#DFB85C]'
                  }`}
                >
                  {item.numero} · {item.periodo}
                </span>
                <span
                  className={`mt-1 block font-serif text-[16px] font-semibold leading-snug sm:text-[19px] ${
                    ativa
                      ? 'text-[#F5EBD0]'
                      : 'text-[#1E241C] dark:text-[#F0EDE4]'
                  }`}
                >
                  {item.titulo}
                </span>
                <span
                  className={`mt-1.5 hidden text-sm leading-relaxed sm:block ${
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
        id="tempos-sumario"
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
              const disponivel = Boolean(capitulo.ancora || capitulo.vista);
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
        </div>
      </div>
    </section>
  );
}
