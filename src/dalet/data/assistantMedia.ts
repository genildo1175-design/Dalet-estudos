/**
 * Mídia curada para a resposta do Assistente de investigação
 * (pedido de Genildo, 13 dez 2026): quando a pergunta pede
 * localização/imagem ou o tema tem ilustração clássica pertinente,
 * a resposta mostra imagem de domínio público/licença aberta com
 * crédito e legenda honesta, e/ou o mapa bíblico do próprio app
 * (Atlas em satélite) enquadrado na região.
 *
 * Regras:
 * - Curadoria fechada por tema/lugar, conferida item a item
 *   (licença + carregamento no Wikimedia Commons em 13 dez 2026;
 *   as gravuras de Doré e as artes já usadas na Palavra de hoje
 *   foram conferidas em 12 dez 2026). Nada de busca de imagem
 *   aleatória na internet em tempo real.
 * - Tema sem imagem conferida = nenhuma seção de mídia. Nunca
 *   imagem errada, genérica ou sem crédito.
 * - Legenda diz o que a imagem é (gravura/pintura/modelo moderno),
 *   sem fingir que é foto ou reconstrução do fato bíblico.
 * - O servidor (fundamentação) e a tela usam a mesma lista.
 *   ATENÇÃO: a extensão .ts no import abaixo é obrigatória — este
 *   arquivo entra no grafo do servidor (api/_lib/grounding.ts) e o
 *   Node ESM da Vercel não resolve import relativo sem extensão;
 *   sem ela a Function morre ao carregar (HTTP 500 em 15 dez 2026).
 *   A prova é `npm run servidor` (scripts/check-servidor.mjs).
 */

import { wikimediaThumb } from './wikimediaThumb.ts';

export interface AssistantMediaAtlasFocus {
  mapId: string;
  lat: number;
  lon: number;
  zoom: number;
  label: string;
}

export interface AssistantMediaItem {
  id: string;
  kind: 'image' | 'map';
  title: string;
  /** O que a imagem/mapa é, com honestidade (época, natureza). */
  caption: string;
  /** Crédito visível: autor, obra, licença. */
  credit: string;
  /** URL da imagem (kind 'image'). */
  src?: string;
  /** Enquadramento do Atlas do app (kind 'map'). */
  atlasFocus?: AssistantMediaAtlasFocus;
}

interface AssistantMediaTopic {
  id: string;
  /** Termos (sem acento, minúsculos) que ligam a pergunta ao tema. */
  keywords: string[];
  items: AssistantMediaItem[];
}

const WIKI = (file: string, width = 960) => wikimediaThumb(file, width);

const EXODUS_MAP: AssistantMediaItem = {
  id: 'mapa-exodo',
  kind: 'map',
  title: 'Mapa: rota tradicional do Êxodo',
  caption:
    'Mapa bíblico do Dalet, com a rota tradicional da caminhada do povo pelo deserto, do Egito até as planícies de Moabe. O traçado é esquemático: liga as paradas na ordem do relato.',
  credit:
    'Atlas do Dalet Estudos · fundos Mapa (OpenFreeMap/OpenStreetMap), Relevo e Satélite Sentinel-2 (EOX, CC BY 4.0) · coordenadas OpenBible.info (CC BY 4.0) e Pleiades (CC BY 3.0)',
  atlasFocus: {
    mapId: 'exodo',
    lat: 30.5,
    lon: 33.5,
    zoom: 6,
    label: 'Rota tradicional do Êxodo',
  },
};

const TOPICS: AssistantMediaTopic[] = [
  {
    id: 'serafins',
    keywords: ['serafim', 'serafins', 'isaias 6', 'visao de isaias'],
    items: [
      {
        id: 'dore-isaias',
        kind: 'image',
        title: 'A visão de Isaías (Isaías 6)',
        caption:
          'Gravura de Gustave Doré para a Bíblia ilustrada de 1866: o profeta Isaías diante do trono, na cena em que os serafins clamam "Santo, santo, santo" (Is 6:1–3). É ilustração artística do século XIX, não retrato do fato.',
        credit:
          'Gustave Doré, O Profeta Isaías (1866) · domínio público, via Wikimedia Commons',
        src: WIKI('120.The_Prophet_Isaiah.jpg'),
      },
    ],
  },
  {
    id: 'deserto-tabernaculo',
    keywords: [
      'deserto', 'tabernaculo', 'exodo', 'sinai', 'peregrinacao',
      'caminhada do povo', 'caminhada no deserto', 'tenda da congregacao',
      'arca da alianca', 'moises no deserto',
    ],
    items: [
      {
        id: 'modelo-tabernaculo-timna',
        kind: 'image',
        title: 'Modelo do tabernáculo em tamanho real',
        caption:
          'Réplica moderna do tabernáculo (a tenda do deserto descrita em Êxodo 25–40), construída no Parque Timna, em Israel, seguindo as medidas do texto. É um modelo atual para visualização, não o tabernáculo original.',
        credit:
          'Foto de Ruk7 · CC BY-SA 3.0, via Wikimedia Commons',
        src: WIKI('Stiftshuette_Modell_Timnapark.jpg'),
      },
      {
        id: 'dore-sinai',
        kind: 'image',
        title: 'A entrega da Lei no monte Sinai',
        caption:
          'Gravura de Gustave Doré (1866) da cena de Êxodo 19–20, durante a caminhada do povo pelo deserto. Ilustração artística do século XIX.',
        credit:
          'Gustave Doré, A Lei no Sinai (1866) · domínio público, via Wikimedia Commons',
        src: WIKI('038.The_Giving_of_the_Law_on_Mount_Sinai.jpg'),
      },
      EXODUS_MAP,
    ],
  },
  {
    id: 'eden',
    keywords: ['eden', 'jardim do eden', 'paraiso', 'adao e eva', 'arvore do conhecimento'],
    items: [
      {
        id: 'cranach-eden',
        kind: 'image',
        title: 'O Jardim do Éden (pintura de 1530)',
        caption:
          'Pintura de Lucas Cranach, o Velho (1530), reunindo cenas de Gênesis 1–3 no jardim. É obra de arte do século XVI; a localização do Éden não é conhecida, por isso não há mapa para este tema.',
        credit:
          'Lucas Cranach, o Velho, O Jardim do Éden (1530) · domínio público, via Wikimedia Commons',
        src: WIKI('Lucas_Cranach_d._%C3%84._035.jpg'),
      },
    ],
  },
  {
    id: 'criacao',
    keywords: ['criacao do mundo', 'criacao do homem', 'genesis 1', 'no principio criou'],
    items: [
      {
        id: 'michelangelo-criacao',
        kind: 'image',
        title: 'A Criação de Adão (Michelangelo)',
        caption:
          'Afresco de Michelangelo no teto da Capela Sistina (1508–1512), ilustrando Gênesis 1–2. Obra de arte renascentista, não retrato do fato.',
        credit:
          'Michelangelo, A Criação de Adão · domínio público, via Wikimedia Commons',
        src: WIKI('Creation_of_Adam.jpg', 1080),
      },
    ],
  },
  {
    id: 'filho-prodigo',
    keywords: ['filho prodigo', 'parabola do filho', 'lucas 15'],
    items: [
      {
        id: 'rembrandt-prodigo',
        kind: 'image',
        title: 'A volta do filho pródigo (Rembrandt)',
        caption:
          'Pintura de Rembrandt (c. 1668) da parábola de Lucas 15. Obra de arte do século XVII.',
        credit:
          'Rembrandt, A Volta do Filho Pródigo · domínio público, via Wikimedia Commons',
        src: WIKI('Rembrandt_-_The_Return_of_the_Prodigal_Son_-_WGA19133.jpg', 1080),
      },
    ],
  },
  {
    id: 'sermao-do-monte',
    keywords: ['sermao do monte', 'bem-aventurancas', 'mateus 5'],
    items: [
      {
        id: 'bloch-sermao',
        kind: 'image',
        title: 'O Sermão do Monte (Carl Bloch)',
        caption:
          'Pintura de Carl Bloch (século XIX) de Jesus ensinando no monte (Mateus 5–7). Ilustração artística.',
        credit:
          'Carl Bloch, O Sermão do Monte · domínio público, via Wikimedia Commons',
        src: WIKI('Bloch-SermonOnTheMount.jpg', 1080),
      },
    ],
  },
  {
    id: 'davi-golias',
    keywords: ['golias', 'davi e golias', '1 samuel 17'],
    items: [
      {
        id: 'caravaggio-davi',
        kind: 'image',
        title: 'Davi com a cabeça de Golias (Caravaggio)',
        caption:
          'Pintura de Caravaggio (c. 1610) da cena de 1 Samuel 17. Obra de arte do século XVII.',
        credit:
          'Caravaggio, Davi e Golias · domínio público, via Wikimedia Commons',
        src: WIKI('David_with_the_Head_of_Goliath-Caravaggio_(1610).jpg', 1080),
      },
    ],
  },
  {
    id: 'paulo-viagens',
    keywords: [
      'viagens de paulo', 'viagem missionaria', 'viagens missionarias',
      'paulo viajou', 'caminho de paulo',
    ],
    items: [
      {
        id: 'mapa-paulo',
        kind: 'map',
        title: 'Mapa: viagens missionárias de Paulo',
        caption:
          'Mapa bíblico do Dalet, com as rotas das viagens de Paulo narradas em Atos. O traçado é esquemático: liga as paradas na ordem do relato.',
        credit:
          'Atlas do Dalet Estudos · fundos Mapa (OpenFreeMap/OpenStreetMap), Relevo e Satélite Sentinel-2 (EOX, CC BY 4.0) · coordenadas OpenBible.info (CC BY 4.0) e Pleiades (CC BY 3.0)',
        atlasFocus: {
          mapId: 'paulo',
          lat: 37.5,
          lon: 27,
          zoom: 6,
          label: 'Viagens de Paulo',
        },
      },
    ],
  },
  {
    id: 'jesus-galileia',
    keywords: [
      'caminhadas de jesus', 'jesus na galileia', 'mar da galileia',
      'lago de genesare', 'cafarnaum',
    ],
    items: [
      {
        id: 'mapa-jesus',
        kind: 'map',
        title: 'Mapa: caminhadas de Jesus',
        caption:
          'Mapa bíblico do Dalet, com os lugares do ministério de Jesus narrados nos Evangelhos. O traçado é esquemático.',
        credit:
          'Atlas do Dalet Estudos · fundos Mapa (OpenFreeMap/OpenStreetMap), Relevo e Satélite Sentinel-2 (EOX, CC BY 4.0) · coordenadas OpenBible.info (CC BY 4.0) e Pleiades (CC BY 3.0)',
        atlasFocus: {
          mapId: 'jesus',
          lat: 32.3,
          lon: 35.4,
          zoom: 8,
          label: 'Caminhadas de Jesus',
        },
      },
    ],
  },
  {
    id: 'abraao',
    keywords: ['jornada de abraao', 'abraao saiu', 'abraao viajou', 'caminho de abraao'],
    items: [
      {
        id: 'mapa-abraao',
        kind: 'map',
        title: 'Mapa: jornada de Abraão',
        caption:
          'Mapa bíblico do Dalet, com a jornada de Abraão narrada em Gênesis. O traçado é esquemático.',
        credit:
          'Atlas do Dalet Estudos · fundos Mapa (OpenFreeMap/OpenStreetMap), Relevo e Satélite Sentinel-2 (EOX, CC BY 4.0) · coordenadas OpenBible.info (CC BY 4.0) e Pleiades (CC BY 3.0)',
        atlasFocus: {
          mapId: 'abraao',
          lat: 33.5,
          lon: 42,
          zoom: 6,
          label: 'Jornada de Abraão',
        },
      },
    ],
  },
];

function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Mídia curada ligada à pergunta/referência, no máximo 3 itens.
 * Sem tema conferido correspondente, devolve lista vazia — a tela
 * simplesmente não mostra seção de mídia.
 */
export function matchAssistantMedia(
  query: string,
  reference = '',
): AssistantMediaItem[] {
  const haystack = ` ${normalize(`${query} ${reference}`)} `;
  const matched: AssistantMediaItem[] = [];
  const seen = new Set<string>();
  for (const topic of TOPICS) {
    const hit = topic.keywords.some((keyword) =>
      haystack.includes(` ${keyword}`),
    );
    if (!hit) continue;
    for (const item of topic.items) {
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      matched.push(item);
    }
    // Um tema por resposta: a primeira correspondência manda,
    // para a seção não virar galeria solta.
    break;
  }
  return matched.slice(0, 3);
}
