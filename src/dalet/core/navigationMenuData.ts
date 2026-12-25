import type { DaletModuleId } from './navigation';
import type { DaletIconName } from './iconName';
import type { DaletDestino } from './destinos';

export interface DaletNavToolItem {
  id: string;
  label: string;
  iconName: DaletIconName;
  targetModuleId: DaletModuleId;
  categoryLabel: string;
  description: string;
  anchorSectionId?: string;
  /** Destino tipado dentro do módulo (ex.: aba da Biblioteca). */
  targetDestino?: DaletDestino;
}

export interface DaletNavCategory {
  id: string;
  title: string;
  iconName: DaletIconName;
  items: DaletNavToolItem[];
}

/**
 * Estrutura declarativa e independente do menu de navegação do DALET ESTUDOS.
 * Mapeia as categorias para os módulos existentes sem duplicar rotas ou módulos.
 * A categoria Biblioteca espelha as seis páginas da barra horizontal
 * da Biblioteca, mesmos nomes, mesma ordem e destinos tipados
 * (correção de coerência pedida por Genildo em 22 dez 2026).
 */
export const DALET_NAVIGATION_CATEGORIES: DaletNavCategory[] = [
  {
    id: 'cat-biblia',
    title: 'Bíblia',
    iconName: 'book',
    items: [
      {
        id: 'nav-leitor-biblico',
        label: 'Leitor bíblico',
        iconName: 'book',
        targetModuleId: 'leitura-biblica',
        categoryLabel: 'Bíblia',
        description: 'Leitura textual contínua em coluna acadêmica com suporte a painel contextual.',
      },
      {
        id: 'nav-comparacao-traducoes',
        label: 'Comparação de traduções',
        iconName: 'columns',
        targetModuleId: 'comparador-traducoes',
        categoryLabel: 'Bíblia',
        description: 'Comparação lado a lado, por versículo, diferenças vocabulares e alinhamento interlinear.',
      },
      {
        id: 'nav-biblia-interlinear',
        label: 'Bíblia interlinear',
        iconName: 'layers',
        targetModuleId: 'biblia-interlinear',
        categoryLabel: 'Bíblia',
        description: 'Alinhamento palavra por palavra entre o texto original e a tradução.',
      },
    ],
  },
  {
    id: 'cat-idiomas',
    title: 'Idiomas Originais',
    iconName: 'lexicon',
    items: [
      {
        id: 'nav-centro-estudos',
        label: 'Centro de Estudos',
        iconName: 'layers',
        targetModuleId: 'centro-estudos',
        categoryLabel: 'Idiomas Originais',
        description: 'Os cinco departamentos das línguas bíblicas numa porta só: texto, léxico, gramática, pesquisa e aprendizagem.',
      },
      {
        id: 'nav-hebraico',
        label: 'Hebraico',
        iconName: 'scroll',
        targetModuleId: 'hebraico-biblico',
        categoryLabel: 'Idiomas Originais',
        description: 'Texto massorético, pontuação vocálica e fundamentos do hebraico bíblico.',
      },
      {
        id: 'nav-grego',
        label: 'Grego',
        iconName: 'lexicon',
        targetModuleId: 'grego-biblico',
        categoryLabel: 'Idiomas Originais',
        description: 'Estudo do grego koiné e estrutura textual do Novo Testamento.',
      },
      {
        id: 'nav-dicionario-strong',
        label: 'Dicionário Strong',
        iconName: 'book-marked',
        targetModuleId: 'dicionario-strong',
        categoryLabel: 'Idiomas Originais',
        description: 'Verbetes numerados hebraicos (H) e gregos (G) com raízes e definições.',
      },
      {
        id: 'nav-lexico-hebraico',
        label: 'Léxico hebraico',
        iconName: 'scroll',
        targetModuleId: 'lexico-hebraico',
        categoryLabel: 'Idiomas Originais',
        description: 'Consulta lexical de raízes trilíteras e campos semânticos do Antigo Testamento.',
      },
      {
        id: 'nav-lexico-grego',
        label: 'Léxico grego',
        iconName: 'book-marked',
        targetModuleId: 'lexico-grego',
        categoryLabel: 'Idiomas Originais',
        description: 'Vocabulário, acepções e usos do grego clássico e koiné.',
      },
      {
        id: 'nav-morfologia',
        label: 'Morfologia',
        iconName: 'sliders',
        targetModuleId: 'analise-morfologica',
        categoryLabel: 'Idiomas Originais',
        description: 'Decomposição gramatical de formas nominais, verbais, modos e casos.',
      },
      {
        id: 'nav-sintaxe',
        label: 'Sintaxe',
        iconName: 'git-fork',
        targetModuleId: 'analise-sintatica',
        categoryLabel: 'Idiomas Originais',
        description: 'Relações entre orações, conjunções e estrutura sintática das perícopes.',
      },
      {
        id: 'nav-laboratorio-idiomas',
        label: 'Laboratório de idiomas',
        iconName: 'lexicon',
        targetModuleId: 'laboratorio-idiomas',
        categoryLabel: 'Idiomas Originais',
        description: 'Alfabeto hebraico (22 letras), alfabeto grego (24 letras), sinais massoréticos e morfologia.',
      },
    ],
  },
  {
    id: 'cat-pesquisa',
    title: 'Pesquisa',
    iconName: 'search',
    items: [
      {
        id: 'nav-descobrir',
        label: 'Descobrir',
        iconName: 'search',
        targetModuleId: 'descobrir',
        categoryLabel: 'Pesquisa',
        description:
          'Busca na Bíblia, palavras do original em português e atalhos de estudo.',
      },
      {
        id: 'nav-concordancia',
        label: 'Concordância',
        iconName: 'book-marked',
        targetModuleId: 'concordancia-biblica',
        categoryLabel: 'Pesquisa',
        description: 'Mapeamento de ocorrências de termos ao longo dos livros bíblicos.',
      },
      {
        id: 'nav-busca-avancada',
        label: 'Busca avançada',
        iconName: 'search',
        targetModuleId: 'pesquisa-avancada',
        categoryLabel: 'Pesquisa',
        description: 'Pesquisa bíblica avançada com 10 modos de busca, filtros e histórico.',
      },
      {
        id: 'nav-referencias-cruzadas',
        label: 'Referências cruzadas',
        iconName: 'link',
        targetModuleId: 'referencias-cruzadas',
        categoryLabel: 'Pesquisa',
        description: 'Rede intertextual com citações, alusões, paralelos narrativos e relações tipológicas.',
      },
      {
        id: 'nav-exegese',
        label: 'Exegese',
        iconName: 'compass',
        targetModuleId: 'laboratorio-exegese',
        categoryLabel: 'Pesquisa',
        description: 'Roteiro analítico histórico-gramatical para estudo aprofundado do texto.',
      },
      {
        id: 'nav-hermeneutica',
        label: 'Hermenêutica',
        iconName: 'scale',
        targetModuleId: 'laboratorio-hermeneutica',
        categoryLabel: 'Pesquisa',
        description: 'Laboratório de Hermenêutica com distinção epistêmica, gêneros, figuras, AT/NT e escolas interpretativas.',
      },
      {
        id: 'nav-simbolismo-tipologia',
        label: 'Simbolismo e tipologia',
        iconName: 'layers',
        targetModuleId: 'simbolismo-tipologia',
        categoryLabel: 'Pesquisa',
        description: 'Símbolos, imagens, números bíblicos, rede visual de conexões de Gênesis a Apocalipse e comparação de leituras.',
      },
      {
        id: 'nav-assistente-investigacao',
        label: 'Assistente de investigação',
        iconName: 'compass',
        targetModuleId: 'assistente-investigacao',
        categoryLabel: 'Pesquisa',
        description: 'Assistente de IA baseado em fontes verificáveis: línguas, Strong, comparações, esboços e separação epistêmica.',
      },
    ],
  },
  {
    id: 'cat-historia',
    title: 'História',
    iconName: 'clock',
    items: [
      {
        id: 'nav-atlas-biblico',
        label: 'Atlas bíblico',
        iconName: 'map',
        targetModuleId: 'atlas-biblico',
        categoryLabel: 'História',
        description: 'Cartografia histórica, topografia, cidades e rotas das Escrituras.',
      },
      {
        id: 'nav-arqueologia',
        label: 'Arqueologia',
        iconName: 'landmark',
        targetModuleId: 'arqueologia-biblica',
        categoryLabel: 'História',
        description: 'Sítios arqueológicos, inscrições, manuscritos, moedas e cultura material do mundo bíblico.',
      },
      {
        id: 'nav-cronologia',
        label: 'Cronologia',
        iconName: 'clock',
        targetModuleId: 'cronologia-biblica',
        categoryLabel: 'História',
        description: 'Linha histórica articulando períodos bíblicos, reinados e profetas.',
      },
      {
        id: 'nav-calendario-festas',
        label: 'Os Tempos de Deus',
        iconName: 'calendar',
        targetModuleId: 'calendario-festas',
        categoryLabel: 'História',
        description: 'DALET | OS TEMPOS DE DEUS — da criação dos luminares às festas do Senhor e à consumação em Jesus Cristo.',
      },
      {
        id: 'nav-tabernaculo-templo',
        label: 'Tabernáculo e templo',
        iconName: 'landmark',
        targetModuleId: 'tabernaculo-templo',
        categoryLabel: 'História',
        description: 'Planta interativa, Pátio, Lugar Santo, Santo dos Santos, mobiliário, Templo de Salomão, Pós-Exílico e Herodes.',
      },
      {
        id: 'nav-genealogias',
        label: 'Genealogias',
        iconName: 'git-fork',
        targetModuleId: 'genealogias-biblicas',
        categoryLabel: 'História',
        description: 'DALET | GENEALOGIAS — das origens da humanidade à genealogia de Jesus Cristo, com árvore, busca e comparações.',
      },
      {
        id: 'nav-nomes',
        label: 'Nomes bíblicos',
        iconName: 'lexicon',
        targetModuleId: 'dicionario-nomes',
        categoryLabel: 'História',
        description: 'DALET | NOMES — dicionário de nomes bíblicos de Hitchcock (1869/1874, domínio público), índice A–Z e significado traduzido com selo.',
      },
    ],
  },
  {
    id: 'cat-biblioteca',
    title: 'Biblioteca',
    iconName: 'library',
    items: [
      {
        id: 'nav-biblioteca-ler',
        label: 'Ler',
        iconName: 'library',
        targetModuleId: 'biblioteca-biblica',
        targetDestino: { tipo: 'leitura' },
        categoryLabel: 'Biblioteca',
        description: 'Prateleiras ilustradas para ler: clássicos da fé, personagens, povos e mundos e a introdução de cada livro.',
      },
      {
        id: 'nav-livros-biblia',
        label: 'Livros da Bíblia',
        iconName: 'list-tree',
        targetModuleId: 'biblioteca-biblica',
        targetDestino: { tipo: 'livros' },
        categoryLabel: 'Biblioteca',
        description: 'Os 66 livros organizados por testamento e categoria, com capítulos e ficha de cada livro.',
      },
      {
        id: 'nav-comentarios',
        label: 'Comentários',
        iconName: 'commentary',
        targetModuleId: 'biblioteca-biblica',
        targetDestino: { tipo: 'comentarios' },
        categoryLabel: 'Biblioteca',
        description: 'Nove comentaristas clássicos em domínio público, na aba Comentários da Biblioteca.',
      },
      {
        id: 'nav-minha-leitura',
        label: 'Minha leitura',
        iconName: 'book',
        targetModuleId: 'biblioteca-biblica',
        targetDestino: { tipo: 'minha-leitura' },
        categoryLabel: 'Biblioteca',
        description: 'Continue leituras começadas e veja as concluídas neste aparelho.',
      },
      {
        id: 'nav-favoritos',
        label: 'Favoritos',
        iconName: 'star',
        targetModuleId: 'biblioteca-biblica',
        targetDestino: { tipo: 'favoritos' },
        categoryLabel: 'Biblioteca',
        description: 'Versículos e leituras favoritados, com estrela preenchida e contagem.',
      },
      {
        id: 'nav-historico',
        label: 'Histórico',
        iconName: 'history',
        targetModuleId: 'biblioteca-biblica',
        targetDestino: { tipo: 'historico' },
        categoryLabel: 'Biblioteca',
        description: 'Passagens e leituras abertas recentemente neste aparelho.',
      },
    ],
  },
  {
    // Podcast não é uma das seis páginas da Biblioteca: categoria
    // própria, sem quebrar o espelho das seis (23 dez 2026).
    id: 'cat-ouvir',
    title: 'Ouvir',
    iconName: 'headphones',
    items: [
      {
        id: 'nav-podcast',
        label: 'Podcast',
        iconName: 'headphones',
        targetModuleId: 'podcast-dalet',
        categoryLabel: 'Ouvir',
        description: 'Leituras narradas dos clássicos da fé, para ouvir com a Bíblia aberta.',
      },
      {
        id: 'nav-pregacao',
        label: 'Pregação',
        iconName: 'headphones',
        targetModuleId: 'pregacao-dalet',
        categoryLabel: 'Ouvir',
        description: 'Pregações clássicas em texto completo, para ouvir e ler.',
      },
      {
        id: 'nav-radio',
        label: 'Rádio Dalet',
        iconName: 'headphones',
        targetModuleId: 'radio-dalet',
        categoryLabel: 'Ouvir',
        description: 'Hinos instrumentais em sequência contínua, pelo relógio.',
      },
    ],
  },
  {
    // Anotações não é uma das seis páginas da Biblioteca: entrada
    // própria, sem repetir destino das abas (22 dez 2026).
    id: 'cat-suas-notas',
    title: 'Suas notas',
    iconName: 'notes',
    items: [
      {
        id: 'nav-anotacoes',
        label: 'Anotações',
        iconName: 'notes',
        targetModuleId: 'notas-estudo',
        targetDestino: { tipo: 'anotacoes' },
        categoryLabel: 'Suas notas',
        description: 'Casa única das suas notas do caderno, anotações em versículos e marcações.',
      },
    ],
  },
];
