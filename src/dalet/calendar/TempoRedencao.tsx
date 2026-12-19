import IMG_ORIGENS from '../../assets/images/tempos-de-deus/redencao-origens.webp';
import IMG_EXODO from '../../assets/images/tempos-de-deus/redencao-exodo.webp';
import IMG_RESTAURACAO from '../../assets/images/tempos-de-deus/redencao-restauracao.webp';
import IMG_NOVA_CRIACAO from '../../assets/images/tempos-de-deus/redencao-nova-criacao.webp';
import { SeloEvidencia, type NivelEvidencia } from './SeloEvidencia';
import type { CalendarHostBridge } from './contracts';

/**
 * DALET | OS TEMPOS DE DEUS — Publicação III: Do princípio ao
 * fim, o tempo na história da redenção (19 dez 2026).
 * Cronologia navegável nas dezoito etapas, da criação à nova
 * criação, cada uma em artigo com referência clicável na
 * janela flutuante e selo de evidência nas conexões. Data
 * absoluta nunca aparece como certeza quando depende de
 * pressupostos; tradição e reconstrução são declaradas como
 * tais, e divergência não sofre correção silenciosa. Liga
 * para Linha do Tempo, Santuário e Genealogias sem repetir o
 * conteúdo delas.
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
): Referencia => ({ bookId, bookName, chapter, verse, rotulo });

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

function Figura({
  src,
  alt,
  legenda,
}: {
  src: string;
  alt: string;
  legenda: string;
}) {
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

interface Etapa {
  numero: number;
  titulo: string;
  textos: string;
  tempo: string;
  paragrafos: string[];
  conexao: string;
  nivel: NivelEvidencia;
  referencias: Referencia[];
  ligacao?: string;
}

interface Capitulo {
  id: string;
  numero: string;
  titulo: string;
  abertura: string;
  imagem: { src: string; alt: string; legenda: string };
  etapas: Etapa[];
}

const CAPITULOS: Capitulo[] = [
  {
    id: 'tempos-redencao-origens',
    numero: '1',
    titulo: 'Criação, Dilúvio e aliança com Abraão',
    abertura:
      'Antes de haver calendário de festas, há um mundo com tempo organizado, ciclos que recomeçam depois do juízo e uma promessa contada em gerações e em estrelas.',
    imagem: {
      src: IMG_ORIGENS,
      alt: 'Jardim primordial dourado, arco-íris sobre as águas e patriarca de costas olhando o céu estrelado',
      legenda:
        'Jardim, arco-íris e estrelas — ilustração das três primeiras etapas, de Gênesis 1 a Gênesis 15.',
    },
    etapas: [
      {
        numero: 1,
        titulo: 'Criação e organização do tempo',
        textos: 'Gênesis 1–2',
        tempo:
          'O tempo nasce ordenado: tarde e manhã, seis dias de trabalho e o sétimo de descanso, luminares para sinais e tempos determinados.',
        paragrafos: [
          'Gênesis 1 não apresenta o tempo como um acidente do mundo, mas como parte da ordem criada. Cada dia é fechado pela mesma fórmula — tarde e manhã — e o quarto dia entrega aos luminares a função de marcar sinais, tempos determinados, dias e anos. O sétimo dia, por sua vez, não recebe a fórmula de tarde e manhã: é abençoado e santificado, e nele Deus descansa da obra. A semana, portanto, não vem do céu como o mês vem da Lua; vem do padrão da criação, e é esse ritmo de sete que depois organiza sábado, anos sabáticos e jubileu.',
          'O jardim de Gênesis 2 acrescenta o trabalho humano dentro desse tempo: cultivar e guardar, nomear, formar família. Não há ainda festa, sacerdote nem calendário escrito — há um mundo habitável com dias contados e um descanso no fim da semana. Ler os sete dias como dias comuns ou como eras longas é debate antigo entre intérpretes; esta revista não decide a questão aqui, porque o fio que ela segue é outro: o texto organiza o tempo antes de organizar o culto.',
        ],
        conexao:
          'Êxodo 20:11 fundamenta o sábado expressamente nos seis dias e no descanso do sétimo: é o próprio texto ligando a semana de Israel à semana da criação.',
        nivel: 1,
        referencias: [
          r('gen', 'Gênesis', 1, 5, 'Gênesis 1:5 — tarde e manhã'),
          r('gen', 'Gênesis', 1, 14, 'Gênesis 1:14 — tempos determinados'),
          r('gen', 'Gênesis', 2, 2, 'Gênesis 2:2–3 — o sétimo dia'),
          r('exo', 'Êxodo', 20, 11, 'Êxodo 20:11 — o sábado e a criação'),
        ],
        ligacao:
          'A exegese de Gênesis 1:14–19 palavra por palavra está na Publicação I desta revista, sem repetir aqui.',
      },
      {
        numero: 2,
        titulo: 'Dilúvio e ciclos naturais',
        textos: 'Gênesis 7–8',
        tempo:
          'Depois do juízo, as estações são garantidas por promessa: semeadura e colheita, frio e calor, verão e inverno, dia e noite não cessarão.',
        paragrafos: [
          'A narrativa do Dilúvio é contada com datas internas precisas — ano, mês e dia da entrada na arca, das águas que prevalecem, do repouso sobre Ararate e da saída. Gênesis 7–8 funciona quase como um diário de bordo: os meses são numerados, e o leitor consegue somar a duração do episódio dentro da própria narrativa. O que o texto não entrega é uma data absoluta no nosso calendário; transformar essas somas em ano a.C. exige pressupostos sobre genealogias e cronologia que variam entre as tradições textuais, como a revista de Genealogias mostra com os três conjuntos separados.',
          'O desfecho é uma promessa sobre o tempo natural: enquanto a terra durar, semeadura e colheita, frio e calor, verão e inverno, dia e noite não cessarão. É a base teológica do ano agrícola que as festas depois celebram — a regularidade das estações não é dada como garantida pela natureza sozinha, mas como compromisso de Deus com Noé e com toda a vida. O arco-íris entra como sinal dessa aliança, não como instrumento de calendário.',
        ],
        conexao:
          'Gênesis 8:22 promete a permanência dos ciclos; ligar essa promessa às colheitas das festas de Êxodo 23 é leitura teológica fundamentada, não afirmação do próprio versículo.',
        nivel: 3,
        referencias: [
          r('gen', 'Gênesis', 7, 11, 'Gênesis 7:11 — a data da entrada'),
          r('gen', 'Gênesis', 8, 22, 'Gênesis 8:22 — as estações não cessarão'),
          r('gen', 'Gênesis', 9, 13, 'Gênesis 9:13 — o arco como sinal'),
        ],
        ligacao:
          'As idades e os anos de Adão a Noé nas três tradições estão no DALET | GENEALOGIAS, sem misturar os conjuntos.',
      },
      {
        numero: 3,
        titulo: 'Aliança com Abraão',
        textos: 'Gênesis 12–17',
        tempo:
          'A promessa é contada em tempo de espera: descendência como as estrelas, quatrocentos anos de peregrinação anunciados e um filho no tempo determinado.',
        paragrafos: [
          'Com Abraão, o tempo da redenção ganha uma direção e uma espera. Deus promete terra, descendência e bênção para todas as famílias da terra, e a descendência é comparada às estrelas do céu — os mesmos luminares do quarto dia viram medida visual da promessa. A aliança é selada com animais partidos e com um anúncio de tempo longo: a descendência peregrinará em terra estranha por quatrocentos anos, número que Êxodo depois registra como 430 anos de permanência no Egito. Os dois números convivem no texto sem que esta revista os harmonize em silêncio; intérpretes debatem se contam períodos diferentes ou arredondamentos.',
          'O nascimento de Isaque é anunciado para um tempo determinado — a palavra é a mesma família de mo’ed, o tempo marcado. Sara ri porque o relógio do corpo dizia outra coisa; o texto insiste que a promessa tem hora marcada por Deus, não pela biologia. A circuncisão, no oitavo dia, entra como sinal da aliança gravado no tempo da vida de cada menino, e é esse sinal que depois marca quem pode comer a Páscoa.',
        ],
        conexao:
          'Gálatas 3:16–17 lê a promessa a Abraão e a sua descendência em relação a Cristo e conta 430 anos até a lei: é o Novo Testamento interpretando o prazo de Gênesis e Êxodo.',
        nivel: 1,
        referencias: [
          r('gen', 'Gênesis', 12, 3, 'Gênesis 12:3 — bênção a todas as famílias'),
          r('gen', 'Gênesis', 15, 5, 'Gênesis 15:5 — como as estrelas'),
          r('gen', 'Gênesis', 15, 13, 'Gênesis 15:13 — quatrocentos anos'),
          r('gen', 'Gênesis', 17, 12, 'Gênesis 17:12 — o oitavo dia'),
          r('exo', 'Êxodo', 12, 40, 'Êxodo 12:40–41 — 430 anos'),
          r('gal', 'Gálatas', 3, 17, 'Gálatas 3:17 — a promessa e a lei'),
        ],
      },
    ],
  },
  {
    id: 'tempos-redencao-exodo',
    numero: '2',
    titulo: 'Êxodo, tempos determinados e calendário sacerdotal',
    abertura:
      'A libertação do Egito reinicia a contagem dos meses e entrega a Israel um ano inteiro de convocações: é aqui que o tempo vira calendário de culto.',
    imagem: {
      src: IMG_EXODO,
      alt: 'Peregrinos de costas no deserto ao entardecer diante do tabernáculo com coluna de fogo e Lua crescente',
      legenda:
        'O povo no deserto diante do tabernáculo — ilustração a partir de Êxodo e Números.',
    },
    etapas: [
      {
        numero: 4,
        titulo: 'Libertação do Egito',
        textos: 'Êxodo 12',
        tempo:
          'Uma noite marca o começo: cordeiro ao entardecer, sangue nas portas, saída apressada e um memorial para todas as gerações.',
        paragrafos: [
          'A Páscoa nasce como noite de juízo e de proteção: no décimo dia do mês separa-se o cordeiro, no décimo quarto ele é morto ao entardecer, o sangue marca as portas e o povo come apressado, de lombos cingidos e bordão na mão. A data é dada em dia do mês — a festa já nasce amarrada ao calendário lunar, na lua cheia do primeiro mês, quando a cevada amadurece na terra de Israel. A libertação não é só um acontecimento; é um acontecimento com data, feito para ser recontado na mesma data, ano após ano, quando os filhos perguntarem o que significa.',
          'O texto também amarra a noite ao tempo da vigília: Deus vela para tirar o povo do Egito, e Israel deve velar nessa noite nas suas gerações. A pressa da saída explica os pães sem fermento, e a memória do acontecimento vira o relógio moral de Israel — o estrangeiro, o órfão e o escravo são tratados à luz do “foste escravo no Egito”, repetido por toda a lei.',
        ],
        conexao:
          '1 Coríntios 5:7 declara expressamente: Cristo, nossa Páscoa, foi sacrificado. É declaração do texto, não semelhança inventada depois.',
        nivel: 1,
        referencias: [
          r('exo', 'Êxodo', 12, 6, 'Êxodo 12:6 — o décimo quarto dia'),
          r('exo', 'Êxodo', 12, 14, 'Êxodo 12:14 — memorial perpétuo'),
          r('exo', 'Êxodo', 12, 42, 'Êxodo 12:42 — noite de vigília'),
          r('1co', '1 Coríntios', 5, 7, '1 Coríntios 5:7 — Cristo, nossa Páscoa'),
        ],
      },
      {
        numero: 5,
        titulo: 'Instituição do calendário religioso',
        textos: 'Êxodo 12:2',
        tempo:
          '“Este mês vos será o princípio dos meses”: a contagem do ano recomeça a partir da libertação, sem apagar a contagem agrícola do outono.',
        paragrafos: [
          'Antes mesmo da saída, Deus reorganiza o ano de Israel: o mês da Páscoa, o mês de Abibe, passa a ser o primeiro dos meses. A identidade do povo passa a contar o tempo a partir da redenção — o ano religioso começa na primavera, com a libertação e a primeira colheita. Isso não apaga a outra contagem, ligada ao outono e ao fim da colheita, que aparece em textos como Êxodo 23:16 e na numeração dos meses do sétimo mês das grandes solenidades de outono. Israel convive com dois começos de ano em registros diferentes, e a tradição judaica posterior mantém essa dupla contagem de forma sistematizada.',
          'Os nomes dos meses que o texto mais antigo usa são poucos e ligados às estações — Abibe, Zive, Etanim, Bul — enquanto os nomes mais conhecidos, como Nisã e Tisri, vêm do período posterior ao exílio, do contato com a Babilônia. Reconhecer isso evita anacronismo: Moisés não chamava o primeiro mês de Nisã, embora seja o mesmo mês. A grade dos doze meses desta revista mostra os dois conjuntos de nomes lado a lado.',
        ],
        conexao:
          'A dupla contagem primavera/outono é reconstrução a partir dos textos que numeram meses a partir da Páscoa e dos que falam da virada do ano no outono; o texto não a explica num versículo só.',
        nivel: 4,
        referencias: [
          r('exo', 'Êxodo', 12, 2, 'Êxodo 12:2 — o princípio dos meses'),
          r('exo', 'Êxodo', 13, 4, 'Êxodo 13:4 — o mês de Abibe'),
          r('exo', 'Êxodo', 23, 16, 'Êxodo 23:16 — a saída do ano'),
          r('1re', '1 Reis', 6, 1, '1 Reis 6:1 — o mês de Zive'),
        ],
      },
      {
        numero: 6,
        titulo: 'Tempos determinados',
        textos: 'Levítico 23',
        tempo:
          'O capítulo das convocações sagradas: sábado semanal e sete solenidades distribuídas entre a primavera e o outono, cada uma no seu tempo marcado.',
        paragrafos: [
          'Levítico 23 é a lista oficial dos mo’adim, os tempos determinados do Senhor: começa pelo sábado semanal e segue com Páscoa e Pães Asmos, Primícias e a contagem até Pentecostes na primavera; depois, no sétimo mês, Trombetas no primeiro dia, Expiação no décimo e Tabernáculos do décimo quinto ao vigésimo segundo. Cada festa tem dia do mês, duração, descanso, ofertas e, em vários casos, um gesto com o corpo — comer ázimos, mover o molho, contar cinquenta dias, afligir a alma, morar em cabanas. O calendário não é informação: é prática.',
          'O capítulo também costura história e agricultura sem separar as duas coisas: a Páscoa lembra o Egito e cai na cevada madura; Pentecostes celebra o trigo e fecha a contagem do Ômer; Tabernáculos lembra as cabanas do deserto justamente quando a colheita termina e o povo poderia esquecer de onde veio. As festas de primavera e de outono formam dois polos do ano, e entre eles o verão é tempo de trabalho e de espera da chuva.',
        ],
        conexao:
          'Colossenses 2:16–17 chama festas, lua nova e sábados de sombra das coisas vindouras, cujo corpo é Cristo: declaração geral do texto, sem detalhar festa por festa.',
        nivel: 1,
        referencias: [
          r('lev', 'Levítico', 23, 2, 'Levítico 23:2 — os tempos determinados'),
          r('lev', 'Levítico', 23, 4, 'Levítico 23:4 — cada um no seu tempo'),
          r('lev', 'Levítico', 23, 15, 'Levítico 23:15–16 — a contagem do Ômer'),
          r('lev', 'Levítico', 23, 42, 'Levítico 23:42–43 — morar em cabanas'),
          r('col', 'Colossenses', 2, 16, 'Colossenses 2:16–17 — sombra e corpo'),
        ],
      },
      {
        numero: 7,
        titulo: 'Calendário sacerdotal',
        textos: 'Números 28–29',
        tempo:
          'O ano inteiro em ofertas: contínuo de manhã e à tarde, sábados, luas novas e cada festa com seus sacrifícios, cereais e libações contados.',
        paragrafos: [
          'Se Levítico 23 diz quando convocar, Números 28–29 diz o que oferecer em cada convocação. O capítulo organiza o tempo em camadas: a oferta contínua de cada manhã e cada tarde, o acréscimo dos sábados, o das luas novas e os sacrifícios próprios de cada festa, com quantidades de animais, farinha, azeite e vinho. O santuário funciona como um relógio nacional — o dia, a semana, o mês e o ano têm todos a sua oferta, e o povo inteiro sabe em que tempo está pelo que sobe no altar.',
          'Esse calendário sacerdotal também mostra o custo do culto: centenas de animais por ano, sustentados pelas ofertas do povo e pelo serviço dos levitas em turnos. Quando o templo cai e os sacrifícios cessam, é esse relógio que para — e é por isso que a restauração das celebrações, séculos depois, começa pelo altar antes de começar pelo templo. O detalhe dos sacrifícios de cada festa tem publicação própria nesta revista e no DALET | SANTUÁRIO, sem repetir aqui.',
        ],
        conexao:
          'Hebreus 10:11 contrasta os sacerdotes que oferecem repetidas vezes os mesmos sacrifícios com a oferta única de Cristo: o texto usa o ritmo diário de Números 28 como fundo da comparação.',
        nivel: 2,
        referencias: [
          r('num', 'Números', 28, 3, 'Números 28:3–4 — a oferta contínua'),
          r('num', 'Números', 28, 11, 'Números 28:11 — as luas novas'),
          r('num', 'Números', 29, 12, 'Números 29:12 — Tabernáculos'),
          r('heb', 'Hebreus', 10, 11, 'Hebreus 10:11 — repetidas vezes'),
        ],
        ligacao:
          'Sacrifícios, sacerdócio e peças do santuário estão no DALET | SANTUÁRIO, ligados daqui sem copiar o conteúdo.',
      },
      {
        numero: 8,
        titulo: 'Tempo, descanso e jubileu',
        textos: 'Levítico 25',
        tempo:
          'O ritmo de sete alarga-se: sétimo dia, sétimo ano para a terra e, depois de sete semanas de anos, o jubileu que devolve terra e liberdade.',
        paragrafos: [
          'Levítico 25 leva a lógica do sábado para a economia inteira. A cada sete anos a terra descansa, sem semeadura nem poda, e o que nasce por si é alimento para todos, inclusive para o estrangeiro e os animais. Depois de sete anos sabáticos — quarenta e nove anos — toca-se a trombeta no Dia da Expiação e proclama-se o jubileu: cada um volta à sua propriedade e à sua família, as dívidas de servidão se encerram e a terra não pode ser vendida para sempre, porque a terra é de Deus e Israel é estrangeiro e peregrino com ele.',
          'Se o jubileu foi praticado regularmente na história de Israel é questão debatida: os textos históricos não registram celebrações claras dele, e os profetas denunciam justamente a acumulação de terras que o jubileu deveria desfazer. A promessa de Isaías 61 de proclamar liberdade aos cativos usa a linguagem do jubileu, e é esse texto que Jesus lê na sinagoga de Nazaré anunciando o ano aceitável do Senhor — conexão que o próprio Evangelho declara cumprida naquele dia, sem que isso transforme o jubileu histórico numa data calculável do ministério.',
        ],
        conexao:
          'Lucas 4:18–21 cita Isaías 61 e declara o cumprimento na leitura de Jesus: declaração explícita do Evangelho sobre o texto de Isaías e sua linguagem de liberdade.',
        nivel: 1,
        referencias: [
          r('lev', 'Levítico', 25, 4, 'Levítico 25:4 — o sábado da terra'),
          r('lev', 'Levítico', 25, 10, 'Levítico 25:10 — o jubileu'),
          r('lev', 'Levítico', 25, 23, 'Levítico 25:23 — a terra é minha'),
          r('isa', 'Isaías', 61, 1, 'Isaías 61:1–2 — liberdade aos cativos'),
          r('luc', 'Lucas', 4, 19, 'Lucas 4:19–21 — o ano aceitável'),
        ],
      },
    ],
  },
];

CAPITULOS.push(
  {
    id: 'tempos-redencao-reinos',
    numero: '3',
    titulo: 'Monarquia, exílio, restauração e Segundo Templo',
    abertura:
      'O calendário atravessa o templo de Salomão, a divisão do reino, o cativeiro sem altar e a reconstrução — e aprende a guardar as festas também longe da terra.',
    imagem: {
      src: IMG_RESTAURACAO,
      alt: 'Jerusalém de pedra sendo reconstruída, povo ouvindo a leitura do rolo e cabanas de ramos ao redor',
      legenda:
        'A restauração das celebrações — ilustração a partir de Esdras e Neemias 8.',
    },
    etapas: [
      {
        numero: 9,
        titulo: 'Tempos e estações na monarquia',
        textos: '1 Reis – 2 Crônicas',
        tempo:
          'Com templo e rei, as festas ganham centro nacional: peregrinações a Jerusalém, turnos sacerdotais e também o risco de mudar o calendário por decisão política.',
        paragrafos: [
          'Na monarquia, o calendário ganha endereço. Salomão dedica o templo no sétimo mês, na festa dos Tabernáculos, e organiza os turnos de sacerdotes e levitas para o serviço contínuo; Davi, antes dele, já tinha ordenado cantores e porteiros por turnos. As três peregrinações anuais levam Israel a Jerusalém, e a Páscoa de Ezequias e a de Josias são contadas como grandes restaurações do culto — inclusive com a Páscoa de Ezequias celebrada no segundo mês, usando a provisão de Números 9 para quem não pôde celebrar no primeiro.',
          'O mesmo período mostra o calendário como instrumento de poder: Jeroboão, ao dividir o reino, institui uma festa no oitavo mês, um mês depois da de Judá, com sacerdotes e altares próprios em Betel e Dã. O texto julga a mudança como invenção do coração do rei. A lição que a narrativa deixa é dupla — o tempo sagrado unifica o povo quando é guardado em comum, e divide quando cada trono marca o seu próprio mês. As datas absolutas dos reis dependem de cronologias reconstruídas e divergentes; os sincronismos entre Israel e Judá são o dado do texto, não um ano a.C. garantido para cada reinado.',
        ],
        conexao:
          '1 Reis 12:32–33 descreve a festa do oitavo mês como instituída por Jeroboão por sua própria conta: o texto declara a origem política da mudança de data.',
        nivel: 1,
        referencias: [
          r('1re', '1 Reis', 8, 2, '1 Reis 8:2 — a dedicação no sétimo mês'),
          r('1re', '1 Reis', 12, 32, '1 Reis 12:32–33 — a festa do oitavo mês'),
          r('2cr', '2 Crônicas', 30, 2, '2 Crônicas 30:2 — a Páscoa no segundo mês'),
          r('2cr', '2 Crônicas', 35, 1, '2 Crônicas 35:1 — a Páscoa de Josias'),
          r('num', 'Números', 9, 10, 'Números 9:10–11 — a segunda Páscoa'),
        ],
        ligacao:
          'Os reis do Norte e do Sul, com durações e divergências entre Reis e Crônicas, estão no DALET | GENEALOGIAS.',
      },
      {
        numero: 10,
        titulo: 'Calendário no exílio',
        textos: 'Ezequiel · Daniel · Salmo 137',
        tempo:
          'Sem templo e sem altar, o tempo passa a ser guardado pela memória, pelo sábado e pela contagem dos anos do cativeiro.',
        paragrafos: [
          'O exílio babilônico quebra o relógio do culto: sem templo, cessam os sacrifícios das festas, e o que resta é a palavra, a oração e o sábado como sinal de identidade em terra estranha. Ezequiel data as suas visões pelos anos do cativeiro de Joaquim — a contagem do tempo passa a ser feita a partir da perda. Daniel, na corte, guarda os tempos de oração três vezes ao dia e recebe visões sobre tempos determinados que o ultrapassam. O Salmo 137 pergunta como cantar o cântico do Senhor em terra estranha, com as harpas penduradas nos salgueiros.',
          'É também no exílio que os nomes babilônicos dos meses entram no uso judaico e que a comunidade aprende a viver o calendário longe da terra e das suas colheitas — experiência que depois sustenta a diáspora por séculos. Jeremias anuncia setenta anos de cativeiro, número que Daniel estuda nos livros e que Crônicas liga ao descanso da terra dos anos sabáticos não guardados. Como esses setenta anos se contam exatamente é debatido entre intérpretes; o texto os apresenta como prazo de Deus, não como conta que o leitor deva fechar com uma data única.',
        ],
        conexao:
          '2 Crônicas 36:21 liga os setenta anos ao cumprimento do sábado da terra de Levítico 25: é o próprio texto conectando exílio e anos sabáticos.',
        nivel: 1,
        referencias: [
          r('eze', 'Ezequiel', 1, 2, 'Ezequiel 1:2 — o ano do cativeiro'),
          r('jer', 'Jeremias', 25, 11, 'Jeremias 25:11–12 — setenta anos'),
          r('dan', 'Daniel', 9, 2, 'Daniel 9:2 — Daniel estuda os setenta anos'),
          r('sal', 'Salmos', 137, 4, 'Salmo 137:4 — como cantar em terra estranha'),
          r('2cr', '2 Crônicas', 36, 21, '2 Crônicas 36:21 — o sábado da terra'),
        ],
      },
      {
        numero: 11,
        titulo: 'Restauração das celebrações',
        textos: 'Esdras · Neemias',
        tempo:
          'O altar é levantado antes do templo, a Páscoa volta a ser comida em Jerusalém e a leitura pública da lei religa o povo ao seu calendário.',
        paragrafos: [
          'O retorno do exílio restaura o tempo sagrado por etapas. Primeiro o altar, com holocaustos de manhã e à tarde e a festa dos Tabernáculos guardada ainda sem templo; depois os alicerces, a interrupção das obras, a conclusão da casa e uma Páscoa comida pelos que voltaram e pelos que se separaram das impurezas das nações. Décadas depois, Neemias reconstrói os muros e Esdras lê a lei diante do povo no primeiro dia do sétimo mês — justamente o dia das Trombetas — e o povo descobre na leitura a ordem de morar em cabanas, que cumpre com grande alegria, como não se fazia desde os dias de Josué, diz o texto.',
          'A restauração também reorganiza quem serve: sacerdotes, levitas, cantores e porteiros voltam aos seus turnos, e as listas de Esdras e Neemias registram nomes e números com divergências entre si, declaradas sem correção silenciosa na revista de Genealogias. O calendário restaurado é o mesmo de Levítico 23, mas agora guardado por uma comunidade pequena sob império estrangeiro — as festas viram também ato de identidade e de esperança.',
        ],
        conexao:
          'Neemias 8:17 afirma que não se fazia assim desde os dias de Josué: é avaliação do próprio texto sobre a restauração dos Tabernáculos.',
        nivel: 1,
        referencias: [
          r('esd', 'Esdras', 3, 4, 'Esdras 3:4 — Tabernáculos sem templo'),
          r('esd', 'Esdras', 6, 19, 'Esdras 6:19–21 — a Páscoa do retorno'),
          r('nee', 'Neemias', 8, 2, 'Neemias 8:2 — a leitura no sétimo mês'),
          r('nee', 'Neemias', 8, 17, 'Neemias 8:17 — cabanas como nos dias de Josué'),
        ],
        ligacao:
          'Os cinco grupos do retorno e a tabela Esdras 2 × Neemias 7 estão no DALET | GENEALOGIAS.',
      },
      {
        numero: 12,
        titulo: 'Calendário no período do Segundo Templo',
        textos: 'Ageu · Zacarias · Malaquias · Ester',
        tempo:
          'Sob persas, gregos e romanos, o calendário é guardado e disputado: novos meses nomeados, Purim instituído e grupos que contam os dias de modo diferente.',
        paragrafos: [
          'Nos séculos do Segundo Templo, o calendário de Levítico 23 continua no centro, mas o ambiente muda: os meses já trazem os nomes de origem babilônica, a festa de Purim é instituída nos dias de Ester para lembrar o livramento na Pérsia e, mais tarde, a Dedicação do templo passa a ser celebrada depois da profanação e purificação nos dias dos macabeus — festa que o Evangelho de João menciona no inverno. Ao mesmo tempo, grupos diferentes disputam a contagem: os manuscritos do Mar Morto guardam um calendário solar de 364 dias, em que as festas caem sempre no mesmo dia da semana, enquanto o templo de Jerusalém segue a contagem lunissolar. Nem todos os judeus do período marcavam a Páscoa no mesmo dia.',
          'Os profetas do retorno, Ageu e Zacarias, datam as suas mensagens pelos anos dos reis persas e chamam o povo a reconstruir; Malaquias denuncia ofertas defeituosas no altar restaurado. A observação da Lua nova e a decisão sobre o mês intercalar, nesse período, são reconstruídas a partir de fontes posteriores — a tradição rabínica descreve testemunhas e sinais de fogo, mas projetar cada detalhe sobre os séculos anteriores é reconstrução histórica, declarada como tal nesta revista e aprofundada na publicação dos calendários da antiguidade.',
        ],
        conexao:
          'Ester 9:27–28 registra a instituição de Purim pelos próprios judeus para as suas gerações: festa nascida na história, fora da lista de Levítico 23, e o texto diz isso.',
        nivel: 1,
        referencias: [
          r('est', 'Ester', 9, 27, 'Ester 9:27–28 — a instituição de Purim'),
          r('age', 'Ageu', 1, 1, 'Ageu 1:1 — datado pelo rei persa'),
          r('zac', 'Zacarias', 8, 19, 'Zacarias 8:19 — jejuns que viram festa'),
          r('mal', 'Malaquias', 1, 8, 'Malaquias 1:8 — ofertas defeituosas'),
          r('joa', 'João', 10, 22, 'João 10:22 — a festa da Dedicação'),
        ],
      },
    ],
  },
  {
    id: 'tempos-redencao-cristo',
    numero: '4',
    titulo: 'Jesus, Pentecostes, tempos proféticos e nova criação',
    abertura:
      'As festas no ministério de Jesus, a morte e a ressurreição na semana da Páscoa, o Espírito em Pentecostes e o fim da história sem calendário inventado.',
    imagem: {
      src: IMG_NOVA_CRIACAO,
      alt: 'Cidade celestial luminosa, rio cristalino e árvore da vida com frutos dourados, povo caminhando para a luz',
      legenda:
        'A nova criação — ilustração a partir de Apocalipse 21–22, sem Sol nem Lua.',
    },
    etapas: [
      {
        numero: 13,
        titulo: 'Festas no ministério de Jesus',
        textos: 'Mateus · Marcos · Lucas · João',
        tempo:
          'Jesus sobe às festas como peregrino de Israel: Páscoas, Tabernáculos e Dedicação marcam o ritmo e o cenário dos seus ensinos.',
        paragrafos: [
          'Os Evangelhos colocam Jesus dentro do calendário de Israel, não fora dele. Lucas conta a Páscoa dos doze anos em Jerusalém; João organiza boa parte do ministério pelas festas — uma Páscoa no começo, uma festa não nomeada, Tabernáculos no meio, a Dedicação no inverno e a última Páscoa no fim. É durante Tabernáculos que Jesus fala da água viva e da luz do mundo, imagens ligadas aos ritos de água e de luz da festa no templo; é na Dedicação que ele se apresenta como o consagrado e enviado do Pai. O cenário festivo não é enfeite: é o pano de fundo que os ouvintes conheciam de cor.',
          'Ao mesmo tempo, Jesus relativiza o calendário quando ele vira peso sobre as pessoas: cura no sábado, colhe espigas com os discípulos e declara que o sábado foi feito por causa do homem, e que o Filho do homem é senhor também do sábado. Quantas Páscoas houve no ministério e quanto ele durou são reconstruções a partir de João e dos sinóticos, com hipóteses diferentes entre estudiosos; a cronologia comparativa dos quatro Evangelhos tem publicação própria nesta revista, com os limites declarados.',
        ],
        conexao:
          'João 7:37–38 liga a água viva ao último dia da festa dos Tabernáculos no próprio texto; a relação com o rito de água do templo é contexto histórico reconstruído.',
        nivel: 2,
        referencias: [
          r('luc', 'Lucas', 2, 41, 'Lucas 2:41–42 — a Páscoa dos doze anos'),
          r('joa', 'João', 2, 13, 'João 2:13 — a Páscoa em Jerusalém'),
          r('joa', 'João', 7, 37, 'João 7:37–38 — água viva na festa'),
          r('mar', 'Marcos', 2, 27, 'Marcos 2:27–28 — senhor do sábado'),
        ],
      },
      {
        numero: 14,
        titulo: 'Morte e ressurreição de Cristo',
        textos: 'Lucas 22–24 · João 12–20 · 1 Coríntios 15',
        tempo:
          'A última ceia, a cruz e o túmulo vazio acontecem na semana da Páscoa e dos Pães Asmos, e a ressurreição no primeiro dia da semana.',
        paragrafos: [
          'A paixão acontece dentro da maior festa do ano. Jesus come a última ceia com os discípulos em ambiente pascal, é preso à noite, crucificado no dia da preparação e sepultado antes do sábado; as mulheres descansam no sábado, segundo o mandamento, e encontram o túmulo vazio no primeiro dia da semana, ainda de madrugada. Paulo resume a tradição recebida com a mesma marca de tempo: Cristo morreu, foi sepultado e ressuscitou ao terceiro dia, segundo as Escrituras — e chama o ressuscitado de primícias dos que dormem, usando a linguagem da primeira colheita de Levítico 23.',
          'A relação exata entre a última ceia, o dia da morte e o calendário da Páscoa é debatida desde cedo, porque João e os sinóticos apresentam a sequência com ênfases diferentes — João chama o dia da crucificação de preparação da Páscoa, e os sinóticos apresentam a ceia como refeição pascal. As hipóteses acadêmicas e os limites das reconstruções são tratados na publicação do calendário no ministério; aqui fica o dado comum aos quatro Evangelhos: morte e ressurreição acontecem na festa da libertação, e o primeiro dia da semana ganha, a partir daí, um peso novo na vida da comunidade.',
        ],
        conexao:
          '1 Coríntios 15:20 chama Cristo ressuscitado de primícias dos que dormem: correspondência tipológica declarada por Paulo com a linguagem de Levítico 23.',
        nivel: 3,
        referencias: [
          r('luc', 'Lucas', 22, 15, 'Lucas 22:15 — comer esta Páscoa'),
          r('joa', 'João', 19, 14, 'João 19:14 — a preparação da Páscoa'),
          r('luc', 'Lucas', 23, 56, 'Lucas 23:56 — descanso no sábado'),
          r('luc', 'Lucas', 24, 1, 'Lucas 24:1 — o primeiro dia da semana'),
          r('1co', '1 Coríntios', 15, 20, '1 Coríntios 15:20 — as primícias'),
        ],
      },
      {
        numero: 15,
        titulo: 'Pentecostes',
        textos: 'Atos 2 · Levítico 23',
        tempo:
          'Cinquenta dias depois das primícias, na festa da colheita do trigo, o Espírito é derramado sobre discípulos reunidos em Jerusalém.',
        paragrafos: [
          'Atos 2 abre com a data: cumprindo-se o dia de Pentecostes, estavam todos reunidos no mesmo lugar. A festa que fechava a contagem do Ômer e celebrava a colheita do trigo, com peregrinos de muitas nações em Jerusalém, torna-se o cenário do derramamento do Espírito, do discurso de Pedro citando Joel e do batismo de cerca de três mil pessoas. A multidão de línguas na festa das colheitas é apresentada por Lucas como sinal para as nações — o mesmo horizonte da promessa a Abraão de bênção para todas as famílias da terra.',
          'A ligação entre Pentecostes e a entrega da lei no Sinai é uma conexão interpretativa antiga da tradição judaica e cristã: Êxodo situa a chegada ao Sinai no terceiro mês, e a contagem de cinquenta dias aproxima os dois acontecimentos, mas Levítico 23 não declara a festa como aniversário do Sinai, nem Atos 2 faz essa afirmação. Esta revista apresenta a conexão com o seu nível de evidência, sem promovê-la a declaração do texto.',
        ],
        conexao:
          'Atos 2:16–21 cita Joel 2 como cumprimento do derramamento do Espírito: declaração explícita de Pedro no texto. A ligação Sinai–Pentecostes é interpretação posterior, nível 4.',
        nivel: 1,
        referencias: [
          r('ato', 'Atos', 2, 1, 'Atos 2:1 — o dia de Pentecostes'),
          r('ato', 'Atos', 2, 16, 'Atos 2:16–17 — isto é o que foi dito por Joel'),
          r('lev', 'Levítico', 23, 16, 'Levítico 23:16 — cinquenta dias'),
          r('exo', 'Êxodo', 19, 1, 'Êxodo 19:1 — o terceiro mês no Sinai'),
        ],
      },
      {
        numero: 16,
        titulo: 'Comunidade cristã apostólica',
        textos: 'Atos · 1 Coríntios · Colossenses · Gálatas',
        tempo:
          'A igreja nascente vive entre o sábado e o primeiro dia, guarda festas como memória e aprende a não fazer do calendário condição de salvação.',
        paragrafos: [
          'A comunidade apostólica nasce dentro do calendário judaico e vai, aos poucos, marcando o seu próprio ritmo. Os discípulos frequentam o templo e as sinagogas, Paulo procura celebrar a Páscoa e Pentecostes em Jerusalém quando pode e, ao mesmo tempo, as igrejas de origem gentílica se reúnem no primeiro dia da semana para partir o pão e fazer coletas. O dia da ressurreição passa a estruturar a semana cristã sem que o Novo Testamento traga um mandamento de transferência do sábado — o processo é histórico e gradual, e apresentá-lo como decreto de um versículo só seria forçar o texto.',
          'Nas cartas, o calendário vira questão de liberdade e de consciência: Colossenses manda não julgar ninguém por festa, lua nova ou sábado, chamando-os de sombra; Gálatas repreende a observância de dias, meses, tempos e anos como caminho de justificação; Romanos 14 deixa a estima de um dia acima de outro à convicção de cada um diante do Senhor. O centro desloca-se da data para a pessoa: o tempo continua sendo dom de Deus, mas nenhuma festa é apresentada como condição para pertencer a Cristo.',
        ],
        conexao:
          'Colossenses 2:16–17 e Gálatas 4:10–11 tratam diretamente da relação da igreja com o calendário: declarações explícitas das cartas, cada uma no seu contexto de debate.',
        nivel: 1,
        referencias: [
          r('ato', 'Atos', 20, 7, 'Atos 20:7 — o primeiro dia da semana'),
          r('1co', '1 Coríntios', 16, 2, '1 Coríntios 16:2 — a coleta no primeiro dia'),
          r('col', 'Colossenses', 2, 16, 'Colossenses 2:16 — ninguém vos julgue'),
          r('gal', 'Gálatas', 4, 10, 'Gálatas 4:10–11 — dias, meses, tempos e anos'),
          r('rom', 'Romanos', 14, 5, 'Romanos 14:5 — um dia acima de outro'),
        ],
      },
      {
        numero: 17,
        titulo: 'Tempos proféticos',
        textos: 'Daniel 7–12 · Mateus 24 · 2 Pedro 3',
        tempo:
          'A Escritura fala de tempos determinados por Deus para o juízo e a restauração, sem entregar ao leitor um calendário de datas futuras.',
        paragrafos: [
          'Daniel recebe números de tempo — setenta semanas, tempo, tempos e metade de um tempo, 1.290 e 1.335 dias — e ouve que as palavras estão seladas até o tempo do fim. Jesus, falando do fim, declara que daquele dia e hora ninguém sabe, nem os anjos, e troca a curiosidade por vigilância: as parábolas do tempo final pedem servos acordados, não calculistas de data. Pedro acrescenta que para o Senhor um dia é como mil anos, e que a aparente demora é paciência que dá lugar ao arrependimento.',
          'As escolas de interpretação — preterista, futurista, historicista e idealista — leem esses tempos de modos diferentes, e a publicação de Daniel desta revista apresenta os métodos lado a lado. O que nenhuma leitura fiel pode fazer é transformar símbolo em data marcada: a história da igreja registra muitos calendários do fim que passaram, e o texto permanece. Tempos proféticos, nesta revista, são estudados como palavra de Deus sobre o seu governo do tempo, não como tabela de eventos futuros.',
        ],
        conexao:
          'Mateus 24:36 declara que o dia e a hora são desconhecidos: é o próprio texto limitando qualquer calendário profético de datas.',
        nivel: 1,
        referencias: [
          r('dan', 'Daniel', 9, 24, 'Daniel 9:24 — setenta semanas'),
          r('dan', 'Daniel', 12, 12, 'Daniel 12:12 — 1.335 dias'),
          r('mat', 'Mateus', 24, 36, 'Mateus 24:36 — ninguém sabe o dia e a hora'),
          r('2pe', '2 Pedro', 3, 8, '2 Pedro 3:8–9 — um dia como mil anos'),
        ],
      },
      {
        numero: 18,
        titulo: 'Nova criação',
        textos: 'Apocalipse 21–22 · Isaías 65–66',
        tempo:
          'O fim da história não é o fim do tempo, mas a sua cura: nova terra, cidade sem noite e a árvore da vida dando fruto mês a mês.',
        paragrafos: [
          'A última etapa fecha o arco aberto na primeira. Apocalipse vê novo céu e nova terra, a cidade santa descendo, Deus habitando com os homens e enxugando toda lágrima; não há mais morte, nem pranto, nem dor. A cidade não precisa de Sol nem de Lua, porque a glória de Deus a ilumina e o Cordeiro é a sua lâmpada; as portas não se fecham de dia, porque ali não há noite. É a consumação do quarto dia: os luminares que marcavam tempos determinados cedem o lugar à presença imediata de Deus, sem que o texto afirme a extinção dos astros — afirma a ausência da necessidade deles para iluminar a cidade.',
          'E o tempo, curado, continua tendo ritmo: o rio da água da vida corre da cidade, e a árvore da vida dá o seu fruto de mês em mês, com folhas para a cura das nações. Isaías já tinha falado de novos céus e nova terra em que, de lua nova em lua nova e de sábado em sábado, toda a carne virá adorar. A história que começou com tarde e manhã termina sem noite — e o descanso do sétimo dia, prometido desde a criação, é apresentado em Hebreus como ainda aberto para o povo de Deus.',
        ],
        conexao:
          'Apocalipse 22:2 fala do fruto mês a mês e Isaías 66:23 de lua nova em lua nova: o texto final mantém linguagem de calendário dentro da nova criação.',
        nivel: 2,
        referencias: [
          r('apo', 'Apocalipse', 21, 3, 'Apocalipse 21:3–4 — Deus com os homens'),
          r('apo', 'Apocalipse', 21, 23, 'Apocalipse 21:23 — sem necessidade de Sol'),
          r('apo', 'Apocalipse', 22, 2, 'Apocalipse 22:2 — fruto de mês em mês'),
          r('isa', 'Isaías', 66, 23, 'Isaías 66:23 — de lua nova em lua nova'),
          r('heb', 'Hebreus', 4, 9, 'Hebreus 4:9 — resta um descanso'),
        ],
      },
    ],
  },
);

function EtapaArtigo({
  etapa,
  hostBridge,
}: {
  etapa: Etapa;
  hostBridge: CalendarHostBridge;
}) {
  return (
    <article
      id={`tempos-redencao-etapa-${etapa.numero}`}
      className="scroll-mt-20 border-t border-[#E5E3DC] pt-5 first:border-t-0 first:pt-0 dark:border-[#323B36]"
    >
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-serif text-[26px] font-semibold tabular-nums leading-none text-[#A6843E] dark:text-[#DFB85C]">
          {String(etapa.numero).padStart(2, '0')}
        </span>
        <h4 className="min-w-0 font-serif text-[21px] font-semibold leading-snug text-[#1E241C] dark:text-[#F0EDE4] sm:text-[24px]">
          {etapa.titulo}
        </h4>
        <span className="text-xs font-bold uppercase tracking-[0.12em] text-[#8A6D2F] dark:text-[#DFB85C]">
          {etapa.textos}
        </span>
      </div>
      <p className="mt-2.5 rounded-xl border border-[#C69B3A]/50 bg-[#FFF8E8] px-4 py-3 text-sm font-semibold leading-relaxed text-[#5C4A1E] dark:bg-[#2A2110] dark:text-[#E8DFC8]">
        O tempo nesta etapa: {etapa.tempo}
      </p>
      {etapa.paragrafos.map((paragrafo) => (
        <p
          key={paragrafo.slice(0, 48)}
          className="mt-3 text-[15px] leading-[1.75] text-[#33382F] dark:text-[#D8DCD4]"
        >
          {paragrafo}
        </p>
      ))}
      <div className="mt-3.5 flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <SeloEvidencia nivel={etapa.nivel} />
          <p className="min-w-0 flex-1 text-sm leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">
            {etapa.conexao}
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {etapa.referencias.map((referencia) => (
            <Ref
              key={`${referencia.bookId}-${referencia.chapter}-${referencia.verse}-${referencia.rotulo}`}
              hostBridge={hostBridge}
              referencia={referencia}
              contexto={`Tempo na redenção — ${etapa.titulo}`}
            />
          ))}
        </div>
        {etapa.ligacao ? (
          <p className="text-xs leading-relaxed text-[#6B6F66] dark:text-[#9AA39C]">
            {etapa.ligacao}
          </p>
        ) : null}
      </div>
    </article>
  );
}

export function TempoRedencao({
  hostBridge,
}: {
  hostBridge: CalendarHostBridge;
}) {
  const irParaEtapa = (numero: number) => {
    document
      .getElementById(`tempos-redencao-etapa-${numero}`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-5">
      <section className="overflow-hidden rounded-2xl border border-[#3A2E18] bg-[#14100A] p-5 sm:p-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#DFB85C]">
          Publicação III · cronologia navegável
        </p>
        <h3 className="mt-1 font-serif text-[26px] font-semibold leading-tight text-[#F5EBD0] sm:text-[32px]">
          Do princípio ao fim: dezoito etapas do tempo de Deus
        </h3>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#C9B98F]">
          Da organização do tempo na criação à nova criação, cada etapa ligada
          aos textos bíblicos, com o selo de evidência nas conexões. Data
          absoluta nunca aparece como certeza quando depende de pressupostos;
          tradição e reconstrução são declaradas como tais, e divergência não
          sofre correção silenciosa. Toque numa etapa para ir direto a ela — e
          volte com o botão de retorno ao ponto de leitura.
        </p>
        <ol
          className="mt-4 grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-6"
          aria-label="As dezoito etapas"
        >
          {CAPITULOS.flatMap((capitulo) => capitulo.etapas).map((etapa) => (
            <li key={etapa.numero} className="min-w-0">
              <button
                type="button"
                onClick={() => irParaEtapa(etapa.numero)}
                className="flex min-h-[44px] w-full cursor-pointer items-baseline gap-2 rounded-xl border border-white/15 px-2.5 py-2 text-left transition-colors hover:border-[#C69B3A]/70"
              >
                <span className="font-serif text-[15px] font-semibold tabular-nums text-[#DFB85C]">
                  {String(etapa.numero).padStart(2, '0')}
                </span>
                <span className="min-w-0 text-xs font-semibold leading-snug text-[#E8DFC8]">
                  {etapa.titulo}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </section>

      {CAPITULOS.map((capitulo) => (
        <section
          key={capitulo.id}
          id={capitulo.id}
          aria-labelledby={`${capitulo.id}-titulo`}
          className="scroll-mt-20 overflow-hidden rounded-2xl border border-[#E5E3DC] bg-white dark:border-[#323B36] dark:bg-[#1D2320]"
        >
          <header className="border-b border-[#3A2E18] bg-[#14100A] p-5 sm:p-6">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#DFB85C]">
              Publicação III · capítulo {capitulo.numero}
            </p>
            <h3
              id={`${capitulo.id}-titulo`}
              className="mt-1 font-serif text-[24px] font-semibold leading-tight text-[#F5EBD0] sm:text-[30px]"
            >
              {capitulo.titulo}
            </h3>
            <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-[#C9B98F]">
              {capitulo.abertura}
            </p>
          </header>
          <div className="space-y-6 p-5 sm:p-6">
            <Figura {...capitulo.imagem} />
            {capitulo.etapas.map((etapa) => (
              <EtapaArtigo
                key={etapa.numero}
                etapa={etapa}
                hostBridge={hostBridge}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
