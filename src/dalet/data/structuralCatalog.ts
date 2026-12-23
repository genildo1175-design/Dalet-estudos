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
      'Leitura da Bíblia com marcações e notas.',
    iconName: 'book',
    keywords: ['leitura', 'texto', 'capítulo', 'versículo', 'bíblia', 'romanos', 'salmos'],
    contextNotes: ['Preserva o foco no texto sem poluição visual.'],
  },
  {
    id: 'inst-dicionario-strong',
    moduleId: 'dicionario-strong',
    code: 'INS-02',
    title: 'Dicionário Strong',
    discipline: 'Léxico Numerado',
    description:
      'Verbetes hebraicos (H) e gregos (G) com raízes, definições e ocorrências.',
    iconName: 'book-marked',
    keywords: ['strong', 'dicionário', 'léxico', 'raiz', 'h1254', 'g3056', 'verbete'],
    contextNotes: ['Verbetes em hebraico e grego, com raízes e ocorrências.'],
  },
  {
    id: 'inst-hebraico-biblico',
    moduleId: 'hebraico-biblico',
    code: 'INS-03',
    title: 'Hebraico Bíblico',
    discipline: 'Língua Original · AT',
    description:
      'Texto massorético, raízes, troncos verbais e acentuação.',
    iconName: 'scroll',
    keywords: ['hebraico', 'massorético', 'binyan', 'torá', 'antigo testamento', 'dalet'],
    contextNotes: ['Texto massorético, raízes e morfologia do Antigo Testamento.'],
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
    contextNotes: ['Grego koiné, casos e verbos do Novo Testamento.'],
  },
  {
    id: 'inst-biblia-interlinear',
    moduleId: 'biblia-interlinear',
    code: 'INS-05',
    title: 'Bíblia Interlinear',
    discipline: 'Comparação Textual',
    description:
      'Texto original, transliteração e tradução, palavra por palavra.',
    iconName: 'columns',
    keywords: ['interlinear', 'alinhamento', 'transliteração', 'palavra', 'paralelo'],
    contextNotes: ['Texto original e tradução, palavra por palavra.'],
  },
  {
    id: 'inst-exegese',
    moduleId: 'exegese',
    code: 'INS-06',
    title: 'Exegese',
    discipline: 'Método & Interpretação',
    description:
      'Delimitação da passagem, contexto, gramática e síntese.',
    iconName: 'compass',
    keywords: ['exegese', 'hermenêutica', 'perícope', 'contexto', 'estrutura', 'comentário'],
    contextNotes: ['Método histórico-gramatical, passo a passo.'],
  },
  {
    id: 'inst-atlas-biblico',
    moduleId: 'atlas-biblico',
    code: 'INS-07',
    title: 'Atlas Bíblico',
    discipline: 'Geografia Histórica',
    description:
      'Regiões, cidades, relevo e rotas das Escrituras.',
    iconName: 'map',
    keywords: ['atlas', 'mapa', 'geografia', 'jerusalém', 'galileia', 'rotas', 'territórios'],
    contextNotes: ['Regiões, cidades e rotas do mundo bíblico.'],
  },
  {
    id: 'inst-cronologia-biblica',
    moduleId: 'cronologia-biblica',
    code: 'INS-08',
    title: 'Cronologia Bíblica',
    discipline: 'História & Eras',
    description:
      'Eras, reinados, profetas e eventos em ordem histórica.',
    iconName: 'clock',
    keywords: ['cronologia', 'linha do tempo', 'eras', 'reis', 'profetas', 'história'],
    contextNotes: ['Eras, reis e profetas em ordem histórica.'],
  },
];

export const INITIAL_READING_CONTINUITY: DaletReadingContinuity = {
  bookAndChapter: 'Romanos 8',
  translationLabel: 'Leitura de exemplo',
  sectionTitle: 'A vida no Espírito e a esperança da criação (vv. 1–17)',
  progressLabel: 'Perícope 1 de 3',
  moduleId: 'leitura-biblica',
};

export const INITIAL_RECENT_STUDIES: DaletRecentStudy[] = [
  {
    id: 'rec-1',
    title: 'Análise lexical de דָּבָר / Λόγος',
    reference: 'Dicionário Strong · Exemplo',
    discipline: 'Léxico',
    moduleId: 'dicionario-strong',
    timeLabel: 'Recente',
  },
  {
    id: 'rec-2',
    title: 'Estrutura literária de Salmos 1',
    reference: 'Hebraico Bíblico · Exemplo',
    discipline: 'Hebraico',
    moduleId: 'hebraico-biblico',
    timeLabel: 'Recente',
  },
  {
    id: 'rec-3',
    title: 'Roteiro exegético de Filipenses 2:5–11',
    reference: 'Exegese · Exemplo',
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
  availabilityLabel: '',
  iconName: inst.iconName,
  targetModuleId: inst.moduleId,
  contextNotes: inst.contextNotes,
}));
