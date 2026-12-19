import { useEffect, useState } from 'react';
import type { GenealogyHostBridge } from './contracts';
import {
  Figura,
  Ref,
  Selo,
  r,
  type Referencia,
  type SecaoArtigo,
} from './RevistaGenealogiasUi';
import IMG_ABRAAO_SARA from '../../assets/images/genealogias/abraao-sara-tendas.webp';
import IMG_JACO_BENCAO from '../../assets/images/genealogias/jaco-bencao-filhos.webp';
import IMG_JOSE_JACO from '../../assets/images/genealogias/jose-jaco-egito.webp';

/**
 * DALET | GENEALOGIAS, lote 4 (19 dez 2026): Publicação III —
 * Abraão, patriarcas e doze tribos (Gênesis 12–50). Artigo da
 * família de Abraão com as mulheres como pessoas próprias,
 * árvore interativa das tribos agrupada pelas mães, ficha de
 * cada tribo com hebraico, território e bênçãos de Jacó e de
 * Moisés, e curiosidades de primogenitura e direito familiar.
 * Nenhum dado inventado: lacuna declarada como lacuna, tradição
 * separada de texto. Referência clicável abre a janela
 * flutuante já existente. Sem tocar no core, sem duplicar
 * árvore focal, busca, fichas, comparações e laboratório.
 */

const ARTIGO: SecaoArtigo[] = [
  {
    titulo: 'Abraão e Sara: a família da promessa sai de Harã',
    selo: 'Texto bíblico',
    paragrafos: [
      'A terceira publicação começa com uma ordem e uma promessa: “Sai-te da tua terra... e vai para a terra que eu te mostrarei. E farei de ti uma grande nação”. Abrão sai de Harã aos 75 anos com Sarai, Ló e todos os bens, e a genealogia muda de natureza: até aqui ela contava gerações; daqui em diante ela carrega uma promessa — descendência, terra e bênção para “todas as famílias da terra”. Os nomes mudam com a aliança: Abrão vira Abraão, “pai de multidão de nações”, e Sarai vira Sara.',
      'A tensão genealógica da história é a esterilidade de Sara. A promessa de um filho atravessa décadas: Abraão tem 86 anos quando nasce Ismael e 100 quando nasce Isaque, e Sara tem 90. Entre um e outro há Agar, a serva egípcia dada pela própria Sara segundo o costume da época, e há o riso de Sara na tenda de Manre. Sara morre aos 127 anos em Hebrom e é sepultada na caverna de Macpela, a primeira porção de terra comprada pela família em Canaã — genealogia e terra começam a andar juntas. Abraão morre aos 175 anos e é sepultado ao lado dela.',
    ],
    referencias: [
      r('gen', 'Gênesis', 12, 1, 'Gênesis 12:1'),
      r('gen', 'Gênesis', 12, 3, 'Gênesis 12:3'),
      r('gen', 'Gênesis', 17, 5, 'Gênesis 17:5'),
      r('gen', 'Gênesis', 17, 15, 'Gênesis 17:15'),
      r('gen', 'Gênesis', 21, 5, 'Gênesis 21:5'),
      r('gen', 'Gênesis', 23, 1, 'Gênesis 23:1'),
      r('gen', 'Gênesis', 25, 7, 'Gênesis 25:7'),
    ],
  },
  {
    titulo: 'Ló e Ismael: os ramos que saem da casa',
    selo: 'Texto bíblico',
    paragrafos: [
      'Nem todo descendente fica na linhagem da promessa, e Gênesis registra os ramos que saem sem apagá-los. Ló, sobrinho de Abraão, escolhe a campina do Jordão, habita em Sodoma e é resgatado na destruição da cidade; de suas filhas nascem Moabe e Ben-Ami, pais de moabitas e amonitas — povos vizinhos e parentes de Israel, com quem a história posterior terá atritos e também laços, como Rute, a moabita, na linhagem de Davi.',
      'Ismael, filho de Abraão e Agar, recebe promessa própria: “dele farei uma grande nação”. Gênesis 25 lista seus doze filhos como doze príncipes — Nebaiote, Quedar, Adbeel, Mibsão, Misma, Dumá, Massá, Hadade, Tema, Jetur, Nafis e Quedemá — e registra sua morte aos 137 anos. A genealogia bíblica não esconde os ramos laterais: ela os nomeia, conta e depois volta ao fio principal. Quetura, tomada por Abraão depois da morte de Sara, gera ainda seis filhos, entre eles Midiã, ancestral dos midianitas.',
    ],
    referencias: [
      r('gen', 'Gênesis', 13, 11, 'Gênesis 13:11'),
      r('gen', 'Gênesis', 19, 37, 'Gênesis 19:37'),
      r('gen', 'Gênesis', 21, 13, 'Gênesis 21:13'),
      r('gen', 'Gênesis', 25, 13, 'Gênesis 25:13'),
      r('gen', 'Gênesis', 25, 17, 'Gênesis 25:17'),
      r('gen', 'Gênesis', 25, 2, 'Gênesis 25:2'),
    ],
  },
  {
    titulo: 'Isaque e Rebeca: o filho da promessa e os gêmeos',
    selo: 'Texto bíblico',
    paragrafos: [
      'Isaque é o patriarca mais quieto dos três: filho da promessa, oferecido no Moriá, casado com Rebeca, vinda da família de Naor em Harã para que a linhagem não se misture com as filhas de Canaã. Rebeca, também estéril no começo, concebe gêmeos depois da oração de Isaque, que tinha 60 anos. No ventre, os meninos lutam, e o oráculo declara: “duas nações há no teu ventre... e o maior servirá ao menor”.',
      'Esaú nasce primeiro, ruivo e cabeludo; Jacó nasce segurando-lhe o calcanhar. A primogenitura — o direito do mais velho à porção dobrada e à chefia da casa — vira o eixo da história: Esaú a vende por um prato de lentilhas e Jacó, com a ajuda de Rebeca, recebe também a bênção do pai cego. Isaque vive 180 anos, o mais longevo dos três patriarcas, e morre “velho e cheio de dias”, sepultado por Esaú e Jacó juntos em Macpela.',
    ],
    referencias: [
      r('gen', 'Gênesis', 24, 67, 'Gênesis 24:67'),
      r('gen', 'Gênesis', 25, 23, 'Gênesis 25:23'),
      r('gen', 'Gênesis', 25, 26, 'Gênesis 25:26'),
      r('gen', 'Gênesis', 25, 33, 'Gênesis 25:33'),
      r('gen', 'Gênesis', 35, 28, 'Gênesis 35:28'),
    ],
  },
  {
    titulo: 'Esaú e Edom: o irmão que vira nação',
    selo: 'Texto bíblico',
    paragrafos: [
      'Esaú, também chamado Edom, recebe de Gênesis 36 uma genealogia inteira — esposas, filhos, netos, chefes e até reis de Edom “antes que houvesse rei sobre os filhos de Israel”. É o mesmo cuidado dado a Ismael: o ramo que sai da linhagem da promessa continua sendo família, com história própria nas montanhas de Seir, ao sul do mar Morto.',
      'A relação entre os irmãos não termina em guerra: Jacó volta de Padã-Arã temendo Esaú, e o encontro é de abraço e choro. Mas as nações que deles saem terão séculos de tensão — Edom recusa passagem a Israel no êxodo, e os profetas o censuram por violência contra “seu irmão Jacó”. A genealogia explica a política: para a Bíblia, povos vizinhos são parentes afastados.',
    ],
    referencias: [
      r('gen', 'Gênesis', 36, 1, 'Gênesis 36:1'),
      r('gen', 'Gênesis', 36, 31, 'Gênesis 36:31'),
      r('gen', 'Gênesis', 33, 4, 'Gênesis 33:4'),
      r('num', 'Números', 20, 18, 'Números 20:18'),
      r('oba', 'Obadias', 1, 10, 'Obadias 1:10'),
    ],
  },
  {
    titulo: 'Jacó, Lia, Raquel, Bila e Zilpa: a casa que vira Israel',
    selo: 'Texto bíblico',
    paragrafos: [
      'Jacó foge para Harã, sonha com a escada em Betel e trabalha sete anos por Raquel — e recebe Lia, a mais velha, na noite de núpcias. Trabalha mais sete por Raquel. A casa que daí nasce é marcada por amor desigual e competição: “vendo o Senhor que Lia era desprezada, abriu-lhe a madre; porém Raquel era estéril”. Lia gera Rúben, Simeão, Levi, Judá, Issacar e Zebulom, e a filha Diná. Raquel, pela serva Bila, conta como seus Dã e Naftali; Lia, pela serva Zilpa, Gade e Aser; e Raquel mesma gera José e, morrendo no parto, Benjamim.',
      'Os nomes dos filhos guardam a história das mães: Rúben, “o Senhor atendeu à minha aflição”; Simeão, “o Senhor ouviu”; Levi, “agora se unirá meu marido”; Judá, “agora louvarei ao Senhor”; José, “acrescente-me o Senhor outro filho”. No vau de Jaboque, Jacó luta até o amanhecer e recebe o nome Israel — “porque como príncipe lutaste com Deus e com os homens, e prevaleceste”. A família deixa de ser só família: os doze filhos serão as doze tribos, e o nome do pai será o nome da nação.',
    ],
    referencias: [
      r('gen', 'Gênesis', 29, 31, 'Gênesis 29:31'),
      r('gen', 'Gênesis', 30, 24, 'Gênesis 30:24'),
      r('gen', 'Gênesis', 32, 28, 'Gênesis 32:28'),
      r('gen', 'Gênesis', 35, 23, 'Gênesis 35:23'),
      r('gen', 'Gênesis', 35, 18, 'Gênesis 35:18'),
    ],
  },
  {
    titulo: 'José, Efraim e Manassés: a porção dobrada no Egito',
    selo: 'Texto bíblico',
    paragrafos: [
      'José, primogênito de Raquel, é vendido pelos irmãos, sobe no Egito e se casa com Azenate, filha do sacerdote de Om. Nascem Manassés, “Deus me fez esquecer”, e Efraim, “Deus me fez crescer na terra da minha aflição”. Quando Jacó desce ao Egito com setenta pessoas, adota os dois netos como filhos próprios: “Efraim e Manassés serão meus, como Rúben e Simeão”. É assim que José, um só filho, recebe porção dobrada de primogênito — duas tribos.',
      'Na bênção, Jacó cruza as mãos e põe a direita sobre Efraim, o mais novo, apesar do protesto de José: “o menor será maior do que ele”. O padrão se repete em toda a publicação — Isaque sobre Ismael, Jacó sobre Esaú, Efraim sobre Manassés, Judá sobre Rúben. A genealogia bíblica registra a ordem de nascimento com precisão e, ao mesmo tempo, mostra a escolha divina atravessando essa ordem. Jacó morre aos 147 anos e é sepultado em Macpela; José, aos 110, pede que seus ossos subam do Egito.',
    ],
    referencias: [
      r('gen', 'Gênesis', 41, 51, 'Gênesis 41:51'),
      r('gen', 'Gênesis', 46, 27, 'Gênesis 46:27'),
      r('gen', 'Gênesis', 48, 5, 'Gênesis 48:5'),
      r('gen', 'Gênesis', 48, 14, 'Gênesis 48:14'),
      r('gen', 'Gênesis', 50, 26, 'Gênesis 50:26'),
    ],
  },
  {
    titulo: 'Judá, Tamar e Perez: o fio que chega a Davi',
    selo: 'Texto bíblico',
    paragrafos: [
      'Judá, quarto filho de Lia, casa-se com uma cananeia e tem Er, Onã e Selá. Er e Onã morrem; Tamar, viúva dos dois, é mandada esperar Selá crescer — e a espera não se cumpre. Disfarçada, ela concebe do próprio sogro e guarda o selo, o cordão e o cajado como prova. Diante da sentença de morte, apresenta as peças, e Judá reconhece: “Mais justa é ela do que eu”. Nascem os gêmeos Perez e Zerá.',
      'É de Perez, não de Zerá, que desce a linhagem real: Perez, Esrom, Rão, Aminadabe, Naassom, Salmom, Boaz, Obede, Jessé, Davi — a lista que Rute 4 e Mateus 1 repetem. Judá, que não era o primogênito, recebe de Jacó a bênção do cetro: “o cetro não se apartará de Judá... até que venha Siló”. A publicação seguinte segue esse fio até os reis; aqui fica o registro de como a linhagem messiânica passa por Tamar, mulher estrangeira e viúva sem direitos, nomeada sem vergonha na genealogia de Jesus.',
    ],
    referencias: [
      r('gen', 'Gênesis', 38, 26, 'Gênesis 38:26'),
      r('gen', 'Gênesis', 38, 29, 'Gênesis 38:29'),
      r('gen', 'Gênesis', 49, 10, 'Gênesis 49:10'),
      r('rut', 'Rute', 4, 18, 'Rute 4:18'),
      r('mat', 'Mateus', 1, 3, 'Mateus 1:3'),
    ],
  },
];

interface Tribo {
  id: string;
  nome: string;
  hebraico: string;
  significado: string;
  mae: string;
  ordem: string;
  descendencia: string;
  territorio: string;
  historia: string;
  bencaoJaco: string;
  bencaoJacoRef: Referencia;
  bencaoMoises: string;
  bencaoMoisesRef?: Referencia;
  referencias: Referencia[];
}

const TRIBOS: Tribo[] = [
  {
    id: 'ruben',
    nome: 'Rúben',
    hebraico: 'רְאוּבֵן · Reʾuven',
    significado: '“Vede, um filho” — Lia: “o Senhor atendeu à minha aflição” (Gn 29:32).',
    mae: 'Lia',
    ordem: '1º filho de Jacó, primogênito',
    descendencia: 'Hanoque, Palu, Hezrom e Carmi (Gn 46:9); clãs contados em Números 26:5–7.',
    territorio: 'Transjordânia, a leste do mar Morto, entre o Arnom e o Jordão (Nm 32; Js 13:15–23).',
    historia: 'Primogênito que perdeu a primogenitura por se deitar com Bila (Gn 35:22; 1Cr 5:1): a porção dobrada foi a José e o cetro a Judá. A tribo enfraquece cedo e é das primeiras levadas no exílio assírio.',
    bencaoJaco: '“Rúben, tu és meu primogênito... impetuoso como as águas, não serás o mais excelente” (Gn 49:3–4).',
    bencaoJacoRef: r('gen', 'Gênesis', 49, 3, 'Gn 49:3'),
    bencaoMoises: '“Viva Rúben, e não morra; e sejam poucos os seus homens” (Dt 33:6).',
    bencaoMoisesRef: r('deu', 'Deuteronômio', 33, 6, 'Dt 33:6'),
    referencias: [r('gen', 'Gênesis', 29, 32, 'Gn 29:32'), r('1cr', '1 Crônicas', 5, 1, '1Cr 5:1')],
  },
  {
    id: 'simeao',
    nome: 'Simeão',
    hebraico: 'שִׁמְעוֹן · Shimʿon',
    significado: '“Ouvindo” — Lia: “o Senhor ouviu que eu era desprezada” (Gn 29:33).',
    mae: 'Lia',
    ordem: '2º filho de Jacó',
    descendencia: 'Jemuel, Jamim, Oade, Jaquim, Zoar e Saul (Gn 46:10).',
    territorio: 'Enclave dentro do sul de Judá, com cidades como Berseba e Ziclague (Js 19:1–9).',
    historia: 'Com Levi, vingou Diná em Siquém e foi censurado por Jacó. A tribo diminui entre os censos de Números e acaba absorvida por Judá; é a única sem bênção própria de Moisés em Deuteronômio 33 — ausência declarada, sem explicação inventada.',
    bencaoJaco: '“Simeão e Levi são irmãos; as suas espadas são instrumentos de violência... dividi-los-ei em Jacó” (Gn 49:5–7).',
    bencaoJacoRef: r('gen', 'Gênesis', 49, 5, 'Gn 49:5'),
    bencaoMoises: 'Não consta bênção de Simeão em Deuteronômio 33; a lista passa de Rúben a Judá. A ausência é registrada, não preenchida.',
    referencias: [r('gen', 'Gênesis', 34, 25, 'Gn 34:25'), r('jos', 'Josué', 19, 1, 'Js 19:1')],
  },
  {
    id: 'levi',
    nome: 'Levi',
    hebraico: 'לֵוִי · Levi',
    significado: '“União” — Lia: “agora se unirá meu marido comigo” (Gn 29:34).',
    mae: 'Lia',
    ordem: '3º filho de Jacó',
    descendencia: 'Gerson, Coate e Merari (Gn 46:11); de Coate descem Moisés e Arão.',
    territorio: 'Sem território contínuo: 48 cidades espalhadas entre as tribos, com os dízimos como herança (Nm 18; Js 21).',
    historia: 'Separada para o serviço do santuário: sacerdotes da casa de Arão e levitas assistentes. Não entra no censo militar nem na partilha da terra; em troca, Efraim e Manassés contam como duas tribos no mapa.',
    bencaoJaco: 'Censurado com Simeão pela violência de Siquém: “dividi-los-ei em Jacó e os espalharei em Israel” (Gn 49:7) — espalhamento que vira serviço entre todas as tribos.',
    bencaoJacoRef: r('gen', 'Gênesis', 49, 7, 'Gn 49:7'),
    bencaoMoises: '“O teu Tumim e o teu Urim sejam para o teu santo... ensinarão os teus juízos a Jacó” (Dt 33:8–11), a bênção mais longa depois da de José.',
    bencaoMoisesRef: r('deu', 'Deuteronômio', 33, 8, 'Dt 33:8'),
    referencias: [r('num', 'Números', 1, 49, 'Nm 1:49'), r('num', 'Números', 18, 20, 'Nm 18:20')],
  },
  {
    id: 'juda',
    nome: 'Judá',
    hebraico: 'יְהוּדָה · Yehudah',
    significado: '“Louvor” — Lia: “agora louvarei ao Senhor” (Gn 29:35).',
    mae: 'Lia',
    ordem: '4º filho de Jacó',
    descendencia: 'Er, Onã, Selá e, de Tamar, Perez e Zerá (Gn 38; 46:12); de Perez desce Davi.',
    territorio: 'O sul montanhoso, de Hebrom e Belém ao deserto do Neguebe, com Jerusalém na fronteira norte (Js 15).',
    historia: 'Recebe o cetro na bênção de Jacó e torna-se a tribo real: Davi, Salomão e a dinastia do Reino do Sul. Dela vem o nome “judeu” e, na genealogia de Mateus, a linhagem de Jesus.',
    bencaoJaco: '“Judá, a ti te louvarão os teus irmãos... o cetro não se apartará de Judá, nem o legislador de entre os seus pés, até que venha Siló” (Gn 49:8–10).',
    bencaoJacoRef: r('gen', 'Gênesis', 49, 10, 'Gn 49:10'),
    bencaoMoises: '“Ouve, Senhor, a voz de Judá, e leva-o para o seu povo” (Dt 33:7).',
    bencaoMoisesRef: r('deu', 'Deuteronômio', 33, 7, 'Dt 33:7'),
    referencias: [r('gen', 'Gênesis', 29, 35, 'Gn 29:35'), r('rut', 'Rute', 4, 18, 'Rt 4:18')],
  },
  {
    id: 'da',
    nome: 'Dã',
    hebraico: 'דָּן · Dan',
    significado: '“Juiz” — Raquel: “julgou-me Deus, e também ouviu a minha voz” (Gn 30:6).',
    mae: 'Bila, serva de Raquel',
    ordem: '5º filho de Jacó',
    descendencia: 'Husim (Gn 46:23), filho único nomeado na descida ao Egito.',
    territorio: 'Primeiro na planície costeira entre Judá e Efraim; depois migra para Laís, no extremo norte, renomeada Dã (Jz 18).',
    historia: 'Tribo de Sansão. A migração ao norte instala culto próprio com sacerdote descendente de Moisés, segundo Juízes 18:30 — leitura debatida nos manuscritos, declarada como tal. Dã falta na lista de Apocalipse 7, ausência registrada sem explicação fechada.',
    bencaoJaco: '“Dã julgará o seu povo, como uma das tribos de Israel. Dã será serpente junto ao caminho” (Gn 49:16–17).',
    bencaoJacoRef: r('gen', 'Gênesis', 49, 16, 'Gn 49:16'),
    bencaoMoises: '“Dã é leãozinho que salta desde Basã” (Dt 33:22).',
    bencaoMoisesRef: r('deu', 'Deuteronômio', 33, 22, 'Dt 33:22'),
    referencias: [r('gen', 'Gênesis', 30, 6, 'Gn 30:6'), r('jui', 'Juízes', 18, 29, 'Jz 18:29')],
  },
  {
    id: 'naftali',
    nome: 'Naftali',
    hebraico: 'נַפְתָּלִי · Naftali',
    significado: '“Minha luta” — Raquel: “com grandes lutas tenho lutado com minha irmã” (Gn 30:8).',
    mae: 'Bila, serva de Raquel',
    ordem: '6º filho de Jacó',
    descendencia: 'Jazeel, Guni, Jezer e Silém (Gn 46:24).',
    territorio: 'Alta Galileia, a oeste do mar da Galileia, até o vale de Hula (Js 19:32–39).',
    historia: 'Terra de Baraque e Débora; primeira a sofrer a invasão assíria de Tiglate-Pileser. Isaías anuncia luz sobre “a terra de Zebulom e a terra de Naftali”, citada em Mateus 4 no início do ministério de Jesus.',
    bencaoJaco: '“Naftali é uma gazela solta; ele dá palavras formosas” (Gn 49:21).',
    bencaoJacoRef: r('gen', 'Gênesis', 49, 21, 'Gn 49:21'),
    bencaoMoises: '“Naftali, farto de favores e cheio da bênção do Senhor, possui o ocidente e o sul” (Dt 33:23).',
    bencaoMoisesRef: r('deu', 'Deuteronômio', 33, 23, 'Dt 33:23'),
    referencias: [r('gen', 'Gênesis', 30, 8, 'Gn 30:8'), r('isa', 'Isaías', 9, 1, 'Is 9:1')],
  },
  {
    id: 'gade',
    nome: 'Gade',
    hebraico: 'גָּד · Gad',
    significado: '“Boa sorte / tropa” — Lia: “vem uma tropa” (Gn 30:11).',
    mae: 'Zilpa, serva de Lia',
    ordem: '7º filho de Jacó',
    descendencia: 'Zifiom, Hagi, Suni, Esbom, Eri, Arodi e Areli (Gn 46:16).',
    territorio: 'Transjordânia central, a leste do Jordão, em Gileade (Nm 32; Js 13:24–28).',
    historia: 'Tribo de fronteira, de homens de guerra elogiados em 1 Crônicas 12; pede herança a leste do Jordão com Rúben e meia Manassés, comprometendo-se a lutar pelos irmãos antes de voltar.',
    bencaoJaco: '“Gade, uma tropa o acometerá; mas ele a acometerá por detrás” (Gn 49:19).',
    bencaoJacoRef: r('gen', 'Gênesis', 49, 19, 'Gn 49:19'),
    bencaoMoises: '“Bendito aquele que faz dilatar a Gade; habita como leão” (Dt 33:20).',
    bencaoMoisesRef: r('deu', 'Deuteronômio', 33, 20, 'Dt 33:20'),
    referencias: [r('gen', 'Gênesis', 30, 11, 'Gn 30:11'), r('num', 'Números', 32, 1, 'Nm 32:1')],
  },
  {
    id: 'aser',
    nome: 'Aser',
    hebraico: 'אָשֵׁר · Asher',
    significado: '“Feliz” — Lia: “feliz sou, porque as filhas me chamarão bem-aventurada” (Gn 30:13).',
    mae: 'Zilpa, serva de Lia',
    ordem: '8º filho de Jacó',
    descendencia: 'Imna, Isva, Isvi, Berias e a filha Sera (Gn 46:17).',
    territorio: 'Costa norte, do Carmelo ao Líbano, vizinha de Tiro e Sidom (Js 19:24–31).',
    historia: 'Tribo agrícola e costeira, censurada no cântico de Débora por ficar junto à costa. Dela vem Ana, a profetisa que reconhece o menino Jesus no templo (Lc 2:36).',
    bencaoJaco: '“De Aser, o seu pão será abundante, e ele dará delícias reais” (Gn 49:20).',
    bencaoJacoRef: r('gen', 'Gênesis', 49, 20, 'Gn 49:20'),
    bencaoMoises: '“Bendito seja Aser com filhos; seja agradável a seus irmãos, e banhe em azeite o seu pé” (Dt 33:24).',
    bencaoMoisesRef: r('deu', 'Deuteronômio', 33, 24, 'Dt 33:24'),
    referencias: [r('gen', 'Gênesis', 30, 13, 'Gn 30:13'), r('luc', 'Lucas', 2, 36, 'Lc 2:36')],
  },
  {
    id: 'issacar',
    nome: 'Issacar',
    hebraico: 'יִשָּׂשכָר · Yissakhar',
    significado: '“Há recompensa” — Lia: “Deus me deu a minha recompensa” (Gn 30:18).',
    mae: 'Lia',
    ordem: '9º filho de Jacó',
    descendencia: 'Tola, Puva, Jó e Sinrom (Gn 46:13).',
    territorio: 'Vale de Jezreel e encostas do Tabor, terra fértil entre Efraim e Zebulom (Js 19:17–23).',
    historia: 'Tribo agrícola do vale mais rico de Canaã; 1 Crônicas 12:32 elogia seus homens como “entendidos na ciência dos tempos”, para saber o que Israel devia fazer.',
    bencaoJaco: '“Issacar é jumento de fortes ossos, deitado entre dois fardos... e serviu debaixo de tributo” (Gn 49:14–15).',
    bencaoJacoRef: r('gen', 'Gênesis', 49, 14, 'Gn 49:14'),
    bencaoMoises: 'Alegra-te, Zebulom... e tu, Issacar, nas tuas tendas” — bênção conjunta com Zebulom (Dt 33:18–19).',
    bencaoMoisesRef: r('deu', 'Deuteronômio', 33, 18, 'Dt 33:18'),
    referencias: [r('gen', 'Gênesis', 30, 18, 'Gn 30:18'), r('1cr', '1 Crônicas', 12, 32, '1Cr 12:32')],
  },
  {
    id: 'zebulom',
    nome: 'Zebulom',
    hebraico: 'זְבוּלֻן · Zevulun',
    significado: '“Morada / honra” — Lia: “Deus me deu boa dádiva; agora morará comigo meu marido” (Gn 30:20).',
    mae: 'Lia',
    ordem: '10º filho de Jacó',
    descendencia: 'Serede, Elom e Jaleel (Gn 46:14).',
    territorio: 'Baixa Galileia, entre o mar da Galileia e o Mediterrâneo, terra de Nazaré (Js 19:10–16).',
    historia: 'Tribo de comerciantes entre os dois mares; elogiada por arriscar a vida com Naftali no cântico de Débora. A terra de Zebulom é o cenário da infância e do início do ministério de Jesus.',
    bencaoJaco: '“Zebulom habitará no porto dos mares, e será como porto de navios; e o seu termo será até Sidom” (Gn 49:13).',
    bencaoJacoRef: r('gen', 'Gênesis', 49, 13, 'Gn 49:13'),
    bencaoMoises: '“Alegra-te, Zebulom, nas tuas saídas... porque chuparão a abundância dos mares” (Dt 33:18–19).',
    bencaoMoisesRef: r('deu', 'Deuteronômio', 33, 18, 'Dt 33:18'),
    referencias: [r('gen', 'Gênesis', 30, 20, 'Gn 30:20'), r('mat', 'Mateus', 4, 15, 'Mt 4:15')],
  },
  {
    id: 'jose',
    nome: 'José — Efraim e Manassés',
    hebraico: 'יוֹסֵף · Yosef',
    significado: '“Acrescente” — Raquel: “acrescente-me o Senhor outro filho” (Gn 30:24).',
    mae: 'Raquel',
    ordem: '11º filho de Jacó, primogênito de Raquel',
    descendencia: 'Manassés e Efraim, de Azenate (Gn 41:51–52), adotados por Jacó como tribos próprias (Gn 48:5).',
    territorio: 'O centro montanhoso: Efraim ao sul, com Siquém e Siló; Manassés ao norte e também a leste do Jordão (Js 16–17).',
    historia: 'A porção dobrada da primogenitura passa a José por meio dos dois filhos. Efraim torna-se a tribo dominante do Norte, a ponto de os profetas chamarem o reino inteiro de “Efraim”; de Efraim vem Josué, e de Manassés, Gideão.',
    bencaoJaco: '“José é um ramo frutífero junto à fonte... as bênçãos de teu pai excederão as bênçãos dos meus progenitores” (Gn 49:22–26), a bênção mais longa de Gênesis 49.',
    bencaoJacoRef: r('gen', 'Gênesis', 49, 22, 'Gn 49:22'),
    bencaoMoises: '“Bendita do Senhor seja a sua terra... são estes os dez milhares de Efraim, e estes os milhares de Manassés” (Dt 33:13–17).',
    bencaoMoisesRef: r('deu', 'Deuteronômio', 33, 13, 'Dt 33:13'),
    referencias: [r('gen', 'Gênesis', 48, 5, 'Gn 48:5'), r('1cr', '1 Crônicas', 5, 2, '1Cr 5:2')],
  },
  {
    id: 'benjamim',
    nome: 'Benjamim',
    hebraico: 'בִּנְיָמִין · Binyamin',
    significado: '“Filho da mão direita” — Raquel o chamou Benoni, “filho da minha dor”; Jacó o chamou Benjamim (Gn 35:18).',
    mae: 'Raquel',
    ordem: '12º filho de Jacó, o caçula',
    descendencia: 'Bela, Bequer, Asbel, Gera, Naamã, Eí, Rôs, Mupim, Hupim e Arde (Gn 46:21).',
    territorio: 'Pequena faixa entre Efraim e Judá, com Gibeá, Ramá e a fronteira de Jerusalém (Js 18:11–28).',
    historia: 'Tribo do rei Saul, de Jônatas e do apóstolo Paulo, “da tribo de Benjamim”. Quase exterminada na guerra de Juízes 19–21 e restaurada; no reino dividido, fica com Judá no Sul.',
    bencaoJaco: '“Benjamim é lobo que despedaça; pela manhã comerá a presa, e à tarde repartirá o despojo” (Gn 49:27).',
    bencaoJacoRef: r('gen', 'Gênesis', 49, 27, 'Gn 49:27'),
    bencaoMoises: '“O amado do Senhor habitará seguro com ele; todo o dia o protegerá” (Dt 33:12).',
    bencaoMoisesRef: r('deu', 'Deuteronômio', 33, 12, 'Dt 33:12'),
    referencias: [r('gen', 'Gênesis', 35, 18, 'Gn 35:18'), r('fil', 'Filipenses', 3, 5, 'Fp 3:5')],
  },
];

const CURIOSIDADES: SecaoArtigo[] = [
  {
    titulo: 'Por que Efraim e Manassés viraram tribos?',
    selo: 'Texto bíblico',
    paragrafos: [
      'Porque Jacó os adotou. No Egito, já velho, ele diz a José: “os teus dois filhos, Efraim e Manassés... são meus; como Rúben e Simeão serão meus”. A adoção transfere aos netos o estatuto de filhos, e cada um vira cabeça de tribo na partilha da terra. É o mecanismo pelo qual José recebe a porção dobrada da primogenitura: um filho, duas heranças.',
      'Isso explica a conta que confunde todo leitor: são doze filhos, mas treze nomes de tribos quando se contam Levi, Efraim e Manassés juntos. As listas bíblicas ajustam conforme o contexto — no censo militar e na partilha, Levi sai e José entra dobrado; na bênção de Jacó, José é um só; em Apocalipse 7, Dã falta e José aparece com Manassés. A revista registra cada lista como ela é, sem forçar um número único.',
    ],
    referencias: [
      r('gen', 'Gênesis', 48, 5, 'Gn 48:5'),
      r('num', 'Números', 1, 49, 'Nm 1:49'),
      r('apo', 'Apocalipse', 7, 5, 'Ap 7:5'),
    ],
  },
  {
    titulo: 'Por que Levi recebeu uma função diferente?',
    selo: 'Texto bíblico',
    paragrafos: [
      'Levi foi separado para o serviço do santuário. Depois do bezerro de ouro, os filhos de Levi se juntam a Moisés, e a tribo é consagrada: sacerdotes da casa de Arão e levitas para o transporte e a guarda da tenda. Em troca da terra, recebem os dízimos e 48 cidades espalhadas entre as outras tribos — o “espalharei em Israel” da censura de Jacó vira presença em todo o país.',
      'A função é hereditária e genealógica por natureza: só serve quem prova descendência de Levi, e só oferece sacrifício quem prova descendência de Arão. É por isso que, séculos depois, no retorno do exílio, quem não comprova a genealogia sacerdotal é afastado do serviço até que se consulte o Urim e o Tumim — assunto da publicação pós-exílica.',
    ],
    referencias: [
      r('exo', 'Êxodo', 32, 26, 'Êx 32:26'),
      r('num', 'Números', 18, 20, 'Nm 18:20'),
      r('esd', 'Esdras', 2, 62, 'Ed 2:62'),
    ],
  },
  {
    titulo: 'Primogenitura: o direito do mais velho e como ele se perdia',
    selo: 'Texto bíblico',
    paragrafos: [
      'O primogênito tinha direito à porção dobrada da herança e à chefia da casa depois do pai. Deuteronômio protege esse direito mesmo quando o pai prefere outro filho: “não poderá dar a primogenitura ao filho da amada, diante do filho da aborrecida, o primogênito”. Mas a história dos patriarcas mostra o direito sendo perdido, vendido e transferido: Esaú vende a primogenitura por um prato de comida; Rúben a perde pelo pecado com Bila; e 1 Crônicas resume o resultado — a primogenitura foi dada aos filhos de José, mas o príncipe veio de Judá.',
      'Ou seja: porção dobrada e cetro se separaram. José recebe a herança dobrada por Efraim e Manassés; Judá recebe a realeza. A genealogia registra as duas coisas sem confundir direito de família com escolha de Deus — e a linhagem de Jesus desce de Judá, o quarto filho, não do primogênito.',
    ],
    referencias: [
      r('deu', 'Deuteronômio', 21, 17, 'Dt 21:17'),
      r('gen', 'Gênesis', 25, 33, 'Gn 25:33'),
      r('1cr', '1 Crônicas', 5, 1, '1Cr 5:1'),
      r('1cr', '1 Crônicas', 5, 2, '1Cr 5:2'),
    ],
  },
  {
    titulo: 'Por que Judá ganhou destaque na linhagem messiânica?',
    selo: 'Texto e interpretação',
    paragrafos: [
      'Judá não era o mais velho nem o filho da esposa amada: era o quarto de Lia. O destaque vem da bênção de Jacó — “o cetro não se apartará de Judá... até que venha Siló, e a ele se congregarão os povos” — e se confirma na história: Davi, de Belém de Judá, recebe a promessa de casa eterna, e a dinastia do Sul dura séculos depois de o Norte cair. “Judá” vira nome do reino, depois do povo: judeu.',
      'A palavra “Siló” é debatida entre os estudiosos — nome próprio, “aquele a quem pertence” ou leitura da Septuaginta — e a revista declara o debate. O que não é debate é o fio genealógico: Judá, Perez, Esrom, Rão, Aminadabe, Naassom, Salmom, Boaz, Obede, Jessé, Davi. É essa linha que Mateus retoma ao abrir a genealogia de Jesus como “filho de Davi, filho de Abraão”.',
    ],
    referencias: [
      r('gen', 'Gênesis', 49, 10, 'Gn 49:10'),
      r('2sa', '2 Samuel', 7, 16, '2Sm 7:16'),
      r('mat', 'Mateus', 1, 1, 'Mt 1:1'),
    ],
  },
  {
    titulo: 'Descendência natural × direito familiar',
    selo: 'Texto e interpretação',
    paragrafos: [
      'Nem todo “filho de” na Bíblia é filho de sangue. Jacó adota Efraim e Manassés, que passam a contar como filhos para herança e tribo. Os filhos de Bila e Zilpa são contados nas casas de Raquel e Lia, que os “edificaram” por meio das servas, no costume declarado do próprio texto. E o levirato — o irmão que casa com a viúva para suscitar descendência ao morto — faz o filho nascer com o nome do falecido, como a história de Tamar pressupõe e Rute realiza.',
      'Distinguir descendência natural, familiar e legal é o que permite ler as genealogias sem tropeçar: uma lista pode seguir o sangue, outra o direito, outra a função. A publicação de Jesus vai precisar dessa distinção ao comparar Mateus e Lucas; aqui ela já aparece dentro da casa de Jacó.',
    ],
    referencias: [
      r('gen', 'Gênesis', 30, 3, 'Gn 30:3'),
      r('gen', 'Gênesis', 48, 5, 'Gn 48:5'),
      r('deu', 'Deuteronômio', 25, 5, 'Dt 25:5'),
      r('rut', 'Rute', 4, 10, 'Rt 4:10'),
    ],
  },
  {
    titulo: 'Casamentos e relações familiares dos patriarcas',
    selo: 'Texto bíblico',
    paragrafos: [
      'Os patriarcas casam dentro da família extensa: Isaque com Rebeca, neta de Naor, irmão de Abraão; Jacó com Lia e Raquel, filhas de Labão, seu tio. A endogamia preserva a linhagem e a herança num mundo sem registro civil — e também concentra os conflitos: sogro e genro disputam rebanhos, irmãs disputam filhos e mandrágoras, e a preferência declarada por uma esposa e por um filho marca a casa por gerações.',
      'A poligamia aparece como fato narrado, não como modelo celebrado: Sara e Agar, Lia e Raquel, as servas dadas como esposas — cada arranjo gera dor que o texto não esconde. E as mulheres não são figurantes genealógicos: Sara ri e exige, Rebeca ouve o oráculo e age, Lia nomeia os filhos contando a própria história, Raquel negocia, Tamar força o direito que lhe era negado. Por isso, nesta publicação, cada uma tem ficha própria.',
    ],
    referencias: [
      r('gen', 'Gênesis', 24, 4, 'Gn 24:4'),
      r('gen', 'Gênesis', 29, 25, 'Gn 29:25'),
      r('gen', 'Gênesis', 30, 14, 'Gn 30:14'),
      r('gen', 'Gênesis', 37, 3, 'Gn 37:3'),
    ],
  },
];

const MAES: Array<{ mae: string; nota: string; tribos: string[] }> = [
  { mae: 'Lia', nota: 'esposa, filha mais velha de Labão', tribos: ['ruben', 'simeao', 'levi', 'juda', 'issacar', 'zebulom'] },
  { mae: 'Bila', nota: 'serva de Raquel', tribos: ['da', 'naftali'] },
  { mae: 'Zilpa', nota: 'serva de Lia', tribos: ['gade', 'aser'] },
  { mae: 'Raquel', nota: 'esposa amada, filha mais nova de Labão', tribos: ['jose', 'benjamim'] },
];

const CHAVE_TRIBO = 'dalet-genealogias-tribo-v1';

export function AbraaoPatriarcas({
  hostBridge,
}: {
  hostBridge: GenealogyHostBridge;
}) {
  const [triboId, setTriboId] = useState<string>(() => {
    try {
      const salva = window.localStorage.getItem(CHAVE_TRIBO);
      return TRIBOS.some((t) => t.id === salva) ? (salva as string) : 'juda';
    } catch {
      return 'juda';
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(CHAVE_TRIBO, triboId);
    } catch {
      /* escolha continua na tela mesmo sem guardar */
    }
  }, [triboId]);

  const tribo = TRIBOS.find((t) => t.id === triboId) ?? TRIBOS[3];

  return (
    <div className="space-y-5">
      <section
        id="genealogias-abraao-patriarcas-artigo"
        className="scroll-mt-20 space-y-5 rounded-2xl border border-[#E6E4DC] bg-white p-5 shadow-sm dark:border-[#323B36] dark:bg-[#1D2320] sm:p-6"
      >
        <div className="space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#A6843E] dark:text-[#DFB85C]">
            Publicação III · Gênesis 12–50
          </p>
          <h3 className="font-serif text-[26px] font-semibold leading-tight text-[#1D2618] dark:text-[#F0EDE4] sm:text-[32px]">
            Abraão, patriarcas e doze tribos
          </h3>
          <p className="text-sm leading-relaxed text-[#5C6458] dark:text-[#B5BDB6]">
            A família da promessa: Abraão e Sara, os ramos de Ló e Ismael,
            Isaque e Rebeca, Esaú e Edom, Jacó com Lia, Raquel, Bila e
            Zilpa, José no Egito e Judá com Tamar. Toque numa referência
            para ler o versículo sem sair da revista.
          </p>
        </div>

        <Figura
          src={IMG_ABRAAO_SARA}
          alt="Abraão e Sara idosos, de rosto inteiro, diante das tendas e de um altar de pedra ao entardecer em Canaã"
          legenda="Abraão e Sara em Canaã — ilustração a partir de Gênesis 12–23, sem retrato histórico do casal."
        />

        <div className="space-y-6">
          {ARTIGO.map((secao) => (
            <article key={secao.titulo} className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="font-serif text-[21px] font-semibold leading-snug text-[#1D2618] dark:text-[#F0EDE4]">
                  {secao.titulo}
                </h4>
                <Selo>{secao.selo}</Selo>
              </div>
              {secao.paragrafos.map((paragrafo) => (
                <p
                  key={paragrafo.slice(0, 32)}
                  className="text-[15px] leading-relaxed text-[#3E463B] dark:text-[#D5DAD2]"
                >
                  {paragrafo}
                </p>
              ))}
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {secao.referencias.map((referencia) => (
                  <Ref
                    key={referencia.rotulo}
                    hostBridge={hostBridge}
                    referencia={referencia}
                    contexto={secao.titulo}
                  />
                ))}
              </div>
            </article>
          ))}
        </div>

        <Figura
          src={IMG_JOSE_JACO}
          alt="José abraçando o pai Jacó idoso no Egito, com os meninos Efraim e Manassés ao lado, rostos inteiros"
          legenda="José reencontra Jacó no Egito, com Efraim e Manassés — ilustração a partir de Gênesis 46–48."
        />
      </section>

      <section
        id="genealogias-abraao-patriarcas-tribos"
        className="scroll-mt-20 space-y-5 rounded-2xl border border-[#E6E4DC] bg-white p-5 shadow-sm dark:border-[#323B36] dark:bg-[#1D2320] sm:p-6"
      >
        <div className="space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#A6843E] dark:text-[#DFB85C]">
            Árvore das doze tribos
          </p>
          <h3 className="font-serif text-[26px] font-semibold leading-tight text-[#1D2618] dark:text-[#F0EDE4]">
            Os doze filhos de Jacó, agrupados pelas mães
          </h3>
          <p className="text-sm leading-relaxed text-[#5C6458] dark:text-[#B5BDB6]">
            Toque numa tribo para abrir a ficha dela logo abaixo. Diná, a
            filha de Lia, completa a casa; José conta por Efraim e Manassés
            na partilha da terra, e Levi serve entre todas as tribos.
          </p>
        </div>

        <div className="rounded-2xl border border-[#3A2E18] bg-[#14100A] p-4 sm:p-5">
          <div className="text-center">
            <span className="inline-block rounded-full border border-[#C69B3A] px-4 py-1.5 font-serif text-[17px] font-semibold text-[#F5EBD0]">
              Jacó · Israel
            </span>
            <span className="mt-1 block text-xs text-[#C9B98F]">
              pai das doze tribos (Gn 35:23–26)
            </span>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {MAES.map((grupo) => (
              <div
                key={grupo.mae}
                className="rounded-xl border border-white/10 bg-white/5 p-3"
              >
                <p className="font-serif text-[16px] font-semibold text-[#DFB85C]">
                  {grupo.mae}
                </p>
                <p className="text-xs leading-relaxed text-[#C9B98F]">
                  {grupo.nota}
                </p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {grupo.tribos.map((id) => {
                    const item = TRIBOS.find((t) => t.id === id);
                    if (!item) return null;
                    const ativa = item.id === tribo.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setTriboId(item.id)}
                        aria-pressed={ativa}
                        className={`min-h-[40px] cursor-pointer rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                          ativa
                            ? 'border-[#DFB85C] bg-[#DFB85C] text-[#14100A]'
                            : 'border-[#C69B3A]/60 text-[#F5EBD0] hover:bg-[#DFB85C]/15'
                        }`}
                      >
                        {item.nome}
                      </button>
                    );
                  })}
                  {grupo.mae === 'Lia' ? (
                    <span className="inline-flex min-h-[40px] items-center rounded-full border border-dashed border-[#C69B3A]/50 px-3.5 py-1.5 text-sm text-[#C9B98F]">
                      Diná, a filha
                    </span>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </div>

        <Figura
          src={IMG_JACO_BENCAO}
          alt="Jacó idoso na cama abençoando os filhos adultos reunidos ao redor, rostos inteiros, luz dourada"
          legenda="Jacó abençoa os filhos no Egito — ilustração a partir de Gênesis 49, sem retrato histórico da família."
        />

        <article
          id="genealogias-abraao-patriarcas-ficha-tribo"
          className="scroll-mt-20 space-y-3 rounded-2xl border border-[#E6E4DC] bg-[#FAFAF7] p-4 dark:border-[#323B36] dark:bg-[#242B27] sm:p-5"
        >
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h4 className="font-serif text-[24px] font-semibold leading-tight text-[#1D2618] dark:text-[#F0EDE4]">
              Tribo de {tribo.nome}
            </h4>
            <span className="text-sm font-semibold text-[#8A6D2F] dark:text-[#DFB85C]">
              {tribo.hebraico}
            </span>
            <Selo>{tribo.ordem}</Selo>
          </div>
          <dl className="grid gap-3 text-[15px] leading-relaxed text-[#3E463B] dark:text-[#D5DAD2] sm:grid-cols-2">
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#A6843E] dark:text-[#DFB85C]">
                Significado do nome
              </dt>
              <dd className="mt-0.5">{tribo.significado}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#A6843E] dark:text-[#DFB85C]">
                Pai e mãe do patriarca
              </dt>
              <dd className="mt-0.5">Jacó e {tribo.mae}.</dd>
            </div>
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#A6843E] dark:text-[#DFB85C]">
                Descendência
              </dt>
              <dd className="mt-0.5">{tribo.descendencia}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#A6843E] dark:text-[#DFB85C]">
                Território associado
              </dt>
              <dd className="mt-0.5">{tribo.territorio}</dd>
            </div>
          </dl>
          <p className="text-[15px] leading-relaxed text-[#3E463B] dark:text-[#D5DAD2]">
            {tribo.historia}
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-[#E6E4DC] bg-white p-3.5 dark:border-[#323B36] dark:bg-[#1D2320]">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#A6843E] dark:text-[#DFB85C]">
                Bênção de Jacó
              </p>
              <p className="mt-1 text-sm leading-relaxed text-[#3E463B] dark:text-[#D5DAD2]">
                {tribo.bencaoJaco}
              </p>
              <div className="mt-2">
                <Ref
                  hostBridge={hostBridge}
                  referencia={tribo.bencaoJacoRef}
                  contexto={`Bênção de Jacó a ${tribo.nome}`}
                />
              </div>
            </div>
            <div className="rounded-xl border border-[#E6E4DC] bg-white p-3.5 dark:border-[#323B36] dark:bg-[#1D2320]">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#A6843E] dark:text-[#DFB85C]">
                Bênção de Moisés
              </p>
              <p className="mt-1 text-sm leading-relaxed text-[#3E463B] dark:text-[#D5DAD2]">
                {tribo.bencaoMoises}
              </p>
              {tribo.bencaoMoisesRef ? (
                <div className="mt-2">
                  <Ref
                    hostBridge={hostBridge}
                    referencia={tribo.bencaoMoisesRef}
                    contexto={`Bênção de Moisés a ${tribo.nome}`}
                  />
                </div>
              ) : null}
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {tribo.referencias.map((referencia) => (
              <Ref
                key={referencia.rotulo}
                hostBridge={hostBridge}
                referencia={referencia}
                contexto={`Tribo de ${tribo.nome}`}
              />
            ))}
          </div>
        </article>
      </section>

      <section
        id="genealogias-abraao-patriarcas-curiosidades"
        className="scroll-mt-20 space-y-5 rounded-2xl border border-[#E6E4DC] bg-white p-5 shadow-sm dark:border-[#323B36] dark:bg-[#1D2320] sm:p-6"
      >
        <div className="space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#A6843E] dark:text-[#DFB85C]">
            Curiosidades genealógicas
          </p>
          <h3 className="font-serif text-[26px] font-semibold leading-tight text-[#1D2618] dark:text-[#F0EDE4]">
            Primogenitura, adoção e direito familiar
          </h3>
        </div>
        <div className="space-y-6">
          {CURIOSIDADES.map((secao) => (
            <article key={secao.titulo} className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="font-serif text-[21px] font-semibold leading-snug text-[#1D2618] dark:text-[#F0EDE4]">
                  {secao.titulo}
                </h4>
                <Selo>{secao.selo}</Selo>
              </div>
              {secao.paragrafos.map((paragrafo) => (
                <p
                  key={paragrafo.slice(0, 32)}
                  className="text-[15px] leading-relaxed text-[#3E463B] dark:text-[#D5DAD2]"
                >
                  {paragrafo}
                </p>
              ))}
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {secao.referencias.map((referencia) => (
                  <Ref
                    key={referencia.rotulo}
                    hostBridge={hostBridge}
                    referencia={referencia}
                    contexto={secao.titulo}
                  />
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
