/**
 * Personagens da Bíblia em texto completo (25 dez 2026, LOCAL).
 *
 * Registro leve: metadados das leituras completas de Abraão,
 * Jacó, José do Egito, Moisés, Elias, Isaías, Jeremias, Daniel,
 * Saul, Davi, Salomão, Ezequias, Josias, Arão, Esdras, José Caifás,
 * Zacarias (pai de João Batista), Débora, Gideão, Sansão, Samuel,
 * Simão Pedro, João e Tiago (filhos de Zebedeu), Paulo de Tarso,
 * Estêvão, Barnabé, Timóteo, Sara, Rute, Ester, Maria de Nazaré,
 * Maria Madalena, Priscila, Faraó do Êxodo, Nabucodonosor II,
 * Ciro II, Pôncio Pilatos, Herodes Antipas, Neemias, João Batista,
 * Gamaliel I (o Velho) e Herodes, o Grande — os 43 personagens. O texto de cada um mora em
 * arquivo próprio (./personagens-completos/*.ts) e só baixa ao
 * abrir a leitura. Importar este registro NÃO baixa texto nenhum.
 *
 * Desenho editorial: estudo nosso a partir das Escrituras, com
 * referências exatas por parte; contexto cultural da época
 * separado do relato bíblico e hipóteses/tradições rotuladas
 * como tais, sem apresentar data, rota ou identificação
 * discutida como certa. Selo visível: estudo gerado por IA,
 * não revisado.
 */

export interface PersonagemTextoCompletoMeta {
  fonteId: string;
  cobertura: string;
  palavras: number;
  selo: string;
  credito: string;
}

export interface PersonagemTextoCompletoParte {
  titulo: string;
  paragrafos: string[];
  referencias?: string[];
}

export interface PersonagemTextoCompleto {
  abertura: string;
  partes: PersonagemTextoCompletoParte[];
  conclusao: string;
}

const SELO = 'Estudo gerado por IA · não revisado';

export const PERSONAGENS_TEXTO_COMPLETO_METAS: PersonagemTextoCompletoMeta[] = [
  {
    fonteId: 'abraao',
    cobertura: 'Texto completo · vida e época',
    palavras: 2697,
    selo: SELO,
    credito:
      'Estudo nosso a partir de Gênesis 11–25 e das demais passagens citadas em cada parte. O contexto cultural (Mesopotâmia, Canaã e Egito no mundo seminômade dos patriarcas) é apresentado separado do relato bíblico; datas e identificações discutidas são ditas como discutidas.',
  },
  {
    fonteId: 'jaco',
    cobertura: 'Texto completo · vida e época',
    palavras: 2865,
    selo: SELO,
    credito:
      'Estudo nosso a partir de Gênesis 25–50 e das demais passagens citadas em cada parte. Costumes de família, primogenitura, casamento e rebanhos no mundo patriarcal são apresentados separados do relato bíblico; o que é hipótese é dito como hipótese.',
  },
  {
    fonteId: 'jose-egito',
    cobertura: 'Texto completo · vida e época',
    palavras: 2808,
    selo: SELO,
    credito:
      'Estudo nosso a partir de Gênesis 37–50 e das demais passagens citadas em cada parte. O contexto egípcio (administração, celeiros, nomes e costumes) é apresentado separado do relato bíblico; nenhum faraó é identificado como certo.',
  },
  {
    fonteId: 'moises',
    cobertura: 'Texto completo · vida e época',
    palavras: 2686,
    selo: SELO,
    credito:
      'Estudo nosso a partir de Êxodo a Deuteronômio e das demais passagens citadas em cada parte. Egito, Midiã, deserto, aliança e tabernáculo são apresentados com o relato bíblico à frente; rota e datas discutidas são ditas como discutidas.',
  },
  {
    fonteId: 'elias',
    cobertura: 'Texto completo · vida e época',
    palavras: 2850,
    selo: SELO,
    credito:
      'Estudo nosso a partir de 1 Reis 17–2 Reis 2 e das demais passagens citadas em cada parte. Reino do Norte, Baal, Fenícia e cultura da época são apresentados separados do relato bíblico; localizações e tradições discutidas são ditas como discutidas.',
  },
  {
    fonteId: 'isaias',
    cobertura: 'Texto completo · vida e época',
    palavras: 2731,
    selo: SELO,
    credito:
      'Estudo nosso a partir de Isaías e das demais passagens citadas em cada parte. Judá, Assíria e Babilônia no horizonte do livro são apresentados separados do relato bíblico; autoria e tradição da morte são ditas como discussão e tradição.',
  },
  {
    fonteId: 'jeremias',
    cobertura: 'Texto completo · vida e época',
    palavras: 2783,
    selo: SELO,
    credito:
      'Estudo nosso a partir de Jeremias, Lamentações e das demais passagens citadas em cada parte. Judá entre Egito e Babilônia é apresentado separado do relato bíblico; datas convencionais e tradições são ditas como tais.',
  },
  {
    fonteId: 'daniel',
    cobertura: 'Texto completo · vida e época',
    palavras: 2771,
    selo: SELO,
    credito:
      'Estudo nosso a partir de Daniel e das demais passagens citadas em cada parte. Babilônia e Pérsia são apresentadas separadas do relato bíblico; data, autoria e identificações discutidas são ditas como discutidas.',
  },
  {
    fonteId: 'saul',
    cobertura: 'Texto completo · vida e época',
    palavras: 2805,
    selo: SELO,
    credito:
      'Estudo nosso a partir de 1 Samuel 8–31 e das demais passagens citadas em cada parte. Monarquia inicial, tribos, filisteus e corte de Gibeá são apresentados separados do relato bíblico; cronologia, duração do reinado e divergências são ditas como discussão.',
  },
  {
    fonteId: 'davi',
    cobertura: 'Texto completo · vida e época',
    palavras: 2897,
    selo: SELO,
    credito:
      'Estudo nosso a partir de 1 Samuel 16–1 Reis 2, 1 Crônicas e das demais passagens citadas em cada parte. Corte, exército, Jerusalém, música e culto são apresentados separados do relato bíblico; cronologia, extensão do reino e autoria de salmos são ditas como discussão.',
  },
  {
    fonteId: 'salomao',
    cobertura: 'Texto completo · vida e época',
    palavras: 2877,
    selo: SELO,
    credito:
      'Estudo nosso a partir de 1 Reis 1–11, 2 Crônicas e das demais passagens citadas em cada parte. Corte, templo, comércio e sabedoria antiga são apresentados separados do relato bíblico; números grandes, cronologia e autoria sapiencial são ditos como discussão.',
  },
  {
    fonteId: 'ezequias',
    cobertura: 'Texto completo · vida e época',
    palavras: 2738,
    selo: SELO,
    credito:
      'Estudo nosso a partir de 2 Reis 18–20, Isaías 36–39, 2 Crônicas 29–32 e das demais passagens citadas em cada parte. Judá entre Assíria e Egito, cerco antigo e águas de Jerusalém são apresentados separados do relato bíblico; cronologia e números são ditos como discussão.',
  },
  {
    fonteId: 'josias',
    cobertura: 'Texto completo · vida e época',
    palavras: 3715,
    selo: SELO,
    credito:
      'Estudo nosso a partir de 2 Reis 21–23, 2 Crônicas 33–35 e das demais passagens citadas em cada parte. Judá entre Assíria, Egito e Babilônia é apresentado separado do relato bíblico; cronologia, livro achado e divergências são ditos como discussão.',
  },
  {
    fonteId: 'arao',
    cobertura: 'Texto completo · vida e época',
    palavras: 3757,
    selo: SELO,
    credito:
      'Estudo nosso a partir de Êxodo a Deuteronômio e das demais passagens citadas em cada parte. Sacerdócio, vestes, sacrifícios e cultura da época são apresentados separados do relato bíblico; tradições e hipóteses são ditas como tais.',
  },
  {
    fonteId: 'esdras',
    cobertura: 'Texto completo · vida e época',
    palavras: 3726,
    selo: SELO,
    credito:
      'Estudo nosso a partir de Esdras 7–10, Neemias 8–13 e das demais passagens citadas em cada parte. Judá sob a Pérsia é apresentado separado do relato bíblico; cronologia debatida e tradições posteriores são ditas como tais.',
  },
  {
    fonteId: 'caifas',
    cobertura: 'Texto completo · vida e época',
    palavras: 3273,
    selo: SELO,
    credito:
      'Estudo nosso a partir dos Evangelhos, Atos e das demais passagens citadas em cada parte, com Josefo declarado como fonte histórica. Segundo Templo, saduceus, Sinédrio e Roma são apresentados separados do relato bíblico; divergências e identificações debatidas são ditas como tais.',
  },
  {
    fonteId: 'zacarias-sacerdote',
    cobertura: 'Texto completo · vida e época',
    palavras: 3465,
    selo: SELO,
    credito:
      'Estudo nosso a partir de Lucas 1 e das demais passagens citadas em cada parte. Turnos sacerdotais, Segundo Templo e expectativa messiânica são apresentados separados do relato bíblico; tradições posteriores e a identificação de Mateus 23:35 são ditas como tradição e debate.',
  },
  {
    fonteId: 'debora',
    cobertura: 'Texto completo · vida e época',
    palavras: 3598,
    selo: SELO,
    credito:
      'Estudo nosso a partir de Juízes 4–5 e das demais passagens citadas em cada parte. Israel tribal e Canaã são apresentados separados do relato bíblico; cronologia, localizações e autoria/data do cântico são ditas como debate.',
  },
  {
    fonteId: 'gideao',
    cobertura: 'Texto completo · vida e época',
    palavras: 3843,
    selo: SELO,
    credito:
      'Estudo nosso a partir de Juízes 6–9 e das demais passagens citadas em cada parte. Tribos, midianitas e culto local são apresentados separados do relato bíblico; cronologia, localizações e números são ditos como debate.',
  },
  {
    fonteId: 'sansao',
    cobertura: 'Texto completo · vida e época',
    palavras: 3852,
    selo: SELO,
    credito:
      'Estudo nosso a partir de Juízes 13–16 e das demais passagens citadas em cada parte. Filisteus, Pentápolis, Dã, Sefelá e nazireado são apresentados separados do relato bíblico; cronologia, localizações e números são ditos como debate.',
  },
  {
    fonteId: 'samuel',
    cobertura: 'Texto completo · vida e época',
    palavras: 3859,
    selo: SELO,
    credito:
      'Estudo nosso a partir de 1 Samuel 1–28 e das demais passagens citadas em cada parte. Siló, sacerdócio, filisteus, tribos e monarquia nascente são apresentados separados do relato bíblico; cronologia, Ramá, escolas de profetas e Endor são ditos como debate.',
  },
  {
    fonteId: 'pedro',
    cobertura: 'Texto completo · vida e época',
    palavras: 3831,
    selo: SELO,
    credito:
      'Estudo nosso a partir dos Evangelhos, Atos, Gálatas e das demais passagens citadas em cada parte. Pesca galileia, Segundo Templo, Roma e pureza alimentar são apresentados separados do relato bíblico; martírio, túmulo, primado e autoria das cartas são ditos como tradição e debate.',
  },
  {
    fonteId: 'joao-apostolo',
    cobertura: 'Texto completo · vida e época',
    palavras: 3426,
    selo: SELO,
    credito:
      'Estudo nosso a partir dos Evangelhos, Atos, Gálatas e das demais passagens citadas em cada parte. Pesca, honra, samaritanos e Ásia Menor são apresentados separados do relato bíblico; discípulo amado, autoria joanina, Éfeso e túmulo são ditos como tradição e debate.',
  },
  {
    fonteId: 'tiago-zebedeu',
    cobertura: 'Texto completo · vida e época',
    palavras: 3614,
    selo: SELO,
    credito:
      'Estudo nosso a partir dos Evangelhos, Atos e das demais passagens citadas em cada parte, distinguindo Tiago, filho de Zebedeu, do irmão do Senhor e do filho de Alfeu. Pesca galileia, honra e Herodes Agripa I são apresentados separados do relato bíblico; Espanha e Compostela são ditos como tradição posterior.',
  },
  {
    fonteId: 'paulo',
    cobertura: 'Texto completo · vida e época',
    palavras: 3764,
    selo: SELO,
    credito:
      'Estudo nosso a partir de Atos, das cartas de Paulo e das demais passagens citadas em cada parte. Tarso, diáspora, viagens e mundo greco-romano são apresentados separados do relato bíblico; cronologia, autoria das cartas e martírio são ditos como debate e tradição.',
  },
  {
    fonteId: 'estevao',
    cobertura: 'Texto completo · vida e época',
    palavras: 3375,
    selo: SELO,
    credito:
      'Estudo nosso a partir de Atos 6–8 e das demais passagens citadas em cada parte. Helenistas, sinagogas, Segundo Templo e dispersão são apresentados separados do relato bíblico; relíquias, túmulo e festa são ditos como tradição posterior.',
  },
  {
    fonteId: 'barnabe',
    cobertura: 'Texto completo · vida e época',
    palavras: 3490,
    selo: SELO,
    credito:
      'Estudo nosso a partir de Atos, Gálatas e das demais passagens citadas em cada parte. Chipre, diáspora e Antioquia são apresentados separados do relato bíblico; Epístola de Barnabé, martírio e túmulo são ditos como tradição posterior.',
  },
  {
    fonteId: 'timoteo',
    cobertura: 'Texto completo · vida e época',
    palavras: 3528,
    selo: SELO,
    credito:
      'Estudo nosso a partir de Atos, das cartas de Paulo e das demais passagens citadas em cada parte. Listra, Éfeso e Ásia Menor greco-judaica são apresentados separados do relato bíblico; autoria das cartas a Timóteo, martírio e túmulo são ditos como debate e tradição.',
  },
  {
    fonteId: 'sara',
    cobertura: 'Texto completo · vida e época',
    palavras: 3427,
    selo: SELO,
    credito:
      'Estudo nosso a partir de Gênesis 11–23 e das demais passagens citadas em cada parte. Mundo seminômade, esterilidade e honra, costumes de família e sepultura são apresentados separados do relato bíblico; cronologia e datas absolutas são ditas como debate.',
  },
  {
    fonteId: 'rute',
    cobertura: 'Texto completo · vida e época',
    palavras: 3754,
    selo: SELO,
    credito:
      'Estudo nosso a partir de Rute e das demais passagens citadas em cada parte. Moabe, viúvas, respigo, levirato e resgatador são apresentados separados do relato bíblico; data e autoria do livro são ditas como debate.',
  },
  {
    fonteId: 'ester',
    cobertura: 'Texto completo · vida e época',
    palavras: 3683,
    selo: SELO,
    credito:
      'Estudo nosso a partir de Ester e das demais passagens citadas em cada parte. Corte persa, diáspora e Purim são apresentados separados do relato bíblico; historicidade, Assuero e acréscimos gregos são ditos como debate.',
  },
  {
    fonteId: 'maria-nazare',
    cobertura: 'Texto completo · vida e época',
    palavras: 3576,
    selo: SELO,
    credito:
      'Estudo nosso a partir dos Evangelhos, Atos 1 e das demais passagens citadas em cada parte. Galileia, noivado, honra e pureza são apresentados separados do relato bíblico; tradições e doutrinas posteriores sobre Maria são ditas como tradição posterior, não como texto bíblico.',
  },
  {
    fonteId: 'maria-madalena',
    cobertura: 'Texto completo · vida e época',
    palavras: 3467,
    selo: SELO,
    credito:
      'Estudo nosso a partir dos Evangelhos e das demais passagens citadas em cada parte. Galileia, mulheres seguidoras e sepultamento são apresentados separados do relato bíblico; a confusão com a pecadora de Lucas 7 e com Maria de Betânia, o título de apóstola dos apóstolos e as tradições da França e de Éfeso são ditos como tradição posterior.',
  },
  {
    fonteId: 'priscila',
    cobertura: 'Texto completo · vida e época',
    palavras: 3524,
    selo: SELO,
    credito:
      'Estudo nosso a partir de Atos, das cartas de Paulo e das demais passagens citadas em cada parte. Diáspora judaica, ofício das tendas, hospitalidade e igreja em casa são apresentados separados do relato bíblico; a autoria da carta aos Hebreus e as tradições de martírio são ditas como hipótese e tradição.',
  },
  {
    fonteId: 'farao-exodo',
    cobertura: 'Texto completo · vida e época',
    palavras: 3831,
    selo: SELO,
    credito:
      'Estudo nosso a partir de Êxodo e das demais passagens citadas em cada parte. Egito, corveia, tijolos, Delta e carros de guerra são apresentados separados do relato bíblico; o texto não dá nome ao faraó, e identidade, datas e silêncio das fontes egípcias são ditos como debate.',
  },
  {
    fonteId: 'nabucodonosor',
    cobertura: 'Texto completo · vida e época',
    palavras: 3712,
    selo: SELO,
    credito:
      'Estudo nosso a partir de 2 Reis, Jeremias, Daniel e das demais passagens citadas em cada parte, com a crônica babilônica e as inscrições declaradas como fonte histórica. Babilônia, deportações e construções são apresentadas separadas do relato bíblico; jardins suspensos e loucura do rei são ditos como debate.',
  },
  {
    fonteId: 'ciro',
    cobertura: 'Texto completo · vida e época',
    palavras: 3898,
    selo: SELO,
    credito:
      'Estudo nosso a partir de Esdras, Isaías, Daniel e das demais passagens citadas em cada parte, com o cilindro de Ciro e a crônica de Nabonido declarados como fonte histórica. Pérsia, queda da Babilônia e retorno são apresentados separados do relato bíblico; o debate sobre Isaías 40–55 é dito como debate.',
  },
  {
    fonteId: 'pilatos',
    cobertura: 'Texto completo · vida e época',
    palavras: 3633,
    selo: SELO,
    credito:
      'Estudo nosso a partir dos Evangelhos e das demais passagens citadas em cada parte, com Josefo, Fílon, Tácito e a pedra de Cesareia declarados como fonte histórica. Judeia sob prefeito romano é apresentada separada do relato bíblico; divergências dos evangelhos e tradições posteriores são ditas como tais.',
  },
  {
    fonteId: 'herodes-antipas',
    cobertura: 'Texto completo · vida e época',
    palavras: 3616,
    selo: SELO,
    credito:
      'Estudo nosso a partir dos Evangelhos e das demais passagens citadas em cada parte, com Josefo declarado como fonte histórica. Galileia e Pereia sob tetrarca cliente de Roma são apresentadas separadas do relato bíblico; divergências entre evangelhos e Josefo são ditas como divergências.',
  },
  {
    fonteId: 'neemias',
    cobertura: 'Texto completo · vida e época',
    palavras: 3780,
    selo: SELO,
    credito:
      'Estudo nosso a partir de Neemias e das demais passagens citadas em cada parte, com os papiros de Elefantina declarados como fonte histórica. Judá sob a Pérsia, muros e aliança são apresentados separados do relato bíblico; a cronologia de Esdras e Neemias é dita como debate.',
  },
  {
    fonteId: 'joao-batista',
    cobertura: 'Texto completo · vida e época',
    palavras: 3557,
    selo: SELO,
    credito:
      'Estudo nosso a partir dos Evangelhos, Atos e das demais passagens citadas em cada parte, com Josefo declarado como fonte histórica. Deserto, batismo, purificações judaicas e corte de Antipas são apresentados separados do relato bíblico; formação essênia, relíquias, túmulo e mandeus são ditos como hipótese, tradição e debate.',
  },
  {
    fonteId: 'gamaliel',
    cobertura: 'Texto completo · vida e época',
    palavras: 3533,
    selo: SELO,
    credito:
      'Estudo nosso a partir de Atos 5 e 22 e das demais passagens citadas em cada parte, com Josefo e a Mishná declarados como fonte histórica e tradição rabínica posterior. Fariseus, Sinédrio e escolas da Lei são apresentados separados do relato bíblico; parentesco com Hilel, ordenações, Teudas e tradições cristãs posteriores são ditos como tradição e debate.',
  },
  {
    fonteId: 'herodes-grande',
    cobertura: 'Texto completo · vida e época',
    palavras: 3886,
    selo: SELO,
    credito:
      'Estudo nosso a partir de Mateus 2, Lucas 1:5, João 2:20 e das demais passagens citadas em cada parte, com Josefo declarado como fonte histórica principal fora da Bíblia e a arqueologia declarada onde usada. Rei cliente de Roma, obras e corte são apresentados separados do relato bíblico; estrela, matança dos inocentes, ano da morte e túmulo são ditos como debate.',
  },
];

export function metaTextoCompletoPersonagem(
  fonteId: string,
): PersonagemTextoCompletoMeta | null {
  return (
    PERSONAGENS_TEXTO_COMPLETO_METAS.find((m) => m.fonteId === fonteId) ??
    null
  );
}

export function minutosTextoCompletoPersonagem(
  fonteId: string,
): number | null {
  const meta = metaTextoCompletoPersonagem(fonteId);
  return meta ? Math.max(1, Math.round(meta.palavras / 180)) : null;
}

export async function carregarTextoCompletoPersonagem(
  fonteId: string,
): Promise<PersonagemTextoCompleto | null> {
  switch (fonteId) {
    case 'abraao':
      return (await import('./personagens-completos/abraao')).default;
    case 'jaco':
      return (await import('./personagens-completos/jaco')).default;
    case 'jose-egito':
      return (await import('./personagens-completos/joseEgito')).default;
    case 'moises':
      return (await import('./personagens-completos/moises')).default;
    case 'elias':
      return (await import('./personagens-completos/elias')).default;
    case 'isaias':
      return (await import('./personagens-completos/isaias')).default;
    case 'jeremias':
      return (await import('./personagens-completos/jeremias')).default;
    case 'daniel':
      return (await import('./personagens-completos/daniel')).default;
    case 'saul':
      return (await import('./personagens-completos/saul')).default;
    case 'davi':
      return (await import('./personagens-completos/davi')).default;
    case 'salomao':
      return (await import('./personagens-completos/salomao')).default;
    case 'ezequias':
      return (await import('./personagens-completos/ezequias')).default;
    case 'josias':
      return (await import('./personagens-completos/josias')).default;
    case 'arao':
      return (await import('./personagens-completos/arao')).default;
    case 'esdras':
      return (await import('./personagens-completos/esdras')).default;
    case 'caifas':
      return (await import('./personagens-completos/caifas')).default;
    case 'zacarias-sacerdote':
      return (await import('./personagens-completos/zacariasPaiJoao')).default;
    case 'debora':
      return (await import('./personagens-completos/debora')).default;
    case 'gideao':
      return (await import('./personagens-completos/gideao')).default;
    case 'sansao':
      return (await import('./personagens-completos/sansao')).default;
    case 'samuel':
      return (await import('./personagens-completos/samuel')).default;
    case 'pedro':
      return (await import('./personagens-completos/pedro')).default;
    case 'joao-apostolo':
      return (await import('./personagens-completos/joaoApostolo')).default;
    case 'tiago-zebedeu':
      return (await import('./personagens-completos/tiagoZebedeu')).default;
    case 'paulo':
      return (await import('./personagens-completos/paulo')).default;
    case 'estevao':
      return (await import('./personagens-completos/estevao')).default;
    case 'barnabe':
      return (await import('./personagens-completos/barnabe')).default;
    case 'timoteo':
      return (await import('./personagens-completos/timoteo')).default;
    case 'sara':
      return (await import('./personagens-completos/sara')).default;
    case 'rute':
      return (await import('./personagens-completos/rute')).default;
    case 'ester':
      return (await import('./personagens-completos/ester')).default;
    case 'maria-nazare':
      return (await import('./personagens-completos/mariaNazare')).default;
    case 'maria-madalena':
      return (await import('./personagens-completos/mariaMadalena')).default;
    case 'priscila':
      return (await import('./personagens-completos/priscila')).default;
    case 'farao-exodo':
      return (await import('./personagens-completos/faraoExodo')).default;
    case 'nabucodonosor':
      return (await import('./personagens-completos/nabucodonosor')).default;
    case 'ciro':
      return (await import('./personagens-completos/ciro')).default;
    case 'pilatos':
      return (await import('./personagens-completos/pilatos')).default;
    case 'herodes-antipas':
      return (await import('./personagens-completos/herodesAntipas')).default;
    case 'neemias':
      return (await import('./personagens-completos/neemias')).default;
    case 'joao-batista':
      return (await import('./personagens-completos/joaoBatista')).default;
    case 'gamaliel':
      return (await import('./personagens-completos/gamaliel')).default;
    case 'herodes-grande':
      return (await import('./personagens-completos/herodesGrande')).default;
    default:
      return null;
  }
}
