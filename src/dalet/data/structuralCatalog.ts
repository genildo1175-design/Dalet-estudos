import type {
  DaletReadingContinuity,
  DaletRecentStudy,
  DaletStudyInstrument,
  DaletToolItem,
} from '../types/navigation';

/**
 * Os 8 instrumentos principais apresentados na página inicial do DALET ESTUDOS.
 */
export const DALET_HOME_INSTRUMENTS: DaletStudyInstrument[] = [
  {
    id: 'inst-leitor-biblico',
    moduleId: 'leitura-biblica',
    code: 'INS-01',
    title: 'Leitor Bíblico',
    discipline: 'Texto Sagrado',
    description:
      'Leitura contínua em coluna acadêmica, marcação de perícopes e apoio de notas no painel contextual.',
    iconName: 'book',
    keywords: ['leitura', 'texto', 'capítulo', 'versículo', 'bíblia', 'romanos', 'salmos'],
    contextNotes: [
      'Tipografia otimizada para leitura prolongada em 65–75 caracteres por linha.',
      'Integração direta com o painel lateral direito para aparato e referências.',
      'Preserva o foco no texto sem poluição visual.',
    ],
  },
  {
    id: 'inst-dicionario-strong',
    moduleId: 'dicionario-strong',
    code: 'INS-02',
    title: 'Dicionário Strong',
    discipline: 'Léxico Numerado',
    description:
      'Consulta estruturada de entradas hebraicas (H) e gregas (G) com raízes, definições e ocorrências.',
    iconName: 'book-marked',
    keywords: ['strong', 'dicionário', 'léxico', 'raiz', 'h1254', 'g3056', 'verbete'],
    contextNotes: [
      'Indexação preparada para códigos H (Antigo Testamento) e G (Novo Testamento).',
      'Exibição limpa de transliteração, classe gramatical e campo semântico.',
      'Estrutura demonstrativa pronta para integração léxica futura.',
    ],
  },
  {
    id: 'inst-hebraico-biblico',
    moduleId: 'hebraico-biblico',
    code: 'INS-03',
    title: 'Hebraico Bíblico',
    discipline: 'Língua Original · AT',
    description:
      'Ambiente dedicado ao texto massorético, morfologia nominal e verbal, binyanim e acentuação.',
    iconName: 'scroll',
    keywords: ['hebraico', 'massorético', 'binyan', 'torá', 'antigo testamento', 'dalet'],
    contextNotes: [
      'Suporte tipográfico apropriado para leitura da direita para a esquerda (RTL).',
      'Organização por análise morfológica, raiz trilítera e notas sintáticas.',
      'Página demonstrativa preparada para o núcleo linguístico do Antigo Testamento.',
    ],
  },
  {
    id: 'inst-grego-biblico',
    moduleId: 'grego-biblico',
    code: 'INS-04',
    title: 'Grego Bíblico',
    discipline: 'Língua Original · NT',
    description:
      'Estudo do grego koiné com foco em análise verbal, casos sintáticos e aparato crítico do Novo Testamento.',
    iconName: 'lexicon',
    keywords: ['grego', 'koiné', 'novo testamento', 'morfologia', 'sintaxe', 'logos'],
    contextNotes: [
      'Estrutura pensada para conjugação, tempo, modo, voz e função sintática.',
      'Separação nítida entre texto grego, análise gramatical e comentários.',
      'Página demonstrativa estruturada para estudos do Novo Testamento.',
    ],
  },
  {
    id: 'inst-biblia-interlinear',
    moduleId: 'biblia-interlinear',
    code: 'INS-05',
    title: 'Bíblia Interlinear',
    discipline: 'Comparação Textual',
    description:
      'Alinhamento termo a termo entre o texto original, transliteração, código léxico e tradução em português.',
    iconName: 'columns',
    keywords: ['interlinear', 'alinhamento', 'transliteração', 'palavra', 'paralelo'],
    contextNotes: [
      'Blocos verticais alinhados por termo original e equivalência lexical.',
      'Facilita a conferência imediata com o Dicionário Strong e análise morfológica.',
      'Visualização adaptável para computador, tablet e celular.',
    ],
  },
  {
    id: 'inst-exegese',
    moduleId: 'exegese',
    code: 'INS-06',
    title: 'Exegese',
    discipline: 'Método & Interpretação',
    description:
      'Roteiro metodológico para delimitação de perícope, contexto histórico-literário, estrutura e síntese.',
    iconName: 'compass',
    keywords: ['exegese', 'hermenêutica', 'perícope', 'contexto', 'estrutura', 'comentário'],
    contextNotes: [
      'Etapas organizadas: texto e tradução, contexto histórico, análise literária e teologia.',
      'Permite acoplar notas no caderno de estudos e referências no painel direito.',
      'Página demonstrativa orientada ao método histórico-gramatical.',
    ],
  },
  {
    id: 'inst-atlas-biblico',
    moduleId: 'atlas-biblico',
    code: 'INS-07',
    title: 'Atlas Bíblico',
    discipline: 'Geografia Histórica',
    description:
      'Mapeamento de regiões, cidades, relevo, rotas comerciais e deslocamentos narrados nas Escrituras.',
    iconName: 'map',
    keywords: ['atlas', 'mapa', 'geografia', 'jerusalém', 'galileia', 'rotas', 'territórios'],
    contextNotes: [
      'Organização por períodos geográficos: Patriarcas, Êxodo, Monarquia e Viagens Paulinas.',
      'Fichas descritivas de localidades conectadas às passagens bíblicas.',
      'Página demonstrativa preparada para integração cartográfica futura.',
    ],
  },
  {
    id: 'inst-cronologia-biblica',
    moduleId: 'cronologia-biblica',
    code: 'INS-08',
    title: 'Cronologia Bíblica',
    discipline: 'História & Eras',
    description:
      'Linha histórica articulando eras bíblicas, reinados de Judá e Israel, profetas e eventos intertestamentários.',
    iconName: 'clock',
    keywords: ['cronologia', 'linha do tempo', 'eras', 'reis', 'profetas', 'história'],
    contextNotes: [
      'Estrutura sequencial com marcos cronológicos, referências e contexto do Oriente Antigo.',
      'Alinhamento tabular com numerais monoespaçados para precisão visual.',
      'Página demonstrativa pronta para dados históricos estruturados.',
    ],
  },
];

export const INITIAL_READING_CONTINUITY: DaletReadingContinuity = {
  bookAndChapter: 'Romanos 8',
  translationLabel: 'Leitura demonstrativa · Estrutura editorial',
  sectionTitle: 'A vida no Espírito e a esperança da criação (vv. 1–17)',
  progressLabel: 'Perícope 1 de 3',
  moduleId: 'leitura-biblica',
};

export const INITIAL_RECENT_STUDIES: DaletRecentStudy[] = [
  {
    id: 'rec-1',
    title: 'Análise lexical de דָּבָר / Λόγος',
    reference: 'Dicionário Strong · Demonstração',
    discipline: 'Léxico',
    moduleId: 'dicionario-strong',
    timeLabel: 'Recente',
  },
  {
    id: 'rec-2',
    title: 'Estrutura literária de Salmos 1',
    reference: 'Hebraico Bíblico · Demonstração',
    discipline: 'Hebraico',
    moduleId: 'hebraico-biblico',
    timeLabel: 'Recente',
  },
  {
    id: 'rec-3',
    title: 'Roteiro exegético de Filipenses 2:5–11',
    reference: 'Exegese · Demonstração',
    discipline: 'Exegese',
    moduleId: 'exegese',
    timeLabel: 'Recente',
  },
];

export const INITIAL_FAVORITE_INSTRUMENT_IDS: string[] = [
  'inst-leitor-biblico',
  'inst-dicionario-strong',
  'inst-biblia-interlinear',
];

/**
 * Inventário técnico dos módulos da arquitetura (preservado para o Sistema Visual e Biblioteca).
 */
export const DALET_STRUCTURAL_TOOLS: DaletToolItem[] = DALET_HOME_INSTRUMENTS.map((inst) => ({
  id: inst.id,
  code: inst.code,
  title: inst.title,
  category: inst.discipline,
  summary: inst.description,
  availabilityLabel: 'Página demonstrativa',
  iconName: inst.iconName,
  targetModuleId: inst.moduleId,
  contextNotes: inst.contextNotes,
}));
