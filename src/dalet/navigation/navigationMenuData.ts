import type { DaletModuleId } from '../types/navigation';
import type { DaletIconName } from '../ui/DaletIcons';

export interface DaletNavToolItem {
  id: string;
  label: string;
  iconName: DaletIconName;
  targetModuleId: DaletModuleId;
  categoryLabel: string;
  description: string;
  anchorSectionId?: string;
}

export interface DaletNavCategory {
  id: string;
  title: string;
  iconName: DaletIconName;
  items: DaletNavToolItem[];
}

/**
 * Estrutura declarativa e independente do menu de navegação do DALET ESTUDOS.
 * Mapeia todas as 6 categorias para os módulos existentes sem duplicar rotas ou módulos.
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
        id: 'nav-livros-capitulos',
        label: 'Livros e capítulos',
        iconName: 'list-tree',
        targetModuleId: 'biblioteca-biblica',
        categoryLabel: 'Bíblia',
        description: 'Biblioteca Bíblica completa com os 66 livros organizados por testamento e categoria.',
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
          'Busca na Bíblia e no acervo, palavras do original em português e atalhos de estudo.',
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
        description: 'Rede intertextual paginada com citações, alusões, paralelos narrativos e relações tipológicas.',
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
        description: 'Assistente com Gemini baseado em fontes verificáveis: línguas, Strong, comparações, esboços e separação epistêmica.',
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
        label: 'Calendário e festas',
        iconName: 'calendar',
        targetModuleId: 'calendario-festas',
        categoryLabel: 'História',
        description: 'Calendário hebraico, meses bíblicos, festas de Levítico 23, sábados, anos sabáticos, jubileu e ciclo agrícola.',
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
        description: 'Linhagens bíblicas interativas, idades registradas e comparação entre genealogias.',
      },
      {
        id: 'nav-enciclopedia-biblica',
        label: 'Enciclopédia bíblica',
        iconName: 'library',
        targetModuleId: 'biblioteca-modulos',
        categoryLabel: 'História',
        description: 'Verbetes de referência sobre costumes, instituições e termos históricos.',
      },
    ],
  },
  {
    id: 'cat-biblioteca',
    title: 'Biblioteca',
    iconName: 'library',
    items: [
      {
        id: 'nav-comentarios',
        label: 'Comentários',
        iconName: 'commentary',
        targetModuleId: 'biblioteca-comentarios',
        categoryLabel: 'Biblioteca',
        description: 'Biblioteca acadêmica com comentários em domínio público, metadados bibliográficos e comparador.',
      },
      {
        id: 'nav-teologia',
        label: 'Teologia',
        iconName: 'theology',
        targetModuleId: 'biblioteca-modulos',
        categoryLabel: 'Biblioteca',
        description: 'Sínteses bíblico-teológicas e temas estruturantes das Escrituras.',
      },
      {
        id: 'nav-personagens',
        label: 'Personagens',
        iconName: 'users',
        targetModuleId: 'enciclopedia-personagens',
        categoryLabel: 'Biblioteca',
        description: 'Enciclopédia biográfica paginada com etimologias verificadas, família, linha de vida e homônimos.',
      },
      {
        id: 'nav-povos-antigos',
        label: 'Povos antigos',
        iconName: 'globe',
        targetModuleId: 'povos-civilizacoes',
        categoryLabel: 'Biblioteca',
        description: 'Catálogo dos 15 povos e civilizações bíblicas com mapas, cronologias e fontes arqueológicas.',
      },
      {
        id: 'nav-estudos-sermoes',
        label: 'Estudos e sermões',
        iconName: 'notes',
        targetModuleId: 'notas-estudo',
        categoryLabel: 'Biblioteca',
        description: 'Estrutura para organização de exposições bíblicas e séries de estudo.',
      },
    ],
  },
  {
    id: 'cat-minha-biblioteca',
    title: 'Minha Biblioteca',
    iconName: 'star',
    items: [
      {
        id: 'nav-favoritos',
        label: 'Favoritos',
        iconName: 'star',
        targetModuleId: 'inicio',
        categoryLabel: 'Minha Biblioteca',
        description: 'Acesso rápido aos instrumentos e referências marcados como favoritos.',
        anchorSectionId: 'favoritos-heading',
      },
      {
        id: 'nav-anotacoes',
        label: 'Anotações',
        iconName: 'notes',
        targetModuleId: 'notas-estudo',
        categoryLabel: 'Minha Biblioteca',
        description: 'Espaço destinado ao registro pessoal de observações de leitura.',
      },
      {
        id: 'nav-cadernos',
        label: 'Cadernos',
        iconName: 'folder',
        targetModuleId: 'notas-estudo',
        categoryLabel: 'Minha Biblioteca',
        description: 'Agrupamento temático de notas e projetos de pesquisa.',
      },
      {
        id: 'nav-historico',
        label: 'Histórico',
        iconName: 'history',
        targetModuleId: 'inicio',
        categoryLabel: 'Minha Biblioteca',
        description: 'Registro dos módulos e estudos acessados na sessão.',
        anchorSectionId: 'recentes-heading',
      },
    ],
  },
];
