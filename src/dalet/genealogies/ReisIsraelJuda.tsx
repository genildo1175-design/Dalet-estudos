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
import IMG_JESSE_DAVI from '../../assets/images/genealogias/jesse-davi-samuel.webp';
import IMG_DIVISAO from '../../assets/images/genealogias/divisao-do-reino.webp';
import IMG_JOSIAS from '../../assets/images/genealogias/josias-livro-da-lei.webp';

/**
 * DALET | GENEALOGIAS, lote 5 (19 dez 2026): Publicação IV —
 * reis de Israel e de Judá, de Davi ao exílio (1 Samuel–2 Reis,
 * 1–2 Crônicas). Artigo completo, duas árvores separadas —
 * Reino do Norte e Reino do Sul — clicáveis até a ficha de cada
 * rei, e tabelas cronológicas com parentesco, sucessão e
 * duração de reinado. Descendência familiar e sucessão política
 * ao trono são distinguidas em cada linha; divergência entre
 * Reis e Crônicas é declarada, e nenhuma data absoluta é
 * apresentada como certeza. Referência clicável abre a janela
 * flutuante já existente. Sem tocar no core, sem duplicar
 * árvore focal, busca, fichas, comparações e laboratório.
 */

const ARTIGO: SecaoArtigo[] = [
  {
    titulo: 'Jessé e Davi: o filho mais novo vira tronco de uma casa',
    selo: 'Texto bíblico',
    paragrafos: [
      'A genealogia dos reis começa numa casa de Belém. Jessé, filho de Obede e neto de Rute e Boaz, apresenta sete filhos a Samuel — e o profeta rejeita todos: “o homem vê o que está diante dos olhos, porém o Senhor olha para o coração”. O oitavo, Davi, está no campo com as ovelhas. Ungido ainda jovem, ele só reina anos depois: sete anos sobre Judá em Hebrom e trinta e três sobre todo o Israel em Jerusalém, quarenta ao todo, começando aos trinta anos.',
      'O centro genealógico do reinado é a promessa de 2 Samuel 7: “a tua casa e o teu reino serão firmados para sempre diante de ti”. Casa, aqui, é descendência: a partir de Davi, a genealogia deixa de ser só família e vira dinastia. É por isso que Mateus chama Jesus de “filho de Davi” antes de qualquer outro título, e é por isso que esta publicação segue dois fios ao mesmo tempo — quem nasceu de quem e quem sentou no trono depois de quem. Nem sempre são a mesma pessoa.',
    ],
    referencias: [
      r('1sa', '1 Samuel', 16, 7, '1Sm 16:7'),
      r('1sa', '1 Samuel', 16, 13, '1Sm 16:13'),
      r('2sa', '2 Samuel', 5, 4, '2Sm 5:4'),
      r('2sa', '2 Samuel', 7, 16, '2Sm 7:16'),
      r('rut', 'Rute', 4, 17, 'Rt 4:17'),
    ],
  },
  {
    titulo: 'Salomão e Natã: dois filhos, dois fios da linhagem',
    selo: 'Texto bíblico',
    paragrafos: [
      'Davi teve muitos filhos, mas a genealogia de Jesus bifurca em dois deles, ambos filhos de Bate-Seba segundo 1 Crônicas 3:5: Salomão, que herda o trono, e Natã, que nunca reinou. Mateus segue a linha real de Salomão, rei a rei, até o exílio; Lucas segue a linha de Natã, sem reis, até o mesmo período. A sucessão política e a descendência familiar se separam já na segunda geração da casa de Davi — e voltam a se encontrar em Salatiel e Zorobabel, depois do exílio.',
      'Salomão reina quarenta anos, constrói o templo e termina o reinado sob a censura do texto: esposas estrangeiras, altares a outros deuses e trabalho forçado que pesou sobre as tribos do norte. Ao morrer, deixa a Roboão um reino rico e uma fratura pronta. A divisão que vem a seguir não é acidente genealógico: é o desfecho político de uma geração de peso sobre o povo, anunciado pelo profeta Aías ainda em vida de Salomão.',
    ],
    referencias: [
      r('1cr', '1 Crônicas', 3, 5, '1Cr 3:5'),
      r('1re', '1 Reis', 11, 42, '1Rs 11:42'),
      r('1re', '1 Reis', 11, 31, '1Rs 11:31'),
      r('mat', 'Mateus', 1, 6, 'Mt 1:6'),
      r('luc', 'Lucas', 3, 31, 'Lc 3:31'),
    ],
  },
  {
    titulo: 'Roboão e Jeroboão: a divisão do reino',
    selo: 'Texto bíblico',
    paragrafos: [
      'Roboão, filho de Salomão e da amonita Naamá, vai a Siquém para ser confirmado rei e recebe o pedido das tribos: aliviar o jugo do pai. Os anciãos aconselham servir ao povo; os jovens da corte aconselham responder com dureza — “meu dedo mínimo é mais grosso do que os lombos de meu pai”. Roboão escolhe a dureza, e dez tribos se separam com o grito que encerra a unidade: “Que parte temos nós com Davi? Às tuas tendas, ó Israel!”.',
      'Jeroboão, filho de Nebate, da tribo de Efraim e antigo oficial de Salomão fugido para o Egito, é feito rei do Norte. Com medo de que o povo volte a Jerusalém para sacrificar e o coração torne a Roboão, levanta bezerros de ouro em Betel e Dã e cria sacerdócio e festa próprios. O texto de Reis repete por séculos a mesma sentença sobre os reis do Norte: andaram “no caminho de Jeroboão, filho de Nebate, que fez Israel pecar”. A genealogia do Norte nasce, assim, sem promessa dinástica: cada casa que sobe pode cair — e cai.',
    ],
    referencias: [
      r('1re', '1 Reis', 12, 14, '1Rs 12:14'),
      r('1re', '1 Reis', 12, 16, '1Rs 12:16'),
      r('1re', '1 Reis', 12, 20, '1Rs 12:20'),
      r('1re', '1 Reis', 12, 28, '1Rs 12:28'),
      r('1re', '1 Reis', 14, 21, '1Rs 14:21'),
    ],
  },
  {
    titulo: 'O Reino do Norte: nove casas em dois séculos',
    selo: 'Texto bíblico',
    paragrafos: [
      'Israel, o reino do Norte, tem dezenove reis em cerca de dois séculos e nenhuma dinastia longa. A casa de Jeroboão dura dois reis: Nadabe é assassinado por Baasa, que extermina a família inteira. A casa de Baasa dura dois: Elá é assassinado por Zinri, que reina sete dias e se queima no palácio. Onri, comandante do exército, vence a guerra civil contra Tibni, compra o monte de Samaria e funda a casa mais forte do Norte — Onri, Acabe, Acazias e Jorão. É a casa de Acabe e Jezabel, a do confronto com Elias no Carmelo e a da vinha de Nabote.',
      'Jeú, ungido por ordem de Eliseu, extermina a casa de Acabe e também Acazias de Judá, e recebe a promessa de quatro gerações no trono: Jeú, Jeoacaz, Jeoás, Jeroboão II e Zacarias. Jeroboão II, com quarenta e um anos, é o reinado mais longo e próspero do Norte — e o que Amós e Oseias denunciam por injustiça. Depois dele, o reino desaba em assassinatos: Zacarias morto por Salum, Salum por Menaém, Pecaías por Peca, Peca por Oseias. Sob Oseias, Samaria cai diante da Assíria e as dez tribos são deportadas. No Norte, quase nenhum rei sem sucessor direto deixou o trono em paz: a sucessão foi, repetidas vezes, um golpe.',
    ],
    referencias: [
      r('1re', '1 Reis', 15, 27, '1Rs 15:27'),
      r('1re', '1 Reis', 16, 15, '1Rs 16:15'),
      r('1re', '1 Reis', 16, 24, '1Rs 16:24'),
      r('2re', '2 Reis', 10, 30, '2Rs 10:30'),
      r('2re', '2 Reis', 17, 6, '2Rs 17:6'),
    ],
  },
  {
    titulo: 'O Reino do Sul: a casa de Davi, Atalia e o menino escondido',
    selo: 'Texto bíblico',
    paragrafos: [
      'Judá, o reino do Sul, é o contrário genealógico do Norte: vinte governantes em cerca de três séculos e meio, e todos — com uma exceção — descendentes de Davi. Roboão, Abias, Asa, Josafá: a linha desce de pai para filho, com reis censurados e reis elogiados, mas sem troca de casa. A exceção é Atalia, filha da casa de Acabe e mãe de Acazias: quando Jeú mata o filho dela, Atalia extermina a descendência real e toma o trono por seis anos. É a única pessoa a reinar em Judá sem ser descendente de Davi.',
      'Um único menino escapa: Joás, filho de Acazias, escondido pela tia Jeoseba e pelo sacerdote Joiada no templo por seis anos. Aos sete anos, é coroado diante do povo, Atalia é executada e a casa de Davi volta ao trono. O episódio é o ponto em que a promessa de 2 Samuel 7 quase se apaga na história — e a genealogia registra o nome de quem a preservou: Jeoseba, filha do rei Jorão, que o texto não esquece de nomear. Depois de Joás vêm Amazias, Uzias e Jotão, reinados longos, e a linha segue sem interrupção.',
    ],
    referencias: [
      r('2re', '2 Reis', 11, 1, '2Rs 11:1'),
      r('2re', '2 Reis', 11, 2, '2Rs 11:2'),
      r('2re', '2 Reis', 11, 21, '2Rs 11:21'),
      r('2cr', '2 Crônicas', 22, 11, '2Cr 22:11'),
      r('1re', '1 Reis', 15, 11, '1Rs 15:11'),
    ],
  },
  {
    titulo: 'Ezequias, Manassés e Josias: reforma, queda e o livro achado',
    selo: 'Texto bíblico',
    paragrafos: [
      'Acaz entrega Judá à sombra da Assíria; o filho Ezequias faz o contrário: remove os altos, quebra a serpente de bronze de Moisés, celebra a Páscoa com gente do Norte e vê Jerusalém cercada por Senaqueribe sem cair. O texto o elogia sem paralelo entre os reis de Judá: “depois dele não houve semelhante entre todos os reis de Judá, nem entre os que foram antes dele”. A genealogia, porém, não garante o filho: Manassés, o mais longevo dos reis de Judá com cinquenta e cinco anos, reconstrói tudo o que o pai destruiu — e Crônicas, só Crônicas, registra seu arrependimento no cativeiro.',
      'Amom dura dois anos e é assassinado pelos servos. Josias sobe aos oito anos e, aos vinte e seis, na reforma do templo, o sacerdote Hilquias acha o livro da lei. O rei rasga as vestes, consulta a profetisa Hulda e renova a aliança com todo o povo, celebrando a Páscoa “como nunca se tinha celebrado desde os dias dos juízes”. Josias morre em Megido diante do faraó Neco, e com ele morre a última reforma: os quatro reis seguintes — três filhos e um neto — reinam sob Egito e Babilônia, a caminho do fim.',
    ],
    referencias: [
      r('2re', '2 Reis', 18, 5, '2Rs 18:5'),
      r('2re', '2 Reis', 21, 1, '2Rs 21:1'),
      r('2cr', '2 Crônicas', 33, 12, '2Cr 33:12'),
      r('2re', '2 Reis', 22, 8, '2Rs 22:8'),
      r('2re', '2 Reis', 23, 22, '2Rs 23:22'),
    ],
  },
  {
    titulo: 'Jeconias, Zedequias e o exílio: o trono vazio',
    selo: 'Texto bíblico',
    paragrafos: [
      'Jeoacaz, filho de Josias, reina três meses e é deposto pelo faraó, que impõe o irmão Jeoiaquim e lhe muda o nome — sucessão decidida fora de Judá. Jeoiaquim reina onze anos entre Egito e Babilônia e morre durante o cerco; o filho Jeconias, também chamado Joaquim e Conias, reina três meses e se entrega a Nabucodonosor, que o deporta com a corte, os artesãos e os tesouros do templo. Jeremias o declara “como sem filhos” quanto ao trono: nenhum descendente seu voltaria a reinar em Judá.',
      'Nabucodonosor põe no lugar o tio de Jeconias, Matanias, com o nome mudado para Zedequias — último rei de Judá, descendente de Davi, mas rei por nomeação estrangeira. Onze anos depois, revoltado, ele foge de Jerusalém sitiada, é capturado em Jericó, vê os filhos mortos diante dele e é levado cego para a Babilônia. O templo é queimado e a cidade, destruída. A casa de Davi não termina: Jeconias, solto na Babilônia depois de trinta e sete anos, recebe lugar à mesa do rei, e seus descendentes — Salatiel e Zorobabel — abrem a publicação seguinte. O trono fica vazio; a genealogia continua.',
    ],
    referencias: [
      r('2re', '2 Reis', 23, 34, '2Rs 23:34'),
      r('2re', '2 Reis', 24, 12, '2Rs 24:12'),
      r('jer', 'Jeremias', 22, 30, 'Jr 22:30'),
      r('2re', '2 Reis', 24, 17, '2Rs 24:17'),
      r('2re', '2 Reis', 25, 7, '2Rs 25:7'),
      r('2re', '2 Reis', 25, 27, '2Rs 25:27'),
    ],
  },
];

interface Rei {
  id: string;
  nome: string;
  reino: 'norte' | 'sul';
  dinastia: string;
  parentesco: string;
  sucessao: string;
  duracao: string;
  nota: string;
  referencias: Referencia[];
}

const REIS_NORTE: Rei[] = [
  { id: 'jeroboao-1', nome: 'Jeroboão I', reino: 'norte', dinastia: 'Casa de Jeroboão', parentesco: 'Filho de Nebate, da tribo de Efraim', sucessao: 'Feito rei pelas dez tribos na divisão', duracao: '22 anos', nota: 'Antigo oficial de Salomão; levanta os bezerros de ouro em Betel e Dã e vira o padrão de censura de Reis para todo o Norte.', referencias: [r('1re', '1 Reis', 12, 20, '1Rs 12:20'), r('1re', '1 Reis', 14, 20, '1Rs 14:20')] },
  { id: 'nadabe', nome: 'Nadabe', reino: 'norte', dinastia: 'Casa de Jeroboão', parentesco: 'Filho de Jeroboão I', sucessao: 'Filho, assassinado por Baasa', duracao: '2 anos', nota: 'Morto durante o cerco de Gibetom; Baasa extermina toda a casa de Jeroboão.', referencias: [r('1re', '1 Reis', 15, 25, '1Rs 15:25'), r('1re', '1 Reis', 15, 27, '1Rs 15:27')] },
  { id: 'baasa', nome: 'Baasa', reino: 'norte', dinastia: 'Casa de Baasa', parentesco: 'Filho de Aías, da tribo de Issacar', sucessao: 'Golpe: assassinou Nadabe', duracao: '24 anos', nota: 'Reina de Tirza e guerreia com Asa de Judá durante todo o reinado.', referencias: [r('1re', '1 Reis', 15, 33, '1Rs 15:33'), r('1re', '1 Reis', 15, 16, '1Rs 15:16')] },
  { id: 'ela', nome: 'Elá', reino: 'norte', dinastia: 'Casa de Baasa', parentesco: 'Filho de Baasa', sucessao: 'Filho, assassinado por Zinri', duracao: '2 anos', nota: 'Morto embriagado em Tirza pelo oficial Zinri, que extermina a casa de Baasa.', referencias: [r('1re', '1 Reis', 16, 8, '1Rs 16:8'), r('1re', '1 Reis', 16, 9, '1Rs 16:9')] },
  { id: 'zinri', nome: 'Zinri', reino: 'norte', dinastia: 'Sem dinastia', parentesco: 'Oficial de Elá, comandante de metade dos carros', sucessao: 'Golpe, sem sucessor direto', duracao: '7 dias', nota: 'O reinado mais curto de Israel: cercado por Onri em Tirza, queima o palácio sobre si.', referencias: [r('1re', '1 Reis', 16, 15, '1Rs 16:15'), r('1re', '1 Reis', 16, 18, '1Rs 16:18')] },
  { id: 'onri', nome: 'Onri', reino: 'norte', dinastia: 'Casa de Onri', parentesco: 'Comandante do exército de Elá', sucessao: 'Proclamado pelo exército; venceu Tibni', duracao: '12 anos', nota: 'Compra o monte de Samaria e funda a capital do Norte. Os quatro primeiros anos incluem a rivalidade com Tibni, declarada no texto.', referencias: [r('1re', '1 Reis', 16, 21, '1Rs 16:21'), r('1re', '1 Reis', 16, 24, '1Rs 16:24')] },
  { id: 'acabe', nome: 'Acabe', reino: 'norte', dinastia: 'Casa de Onri', parentesco: 'Filho de Onri; casado com Jezabel, de Sidom', sucessao: 'Filho', duracao: '22 anos', nota: 'Reino forte e expansão, confronto com Elias, vinha de Nabote e morte em Ramote-Gileade. Atalia, rainha de Judá, é da casa dele.', referencias: [r('1re', '1 Reis', 16, 29, '1Rs 16:29'), r('1re', '1 Reis', 21, 19, '1Rs 21:19'), r('1re', '1 Reis', 22, 37, '1Rs 22:37')] },
  { id: 'acazias-norte', nome: 'Acazias (Norte)', reino: 'norte', dinastia: 'Casa de Onri', parentesco: 'Filho de Acabe', sucessao: 'Filho, sem sucessor direto: sucede o irmão', duracao: '2 anos', nota: 'Cai pela grade do palácio, consulta Baal-Zebube de Ecrom e morre sem filho rei; o irmão Jorão assume.', referencias: [r('1re', '1 Reis', 22, 51, '1Rs 22:51'), r('2re', '2 Reis', 1, 17, '2Rs 1:17')] },
  { id: 'jorao-norte', nome: 'Jorão (Norte)', reino: 'norte', dinastia: 'Casa de Onri', parentesco: 'Filho de Acabe, irmão de Acazias', sucessao: 'Irmão; assassinado por Jeú', duracao: '12 anos', nota: 'Último da casa de Onri: morto por Jeú junto a Jezreel, no mesmo golpe que mata Acazias de Judá.', referencias: [r('2re', '2 Reis', 3, 1, '2Rs 3:1'), r('2re', '2 Reis', 9, 24, '2Rs 9:24')] },
  { id: 'jeu', nome: 'Jeú', reino: 'norte', dinastia: 'Casa de Jeú', parentesco: 'Filho de Josafá, neto de Ninsi; comandante de Jorão', sucessao: 'Golpe ungido por ordem de Eliseu', duracao: '28 anos', nota: 'Extermina a casa de Acabe e recebe promessa de quatro gerações no trono — a dinastia mais longa do Norte.', referencias: [r('2re', '2 Reis', 9, 6, '2Rs 9:6'), r('2re', '2 Reis', 10, 36, '2Rs 10:36')] },
  { id: 'jeoacaz-norte', nome: 'Jeoacaz (Norte)', reino: 'norte', dinastia: 'Casa de Jeú', parentesco: 'Filho de Jeú', sucessao: 'Filho', duracao: '17 anos', nota: 'Reina sob opressão da Síria; o exército de Israel fica reduzido a cinquenta cavaleiros e dez carros.', referencias: [r('2re', '2 Reis', 13, 1, '2Rs 13:1'), r('2re', '2 Reis', 13, 7, '2Rs 13:7')] },
  { id: 'jeoas-norte', nome: 'Jeoás (Norte)', reino: 'norte', dinastia: 'Casa de Jeú', parentesco: 'Filho de Jeoacaz', sucessao: 'Filho', duracao: '16 anos', nota: 'Visita Eliseu moribundo e vence Amazias de Judá, derrubando parte do muro de Jerusalém.', referencias: [r('2re', '2 Reis', 13, 10, '2Rs 13:10'), r('2re', '2 Reis', 14, 13, '2Rs 14:13')] },
  { id: 'jeroboao-2', nome: 'Jeroboão II', reino: 'norte', dinastia: 'Casa de Jeú', parentesco: 'Filho de Jeoás', sucessao: 'Filho', duracao: '41 anos', nota: 'Reinado mais longo e próspero do Norte, restaura as fronteiras; Amós e Oseias denunciam a injustiça da época.', referencias: [r('2re', '2 Reis', 14, 23, '2Rs 14:23'), r('2re', '2 Reis', 14, 25, '2Rs 14:25')] },
  { id: 'zacarias-norte', nome: 'Zacarias (Norte)', reino: 'norte', dinastia: 'Casa de Jeú', parentesco: 'Filho de Jeroboão II', sucessao: 'Filho, assassinado por Salum', duracao: '6 meses', nota: 'Quarta geração da promessa a Jeú; com sua morte termina a dinastia e começa o colapso do Norte.', referencias: [r('2re', '2 Reis', 15, 8, '2Rs 15:8'), r('2re', '2 Reis', 15, 10, '2Rs 15:10')] },
  { id: 'salum', nome: 'Salum', reino: 'norte', dinastia: 'Sem dinastia', parentesco: 'Filho de Jabes', sucessao: 'Golpe, sem sucessor direto', duracao: '1 mês', nota: 'Assassina Zacarias e é assassinado por Menaém um mês depois.', referencias: [r('2re', '2 Reis', 15, 13, '2Rs 15:13'), r('2re', '2 Reis', 15, 14, '2Rs 15:14')] },
  { id: 'menaem', nome: 'Menaém', reino: 'norte', dinastia: 'Casa de Menaém', parentesco: 'Filho de Gadi, comandante vindo de Tirza', sucessao: 'Golpe: assassinou Salum', duracao: '10 anos', nota: 'Paga mil talentos de prata à Assíria para firmar o reino — o Norte vira tributário.', referencias: [r('2re', '2 Reis', 15, 17, '2Rs 15:17'), r('2re', '2 Reis', 15, 19, '2Rs 15:19')] },
  { id: 'pecaias', nome: 'Pecaías', reino: 'norte', dinastia: 'Casa de Menaém', parentesco: 'Filho de Menaém', sucessao: 'Filho, assassinado por Peca', duracao: '2 anos', nota: 'Morto no palácio de Samaria pelo oficial Peca, com cinquenta homens de Gileade.', referencias: [r('2re', '2 Reis', 15, 23, '2Rs 15:23'), r('2re', '2 Reis', 15, 25, '2Rs 15:25')] },
  { id: 'peca', nome: 'Peca', reino: 'norte', dinastia: 'Sem dinastia', parentesco: 'Filho de Remalias, oficial de Pecaías', sucessao: 'Golpe, sem sucessor direto', duracao: '20 anos', nota: 'Aliado à Síria contra Judá; Tiglate-Pileser deporta a Galileia e Gileade, e Oseias o assassina.', referencias: [r('2re', '2 Reis', 15, 27, '2Rs 15:27'), r('2re', '2 Reis', 15, 29, '2Rs 15:29')] },
  { id: 'oseias-rei', nome: 'Oseias', reino: 'norte', dinastia: 'Sem dinastia', parentesco: 'Filho de Elá', sucessao: 'Golpe: assassinou Peca', duracao: '9 anos', nota: 'Último rei do Norte: preso pela Assíria, Samaria cai após três anos de cerco e as tribos são deportadas.', referencias: [r('2re', '2 Reis', 17, 1, '2Rs 17:1'), r('2re', '2 Reis', 17, 6, '2Rs 17:6')] },
];

const REIS_SUL: Rei[] = [
  { id: 'davi-rei', nome: 'Davi', reino: 'sul', dinastia: 'Casa de Davi · reino unido', parentesco: 'Filho mais novo de Jessé, de Belém', sucessao: 'Ungido por Samuel; rei de Judá e depois de todo o Israel', duracao: '40 anos', nota: 'Sete anos em Hebrom e trinta e três em Jerusalém. Recebe a promessa da casa firmada para sempre.', referencias: [r('2sa', '2 Samuel', 5, 4, '2Sm 5:4'), r('2sa', '2 Samuel', 7, 16, '2Sm 7:16')] },
  { id: 'salomao-rei', nome: 'Salomão', reino: 'sul', dinastia: 'Casa de Davi · reino unido', parentesco: 'Filho de Davi e Bate-Seba; irmão de Natã', sucessao: 'Filho designado, coroado em vida do pai', duracao: '40 anos', nota: 'Constrói o templo; o peso do trabalho forçado prepara a divisão. Natã, o irmão, é o fio de Lucas, sem trono.', referencias: [r('1re', '1 Reis', 1, 39, '1Rs 1:39'), r('1re', '1 Reis', 11, 42, '1Rs 11:42')] },
  { id: 'roboao', nome: 'Roboão', reino: 'sul', dinastia: 'Casa de Davi', parentesco: 'Filho de Salomão e da amonita Naamá', sucessao: 'Filho; perde dez tribos na divisão', duracao: '17 anos', nota: 'Recusa aliviar o jugo e fica só com Judá e Benjamim; Sisaque do Egito saqueia o templo no seu reinado.', referencias: [r('1re', '1 Reis', 14, 21, '1Rs 14:21'), r('1re', '1 Reis', 14, 25, '1Rs 14:25')] },
  { id: 'abias', nome: 'Abias', reino: 'sul', dinastia: 'Casa de Davi', parentesco: 'Filho de Roboão e Maaca', sucessao: 'Filho', duracao: '3 anos', nota: 'Crônicas o chama Abijão e lhe dá um discurso e uma vitória sobre Jeroboão que Reis resume em poucas linhas — divergência de nome e de ênfase, declarada.', referencias: [r('1re', '1 Reis', 15, 1, '1Rs 15:1'), r('2cr', '2 Crônicas', 13, 1, '2Cr 13:1')] },
  { id: 'asa', nome: 'Asa', reino: 'sul', dinastia: 'Casa de Davi', parentesco: 'Filho de Abias', sucessao: 'Filho', duracao: '41 anos', nota: 'Reforma religiosa e remoção da rainha-mãe Maaca; guerreia com Baasa e busca aliança com a Síria.', referencias: [r('1re', '1 Reis', 15, 9, '1Rs 15:9'), r('1re', '1 Reis', 15, 13, '1Rs 15:13')] },
  { id: 'josafa', nome: 'Josafá', reino: 'sul', dinastia: 'Casa de Davi', parentesco: 'Filho de Asa', sucessao: 'Filho', duracao: '25 anos', nota: 'Reforma judicial e ensino da lei; alia-se a Acabe por casamento do filho Jorão com Atalia — a ponte que traz a crise ao Sul.', referencias: [r('1re', '1 Reis', 22, 41, '1Rs 22:41'), r('2cr', '2 Crônicas', 17, 7, '2Cr 17:7')] },
  { id: 'jorao-sul', nome: 'Jorão (Sul)', reino: 'sul', dinastia: 'Casa de Davi', parentesco: 'Filho de Josafá; casado com Atalia', sucessao: 'Filho; os sincronismos indicam co-regência com o pai', duracao: '8 anos', nota: 'Mata os irmãos ao firmar-se; Edom e Libna se revoltam. A carta de Elias a ele consta só em Crônicas.', referencias: [r('2re', '2 Reis', 8, 16, '2Rs 8:16'), r('2cr', '2 Crônicas', 21, 12, '2Cr 21:12')] },
  { id: 'acazias-sul', nome: 'Acazias (Sul)', reino: 'sul', dinastia: 'Casa de Davi', parentesco: 'Filho de Jorão e Atalia', sucessao: 'Filho; morto por Jeú', duracao: '1 ano', nota: 'Idade ao reinar diverge: 22 anos em 2 Reis 8:26 e 42 no texto hebraico de 2 Crônicas 22:2 — divergência declarada, sem correção silenciosa.', referencias: [r('2re', '2 Reis', 8, 25, '2Rs 8:25'), r('2cr', '2 Crônicas', 22, 2, '2Cr 22:2')] },
  { id: 'atalia', nome: 'Atalia', reino: 'sul', dinastia: 'Casa de Acabe · exceção', parentesco: 'Mãe de Acazias, da casa de Acabe e Onri', sucessao: 'Usurpação: exterminou a descendência real', duracao: '6 anos', nota: 'Única a reinar em Judá sem ser descendente de Davi. Executada quando o menino Joás é coroado.', referencias: [r('2re', '2 Reis', 11, 1, '2Rs 11:1'), r('2re', '2 Reis', 11, 16, '2Rs 11:16')] },
  { id: 'joas-sul', nome: 'Joás (Sul)', reino: 'sul', dinastia: 'Casa de Davi', parentesco: 'Filho de Acazias, escondido por Jeoseba', sucessao: 'Filho sobrevivente, coroado aos 7 anos', duracao: '40 anos', nota: 'Repara o templo sob Joiada; depois da morte do sacerdote, manda apedrejar Zacarias e é assassinado pelos servos.', referencias: [r('2re', '2 Reis', 12, 1, '2Rs 12:1'), r('2cr', '2 Crônicas', 24, 21, '2Cr 24:21')] },
  { id: 'amazias', nome: 'Amazias', reino: 'sul', dinastia: 'Casa de Davi', parentesco: 'Filho de Joás', sucessao: 'Filho; assassinado em Laquis', duracao: '29 anos', nota: 'Vence Edom, desafia Jeoás do Norte e perde; foge de conspiração e é morto em Laquis.', referencias: [r('2re', '2 Reis', 14, 1, '2Rs 14:1'), r('2re', '2 Reis', 14, 19, '2Rs 14:19')] },
  { id: 'uzias', nome: 'Uzias', reino: 'sul', dinastia: 'Casa de Davi', parentesco: 'Filho de Amazias', sucessao: 'Filho, feito rei pelo povo aos 16 anos', duracao: '52 anos', nota: 'Também chamado Azarias. Reinado longo e forte; leproso ao queimar incenso, vive isolado e o filho Jotão governa como regente.', referencias: [r('2re', '2 Reis', 15, 1, '2Rs 15:1'), r('2cr', '2 Crônicas', 26, 19, '2Cr 26:19')] },
  { id: 'jotao', nome: 'Jotão', reino: 'sul', dinastia: 'Casa de Davi', parentesco: 'Filho de Uzias', sucessao: 'Filho, regente antes de reinar', duracao: '16 anos', nota: 'Governa a casa real durante a lepra do pai; constrói a porta superior do templo.', referencias: [r('2re', '2 Reis', 15, 32, '2Rs 15:32'), r('2re', '2 Reis', 15, 5, '2Rs 15:5')] },
  { id: 'acaz', nome: 'Acaz', reino: 'sul', dinastia: 'Casa de Davi', parentesco: 'Filho de Jotão', sucessao: 'Filho', duracao: '16 anos', nota: 'Entrega-se à Assíria e altera o altar do templo. As idades dele e de Ezequias geram dificuldade cronológica conhecida, declarada sem forçar a conta.', referencias: [r('2re', '2 Reis', 16, 1, '2Rs 16:1'), r('2re', '2 Reis', 16, 7, '2Rs 16:7')] },
  { id: 'ezequias', nome: 'Ezequias', reino: 'sul', dinastia: 'Casa de Davi', parentesco: 'Filho de Acaz', sucessao: 'Filho', duracao: '29 anos', nota: 'Reforma, Páscoa com o Norte e Jerusalém preservada diante de Senaqueribe; doença e quinze anos acrescentados.', referencias: [r('2re', '2 Reis', 18, 1, '2Rs 18:1'), r('2re', '2 Reis', 20, 6, '2Rs 20:6')] },
  { id: 'manasses', nome: 'Manassés', reino: 'sul', dinastia: 'Casa de Davi', parentesco: 'Filho de Ezequias', sucessao: 'Filho', duracao: '55 anos', nota: 'Reinado mais longo de Judá e o mais censurado em Reis; o arrependimento no cativeiro consta só em Crônicas — as duas ênfases ficam declaradas.', referencias: [r('2re', '2 Reis', 21, 1, '2Rs 21:1'), r('2cr', '2 Crônicas', 33, 13, '2Cr 33:13')] },
  { id: 'amom', nome: 'Amom', reino: 'sul', dinastia: 'Casa de Davi', parentesco: 'Filho de Manassés', sucessao: 'Filho; assassinado pelos servos', duracao: '2 anos', nota: 'O povo mata os conspiradores e faz rei o filho Josias, de oito anos.', referencias: [r('2re', '2 Reis', 21, 19, '2Rs 21:19'), r('2re', '2 Reis', 21, 24, '2Rs 21:24')] },
  { id: 'josias', nome: 'Josias', reino: 'sul', dinastia: 'Casa de Davi', parentesco: 'Filho de Amom', sucessao: 'Filho, feito rei pelo povo aos 8 anos', duracao: '31 anos', nota: 'O livro da lei achado no templo, a aliança renovada e a Páscoa; morto em Megido diante do faraó Neco.', referencias: [r('2re', '2 Reis', 22, 1, '2Rs 22:1'), r('2re', '2 Reis', 23, 29, '2Rs 23:29')] },
  { id: 'jeoacaz-sul', nome: 'Jeoacaz (Sul)', reino: 'sul', dinastia: 'Casa de Davi', parentesco: 'Filho de Josias', sucessao: 'Filho, feito rei pelo povo; deposto pelo faraó', duracao: '3 meses', nota: 'Levado ao Egito por Neco, que impõe o irmão Jeoiaquim — a sucessão passa a ser decidida fora.', referencias: [r('2re', '2 Reis', 23, 31, '2Rs 23:31'), r('2re', '2 Reis', 23, 34, '2Rs 23:34')] },
  { id: 'jeoiaquim', nome: 'Jeoiaquim', reino: 'sul', dinastia: 'Casa de Davi', parentesco: 'Filho de Josias, irmão de Jeoacaz', sucessao: 'Imposto pelo faraó, nome mudado por ele', duracao: '11 anos', nota: 'Reina entre Egito e Babilônia; queima o rolo de Jeremias e morre durante o cerco de Jerusalém.', referencias: [r('2re', '2 Reis', 23, 36, '2Rs 23:36'), r('jer', 'Jeremias', 36, 23, 'Jr 36:23')] },
  { id: 'jeconias-rei', nome: 'Jeconias', reino: 'sul', dinastia: 'Casa de Davi', parentesco: 'Filho de Jeoiaquim; também Joaquim e Conias', sucessao: 'Filho; entregue e deportado', duracao: '3 meses', nota: 'Idade ao reinar diverge: 18 anos em 2 Reis 24:8 e 8 no texto hebraico de 2 Crônicas 36:9. Solto na Babilônia após 37 anos; pai de Salatiel.', referencias: [r('2re', '2 Reis', 24, 8, '2Rs 24:8'), r('2cr', '2 Crônicas', 36, 9, '2Cr 36:9')] },
  { id: 'zedequias', nome: 'Zedequias', reino: 'sul', dinastia: 'Casa de Davi', parentesco: 'Filho de Josias, tio de Jeconias', sucessao: 'Nomeado por Nabucodonosor, nome mudado por ele', duracao: '11 anos', nota: 'Último rei de Judá: descendente de Davi, mas rei por nomeação estrangeira. Capturado, cegado e levado à Babilônia na destruição de Jerusalém.', referencias: [r('2re', '2 Reis', 24, 17, '2Rs 24:17'), r('2re', '2 Reis', 25, 7, '2Rs 25:7')] },
];

const CHAVE_REI = 'dalet-genealogias-rei-v1';

const CURIOSIDADES: SecaoArtigo[] = [
  {
    titulo: 'Descendência familiar × sucessão política ao trono',
    selo: 'Texto e interpretação',
    paragrafos: [
      'Genealogia e trono respondem a perguntas diferentes. A genealogia pergunta quem nasceu de quem; a sucessão pergunta quem governou depois de quem. No Sul, as duas linhas quase coincidem por três séculos e meio — pai para filho, com Atalia como exceção e Zedequias como tio nomeado. No Norte, elas se separam o tempo todo: nove casas, assassinatos em série e reis que não deixaram filho no trono. Ler as duas árvores lado a lado é ver a diferença entre uma dinastia prometida e tronos tomados.',
      'Há ainda a sucessão decidida por estrangeiros no fim de Judá: o faraó depõe Jeoacaz e impõe Jeoiaquim; Nabucodonosor deporta Jeconias e nomeia Zedequias, mudando os nomes dos dois. Os reis continuam descendentes de Davi, mas já não escolhem nem o próprio nome. E há o caso inverso de Natã: descendência plena da casa de Davi sem nunca ter trono — o fio que Lucas segue até Jesus.',
    ],
    referencias: [
      r('2re', '2 Reis', 23, 34, '2Rs 23:34'),
      r('2re', '2 Reis', 24, 17, '2Rs 24:17'),
      r('luc', 'Lucas', 3, 31, 'Lc 3:31'),
    ],
  },
  {
    titulo: 'Reis sem sucessor direto: onde a linha quebra',
    selo: 'Texto bíblico',
    paragrafos: [
      'No Norte, a quebra é a regra: Nadabe, Elá, Zinri, Acazias, Jorão, Zacarias, Salum, Pecaías, Peca e Oseias não foram sucedidos por filho — foram assassinados, morreram sem herdeiro rei ou viram o reino cair. Reis registra cada quebra sem suavizar: a casa exterminada, o palácio queimado, o mês único de Salum. A promessa a Jeú de quatro gerações é a exceção que confirma o padrão, e o texto a assinala como cumprimento quando Zacarias morre.',
      'No Sul, a quebra quase acontece uma única vez, com Atalia — e é justamente aí que a genealogia guarda o nome de Jeoseba, que esconde o menino Joás. Depois do exílio, a quebra é definitiva para o trono, mas não para a descendência: Jeconias tem filhos na Babilônia, e 1 Crônicas 3 lista a casa de Davi por gerações sem rei nenhum. Trono e linhagem, que andaram juntos desde Davi, se separam de vez — até a genealogia de Mateus os reunir em Jesus.',
    ],
    referencias: [
      r('2re', '2 Reis', 15, 12, '2Rs 15:12'),
      r('2re', '2 Reis', 11, 2, '2Rs 11:2'),
      r('1cr', '1 Crônicas', 3, 17, '1Cr 3:17'),
    ],
  },
  {
    titulo: 'Reis × Crônicas: divergências declaradas, sem correção silenciosa',
    selo: 'Tradição textual',
    paragrafos: [
      'Reis e Crônicas contam os mesmos reinados com ênfases e, às vezes, números diferentes. Abias em Reis é Abijão em Crônicas; Uzias também é Azarias. A idade de Acazias de Judá é 22 anos em 2 Reis e 42 no texto hebraico de 2 Crônicas; a de Jeconias é 18 em Reis e 8 em Crônicas. Manassés se arrepende só em Crônicas; a carta de Elias a Jorão só existe em Crônicas; a vitória e o discurso de Abias também. Nenhuma dessas divergências é escondida nesta publicação: a ficha de cada rei declara a sua.',
      'As durações de reinado também pedem cuidado: co-regências — filho reinando junto com o pai, como Jotão durante a lepra de Uzias — e sincronismos entre Norte e Sul fazem as somas simples não fecharem. Por isso as tabelas desta publicação dão a duração registrada de cada reinado, sem converter para data absoluta como certeza. Cronologias modernas dos reis existem e divergem entre si em anos; aqui fica o que o texto registra, com a divergência à vista.',
    ],
    referencias: [
      r('2cr', '2 Crônicas', 22, 2, '2Cr 22:2'),
      r('2cr', '2 Crônicas', 36, 9, '2Cr 36:9'),
      r('2re', '2 Reis', 15, 5, '2Rs 15:5'),
    ],
  },
];

function ArvoreReino({
  titulo,
  subtitulo,
  reis,
  reiId,
  onEscolher,
}: {
  titulo: string;
  subtitulo: string;
  reis: Rei[];
  reiId: string;
  onEscolher: (id: string) => void;
}) {
  return (
    <div className="min-w-0 rounded-2xl border border-[#3A2E18] bg-[#14100A] p-4 sm:p-5">
      <p className="font-serif text-[20px] font-semibold leading-snug text-[#F5EBD0]">
        {titulo}
      </p>
      <p className="mt-0.5 text-xs leading-relaxed text-[#C9B98F]">{subtitulo}</p>
      <ol className="mt-4 space-y-0">
        {reis.map((rei, indice) => {
          const ativa = rei.id === reiId;
          const novaDinastia =
            indice === 0 || reis[indice - 1].dinastia !== rei.dinastia;
          return (
            <li key={rei.id} className="relative pl-5">
              {indice < reis.length - 1 ? (
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 left-[7px] top-6 w-px bg-[#C69B3A]/40"
                />
              ) : null}
              <span
                aria-hidden="true"
                className={`absolute left-0 top-[18px] h-[15px] w-[15px] rounded-full border-2 ${
                  ativa
                    ? 'border-[#DFB85C] bg-[#DFB85C]'
                    : 'border-[#C69B3A]/70 bg-[#14100A]'
                }`}
              />
              {novaDinastia ? (
                <p className="pt-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#DFB85C]">
                  {rei.dinastia}
                </p>
              ) : null}
              <button
                type="button"
                onClick={() => onEscolher(rei.id)}
                aria-pressed={ativa}
                className={`mt-1.5 flex min-h-[44px] w-full cursor-pointer flex-wrap items-baseline gap-x-2.5 gap-y-0.5 rounded-xl border px-3.5 py-2 text-left transition-colors ${
                  ativa
                    ? 'border-[#DFB85C] bg-[#DFB85C] text-[#14100A]'
                    : 'border-white/10 bg-white/5 text-[#F5EBD0] hover:border-[#C69B3A]/60'
                }`}
              >
                <span className="font-serif text-[17px] font-semibold leading-snug">
                  {rei.nome}
                </span>
                <span
                  className={`text-xs ${ativa ? 'text-[#4A3A14]' : 'text-[#C9B98F]'}`}
                >
                  {rei.duracao} · {rei.sucessao}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function TabelaReino({
  titulo,
  reis,
  reiId,
  onEscolher,
}: {
  titulo: string;
  reis: Rei[];
  reiId: string;
  onEscolher: (id: string) => void;
}) {
  return (
    <div className="space-y-3">
      <h4 className="font-serif text-[21px] font-semibold leading-snug text-[#1D2618] dark:text-[#F0EDE4]">
        {titulo}
      </h4>
      <div className="hidden overflow-hidden rounded-xl border border-[#E6E4DC] dark:border-[#323B36] sm:block">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="bg-[#FAFAF7] text-[11px] uppercase tracking-[0.12em] text-[#8A6D2F] dark:bg-[#242B27] dark:text-[#DFB85C]">
              <th className="px-3.5 py-2.5 font-bold">Rei</th>
              <th className="px-3.5 py-2.5 font-bold">Parentesco</th>
              <th className="px-3.5 py-2.5 font-bold">Sucessão</th>
              <th className="px-3.5 py-2.5 font-bold">Reinado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E6E4DC] dark:divide-[#323B36]">
            {reis.map((rei) => (
              <tr
                key={rei.id}
                className={
                  rei.id === reiId
                    ? 'bg-[#FFF3D6] dark:bg-[#2A2110]'
                    : 'bg-white dark:bg-[#1D2320]'
                }
              >
                <td className="px-3.5 py-2.5">
                  <button
                    type="button"
                    onClick={() => onEscolher(rei.id)}
                    aria-pressed={rei.id === reiId}
                    className="cursor-pointer font-serif text-[16px] font-semibold text-[#1D2618] underline decoration-[#C69B3A]/60 underline-offset-4 dark:text-[#F0EDE4]"
                  >
                    {rei.nome}
                  </button>
                  <span className="block text-xs text-[#6B6F66] dark:text-[#9AA39C]">
                    {rei.dinastia}
                  </span>
                </td>
                <td className="px-3.5 py-2.5 leading-relaxed text-[#3E463B] dark:text-[#D5DAD2]">
                  {rei.parentesco}
                </td>
                <td className="px-3.5 py-2.5 leading-relaxed text-[#3E463B] dark:text-[#D5DAD2]">
                  {rei.sucessao}
                </td>
                <td className="whitespace-nowrap px-3.5 py-2.5 font-semibold tabular-nums text-[#3E463B] dark:text-[#D5DAD2]">
                  {rei.duracao}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="space-y-2.5 sm:hidden">
        {reis.map((rei) => (
          <button
            key={rei.id}
            type="button"
            onClick={() => onEscolher(rei.id)}
            aria-pressed={rei.id === reiId}
            className={`block w-full cursor-pointer rounded-xl border p-3.5 text-left ${
              rei.id === reiId
                ? 'border-[#C69B3A] bg-[#FFF3D6] dark:bg-[#2A2110]'
                : 'border-[#E6E4DC] bg-[#FAFAF7] dark:border-[#323B36] dark:bg-[#242B27]'
            }`}
          >
            <span className="flex flex-wrap items-baseline justify-between gap-x-3">
              <span className="font-serif text-[17px] font-semibold text-[#1D2618] dark:text-[#F0EDE4]">
                {rei.nome}
              </span>
              <span className="text-sm font-semibold tabular-nums text-[#8A6D2F] dark:text-[#DFB85C]">
                {rei.duracao}
              </span>
            </span>
            <span className="mt-1 block text-sm leading-relaxed text-[#3E463B] dark:text-[#D5DAD2]">
              {rei.parentesco}. {rei.sucessao}.
            </span>
            <span className="mt-0.5 block text-xs text-[#6B6F66] dark:text-[#9AA39C]">
              {rei.dinastia}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function ReisIsraelJuda({
  hostBridge,
}: {
  hostBridge: GenealogyHostBridge;
}) {
  const todos = [...REIS_NORTE, ...REIS_SUL];
  const [reiId, setReiId] = useState<string>(() => {
    try {
      const salvo = window.localStorage.getItem(CHAVE_REI);
      return todos.some((item) => item.id === salvo)
        ? (salvo as string)
        : 'davi-rei';
    } catch {
      return 'davi-rei';
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(CHAVE_REI, reiId);
    } catch {
      /* escolha continua na tela mesmo sem guardar */
    }
  }, [reiId]);

  const rei = todos.find((item) => item.id === reiId) ?? REIS_SUL[0];

  const escolher = (id: string) => {
    setReiId(id);
    document
      .getElementById('genealogias-reis-ficha')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-5">
      <section
        id="genealogias-reis-artigo"
        className="scroll-mt-20 space-y-5 rounded-2xl border border-[#E6E4DC] bg-white p-5 shadow-sm dark:border-[#323B36] dark:bg-[#1D2320] sm:p-6"
      >
        <div className="space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#A6843E] dark:text-[#DFB85C]">
            Publicação IV · 1 Samuel–2 Reis · 1–2 Crônicas
          </p>
          <h3 className="font-serif text-[26px] font-semibold leading-tight text-[#1D2618] dark:text-[#F0EDE4] sm:text-[32px]">
            Reis de Israel e de Judá
          </h3>
          <p className="text-sm leading-relaxed text-[#5C6458] dark:text-[#B5BDB6]">
            Da casa de Jessé e Davi à divisão do reino, às nove casas do
            Norte e à casa de Davi no Sul, até Jeconias, Zedequias e o
            exílio. Toque numa referência para ler o versículo sem sair da
            revista.
          </p>
        </div>

        <Figura
          src={IMG_JESSE_DAVI}
          alt="Jessé idoso apresentando o filho mais novo, Davi, de rosto inteiro, diante de Samuel com o chifre do óleo em Belém"
          legenda="Jessé, Davi e Samuel em Belém — ilustração a partir de 1 Samuel 16, sem retrato histórico da família."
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
          src={IMG_DIVISAO}
          alt="Duas comitivas reais com estandartes lisos partindo em direções opostas do pátio de pedra de Jerusalém, rostos inteiros"
          legenda="A divisão do reino depois de Salomão — ilustração a partir de 1 Reis 12, sem retrato histórico dos reis."
        />
      </section>

      <section
        id="genealogias-reis-arvores"
        className="scroll-mt-20 space-y-5 rounded-2xl border border-[#E6E4DC] bg-white p-5 shadow-sm dark:border-[#323B36] dark:bg-[#1D2320] sm:p-6"
      >
        <div className="space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#A6843E] dark:text-[#DFB85C]">
            Árvores dos dois reinos
          </p>
          <h3 className="font-serif text-[26px] font-semibold leading-tight text-[#1D2618] dark:text-[#F0EDE4]">
            Norte e Sul, linhagem por linhagem
          </h3>
          <p className="text-sm leading-relaxed text-[#5C6458] dark:text-[#B5BDB6]">
            Toque num rei para abrir a ficha dele logo abaixo. À esquerda, o
            Norte troca de casa nove vezes; à direita, o Sul desce pela casa
            de Davi, com Atalia como a única exceção.
          </p>
        </div>

        <div className="grid items-start gap-4 xl:grid-cols-2">
          <ArvoreReino
            titulo="Reino do Norte · Israel"
            subtitulo="Dezenove reis, de Jeroboão I a Oseias, até a queda de Samaria."
            reis={REIS_NORTE}
            reiId={reiId}
            onEscolher={escolher}
          />
          <ArvoreReino
            titulo="Reino do Sul · Judá"
            subtitulo="Davi e Salomão no reino unido, depois Roboão a Zedequias, até o exílio."
            reis={REIS_SUL}
            reiId={reiId}
            onEscolher={escolher}
          />
        </div>

        <article
          id="genealogias-reis-ficha"
          className="scroll-mt-20 space-y-3 rounded-2xl border border-[#E6E4DC] bg-[#FAFAF7] p-4 dark:border-[#323B36] dark:bg-[#242B27] sm:p-5"
        >
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h4 className="font-serif text-[24px] font-semibold leading-tight text-[#1D2618] dark:text-[#F0EDE4]">
              {rei.nome}
            </h4>
            <Selo>
              {rei.reino === 'norte' ? 'Reino do Norte' : 'Reino do Sul'}
            </Selo>
            <Selo>{rei.dinastia}</Selo>
          </div>
          <dl className="grid gap-3 text-[15px] leading-relaxed text-[#3E463B] dark:text-[#D5DAD2] sm:grid-cols-3">
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#A6843E] dark:text-[#DFB85C]">
                Parentesco
              </dt>
              <dd className="mt-0.5">{rei.parentesco}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#A6843E] dark:text-[#DFB85C]">
                Sucessão ao trono
              </dt>
              <dd className="mt-0.5">{rei.sucessao}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#A6843E] dark:text-[#DFB85C]">
                Duração do reinado
              </dt>
              <dd className="mt-0.5 font-semibold tabular-nums">
                {rei.duracao}
              </dd>
            </div>
          </dl>
          <p className="text-[15px] leading-relaxed text-[#3E463B] dark:text-[#D5DAD2]">
            {rei.nota}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {rei.referencias.map((referencia) => (
              <Ref
                key={referencia.rotulo}
                hostBridge={hostBridge}
                referencia={referencia}
                contexto={`Rei ${rei.nome}`}
              />
            ))}
          </div>
        </article>

        <Figura
          src={IMG_JOSIAS}
          alt="O jovem rei Josias, de rosto inteiro, recebendo o livro da lei achado no templo, diante dos anciãos de Judá"
          legenda="Josias e o livro da lei achado no templo — ilustração a partir de 2 Reis 22, sem retrato histórico do rei."
        />
      </section>

      <section
        id="genealogias-reis-tabelas"
        className="scroll-mt-20 space-y-6 rounded-2xl border border-[#E6E4DC] bg-white p-5 shadow-sm dark:border-[#323B36] dark:bg-[#1D2320] sm:p-6"
      >
        <div className="space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#A6843E] dark:text-[#DFB85C]">
            Tabelas cronológicas
          </p>
          <h3 className="font-serif text-[26px] font-semibold leading-tight text-[#1D2618] dark:text-[#F0EDE4]">
            Parentesco, sucessão e duração de cada reinado
          </h3>
          <p className="text-sm leading-relaxed text-[#5C6458] dark:text-[#B5BDB6]">
            Durações como Reis e Crônicas as registram, com divergência
            declarada na ficha de cada rei. Co-regências e sincronismos fazem
            as somas simples não fecharem: nenhuma data absoluta é
            apresentada como certeza. Toque num nome para abrir a ficha.
          </p>
        </div>

        <TabelaReino
          titulo="Reino do Norte · Israel — dezenove reis"
          reis={REIS_NORTE}
          reiId={reiId}
          onEscolher={escolher}
        />
        <TabelaReino
          titulo="Reino do Sul · Judá — da casa de Davi ao exílio"
          reis={REIS_SUL}
          reiId={reiId}
          onEscolher={escolher}
        />
      </section>

      <section
        id="genealogias-reis-sucessao"
        className="scroll-mt-20 space-y-5 rounded-2xl border border-[#E6E4DC] bg-white p-5 shadow-sm dark:border-[#323B36] dark:bg-[#1D2320] sm:p-6"
      >
        <div className="space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#A6843E] dark:text-[#DFB85C]">
            Investigação genealógica
          </p>
          <h3 className="font-serif text-[26px] font-semibold leading-tight text-[#1D2618] dark:text-[#F0EDE4]">
            Descendência, sucessão e divergências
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
