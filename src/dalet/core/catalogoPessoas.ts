/**
 * Catálogo de pessoas do core (lote 1 da arquitetura, 1 jan 2027).
 *
 * Dono único dos tipos e dos carregadores de Personagens e do
 * Dicionário de Nomes: busca, Biblioteca e as próprias ferramentas
 * pedem aqui, sem ferramenta importar ferramenta. Os lugares antigos
 * (characters/contracts, characters/characterData, nomes/nomesData)
 * reexportam para nenhum importador quebrar de uma vez.
 *
 * Os dados moram em public/dados/ (personagens-v1.json e
 * nomes-v1.json), fora do JS: só baixa quem abre Personagens, Nomes,
 * Biblioteca, busca ou pergunta "quem foi"; a cópia fica no aparelho
 * para sem internet depois da primeira abertura.
 */
import { carregarDadosServidor } from './dadosServidor';


export type CharacterCategory =
  | 'todas'
  | 'patriarcas'
  | 'profetas'
  | 'reis'
  | 'sacerdotes'
  | 'juizes'
  | 'apostolos'
  | 'discipulos'
  | 'mulheres'
  | 'governantes_estrangeiros'
  | 'personagens_historicos';

export interface CharacterBiblicalRef {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  note: string;
}

export interface CharacterOriginalName {
  script: string;
  transliteration: string;
  language: 'Hebraico' | 'Aramaico' | 'Grego' | 'Latim / Grego' | 'Acádio / Hebraico' | 'Persa / Hebraico';
  strongCode?: string;
}

export interface CharacterFamilyMemberLink {
  name: string;
  role: string;
  linkedCharacterId?: string;
}

export interface CharacterLifelineMilestone {
  orderLabel: string;
  title: string;
  description: string;
  reference: string;
}

export interface CharacterRelatedPerson {
  name: string;
  relationship: string;
  linkedCharacterId?: string;
}

export interface CharacterSimilarName {
  name: string;
  distinction: string;
  reference: string;
  linkedCharacterId?: string;
}

export interface BiblicalCharacterEntry {
  id: string;
  name: string;
  categories: Array<Exclude<CharacterCategory, 'todas'>>;
  originalName: CharacterOriginalName;
  nameMeaning: string;
  nameMeaningDocumented: boolean;
  historicalPeriod: string;
  locations: string[];
  summary: string;
  historicalContext: string;
  genealogySummary: string;
  family: {
    parents: CharacterFamilyMemberLink[];
    spouses: CharacterFamilyMemberLink[];
    siblings: CharacterFamilyMemberLink[];
    children: CharacterFamilyMemberLink[];
  };
  lifeline: CharacterLifelineMilestone[];
  relatedEvents: string[];
  relatedCharacters: CharacterRelatedPerson[];
  similarNames: CharacterSimilarName[];
  references: CharacterBiblicalRef[];
}

export type TipoNome = 'pessoa' | 'lugar' | 'povo' | 'outro';

export interface ReferenciaNome {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  rotulo: string;
}

export interface VinculoNome {
  /** Destino já existente no aplicativo; nada de página duplicada. */
  tipo: 'personagem' | 'povo' | 'genealogias' | 'atlas';
  id?: string;
  rotulo: string;
}

export interface VerbeteNome {
  id: string;
  /** Nome como se lê em português (correspondência segura). */
  nomePt: string;
  /** Nome como está na fonte de Hitchcock (inglês). */
  nomeFonte: string;
  tipo: TipoNome;
  /** Significado como está na fonte (inglês, domínio público). */
  significadoFonte: string;
  /** Tradução do significado por IA, não revisada (selo na tela). */
  significadoPt: string;
  /** Original hebraico ou grego, só quando confirmado. */
  original?: string;
  transliteracao?: string;
  /** Número Strong (H/G), só quando a correspondência é segura. */
  strong?: string;
  referencias: ReferenciaNome[];
  vinculo?: VinculoNome;
  /** Incerteza declarada: remissão da fonte, etimologia debatida. */
  incerteza?: string;
}

export const CHARACTER_CATEGORY_LABELS: Record<
  Exclude<CharacterCategory, 'todas'>,
  string
> = {
  patriarcas: 'Patriarcas',
  profetas: 'Profetas',
  reis: 'Reis',
  sacerdotes: 'Sacerdotes',
  juizes: 'Juízes',
  apostolos: 'Apóstolos',
  discipulos: 'Discípulos',
  mulheres: 'Mulheres da Bíblia',
  governantes_estrangeiros: 'Governantes estrangeiros',
  personagens_historicos: 'Personagens históricos',
};

interface DadosPersonagens {
  rotulos: typeof CHARACTER_CATEGORY_LABELS;
  personagens: BiblicalCharacterEntry[];
}

export async function carregarPersonagens(): Promise<BiblicalCharacterEntry[]> {
  const dados = await carregarDadosServidor<DadosPersonagens>(
    'personagens-v1.json',
    (valor): valor is DadosPersonagens =>
      Boolean(
        valor &&
          typeof valor === 'object' &&
          Array.isArray((valor as DadosPersonagens).personagens) &&
          (valor as DadosPersonagens).personagens.length > 0 &&
          (valor as DadosPersonagens).personagens.every(
            (pessoa) =>
              Boolean(pessoa) &&
              typeof pessoa.id === 'string' &&
              typeof pessoa.name === 'string' &&
              Array.isArray(pessoa.references),
          ),
      ),
  );
  return dados.personagens;
}

export function carregarNomes(): Promise<VerbeteNome[]> {
  return carregarDadosServidor<VerbeteNome[]>(
    'nomes-v1.json',
    (dados): dados is VerbeteNome[] =>
      Array.isArray(dados) &&
      dados.length > 0 &&
      dados.every(
        (verbete) =>
          Boolean(verbete) &&
          typeof verbete === 'object' &&
          typeof (verbete as VerbeteNome).id === 'string' &&
          typeof (verbete as VerbeteNome).nomePt === 'string' &&
          Array.isArray((verbete as VerbeteNome).referencias),
      ),
  );
}
