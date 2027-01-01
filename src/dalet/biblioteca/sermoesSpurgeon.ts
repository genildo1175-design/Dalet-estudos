/**
 * Piloto de sermões de C. H. Spurgeon (14 dez 2026).
 *
 * Metadados leves dos sermões; o texto de cada leitura
 * mora em arquivo próprio (./sermoes/*.ts) e só baixa ao abrir.
 * Originais em domínio público (Spurgeon, 1834–1892), consultados
 * no CCEL; leitura nossa, resumida e traduzida do original inglês,
 * com selo de não revisado. Nenhuma tradução moderna de terceiros.
 * Os sermões têm texto completo traduzido integralmente por IA:
 * "Luz" reaproveita o arquivo da Pregação; os outros moram em
 * ./sermoes-completos/*.ts e só baixam ao abrir. "A Coroa de
 * Espinhos" (nº 1168) entrou em 1 jan 2027 como sétimo sermão,
 * com arte própria.
 */

export interface SermaoSpurgeonMeta {
  id: string;
  tituloPt: string;
  tituloOriginal: string;
  numero: number;
  pregadoEm: string;
  referencia: string;
  tema: string;
  resumoPt: string;
  /** Palavras reais da leitura (abertura + partes + conclusão). */
  palavras: number;
  testamento: 'Antigo Testamento' | 'Novo Testamento';
  supportRefs: string[];
  fonteUrl: string;
  /** Palavras do texto completo, quando já traduzido integralmente. */
  completoPalavras?: number;
  /** Arte própria do sermão, quando houver; senão, a do autor. */
  arteId?: string;
}

export interface SermaoSpurgeonTexto {
  abertura: string;
  partes: Array<{
    titulo: string;
    paragrafos: string[];
    citacao?: string;
    referencias?: string[];
  }>;
  conclusao: string;
}

export const SERMOES_SPURGEON: SermaoSpurgeonMeta[] = [
  {
    id: 'spurgeon-senhor-meu-pastor',
    tituloPt: 'O Senhor é o meu Pastor',
    tituloOriginal: 'The Lord Is My Shepherd',
    numero: 3006,
    pregadoEm: '16 de outubro de 1866, em Bromley',
    referencia: 'Salmos 23:1',
    tema: 'Cuidado e guia de Deus',
    resumoPt:
      'Spurgeon desdobra a primeira metade do Salmo 23:1: os privilégios de ter o Senhor como Pastor, os deveres da ovelha e as perguntas para examinar se podemos dizer “meu Pastor”.',
    palavras: 719,
    testamento: 'Antigo Testamento',
    supportRefs: ['Salmos 23:1', 'João 10:27', 'João 10:28', 'Isaías 40:11'],
    fonteUrl: 'https://www.ccel.org/ccel/spurgeon/sermons52.xxxix.html',
    completoPalavras: 6750,
  },
  {
    id: 'spurgeon-amor-imensuravel',
    tituloPt: 'Amor imensurável',
    tituloOriginal: 'Immeasurable Love',
    numero: 1850,
    pregadoEm: '7 de junho de 1885, no Metropolitan Tabernacle',
    referencia: 'João 3:16',
    tema: 'Amor de Deus e fé em Cristo',
    resumoPt:
      'Sobre João 3:16, Spurgeon apresenta cinco grandezas do amor de Deus: o dom do Filho, o plano de salvação pela fé, o “todo aquele”, o livramento de não perecer e a posse da vida eterna.',
    palavras: 623,
    testamento: 'Novo Testamento',
    supportRefs: ['João 3:16', 'Romanos 8:32', 'João 6:37', '1 João 5:13'],
    fonteUrl: 'https://ccel.org/ccel/spurgeon/sermons31/sermons31.vii_1.html',
    completoPalavras: 6946,
  },
  {
    id: 'spurgeon-nenhuma-condenacao',
    tituloPt: 'Em Cristo, nenhuma condenação',
    tituloOriginal: 'In Christ No Condemnation',
    numero: 1917,
    pregadoEm: '29 de agosto de 1886, no Metropolitan Tabernacle',
    referencia: 'Romanos 8:1',
    tema: 'Justificação e segurança em Cristo',
    resumoPt:
      'Spurgeon mostra que o crente pode lutar contra o pecado sem estar sob condenação: a absolvição é para os que estão em Cristo, e quem foi perdoado aprende a odiar o pecado.',
    palavras: 655,
    testamento: 'Novo Testamento',
    supportRefs: ['Romanos 8:1', 'Romanos 7:24', 'Romanos 8:4', 'João 3:18'],
    fonteUrl: 'https://www.ccel.org/ccel/spurgeon/sermons32.xli.html',
    completoPalavras: 6828,
  },
  {
    id: 'spurgeon-luz-natural-espiritual',
    tituloPt: 'Luz — natural e espiritual',
    tituloOriginal: 'Light—Natural and Spiritual',
    numero: 660,
    pregadoEm: '12 de novembro de 1865, em Bayswater',
    referencia: 'Gênesis 1:1',
    tema: 'Novo nascimento como nova criação',
    resumoPt:
      'A partir de Gênesis 1:1–5, Spurgeon lê a primeira criação como figura da segunda: o coração sem o Espírito é caos e trevas, até Deus dizer “Haja luz”.',
    palavras: 832,
    testamento: 'Antigo Testamento',
    supportRefs: ['Gênesis 1:1', 'Gênesis 1:3', '2 Coríntios 4:6', 'João 3:7'],
    fonteUrl: 'https://ccel.org/ccel/spurgeon/sermons11.liii.html',
    completoPalavras: 7645,
  },
  {
    id: 'spurgeon-recepcao-prodigo',
    tituloPt: 'A recepção do filho pródigo',
    tituloOriginal: 'The Prodigal’s Reception',
    numero: 588,
    pregadoEm: '4 de setembro de 1864, no Metropolitan Tabernacle',
    referencia: 'Lucas 15:20',
    tema: 'Arrependimento e acolhida do Pai',
    resumoPt:
      'Sobre Lucas 15:20, Spurgeon retrata o pecador ainda longe — sem força, coragem nem fé — e a bondade do Pai que vê, compadece-se, corre e beija.',
    palavras: 737,
    testamento: 'Novo Testamento',
    supportRefs: ['Lucas 15:20', 'Lucas 15:7', 'Lucas 19:10', 'Romanos 5:8'],
    fonteUrl: 'https://ccel.org/ccel/spurgeon/sermons10.xlii.html',
    completoPalavras: 6495,
  },
  {
    id: 'spurgeon-descanso-cansados',
    tituloPt: 'Descanso para os cansados',
    tituloOriginal: 'Rest for the Laboring',
    numero: 1322,
    pregadoEm: '22 de outubro de 1876, no Metropolitan Tabernacle',
    referencia: 'Mateus 11:28',
    tema: 'Convite de Cristo e descanso da alma',
    resumoPt:
      'Spurgeon abre o convite de Mateus 11:28–30: quem são os cansados e sobrecarregados, que descanso Cristo dá, o caminho de vir a ele e por que o jugo dele é suave.',
    palavras: 796,
    testamento: 'Novo Testamento',
    supportRefs: ['Mateus 11:28', 'Mateus 11:29', 'Mateus 11:30', 'Jeremias 6:16'],
    fonteUrl: 'https://www.ccel.org/ccel/spurgeon/sermons22.lii.html',
    completoPalavras: 6691,
  },
  {
    id: 'spurgeon-coroa-de-espinhos',
    tituloPt: 'A Coroa de Espinhos',
    tituloOriginal: 'The Crown of Thorns',
    numero: 1168,
    pregadoEm: '12 de abril de 1874, no Metropolitan Tabernacle',
    referencia: 'Mateus 27:29',
    tema: 'Paixão de Cristo e humilhação do Rei',
    resumoPt:
      'Sobre Mateus 27:29, Spurgeon contempla Cristo coroado de espinhos: espetáculo doloroso, advertência contra coroá-Lo de novo, resistência triunfante, remédio para orgulho e ansiedade, coroação mística e estímulo ao amor e ao arrependimento.',
    palavras: 431,
    testamento: 'Novo Testamento',
    supportRefs: ['Mateus 27:29', 'Isaías 53:3', 'Isaías 53:5', 'Mateus 27:54'],
    fonteUrl: 'https://www.ccel.org/ccel/spurgeon/sermons20.xix.html',
    completoPalavras: 6888,
    arteId: 'sermoes:spurgeon-coroa-de-espinhos',
  },
];

const CARREGADORES: Record<
  string,
  () => Promise<{ default: SermaoSpurgeonTexto }>
> = {
  'spurgeon-senhor-meu-pastor': () => import('./sermoes/spurgeon-senhor-meu-pastor'),
  'spurgeon-amor-imensuravel': () => import('./sermoes/spurgeon-amor-imensuravel'),
  'spurgeon-nenhuma-condenacao': () =>
    import('./sermoes/spurgeon-nenhuma-condenacao'),
  'spurgeon-luz-natural-espiritual': () =>
    import('./sermoes/spurgeon-luz-natural-espiritual'),
  'spurgeon-recepcao-prodigo': () => import('./sermoes/spurgeon-recepcao-prodigo'),
  'spurgeon-descanso-cansados': () =>
    import('./sermoes/spurgeon-descanso-cansados'),
  'spurgeon-coroa-de-espinhos': () =>
    import('./sermoes/spurgeon-coroa-de-espinhos'),
};

export async function carregarTextoSermao(
  id: string,
): Promise<SermaoSpurgeonTexto | null> {
  const carregar = CARREGADORES[id];
  if (!carregar) return null;
  const modulo = await carregar();
  return modulo.default;
}
