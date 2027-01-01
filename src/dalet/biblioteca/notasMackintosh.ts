/**
 * Notas de C. H. Mackintosh sobre Gênesis (15 dez 2026).
 *
 * Metadados leves das leituras; o texto de cada capítulo mora em
 * arquivo próprio no acervo compartilhado
 * (../data/mackintosh/*.ts) e só baixa ao abrir. O acervo mora
 * em data/ porque o mesmo texto alimenta esta prateleira e o
 * bloco de comentaristas (lote 2 da arquitetura, 1 jan 2027).
 * Original em domínio público: C. H. Mackintosh (1820–1896),
 * "Notes on the Book of Genesis", primeira edição americana
 * (Filadélfia, 1863), texto via Project Gutenberg nº 37915.
 * Decisão de Genildo (15 dez 2026): texto COMPLETO, lote a lote,
 * substituindo os resumos. Gênesis inteiro (1–50) já é o texto
 * integral traduzido por IA, não revisado (textoCompleto: true
 * em todas as leituras atuais). Nenhuma tradução portuguesa
 * moderna consultada. Plano: Êxodo a Deuteronômio, lote a lote.
 *
 * Cobertura atual: Gênesis 1–50, nas divisões do próprio
 * Mackintosh (capítulos 4–5 e 6–9 agrupados por ele; XII–XXVI
 * um capítulo por leitura; XXVII–XXXV agrupado no original,
 * nas divisões internas do autor: 27, 28, 29–31, 32–34 e 35;
 * fecho do livro em 36–38, 39–45 e 46–50, lote de 16 dez 2026:
 * XXXVI e XXXVIII têm um parágrafo cada e XXXVII–L abre com a
 * porção de Gênesis 37, por isso 36–38 é uma leitura só;
 * XXXIX–XLV é divisão do autor; 46–50 é o fecho sem título
 * próprio, dividido editorialmente no parágrafo de transição
 * dele). Êxodo a Deuteronômio ficam para lotes seguintes.
 *
 * Perspectiva: Mackintosh escreve a partir da leitura dos Irmãos
 * (dispensacionalista). O selo de perspectiva na tela é decisão de
 * Genildo, ainda aberta em 15 dez 2026; a perspectiva é declarada
 * na abertura e no fecho de cada leitura, sem esconder.
 */

import type { NotaMackintoshTexto } from '../data/mackintosh/tipos';

export type { NotaMackintoshTexto };

export interface NotaMackintoshMeta {
  id: string;
  tituloPt: string;
  /** Divisão do original, ex.: "Chapter I" ou "Chapters VI–IX". */
  divisaoOriginal: string;
  referencia: string;
  tema: string;
  resumoPt: string;
  /** Palavras reais da leitura (abertura + partes + conclusão). */
  palavras: number;
  /** true = capítulo integral traduzido; false = ainda resumo. */
  textoCompleto: boolean;
  supportRefs: string[];
  fonteUrl: string;
}

const FONTE_URL = 'https://www.gutenberg.org/ebooks/37915';

export const NOTAS_MACKINTOSH: NotaMackintoshMeta[] = [
  {
    id: 'mackintosh-genesis-1',
    tituloPt: 'Gênesis 1 — Deus, sem preâmbulo',
    divisaoOriginal: 'Chapter I',
    referencia: 'Gênesis 1',
    tema: 'Criação, luz e trevas',
    resumoPt:
      'Texto completo do capítulo 1. Mackintosh abre as Notas sem preâmbulo: Deus se revela criando, o Espírito paira sobre as águas, “Haja luz” separa filhos do dia e filhos da noite, e a criação caminha para o descanso de Deus.',
    palavras: 4600,
    textoCompleto: true,
    supportRefs: ['Gênesis 1:1', 'Gênesis 1:3', 'João 1:1', 'Hebreus 11:3'],
    fonteUrl: FONTE_URL,
  },
  {
    id: 'mackintosh-genesis-2',
    tituloPt: 'Gênesis 2 — O homem no jardim',
    divisaoOriginal: 'Chapter II',
    referencia: 'Gênesis 2',
    tema: 'Descanso, jardim e a mulher',
    resumoPt:
      'Texto completo do capítulo 2. Mackintosh concentra-se no sétimo dia: o descanso de Deus interrompido pelo pecado, o primeiro dia da ressurreição, o descanso que ainda resta e o rio que sai do Éden.',
    palavras: 4155,
    textoCompleto: true,
    supportRefs: ['Gênesis 2:7', 'Gênesis 2:17', 'Gênesis 2:24', 'Efésios 5:32'],
    fonteUrl: FONTE_URL,
  },
  {
    id: 'mackintosh-genesis-3',
    tituloPt: 'Gênesis 3 — A queda e a promessa',
    divisaoOriginal: 'Chapter III',
    referencia: 'Gênesis 3',
    tema: 'Tentação, queda e a semente da mulher',
    resumoPt:
      'Texto completo do capítulo 3. A serpente, a desobediência e a vergonha; Deus procura o homem, promete a semente da mulher que esmaga a cabeça da serpente e veste Adão e Eva antes de expulsá-los do jardim.',
    palavras: 6793,
    textoCompleto: true,
    supportRefs: ['Gênesis 3:15', 'Gênesis 3:21', 'Romanos 5:12', 'Hebreus 2:14'],
    fonteUrl: FONTE_URL,
  },
  {
    id: 'mackintosh-genesis-4-5',
    tituloPt: 'Gênesis 4–5 — Caim, Abel e Enoque',
    divisaoOriginal: 'Chapters IV–V',
    referencia: 'Gênesis 4–5',
    tema: 'Dois caminhos: religião sem sangue e fé',
    resumoPt:
      'Texto completo dos capítulos 4–5. Dois irmãos e dois modos de se aproximar de Deus: a religião sem sangue de Caim, a fé de Abel escondida atrás da oferta, e Enoque andando com Deus no meio do “e morreu” de Gênesis 5.',
    palavras: 7811,
    textoCompleto: true,
    supportRefs: ['Gênesis 4:4', 'Gênesis 4:26', 'Gênesis 5:24', 'Hebreus 11:4'],
    fonteUrl: FONTE_URL,
  },
  {
    id: 'mackintosh-genesis-6-9',
    tituloPt: 'Gênesis 6–9 — Noé e o dilúvio',
    divisaoOriginal: 'Chapters VI–IX',
    referencia: 'Gênesis 6–9',
    tema: 'Juízo, arca e aliança',
    resumoPt:
      'Texto completo dos capítulos 6–9. A corrupção da terra, Noé achando graça, a arca como lugar de segurança no juízo, o dilúvio, o altar depois das águas e a aliança do arco-íris — e a queda de Noé logo depois.',
    palavras: 7810,
    textoCompleto: true,
    supportRefs: ['Gênesis 6:8', 'Gênesis 7:16', 'Gênesis 8:20', 'Gênesis 9:13'],
    fonteUrl: FONTE_URL,
  },
  {
    id: 'mackintosh-genesis-10',
    tituloPt: 'Gênesis 10 — As nações da terra',
    divisaoOriginal: 'Chapter X',
    referencia: 'Gênesis 10',
    tema: 'Genealogias e os povos',
    resumoPt:
      'Texto completo do capítulo 10, curto no original e quase todo sobre Ninrode e Babilônia: a cidade no Antigo Testamento e o sistema no Apocalipse, sempre contra a testemunha de Deus.',
    palavras: 1009,
    textoCompleto: true,
    supportRefs: ['Gênesis 10:1', 'Gênesis 10:32', 'Atos 17:26'],
    fonteUrl: FONTE_URL,
  },
  {
    id: 'mackintosh-genesis-11',
    tituloPt: 'Gênesis 11 — Babel e o chamado',
    divisaoOriginal: 'Chapter XI',
    referencia: 'Gênesis 11',
    tema: 'Babel, dispersão e a linhagem de Sem',
    resumoPt:
      'Texto completo do capítulo 11 (Babel, vv. 1–9; a genealogia e o chamado de Abraão ele trata na seção seguinte). A torre como primeira associação humana contra Deus, a confusão das línguas e o contraste com Pentecostes: juízo, graça e glória.',
    palavras: 1677,
    textoCompleto: true,
    supportRefs: ['Gênesis 11:4', 'Gênesis 11:9', 'Gênesis 11:31', 'Atos 7:2'],
    fonteUrl: FONTE_URL,
  },
  {
    id: 'mackintosh-genesis-12',
    tituloPt: 'Gênesis 12 — O chamado de Abraão',
    divisaoOriginal: 'Chapter XII',
    referencia: 'Gênesis 12',
    tema: 'Vocação celestial, altar e tenda',
    resumoPt:
      'Texto completo do capítulo 12 (retomando o restante de Gênesis 11). Os sete homens de Gênesis, o chamado em Ur e a demora em Harã, a vocação celestial, o altar e a tenda na terra do cananeu — e a fome que leva Abraão ao Egito.',
    palavras: 5039,
    textoCompleto: true,
    supportRefs: ['Gênesis 12:1', 'Gênesis 12:7', 'Hebreus 11:8', 'Atos 7:2'],
    fonteUrl: FONTE_URL,
  },
  {
    id: 'mackintosh-genesis-13',
    tituloPt: 'Gênesis 13 — Abraão e Ló se separam',
    divisaoOriginal: 'Chapter XIII',
    referencia: 'Gênesis 13',
    tema: 'Restauração, fé que deixa Deus escolher',
    resumoPt:
      'Texto completo do capítulo 13. A restauração de Abraão ao altar, a contenda dos pastores, Ló escolhendo Sodoma pela vista e Abraão deixando Deus escolher — e a promessa renovada depois da separação.',
    palavras: 3552,
    textoCompleto: true,
    supportRefs: ['Gênesis 13:4', 'Gênesis 13:10', 'Gênesis 13:14', 'Salmos 106:15'],
    fonteUrl: FONTE_URL,
  },
  {
    id: 'mackintosh-genesis-14',
    tituloPt: 'Gênesis 14 — Melquisedeque',
    divisaoOriginal: 'Chapter XIV',
    referencia: 'Gênesis 14',
    tema: 'Separação que resgata, o rei-sacerdote',
    resumoPt:
      'Texto completo do capítulo 14. A guerra dos reis, Abraão resgatando Ló sem se misturar com o mundo, Melquisedeque abençoando antes da oferta do rei de Sodoma, e a recusa do fio e da correia do calçado.',
    palavras: 1955,
    textoCompleto: true,
    supportRefs: ['Gênesis 14:18', 'Gênesis 14:20', 'Gênesis 14:23', 'Hebreus 7:1'],
    fonteUrl: FONTE_URL,
  },
  {
    id: 'mackintosh-genesis-15',
    tituloPt: 'Gênesis 15 — Escudo e galardão',
    divisaoOriginal: 'Chapter XV',
    referencia: 'Gênesis 15',
    tema: 'Fé imputada por justiça, a aliança',
    resumoPt:
      'Texto completo do capítulo 15. “Não temas, Abrão: eu sou o teu escudo, e o teu grandíssimo galardão”; a fé contada por justiça, filiação e herança, o sofrimento dos herdeiros e a fornalha fumegante com a lâmpada acesa.',
    palavras: 3909,
    textoCompleto: true,
    supportRefs: ['Gênesis 15:1', 'Gênesis 15:6', 'Gênesis 15:17', 'Romanos 4:3'],
    fonteUrl: FONTE_URL,
  },
  {
    id: 'mackintosh-genesis-16',
    tituloPt: 'Gênesis 16 — Agar e Sara: a fé que espera',
    divisaoOriginal: 'Chapter XVI',
    referencia: 'Gênesis 16',
    tema: 'Impaciência, os dois pactos',
    resumoPt:
      'Texto completo do capítulo 16. Crer na promessa não basta: é preciso esperar. O expediente de Agar multiplica a tristeza, e Agar e Sara são lidas por Gálatas 4 como os dois pactos — lei e promessa.',
    palavras: 3058,
    textoCompleto: true,
    supportRefs: ['Gênesis 16:2', 'Gênesis 16:5', 'Gálatas 4:22', 'Hebreus 6:12'],
    fonteUrl: FONTE_URL,
  },
  {
    id: 'mackintosh-genesis-17',
    tituloPt: 'Gênesis 17 — Anda perante mim e sê perfeito',
    divisaoOriginal: 'Chapter XVII',
    referencia: 'Gênesis 17',
    tema: 'Deus Todo-Poderoso, circuncisão e selo',
    resumoPt:
      'Texto completo do capítulo 17. O remédio para a falha com Agar: andar perante o Deus Todo-Poderoso, a circuncisão como selo da justiça da fé e o selo do Espírito Santo no crente.',
    palavras: 2755,
    textoCompleto: true,
    supportRefs: ['Gênesis 17:1', 'Gênesis 17:10', 'Romanos 4:11', 'Efésios 1:13'],
    fonteUrl: FONTE_URL,
  },
  {
    id: 'mackintosh-genesis-18',
    tituloPt: 'Gênesis 18 — Abraão em Mamre',
    divisaoOriginal: 'Chapter XVIII',
    referencia: 'Gênesis 18',
    tema: 'Refrigério, comunhão e intercessão',
    resumoPt:
      'Texto completo do capítulo 18. Abraão refrigerando o Senhor, em comunhão com ele quanto a Sara e quanto a Sodoma, e intercedendo por outros diante dele.',
    palavras: 2384,
    textoCompleto: true,
    supportRefs: ['Gênesis 18:1', 'Gênesis 18:14', 'Gênesis 18:23', 'Hebreus 7:25'],
    fonteUrl: FONTE_URL,
  },
  {
    id: 'mackintosh-genesis-19',
    tituloPt: 'Gênesis 19 — Ló em Sodoma',
    divisaoOriginal: 'Chapter XIX',
    referencia: 'Gênesis 19',
    tema: 'Crente mundano, salvo como pelo fogo',
    resumoPt:
      'Texto completo do capítulo 19. O contraste entre Abraão peregrino e Ló sentado à porta de Sodoma: sem comunhão, sem testemunho com peso, arrastado para fora do juízo.',
    palavras: 2585,
    textoCompleto: true,
    supportRefs: ['Gênesis 19:1', 'Gênesis 19:16', 'Gênesis 19:29', '1 Coríntios 3:15'],
    fonteUrl: FONTE_URL,
  },
  {
    id: 'mackintosh-genesis-20',
    tituloPt: 'Gênesis 20 — Abraão em Gerar',
    divisaoOriginal: 'Chapter XX',
    referencia: 'Gênesis 20',
    tema: 'Degradação diante do mundo, dignidade diante de Deus',
    resumoPt:
      'Texto completo do capítulo 20. Abraão rebaixado diante de Abimeleque por repetir o estratagema da irmã, e dignificado diante de Deus, que o chama de profeta.',
    palavras: 1568,
    textoCompleto: true,
    supportRefs: ['Gênesis 20:2', 'Gênesis 20:7', 'Gênesis 20:17', 'Romanos 8:33'],
    fonteUrl: FONTE_URL,
  },
  {
    id: 'mackintosh-genesis-21',
    tituloPt: 'Gênesis 21 — Isaque, o filho da mulher livre',
    divisaoOriginal: 'Chapter XXI',
    referencia: 'Gênesis 21',
    tema: 'Promessa cumprida, duas naturezas e a escrava expulsa',
    resumoPt:
      'Texto completo do capítulo 21. A promessa cumprida no nascimento de Isaque no tempo determinado, a oposição entre o filho da escrava e o filho da mulher livre, a doutrina das duas naturezas e a ordem de expulsar a escrava e o seu filho.',
    palavras: 2425,
    textoCompleto: true,
    supportRefs: ['Gênesis 21:1', 'Gênesis 21:10', 'João 3:6', 'Gálatas 4:31'],
    fonteUrl: FONTE_URL,
  },
  {
    id: 'mackintosh-genesis-22',
    tituloPt: 'Gênesis 22 — Provado em Moriá: Jeová-Jiré',
    divisaoOriginal: 'Chapter XXII',
    referencia: 'Gênesis 22',
    tema: 'A prova de Abraão, a fé que descansa em Deus e a justificação manifestada em obras',
    resumoPt:
      'Texto completo do capítulo 22. Mackintosh lê Moriá como a prova mais alta, vinda da própria mão de Deus: Abraão entrega Isaque descansando no Deus da ressurreição, conhece Jeová-Jiré e recebe o juramento divino; no caminho, defende a harmonia entre Paulo e Tiago sobre a justificação.',
    palavras: 4131,
    textoCompleto: true,
    supportRefs: ['Hebreus 11:17-19', 'Tiago 2:21-24', 'Romanos 8:32', 'Hebreus 6:13-18'],
    fonteUrl: FONTE_URL,
  },
  {
    id: 'mackintosh-genesis-23',
    tituloPt: 'Gênesis 23 — Macpela: luto, ressurreição e integridade',
    divisaoOriginal: 'Chapter XXIII',
    referencia: 'Gênesis 23',
    tema: 'A morte de Sara, a compra de Macpela como expressão da fé na ressurreição e a conduta íntegra diante dos que estão de fora',
    resumoPt:
      'Texto completo do capítulo 23. Mackintosh lê a compra de Macpela como expressão da fé de Abraão na ressurreição e como modelo de integridade: andar honestamente diante dos que estão de fora, nada dever e receber favores só de Deus.',
    palavras: 1537,
    textoCompleto: true,
    supportRefs: ['Gênesis 23:3', 'Gênesis 23:16', 'Hebreus 11:13', '1 Tessalonicenses 4:13-14'],
    fonteUrl: FONTE_URL,
  },
  {
    id: 'mackintosh-genesis-24',
    tituloPt: 'Gênesis 24 — Rebeca, a noiva: “Eu irei”',
    divisaoOriginal: 'Chapter XXIV',
    referencia: 'Gênesis 24',
    tema: 'O juramento, o testemunho do servo e o resultado, como ilustração do chamamento da Igreja pelo Espírito Santo',
    resumoPt:
      'Texto completo do capítulo 24. Mackintosh liga o filho oferecido (cap. 22), Sara posta de lado (cap. 23) e a noiva procurada para Isaque ao chamamento da Igreja, lendo o juramento, o testemunho do servo e o “Eu irei” de Rebeca como ilustração da obra do Espírito Santo. No caminho, defende Israel posto de lado, a Igreja como mistério revelado só a Paulo e os santos do Antigo Testamento fora do corpo da Igreja.',
    palavras: 4241,
    textoCompleto: true,
    supportRefs: ['Gênesis 24:3', 'Gênesis 24:58', 'Efésios 3:1-6', 'João 16:13-15'],
    fonteUrl: FONTE_URL,
  },
  {
    id: 'mackintosh-genesis-25',
    tituloPt: 'Gênesis 25 — Esaú desprezou o direito de primogenitura',
    divisaoOriginal: 'Chapter XXV',
    referencia: 'Gênesis 25',
    tema: 'O segundo casamento de Abraão e a descendência segundo a carne; Esaú, o coração natural e o juízo da fé que espera o dia de Deus',
    resumoPt:
      'Texto completo do capítulo 25, curto no original. Mackintosh lê o segundo casamento de Abraão, depois do casamento de Isaque, à luz da noiva eleita de Cristo e da descendência de Abraão segundo a carne. No fim do capítulo, condena a conduta de Esaú, que desprezou o direito de primogenitura por valorizar o presente visível acima do futuro de Deus, contrapondo-lhe o juízo da fé, que espera e apressa a vinda do dia de Deus.',
    palavras: 1042,
    textoCompleto: true,
    supportRefs: ['Gênesis 25:1', 'Gênesis 25:32', 'Gênesis 25:34', 'Hebreus 12:16'],
    fonteUrl: FONTE_URL,
  },
  {
    id: 'mackintosh-genesis-26',
    tituloPt: 'Gênesis 26 — Gerar e Berseba: bênção sem presença, presença na separação',
    divisaoOriginal: 'Chapter XXVI',
    referencia: 'Gênesis 26',
    tema: 'Isaque em Gerar e em Berseba; bênção sem presença, separação decidida e testemunho diante de Abimeleque',
    resumoPt:
      'Texto completo do capítulo 26. Mackintosh lê Gênesis 26 como contraste entre Gerar e Berseba: em Gerar há colheita cem vezes maior e bênção, mas rixa, contenda e nenhum testemunho; em Berseba há a presença do Senhor, altar, tenda e poço incontestado. Daí o princípio que ele martela: primeiro estar certo com Deus, em separação decidida e graça, e só então agir sobre os homens — “cessai de fazer mal” antes de “aprendei a fazer bem”.',
    palavras: 1918,
    textoCompleto: true,
    supportRefs: ['Gênesis 26:1', 'Gênesis 26:12', 'Gênesis 26:23-25', 'Isaías 1:16-17'],
    fonteUrl: FONTE_URL,
  },
  {
    id: 'mackintosh-genesis-27',
    tituloPt: 'Gênesis 27 — Jacó: o propósito da graça e a natureza que trama',
    divisaoOriginal: 'Chapters XXVII–XXXV (porção de Gênesis 27)',
    referencia: 'Gênesis 27',
    tema: 'A eleição da graça contra a astúcia humana na bênção de Jacó',
    resumoPt:
      'Texto completo da porção de Gênesis 27 do bloco XXVII–XXXV, agrupado no original e seguido aqui nas divisões internas do autor, incluindo a introdução à história de Jacó, a retomada de Gênesis 25:21-23 e a nota do autor. Mackintosh lê o capítulo como o contraste entre o propósito eterno de Deus segundo a eleição da graça (“o maior servirá ao menor”; “Jacó amei, mas Esaú odiei”) e a natureza tramando em Isaque, Rebeca, Jacó e Esaú, com a dependência perfeita do Senhor Jesus como contraponto.',
    palavras: 3893,
    textoCompleto: true,
    supportRefs: ['Gênesis 25:21-23', 'Romanos 9:11-13', 'Gênesis 27:33', 'Hebreus 12:16-17'],
    fonteUrl: FONTE_URL,
  },
  {
    id: 'mackintosh-genesis-28',
    tituloPt: 'Gênesis 28 — Betel: a escada, a graça sem condição e o voto de Jacó',
    divisaoOriginal: 'Chapter XXVIII (no bloco XXVII–XXXV)',
    referencia: 'Gênesis 28',
    tema: 'A graça soberana revelada ao fugitivo e a barganha de quem ainda não chegou ao fim de si mesmo',
    resumoPt:
      'Texto completo do Capítulo XXVIII, divisão interna do bloco XXVII–XXXV agrupado no original. Jacó sai de Berseba colhendo o fruto da sua conduta; adormecido sobre uma pedra, recebe a visão da escada e promessas sem nenhum “se”; ao despertar, teme diante da casa de Deus e responde com um voto de barganha — “se Deus for comigo… pão para comer e roupa para vestir”.',
    palavras: 2710,
    textoCompleto: true,
    supportRefs: ['Filipenses 4:5-7', 'Oseias 2:18-23', 'João 1:51', 'Salmo 27:4'],
    fonteUrl: FONTE_URL,
  },
  {
    id: 'mackintosh-genesis-29-31',
    tituloPt: 'Gênesis 29–31 — Jacó em Harã: barganhas com Labão e a graça que o suporta',
    divisaoOriginal: 'Chapters XXIX–XXXI (no bloco XXVII–XXXV)',
    referencia: 'Gênesis 29–31',
    tema: 'Vinte anos de barganhas em Harã, ignorância da graça e a graça que toma Jacó como ele é',
    resumoPt:
      'Texto completo dos Capítulos XXIX–XXXI, divisão interna do bloco XXVII–XXXV: Gênesis 29–31 tratados juntos pelo autor, sem divisão capítulo a capítulo, incluindo a nota longa do autor sobre eleição e reprovação. Jacó, que respondeu a Betel com um “se”, passa vinte anos negociando com Labão — esposas, salários, varas e fuga — sem confiar na promessa; a diferença entre Jacó e Labão é obra de Deus (“vasos de misericórdia” × “vasos de ira”), e a graça o suporta até o coração ser estabelecido nela.',
    palavras: 2730,
    textoCompleto: true,
    supportRefs: ['Gênesis 29:1', 'Romanos 9:22-23', 'Números 23:21', 'Hebreus 13:9'],
    fonteUrl: FONTE_URL,
  },
  {
    id: 'mackintosh-genesis-32-34',
    tituloPt: 'Gênesis 32–34 — Peniel e Siquém: o homem que lutou com Jacó',
    divisaoOriginal: 'Chapter XXXII (no bloco XXVII–XXXV, cobrindo Gênesis 32–34)',
    referencia: 'Gênesis 32–34',
    tema: 'Planejamento e incredulidade vencidos ao ficar sozinho com Deus; o abraço de Esaú; parar aquém em Sucote e Siquém e colher o fruto',
    resumoPt:
      'Texto completo do Capítulo XXXII, divisão interna do bloco XXVII–XXXV cobrindo Gênesis 32–34, incluindo a nota do autor. Mackintosh lê o trecho como o fim do manejo de Jacó: tocado na coxa, ele se apega a Deus e recebe o nome Israel; mas, parando em Sucote e Siquém em vez de Betel, colhe a desonra de Diná e a violência dos filhos.',
    palavras: 4436,
    textoCompleto: true,
    supportRefs: ['Gênesis 32:24-28', 'Gênesis 33:4', 'Gênesis 33:17-20', 'Gênesis 34:30'],
    fonteUrl: FONTE_URL,
  },
  {
    id: 'mackintosh-genesis-35',
    tituloPt: 'Gênesis 35 — De volta a Betel: restauração e a casa de Deus',
    divisaoOriginal: 'Chapter XXXV (fecho do bloco XXVII–XXXV)',
    referencia: 'Gênesis 35',
    tema: 'O chamado de volta a Betel como princípio divino da restauração; o mal só discernido diante da casa de Deus; Benoni/Benjamim como juízo da natureza e da fé',
    resumoPt:
      'Texto completo do Capítulo XXXV, fecho do bloco XXVII–XXXV agrupado no original. Mackintosh lê Gênesis 35 como o retorno de Jacó ao padrão mais alto: em Siquém o mal se acumulou sem ser julgado; diante da “casa de Deus” os deuses estranhos são postos de lado e a adoração sobe de El-Elohe-Israel para El-Betel. Fecha com a promessa renovada e o contraste entre Benoni, filho da dor, e Benjamim, filho da mão direita.',
    palavras: 1630,
    textoCompleto: true,
    supportRefs: ['Apocalipse 2:5', 'Gênesis 33:20', '1 Samuel 15:17', '1 Pedro 2:4-5'],
    fonteUrl: FONTE_URL,
  },
  {
    id: 'mackintosh-genesis-36-38',
    tituloPt: 'Gênesis 36–38 — José, o tipo de Cristo: sonhos, cova e a genealogia da graça',
    divisaoOriginal: 'Chapter XXXVI, Chapters XXXVII–L (porção de Gênesis 37) e Chapter XXXVIII',
    referencia: 'Gênesis 36–38',
    tema: 'José como tipo mais perfeito de Cristo, rejeitado pelos irmãos; Tamar e Bate-Seba como elos da genealogia da graça',
    resumoPt:
      'Texto completo de três divisões do autor agrupadas nesta leitura porque Gênesis 36 e 38 têm um parágrafo cada: o catálogo dos filhos de Esaú, sobre o qual ele não se detém; a abertura de “Chapters XXXVII–L”, tratando de Gênesis 37 — José amado do pai, odiado pelos irmãos, testemunhando os sonhos até a cova, figura de Cristo rejeitado; e Gênesis 38, com Tamar na genealogia de Mateus 1 como exibição da graça que triunfa sobre o pecado do homem.',
    palavras: 1830,
    textoCompleto: true,
    supportRefs: ['Gênesis 37:3-11', 'João 1:11', 'Gênesis 49:22-26', 'Mateus 1:3'],
    fonteUrl: FONTE_URL,
  },
  {
    id: 'mackintosh-genesis-39-45',
    tituloPt: 'Gênesis 39–45 — Da masmorra à glória: a noiva, a convicção e “chegai-vos a mim”',
    divisaoOriginal: 'Chapters XXXIX–XLV',
    referencia: 'Gênesis 39–45',
    tema: 'A exaltação do homem da cova, a esposa estrangeira como figura da Igreja e a convicção dos irmãos diante da graça',
    resumoPt:
      'Texto completo da divisão “Chapters XXXIX–XLV”, os sete capítulos tratados juntos pelo autor, incluindo a nota dele sobre a esposa de José e a esposa de Moisés. Mackintosh concentra em José exaltado por Faraó, no casamento com a estrangeira como figura da Igreja reunida a Cristo glorificado — centro de unidade é a Pessoa, não o sangue, ordenança ou verdade — e na convicção dos irmãos (“somos verdadeiramente culpados”) que encontra a graça no “chegai-vos a mim”. Gênesis 43 não recebe comentário próprio.',
    palavras: 3274,
    textoCompleto: true,
    supportRefs: ['Salmo 105:16-22', 'Gênesis 41:39-45', 'Gênesis 42:21-22', 'Gênesis 45:4-8'],
    fonteUrl: FONTE_URL,
  },
  {
    id: 'mackintosh-genesis-46-50',
    tituloPt: 'Gênesis 46–50 — O fecho de Gênesis: Jacó no Egito e Deus tudo em todos',
    divisaoOriginal: 'Fecho sem título próprio, depois de Chapters XXXIX–XLV (capítulos restantes)',
    referencia: 'Gênesis 46–50',
    tema: 'Os capítulos restantes resumidos pelo autor e a nota sobre o fim sereno de Jacó: Efraim e Manassés, “eu sei, meu filho, eu sei”',
    resumoPt:
      'Texto completo do fecho das Notas sobre Gênesis, sem título próprio no original e dividido editorialmente no parágrafo de transição do autor: ele resume os capítulos restantes — descida de Jacó ao Egito, José ligando o povo a Faraó, bênção dos patriarcas, morte e sepultamento — sem deter-se em detalhe, e fecha com a riqueza da história de José e a unidade divina da Escritura. Inclui a nota longa do autor sobre o fim da carreira de Jacó e Gênesis 48. Gênesis 47 e 49 não têm comentário próprio.',
    palavras: 1487,
    textoCompleto: true,
    supportRefs: ['Gênesis 48:11', 'Gênesis 48:13-20', '1 Coríntios 15:28', '2 Timóteo 3:16'],
    fonteUrl: FONTE_URL,
  },
];

const CARREGADORES: Record<
  string,
  () => Promise<{ default: NotaMackintoshTexto }>
> = {
  'mackintosh-genesis-1': () => import('../data/mackintosh/mackintosh-genesis-1'),
  'mackintosh-genesis-2': () => import('../data/mackintosh/mackintosh-genesis-2'),
  'mackintosh-genesis-3': () => import('../data/mackintosh/mackintosh-genesis-3'),
  'mackintosh-genesis-4-5': () => import('../data/mackintosh/mackintosh-genesis-4-5'),
  'mackintosh-genesis-6-9': () => import('../data/mackintosh/mackintosh-genesis-6-9'),
  'mackintosh-genesis-10': () => import('../data/mackintosh/mackintosh-genesis-10'),
  'mackintosh-genesis-11': () => import('../data/mackintosh/mackintosh-genesis-11'),
  'mackintosh-genesis-12': () => import('../data/mackintosh/mackintosh-genesis-12'),
  'mackintosh-genesis-13': () => import('../data/mackintosh/mackintosh-genesis-13'),
  'mackintosh-genesis-14': () => import('../data/mackintosh/mackintosh-genesis-14'),
  'mackintosh-genesis-15': () => import('../data/mackintosh/mackintosh-genesis-15'),
  'mackintosh-genesis-16': () => import('../data/mackintosh/mackintosh-genesis-16'),
  'mackintosh-genesis-17': () => import('../data/mackintosh/mackintosh-genesis-17'),
  'mackintosh-genesis-18': () => import('../data/mackintosh/mackintosh-genesis-18'),
  'mackintosh-genesis-19': () => import('../data/mackintosh/mackintosh-genesis-19'),
  'mackintosh-genesis-20': () => import('../data/mackintosh/mackintosh-genesis-20'),
  'mackintosh-genesis-21': () => import('../data/mackintosh/mackintosh-genesis-21'),
  'mackintosh-genesis-22': () => import('../data/mackintosh/mackintosh-genesis-22'),
  'mackintosh-genesis-23': () => import('../data/mackintosh/mackintosh-genesis-23'),
  'mackintosh-genesis-24': () => import('../data/mackintosh/mackintosh-genesis-24'),
  'mackintosh-genesis-25': () => import('../data/mackintosh/mackintosh-genesis-25'),
  'mackintosh-genesis-26': () => import('../data/mackintosh/mackintosh-genesis-26'),
  'mackintosh-genesis-27': () => import('../data/mackintosh/mackintosh-genesis-27'),
  'mackintosh-genesis-28': () => import('../data/mackintosh/mackintosh-genesis-28'),
  'mackintosh-genesis-29-31': () => import('../data/mackintosh/mackintosh-genesis-29-31'),
  'mackintosh-genesis-32-34': () => import('../data/mackintosh/mackintosh-genesis-32-34'),
  'mackintosh-genesis-35': () => import('../data/mackintosh/mackintosh-genesis-35'),
  'mackintosh-genesis-36-38': () => import('../data/mackintosh/mackintosh-genesis-36-38'),
  'mackintosh-genesis-39-45': () => import('../data/mackintosh/mackintosh-genesis-39-45'),
  'mackintosh-genesis-46-50': () => import('../data/mackintosh/mackintosh-genesis-46-50'),
};

export async function carregarTextoMackintosh(
  id: string,
): Promise<NotaMackintoshTexto | null> {
  const carregar = CARREGADORES[id];
  if (!carregar) return null;
  const modulo = await carregar();
  return modulo.default;
}
