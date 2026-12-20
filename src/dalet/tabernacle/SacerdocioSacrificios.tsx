import { useState } from 'react';
import type { TabernacleHostBridge } from './contracts';
import IMG_CONSAGRACAO from '../../assets/images/tabernaculo/consagracao-arao.webp';
import IMG_LEVITAS from '../../assets/images/tabernaculo/levitas-transporte.webp';
import IMG_OFERTANTE from '../../assets/images/tabernaculo/ofertante-cordeiro.webp';

/**
 * DALET | SANTUÁRIO, lote 2 (19 dez 2026): O sacerdócio e a
 * Enciclopédia dos Sacrifícios, dentro da publicação
 * Tabernáculo de Moisés. Artigo de revista, texto bíblico como
 * fonte primária, selo curto separando texto, tradição,
 * arqueologia e interpretação, referência clicável na janela
 * flutuante já existente. Vestes, curiosidades, sacrifícios e
 * festas curtos e tipologia já existem e são referenciados,
 * não recriados. Sem tocar no core.
 */

interface Referencia {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  rotulo: string;
}

type Selo = 'Texto bíblico' | 'Tradição judaica' | 'Texto + tradição' | 'Interpretação';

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

interface SecaoSacerdocio {
  titulo: string;
  selo: Selo;
  paragrafos: string[];
  referencias: Referencia[];
}

const SACERDOCIO: SecaoSacerdocio[] = [
  {
    titulo: 'Origem e instituição',
    selo: 'Texto bíblico',
    paragrafos: [
      'Antes do Sinai, o culto em Israel era familiar: chefes de família levantavam altares, como Abraão, Isaque e Jacó. No monte, Deus separa uma família para o serviço do santuário: “Faze chegar a ti teu irmão Arão, e seus filhos com ele, do meio dos filhos de Israel, para que me administrem o ofício sacerdotal”. O sacerdócio nasce, portanto, como instituição da aliança, não como profissão escolhida pelo homem: ninguém tomava a honra para si, era chamado.',
      'A escolha recai sobre a tribo de Levi. No episódio do bezerro de ouro, os levitas se colocam ao lado de Moisés e são consagrados ao serviço; mais tarde, a vara de Arão floresce entre as varas dos príncipes, confirmando diante de todo o povo quem Deus escolhera para se aproximar do santuário. A tribo não recebe herança de terra como as outras: “o Senhor é a sua herança”, e vive dos dízimos e das porções das ofertas.',
    ],
    referencias: [
      { bookId: 'exo', bookName: 'Êxodo', chapter: 28, verse: 1, rotulo: 'Êxodo 28:1' },
      { bookId: 'exo', bookName: 'Êxodo', chapter: 32, verse: 26, rotulo: 'Êxodo 32:26' },
      { bookId: 'num', bookName: 'Números', chapter: 17, verse: 8, rotulo: 'Números 17:8' },
      { bookId: 'deu', bookName: 'Deuteronômio', chapter: 10, verse: 9, rotulo: 'Deuteronômio 10:9' },
      { bookId: 'heb', bookName: 'Hebreus', chapter: 5, verse: 4, rotulo: 'Hebreus 5:4' },
    ],
  },
  {
    titulo: 'Arão e seus filhos',
    selo: 'Texto bíblico',
    paragrafos: [
      'Arão, irmão de Moisés, da tribo de Levi, é o primeiro sumo sacerdote. Seus quatro filhos — Nadabe, Abiú, Eleazar e Itamar — são consagrados com ele. Nadabe e Abiú morrem no início do serviço, ao oferecerem “fogo estranho” que Deus não ordenara; Eleazar sucede o pai no sumo sacerdócio, e Itamar origina outra linhagem sacerdotal. Séculos depois, as famílias sacerdotais se dividem entre os descendentes de Eleazar e os de Itamar.',
      'A genealogia importa porque o ofício era hereditário: só descendente de Arão podia ser sacerdote. Depois do exílio, famílias que não puderam provar sua descendência foram afastadas do sacerdócio até que se levantasse um sacerdote com Urim e Tumim para decidir. A linhagem de Arão é traçada de Levi até Fineias, neto de Arão, a quem Deus promete “a aliança de um sacerdócio perpétuo” por seu zelo.',
    ],
    referencias: [
      { bookId: 'exo', bookName: 'Êxodo', chapter: 6, verse: 23, rotulo: 'Êxodo 6:23' },
      { bookId: 'lev', bookName: 'Levítico', chapter: 10, verse: 1, rotulo: 'Levítico 10:1' },
      { bookId: 'num', bookName: 'Números', chapter: 25, verse: 13, rotulo: 'Números 25:13' },
      { bookId: 'esd', bookName: 'Esdras', chapter: 2, verse: 62, rotulo: 'Esdras 2:62' },
    ],
  },
  {
    titulo: 'Sacerdotes e levitas: quem fazia o quê',
    selo: 'Texto bíblico',
    paragrafos: [
      'Todo sacerdote era levita, mas nem todo levita era sacerdote. Os sacerdotes, descendentes de Arão, eram os únicos que podiam oferecer sacrifícios no altar, queimar incenso, acender o candelabro, trocar os pães da proposição e entrar no Lugar Santo. Os demais levitas guardavam o santuário, ajudavam nos preparativos, cantavam e tocavam no culto e transportavam o Tabernáculo desmontado nas marchas pelo deserto.',
      'A fronteira era guardada com rigor: o levita que tocasse nos móveis sagrados descobertos morreria, e o estranho que se aproximasse do serviço sacerdotal também. Quando o rei Uzias tentou queimar incenso ele mesmo, os sacerdotes o resistiram e ele saiu leproso. A divisão protegia duas coisas ao mesmo tempo: a santidade do culto e o próprio povo, que não podia se aproximar de qualquer maneira.',
    ],
    referencias: [
      { bookId: 'num', bookName: 'Números', chapter: 3, verse: 10, rotulo: 'Números 3:10' },
      { bookId: 'num', bookName: 'Números', chapter: 18, verse: 7, rotulo: 'Números 18:7' },
      { bookId: '2cr', bookName: '2 Crônicas', chapter: 26, verse: 18, rotulo: '2 Crônicas 26:18' },
    ],
  },
  {
    titulo: 'Coatitas, gersonitas e meraritas',
    selo: 'Texto bíblico',
    paragrafos: [
      'Levi teve três filhos — Gérson, Coate e Merari — e cada família recebeu uma parte do transporte e da guarda do Tabernáculo. Os coatitas, família de Moisés e Arão, carregavam nos ombros, por varais, os móveis mais sagrados: arca, mesa, candelabro, altares e utensílios, sempre cobertos pelos sacerdotes antes, porque nem eles podiam olhar ou tocar diretamente nas coisas santas. Por isso não receberam carros: a carga sagrada ia nos ombros.',
      'Os gersonitas transportavam as cortinas, coberturas e cordas — tudo o que era tecido — em dois carros de bois. Os meraritas, com quatro carros, levavam a estrutura pesada: tábuas, travessas, colunas, bases e estacas. No acampamento, cada família armava suas tendas num lado do Tabernáculo: gersonitas a oeste, coatitas ao sul, meraritas ao norte, e Moisés e os sacerdotes a leste, diante da porta. O serviço ativo dos levitas ia dos 25 aos 50 anos; depois, ajudavam os irmãos sem carregar peso.',
    ],
    referencias: [
      { bookId: 'num', bookName: 'Números', chapter: 3, verse: 25, rotulo: 'Números 3:25' },
      { bookId: 'num', bookName: 'Números', chapter: 4, verse: 15, rotulo: 'Números 4:15' },
      { bookId: 'num', bookName: 'Números', chapter: 7, verse: 9, rotulo: 'Números 7:9' },
      { bookId: 'num', bookName: 'Números', chapter: 8, verse: 25, rotulo: 'Números 8:25' },
    ],
  },
  {
    titulo: 'Consagração e lavagem cerimonial',
    selo: 'Texto bíblico',
    paragrafos: [
      'A consagração de Arão e seus filhos, em Levítico 8, seguiu uma ordem precisa: lavagem com água diante de toda a congregação, vestes sagradas, unção com óleo derramado sobre a cabeça de Arão, e três sacrifícios — um novilho pelo pecado, um carneiro em holocausto e o carneiro da consagração, cujo sangue era posto na orelha direita, no polegar da mão direita e no polegar do pé direito de cada sacerdote: ouvir, fazer e andar consagrados. Por sete dias eles não saíram da porta da tenda, e o rito se repetiu a cada dia.',
      'A lavagem não era só da consagração. Antes de entrar na tenda ou de se aproximar do altar, o sacerdote lavava mãos e pés na pia de bronze, “para que não morram”. A água era o limite visível entre o comum e o santo: quem ia ministrar diante de Deus chegava lavado. O Novo Testamento retoma a imagem ao falar da lavagem da regeneração e do coração purificado para se aproximar de Deus.',
    ],
    referencias: [
      { bookId: 'lev', bookName: 'Levítico', chapter: 8, verse: 6, rotulo: 'Levítico 8:6' },
      { bookId: 'lev', bookName: 'Levítico', chapter: 8, verse: 23, rotulo: 'Levítico 8:23' },
      { bookId: 'exo', bookName: 'Êxodo', chapter: 30, verse: 20, rotulo: 'Êxodo 30:20' },
      { bookId: 'heb', bookName: 'Hebreus', chapter: 10, verse: 22, rotulo: 'Hebreus 10:22' },
    ],
  },
  {
    titulo: 'Vestes, Urim e Tumim e a lâmina de ouro',
    selo: 'Texto + tradição',
    paragrafos: [
      'As vestes do sumo sacerdote — túnica de linho, manto azul com sinos e romãs, éfode, peitoral com as doze pedras, cinto bordado, mitra e a lâmina de ouro — estão explicadas peça por peça na seção das vestes, nesta mesma publicação. Aqui importa o conjunto: ele ministrava carregando Israel sobre os ombros e sobre o coração, com os nomes das tribos gravados nas pedras, e a lâmina de ouro na testa declarava “Santidade ao Senhor”, para que a iniquidade das ofertas fosse levada e o povo fosse aceito.',
      'Dentro do peitoral ficavam o Urim e o Tumim, objetos pelos quais o sumo sacerdote consultava a vontade de Deus em decisões nacionais — por exemplo, antes de uma batalha. O texto não descreve sua forma; a tradição judaica posterior os imagina como pedras ou nomes que brilhavam, mas isso é tradição, não descrição bíblica. Depois do exílio eles já não aparecem, e a consulta por Urim e Tumim cessa no relato.',
    ],
    referencias: [
      { bookId: 'exo', bookName: 'Êxodo', chapter: 28, verse: 30, rotulo: 'Êxodo 28:30' },
      { bookId: 'exo', bookName: 'Êxodo', chapter: 28, verse: 36, rotulo: 'Êxodo 28:36' },
      { bookId: 'num', bookName: 'Números', chapter: 27, verse: 21, rotulo: 'Números 27:21' },
      { bookId: '1sa', bookName: '1 Samuel', chapter: 28, verse: 6, rotulo: '1 Samuel 28:6' },
    ],
  },
  {
    titulo: 'O sumo sacerdote e os limites de acesso',
    selo: 'Texto bíblico',
    paragrafos: [
      'O sumo sacerdote era o único que entrava no Santo dos Santos, e só uma vez por ano, no Dia da Expiação, com sangue, vestindo linho simples em vez das vestes de glória. Nos outros dias, os sacerdotes entravam continuamente no Lugar Santo para o serviço das lâmpadas, dos pães e do incenso; o povo ficava no pátio, junto ao altar, e só até onde a oferta era apresentada. Cada espaço tinha seu limite: pátio para o ofertante, Lugar Santo para o sacerdote, Santo dos Santos para o sumo sacerdote, uma vez ao ano.',
      'Hebreus lê esse desenho como ensino: enquanto o primeiro tabernáculo estava de pé, o caminho para o Santo dos Santos ainda não estava aberto. Com a morte de Cristo, o véu se rasga de alto a baixo e o acesso se abre — é a tipologia já tratada na seção “Uma figura do verdadeiro”, nesta publicação.',
    ],
    referencias: [
      { bookId: 'lev', bookName: 'Levítico', chapter: 16, verse: 2, rotulo: 'Levítico 16:2' },
      { bookId: 'heb', bookName: 'Hebreus', chapter: 9, verse: 7, rotulo: 'Hebreus 9:7' },
      { bookId: 'mat', bookName: 'Mateus', chapter: 27, verse: 51, rotulo: 'Mateus 27:51' },
    ],
  },
  {
    titulo: 'Serviço diário, turnos e proibições',
    selo: 'Texto bíblico',
    paragrafos: [
      'O dia do sacerdote começava antes do amanhecer: retirar as cinzas, manter o fogo do altar sempre aceso, oferecer o cordeiro da manhã e, ao entardecer, o cordeiro da tarde, com incenso e lâmpadas preparadas. Davi organizou os sacerdotes em 24 turnos semanais, que serviam por rodízio no templo; foi num desses turnos, o de Abias, que Zacarias recebeu o anúncio do nascimento de João Batista. Fora do turno, o sacerdote vivia em sua cidade e ensinava a lei ao povo — ensinar era parte do ofício: “os lábios do sacerdote devem guardar o conhecimento”.',
      'As proibições eram proporcionais à proximidade do santo: nada de vinho durante o serviço, nada de tocar em cadáver, regras estritas de casamento, luto contido e nenhum defeito físico para ministrar no altar — embora o sacerdote com defeito continuasse comendo das coisas santas, como membro da família. O princípio é declarado: quem se aproxima de Deus deve ser santificado, e Deus seria glorificado diante de todo o povo.',
    ],
    referencias: [
      { bookId: 'exo', bookName: 'Êxodo', chapter: 29, verse: 39, rotulo: 'Êxodo 29:39' },
      { bookId: '1cr', bookName: '1 Crônicas', chapter: 24, verse: 7, rotulo: '1 Crônicas 24:7' },
      { bookId: 'luc', bookName: 'Lucas', chapter: 1, verse: 8, rotulo: 'Lucas 1:8' },
      { bookId: 'mal', bookName: 'Malaquias', chapter: 2, verse: 7, rotulo: 'Malaquias 2:7' },
      { bookId: 'lev', bookName: 'Levítico', chapter: 21, verse: 17, rotulo: 'Levítico 21:17' },
    ],
  },
];

interface Sacrificio {
  nome: string;
  hebraico: string;
  pronuncia: string;
  significado: string;
  tipo: 'Voluntário' | 'Obrigatório';
  finalidade: string;
  quem: string;
  material: string;
  procedimento: string[];
  sacerdote: string;
  ofertante: string;
  sangue: string;
  carne: string;
  cinzas: string;
  alianca: string;
  novoTestamento: string;
  referencias: Referencia[];
}

const SACRIFICIOS: Sacrificio[] = [
  {
    nome: 'Holocausto',
    hebraico: 'עֹלָה',
    pronuncia: 'o-LÁ',
    significado: '“O que sobe”: a oferta inteira sobe em fumaça a Deus.',
    tipo: 'Voluntário',
    finalidade: 'Adoração e entrega total; também expiação geral e oferta contínua da manhã e da tarde.',
    quem: 'Qualquer israelita, voluntariamente; a comunidade, no sacrifício diário e nas festas.',
    material: 'Novilho, carneiro, bode, rolas ou pombinhos, conforme as posses — sempre macho sem defeito, no gado.',
    procedimento: [
      'O ofertante traz o animal à porta da tenda e põe a mão sobre a cabeça dele, identificando-se com a oferta.',
      'O animal é imolado ao lado norte do altar; os sacerdotes recolhem o sangue em bacias.',
      'O sangue é aspergido ao redor do altar de bronze.',
      'O animal é esfolado e cortado em pedaços; entranhas e pernas são lavadas.',
      'Tudo é posto sobre a lenha acesa e queimado por completo, com sal.',
      'De manhã, o sacerdote retira as cinzas em vestes de linho e as leva para fora do acampamento, a um lugar limpo.',
    ],
    sacerdote: 'Asperge o sangue, arruma lenha e pedaços no altar, mantém o fogo aceso e retira as cinzas.',
    ofertante: 'Traz, impõe a mão e imola; no caso das aves, o sacerdote faz quase tudo.',
    sangue: 'Aspergido ao redor do altar.',
    carne: 'Queimada inteira; ninguém come. Só a pele ficava para o sacerdote.',
    cinzas: 'Recolhidas junto ao altar e levadas para fora do acampamento, a lugar limpo.',
    alianca: 'É a oferta mais antiga, anterior a Moisés — Noé e Abraão já ofereciam holocaustos. Expressa entrega sem reserva.',
    novoTestamento: 'Efésios chama a entrega de Cristo de “oferta e sacrifício a Deus, em cheiro suave”, linguagem do holocausto; Romanos pede o corpo como sacrifício vivo, sem forçar correspondência detalhe a detalhe.',
    referencias: [
      { bookId: 'lev', bookName: 'Levítico', chapter: 1, verse: 3, rotulo: 'Levítico 1:3' },
      { bookId: 'lev', bookName: 'Levítico', chapter: 6, verse: 10, rotulo: 'Levítico 6:10' },
      { bookId: 'efe', bookName: 'Efésios', chapter: 5, verse: 2, rotulo: 'Efésios 5:2' },
    ],
  },
  {
    nome: 'Oferta de manjares',
    hebraico: 'מִנְחָה',
    pronuncia: 'min-RRÁ',
    significado: '“Dádiva, presente”: oferta sem sangue, do fruto da terra.',
    tipo: 'Voluntário',
    finalidade: 'Gratidão e consagração do trabalho; acompanhava holocaustos e pacíficos, com vinho derramado.',
    quem: 'Qualquer israelita; também obrigatória como acompanhamento de outros sacrifícios e na oferta diária do sumo sacerdote.',
    material: 'Flor de farinha com azeite e incenso; ou bolos assados no forno, na frigideira ou na grelha; primícias torradas. Sempre com sal, nunca com fermento nem mel no altar.',
    procedimento: [
      'O ofertante traz a farinha preparada aos sacerdotes.',
      'O sacerdote toma um punhado — o memorial — com todo o incenso.',
      'O memorial é queimado sobre o altar, como cheiro suave.',
      'O restante fica para Arão e seus filhos, comido sem fermento em lugar santo.',
    ],
    sacerdote: 'Apresenta a oferta diante do altar, queima o memorial e come o restante com sua família sacerdotal.',
    ofertante: 'Prepara e traz; não participa da queima.',
    sangue: 'Não há sangue: é a única das cinco sem animal.',
    carne: 'Não há carne; o restante da farinha é alimento dos sacerdotes, “coisa santíssima”.',
    cinzas: 'As do memorial queimado seguem o destino comum das cinzas do altar.',
    alianca: 'Reconhece que a terra e o pão vêm de Deus; o sal é chamado “sal da aliança”, sinal de permanência.',
    novoTestamento: 'Paulo chama a fé dos filipenses e a própria vida de libação derramada sobre o sacrifício; a linguagem é de gratidão entregue, não de expiação.',
    referencias: [
      { bookId: 'lev', bookName: 'Levítico', chapter: 2, verse: 1, rotulo: 'Levítico 2:1' },
      { bookId: 'lev', bookName: 'Levítico', chapter: 2, verse: 13, rotulo: 'Levítico 2:13' },
      { bookId: 'fil', bookName: 'Filipenses', chapter: 2, verse: 17, rotulo: 'Filipenses 2:17' },
    ],
  },
  {
    nome: 'Sacrifício pacífico',
    hebraico: 'זֶבַח שְׁלָמִים',
    pronuncia: 'zé-varr she-la-MIM',
    significado: '“Sacrifício de pazes/comunhão”: celebra paz e aliança com Deus à mesa.',
    tipo: 'Voluntário',
    finalidade: 'Ação de graças, cumprimento de voto ou oferta voluntária de comunhão; era a refeição sagrada de Israel.',
    quem: 'Qualquer israelita, com família e convidados, incluindo o levita e o necessitado.',
    material: 'Boi, vaca, cordeiro ou cabra sem defeito, macho ou fêmea; acompanhado de bolos com e sem fermento.',
    procedimento: [
      'O ofertante impõe a mão sobre a cabeça do animal e o imola à porta da tenda.',
      'Os sacerdotes aspergem o sangue ao redor do altar.',
      'A gordura, os rins e o lóbulo do fígado são queimados sobre o altar — a porção de Deus.',
      'O peito é movido diante do Senhor e fica para os sacerdotes; a coxa direita, para o sacerdote oficiante.',
      'O restante da carne é comido pelo ofertante e seus convidados, no mesmo dia — ou até o segundo dia, no voto e no voluntário; no terceiro, era queimado.',
    ],
    sacerdote: 'Asperge o sangue, queima a gordura e recebe peito e coxa como porção perpétua.',
    ofertante: 'Imola, apresenta os bolos e preside a refeição de comunhão em lugar limpo.',
    sangue: 'Aspergido ao redor do altar; comer sangue era proibido em qualquer caso.',
    carne: 'Dividida em três mesas: gordura para Deus, peito e coxa para os sacerdotes, restante para o ofertante e convidados.',
    cinzas: 'As da gordura queimada seguem o destino comum das cinzas do altar.',
    alianca: 'Comer diante de Deus selava comunhão: foi o sacrifício da aliança no Sinai, quando os anciãos comeram e beberam na presença de Deus.',
    novoTestamento: 'Paulo usa a lógica da mesa comum ao falar da ceia: participar do altar é ter comunhão. A relação é de comunhão restaurada, sem transformar o pacífico em tipo detalhado da cruz.',
    referencias: [
      { bookId: 'lev', bookName: 'Levítico', chapter: 3, verse: 1, rotulo: 'Levítico 3:1' },
      { bookId: 'lev', bookName: 'Levítico', chapter: 7, verse: 15, rotulo: 'Levítico 7:15' },
      { bookId: 'exo', bookName: 'Êxodo', chapter: 24, verse: 11, rotulo: 'Êxodo 24:11' },
      { bookId: '1co', bookName: '1 Coríntios', chapter: 10, verse: 18, rotulo: '1 Coríntios 10:18' },
    ],
  },
  {
    nome: 'Oferta pelo pecado',
    hebraico: 'חַטָּאת',
    pronuncia: 'rra-TÁT',
    significado: '“Pecado” e também “oferta pelo pecado”: a mesma palavra nomeia o mal e o remédio.',
    tipo: 'Obrigatório',
    finalidade: 'Expiação de pecado cometido por ignorância ou fraqueza, e purificação do santuário contaminado pelo pecado do povo.',
    quem: 'Conforme quem pecou: sumo sacerdote, toda a congregação, um príncipe ou uma pessoa do povo — o animal muda com a responsabilidade.',
    material: 'Novilho para o sumo sacerdote e para a congregação; bode para o príncipe; cabra ou cordeira para o povo; rolas, pombinhos ou até flor de farinha para o pobre.',
    procedimento: [
      'O ofertante impõe a mão sobre a cabeça do animal e o imola no lugar do holocausto.',
      'O sacerdote molha o dedo no sangue e o põe nos chifres do altar de bronze — ou, nos casos mais graves, diante do véu e nos chifres do altar do incenso, dentro do Lugar Santo.',
      'O restante do sangue é derramado na base do altar.',
      'A gordura é queimada sobre o altar, como no pacífico.',
      'Quando o sangue entrava no santuário, o corpo inteiro era queimado fora do acampamento; nos demais casos, os sacerdotes comiam a carne em lugar santo.',
    ],
    sacerdote: 'Aplica o sangue com o dedo, queima a gordura e, quando permitido, come a carne — “para levar a iniquidade da congregação”.',
    ofertante: 'Confessa ao impor a mão e imolar; não come nada desta oferta.',
    sangue: 'Nos chifres do altar e derramado na base; nos casos graves, aspergido diante do véu.',
    carne: 'Comida pelos sacerdotes em lugar santo, ou queimada fora do acampamento quando o sangue entrava no santuário.',
    cinzas: 'As do corpo queimado fora do acampamento ficavam em lugar limpo, junto com as cinzas do altar.',
    alianca: 'Mostra que o pecado contamina até o santuário: a expiação limpa o lugar onde Deus habita no meio do povo.',
    novoTestamento: 'Hebreus cita justamente o corpo queimado fora do acampamento e o sangue levado ao santuário para falar de Cristo sofrendo fora da porta — correspondência declarada pelo próprio texto.',
    referencias: [
      { bookId: 'lev', bookName: 'Levítico', chapter: 4, verse: 3, rotulo: 'Levítico 4:3' },
      { bookId: 'lev', bookName: 'Levítico', chapter: 4, verse: 12, rotulo: 'Levítico 4:12' },
      { bookId: 'lev', bookName: 'Levítico', chapter: 6, verse: 26, rotulo: 'Levítico 6:26' },
      { bookId: 'heb', bookName: 'Hebreus', chapter: 13, verse: 11, rotulo: 'Hebreus 13:11' },
    ],
  },
  {
    nome: 'Oferta pela culpa',
    hebraico: 'אָשָׁם',
    pronuncia: 'a-SHÁM',
    significado: '“Culpa, reparação”: trata do dano causado e da restituição devida.',
    tipo: 'Obrigatório',
    finalidade: 'Reparar ofensas contra as coisas sagradas ou contra o próximo, com restituição do prejuízo acrescida de um quinto.',
    quem: 'Quem reteve o que era de Deus ou defraudou o próximo — depósito, roubo, achado negado, juramento falso.',
    material: 'Um carneiro sem defeito, avaliado em prata do santuário; mais o valor restituído com acréscimo de 20%.',
    procedimento: [
      'Primeiro a reparação: o culpado devolve o que tomou, acrescentando um quinto, a quem sofreu o dano — ou aos sacerdotes, se era coisa sagrada.',
      'Traz o carneiro ao sacerdote, como oferta pela culpa.',
      'O animal é imolado no lugar do holocausto; o sangue é aspergido ao redor do altar.',
      'A gordura é queimada sobre o altar.',
      'Os sacerdotes comem a carne em lugar santo; o sacerdote faz expiação e o culpado é perdoado.',
    ],
    sacerdote: 'Avalia o carneiro, asperge o sangue, queima a gordura, come a carne e declara a expiação.',
    ofertante: 'Confessa, restitui com acréscimo antes do sacrifício e traz o carneiro.',
    sangue: 'Aspergido ao redor do altar de bronze.',
    carne: 'Comida pelos sacerdotes em lugar santo, como na oferta pelo pecado comum.',
    cinzas: 'As da gordura queimada seguem o destino comum das cinzas do altar.',
    alianca: 'Ensina que perdão não dispensa reparação: a relação com Deus e com o próximo se restaura juntas.',
    novoTestamento: 'Isaías chama o Servo de oferta pela culpa — “quando der a sua alma como oferta pelo pecado” usa o termo asham; a leitura cristã vê ali a reparação feita por Cristo, declarada como interpretação profética.',
    referencias: [
      { bookId: 'lev', bookName: 'Levítico', chapter: 5, verse: 15, rotulo: 'Levítico 5:15' },
      { bookId: 'lev', bookName: 'Levítico', chapter: 6, verse: 5, rotulo: 'Levítico 6:5' },
      { bookId: 'isa', bookName: 'Isaías', chapter: 53, verse: 10, rotulo: 'Isaías 53:10' },
    ],
  },
];

function CabecalhoArtigo({ chamada, titulo, texto }: {
  chamada: string;
  titulo: string;
  texto: string;
}) {
  return (
    <div className="max-w-3xl">
      <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#A6843E] dark:text-[#DFB85C]">
        {chamada}
      </p>
      <h3 className="mt-1 font-serif text-[26px] font-semibold leading-tight text-[#1E241C] dark:text-[#F0EDE4] sm:text-[32px]">
        {titulo}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">{texto}</p>
    </div>
  );
}

function Sacerdocio({ hostBridge }: { hostBridge: TabernacleHostBridge }) {
  return (
    <section id="santuario-sacerdocio" aria-labelledby="sacerdocio-heading" className="scroll-mt-20 space-y-6">
      <CabecalhoArtigo
        chamada="Publicação I · Tabernáculo de Moisés"
        titulo="O sacerdócio"
        texto="Quem podia se aproximar de Deus, em nome de quem, e com que limites: da instituição no Sinai aos 24 turnos do templo. Cada afirmação principal traz a referência clicável, e o selo separa texto bíblico, tradição e interpretação."
      />
      <Figura
        src={IMG_CONSAGRACAO}
        alt="Moisés ungindo Arão com óleo diante da tenda do Tabernáculo, com os filhos de Arão em vestes de linho ao lado, altar de bronze aceso e pia"
        legenda="A consagração de Arão e seus filhos — reconstrução ilustrada a partir de Levítico 8. As vestes, peça por peça, estão na seção própria desta publicação."
      />
      <div className="space-y-6">
        {SACERDOCIO.map((secao, indice) => (
          <article key={secao.titulo} className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-serif text-[19px] font-semibold tabular-nums text-[#A6843E] dark:text-[#DFB85C]">
                {String(indice + 1).padStart(2, '0')}
              </span>
              <h4 className="font-serif text-[21px] font-semibold leading-snug text-[#1E241C] dark:text-[#F0EDE4]">
                {secao.titulo}
              </h4>
              <SeloFonte selo={secao.selo} />
            </div>
            {secao.paragrafos.map((paragrafo) => (
              <p key={paragrafo.slice(0, 32)} className="mt-2 text-[15px] leading-[1.75] text-[#3F443C] dark:text-[#C2C7C0]">
                {paragrafo}
              </p>
            ))}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {secao.referencias.map((referencia) => (
                <Ref key={referencia.rotulo} hostBridge={hostBridge} referencia={referencia} contexto={secao.titulo} />
              ))}
            </div>
            {indice === 3 && (
              <div className="mt-6">
                <Figura
                  src={IMG_LEVITAS}
                  alt="Levitas transportando o Tabernáculo desmontado pelo deserto: móveis cobertos carregados nos ombros, cortinas dobradas e tábuas em carros de bois, sob a coluna de nuvem"
                  legenda="O transporte do Tabernáculo: coatitas com os móveis nos ombros, gersonitas com os tecidos, meraritas com a estrutura — reconstrução ilustrada a partir de Números 3–4 e 7."
                />
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}

function CampoFicha({ rotulo, texto }: { rotulo: string; texto: string }) {
  return (
    <div className="min-w-0">
      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#A6843E] dark:text-[#DFB85C]">
        {rotulo}
      </p>
      <p className="mt-1 text-sm leading-relaxed text-[#3F443C] dark:text-[#C2C7C0]">{texto}</p>
    </div>
  );
}

function EnciclopediaSacrificios({ hostBridge }: { hostBridge: TabernacleHostBridge }) {
  const [sacrificio, setSacrificio] = useState<Sacrificio>(SACRIFICIOS[0]);
  return (
    <section id="santuario-enciclopedia-sacrificios" aria-labelledby="enciclopedia-sacrificios-heading" className="scroll-mt-20 space-y-5">
      <CabecalhoArtigo
        chamada="Publicação I · Levítico 1–7"
        titulo="Enciclopédia dos Sacrifícios"
        texto="Os cinco sacrifícios de Levítico, um a um: nome hebraico, finalidade, procedimento passo a passo e o destino do sangue, da carne e das cinzas. Os três primeiros eram voluntários — adoração, gratidão e comunhão; os dois últimos, obrigatórios — pecado e culpa exigiam expiação e reparação."
      />
      <Figura
        src={IMG_OFERTANTE}
        alt="Família israelita trazendo um cordeiro ao altar de bronze do Tabernáculo, o ofertante com a mão sobre a cabeça do animal e o sacerdote recebendo a oferta"
        legenda="O ofertante impõe a mão sobre a cabeça do animal, identificando-se com a oferta — reconstrução ilustrada a partir de Levítico 1–4."
      />
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Os cinco sacrifícios de Levítico">
        {SACRIFICIOS.map((s) => (
          <button
            key={s.nome}
            type="button"
            onClick={() => setSacrificio(s)}
            aria-pressed={sacrificio.nome === s.nome}
            className={`whitespace-nowrap rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              sacrificio.nome === s.nome
                ? 'border-[#1A524F] bg-[#1A524F] text-white dark:border-[#6BC2B2] dark:bg-[#6BC2B2] dark:text-[#131715]'
                : 'border-[#DCD8CD] bg-white text-[#2C3B24] hover:border-[#A6843E] dark:border-[#3A453F] dark:bg-[#242B27] dark:text-[#C2C7C0]'
            }`}
          >
            {s.nome}
          </button>
        ))}
      </div>
      <article className="rounded-2xl border border-[#E5E3DC] bg-white p-5 dark:border-[#323B36] dark:bg-[#1D2320] sm:p-6">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1.5">
          <h4 className="font-serif text-[26px] font-semibold leading-tight text-[#1E241C] dark:text-[#F0EDE4]">
            {sacrificio.nome}
          </h4>
          <span lang="he" dir="rtl" className="font-serif text-[22px] text-[#8A6D2F] dark:text-[#DFB85C]">
            {sacrificio.hebraico}
          </span>
          <span className="text-sm italic text-[#6B6F66] dark:text-[#9AA39C]">{sacrificio.pronuncia}</span>
          <SeloFonte selo="Texto bíblico" />
          <span className="rounded-full bg-[#EEF6F5] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-[#1A524F] dark:bg-[#1D312D] dark:text-[#82D0C2]">
            {sacrificio.tipo}
          </span>
        </div>
        <p className="mt-2 max-w-3xl font-serif text-[17px] italic leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">
          {sacrificio.significado}
        </p>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <CampoFicha rotulo="Finalidade" texto={sacrificio.finalidade} />
          <CampoFicha rotulo="Quem oferecia" texto={sacrificio.quem} />
          <CampoFicha rotulo="Animal ou material" texto={sacrificio.material} />
          <CampoFicha rotulo="Participação do sacerdote" texto={sacrificio.sacerdote} />
          <CampoFicha rotulo="Participação do ofertante" texto={sacrificio.ofertante} />
          <CampoFicha rotulo="Destino do sangue" texto={sacrificio.sangue} />
          <CampoFicha rotulo="Destino da carne" texto={sacrificio.carne} />
          <CampoFicha rotulo="Destino das cinzas" texto={sacrificio.cinzas} />
        </div>
        <div className="mt-6 max-w-3xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#A6843E] dark:text-[#DFB85C]">
            Procedimento ritual
          </p>
          <ol className="mt-2 space-y-2">
            {sacrificio.procedimento.map((passo, indice) => (
              <li key={passo.slice(0, 32)} className="grid grid-cols-[36px_1fr] items-baseline gap-2">
                <span className="font-serif text-[17px] font-semibold tabular-nums text-[#A6843E] dark:text-[#DFB85C]">
                  {String(indice + 1).padStart(2, '0')}
                </span>
                <span className="text-[15px] leading-[1.7] text-[#3F443C] dark:text-[#C2C7C0]">{passo}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <CampoFicha rotulo="Na aliança" texto={sacrificio.alianca} />
          <CampoFicha rotulo="Relação com o Novo Testamento" texto={sacrificio.novoTestamento} />
        </div>
        <div className="mt-5 flex flex-wrap gap-1.5">
          {sacrificio.referencias.map((referencia) => (
            <Ref key={referencia.rotulo} hostBridge={hostBridge} referencia={referencia} contexto={sacrificio.nome} />
          ))}
        </div>
      </article>
      <p className="max-w-3xl text-sm leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">
        Voluntário e obrigatório não significam importante e secundário: o holocausto, os
        manjares e o pacífico expressavam adoração, gratidão e comunhão de quem já estava
        em paz com Deus; a oferta pelo pecado e a oferta pela culpa tratavam da ruptura —
        uma purificava o santuário e o pecador, a outra reparava o dano causado. Onde cada
        um acontecia no santuário está na seção “Sacrifícios e festas”, nesta publicação.
      </p>
    </section>
  );
}

export function SacerdocioSacrificios({ hostBridge }: { hostBridge: TabernacleHostBridge }) {
  return (
    <div className="space-y-10 sm:space-y-14">
      <Sacerdocio hostBridge={hostBridge} />
      <EnciclopediaSacrificios hostBridge={hostBridge} />
    </div>
  );
}
