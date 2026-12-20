import type { TabernacleHostBridge } from './contracts';
import IMG_DEDICACAO from '../../assets/images/tabernaculo/dedicacao-salomao.webp';
import IMG_FUNDAMENTOS from '../../assets/images/tabernaculo/fundamentos-segundo-templo.webp';

/**
 * DALET | SANTUÁRIO, lote 4 (19 dez 2026): publicações Templo
 * de Salomão e Templo Pós-Exílico em artigo completo de
 * revista. Texto bíblico como fonte primária, selo curto
 * separando texto, tradição, arqueologia e interpretação,
 * referência clicável na janela flutuante já existente, datas
 * “cerca de” e divergência declaradas. Imagem frontal de
 * Salomão, planta, fichas, comparação e histórico já existem
 * e são referenciados, não recriados; a frontal não se repete
 * nesta tela. Sem tocar no core.
 */

interface Referencia {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  rotulo: string;
}

type Selo = 'Texto bíblico' | 'Tradição judaica' | 'Texto + tradição' | 'Arqueologia' | 'Interpretação';

function Ref({ hostBridge, referencia, contexto }: {
  hostBridge: TabernacleHostBridge;
  referencia: Referencia;
  contexto: string;
}) {
  return (
    <button
      type="button"
      onClick={() => hostBridge.openVerseInReader({
        bookId: referencia.bookId, bookName: referencia.bookName,
        chapter: referencia.chapter, verse: referencia.verse, elementName: contexto,
      })}
      className="rounded-full border border-[#A6843E]/70 px-3.5 py-1.5 text-xs font-bold text-[#8A6D2F] transition-colors hover:bg-[#A6843E]/10 cursor-pointer dark:text-[#DFB85C]"
    >
      {referencia.rotulo}
    </button>
  );
}

function SeloFonte({ selo }: { selo: Selo }) {
  return (
    <span className="rounded-full bg-[#FFF3D6] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-[#8A6D2F] dark:bg-[#2A2110] dark:text-[#DFB85C]">
      {selo}
    </span>
  );
}

function Figura({ src, alt, legenda }: { src: string; alt: string; legenda: string }) {
  return (
    <figure className="min-w-0">
      <img
        src={src}
        alt={alt}
        width={960}
        height={540}
        loading="lazy"
        decoding="async"
        className="aspect-video w-full rounded-2xl object-cover"
      />
      <figcaption className="mt-2 text-xs leading-relaxed text-[#6B6F66] dark:text-[#9AA39C]">
        {legenda}
      </figcaption>
    </figure>
  );
}

interface Secao {
  id: string;
  titulo: string;
  selo: Selo;
  paragrafos: string[];
  referencias: Referencia[];
}

const SALOMAO: Secao[] = [
  {
    id: 'santuario-salomo-davi',
    titulo: 'Davi e a preparação',
    selo: 'Texto bíblico',
    paragrafos: [
      'Davi quis construir uma casa para a arca, que morava “entre cortinas” enquanto o rei morava em casa de cedro. A resposta, por Natã, inverte o projeto: não seria Davi a edificar casa para Deus, mas Deus edificaria casa — dinastia — para Davi, e o filho dele construiria o templo. O relato de Crônicas acrescenta a razão: Davi derramara muito sangue nas guerras; a casa seria levantada por Salomão, homem de descanso, cujo nome se liga à paz.',
      'Impedido de construir, Davi prepara. Reúne ferro, bronze “em tal abundância que nem se pesou”, cedros do Líbano trazidos pelos sidônios e tírios, pedras lavradas e ouro e prata de suas conquistas e de sua própria fazenda. E compra o lugar: a eira de Araúna, o jebuseu, no monte Moriá, onde o anjo da praga fora detido e Davi levantara um altar. Crônicas identifica esse monte com o Moriá onde Abraão oferecera Isaque — ligação que o texto apresenta como memória sagrada do lugar. Davi entrega a Salomão o projeto por escrito, “tudo por escrito da mão do Senhor”, e organiza sacerdotes, levitas, cantores e porteiros para o serviço que viria.',
    ],
    referencias: [
      { bookId: '2sa', bookName: '2 Samuel', chapter: 7, verse: 5, rotulo: '2 Samuel 7:5' },
      { bookId: '2sa', bookName: '2 Samuel', chapter: 24, verse: 24, rotulo: '2 Samuel 24:24' },
      { bookId: '1cr', bookName: '1 Crônicas', chapter: 22, verse: 8, rotulo: '1 Crônicas 22:8' },
      { bookId: '1cr', bookName: '1 Crônicas', chapter: 28, verse: 19, rotulo: '1 Crônicas 28:19' },
      { bookId: '2cr', bookName: '2 Crônicas', chapter: 3, verse: 1, rotulo: '2 Crônicas 3:1' },
    ],
  },
  {
    id: 'santuario-salomo-construcao',
    titulo: 'Construção e artesãos',
    selo: 'Texto bíblico',
    paragrafos: [
      'Salomão começa a obra no quarto ano de seu reinado — data tradicional cerca de 966 a.C., com variação de poucos anos entre as cronologias — e a conclui em sete anos. O edifício principal media sessenta côvados de comprimento, vinte de largura e trinta de altura: o dobro do comprimento do Tabernáculo, mantendo a mesma proporção. À frente, um pórtico de vinte côvados de largura; dentro, o Lugar Santo de quarenta côvados e, ao fundo, o Santo dos Santos, um cubo perfeito de vinte côvados, revestido de ouro puro, com dois querubins gigantes de madeira de oliveira cobertos de ouro, asas de dez côvados tocando as paredes e uma à outra no meio.',
      'Ao redor, em três andares, câmaras laterais encostadas nas paredes, mais largas a cada andar, servindo de depósito. As pedras já vinham lavradas da pedreira, “de modo que nem martelo, nem machado, nem instrumento algum de ferro se ouviu na casa enquanto a edificavam” — detalhe que o texto sublinha. O material vinha de fora: cedro e cipreste do Líbano, negociados com Hirão, rei de Tiro, pagos com trigo e azeite ano após ano; e um artesão também chamado Hirão, filho de viúva de Neftali e de pai tírio, “cheio de sabedoria, entendimento e ciência para fazer toda obra de bronze”. A mão de obra era imensa: trinta mil israelitas em turnos no Líbano, setenta mil carregadores e oitenta mil cortadores de pedra nas montanhas, sob três mil e trezentos oficiais. Por dentro, tudo era cedro entalhado com querubins, palmeiras e flores abertas, revestido de ouro: “não havia pedra que se visse”.',
    ],
    referencias: [
      { bookId: '1re', bookName: '1 Reis', chapter: 5, verse: 6, rotulo: '1 Reis 5:6' },
      { bookId: '1re', bookName: '1 Reis', chapter: 6, verse: 2, rotulo: '1 Reis 6:2' },
      { bookId: '1re', bookName: '1 Reis', chapter: 6, verse: 7, rotulo: '1 Reis 6:7' },
      { bookId: '1re', bookName: '1 Reis', chapter: 6, verse: 20, rotulo: '1 Reis 6:20' },
      { bookId: '1re', bookName: '1 Reis', chapter: 7, verse: 13, rotulo: '1 Reis 7:13' },
      { bookId: '2cr', bookName: '2 Crônicas', chapter: 2, verse: 10, rotulo: '2 Crônicas 2:10' },
    ],
  },
  {
    id: 'santuario-salomo-utensilios',
    titulo: 'Utensílios de bronze e ouro',
    selo: 'Texto bíblico',
    paragrafos: [
      'No pátio, a mesma disposição do Tabernáculo, em escala maior: primeiro o altar de bronze, agora de vinte côvados de lado e dez de altura; depois a água. No lugar da pia, o mar de fundição: uma bacia imensa de dez côvados de boca a boca, apoiada sobre doze bois de bronze, três olhando para cada ponto cardeal, com capacidade de dois mil batos segundo Reis — Crônicas fala em três mil, divergência de medida que os textos transmitem e que se declara, sem forçar harmonização. Ao lado, dez pias de bronze sobre dez bases móveis, ricamente decoradas com leões, bois e querubins, cinco de cada lado do templo, para lavar as ofertas.',
      'Diante do pórtico, as duas colunas de bronze com nome próprio: Jaquim, “ele estabelece”, à direita, e Boaz, “nele há força”, à esquerda, cada uma com capitel de lírios e romãs. Dentro do Lugar Santo, multiplicação do mobiliário do deserto: dez candelabros de ouro em vez de um, dez mesas para os pães, o altar de ouro do incenso diante do véu — agora uma cortina de azul, púrpura, carmesim e linho com querubins, além das portas de oliveira. Sacerdotes e levitas foram organizados em turnos e funções, com cantores e instrumentos na dedicação e no serviço contínuo: o templo nasce já com culto ordenado, não apenas com arquitetura.',
    ],
    referencias: [
      { bookId: '1re', bookName: '1 Reis', chapter: 7, verse: 21, rotulo: '1 Reis 7:21' },
      { bookId: '1re', bookName: '1 Reis', chapter: 7, verse: 23, rotulo: '1 Reis 7:23' },
      { bookId: '1re', bookName: '1 Reis', chapter: 7, verse: 38, rotulo: '1 Reis 7:38' },
      { bookId: '1re', bookName: '1 Reis', chapter: 7, verse: 49, rotulo: '1 Reis 7:49' },
      { bookId: '2cr', bookName: '2 Crônicas', chapter: 4, verse: 1, rotulo: '2 Crônicas 4:1' },
      { bookId: '2cr', bookName: '2 Crônicas', chapter: 4, verse: 5, rotulo: '2 Crônicas 4:5' },
    ],
  },
  {
    id: 'santuario-salomo-dedicacao',
    titulo: 'Dedicação e oração de Salomão',
    selo: 'Texto bíblico',
    paragrafos: [
      'Terminada a casa, Salomão reúne Israel na festa do sétimo mês e os sacerdotes sobem com a arca desde a cidade de Davi, transportada pelos levitas com a tenda e os utensílios do antigo santuário. A arca é colocada no Santo dos Santos, sob as asas dos querubins gigantes, com as varas compridas aparecendo diante do véu. Dentro dela, o texto faz questão de registrar: “nada havia senão as duas tábuas de pedra que Moisés ali pusera no Horebe”. Ao saírem os sacerdotes, a nuvem enche a casa, “e não podiam os sacerdotes ter-se em pé para ministrar, por causa da nuvem, porque a glória do Senhor enchera a casa do Senhor” — o mesmo sinal que enchera o Tabernáculo no deserto.',
      'Salomão então ora, de joelhos sobre uma plataforma de bronze diante de todo o povo, com as mãos estendidas para o céu. A oração é teologia em forma de súplica: “os céus e os céus dos céus não te podem conter, quanto menos esta casa”; e pede que Deus ouça, a partir do céu, quem orar voltado para aquele lugar — na derrota, na seca, na fome, no exílio, e até o estrangeiro que vier de terra distante por causa do nome de Deus. Crônicas acrescenta o fogo descendo do céu e consumindo os sacrifícios, e a festa de sete dias com vinte e dois mil bois e cento e vinte mil ovelhas oferecidas. A dedicação termina com o povo voltando para casa “alegre e de coração contente”.',
    ],
    referencias: [
      { bookId: '1re', bookName: '1 Reis', chapter: 8, verse: 9, rotulo: '1 Reis 8:9' },
      { bookId: '1re', bookName: '1 Reis', chapter: 8, verse: 11, rotulo: '1 Reis 8:11' },
      { bookId: '1re', bookName: '1 Reis', chapter: 8, verse: 27, rotulo: '1 Reis 8:27' },
      { bookId: '1re', bookName: '1 Reis', chapter: 8, verse: 41, rotulo: '1 Reis 8:41' },
      { bookId: '2cr', bookName: '2 Crônicas', chapter: 7, verse: 1, rotulo: '2 Crônicas 7:1' },
    ],
  },
  {
    id: 'santuario-salomo-destruicao',
    titulo: 'A destruição pelos babilônios',
    selo: 'Texto + tradição',
    paragrafos: [
      'O templo de Salomão durou cerca de quatro séculos, atravessando a divisão do reino, reformas e idolatrias dentro dos próprios pátios — Ezequias purificou a casa, Manassés levantou altares a outros deuses nela, Josias a restaurou e achou o livro da lei durante as obras. A arca, porém, some do relato: Jeremias anuncia que um dia não se falará mais dela, e quando os babilônios saqueiam o templo, as listas de utensílios levados mencionam colunas, mar de bronze, pias e vasos de ouro e prata — mas não a arca. Seu destino é desconhecido; tradições posteriores sobre ela escondida são tradição, não fato comprovado.',
      'Depois da primeira deportação, em 605 a.C., e da segunda, em 597, Nabucodonosor cerca Jerusalém pela terceira vez. Em 586 a.C. — alguns cronologistas datam 587, divergência de um ano declarada — Nebuzaradã, capitão da guarda, incendeia a casa do Senhor, o palácio e as casas da cidade, derruba os muros e leva o restante do povo ao exílio. As colunas Jaquim e Boaz são quebradas e o bronze carregado para a Babilônia, pesado “sem peso” de tanto que era. O lugar da glória vira ruína, e os salmos do exílio choram sobre rios estrangeiros lembrando Sião. É dessa ruína que nasce a publicação seguinte.',
    ],
    referencias: [
      { bookId: '2re', bookName: '2 Reis', chapter: 23, verse: 4, rotulo: '2 Reis 23:4' },
      { bookId: '2re', bookName: '2 Reis', chapter: 25, verse: 9, rotulo: '2 Reis 25:9' },
      { bookId: '2re', bookName: '2 Reis', chapter: 25, verse: 13, rotulo: '2 Reis 25:13' },
      { bookId: 'jer', bookName: 'Jeremias', chapter: 3, verse: 16, rotulo: 'Jeremias 3:16' },
      { bookId: 'sal', bookName: 'Salmos', chapter: 137, verse: 1, rotulo: 'Salmos 137:1' },
    ],
  },
];

const POS_EXILICO: Secao[] = [
  {
    id: 'santuario-posexilico-retorno',
    titulo: 'Decreto de Ciro e o retorno',
    selo: 'Texto bíblico',
    paragrafos: [
      'Setenta anos depois da primeira deportação, a Babilônia cai diante de Ciro, rei da Pérsia, em 539 a.C. No primeiro ano de seu reinado sobre a Babilônia, Ciro publica o decreto que Esdras transcreve: o Deus dos céus lhe dera os reinos da terra e o encarregara de edificar uma casa em Jerusalém; quem fosse do povo de Deus, subisse. E mais: devolveu os utensílios de ouro e prata que Nabucodonosor tirara do templo — bacias, taças, facas e vasos contados um a um por Mitredate, o tesoureiro. O que o império levara como troféu, o novo império devolveu como política e, na leitura de Esdras, como cumprimento da palavra por Jeremias.',
      'Voltaram cerca de quarenta e dois mil, além de servos e cantores: famílias de Judá e Benjamim, sacerdotes, levitas — poucos levitas, registra Esdras com franqueza —, cantores, porteiros e servos do templo. À frente, Zorobabel, descendente de Davi e governador, e Josué, filho de Jozadaque, o sumo sacerdote. Chegados a Jerusalém, antes de qualquer muro ou casa, levantam o altar sobre suas bases antigas e oferecem holocaustos de manhã e de tarde, com medo dos povos da terra ao redor. O culto recomeça antes da arquitetura: primeiro o altar, depois o templo.',
    ],
    referencias: [
      { bookId: 'esd', bookName: 'Esdras', chapter: 1, verse: 2, rotulo: 'Esdras 1:2' },
      { bookId: 'esd', bookName: 'Esdras', chapter: 1, verse: 7, rotulo: 'Esdras 1:7' },
      { bookId: 'esd', bookName: 'Esdras', chapter: 2, verse: 64, rotulo: 'Esdras 2:64' },
      { bookId: 'esd', bookName: 'Esdras', chapter: 3, verse: 3, rotulo: 'Esdras 3:3' },
    ],
  },
  {
    id: 'santuario-posexilico-fundamentos',
    titulo: 'Os fundamentos lançados',
    selo: 'Texto bíblico',
    paragrafos: [
      'No segundo ano do retorno, cerca de 536 a.C., começa a obra propriamente: pedreiros e carpinteiros contratados, cedros do Líbano trazidos por mar até Jope, como nos dias de Salomão, pagos com comida, bebida e azeite aos sidônios e tírios. Lançados os fundamentos, os sacerdotes se apresentam de vestes com trombetas, e os levitas com címbalos, cantando “porque ele é bom, porque a sua benignidade dura para sempre sobre Israel”.',
      'A cena mistura alegria e choro no mesmo som: os mais velhos, que tinham visto a primeira casa, choravam em alta voz diante da pequenez do começo, enquanto os jovens gritavam de alegria — “e não se podia discernir a voz do grito de alegria da voz do choro do povo”. Esdras não esconde a comparação que doía. O segundo templo nascia menor em glória visível, mas sobre o mesmo monte, com o mesmo altar e a mesma promessa.',
    ],
    referencias: [
      { bookId: 'esd', bookName: 'Esdras', chapter: 3, verse: 7, rotulo: 'Esdras 3:7' },
      { bookId: 'esd', bookName: 'Esdras', chapter: 3, verse: 11, rotulo: 'Esdras 3:11' },
      { bookId: 'esd', bookName: 'Esdras', chapter: 3, verse: 13, rotulo: 'Esdras 3:13' },
    ],
  },
  {
    id: 'santuario-posexilico-oposicao',
    titulo: 'Oposição e interrupção da obra',
    selo: 'Texto bíblico',
    paragrafos: [
      'Os adversários de Judá e Benjamim — populações trazidas pelos assírios e misturadas na terra — oferecem ajuda para construir e são recusados: “não vos convém edificar conosco casa ao nosso Deus”. A recusa vira hostilidade: desencorajam o povo, subornam conselheiros e escrevem cartas ao rei da Pérsia acusando Jerusalém de cidade rebelde que, reconstruída, não pagaria tributo. No reinado de Artaxerxes, a ordem vem e a obra para à força. O templo fica interrompido por cerca de dezesseis anos, enquanto cada família cuida da própria casa.',
      'É Ageu quem nomeia o problema sem rodeio: “é tempo de habitardes vós nas vossas casas apaineladas, e esta casa há de ficar deserta?” A seca, a colheita curta e o salário que caía “em saco furado” são lidos pelo profeta como consequência do abandono da casa. O povo, que esperava permissão de fora, ouve que a paralisia também era escolha de dentro.',
    ],
    referencias: [
      { bookId: 'esd', bookName: 'Esdras', chapter: 4, verse: 3, rotulo: 'Esdras 4:3' },
      { bookId: 'esd', bookName: 'Esdras', chapter: 4, verse: 23, rotulo: 'Esdras 4:23' },
      { bookId: 'age', bookName: 'Ageu', chapter: 1, verse: 4, rotulo: 'Ageu 1:4' },
      { bookId: 'age', bookName: 'Ageu', chapter: 1, verse: 6, rotulo: 'Ageu 1:6' },
    ],
  },
  {
    id: 'santuario-posexilico-profetas',
    titulo: 'Ageu e Zacarias',
    selo: 'Texto bíblico',
    paragrafos: [
      'Em 520 a.C., no segundo ano de Dario, Ageu e Zacarias profetizam e Zorobabel e Josué retomam a construção, com os profetas ao lado ajudando. Ageu consola quem comparava: “quem há entre vós que viu esta casa na sua primeira glória? E como a vedes agora? Não é como nada em vossos olhos?” — e promete que a glória posterior desta casa seria maior que a primeira, e que naquele lugar Deus daria a paz. A promessa não nega a pequenez presente; aponta além dela.',
      'Zacarias anima Zorobabel diante da montanha de obstáculos: “não por força nem por poder, mas pelo meu Espírito”; as mãos que lançaram os fundamentos também acabariam a casa, e quem desprezou “o dia das coisas pequenas” se alegraria. Ao sumo sacerdote Josué, visto em visão com vestes sujas diante do anjo, são dadas vestes limpas e a promessa do Renovo. Quando o governador Tatenai pergunta quem autorizou a obra, a resposta apela ao decreto de Ciro, que é achado nos arquivos de Ecbatana — e Dario ordena que a construção continue com recursos do tesouro real, sem impedimento.',
    ],
    referencias: [
      { bookId: 'age', bookName: 'Ageu', chapter: 2, verse: 3, rotulo: 'Ageu 2:3' },
      { bookId: 'age', bookName: 'Ageu', chapter: 2, verse: 9, rotulo: 'Ageu 2:9' },
      { bookId: 'zac', bookName: 'Zacarias', chapter: 3, verse: 4, rotulo: 'Zacarias 3:4' },
      { bookId: 'zac', bookName: 'Zacarias', chapter: 4, verse: 6, rotulo: 'Zacarias 4:6' },
      { bookId: 'esd', bookName: 'Esdras', chapter: 6, verse: 7, rotulo: 'Esdras 6:7' },
    ],
  },
  {
    id: 'santuario-posexilico-diferencas',
    titulo: 'Conclusão, dedicação e diferenças do primeiro templo',
    selo: 'Texto + tradição',
    paragrafos: [
      'A casa é concluída no sexto ano de Dario, cerca de 515 a.C., e dedicada com alegria: cem novilhos, duzentos carneiros, quatrocentos cordeiros e doze bodes como oferta pelo pecado por todo o Israel. Sacerdotes e levitas são postos em seus turnos “segundo o escrito de Moisés”, e a primeira Páscoa do templo novo é celebrada pelos que voltaram do exílio. Sob o domínio persa, o culto se reorganiza sem rei próprio: governador persa, sumo sacerdote à frente da comunidade e, décadas depois, Esdras com a lei e Neemias com os muros completam a restauração.',
      'As diferenças para o primeiro templo eram visíveis e a tradição judaica posterior as resumiu: faltavam a arca com o propiciatório, o fogo do céu, a nuvem da glória, o Urim e Tumim e o espírito de profecia como antes. O Santo dos Santos do segundo templo era, segundo Josefo, um compartimento vazio atrás do véu — o lugar mais santo, sem o móvel mais santo. Essa lista é tradição posterior, declarada como tal; o texto bíblico registra a ausência da arca pelo silêncio e a promessa de Ageu pelo contraste. É esse templo, mais simples e sem arca, que receberá séculos depois a ampliação monumental de Herodes — a publicação seguinte — mantendo o mesmo altar, a mesma disposição das peças e o mesmo monte.',
    ],
    referencias: [
      { bookId: 'esd', bookName: 'Esdras', chapter: 6, verse: 15, rotulo: 'Esdras 6:15' },
      { bookId: 'esd', bookName: 'Esdras', chapter: 6, verse: 17, rotulo: 'Esdras 6:17' },
      { bookId: 'esd', bookName: 'Esdras', chapter: 6, verse: 19, rotulo: 'Esdras 6:19' },
      { bookId: 'nee', bookName: 'Neemias', chapter: 8, verse: 1, rotulo: 'Neemias 8:1' },
    ],
  },
];

const CRONOLOGIA: { data: string; marco: string }[] = [
  { data: '605 a.C.', marco: 'Primeira deportação para a Babilônia; utensílios levados.' },
  { data: '597 a.C.', marco: 'Segunda deportação; Joaquim e os tesouros do templo.' },
  { data: '586 a.C.', marco: 'Jerusalém e o templo de Salomão destruídos (alguns datam 587).' },
  { data: '539 a.C.', marco: 'Ciro conquista a Babilônia.' },
  { data: '538 a.C.', marco: 'Decreto de Ciro; utensílios devolvidos; primeiro retorno.' },
  { data: '536 a.C. (cerca de)', marco: 'Altar levantado e fundamentos do segundo templo lançados.' },
  { data: '520 a.C.', marco: 'Ageu e Zacarias; a obra é retomada após a interrupção.' },
  { data: '515 a.C. (cerca de)', marco: 'Templo concluído e dedicado; primeira Páscoa da casa nova.' },
  { data: '20 a.C. (cerca de)', marco: 'Herodes começa a ampliação monumental do mesmo templo.' },
];

function BlocoPublicacao({ numero, titulo, abertura, secoes, hostBridge, figura }: {
  numero: string;
  titulo: string;
  abertura: string;
  secoes: Secao[];
  hostBridge: TabernacleHostBridge;
  figura?: { src: string; alt: string; legenda: string; depoisDe: string };
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-[#E5E3DC] bg-white dark:border-[#323B36] dark:bg-[#1D2320]">
      <div className="p-5 sm:p-7">
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#A6843E] dark:text-[#DFB85C]">
          {numero}
        </p>
        <h3 className="mt-1 font-serif text-[28px] font-semibold leading-tight text-[#1E241C] dark:text-[#F0EDE4] sm:text-[34px]">
          {titulo}
        </h3>
        <p className="mt-3 max-w-3xl font-serif text-[17px] leading-relaxed text-[#3A3E36] dark:text-[#D8DCD4]">
          {abertura}
        </p>
        <div className="mt-6 space-y-8">
          {secoes.map((secao) => (
            <article key={secao.id} id={secao.id} className="scroll-mt-20">
              <div className="flex flex-wrap items-center gap-3">
                <h4 className="font-serif text-[21px] font-semibold leading-snug text-[#1E241C] dark:text-[#F0EDE4]">
                  {secao.titulo}
                </h4>
                <SeloFonte selo={secao.selo} />
              </div>
              {secao.paragrafos.map((p, i) => (
                <p key={i} className="mt-3 max-w-3xl text-[15px] leading-relaxed text-[#3A3E36] dark:text-[#D8DCD4]">
                  {p}
                </p>
              ))}
              <div className="mt-3 flex flex-wrap gap-2">
                {secao.referencias.map((r) => (
                  <Ref key={r.rotulo} hostBridge={hostBridge} referencia={r} contexto={secao.titulo} />
                ))}
              </div>
              {figura && figura.depoisDe === secao.id && (
                <div className="mt-5">
                  <Figura src={figura.src} alt={figura.alt} legenda={figura.legenda} />
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function SalomaoPosExilico({ hostBridge }: { hostBridge: TabernacleHostBridge }) {
  return (
    <div className="space-y-5">
      <BlocoPublicacao
        numero="Publicação II · Jerusalém, cerca de 966–586 a.C."
        titulo="Templo de Salomão"
        abertura="A tenda vira casa. No monte Moriá, sobre a eira de Araúna, Salomão levanta em sete anos o templo de pedra, cedro e ouro que seria o centro do culto de Israel por cerca de quatro séculos — a mesma disposição de peças do Tabernáculo, em escala e permanência novas."
        secoes={SALOMAO}
        hostBridge={hostBridge}
        figura={{
          src: IMG_DEDICACAO,
          alt: 'Dedicação do templo de Salomão: sacerdotes com a arca, o rei de joelhos diante do altar e a nuvem da glória enchendo o santuário',
          legenda: 'A dedicação: a arca instalada, Salomão de joelhos e a nuvem enchendo a casa — reconstrução ilustrada a partir de 1 Reis 8 e 2 Crônicas 5–7.',
          depoisDe: 'santuario-salomo-dedicacao',
        }}
      />
      <BlocoPublicacao
        numero="Publicação III · Jerusalém, 538–515 a.C. e depois"
        titulo="Templo Pós-Exílico"
        abertura="Do exílio ao altar outra vez. Sem rei, sem arca e sob império estrangeiro, os que voltaram da Babilônia reconstruíram a casa de Deus sobre as mesmas bases — primeiro o altar, depois os fundamentos, entre oposição, profetas e a promessa de uma glória maior."
        secoes={POS_EXILICO}
        hostBridge={hostBridge}
        figura={{
          src: IMG_FUNDAMENTOS,
          alt: 'Fundamentos do segundo templo lançados: sacerdotes com trombetas, anciãos chorando, jovens gritando de alegria e o altar com fumaça',
          legenda: 'Os fundamentos lançados entre choro e alegria — reconstrução ilustrada a partir de Esdras 3.',
          depoisDe: 'santuario-posexilico-fundamentos',
        }}
      />
      <section
        id="santuario-posexilico-cronologia"
        aria-labelledby="santuario-cronologia-heading"
        className="scroll-mt-20 overflow-hidden rounded-2xl border border-[#3A2E18] bg-[#14100A]"
      >
        <div className="p-5 sm:p-7">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#DFB85C]">
            Cronologia dos marcos
          </p>
          <h3 id="santuario-cronologia-heading" className="mt-1 font-serif text-[24px] font-semibold leading-tight text-[#F5EBD0]">
            Da destruição à reconstrução
          </h3>
          <ol className="mt-4 divide-y divide-white/10">
            {CRONOLOGIA.map((item) => (
              <li key={item.data} className="grid grid-cols-[130px_1fr] gap-3 py-3 sm:grid-cols-[170px_1fr]">
                <span className="font-serif text-[15px] font-semibold tabular-nums text-[#DFB85C]">
                  {item.data}
                </span>
                <span className="min-w-0 text-sm leading-relaxed text-[#E8DFC8]">{item.marco}</span>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-xs leading-relaxed text-[#C9B98F]">
            Datas com “cerca de” e a divergência de um ano na destruição são declaradas;
            a continuidade até Herodes é a mesma casa ampliada, não um terceiro templo.
          </p>
        </div>
      </section>
    </div>
  );
}
