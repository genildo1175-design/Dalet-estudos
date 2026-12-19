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
import IMG_GERACOES from '../../assets/images/genealogias/geracoes-mesma-epoca.webp';
import IMG_HERANCA from '../../assets/images/genealogias/heranca-tribo-sacerdocio.webp';

/**
 * DALET | GENEALOGIAS, lote 8 (19 dez 2026): Publicação VIII —
 * grandes curiosidades genealógicas em artigos completos.
 * Contagens declaram o critério; tempo declara tradição e
 * modelo; nenhuma data absoluta é apresentada como certeza.
 * Sem repetir o comparador da Publicação VI nem as tabelas e
 * o laboratório das Publicações I–II: aqui as perguntas são
 * respondidas em síntese investigativa, com referência
 * clicável na janela flutuante já existente.
 */

interface CartaoNumero {
  rotulo: string;
  valor: string;
  nota: string;
  referencia: Referencia;
}

const CONTAGENS: CartaoNumero[] = [
  {
    rotulo: 'Adão a Abraão · Massorético e Samaritano',
    valor: '20 nomes',
    nota: 'Adão até Abraão, contando os dois extremos; são 19 intervalos entre gerações nomeadas.',
    referencia: r('gen', 'Gênesis', 11, 26, 'Gn 11:26'),
  },
  {
    rotulo: 'Adão a Abraão · Septuaginta e Lucas',
    valor: '21 nomes',
    nota: 'Cainã II entra entre Arfaxade e Salá; são 20 intervalos entre gerações nomeadas.',
    referencia: r('luc', 'Lucas', 3, 36, 'Lc 3:36'),
  },
  {
    rotulo: 'Abraão a Jesus · Mateus',
    valor: '41 nomes',
    nota: 'Nomes únicos de Abraão a Jesus; Mateus declara três blocos de quatorze com dobradiças.',
    referencia: r('mat', 'Mateus', 1, 17, 'Mt 1:17'),
  },
  {
    rotulo: 'Abraão a Jesus · Lucas',
    valor: '56 nomes',
    nota: 'De Jesus de volta a Abraão, contando os dois extremos; a linha passa por Natã.',
    referencia: r('luc', 'Lucas', 3, 34, 'Lc 3:34'),
  },
  {
    rotulo: 'Jesus a Adão · Lucas',
    valor: '76 nomes',
    nota: 'Setenta e seis nomes de Jesus a Adão e, depois dele, Deus como último elo.',
    referencia: r('luc', 'Lucas', 3, 38, 'Lc 3:38'),
  },
];

const TEMPOS: CartaoNumero[] = [
  {
    rotulo: 'Adão a Abraão · Texto Massorético',
    valor: '1.948 anos',
    nota: 'Soma de Gênesis 5 e 11 no modelo Terá aos 70 anos nomeados; com Terá aos 130, soma 2.008.',
    referencia: r('gen', 'Gênesis', 11, 26, 'Gn 11:26'),
  },
  {
    rotulo: 'Adão a Abraão · Pentateuco Samaritano',
    valor: '2.249 anos',
    nota: 'Mesma soma dentro da tradição samaritana, sem misturar números das outras tradições.',
    referencia: r('gen', 'Gênesis', 11, 32, 'Gn 11:32'),
  },
  {
    rotulo: 'Adão a Abraão · Septuaginta',
    valor: '3.314 anos',
    nota: 'Inclui Cainã II e os cem anos a mais de vários patriarcas; com Terá aos 130, soma 3.374.',
    referencia: r('luc', 'Lucas', 3, 36, 'Lc 3:36'),
  },
  {
    rotulo: 'Adão a Jesus · modelo ilustrativo',
    valor: 'cerca de 3,9–5,3 mil anos',
    nota: 'Se Abraão for situado por volta de 2000 a.C. só como modelo redondo: 3.948 no Massorético, 4.249 no Samaritano e 5.314 na Septuaginta.',
    referencia: r('mat', 'Mateus', 1, 1, 'Mt 1:1'),
  },
];

const GERACOES_TEMPO: SecaoArtigo[] = [
  {
    titulo: 'Quantas gerações de Adão a Abraão e de Adão a Jesus?',
    selo: 'Contagem com critério declarado',
    paragrafos: [
      'A resposta depende primeiro do critério: contar nomes incluindo os dois extremos ou contar intervalos entre pai e filho. De Adão a Abraão, o Texto Massorético e o Pentateuco Samaritano trazem 20 nomes — Adão, Sete, Enos, Cainã, Maalalel, Jarede, Enoque, Matusalém, Lameque, Noé, Sem, Arfaxade, Salá, Éber, Pelegue, Reú, Serugue, Naor, Terá e Abraão — ou seja, 19 intervalos. A Septuaginta e Lucas acrescentam Cainã II entre Arfaxade e Salá: 21 nomes e 20 intervalos. Dizer apenas “vinte gerações” sem declarar tradição e critério esconde metade da resposta.',
      'De Abraão a Jesus, Mateus traz 41 nomes únicos, embora declare três blocos de quatorze gerações com Davi e Jeconias como dobradiças da estrutura. Lucas traz 56 nomes de Jesus de volta a Abraão. Somando o caminho inteiro pela lista de Lucas, são 76 nomes de Jesus a Adão, ou 75 intervalos, e depois Adão é chamado filho de Deus. Não existe, portanto, uma única contagem “oficial” sem dizer qual lista está sendo seguida e se os extremos entram na conta.',
    ],
    referencias: [
      r('gen', 'Gênesis', 5, 3, 'Gn 5:3'),
      r('gen', 'Gênesis', 11, 26, 'Gn 11:26'),
      r('luc', 'Lucas', 3, 36, 'Lc 3:36'),
      r('mat', 'Mateus', 1, 17, 'Mt 1:17'),
      r('luc', 'Lucas', 3, 38, 'Lc 3:38'),
    ],
  },
  {
    titulo: 'Quanto tempo de Adão a Abraão — e até Jesus?',
    selo: 'Cálculo por tradição · modelo declarado',
    paragrafos: [
      'Gênesis 5 e 11 permitem somar idades de gerar dentro de cada tradição textual, sem misturar conjuntos. No modelo em que Abrão nasce quando Terá tem 70 anos — os três filhos são nomeados juntos nessa idade, sem dizer que nasceram no mesmo ano —, Adão a Abraão soma 1.948 anos no Texto Massorético, 2.249 no Pentateuco Samaritano e 3.314 na Septuaginta. Se Abrão nascer quando Terá tem 130 anos, leitura ligada à saída de Harã aos 75 anos de Abraão depois da morte de Terá, somam-se 60 anos no Massorético e na Septuaginta. O laboratório da Publicação II mostra a conta pessoa por pessoa.',
      'De Abraão a Jesus não há uma cadeia completa de idades de gerar para somar do mesmo jeito: há reinados, exílio, períodos sem idade registrada e listas seletivas. Por isso qualquer total Adão–Jesus mistura soma bíblica inicial com data histórica estimada para Abraão. Como modelo apenas ilustrativo, situando Abraão por volta de 2000 a.C., o total fica cerca de 3.948 anos no Massorético, 4.249 no Samaritano e 5.314 na Septuaginta. Mudar a data estimada de Abraão muda o total; apresentar um número fechado como certeza seria fingir precisão que as fontes não entregam.',
    ],
    referencias: [
      r('gen', 'Gênesis', 11, 26, 'Gn 11:26'),
      r('gen', 'Gênesis', 11, 32, 'Gn 11:32'),
      r('gen', 'Gênesis', 12, 4, 'Gn 12:4'),
      r('mat', 'Mateus', 1, 1, 'Mt 1:1'),
    ],
  },
  {
    titulo: 'Mateus e Lucas contam gerações diferentes por quê?',
    selo: 'Síntese · sem repetir o comparador',
    paragrafos: [
      'Mateus organiza a história em três blocos de quatorze e omite nomes conhecidos da lista de reis para fechar a estrutura. Lucas sobe por Natã, não por Salomão, inclui muito mais nomes entre Davi e José e continua antes de Abraão até Adão. A diferença de contagem não é erro de soma dentro de uma mesma lista: são listas com começo, caminho, direção e propósito diferentes. Mateus prova filho de Davi e filho de Abraão; Lucas apresenta Jesus ligado a toda a humanidade.',
      'As explicações para a divergência — levirato, linhagem de Maria, linha real contra linha familiar e tradições independentes — estão tratadas com dificuldades e limites na Publicação VI, e esta curiosidade não as repete como se fossem novas. O ponto aqui é de método: antes de perguntar “quantas gerações?”, é preciso perguntar “na lista de quem, de onde até onde, contando nomes ou intervalos, e com quais omissões declaradas?”. Genealogia bíblica é documento teológico e familiar, não planilha moderna de registro civil.',
    ],
    referencias: [
      r('mat', 'Mateus', 1, 17, 'Mt 1:17'),
      r('luc', 'Lucas', 3, 23, 'Lc 3:23'),
      r('luc', 'Lucas', 3, 31, 'Lc 3:31'),
      r('1cr', '1 Crônicas', 3, 11, '1Cr 3:11'),
    ],
  },
];

const CONTEMPORANEOS_MULHERES: SecaoArtigo[] = [
  {
    titulo: 'Quem viveu na mesma época que quem?',
    selo: 'Cálculo no Texto Massorético · modelo declarado',
    paragrafos: [
      'Com vidas de séculos em Gênesis 5, as gerações se empilham. Na contagem do Texto Massorético, Adão nasce no ano zero da soma e morre aos 930; Lameque, pai de Noé, nasce no ano 874. Logo, Adão alcança até Lameque — nove nomes contando com ele, oito gerações depois dele — mas não conhece Noé, que nasce no ano 1.056. Quando Noé nasce, ainda vivem Enos, Cainã, Maalalel, Jarede, Matusalém e Lameque: sete patriarcas nomeados ao mesmo tempo, contando o recém-nascido. Sete já morreu pouco antes, e Enoque foi transladado.',
      'Depois do Dilúvio, a sobreposição continua menor, mas ainda impressionante no mesmo modelo: Sem nasce 98 anos antes do Dilúvio e vive 600 anos; Abraão nasce no ano 1.948 da contagem, quando Sem ainda teria cerca de 210 anos de vida restantes pela soma. Éber também atravessaria o nascimento de Abraão. Isso não prova que tenham se encontrado — a Bíblia não narra encontro de Sem com Abraão —, apenas mostra o que a aritmética das idades produz dentro daquela tradição. Nas outras tradições, os encontros possíveis mudam, e o gráfico da Publicação I recalcula sem misturar números.',
    ],
    referencias: [
      r('gen', 'Gênesis', 5, 5, 'Gn 5:5'),
      r('gen', 'Gênesis', 5, 28, 'Gn 5:28'),
      r('gen', 'Gênesis', 5, 32, 'Gn 5:32'),
      r('gen', 'Gênesis', 11, 10, 'Gn 11:10'),
      r('gen', 'Gênesis', 11, 11, 'Gn 11:11'),
    ],
  },
  {
    titulo: 'Quantas gerações poderiam conviver ao mesmo tempo?',
    selo: 'Cálculo e limite declarados',
    paragrafos: [
      'No ponto mais cheio de Gênesis 5, sete gerações nomeadas convivem no nascimento de Noé, segundo a soma massorética. Isso acontece porque os filhos mencionados nascem quando os pais já têm entre 65 e 187 anos, mas os pais continuam vivendo séculos depois. A memória das origens, dentro do relato, não precisaria atravessar dezenas de transmissores: Adão alcança Lameque, Matusalém atravessa de Enoque até o ano do Dilúvio e Noé recebe a história de uma cadeia curta de bocas muito velhas.',
      'O limite precisa ser dito junto: “poderiam conviver” é conclusão aritmética das idades registradas, não registro de conversa, visita ou conhecimento pessoal entre todos eles. Também não se deve transformar a soma em cronologia absoluta da humanidade sem declarar tradição, modelo de Terá e pressupostos. A curiosidade é legítima e fascinante; o exagero começa quando cálculo vira certeza histórica maior do que o texto sustenta.',
    ],
    referencias: [
      r('gen', 'Gênesis', 5, 24, 'Gn 5:24'),
      r('gen', 'Gênesis', 5, 27, 'Gn 5:27'),
      r('gen', 'Gênesis', 7, 6, 'Gn 7:6'),
    ],
  },
  {
    titulo: 'Quais genealogias apresentam mulheres — e por quê?',
    selo: 'Texto bíblico e interpretação declarada',
    paragrafos: [
      'Mulheres aparecem mais do que o leitor apressado percebe. Eva é mãe de todos os viventes; Ada, Zilá e Naamá surgem na casa de Lameque; Sara, Agar, Rebeca, Lia, Raquel, Bila, Zilpa e Diná estruturam a família patriarcal; as filhas de Zelofeade defendem herança; Rute entra na linhagem de Davi; Bate-Seba é mãe de Salomão e Natã; Serua, mãe de Jeroboão, e muitas mães de reis de Judá são nomeadas em Reis e Crônicas; Serah, filha de Aser, é lembrada entre os que desceram ao Egito. Mateus concentra o fenômeno ao nomear Tamar, Raabe, Rute, a mulher de Urias e Maria.',
      'Elas costumam aparecer quando a linhagem muda de rumo: promessa em risco, herança sem filho homem, estrangeira incorporada, escândalo que não é apagado, mãe que identifica qual filho de rei com várias esposas está em questão. Em listas de reis, nomear a mãe também distingue meio-irmãos e casas rivais. A interpretação de que Mateus destaca graça e inclusão é forte, mas não deve apagar a função prática anterior: em Israel, mãe, casa e herança eram informação genealógica real, não enfeite.',
    ],
    referencias: [
      r('gen', 'Gênesis', 3, 20, 'Gn 3:20'),
      r('gen', 'Gênesis', 4, 23, 'Gn 4:23'),
      r('num', 'Números', 27, 7, 'Nm 27:7'),
      r('rut', 'Rute', 4, 17, 'Rt 4:17'),
      r('mat', 'Mateus', 1, 5, 'Mt 1:5'),
      r('1re', '1 Reis', 11, 26, '1Rs 11:26'),
    ],
  },
];

const LISTAS: SecaoArtigo[] = [
  {
    titulo: 'Qual é a genealogia mais extensa da Bíblia?',
    selo: 'Resposta por critério',
    paragrafos: [
      'Depende do que se chama extensa. Como cadeia contínua de nomes de uma pessoa até o antepassado mais distante, Lucas 3 é a mais longa: 76 nomes de Jesus a Adão, e Deus como último elo. Como volume de material genealógico, 1 Crônicas 1–9 é maior: começa em Adão, atravessa tribos, casa de Davi, sacerdotes, levitas e moradores de Jerusalém depois do exílio, em nove capítulos de listas. Como multidão contada por famílias, Esdras 2 e Neemias 7 somam 42.360 pessoas da assembleia, mas não são uma cadeia pai-filho.',
      'A pergunta, portanto, tem três respostas honestas conforme o critério: Lucas para cadeia contínua, Crônicas para corpus genealógico e Esdras/Neemias para assembleia contada. Misturar os critérios produz recorde falso. Também vale lembrar Gênesis 10, a tábua das nações, extensa em povos e territórios, mas organizada por descendências ramificadas, não por uma única linha.',
    ],
    referencias: [
      r('luc', 'Lucas', 3, 38, 'Lc 3:38'),
      r('1cr', '1 Crônicas', 1, 1, '1Cr 1:1'),
      r('1cr', '1 Crônicas', 9, 1, '1Cr 9:1'),
      r('esd', 'Esdras', 2, 64, 'Ed 2:64'),
      r('gen', 'Gênesis', 10, 32, 'Gn 10:32'),
    ],
  },
  {
    titulo: 'Quais genealogias são interrompidas — e o que isso significa?',
    selo: 'Texto bíblico',
    paragrafos: [
      'Algumas linhas param porque a história muda de foco: Abel morre sem descendência registrada; o ramo de Caim é listado até os filhos de Lameque e não atravessa o Dilúvio; Esaú vira Edom e sai da linha da promessa sem deixar de ser irmão; Saul perde o reino e sua casa não continua no trono; as dinastias do Norte quebram em golpes sucessivos; a casa de Eli perde o sacerdócio; Jeconias continua tendo descendentes, mas nenhum deles volta a sentar-se no trono de Davi em Judá; famílias pós-exílicas sem prova ficam fora da função sacerdotal até decisão posterior.',
      'Interrupção genealógica pode significar coisas diferentes: morte sem filhos, perda de ofício, perda de trono, saída do foco narrativo, exílio ou falta de documento. Não se deve ler toda interrupção como extinção biológica. A casa de Davi é o exemplo maior: o trono é interrompido, a descendência continua em Salatiel e Zorobabel sem coroa, e as genealogias de Jesus retomam o fio séculos depois. A Bíblia distingue sangue, ofício, direito e registro — e a curiosidade fica interessante justamente quando essas camadas não são confundidas.',
    ],
    referencias: [
      r('gen', 'Gênesis', 4, 8, 'Gn 4:8'),
      r('gen', 'Gênesis', 36, 1, 'Gn 36:1'),
      r('1sa', '1 Samuel', 2, 31, '1Sm 2:31'),
      r('jer', 'Jeremias', 22, 30, 'Jr 22:30'),
      r('esd', 'Esdras', 2, 62, 'Ed 2:62'),
      r('mat', 'Mateus', 1, 12, 'Mt 1:12'),
    ],
  },
  {
    titulo: 'Por que algumas listas começam pelo pai e outras pelo filho?',
    selo: 'Texto bíblico',
    paragrafos: [
      'A direção da lista revela a pergunta que ela responde. Quando começa pelo antepassado e desce — “Adão gerou Sete”, “Abraão gerou Isaque”, Mateus de Abraão a Jesus —, a genealogia conta promessa em movimento, história que avança e descendência que se cumpre. É a direção da narrativa: quem veio de quem até chegar ao personagem em foco.',
      'Quando começa pelo filho e sobe — Lucas de Jesus até Adão, Esdras subindo até Arão para provar sacerdócio, listas de moradores que voltam às casas paternas —, a pergunta é identidade e credencial: quem é esta pessoa, a que casa pertence, que direito ela tem de servir, herdar ou voltar? A mesma família pode ser lida nos dois sentidos. Direção não é detalhe de formatação; é função do documento.',
    ],
    referencias: [
      r('gen', 'Gênesis', 5, 3, 'Gn 5:3'),
      r('mat', 'Mateus', 1, 2, 'Mt 1:2'),
      r('luc', 'Lucas', 3, 23, 'Lc 3:23'),
      r('esd', 'Esdras', 7, 1, 'Ed 7:1'),
      r('esd', 'Esdras', 7, 5, 'Ed 7:5'),
    ],
  },
];

const IDENTIDADE: SecaoArtigo[] = [
  {
    titulo: 'Qual é a importância dos primogênitos — e por que tantos são preteridos?',
    selo: 'Texto bíblico',
    paragrafos: [
      'O primogênito tinha posição, responsabilidade e porção dobrada na herança; Deuteronômio protege o filho mais velho mesmo quando ele é filho da esposa menos amada, impedindo o pai de transferir o direito por favoritismo. Primogenitura era instituição séria de casa, terra e continuidade. Por isso as reversões chamam atenção: Isaque é escolhido em vez de Ismael, Jacó recebe a bênção em vez de Esaú, José recebe porção de primogênito enquanto Judá recebe o cetro, Efraim é posto diante de Manassés, Davi é o caçula de Jessé e Salomão reina em vez de Adonias.',
      'O padrão não ensina desprezo pela ordem da família; ensina que direito natural não controla a promessa. Ao mesmo tempo, a lei protege o primogênito de injustiça doméstica, mostrando que eleição divina e justiça familiar não são a mesma coisa. Genealogia registra as duas tensões: quem nasceu primeiro e quem carregou a linha. Confundir primogenitura biológica, porção dobrada, bênção patriarcal e sucessão ao trono gera leituras erradas de várias histórias.',
    ],
    referencias: [
      r('deu', 'Deuteronômio', 21, 17, 'Dt 21:17'),
      r('gen', 'Gênesis', 25, 23, 'Gn 25:23'),
      r('gen', 'Gênesis', 48, 14, 'Gn 48:14'),
      r('1cr', '1 Crônicas', 5, 1, '1Cr 5:1'),
      r('1cr', '1 Crônicas', 5, 2, '1Cr 5:2'),
      r('1sa', '1 Samuel', 16, 11, '1Sm 16:11'),
    ],
  },
  {
    titulo: 'Como as genealogias preservavam a identidade das tribos?',
    selo: 'Texto bíblico',
    paragrafos: [
      'Tribo, clã e casa paterna organizavam censo, serviço militar, acampamento, oferta dos príncipes, sorteio da terra e limites de herança. Saber de quem a pessoa descendia dizia onde ela morava, com quem marchava, que terra a família devia recuperar no Jubileu e a quem cabia resgatar parente ou propriedade. Quando filhas herdeiras se casavam, a preocupação de Números 36 era que a herança não passasse de uma tribo para outra e desorganizasse o mapa das famílias.',
      'Depois do exílio, essa identidade vira sobrevivência documental: voltar a Jerusalém era também voltar a uma casa, a uma cidade e a uma função. A genealogia preservava memória quando rei, templo e terra tinham sido perdidos. Por isso listas que parecem áridas para o leitor moderno eram, para Israel, certidão de pertencimento e mapa de responsabilidades.',
    ],
    referencias: [
      r('num', 'Números', 1, 2, 'Nm 1:2'),
      r('num', 'Números', 26, 53, 'Nm 26:53'),
      r('num', 'Números', 36, 7, 'Nm 36:7'),
      r('lev', 'Levítico', 25, 10, 'Lv 25:10'),
      r('nee', 'Neemias', 7, 5, 'Ne 7:5'),
    ],
  },
  {
    titulo: 'Genealogia, herança e sacerdócio: nome que abre portas',
    selo: 'Texto bíblico',
    paragrafos: [
      'Herança dependia de parentesco reconhecido: filhas de Zelofeade recebem terra porque não há filho homem; o resgatador próximo pode comprar o campo de Noemi e casar com Rute para levantar o nome do morto; o ano do Jubileu devolve propriedades às famílias. Sacerdócio dependia ainda mais estritamente de descendência: levitas servem, mas só descendentes de Arão exercem o sacerdócio; depois do exílio, quem não achou o registro foi excluído como impuro para o sacerdócio até que um sacerdote consultasse Urim e Tumim.',
      'Isso explica por que genealogia podia abrir ou fechar portas. Não era vaidade de sobrenome: era terra para comer, função no templo, lugar na assembleia e direito de resgate. Também explica a dor de quem ficou sem prova em Esdras 2: a ausência de documento não provava ausência de sangue, mas impedia o exercício público da função. A revista mantém essa distinção porque ela protege pessoas reais das listas de virarem apenas números.',
    ],
    referencias: [
      r('num', 'Números', 27, 7, 'Nm 27:7'),
      r('rut', 'Rute', 4, 5, 'Rt 4:5'),
      r('lev', 'Levítico', 25, 25, 'Lv 25:25'),
      r('num', 'Números', 18, 7, 'Nm 18:7'),
      r('esd', 'Esdras', 2, 62, 'Ed 2:62'),
      r('esd', 'Esdras', 2, 63, 'Ed 2:63'),
    ],
  },
  {
    titulo: 'Por que as genealogias eram tão importantes para Israel?',
    selo: 'Síntese histórica e teológica',
    paragrafos: [
      'Porque Israel se entendia como povo nascido de promessa, organizado em tribos, assentado numa terra repartida por famílias e servido por um sacerdócio hereditário. Genealogia ligava passado e futuro: dizia de onde a pessoa vinha, a que casa pertencia, que terra devia guardar, que função podia exercer e em qual história maior sua vida estava inserida. Em tempos de monarquia, sustentava legitimidade; no exílio, sustentava identidade sem rei; no retorno, sustentava reconstrução; no Novo Testamento, sustenta a afirmação de que Jesus é filho de Abraão, filho de Davi e filho de Adão.',
      'Também há teologia na forma seca das listas. Cada “gerou” depois da queda é uma recusa da morte como última palavra; cada nome preservado depois do exílio é memória contra o apagamento; cada mulher nomeada, estrangeiro incorporado e ramo interrompido impede uma história limpa demais. Ler genealogias devagar é descobrir que a Bíblia guarda nomes porque pessoas importam — e porque a promessa atravessa famílias reais, com fé, pecado, perda, documento e esperança.',
    ],
    referencias: [
      r('gen', 'Gênesis', 12, 3, 'Gn 12:3'),
      r('num', 'Números', 26, 53, 'Nm 26:53'),
      r('esd', 'Esdras', 2, 64, 'Ed 2:64'),
      r('mat', 'Mateus', 1, 1, 'Mt 1:1'),
      r('luc', 'Lucas', 3, 38, 'Lc 3:38'),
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

function CartoesNumeros({
  titulo,
  descricao,
  cartoes,
  hostBridge,
}: {
  titulo: string;
  descricao: string;
  cartoes: CartaoNumero[];
  hostBridge: GenealogyHostBridge;
}) {
  return (
    <article className="space-y-3 rounded-2xl border border-[#3A2E18] bg-[#14100A] p-4 sm:p-5">
      <div className="space-y-1">
        <h4 className="font-serif text-[22px] font-semibold leading-tight text-[#F5EBD0]">
          {titulo}
        </h4>
        <p className="text-sm leading-relaxed text-[#E8DFC8]">{descricao}</p>
      </div>
      <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
        {cartoes.map((cartao) => (
          <div
            key={cartao.rotulo}
            className="min-w-0 rounded-xl border border-white/15 bg-white/5 p-3.5"
          >
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#C9B98F]">
              {cartao.rotulo}
            </p>
            <p className="mt-1 font-serif text-[24px] font-semibold leading-tight tabular-nums text-[#F5EBD0]">
              {cartao.valor}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-[#E8DFC8]">
              {cartao.nota}
            </p>
            <div className="mt-2.5">
              <Ref
                hostBridge={hostBridge}
                referencia={cartao.referencia}
                contexto={cartao.rotulo}
              />
            </div>
          </div>
        ))}
      </div>
    </article>
  );
}

export function CuriosidadesGenealogicas({
  hostBridge,
}: {
  hostBridge: GenealogyHostBridge;
}) {
  return (
    <div className="space-y-5">
      <SecaoRevista
        id="genealogias-curiosidades-geracoes-tempo"
        rotulo="Publicação VIII · contagens e tempo"
        titulo="Quantas gerações, quanto tempo?"
        descricao="Artigos completos, não respostas curtas: cada número declara lista, tradição, critério e modelo. Nenhuma data absoluta é apresentada como certeza."
      >
        <Figura
          src={IMG_GERACOES}
          alt="Patriarca idoso com filhos, netos e crianças ao redor de pergaminhos em branco e ampulheta, rostos inteiros"
          legenda="Gerações reunidas em torno da memória familiar — ilustração de estudo, sem documento histórico retratado."
        />
        <CartoesNumeros
          titulo="Contagens com critério declarado"
          descricao="Nomes incluindo os dois extremos não são a mesma coisa que intervalos entre gerações. A tradição textual também muda a conta."
          cartoes={CONTAGENS}
          hostBridge={hostBridge}
        />
        <CartoesNumeros
          titulo="Tempo com tradição e modelo declarados"
          descricao="A soma de Gênesis 5 e 11 é feita dentro de uma só tradição. O total até Jesus mistura essa soma com data estimada de Abraão e, por isso, é modelo ilustrativo."
          cartoes={TEMPOS}
          hostBridge={hostBridge}
        />
        <BlocoArtigo secoes={GERACOES_TEMPO} hostBridge={hostBridge} />
      </SecaoRevista>

      <SecaoRevista
        id="genealogias-curiosidades-contemporaneos-mulheres"
        rotulo="Publicação VIII · vidas sobrepostas"
        titulo="Quem viveu junto — e onde estão as mulheres?"
        descricao="A aritmética das idades mostra gerações convivendo por séculos; as mulheres nomeadas mostram onde a linhagem muda de rumo."
      >
        <BlocoArtigo
          secoes={CONTEMPORANEOS_MULHERES}
          hostBridge={hostBridge}
        />
      </SecaoRevista>

      <SecaoRevista
        id="genealogias-curiosidades-listas"
        rotulo="Publicação VIII · forma das listas"
        titulo="Listas extensas, interrompidas e em duas direções"
        descricao="A genealogia mais extensa depende do critério; interrupção pode ser morte, ofício, trono, exílio ou documento; e a direção da lista revela a pergunta que ela responde."
      >
        <BlocoArtigo secoes={LISTAS} hostBridge={hostBridge} />
      </SecaoRevista>

      <SecaoRevista
        id="genealogias-curiosidades-identidade"
        rotulo="Publicação VIII · herança e identidade"
        titulo="Primogênitos, tribos, herança e sacerdócio"
        descricao="Genealogia em Israel era terra, função, pertencimento e memória da promessa — não vaidade de sobrenome."
      >
        <Figura
          src={IMG_HERANCA}
          alt="Sacerdote levita com pergaminho em branco diante de família israelita e marcos de pedra da terra herdada, rostos inteiros"
          legenda="Nome, terra e função — ilustração a partir das leis de herança e do sacerdócio, sem retrato histórico."
        />
        <BlocoArtigo secoes={IDENTIDADE} hostBridge={hostBridge} />
      </SecaoRevista>
    </div>
  );
}
