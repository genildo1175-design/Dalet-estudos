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
    // Correção de Genildo (25 dez 2026, print 15:56): dentro de
    // Bíblia ficavam Comparação de traduções e Bíblia interlinear,
    // que já moram no Departamento 01 do Centro de Estudos. No menu
    // Bíblia fica só Ler a Bíblia, direto, sem submenu. Os módulos
    // comparador-traducoes e biblia-interlinear continuam existindo
    // e abrindo pelo Centro, pela busca e pela última tela salva —
    // só a duplicação do menu saiu.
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
    ],
  },
  {
    // Devocional (26 dez 2026, pedido de Genildo): categoria
    // própria logo depois de Bíblia, um toque direto, nos dois
    // modos — no Simples direto, no Estudo com aprofundamento.
    // Não duplica o tipo "devocional" do Caderno (anotação do
    // usuário) nem o clássico de Spurgeon na Biblioteca.
    id: 'cat-devocional',
    title: 'Devocional',
    iconName: 'star',
    items: [
      {
        id: 'nav-devocional',
        label: 'Devocional do dia',
        iconName: 'star',
        targetModuleId: 'devocional',
        categoryLabel: 'Devocional',
        description: 'Versículo, leitura, reflexão, oração e aplicação para cada dia; planos por tema e progresso neste aparelho.',
      },
    ],
  },
  {
    // Central de Oração (28 dez 2026, decisão de Genildo):
    // categoria própria logo depois do Devocional, um toque
    // direto, nos dois modos. Os registros moram no Caderno;
    // aqui é só a porta, sem duplicar Anotações.
    id: 'cat-central-oracao',
    title: 'Central de Oração',
    iconName: 'flame',
    items: [
      {
        id: 'nav-central-oracao',
        label: 'Central de Oração',
        iconName: 'flame',
        targetModuleId: 'central-oracao',
        categoryLabel: 'Central de Oração',
        description: 'Orar agora, pedidos, intercessão, diário, testemunhos e gratidão, só neste aparelho.',
      },
    ],
  },
  {
    id: 'cat-conta',
    title: 'Conta',
    iconName: 'users',
    items: [
      {
        id: 'nav-conta-sincronizacao',
        label: 'Conta e sincronização',
        iconName: 'users',
        targetModuleId: 'conta-sincronizacao',
        categoryLabel: 'Conta',
        description: 'Entrar por convite e sincronizar anotações, favoritos, progresso, planos e escolhas entre aparelhos.',
      },
    ],
  },
  {
    // Downloads (1 jan 2027, amostra aprovada por Genildo):
    // categoria de um item só, abre direto, depois de Conta,
    // nos dois modos e sem conta. Não duplica a oferta de
    // instalar nem entra no Aa ou na barra inferior.
    id: 'cat-downloads',
    title: 'Downloads',
    iconName: 'download',
    items: [
      {
        id: 'nav-downloads',
        label: 'Downloads',
        iconName: 'download',
        targetModuleId: 'downloads',
        categoryLabel: 'Downloads',
        description: 'Baixar para ler sem internet, por partes, com o tamanho mostrado antes.',
      },
    ],
  },
  {
    // ADM (1 jan 2027): categoria de um item só, abre direto, depois
    // de Downloads. Só aparece para o dono — o menu filtra por
    // somenteDono e o servidor confere de novo.
    id: 'cat-adm',
    title: 'ADM',
    iconName: 'users',
    items: [
      {
        id: 'nav-adm',
        label: 'ADM',
        iconName: 'users',
        targetModuleId: 'adm',
        categoryLabel: 'ADM',
        description: 'Painel do dono: testadores, acesso e módulos da plataforma.',
      },
    ],
  },
  {
    // Telão (1 jan 2027, Fase 1 aprovada por Genildo): categoria
    // própria, um toque direto, só no Estudo (o módulo declara o
    // modo; no Simples a categoria some com ele).
    id: 'cat-telao',
    title: 'Telão',
    iconName: 'monitor',
    items: [
      {
        id: 'nav-telao',
        label: 'Telão',
        iconName: 'monitor',
        targetModuleId: 'telao',
        categoryLabel: 'Telão',
        description: 'Apresentar versículos na TV ou no projetor, controlando pelo celular.',
      },
    ],
  },
  {
    // Correção de Genildo (25 dez 2026, print): o Centro de Estudos
    // é o menu principal no lugar de "Idiomas Originais". Hebraico,
    // Grego, Strong, léxicos, Morfologia, Sintaxe e Laboratório de
    // Idiomas já moram nos departamentos do Centro e não aparecem
    // de novo como submenus fora dele. Os módulos e destinos antigos
    // continuam existindo e abrindo pelo Centro, pela busca e pela
    // última tela salva — só a duplicação do menu saiu.
    id: 'cat-centro-estudos',
    title: 'Centro de Estudos',
    iconName: 'lexicon',
    items: [
      {
        id: 'nav-centro-estudos',
        label: 'Centro de Estudos',
        iconName: 'layers',
        targetModuleId: 'centro-estudos',
        categoryLabel: 'Centro de Estudos',
        description: 'Os quatro departamentos das línguas bíblicas numa porta só: texto e análise, léxico, pesquisa e aprendizagem.',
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
        id: 'nav-escatologia',
        label: 'Escatologia',
        iconName: 'scroll',
        targetModuleId: 'escatologia',
        categoryLabel: 'História',
        description: 'DALET | ESCATOLOGIA — Daniel, Apocalipse, Monte das Oliveiras, símbolos, ressurreição, juízo e novos céus e nova terra.',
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
