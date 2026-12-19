import type { ReactNode } from 'react';
import type { GenealogyHostBridge } from './contracts';
import {
  BlocoArtigo,
  Figura,
  Ref,
  r,
  type Referencia,
  type SecaoArtigo,
} from './RevistaGenealogiasUi';
import IMG_PROMESSA from '../../assets/images/genealogias/promessa-descendencia-abraao.webp';
import IMG_REBENTO from '../../assets/images/genealogias/rebento-jesse-belem.webp';

/**
 * DALET | GENEALOGIAS, lote 8 (19 dez 2026): Publicação VII —
 * genealogia e profecias messiânicas. Cada promessa é lida
 * primeiro no contexto dela; a ligação com Jesus é declarada
 * como leitura do Novo Testamento e interpretação cristã, sem
 * apagar debates de tradução, alcance imediato ou sentido
 * coletivo/singular. Referências abrem a janela flutuante já
 * existente. Sem tocar no core e sem repetir as genealogias
 * nome por nome da Publicação VI.
 */

interface EloPromessa {
  titulo: string;
  texto: string;
  referencia: Referencia;
}

const ELOS: EloPromessa[] = [
  {
    titulo: 'Descendência da mulher',
    texto: 'A primeira palavra de esperança aparece dentro do juízo no jardim.',
    referencia: r('gen', 'Gênesis', 3, 15, 'Gn 3:15'),
  },
  {
    titulo: 'Descendência de Abraão',
    texto: 'A bênção ganha uma família e alcança todas as famílias da terra.',
    referencia: r('gen', 'Gênesis', 12, 3, 'Gn 12:3'),
  },
  {
    titulo: 'Tribo de Judá',
    texto: 'Entre os filhos de Jacó, o cetro é associado a Judá.',
    referencia: r('gen', 'Gênesis', 49, 10, 'Gn 49:10'),
  },
  {
    titulo: 'Casa de Davi',
    texto: 'A promessa se concentra numa casa e num trono duradouro.',
    referencia: r('2sa', '2 Samuel', 7, 16, '2Sm 7:16'),
  },
  {
    titulo: 'Raiz e rebento de Jessé',
    texto: 'Quando a árvore parece cortada, um ramo novo é anunciado.',
    referencia: r('isa', 'Isaías', 11, 1, 'Is 11:1'),
  },
  {
    titulo: 'Belém',
    texto: 'A cidade pequena de Davi volta ao centro da esperança.',
    referencia: r('miq', 'Miquéias', 5, 2, 'Mq 5:2'),
  },
  {
    titulo: 'Filho de Davi e de Abraão',
    texto: 'Mateus abre a genealogia de Jesus reunindo as duas promessas.',
    referencia: r('mat', 'Mateus', 1, 1, 'Mt 1:1'),
  },
  {
    titulo: 'Último Adão',
    texto: 'Paulo apresenta Cristo como cabeça de uma nova humanidade.',
    referencia: r('1co', '1 Coríntios', 15, 45, '1Co 15:45'),
  },
];

const MULHER_ABRAAO: SecaoArtigo[] = [
  {
    titulo: 'Gênesis 3:15: inimizade, descendência e cabeça ferida',
    selo: 'Texto bíblico e interpretação declarada',
    paragrafos: [
      'A primeira promessa não surge num discurso de esperança isolado, mas na sentença contra a serpente depois da queda: Deus põe inimizade entre a serpente e a mulher e entre as respectivas descendências; a descendência da mulher fere a cabeça da serpente, e esta fere o calcanhar daquela. O texto fala em conflito prolongado dentro da história humana, não entrega ainda nome, data ou genealogia detalhada. Eva recebe o nome de “mãe de todos os viventes” logo depois, e a narrativa segue para Caim, Abel e Sete — a promessa terá de atravessar gerações marcadas por violência e morte.',
      'A leitura cristã tradicional chama Gênesis 3:15 de protoevangelho, o primeiro anúncio do evangelho, e vê o descendente vitorioso culminando em Cristo. Essa é uma interpretação teológica posterior, não uma informação que o versículo, sozinho, explicite com o nome de Jesus. Também há debate gramatical e literário: “descendência” pode funcionar como coletivo — a humanidade em conflito com o mal — sem excluir uma culminação singular. Paulo fala de Cristo nascido de mulher e de Deus esmagando Satanás debaixo dos pés dos crentes; a revista apresenta essa ligação como leitura do Novo Testamento, sem transformar debate em certeza fingida.',
    ],
    referencias: [
      r('gen', 'Gênesis', 3, 15, 'Gn 3:15'),
      r('gen', 'Gênesis', 3, 20, 'Gn 3:20'),
      r('gal', 'Gálatas', 4, 4, 'Gl 4:4'),
      r('rom', 'Romanos', 16, 20, 'Rm 16:20'),
    ],
  },
  {
    titulo: 'Gênesis 12:1–3: uma família para abençoar todas as famílias',
    selo: 'Texto bíblico',
    paragrafos: [
      'Com Abraão, a promessa ganha endereço genealógico. Deus manda Abrão sair da terra, da parentela e da casa do pai, prometendo fazer dele uma grande nação, abençoá-lo, engrandecer-lhe o nome e abençoar nele todas as famílias da terra. O movimento é paradoxal: a bênção universal passa por uma separação particular. Genealogia, aqui, não é orgulho de sangue; é o caminho concreto pelo qual Deus anuncia alcançar quem está fora da família escolhida.',
      'O restante de Gênesis mostra o custo dessa promessa: Sara é estéril, Abraão envelhece, Ismael nasce por Agar e Isaque só chega quando a geração seguinte parece impossível. Por isso a descendência de Abraão nunca é apresentada como conquista natural do patriarca. No Novo Testamento, Paulo lê a promessa como evangelho anunciado antes a Abraão e discute a palavra “descendência” em relação a Cristo, sem apagar que o próprio Gênesis também fala de uma descendência numerosa como as estrelas e de muitas nações.',
    ],
    referencias: [
      r('gen', 'Gênesis', 12, 1, 'Gn 12:1'),
      r('gen', 'Gênesis', 12, 2, 'Gn 12:2'),
      r('gen', 'Gênesis', 12, 3, 'Gn 12:3'),
      r('gen', 'Gênesis', 15, 5, 'Gn 15:5'),
      r('gal', 'Gálatas', 3, 8, 'Gl 3:8'),
      r('gal', 'Gálatas', 3, 16, 'Gl 3:16'),
    ],
  },
  {
    titulo: 'Gênesis 17: aliança, Sara, Isaque e reis na descendência',
    selo: 'Texto bíblico',
    paragrafos: [
      'Em Gênesis 17 a promessa vira aliança nomeada e sinal no corpo. Abrão passa a Abraão, “pai de multidão de nações”; Sarai passa a Sara, mãe de nações e de reis de povos. A circuncisão marca a casa inteira, incluindo servos nascidos ou comprados, o que mostra que pertencer à casa da aliança já era mais amplo do que descendência biológica direta. Ao mesmo tempo, Deus distingue Ismael, também abençoado e feito grande nação, de Isaque, filho de Sara, com quem a aliança é estabelecida.',
      'Esse capítulo impede duas simplificações. Primeiro, a linhagem da promessa não coincide simplesmente com o filho mais velho: Ismael é filho de Abraão, mas a linha de Isaque é a escolhida para carregar a aliança. Segundo, “reis sairão de ti” coloca a futura monarquia dentro do horizonte da promessa muito antes de Davi, mas ainda sem dizer qual tribo ou qual casa reinará. A genealogia vai estreitando o caminho por etapas; cada etapa precisa ser lida no seu momento.',
    ],
    referencias: [
      r('gen', 'Gênesis', 17, 5, 'Gn 17:5'),
      r('gen', 'Gênesis', 17, 6, 'Gn 17:6'),
      r('gen', 'Gênesis', 17, 10, 'Gn 17:10'),
      r('gen', 'Gênesis', 17, 16, 'Gn 17:16'),
      r('gen', 'Gênesis', 17, 20, 'Gn 17:20'),
      r('gen', 'Gênesis', 17, 21, 'Gn 17:21'),
    ],
  },
  {
    titulo: 'Gênesis 22:18: depois do monte, bênção para as nações',
    selo: 'Texto bíblico e interpretação declarada',
    paragrafos: [
      'Depois da prova no monte Moriá, o anjo reafirma a promessa com juramento: a descendência de Abraão será multiplicada como estrelas e areia, possuirá a porta dos inimigos e nela serão benditas todas as nações da terra, “porquanto obedeceste à minha voz”. O texto liga bênção, obediência e descendência sem transformar Abraão em dono da promessa. Isaque, o filho devolvido, continua sendo o elo seguinte da genealogia.',
      'Hebreus lê o episódio como fé na ressurreição: Abraão considerou que Deus podia levantar Isaque dentre os mortos e, em figura, o recebeu de volta. A tradição cristã também enxerga no cordeiro providenciado uma antecipação do sacrifício de Cristo. São leituras teológicas declaradas; o relato de Gênesis, em si, concentra-se na prova de Abraão, na provisão de Deus e na reafirmação da descendência. Manter as camadas separadas protege tanto o texto antigo quanto a interpretação posterior.',
    ],
    referencias: [
      r('gen', 'Gênesis', 22, 17, 'Gn 22:17'),
      r('gen', 'Gênesis', 22, 18, 'Gn 22:18'),
      r('gen', 'Gênesis', 22, 13, 'Gn 22:13'),
      r('heb', 'Hebreus', 11, 19, 'Hb 11:19'),
      r('gal', 'Gálatas', 3, 16, 'Gl 3:16'),
    ],
  },
];

const JUDA_DAVI: SecaoArtigo[] = [
  {
    titulo: 'Gênesis 49:10: o cetro de Judá e a palavra debatida',
    selo: 'Texto bíblico · tradução debatida',
    paragrafos: [
      'Nas bênçãos finais de Jacó, Judá recebe linguagem de leão, louvor dos irmãos e governo: “O cetro não se apartará de Judá, nem o bastão de comando dentre seus pés, até que venha Siló; e a ele se congregarão os povos”, na forma tradicional de muitas traduções. Judá não é o primogênito — Rúben, Simeão e Levi vêm antes —, mas a história dele com Tamar e Perez já o colocou no caminho da linhagem que Mateus seguirá até Davi e Jesus.',
      'A palavra traduzida “Siló” é debatida: pode ser nome, título, “aquele a quem pertence” ou leitura ligada a tributo e obediência dos povos, conforme a vocalização e a tradição textual adotadas. Esta publicação não fecha o debate como se fosse simples. O que o contexto sustenta com clareza é a associação duradoura de Judá com cetro, comando e reunião de povos; Hebreus afirma que Jesus procede de Judá, e Apocalipse o chama Leão da tribo de Judá. A ligação messiânica é, portanto, leitura canônica posterior sobre uma bênção tribal antiga.',
    ],
    referencias: [
      r('gen', 'Gênesis', 49, 8, 'Gn 49:8'),
      r('gen', 'Gênesis', 49, 9, 'Gn 49:9'),
      r('gen', 'Gênesis', 49, 10, 'Gn 49:10'),
      r('heb', 'Hebreus', 7, 14, 'Hb 7:14'),
      r('apo', 'Apocalipse', 5, 5, 'Ap 5:5'),
    ],
  },
  {
    titulo: 'Números 24:17: estrela e cetro na boca de Balaão',
    selo: 'Texto bíblico e interpretação declarada',
    paragrafos: [
      'Balaão, contratado para amaldiçoar Israel, termina anunciando um futuro governante: “Uma estrela procederá de Jacó, e um cetro subirá de Israel”, que ferirá Moabe e os filhos de Sete. No contexto imediato, o oráculo fala de vitória de Israel sobre vizinhos e pode mirar primeiro a monarquia que surgiria séculos depois, especialmente Davi, vencedor de Moabe e Edom. Estrela e cetro são imagens régias, não um mapa astronômico detalhado.',
      'A leitura messiânica posterior ligou a estrela de Balaão à estrela vista pelos magos e o cetro ao rei descendente de Jacó. Mateus não cita Números 24:17 diretamente, por isso a relação deve ser apresentada como associação interpretativa, não como citação explícita do evangelista. Também é honesto lembrar o uso posterior do texto em movimentos messiânicos judaicos: a imagem era forte justamente porque prometia um rei vindo de Israel em tempos de domínio estrangeiro.',
    ],
    referencias: [
      r('num', 'Números', 24, 17, 'Nm 24:17'),
      r('num', 'Números', 24, 18, 'Nm 24:18'),
      r('2sa', '2 Samuel', 8, 2, '2Sm 8:2'),
      r('mat', 'Mateus', 2, 2, 'Mt 2:2'),
    ],
  },
  {
    titulo: '2 Samuel 7: casa, filho e trono para sempre',
    selo: 'Texto bíblico',
    paragrafos: [
      'Davi quer construir uma casa para Deus; Natã volta com a inversão: Deus fará uma casa para Davi. O descendente que sair das entranhas do rei edificará casa ao nome do Senhor, e Deus estabelecerá o trono do reino dele para sempre. A promessa tem um horizonte imediato em Salomão, que constrói o templo, mas a linguagem de duração ultrapassa um reinado só. Se o filho pecar, será corrigido com vara de homens, sem que a misericórdia seja retirada como foi de Saul.',
      'A genealogia real mostra por que a promessa é tensa: Salomão divide o coração, Roboão perde dez tribos, reis de Judá oscilam entre reforma e idolatria, Atalia quase apaga a casa, Jeconias é deportado e Zedequias vê o fim do trono em Jerusalém. “Para sempre” não significou ausência de juízo nem continuidade política sem interrupção. Lucas retoma a promessa no anúncio a Maria — Deus dará a Jesus o trono de Davi, seu pai — e Pedro, em Atos, liga a ressurreição ao juramento feito a Davi. A leitura cristã vê cumprimento além de Salomão, sem apagar Salomão do contexto.',
    ],
    referencias: [
      r('2sa', '2 Samuel', 7, 12, '2Sm 7:12'),
      r('2sa', '2 Samuel', 7, 13, '2Sm 7:13'),
      r('2sa', '2 Samuel', 7, 14, '2Sm 7:14'),
      r('2sa', '2 Samuel', 7, 16, '2Sm 7:16'),
      r('luc', 'Lucas', 1, 32, 'Lc 1:32'),
      r('ato', 'Atos', 2, 30, 'At 2:30'),
    ],
  },
  {
    titulo: 'Salmo 89: aliança cantada depois da humilhação',
    selo: 'Texto bíblico',
    paragrafos: [
      'O Salmo 89 começa celebrando a aliança com Davi: descendência estabelecida para sempre, trono como os dias do céu, favor e fidelidade que não falham. Se os filhos abandonarem a lei, serão punidos, mas Deus não violará a aliança nem alterará o que saiu dos lábios dele. É a promessa de 2 Samuel 7 transformada em cântico público, com juramento solene pela santidade de Deus.',
      'Então o salmo vira lamento: o ungido foi rejeitado, a coroa profanada no pó, os muros quebrados e os inimigos exaltados. A pergunta “até quando?” nasce da distância entre promessa e história. Essa tensão é essencial para ler a genealogia de Jesus sem triunfalismo barato: entre Davi e Cristo há exílio, silêncio político e uma casa real sem trono. A esperança messiânica não nega a ruína; ela insiste que a última palavra sobre a casa de Davi não é a ruína.',
    ],
    referencias: [
      r('sal', 'Salmos', 89, 3, 'Sl 89:3'),
      r('sal', 'Salmos', 89, 4, 'Sl 89:4'),
      r('sal', 'Salmos', 89, 30, 'Sl 89:30'),
      r('sal', 'Salmos', 89, 34, 'Sl 89:34'),
      r('sal', 'Salmos', 89, 39, 'Sl 89:39'),
      r('sal', 'Salmos', 89, 46, 'Sl 89:46'),
    ],
  },
  {
    titulo: 'Isaías 11:1: rebento do tronco de Jessé',
    selo: 'Texto bíblico',
    paragrafos: [
      'Isaías não diz “do palácio de Salomão”, mas “do tronco de Jessé”: a imagem é de árvore cortada, casa reduzida à raiz, e um rebento que brota onde parecia restar só toco. Jessé é o pai de Davi, de Belém; voltar a ele é voltar antes da glória do reino, à origem humilde da casa. Sobre esse ramo repousa o Espírito do Senhor — sabedoria, entendimento, conselho, fortaleza, conhecimento e temor do Senhor — e o governo dele é descrito por justiça aos pobres e mansos, não por propaganda de poder.',
      'O capítulo amplia o retrato para uma criação reconciliada, em que lobo e cordeiro habitam juntos e a terra se enche do conhecimento do Senhor. Paulo cita Isaías 11:10 para falar da raiz de Jessé como esperança dos gentios. A genealogia, aqui, vira teologia da restauração: Deus não precisa de uma árvore intacta para cumprir a promessa; ele faz brotar vida do tronco cortado. Forçar cada imagem zoológica como cronograma literal seria outra discussão; o centro do texto é o rei justo cheio do Espírito.',
    ],
    referencias: [
      r('isa', 'Isaías', 11, 1, 'Is 11:1'),
      r('isa', 'Isaías', 11, 2, 'Is 11:2'),
      r('isa', 'Isaías', 11, 4, 'Is 11:4'),
      r('isa', 'Isaías', 11, 6, 'Is 11:6'),
      r('isa', 'Isaías', 11, 10, 'Is 11:10'),
      r('rom', 'Romanos', 15, 12, 'Rm 15:12'),
    ],
  },
];

const BELEM: SecaoArtigo[] = [
  {
    titulo: 'Isaías 7:14: sinal a Acaz, Emanuel e debate de tradução',
    selo: 'Texto bíblico · debate declarado',
    paragrafos: [
      'Isaías 7 nasce numa crise política: Rezim da Síria e Peca de Israel pressionam Acaz de Judá, e o rei pensa em buscar socorro na Assíria. O profeta anuncia um sinal: a jovem — em hebraico, “almah” — conceberá e dará à luz um filho chamado Emanuel, “Deus conosco”; antes que a criança saiba rejeitar o mal e escolher o bem, a terra dos dois reis temidos será desamparada. Há, portanto, um horizonte próximo para Acaz, ligado ao destino da casa de Davi naquela geração.',
      'A Septuaginta traduziu “almah” por “parthenos”, palavra associada a virgem, e Mateus cita essa forma ao narrar a concepção de Jesus em Maria. O debate é real: “almah” indica jovem em idade de casar e não é, por si só, termo técnico para virgindade; ao mesmo tempo, a leitura cristã não inventou a tradução grega, que já existia antes do Novo Testamento. Esta publicação declara as camadas: sinal histórico a Acaz, tradução grega antiga e aplicação de Mateus a Jesus. Apagar qualquer uma das três empobrece a leitura.',
    ],
    referencias: [
      r('isa', 'Isaías', 7, 13, 'Is 7:13'),
      r('isa', 'Isaías', 7, 14, 'Is 7:14'),
      r('isa', 'Isaías', 7, 16, 'Is 7:16'),
      r('mat', 'Mateus', 1, 23, 'Mt 1:23'),
    ],
  },
  {
    titulo: 'Isaías 9:6–7: criança, governo e trono de Davi',
    selo: 'Texto bíblico e interpretação declarada',
    paragrafos: [
      'Logo depois da escuridão sobre Zebulom e Naftali, Isaías anuncia luz e um menino nascido, um filho dado, com o governo sobre os ombros. Os nomes acumulados — Maravilhoso Conselheiro, Deus Forte, Pai da Eternidade, Príncipe da Paz — ultrapassam a linguagem comum de coroação e apontam para um reinado de paz sem fim sobre o trono de Davi, estabelecido com juízo e justiça. O contexto imediato pode ecoar um nascimento ou entronização real em Judá, possivelmente ligado a Ezequias em algumas leituras históricas.',
      'A tradição cristã lê o texto em Jesus, e Mateus cita a abertura do capítulo ao situar o ministério dele na Galileia. Ainda assim, honestidade pede declarar que Isaías 9 não traz o nome Jesus nem uma genealogia; ele fornece o retrato do rei esperado. Ligado a 2 Samuel 7 e Isaías 11, o texto ajuda a responder que tipo de filho de Davi se espera: não apenas descendente certo, mas governante cuja autoridade produz paz e justiça.',
    ],
    referencias: [
      r('isa', 'Isaías', 9, 2, 'Is 9:2'),
      r('isa', 'Isaías', 9, 6, 'Is 9:6'),
      r('isa', 'Isaías', 9, 7, 'Is 9:7'),
      r('mat', 'Mateus', 4, 15, 'Mt 4:15'),
      r('luc', 'Lucas', 1, 32, 'Lc 1:32'),
    ],
  },
  {
    titulo: 'Jeremias 23:5: Renovo justo para Davi',
    selo: 'Texto bíblico',
    paragrafos: [
      'Jeremias anuncia dias em que Deus levantará a Davi um Renovo justo, rei que reinará com prudência e executará juízo e justiça na terra. O nome dele será “O Senhor, Justiça Nossa”. O anúncio vem depois de denúncias contra pastores e reis que dispersaram o rebanho; a esperança não é simplesmente restaurar a dinastia como ela estava, mas levantar um rei cuja justiça corrige o fracasso dos governantes anteriores.',
      '“Renovo” conversa com o rebento de Isaías 11 e com Zacarias, onde o Servo chamado Renovo edificará o templo e levará glória. A genealogia importa porque o rei vem de Davi; o caráter importa porque nem todo descendente de Davi governou com justiça. Jeremias também registra a palavra dura sobre Jeconias, de que nenhum descendente dele prosperaria sentado no trono de Davi em Judá — tensão que a leitura cristã enfrenta ao distinguir linhagem legal, juízo histórico e cumprimento em Cristo, sem esconder o texto difícil.',
    ],
    referencias: [
      r('jer', 'Jeremias', 23, 5, 'Jr 23:5'),
      r('jer', 'Jeremias', 23, 6, 'Jr 23:6'),
      r('jer', 'Jeremias', 22, 30, 'Jr 22:30'),
      r('zac', 'Zacarias', 6, 12, 'Zc 6:12'),
    ],
  },
  {
    titulo: 'Miquéias 5:2: Belém pequena, governante antigo',
    selo: 'Texto bíblico · tradução declarada',
    paragrafos: [
      'Miquéias volta à cidade de Davi: “E tu, Belém Efrata, posto que pequena entre os milhares de Judá, de ti sairá aquele que há de reinar em Israel”. Belém já era o lugar de Jessé, da unção de Davi e da história de Rute e Obede; a promessa escolhe a aldeia pequena, não a capital poderosa. O governante virá de uma origem descrita como “desde os tempos antigos, desde os dias da eternidade”, conforme a tradução.',
      'A última expressão também pede cuidado: o hebraico pode ser lido como antiguidade remota da linhagem e do propósito de Deus, e a teologia cristã frequentemente o lê como eternidade do Filho. Mateus cita Miquéias diante de Herodes e dos principais sacerdotes para indicar Belém como lugar do nascimento do Cristo, combinando a citação com a imagem do pastor de Israel. O fundamento é claro quanto a Belém e ao governante davídico; a profundidade metafísica da origem é interpretação que deve ser declarada, não disfarçada de gramática simples.',
    ],
    referencias: [
      r('miq', 'Miquéias', 5, 2, 'Mq 5:2'),
      r('1sa', '1 Samuel', 16, 1, '1Sm 16:1'),
      r('rut', 'Rute', 4, 17, 'Rt 4:17'),
      r('mat', 'Mateus', 2, 6, 'Mt 2:6'),
    ],
  },
];

const ULTIMO_ADAO: SecaoArtigo[] = [
  {
    titulo: 'Filho de Davi, filho de Abraão: os títulos reunidos',
    selo: 'Texto bíblico',
    paragrafos: [
      'Quando Mateus chama Jesus de filho de Davi e filho de Abraão, ele não está usando dois elogios soltos. Filho de Abraão remete à promessa de bênção para todas as famílias; filho de Davi remete ao trono, ao reino e à casa estabelecida por Deus. Nos evangelhos, pessoas chamam Jesus de Filho de Davi pedindo misericórdia, e ele mesmo pergunta como o Cristo pode ser filho de Davi se Davi o chama Senhor no Salmo 110. Descendência e senhorio são colocados lado a lado, sem anular um ao outro.',
      'Paulo resume a mesma tensão: Jesus nasceu da descendência de Davi segundo a carne e foi declarado Filho de Deus em poder pela ressurreição. A genealogia responde “de quem ele vem” na história de Israel; a ressurreição responde “quem ele é” diante de Deus. Separar as duas coisas gera ou um Messias apenas político, ou um Cristo desligado das promessas a Abraão e Davi. O Novo Testamento mantém as duas afirmações juntas.',
    ],
    referencias: [
      r('mat', 'Mateus', 1, 1, 'Mt 1:1'),
      r('mat', 'Mateus', 9, 27, 'Mt 9:27'),
      r('mat', 'Mateus', 22, 42, 'Mt 22:42'),
      r('sal', 'Salmos', 110, 1, 'Sl 110:1'),
      r('rom', 'Romanos', 1, 3, 'Rm 1:3'),
      r('rom', 'Romanos', 1, 4, 'Rm 1:4'),
    ],
  },
  {
    titulo: 'Último Adão: a genealogia chega à nova humanidade',
    selo: 'Texto bíblico e interpretação declarada',
    paragrafos: [
      'Lucas sobe de Jesus até Adão e Deus; Paulo dá o passo teológico e chama Cristo de último Adão e segundo homem. O primeiro Adão foi feito alma vivente; o último Adão, espírito vivificante. Em Romanos 5, a desobediência de um homem e a obediência de outro são colocadas em paralelo, com morte e vida alcançando muitos. A genealogia deixa de ser só lista de antepassados e vira mapa da humanidade: todos estão em Adão; a esperança cristã anuncia uma nova cabeça para a raça.',
      'Isso também relê Gênesis 3:15 sem forçar o versículo a dizer tudo de uma vez. A descendência da mulher, a bênção de Abraão, o cetro de Judá, a casa de Davi, o rebento de Jessé e Belém convergem, na leitura cristã, para Jesus; e Jesus, como último Adão, não pertence só a uma tribo ou a um povo. A interpretação é declarada como leitura canônica e cristã das Escrituras. Quem estuda as promessas deve conseguir ver, ao mesmo tempo, o contexto de cada texto e o arco que o Novo Testamento traça sobre eles.',
    ],
    referencias: [
      r('luc', 'Lucas', 3, 38, 'Lc 3:38'),
      r('1co', '1 Coríntios', 15, 45, '1Co 15:45'),
      r('1co', '1 Coríntios', 15, 47, '1Co 15:47'),
      r('rom', 'Romanos', 5, 19, 'Rm 5:19'),
      r('gen', 'Gênesis', 3, 15, 'Gn 3:15'),
    ],
  },
];

function SecaoRevista({
  id,
  rotulo,
  titulo,
  descricao,
  children,
}: {
  id: string;
  rotulo: string;
  titulo: string;
  descricao: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className="scroll-mt-20 space-y-5 rounded-2xl border border-[#E6E4DC] bg-white p-5 shadow-sm dark:border-[#323B36] dark:bg-[#1D2320] sm:p-6"
    >
      <div className="space-y-1">
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#A6843E] dark:text-[#DFB85C]">
          {rotulo}
        </p>
        <h3 className="font-serif text-[26px] font-semibold leading-tight text-[#1D2618] dark:text-[#F0EDE4] sm:text-[32px]">
          {titulo}
        </h3>
        <p className="max-w-3xl text-sm leading-relaxed text-[#5C6458] dark:text-[#B5BDB6]">
          {descricao}
        </p>
      </div>
      {children}
    </section>
  );
}

export function ProfeciasMessianicas({
  hostBridge,
}: {
  hostBridge: GenealogyHostBridge;
}) {
  return (
    <div className="space-y-5">
      <SecaoRevista
        id="genealogias-profecias-mulher-abraao"
        rotulo="Publicação VII · Gênesis 3–22"
        titulo="Descendência da mulher e de Abraão"
        descricao="A promessa começa no jardim, ganha uma família em Abraão e carrega bênção para todas as famílias da terra. Cada texto é lido primeiro no contexto dele; a ligação com Cristo é declarada como interpretação."
      >
        <Figura
          src={IMG_PROMESSA}
          alt="Abraão e Sara idosos, rostos inteiros, sob céu estrelado diante das tendas, com jardim dourado ao longe"
          legenda="Abraão e Sara sob as estrelas — ilustração a partir de Gênesis 12–17, sem retrato histórico do casal."
        />

        <article className="space-y-3 rounded-2xl border border-[#3A2E18] bg-[#14100A] p-4 sm:p-5">
          <h4 className="font-serif text-[22px] font-semibold leading-tight text-[#F5EBD0]">
            O fio da promessa, elo por elo
          </h4>
          <p className="text-sm leading-relaxed text-[#E8DFC8]">
            A genealogia messiânica não salta de Gênesis para Belém sem
            caminho. Ela estreita por etapas: mulher, Abraão, Judá, Davi,
            Jessé, Belém — e então o Novo Testamento reúne os títulos em
            Jesus e o apresenta como último Adão.
          </p>
          <ol className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
            {ELOS.map((elo, indice) => (
              <li
                key={elo.titulo}
                className="min-w-0 rounded-xl border border-white/15 bg-white/5 p-3.5"
              >
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#DFB85C]">
                  Elo {indice + 1}
                </p>
                <h5 className="mt-1 font-serif text-[18px] font-semibold leading-snug text-[#F5EBD0]">
                  {elo.titulo}
                </h5>
                <p className="mt-1 text-sm leading-relaxed text-[#E8DFC8]">
                  {elo.texto}
                </p>
                <div className="mt-2.5">
                  <Ref
                    hostBridge={hostBridge}
                    referencia={elo.referencia}
                    contexto={elo.titulo}
                  />
                </div>
              </li>
            ))}
          </ol>
        </article>

        <BlocoArtigo secoes={MULHER_ABRAAO} hostBridge={hostBridge} />
      </SecaoRevista>

      <SecaoRevista
        id="genealogias-profecias-juda-davi"
        rotulo="Publicação VII · Judá, Davi e Jessé"
        titulo="Cetro, casa e rebento"
        descricao="Judá recebe o cetro, Davi recebe a promessa de casa duradoura e Isaías anuncia vida nova do tronco cortado de Jessé — sem esconder exílio, debate de tradução ou tensão histórica."
      >
        <Figura
          src={IMG_REBENTO}
          alt="Ramo verde florido brotando de tronco antigo, jovem pastor com harpa e Belém sob estrela dourada"
          legenda="O rebento de Jessé e Belém — ilustração a partir de Isaías 11 e Miquéias 5, sem retrato histórico."
        />
        <BlocoArtigo secoes={JUDA_DAVI} hostBridge={hostBridge} />
      </SecaoRevista>

      <SecaoRevista
        id="genealogias-profecias-belem"
        rotulo="Publicação VII · Emanuel, Renovo e Belém"
        titulo="Belém e o Filho de Davi"
        descricao="Isaías, Jeremias e Miquéias desenham o rei esperado: sinal a Acaz, criança sobre o trono de Davi, Renovo justo e governante vindo da pequena Belém."
      >
        <BlocoArtigo secoes={BELEM} hostBridge={hostBridge} />
      </SecaoRevista>

      <SecaoRevista
        id="genealogias-profecias-ultimo-adao"
        rotulo="Publicação VII · síntese"
        titulo="Filho de Davi, filho de Abraão, último Adão"
        descricao="Os títulos se reúnem sem apagar as camadas: descendente na história de Israel, herdeiro da bênção de Abraão e cabeça de uma nova humanidade na leitura de Paulo."
      >
        <BlocoArtigo secoes={ULTIMO_ADAO} hostBridge={hostBridge} />
      </SecaoRevista>
    </div>
  );
}
