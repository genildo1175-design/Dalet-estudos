import type { BiblicalTestament } from '../data/biblicalBooks';
import type { DaletIconName } from '../ui/DaletIcons';

export type SearchToolId =
  | 'palavra'
  | 'expressao'
  | 'versiculo'
  | 'livro'
  | 'capitulo'
  | 'tema'
  | 'raiz-hebraica'
  | 'raiz-grega'
  | 'numero-strong'
  | 'referencias-cruzadas';

export interface SearchToolDefinition {
  id: SearchToolId;
  label: string;
  description: string;
  placeholder: string;
  exampleHint: string;
  iconName: DaletIconName;
}

export type OriginalLanguageFilter = 'ALL' | 'hebraico' | 'grego' | 'aramaico';

export interface AdvancedSearchFilters {
  testament: 'ALL' | BiblicalTestament;
  bookId: string;
  originalLanguage: OriginalLanguageFilter;
  translationId: string;
  exactMatch: boolean;
  includeRelated: boolean;
}

export interface AdvancedSearchQueryPayload {
  query: string;
  tool: SearchToolId;
  filters: AdvancedSearchFilters;
  page: number;
  pageSize: number;
}

export interface AdvancedSearchResultItem {
  id: string;
  reference: string;
  bookName: string;
  chapter: number;
  verse: number;
  text: string;
  highlightedTerm: string;
  originalLanguage: string;
  translationLabel: string;
  strongCode?: string;
  isLayoutSpecimen: true;
}

export interface AdvancedSearchResponse {
  status: 'not_connected' | 'ready';
  provider: 'supabase';
  message: string;
  payload: AdvancedSearchQueryPayload;
  items: AdvancedSearchResultItem[];
  totalCount: number;
  totalPages: number;
}

export interface SearchHistoryEntry {
  id: string;
  query: string;
  tool: SearchToolId;
  toolLabel: string;
  filters: AdvancedSearchFilters;
  filterSummary: string;
  timestampLabel: string;
}

export const SEARCH_TOOLS: SearchToolDefinition[] = [
  {
    id: 'palavra',
    label: 'Por palavra',
    description: 'Localiza ocorrências de um termo específico nos livros selecionados.',
    placeholder: 'Digite uma palavra (ex.: aliança, graça)...',
    exampleHint: 'aliança',
    iconName: 'search',
  },
  {
    id: 'expressao',
    label: 'Por expressão',
    description: 'Busca sequências exatas de múltiplas palavras no texto.',
    placeholder: 'Digite uma expressão (ex.: novo nascimento)...',
    exampleHint: 'novo nascimento',
    iconName: 'notes',
  },
  {
    id: 'versiculo',
    label: 'Por versículo',
    description: 'Consulta direta por referência completa de livro, capítulo e versículo.',
    placeholder: 'Digite a referência (ex.: Romanos 8:1)...',
    exampleHint: 'Romanos 8:1',
    iconName: 'book',
  },
  {
    id: 'livro',
    label: 'Por livro',
    description: 'Restringe a investigação estrutural ao escopo de um livro bíblico.',
    placeholder: 'Nome do livro ou termo dentro do livro...',
    exampleHint: 'Isaías',
    iconName: 'library',
  },
  {
    id: 'capitulo',
    label: 'Por capítulo',
    description: 'Localiza termos ou perícopes dentro de um capítulo específico.',
    placeholder: 'Livro e capítulo (ex.: Salmos 23)...',
    exampleHint: 'Salmos 23',
    iconName: 'list-tree',
  },
  {
    id: 'tema',
    label: 'Por tema',
    description: 'Agrupamento conceitual por temas bíblico-teológicos indexados.',
    placeholder: 'Digite um tema (ex.: justificação, sábado)...',
    exampleHint: 'justificação',
    iconName: 'compass',
  },
  {
    id: 'raiz-hebraica',
    label: 'Por raiz hebraica',
    description: 'Consulta ocorrências derivadas de uma raiz trilítera do hebraico bíblico.',
    placeholder: 'Raiz ou transliteração (ex.: ברא, דבר)...',
    exampleHint: 'ברא',
    iconName: 'scroll',
  },
  {
    id: 'raiz-grega',
    label: 'Por raiz grega',
    description: 'Consulta ocorrências derivadas de um radical do grego koiné.',
    placeholder: 'Raiz grega ou transliteração (ex.: λόγος, χάρις)...',
    exampleHint: 'λόγος',
    iconName: 'lexicon',
  },
  {
    id: 'numero-strong',
    label: 'Por número Strong',
    description: 'Busca direta pelo identificador numérico hebraico (H) ou grego (G).',
    placeholder: 'Código Strong (ex.: H1254, G3056)...',
    exampleHint: 'G3056',
    iconName: 'book-marked',
  },
  {
    id: 'referencias-cruzadas',
    label: 'Por referências cruzadas',
    description: 'Localiza passagens paralelas, citações e conexões intertextuais.',
    placeholder: 'Referência de origem (ex.: Gn 1:1)...',
    exampleHint: 'Gn 1:1',
    iconName: 'link',
  },
];

export const SEARCH_TRANSLATION_SLOTS = [
  { id: 'ALL', label: 'Todas as traduções (aguardando base)' },
  { id: 'supabase-slot-pt', label: 'Slot Português (via Supabase)' },
  { id: 'supabase-slot-orig', label: 'Slot Texto Original (via Supabase)' },
];

export const DEFAULT_SEARCH_FILTERS: AdvancedSearchFilters = {
  testament: 'ALL',
  bookId: 'ALL',
  originalLanguage: 'ALL',
  translationId: 'ALL',
  exactMatch: false,
  includeRelated: true,
};

/**
 * Verifica se as variáveis públicas do Supabase estão presentes no ambiente.
 * Enquanto não houver dados conectados, nenhuma consulta real é simulada.
 */
export function isSupabaseSearchConfigured(): boolean {
  const env = (import.meta as { env?: Record<string, string | undefined> }).env;
  return Boolean(env?.VITE_SUPABASE_URL && env?.VITE_SUPABASE_ANON_KEY);
}

/**
 * Contrato de execução de pesquisa preparado para integração futura com Supabase.
 * Não simula resultados reais quando o banco não está conectado.
 */
export async function executeAdvancedSearch(
  payload: AdvancedSearchQueryPayload,
): Promise<AdvancedSearchResponse> {
  if (!isSupabaseSearchConfigured()) {
    return {
      status: 'not_connected',
      provider: 'supabase',
      message:
        'Nenhuma fonte de dados Supabase conectada nesta etapa. A consulta não foi simulada; a estrutura da requisição foi validada e registrada no histórico da sessão.',
      payload,
      items: [],
      totalCount: 0,
      totalPages: 0,
    };
  }

  // Ponto de extensão preparado para cliente Supabase futuro (ex.: supabase.rpc / full-text search)
  return {
    status: 'not_connected',
    provider: 'supabase',
    message:
      'Adaptador Supabase preparado para conexão de tabelas bíblicas e índices Strong.',
    payload,
    items: [],
    totalCount: 0,
    totalPages: 0,
  };
}

/**
 * Gera apenas modelos estruturais visuais (explicitamente marcados como layout)
 * para inspeção da anatomia do cartão de resultado, palavra destacada, acesso ao contexto e paginação.
 */
export function getLayoutSpecimenResults(
  query: string,
  tool: SearchToolId,
  page: number,
): { items: AdvancedSearchResultItem[]; totalPages: number; totalCount: number } {
  const term = query.trim() || SEARCH_TOOLS.find((t) => t.id === tool)?.exampleHint || 'termo';
  const totalPages = 3;
  const totalCount = 6;

  const pageItems: Record<number, AdvancedSearchResultItem[]> = {
    1: [
      {
        id: 'spec-1',
        reference: 'Modelo estrutural · Bloco A (1)',
        bookName: 'Estrutura de Exemplo',
        chapter: 1,
        verse: 1,
        text: `Modelo visual de resultado exibindo o termo ${term} destacado dentro da linha de texto retornado pelo índice bíblico quando conectado ao Supabase.`,
        highlightedTerm: term,
        originalLanguage: tool === 'raiz-hebraica' ? 'Hebraico' : 'Grego / Hebraico',
        translationLabel: 'Slot Supabase (Modelo)',
        strongCode: tool === 'numero-strong' ? term.toUpperCase() : 'H/G-REF',
        isLayoutSpecimen: true,
      },
      {
        id: 'spec-2',
        reference: 'Modelo estrutural · Bloco A (2)',
        bookName: 'Estrutura de Exemplo',
        chapter: 2,
        verse: 4,
        text: `Segunda ocorrência ilustrativa demonstrando como ${term} aparece realçado com contraste acadêmico e botão direto para o contexto completo.`,
        highlightedTerm: term,
        originalLanguage: 'Hebraico / Grego',
        translationLabel: 'Slot Supabase (Modelo)',
        strongCode: 'REF-CTX',
        isLayoutSpecimen: true,
      },
    ],
    2: [
      {
        id: 'spec-3',
        reference: 'Modelo estrutural · Bloco B (1)',
        bookName: 'Estrutura de Exemplo',
        chapter: 3,
        verse: 8,
        text: `Página 2 da demonstração estrutural de paginação mantendo o destaque visual em ${term} e metadados tabulares.`,
        highlightedTerm: term,
        originalLanguage: 'Grego Koiné',
        translationLabel: 'Slot Supabase (Modelo)',
        isLayoutSpecimen: true,
      },
      {
        id: 'spec-4',
        reference: 'Modelo estrutural · Bloco B (2)',
        bookName: 'Estrutura de Exemplo',
        chapter: 4,
        verse: 12,
        text: `Registro de modelo para validação de leitura com ${term} e acesso ao painel contextual à direita.`,
        highlightedTerm: term,
        originalLanguage: 'Hebraico Bíblico',
        translationLabel: 'Slot Supabase (Modelo)',
        isLayoutSpecimen: true,
      },
    ],
    3: [
      {
        id: 'spec-5',
        reference: 'Modelo estrutural · Bloco C (1)',
        bookName: 'Estrutura de Exemplo',
        chapter: 5,
        verse: 2,
        text: `Última página da pré-visualização estrutural com foco em ${term} e integração modular para o Leitor Bíblico.`,
        highlightedTerm: term,
        originalLanguage: 'Hebraico / Grego',
        translationLabel: 'Slot Supabase (Modelo)',
        isLayoutSpecimen: true,
      },
      {
        id: 'spec-6',
        reference: 'Modelo estrutural · Bloco C (2)',
        bookName: 'Estrutura de Exemplo',
        chapter: 6,
        verse: 9,
        text: `Item final do modelo de cartão demonstrando o realce tipográfico de ${term} sem simular conteúdo bíblico real.`,
        highlightedTerm: term,
        originalLanguage: 'Grego Koiné',
        translationLabel: 'Slot Supabase (Modelo)',
        isLayoutSpecimen: true,
      },
    ],
  };

  return {
    items: pageItems[page] ?? pageItems[1],
    totalPages,
    totalCount,
  };
}
