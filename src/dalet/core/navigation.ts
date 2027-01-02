import type { ComponentType, LazyExoticComponent } from 'react';
import type { DaletIconName } from './iconName';
import type { DaletDestino } from './destinos';
import type { ModoApp } from './modoApp';

export type DaletModuleId =
  | 'inicio'
  | 'descobrir'
  | 'leitura-biblica'
  | 'devocional'
  | 'central-oracao'
  | 'conta-sincronizacao'
  | 'downloads'
  | 'adm'
  | 'comparador-traducoes'
  | 'biblioteca-biblica'
  | 'pesquisa-avancada'
  | 'concordancia-biblica'
  | 'dicionario-strong'
  | 'laboratorio-idiomas'
  | 'hebraico-biblico'
  | 'lexico-hebraico'
  | 'grego-biblico'
  | 'lexico-grego'
  | 'analise-morfologica'
  | 'analise-sintatica'
  | 'biblia-interlinear'
  | 'exegese'
  | 'laboratorio-exegese'
  | 'centro-estudos'
  | 'laboratorio-hermeneutica'
  | 'referencias-cruzadas'
  | 'simbolismo-tipologia'
  | 'assistente-investigacao'
  | 'atlas-biblico'
  | 'arqueologia-biblica'
  | 'cronologia-biblica'
  | 'calendario-festas'
  | 'escatologia'
  | 'tabernaculo-templo'
  | 'genealogias-biblicas'
  | 'dicionario-nomes'
  | 'enciclopedia-personagens'
  | 'povos-civilizacoes'
  | 'notas-estudo'
  | 'sistema-visual'
  | 'podcast-dalet'
  | 'radio-dalet'
  | 'pregacao-dalet'
  | 'biblioteca-modulos'
  | 'telao';

export interface DaletToolItem {
  id: string;
  code: string;
  title: string;
  category: string;
  summary: string;
  availabilityLabel: string;
  iconName: DaletIconName;
  targetModuleId?: DaletModuleId;
  contextNotes: string[];
  /**
   * Quando presente, selecionar este item abre a folha "Descobrir"
   * da passagem (de baixo para cima), em vez do painel de detalhes.
   */
  discoverReference?: string;
}

export interface DaletStudyInstrument {
  id: string;
  moduleId: DaletModuleId;
  code: string;
  title: string;
  discipline: string;
  description: string;
  iconName: DaletIconName;
  keywords: string[];
  contextNotes: string[];
}

export interface DaletRecentStudy {
  id: string;
  title: string;
  reference: string;
  discipline: string;
  moduleId: DaletModuleId;
  timeLabel: string;
}

export interface DaletReadingContinuity {
  bookAndChapter: string;
  translationLabel: string;
  sectionTitle: string;
  progressLabel: string;
  moduleId: DaletModuleId;
}

export interface DaletModuleDefinition {
  id: DaletModuleId;
  label: string;
  shortLabel: string;
  group: 'principal' | 'instrumentos';
  description: string;
  iconName: DaletIconName;
  supportsContextPanel: boolean;
  /**
   * Modos do app em que o módulo aparece (contrato em modoApp.ts):
   * `['simples', 'estudo']` para o usuário comum e o estudo, ou
   * `['estudo']` para ferramenta avançada. Obrigatório de propósito:
   * módulo novo sem declarar modo não compila.
   */
  modos: readonly ModoApp[];
  /** Só o dono: fora do menu de quem não é dono (servidor confere). */
  somenteDono?: boolean;
  defaultContextTitle: string;
  component: LazyExoticComponent<ComponentType<DaletModuleProps>>;
}

export interface DaletModuleProps {
  activeModule: DaletModuleDefinition;
  selectedTool: DaletToolItem | null;
  onSelectTool: (tool: DaletToolItem | null) => void;
  /** Navega para um módulo; `destino` é a intenção tipada que abre
   *  o item exato dentro dele (ex.: abrirLeitura('classicos')). */
  onNavigateModule: (moduleId: DaletModuleId, destino?: DaletDestino) => void;
  /** Destino tipado pedido pela navegação (menu/atalho), quando houver. */
  initialDestino?: DaletDestino | null;
  /** Muda a cada pedido de destino, para reaplicar mesmo já na tela. */
  destinoRequestNonce?: number;
  onOpenContextPanel: () => void;
  onOpenMobileMenu?: () => void;
  /** Volta à página anterior da pilha do app (seta de retorno). */
  onGoBack?: () => void;
  favoriteInstrumentIds: string[];
  onToggleFavoriteInstrument: (instrumentId: string) => void;
  recentStudies: DaletRecentStudy[];
  readingContinuity: DaletReadingContinuity;
}
