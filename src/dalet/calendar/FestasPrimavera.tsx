import { useMemo } from 'react';
import IMG_PASCOA from '../../assets/images/tempos-de-deus/festas-pascoa.webp';
import IMG_AZIMOS from '../../assets/images/tempos-de-deus/festas-paes-asmos.webp';
import IMG_PRIMICIAS from '../../assets/images/tempos-de-deus/festas-primicias.webp';
import IMG_PENTECOSTES from '../../assets/images/tempos-de-deus/festas-pentecostes.webp';
import { usePersistedState } from '../core/usePersistedState';
import { SeloEvidencia, type NivelEvidencia } from './SeloEvidencia';
import type { CalendarHostBridge } from './contracts';

/**
 * DALET | OS TEMPOS DE DEUS — Publicação IV, festas de
 * primavera em artigo completo (19 dez 2026): Páscoa, Pães
 * Asmos, Primícias e Shavuot/Pentecostes nas quatro
 * dimensões — instituição, significado histórico e ritual,
 * desenvolvimento judaico e relação com Cristo — mais a
 * calculadora da contagem do Ômer. As fichas de consulta da
 * revista são a base expandida aqui, sem repetir o mesmo
 * texto em ficha e artigo; o Santuário e o Simbolismo são
 * ligados em nota, não copiados. Cada conexão recebe o selo
 * de evidência; ritual original e interpretação posterior
 * nunca são misturados.
 */

interface Referencia {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  rotulo: string;
}

const r = (
  bookId: string,
  bookName: string,
  chapter: number,
  verse: number,
  rotulo: string,
): Referencia => ({ bookId, bookName, chapter: chapter, verse, rotulo });

function Ref({
  hostBridge,
  referencia,
  contexto,
}: {
  hostBridge: CalendarHostBridge;
  referencia: Referencia;
  contexto: string;
}) {
  return (
    <button
      type="button"
      onClick={() =>
        hostBridge.openVerseInReader({
          bookId: referencia.bookId,
          bookName: referencia.bookName,
          chapter: referencia.chapter,
          verse: referencia.verse,
          feastName: contexto,
        })
      }
      className="min-h-[44px] cursor-pointer rounded-full border border-[#A6843E]/70 px-3.5 py-1.5 text-xs font-bold text-[#8A6D2F] transition-colors hover:bg-[#A6843E]/10 dark:text-[#DFB85C]"
    >
      {referencia.rotulo}
    </button>
  );
}

interface Dimensao {
  titulo: string;
  paragrafos: string[];
}

interface Conexao {
  texto: string;
  nivel: NivelEvidencia;
  referencias: Referencia[];
}

interface Festa {
  id: string;
  numero: string;
  titulo: string;
  hebraico: string;
  transliteracao: string;
  significado: string;
  imagem: { src: string; alt: string; legenda: string };
  dados: [string, string][];
  dimensoes: Dimensao[];
  conexoes: Conexao[];
  ligacao?: string;
}

const FESTAS: Festa[] = [
  {
    id: 'tempos-festas-pascoa',
    numero: '01',
    titulo: 'Pessach — a Páscoa',
    hebraico: 'פֶּסַח',
    transliteracao: 'pessach (pronúncia: pé-ssach)',
    significado:
      'Da raiz p-s-ch, “passar por cima, poupar”: o Senhor passou por cima das casas marcadas com o sangue e poupou os primogênitos de Israel (Êxodo 12:13, 27).',
    imagem: {
      src: IMG_PASCOA,
      alt: 'Família hebraica antiga à mesa com pães ázimos e ervas amargas, cordeiro vivo ao lado, porta marcada e Lua cheia',
      legenda:
        'A noite da Páscoa — ilustração a partir de Êxodo 12, com o cordeiro vivo ao lado da mesa.',
    },
    dados: [
      ['Data e mês', '14 de Abibe/Nisã, o primeiro mês (março–abril), ao entardecer — perto da Lua cheia'],
      ['Duração', 'Uma noite de refeição memorial; abre a semana dos Pães Asmos (15–21 de Nisã)'],
      ['Texto de instituição', 'Êxodo 12; Levítico 23:5; Números 9:1–14; Deuteronômio 16:1–8'],
      ['Elementos materiais', 'Cordeiro ou cabrito macho de um ano, sem defeito, separado no dia 10; sangue nos umbrais e na verga; hissopo; ervas amargas; pães sem fermento'],
      ['Alimentos', 'Cordeiro assado inteiro no fogo, sem quebrar osso e sem sobra para a manhã; pães asmos e ervas amargas, comidos às pressas'],
      ['Sacrifícios (Nm 28–29)', 'Números 28:16 nomeia a Páscoa no dia 14; as ofertas adicionais descritas em seguida (28:19–24) são as dos sete dias dos Ázimos. O cordeiro pascal é sacrifício da família e, depois, do santuário central — não é o holocausto diário'],
      ['Função sacerdotal', 'No Êxodo, cada família imola o seu cordeiro; com o santuário central, o sangue passa a ser manipulado pelos sacerdotes e levitas (2 Crônicas 30:16; 35:11)'],
      ['Contexto agrícola', 'Primavera: primeiras espigas de cevada (abibe) e época dos cordeiros novos'],
    ],
    dimensoes: [
      {
        titulo: 'Instituição no Antigo Testamento',
        paragrafos: [
          'A Páscoa nasce numa noite de juízo e de proteção. No décimo dia do primeiro mês, cada família separa um cordeiro ou cabrito macho, de um ano e sem defeito; no décimo quarto, ao entardecer — a expressão hebraica é “entre as duas tardes” — o animal é imolado, o sangue é posto com hissopo nos umbrais e na verga da porta, e a carne é comida assada no fogo, com pães sem fermento e ervas amargas, de lombos cingidos, sandálias nos pés e bordão na mão. Nada pode sobrar até a manhã, e nenhum osso pode ser quebrado. Naquela noite, o Senhor passa pelo Egito, fere os primogênitos e passa por cima das casas marcadas: é esse “passar por cima” que dá nome à festa.',
          'O memorial é instituído já com pergunta de filho prevista: “quando vossos filhos vos disserem: que rito é este?, direis: é o sacrifício da Páscoa do Senhor”. A festa é, desde a origem, memória contada em família. Levítico 23:5 a fixa no calendário das solenidades; Números 9 cria a segunda Páscoa, um mês depois, para quem estava impuro ou em viagem; e Deuteronômio 16 concentra a imolação no lugar que o Senhor escolher, proibindo sacrificá-la em qualquer cidade. Quem não é circuncidado não come dela — o sinal da aliança de Abraão guarda a mesa da libertação.',
        ],
      },
      {
        titulo: 'Significado histórico e ritual para Israel',
        paragrafos: [
          'Para Israel, a Páscoa é a certidão de nascimento do povo: escravos saem livres porque Deus viu o sangue e passou por cima. A primogenitura está no centro da noite — os primogênitos do Egito morrem, os de Israel são poupados e, por isso, consagrados ao Senhor (Êxodo 13). O sangue não é magia nem amuleto: é o sinal que o próprio Deus designa, e a refeição apressada grava no corpo a pressa da saída. As ervas amargas guardam o gosto da escravidão; o pão sem fermento, a partida sem tempo de esperar a massa crescer.',
          'Com o santuário central, a festa vira peregrinação: famílias sobem a Jerusalém, os cordeiros são imolados no pátio do templo e comidos em grupos nas casas da cidade. As grandes Páscoas da história bíblica marcam reformas e recomeços — Ezequias convida até as tribos do norte, mesmo fora da data, e Josias celebra uma Páscoa que o texto diz não ter igual desde os dias dos juízes; depois do exílio, os retornados a celebram com o templo reconstruído. A data na Lua cheia do primeiro mês amarra a memória à estação: cevada amadurecendo, noites claras para a viagem.',
        ],
      },
      {
        titulo: 'Desenvolvimento na história judaica',
        paragrafos: [
          'No período do Segundo Templo, a Páscoa é a maior peregrinação do ano, e os Evangelhos mostram Jerusalém cheia para a festa. Com a destruição do templo em 70 d.C., o sacrifício do cordeiro cessa, e a observância se concentra na mesa da família: o Seder de Pessach, com a Hagadá recontando o Êxodo, as ervas amargas, a matzá, os quatro cálices e as perguntas das crianças. É preciso dizer com clareza: o Seder, nessa forma, é desenvolvimento posterior à destruição do templo — ele preserva a memória da noite do Êxodo, mas não é o ritual de Êxodo 12, onde não há quatro cálices nem Hagadá.',
          'A comunidade samaritana, por sua vez, manteve o sacrifício pascal no monte Gerizim, com cordeiros imolados e assados em covas, numa linha de prática que ela entende ser a antiga. As duas observâncias — mesa rabínica sem cordeiro e sacrifício samaritano sem templo de Jerusalém — mostram como a mesma instituição de Êxodo 12 tomou caminhos diferentes quando o santuário central deixou de existir.',
        ],
      },
      {
        titulo: 'Relação com Cristo e o Novo Testamento',
        paragrafos: [
          'João Batista apresenta Jesus com a imagem direta: “Eis o Cordeiro de Deus, que tira o pecado do mundo”. Paulo escreve aos coríntios, sem rodeio, que “Cristo, nossa Páscoa, foi sacrificado por nós”, e tira daí uma ordem prática de santidade para a comunidade. Pedro fala do sangue precioso “como de um cordeiro sem defeito e sem mancha”, e o Apocalipse coloca no centro do trono “um Cordeiro, como havendo sido morto”, digno de abrir o livro. A relação não é semelhança vaga de símbolos: os próprios textos nomeiam Jesus com a linguagem da Páscoa.',
          'Ao mesmo tempo, esta revista distingue o ritual original da interpretação cristológica. Êxodo 12 não fala de Jesus; quem faz a ligação é o Novo Testamento, séculos depois, lendo a noite do Egito à luz da cruz. Também há divergência cronológica conhecida entre os Evangelhos sobre a última semana: os sinóticos apresentam a última ceia como refeição pascal, enquanto João situa a morte de Jesus no dia da preparação, quando os cordeiros eram imolados — e registra que nenhum osso dele foi quebrado, citando a prescrição pascal. As hipóteses para harmonizar são várias; aqui elas ficam declaradas como debate, sem correção silenciosa, e a cronologia comparativa tem publicação própria nesta revista.',
        ],
      },
    ],
    conexoes: [
      {
        texto: '1 Coríntios 5:7 declara expressamente “Cristo, nossa Páscoa, foi sacrificado”: é o próprio texto afirmando a relação.',
        nivel: 1,
        referencias: [
          r('1co', '1 Coríntios', 5, 7, '1 Coríntios 5:7 — Cristo, nossa Páscoa'),
          r('joa', 'João', 1, 29, 'João 1:29 — o Cordeiro de Deus'),
        ],
      },
      {
        texto: 'João 19:36 cita a prescrição de não quebrar osso do cordeiro (Êxodo 12:46) diante da morte de Jesus: citação identificável aplicada pelo evangelista.',
        nivel: 2,
        referencias: [
          r('joa', 'João', 19, 36, 'João 19:36 — nenhum osso quebrado'),
          r('exo', 'Êxodo', 12, 46, 'Êxodo 12:46 — não quebrar osso'),
        ],
      },
      {
        texto: '1 Pedro 1:18–19 e Apocalipse 5 retomam cordeiro sem defeito e sangue que resgata: correspondência tipológica fundamentada entre o ritual e a obra de Cristo.',
        nivel: 3,
        referencias: [
          r('1pe', '1 Pedro', 1, 19, '1 Pedro 1:18–19 — sangue do Cordeiro'),
          r('apo', 'Apocalipse', 5, 6, 'Apocalipse 5:6 — o Cordeiro como morto'),
        ],
      },
    ],
    ligacao:
      'O cordeiro pascal como símbolo, do uso original a Apocalipse, tem rede própria na Publicação V; os sacrifícios e o serviço sacerdotal estão no DALET | SANTUÁRIO, sem repetir aqui.',
  },
  {
    id: 'tempos-festas-azimos',
    numero: '02',
    titulo: 'Chag ha-Matzot — a Festa dos Pães Asmos',
    hebraico: 'חַג הַמַּצּוֹת',
    transliteracao: 'chag ha-matzot (pronúncia: rag ha-ma-tsót)',
    significado:
      '“Festa dos pães sem fermento”: matzá é o pão achatado, feito sem fermento e sem espera, como o da saída apressada do Egito.',
    imagem: {
      src: IMG_AZIMOS,
      alt: 'Mãos partindo pão ázimo fino sobre mesa de madeira, farinha, espigas de cevada e família antiga ao fundo',
      legenda:
        'O pão sem fermento partido à mesa — ilustração a partir de Êxodo 12–13 e Levítico 23.',
    },
    dados: [
      ['Data e mês', '15 a 21 de Abibe/Nisã, logo depois da Páscoa'],
      ['Duração', 'Sete dias; santa convocação e descanso de trabalho servil no primeiro e no sétimo dia'],
      ['Texto de instituição', 'Êxodo 12:15–20; 13:3–10; Levítico 23:6–8; Números 28:17–25; Deuteronômio 16:3–8'],
      ['Elementos materiais', 'Pães sem fermento; remoção de todo fermento e pão levedado das casas'],
      ['Alimentos', 'Somente pão asmo por sete dias — “pão da aflição”, nas palavras de Deuteronômio 16:3'],
      ['Sacrifícios (Nm 28–29)', 'Em cada um dos sete dias, além do holocausto diário: dois novilhos, um carneiro e sete cordeiros em holocausto, com ofertas de cereais e libações, e um bode como oferta pelo pecado (Números 28:19–24)'],
      ['Função sacerdotal', 'Os sacerdotes apresentam as ofertas diárias pelo fogo durante a semana; a remoção do fermento é dever de cada casa'],
      ['Contexto agrícola', 'Transição entre a farinha da colheita antiga e o grão novo da cevada que começa a ser ceifada'],
    ],
    dimensoes: [
      {
        titulo: 'Instituição no Antigo Testamento',
        paragrafos: [
          'A festa dos Pães Asmos é instituída junto com a Páscoa e por causa dela: por sete dias, nenhum fermento se achará nas casas, e quem comer pão levedado será cortado de Israel. Êxodo 13 amarra o rito à memória e ao ensino dos filhos: “por causa daquilo que o Senhor me fez, quando saí do Egito”. A massa não teve tempo de levedar porque a saída foi apressada, e a pressa vira disciplina anual — uma semana inteira comendo o pão da partida.',
          'Levítico 23 distingue as duas solenidades sem separá-las: a Páscoa é no dia 14, os Ázimos começam no dia 15 e duram sete dias, com santa convocação no primeiro e no sétimo. É uma das três festas de peregrinação, em que Israel comparecia diante do Senhor no santuário. Deuteronômio chama o pão asmo de “pão da aflição” e manda comê-lo para lembrar, todos os dias da vida, o dia da saída do Egito.',
        ],
      },
      {
        titulo: 'Significado histórico e ritual para Israel',
        paragrafos: [
          'O fermento, no mundo antigo, é a massa velha guardada para levedar a nova: um pedaço do passado que fermenta o presente. Tirar todo o fermento de casa é cortar a ligação com a casa da escravidão e começar a semana da libertação com massa nova. O rito é doméstico e radical — não basta não comer; não pode haver fermento em todo o território. A pureza aqui é também memória: o povo liberto não carrega o Egito na despensa.',
          'Na prática do santuário, a semana tem ofertas próprias todos os dias, segundo Números 28, e duas convocações solenes nas pontas. Com o tempo, na linguagem comum do período do Segundo Templo, o conjunto inteiro de 14 a 21 de Nisã passa a ser chamado ora de Páscoa, ora de Pães Asmos — Lucas registra que “a festa dos pães asmos, chamada Páscoa, estava perto”. Quem lê os Evangelhos precisa dessa equivalência popular para não estranhar os nomes trocados.',
        ],
      },
      {
        titulo: 'Desenvolvimento na história judaica',
        paragrafos: [
          'No judaísmo, a busca e a remoção do chametz — todo alimento fermentado de cereais — continua sendo o rito que abre a festa: a casa é limpa, o fermento é procurado à luz de vela na véspera e queimado na manhã seguinte, e por sete dias, oito na diáspora tradicional, só se come matzá. A matzá é lida como pão da humildade e da liberdade: fino, sem inchaço, o contrário do pão inflado do orgulho.',
          'A semana dos Ázimos também guarda, dentro de si, o começo da contagem do Ômer, que leva a Shavuot — as duas festas de peregrinação da primavera ficam ligadas dia a dia por essa contagem, como a calculadora desta publicação mostra. A festa, portanto, não é só olhar para trás, para o Egito; ela já aponta para a colheita que vem.',
        ],
      },
      {
        titulo: 'Relação com Cristo e o Novo Testamento',
        paragrafos: [
          'Paulo retoma a imagem com força ética: “não sabeis que um pouco de fermento leveda toda a massa? Limpai-vos, pois, do fermento velho, para que sejais uma nova massa, assim como estais sem fermento. Porque Cristo, nossa Páscoa, foi sacrificado por nós. Por isso façamos a festa, não com o fermento velho, nem com o fermento da malícia e da maldade, mas com os asmos da sinceridade e da verdade”. O apóstolo não institui a festa para a igreja de Corinto; ele usa a lógica dela — tirar o fermento velho porque o cordeiro já foi sacrificado — como figura da vida nova.',
          'Convém não forçar além disso. O Novo Testamento não declara uma “festa dos Ázimos cristã” com data própria, nem apresenta cada dia da semana pascal como cumprimento cronológico de um acontecimento. O que há é a metáfora apostólica explícita do fermento e o contexto histórico: Jesus morre e ressuscita dentro da semana dos Ázimos, e as aparições do ressuscitado acontecem nesses dias. A leitura de sinceridade e verdade é do próprio Paulo; o resto é correspondência que deve ser declarada como tal.',
        ],
      },
    ],
    conexoes: [
      {
        texto: '1 Coríntios 5:6–8 usa expressamente o fermento velho e os asmos da sinceridade e da verdade como figura da vida da comunidade: declaração do próprio texto.',
        nivel: 1,
        referencias: [
          r('1co', '1 Coríntios', 5, 8, '1 Coríntios 5:6–8 — asmos da sinceridade'),
          r('deu', 'Deuteronômio', 16, 3, 'Deuteronômio 16:3 — pão da aflição'),
        ],
      },
      {
        texto: 'Lucas 22:1 chama a festa dos Pães Asmos de Páscoa, mostrando o uso popular que juntava as duas solenidades no período do Segundo Templo.',
        nivel: 2,
        referencias: [
          r('luc', 'Lucas', 22, 1, 'Lucas 22:1 — Ázimos chamada Páscoa'),
          r('lev', 'Levítico', 23, 6, 'Levítico 23:6–8 — sete dias de Ázimos'),
        ],
      },
    ],
    ligacao:
      'Fermento e pães sem fermento como símbolos, de Êxodo às cartas, têm rede própria na Publicação V, sem repetir aqui.',
  },
  {
    id: 'tempos-festas-primicias',
    numero: '03',
    titulo: 'Reshit Katzir — as Primícias e o molho do Ômer',
    hebraico: 'רֵאשִׁית קָצִיר · עֹמֶר',
    transliteracao: 'reshit katzir · ômer (pronúncia: re-shít ka-tsír · ô-mer)',
    significado:
      '“Princípio da colheita”: o primeiro molho — ômer, também medida de grão — da cevada nova, movido diante do Senhor antes de qualquer pão do grão novo.',
    imagem: {
      src: IMG_PRIMICIAS,
      alt: 'Sacerdote antigo de costas erguendo molho de cevada dourada diante de altar de pedra, com colhedores no campo',
      legenda:
        'O molho das primícias erguido no campo de cevada — ilustração a partir de Levítico 23:9–14.',
    },
    dados: [
      ['Data e mês', '“No dia seguinte ao sábado”, dentro da semana dos Ázimos (Levítico 23:11) — o dia exato é o debate clássico desta festa'],
      ['Duração', 'Um dia de apresentação do molho; dele começa a contagem de sete semanas até Shavuot'],
      ['Texto de instituição', 'Levítico 23:9–14; Deuteronômio 26:1–11 trata das primícias da terra em geral'],
      ['Elementos materiais', 'Um molho (ômer) das primícias da colheita de cevada, trazido ao sacerdote e movido diante do Senhor'],
      ['Alimentos', 'Proibido comer pão, grão torrado ou espiga verde da colheita nova antes da oferta (Levítico 23:14)'],
      ['Sacrifícios (Nm 28–29)', 'Levítico 23:12–13: um cordeiro de um ano sem defeito em holocausto, oferta de cereais de flor de farinha amassada com azeite e libação de vinho. Números 28 não separa um rito próprio para este dia, que cai dentro das ofertas da semana dos Ázimos'],
      ['Função sacerdotal', 'O sacerdote move o molho (tenufá) diante do Senhor e apresenta o holocausto; a aceitação do povo passa pelas mãos dele'],
      ['Contexto agrícola', 'Primeiro corte da cevada amadurecida, o cereal que amadurece antes do trigo nas terras de Israel'],
    ],
    dimensoes: [
      {
        titulo: 'Instituição no Antigo Testamento',
        paragrafos: [
          'Levítico 23:9–14 manda que, entrando na terra e ceifando a colheita, Israel traga ao sacerdote um molho das primícias. O sacerdote o move diante do Senhor “no dia seguinte ao sábado”, para que o povo seja aceito, e nesse dia oferece também um cordeiro em holocausto, com oferta de cereais e libação. Até esse dia, ninguém come pão, grão torrado nem espiga verde da colheita nova: a primeira porção é de Deus, e só depois a mesa do povo se abre para o grão do ano.',
          'A palavra ômer é, ao mesmo tempo, o molho de espigas e uma medida de grão — a mesma medida do maná diário no deserto. A ligação não é declarada no texto, mas o vocabulário aproxima as duas provisões: o pão que caía do céu e o primeiro grão da terra. Deuteronômio 26 amplia o gesto para as primícias de todos os frutos da terra, com uma confissão histórica recitada diante do sacerdote: “meu pai foi arameu errante...” — a colheita é apresentada com a história da libertação na boca.',
        ],
      },
      {
        titulo: 'Significado histórico e ritual para Israel',
        paragrafos: [
          'A cevada é o cereal dos pobres e o primeiro a amadurecer, ainda na primavera, quando as chuvas serôdias acabam. Apresentar o primeiro molho é reconhecer que a terra e a colheita pertencem a Deus antes de pertencerem a quem ceifou — e é também o sinal de partida da contagem: desse dia contam-se sete semanas completas até a festa do trigo. A proibição de comer do grão novo antes da oferta transforma a espera em disciplina: ninguém prova a colheita antes de Deus receber a primeira parte.',
          'O gesto do sacerdote, movendo o molho, é o mesmo movimento de apresentação de outras ofertas movidas do santuário. Não é o agricultor que se apresenta sozinho; a colheita do povo inteiro passa pela mediação sacerdotal e volta aceita. Num ano de seca ou de praga, o molho pequeno dizia tanto quanto o grande: a primeira porção continua sendo de Deus.',
        ],
      },
      {
        titulo: 'Desenvolvimento na história judaica',
        paragrafos: [
          'Toda a controvérsia desta festa está numa palavra: “sábado”. Levítico 23:11 manda mover o molho “no dia seguinte ao sábado”, e o versículo 15 manda contar “desde o dia seguinte ao sábado”. Os fariseus entenderam “sábado” como o primeiro dia festivo dos Ázimos, 15 de Nisã, fixando o Ômer sempre em 16 de Nisã; os saduceus entenderam o sábado semanal dentro da semana da festa, de modo que o Ômer caía sempre num domingo. A comunidade de Qumran deslocava ainda mais, para o domingo depois do fim da festa, dentro do seu calendário de 364 dias.',
          'Depois da destruição do templo, sem molho para mover, ficou a contagem: a Sefirat ha-Ômer, contagem do Ômer, noite após noite, das sete semanas entre Pessach e Shavuot, na leitura rabínica a partir de 16 de Nisã. A calculadora desta publicação permite ver os dois métodos lado a lado, dia a dia, sem esconder que a divergência é antiga e real.',
        ],
      },
      {
        titulo: 'Relação com Cristo e o Novo Testamento',
        paragrafos: [
          'Paulo usa a palavra grega aparché, primícias, para a ressurreição: “Cristo ressuscitou dos mortos, e foi feito as primícias dos que dormem... cada um por sua ordem: Cristo, as primícias; depois os que são de Cristo, na sua vinda”. A imagem é agrícola e precisa: a primeira porção colhida e apresentada é a garantia de que o resto da colheita vem. O apóstolo não diz “a festa das Primícias se cumpriu no domingo da ressurreição”; ele chama Cristo de primícias dos mortos, e a ligação com o molho de Levítico 23 é correspondência tipológica fundamentada nessa linguagem.',
          'A coincidência de calendário — a ressurreição no primeiro dia da semana, dentro da semana dos Ázimos, que na leitura saduceia era exatamente o dia do molho — é destacada por muitos comentaristas e pode ser apresentada como correspondência. O que não se deve fazer é apresentá-la como declaração do texto bíblico, porque nenhum evangelista diz “hoje é o dia do Ômer”. Aqui ela fica com o selo que merece: correspondência tipológica, não declaração explícita.',
        ],
      },
    ],
    conexoes: [
      {
        texto: '1 Coríntios 15:20–23 chama Cristo expressamente de primícias dos que dormem: a linguagem é do próprio texto.',
        nivel: 1,
        referencias: [
          r('1co', '1 Coríntios', 15, 20, '1 Coríntios 15:20–23 — Cristo, as primícias'),
          r('lev', 'Levítico', 23, 11, 'Levítico 23:11 — o molho movido'),
        ],
      },
      {
        texto: 'A coincidência entre o domingo da ressurreição e o dia do molho na leitura saduceia é correspondência tipológica defendida por comentaristas, não afirmação dos Evangelhos.',
        nivel: 3,
        referencias: [
          r('lev', 'Levítico', 23, 15, 'Levítico 23:15 — contar desde o dia seguinte'),
          r('deu', 'Deuteronômio', 26, 5, 'Deuteronômio 26:5–10 — confissão das primícias'),
        ],
      },
    ],
  },
  {
    id: 'tempos-festas-shavuot',
    numero: '04',
    titulo: 'Shavuot — a Festa das Semanas, Pentecostes',
    hebraico: 'שָׁבוּעוֹת',
    transliteracao: 'shavuot (pronúncia: sha-vu-ót); grego pentekosté, “quinquagésimo”',
    significado:
      '“Semanas”: sete semanas completas contadas do molho da cevada até a oferta nova do trigo — cinquenta dias, daí Pentecostes.',
    imagem: {
      src: IMG_PENTECOSTES,
      alt: 'Dois pães de trigo e feixes dourados em primeiro plano, peregrinos antigos subindo para Jerusalém ao longe',
      legenda:
        'Os dois pães e a subida dos peregrinos — ilustração a partir de Levítico 23:15–22.',
    },
    dados: [
      ['Data e mês', 'O quinquagésimo dia a partir do molho das Primícias, no terceiro mês, Sivã (maio–junho); no calendário rabínico, 6 de Sivã'],
      ['Duração', 'Um dia de santa convocação e descanso de trabalho servil'],
      ['Texto de instituição', 'Levítico 23:15–22; Êxodo 23:16; 34:22; Números 28:26–31; Deuteronômio 16:9–12'],
      ['Elementos materiais', 'Dois pães levedados de flor de farinha de trigo novo, movidos diante do Senhor; cesto das primícias da terra'],
      ['Alimentos', 'Pão de trigo novo — a única oferta com fermento apresentada no santuário, movida e não queimada sobre o altar'],
      ['Sacrifícios (Nm 28–29)', 'Números 28:27–30: dois novilhos, um carneiro e sete cordeiros em holocausto, com cereais e libações, e um bode pelo pecado. Levítico 23:18–19 lista sete cordeiros, um novilho e dois carneiros em holocausto, um bode pelo pecado e dois cordeiros como oferta pacífica — as duas listas convivem e a divergência fica declarada, sem harmonização silenciosa'],
      ['Função sacerdotal', 'O sacerdote move os dois pães com os cordeiros da oferta pacífica; os pães movidos pertencem ao sacerdote'],
      ['Contexto agrícola', 'Encerramento da colheita de grãos: a cevada abriu a contagem, o trigo a fecha; logo depois da festa, a lei manda deixar a respiga para o pobre e o estrangeiro (Levítico 23:22)'],
    ],
    dimensoes: [
      {
        titulo: 'Instituição no Antigo Testamento',
        paragrafos: [
          'Shavuot é a festa que não tem data fixa no texto: ela é contada. “Contareis para vós, desde o dia seguinte ao sábado, desde o dia em que trouxerdes o molho da oferta movida, sete semanas inteiras serão; até ao dia seguinte ao sétimo sábado contareis cinquenta dias; então oferecereis nova oferta de cereais ao Senhor”. Dos lugares de habitação vêm dois pães levedados, de flor de farinha, como primícias — fermento, aqui, não é proibido: o pão comum da mesa de Israel, já levedado, é apresentado a Deus no fim da colheita de grãos.',
          'Êxodo a chama de Festa da Sega e Festa das Semanas, uma das três peregrinações. Deuteronômio manda celebrá-la com oferta voluntária conforme a bênção recebida e com alegria partilhada: filhos, servos, levita, estrangeiro, órfão e viúva comem da mesma festa. E Levítico fecha a prescrição com a lei da respiga — não colher até o canto do campo nem recolher o que caiu, porque é do pobre e do estrangeiro. A festa da colheita termina com a mão aberta.',
        ],
      },
      {
        titulo: 'Significado histórico e ritual para Israel',
        paragrafos: [
          'Se a Páscoa abre a colheita com a cevada, Shavuot a encerra com o trigo, o cereal nobre do pão. As sete semanas entre uma e outra são o tempo de maior trabalho do ano agrícola, e a contagem dia a dia transforma o trabalho em espera marcada: cada dia contado é um dia mais perto da oferta nova. A festa celebra provisão completa — grão colhido, farinha moída, pão levedado sobre a mesa — e a apresenta a Deus antes de a estação seca apertar.',
          'O livro de Rute se passa exatamente nessa estação, da cevada ao trigo, com a respiga de uma estrangeira viúva nos campos de Boaz. A narrativa mostra a lei de Levítico 23:22 funcionando na vida real: a respiga deixada no campo é o sustento de Rute e Noemi, e daquela colheita sai a linhagem de Davi. Não é por acaso que Rute é lido em Shavuot na tradição judaica.',
        ],
      },
      {
        titulo: 'Desenvolvimento na história judaica',
        paragrafos: [
          'No judaísmo rabínico, Shavuot ganha uma segunda camada: a entrega da Torá no Sinai. Êxodo 19 situa a chegada de Israel ao monte no terceiro mês, e a tradição fixou a revelação em 6 de Sivã, o dia da festa — Shavuot vira Zeman Matan Torateinu, o tempo da entrega da nossa Torá, celebrado com estudo da Escritura pela noite adentro e a leitura de Rute. É desenvolvimento interpretativo posterior: Levítico 23 não menciona o Sinai, e esta revista declara a ligação como tradição, não como instituição original.',
          'A data também dependia da contagem: na leitura rabínica, Shavuot cai sempre em 6 de Sivã; no calendário solar de Qumran, sempre num domingo, 15 de Sivã. A calculadora do Ômer mostra como o ponto de partida muda o dia da festa — a divergência não é detalhe de almanaque, é a mesma disputa sobre “o dia seguinte ao sábado” que dividia fariseus e saduceus.',
        ],
      },
      {
        titulo: 'Relação com Cristo e o Novo Testamento',
        paragrafos: [
          'Atos 2 situa o derramamento do Espírito “cumprindo-se o dia de Pentecostes”, com peregrinos da diáspora reunidos em Jerusalém para a festa ouvindo cada um na sua língua. Pedro explica o acontecimento citando Joel: “derramarei do meu Espírito sobre toda a carne”. O texto de Atos liga o Espírito a Joel e ao dia da festa; ele não cita Levítico 23 nem diz “Shavuot se cumpriu”. A relação entre a colheita do trigo e as primícias do Espírito — três mil pessoas naquele dia — é correspondência tipológica que a teologia cristã desenvolveu a partir da data e das imagens, e aqui recebe esse selo.',
          'A ligação Sinai–Pentecostes, muito repetida, também precisa de honestidade: ela junta a tradição judaica posterior, que põe a entrega da Torá em Shavuot, com o Espírito dado no mesmo dia da festa, e lê lei e Espírito como os dois dons. É uma conexão interpretativa com evidências circunstanciais — o terceiro mês de Êxodo 19, a contagem das semanas — e limites claros: nenhum texto bíblico afirma que a Torá foi entregue no dia de Shavuot, nem Atos faz essa comparação. Fica declarada como interpretação, nível 4, sem virar fato.',
        ],
      },
    ],
    conexoes: [
      {
        texto: 'Atos 2:1–4 situa o derramamento do Espírito no dia de Pentecostes e Pedro o explica com Joel 2: a ligação com o dia da festa é do próprio texto.',
        nivel: 1,
        referencias: [
          r('ato', 'Atos', 2, 1, 'Atos 2:1–4 — cumprindo-se o Pentecostes'),
          r('joe', 'Joel', 2, 28, 'Joel 2:28–32 — derramarei o meu Espírito'),
        ],
      },
      {
        texto: 'Colheita do trigo e primícias do Espírito é correspondência tipológica desenvolvida pela teologia cristã a partir da data e das imagens de Atos 2.',
        nivel: 3,
        referencias: [
          r('lev', 'Levítico', 23, 17, 'Levítico 23:17 — dois pães das primícias'),
          r('rut', 'Rute', 2, 23, 'Rute 2:23 — da cevada ao trigo'),
        ],
      },
      {
        texto: 'Sinai e Pentecostes como os dois dons, Torá e Espírito, é conexão interpretativa posterior, com evidências circunstanciais e sem afirmação de nenhum texto bíblico.',
        nivel: 4,
        referencias: [
          r('exo', 'Êxodo', 19, 1, 'Êxodo 19:1 — terceiro mês, ao Sinai'),
          r('deu', 'Deuteronômio', 16, 10, 'Deuteronômio 16:9–12 — festa das semanas'),
        ],
      },
    ],
    ligacao:
      'A contagem dia a dia, nos dois métodos, está na calculadora do Ômer logo abaixo, sem repetir a explicação aqui.',
  },
];

const BIBLIOGRAFIA: { fonte: string; tipo: string; nota: string }[] = [
  {
    fonte: 'Texto bíblico — Êxodo 12–13; Levítico 23; Números 9; 28–29; Deuteronômio 16; 26; Rute; Joel 2; Atos 2; 1 Coríntios 5; 15',
    tipo: 'Fonte primária',
    nota: 'Toda afirmação de instituição, data, alimento e sacrifício desta publicação sai destes textos, clicáveis na janela flutuante.',
  },
  {
    fonte: 'Flávio Josefo, Antiguidades Judaicas e Guerra Judaica, na tradução inglesa de William Whiston',
    tipo: 'Fonte antiga em domínio público',
    nota: 'Testemunho do Segundo Templo sobre peregrinações e prática pascal; tradução antiga em domínio público.',
  },
  {
    fonte: 'The Jewish Encyclopedia (1901–1906), verbetes das festas',
    tipo: 'Obra de referência em domínio público',
    nota: 'Seder, contagem do Ômer e desenvolvimento rabínico, conferidos como referência, não copiados.',
  },
  {
    fonte: 'Sacha Stern, Calendars in Antiquity (Oxford University Press, 2012)',
    tipo: 'Obra de referência',
    nota: 'História da contagem do tempo e dos calendários judaicos; citada como referência bibliográfica, com síntese em palavras próprias.',
  },
  {
    fonte: 'James C. VanderKam, Calendars in the Dead Sea Scrolls (Eerdmans, 1998)',
    tipo: 'Obra de referência',
    nota: 'Calendário de 364 dias e divergências de datação das festas em Qumran.',
  },
  {
    fonte: 'Michael LeFebvre, Collections, Codes, and Torah (T&T Clark, 2006)',
    tipo: 'Obra de referência',
    nota: 'Relação entre criação, calendário e coleções de leis.',
  },
];

/* Calculadora da contagem do Ômer: método rabínico (16 de
   Nisã) e método saduceu (domingo dentro da semana dos
   Ázimos), dia a dia até o quinquagésimo. O ano gregoriano
   escolhido localiza o 16 de Nisã no calendário calculado
   do aparelho; o método e os limites são declarados na tela. */

type MetodoOmer = 'rabinico' | 'saduceu';

const DIA_MS = 86_400_000;

function somarDias(data: Date, dias: number): Date {
  return new Date(data.getTime() + dias * DIA_MS);
}

function dezesseisDeNisa(anoGregoriano: number): Date | null {
  const formato = new Intl.DateTimeFormat('en-u-ca-hebrew', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
  for (
    let data = new Date(Date.UTC(anoGregoriano, 2, 1));
    data.getTime() < Date.UTC(anoGregoriano, 5, 1);
    data = somarDias(data, 1)
  ) {
    const partes = Object.fromEntries(
      formato.formatToParts(data).map((parte) => [parte.type, parte.value]),
    );
    if (partes.month === 'Nisan' && partes.day === '16') return data;
  }
  return null;
}

function inicioDaContagem(ano: number, metodo: MetodoOmer): Date | null {
  const base = dezesseisDeNisa(ano);
  if (!base) return null;
  if (metodo === 'rabinico') return base;
  // Saduceu: o domingo que cai dentro da semana dos Ázimos
  // (15–21 de Nisã) é o “dia seguinte ao sábado”; a contagem
  // começa nesse domingo, entre 16 e 22 de Nisã.
  const quinze = somarDias(base, -1);
  for (let deslocamento = 1; deslocamento <= 7; deslocamento += 1) {
    const candidato = somarDias(quinze, deslocamento);
    if (candidato.getUTCDay() === 0) return candidato;
  }
  return base;
}

function formatarData(data: Date): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(data);
}

const DIAS_SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

function CalculadoraOmer() {
  const [metodo, setMetodo] = usePersistedState<MetodoOmer>(
    'dalet-tempos-omer-metodo-v1',
    'rabinico',
    (valor) =>
      valor === 'rabinico' || valor === 'saduceu' ? valor : undefined,
  );
  const [ano, setAno] = usePersistedState<number>(
    'dalet-tempos-omer-ano-v1',
    2026,
    (valor) =>
      typeof valor === 'number' && valor >= 1900 && valor <= 2100
        ? valor
        : undefined,
  );
  const [diaEscolhido, setDiaEscolhido] = usePersistedState<number>(
    'dalet-tempos-omer-dia-v1',
    1,
    (valor) =>
      typeof valor === 'number' && valor >= 1 && valor <= 50
        ? valor
        : undefined,
  );

  const inicio = useMemo(() => inicioDaContagem(ano, metodo), [ano, metodo]);
  const pentecostes = inicio ? somarDias(inicio, 49) : null;

  return (
    <section
      id="tempos-festas-omer"
      aria-labelledby="tempos-festas-omer-titulo"
      className="scroll-mt-20 overflow-hidden rounded-2xl border border-[#E5E3DC] bg-white dark:border-[#323B36] dark:bg-[#1D2320]"
    >
      <header className="border-b border-[#3A2E18] bg-[#14100A] p-5 sm:p-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#DFB85C]">
          Publicação IV · ferramenta
        </p>
        <h3
          id="tempos-festas-omer-titulo"
          className="mt-1 font-serif text-[24px] font-semibold leading-tight text-[#F5EBD0] sm:text-[30px]"
        >
          Calculadora da contagem do Ômer
        </h3>
        <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-[#C9B98F]">
          Sete semanas completas do molho da cevada ao quinquagésimo dia,
          dia a dia, nos dois métodos que dividiram fariseus e saduceus.
          Toque num dia para vê-lo em destaque; a escolha fica como você
          deixou.
        </p>
      </header>

      <div className="space-y-4 p-5 sm:p-6">
        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Método de contagem do Ômer"
        >
          {(
            [
              ['rabinico', 'Rabínico · 16 de Nisã'],
              ['saduceu', 'Saduceu · domingo dos Ázimos'],
            ] as [MetodoOmer, string][]
          ).map(([valor, rotulo]) => (
            <button
              key={valor}
              type="button"
              onClick={() => setMetodo(valor)}
              aria-pressed={metodo === valor}
              className={`min-h-[44px] cursor-pointer rounded-full border px-3.5 py-2 text-xs font-bold transition-colors ${
                metodo === valor
                  ? 'border-[#C69B3A] bg-[#C69B3A] text-[#14100A]'
                  : 'border-[#A6843E]/70 text-[#8A6D2F] hover:bg-[#A6843E]/10 dark:text-[#DFB85C]'
              }`}
            >
              {rotulo}
            </button>
          ))}
          <span className="ml-auto flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Diminuir o ano"
              onClick={() => setAno((atual) => Math.max(1900, atual - 1))}
              className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full border border-[#A6843E]/70 text-base font-bold text-[#8A6D2F] hover:bg-[#A6843E]/10 dark:text-[#DFB85C]"
            >
              −
            </button>
            <span className="min-w-[64px] text-center font-serif text-[19px] font-semibold tabular-nums text-[#1E241C] dark:text-[#F0EDE4]">
              {ano}
            </span>
            <button
              type="button"
              aria-label="Aumentar o ano"
              onClick={() => setAno((atual) => Math.min(2100, atual + 1))}
              className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full border border-[#A6843E]/70 text-base font-bold text-[#8A6D2F] hover:bg-[#A6843E]/10 dark:text-[#DFB85C]"
            >
              +
            </button>
          </span>
        </div>

        {inicio && pentecostes ? (
          <>
            <p className="rounded-xl border border-[#C69B3A]/50 bg-[#FFF8E8] px-4 py-3 text-sm font-semibold leading-relaxed text-[#5C4A1E] dark:bg-[#2A2110] dark:text-[#E8DFC8]">
              {metodo === 'rabinico'
                ? 'Método rabínico: o “sábado” de Levítico 23:11 é o primeiro dia dos Ázimos (15 de Nisã), e a contagem começa sempre em 16 de Nisã.'
                : 'Método saduceu: o “sábado” de Levítico 23:11 é o sábado semanal dentro da semana dos Ázimos, e a contagem começa sempre num domingo.'}{' '}
              Dia 1 do Ômer: {formatarData(inicio)} de {ano} (
              {DIAS_SEMANA[inicio.getUTCDay()]}). Dia 50, Shavuot/
              Pentecostes: {formatarData(pentecostes)} de {ano} (
              {DIAS_SEMANA[pentecostes.getUTCDay()]}).
            </p>

            <ol
              className="grid grid-cols-5 gap-1.5 sm:grid-cols-7"
              aria-label="Os cinquenta dias da contagem do Ômer"
            >
              {Array.from({ length: 50 }, (_, indice) => {
                const dia = indice + 1;
                const data = somarDias(inicio, indice);
                const semanaCompleta = dia % 7 === 0;
                const escolhido = dia === diaEscolhido;
                return (
                  <li key={dia} className="min-w-0">
                    <button
                      type="button"
                      onClick={() => setDiaEscolhido(dia)}
                      aria-pressed={escolhido}
                      aria-label={`Dia ${dia} do Ômer, ${formatarData(data)}`}
                      className={`flex min-h-[52px] w-full cursor-pointer flex-col items-center justify-center rounded-xl border px-1 py-1.5 transition-colors ${
                        escolhido
                          ? 'border-[#C69B3A] bg-[#C69B3A] text-[#14100A]'
                          : dia === 50
                            ? 'border-[#C69B3A] bg-[#14100A] text-[#DFB85C]'
                            : semanaCompleta
                              ? 'border-[#C69B3A]/70 bg-[#FFF3D6] text-[#5C4A1E] dark:bg-[#2A2110] dark:text-[#E8DFC8]'
                              : 'border-[#E5E3DC] text-[#52564E] hover:border-[#A6843E]/70 dark:border-[#323B36] dark:text-[#C2C7C0]'
                      }`}
                    >
                      <span className="font-serif text-[15px] font-semibold tabular-nums leading-none">
                        {dia}
                      </span>
                      <span className="mt-1 text-[10px] font-bold leading-none">
                        {formatarData(data)}
                      </span>
                      <span className="mt-0.5 text-[10px] leading-none opacity-80">
                        {dia === 50
                          ? 'Shavuot'
                          : semanaCompleta
                            ? `${dia / 7}ª sem.`
                            : DIAS_SEMANA[data.getUTCDay()]}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>

            <p className="text-sm leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">
              Dia {diaEscolhido} da contagem:{' '}
              {formatarData(somarDias(inicio, diaEscolhido - 1))} de {ano} —{' '}
              {Math.floor((diaEscolhido - 1) / 7)} semana(s) e{' '}
              {(diaEscolhido - 1) % 7} dia(s) contados, faltam{' '}
              {50 - diaEscolhido} para o quinquagésimo.
            </p>
          </>
        ) : (
          <p className="text-sm leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">
            Não foi possível localizar o 16 de Nisã neste ano no calendário
            do aparelho. Tente outro ano.
          </p>
        )}

        <div className="space-y-2 border-t border-[#E5E3DC] pt-4 text-xs leading-relaxed text-[#6B6F66] dark:border-[#323B36] dark:text-[#9AA39C]">
          <p>
            <strong>Método declarado:</strong> o 16 de Nisã do ano escolhido
            é localizado no calendário hebraico calculado do aparelho, e os
            cinquenta dias são somados dia a dia, sem baixar nada. No método
            saduceu, o início é o domingo que cai dentro da semana dos
            Ázimos (15–21 de Nisã), entre 16 e 22 de Nisã.
          </p>
          <p>
            <strong>Limites honestos:</strong> o calendário calculado moderno
            não é o observacional do Segundo Templo, quando o mês começava
            pelo primeiro crescente visto e testemunhado; o dia hebraico
            começa ao pôr do sol da véspera, e as datas gregorianas aqui são
            o dia claro correspondente. A contagem de Qumran, com calendário
            de 364 dias, fica para a Publicação IX.
          </p>
        </div>
      </div>
    </section>
  );
}

function FestaArtigo({
  festa,
  hostBridge,
}: {
  festa: Festa;
  hostBridge: CalendarHostBridge;
}) {
  return (
    <section
      id={festa.id}
      aria-labelledby={`${festa.id}-titulo`}
      className="scroll-mt-20 overflow-hidden rounded-2xl border border-[#E5E3DC] bg-white dark:border-[#323B36] dark:bg-[#1D2320]"
    >
      <header className="border-b border-[#3A2E18] bg-[#14100A] p-5 sm:p-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#DFB85C]">
          Publicação IV · artigo {festa.numero}
        </p>
        <h3
          id={`${festa.id}-titulo`}
          className="mt-1 font-serif text-[24px] font-semibold leading-tight text-[#F5EBD0] sm:text-[30px]"
        >
          {festa.titulo}
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-[#C9B98F]">
          <span lang="he" dir="rtl" className="font-serif text-[17px] text-[#F5EBD0]">
            {festa.hebraico}
          </span>{' '}
          · {festa.transliteracao} — {festa.significado}
        </p>
      </header>

      <div className="space-y-6 p-5 sm:p-6">
        <figure className="min-w-0">
          <img
            src={festa.imagem.src}
            alt={festa.imagem.alt}
            width={960}
            height={540}
            loading="lazy"
            decoding="async"
            className="aspect-video w-full rounded-2xl object-cover"
          />
          <figcaption className="mt-2 text-xs leading-relaxed text-[#6B6F66] dark:text-[#9AA39C]">
            {festa.imagem.legenda}
          </figcaption>
        </figure>

        <dl className="grid gap-px overflow-hidden rounded-2xl border border-[#E5E3DC] bg-[#E5E3DC] dark:border-[#323B36] dark:bg-[#323B36] sm:grid-cols-2">
          {festa.dados.map(([rotulo, valor]) => (
            <div
              key={rotulo}
              className="min-w-0 bg-[#FFF8E8] px-4 py-3 dark:bg-[#2A2110]"
            >
              <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#8A6D2F] dark:text-[#DFB85C]">
                {rotulo}
              </dt>
              <dd className="mt-1 text-sm leading-relaxed text-[#33382F] dark:text-[#E8DFC8]">
                {valor}
              </dd>
            </div>
          ))}
        </dl>

        {festa.dimensoes.map((dimensao, indice) => (
          <div key={dimensao.titulo}>
            <h4 className="font-serif text-[19px] font-semibold leading-snug text-[#1E241C] dark:text-[#F0EDE4] sm:text-[21px]">
              <span className="mr-2 tabular-nums text-[#A6843E] dark:text-[#DFB85C]">
                {indice + 1}.
              </span>
              {dimensao.titulo}
            </h4>
            {dimensao.paragrafos.map((paragrafo) => (
              <p
                key={paragrafo.slice(0, 48)}
                className="mt-2.5 text-[15px] leading-[1.75] text-[#33382F] dark:text-[#D8DCD4]"
              >
                {paragrafo}
              </p>
            ))}
          </div>
        ))}

        <div className="space-y-3 border-t border-[#E5E3DC] pt-4 dark:border-[#323B36]">
          <h4 className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8A6D2F] dark:text-[#DFB85C]">
            Conexões com o selo de evidência
          </h4>
          {festa.conexoes.map((conexao) => (
            <div key={conexao.texto.slice(0, 48)} className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <SeloEvidencia nivel={conexao.nivel} />
                <p className="min-w-0 flex-1 text-sm leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">
                  {conexao.texto}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {conexao.referencias.map((referencia) => (
                  <Ref
                    key={`${referencia.bookId}-${referencia.chapter}-${referencia.verse}-${referencia.rotulo}`}
                    hostBridge={hostBridge}
                    referencia={referencia}
                    contexto={`Festas de primavera — ${festa.titulo}`}
                  />
                ))}
              </div>
            </div>
          ))}
          {festa.ligacao ? (
            <p className="text-xs leading-relaxed text-[#6B6F66] dark:text-[#9AA39C]">
              {festa.ligacao}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}

export function FestasPrimavera({
  hostBridge,
}: {
  hostBridge: CalendarHostBridge;
}) {
  const irPara = (id: string) => {
    document
      .getElementById(id)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-5">
      <section className="overflow-hidden rounded-2xl border border-[#3A2E18] bg-[#14100A] p-5 sm:p-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#DFB85C]">
          Publicação IV · festas de primavera
        </p>
        <h3 className="mt-1 font-serif text-[26px] font-semibold leading-tight text-[#F5EBD0] sm:text-[32px]">
          Da noite do Êxodo à colheita do trigo
        </h3>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#C9B98F]">
          Páscoa, Pães Asmos, Primícias e Shavuot em artigo completo, cada
          festa nas quatro dimensões: instituição no Antigo Testamento,
          significado histórico e ritual para Israel, desenvolvimento na
          história judaica e relação com Cristo e o Novo Testamento. O
          ritual original nunca é misturado com a interpretação posterior,
          e cada conexão traz o selo de evidência. Toque numa festa para ir
          direto a ela — e volte com o botão de retorno ao ponto de leitura.
        </p>
        <ol
          className="mt-4 grid grid-cols-2 gap-1.5 lg:grid-cols-5"
          aria-label="As festas de primavera e a calculadora do Ômer"
        >
          {[
            ...FESTAS.map((festa) => ({
              id: festa.id,
              numero: festa.numero,
              titulo: festa.titulo,
            })),
            {
              id: 'tempos-festas-omer',
              numero: '05',
              titulo: 'Calculadora do Ômer',
            },
          ].map((item) => (
            <li key={item.id} className="min-w-0">
              <button
                type="button"
                onClick={() => irPara(item.id)}
                className="flex min-h-[44px] w-full cursor-pointer items-baseline gap-2 rounded-xl border border-white/15 px-2.5 py-2 text-left transition-colors hover:border-[#C69B3A]/70"
              >
                <span className="font-serif text-[15px] font-semibold tabular-nums text-[#DFB85C]">
                  {item.numero}
                </span>
                <span className="min-w-0 text-xs font-semibold leading-snug text-[#E8DFC8]">
                  {item.titulo}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </section>

      {FESTAS.map((festa) => (
        <FestaArtigo key={festa.id} festa={festa} hostBridge={hostBridge} />
      ))}

      <CalculadoraOmer />

      <section
        id="tempos-festas-bibliografia"
        aria-labelledby="tempos-festas-bibliografia-titulo"
        className="scroll-mt-20 rounded-2xl border border-[#3A2E18] bg-[#14100A] p-5 sm:p-6"
      >
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#DFB85C]">
          Publicação IV · fontes
        </p>
        <h3
          id="tempos-festas-bibliografia-titulo"
          className="mt-1 font-serif text-[24px] font-semibold leading-tight text-[#F5EBD0] sm:text-[28px]"
        >
          Bibliografia das festas de primavera
        </h3>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#C9B98F]">
          Só fonte verificável, com o tipo declarado. Obra moderna entra
          como referência bibliográfica e síntese em palavras próprias,
          nunca como texto copiado.
        </p>
        <ul className="mt-4 space-y-3">
          {BIBLIOGRAFIA.map((item) => (
            <li
              key={item.fonte.slice(0, 48)}
              className="border-t border-white/10 pt-3"
            >
              <p className="text-sm font-semibold leading-relaxed text-[#F5EBD0]">
                {item.fonte}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#C9B98F]">
                <span className="font-bold uppercase tracking-[0.1em] text-[#DFB85C]">
                  {item.tipo}
                </span>{' '}
                — {item.nota}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
