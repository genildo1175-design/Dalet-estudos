/**
 * Contrato comum dos adaptadores de painel do catálogo (Lote 2).
 *
 * Cada ferramenta integrada recebe o contexto do painel em que está
 * aberta — nunca variáveis globais do Leitor — e devolve pedidos de
 * abertura pelo bridge do Workspace: versículo vai para o Leitor
 * principal, outra ferramenta abre num painel do ambiente. Fora do
 * Workspace, os módulos continuam exatamente como eram.
 */
import { useState, type ComponentType } from 'react';
import { getDaletModuleById } from '../../core/modulesRegistry';
import { BIBLICAL_BOOKS } from '../../data/biblicalBooks';
import type { CadernoLugarOpcao } from '../../core/cadernoBase';
import type { DaletDestino } from '../../core/destinos';
import type {
  DaletModuleId,
  DaletModuleProps,
  DaletToolItem,
} from '../../types/navigation';
import type {
  PanelContext,
  WorkspacePanelSeed,
} from '../workspaceTipos';

export interface PanelToolProps {
  /** Contexto bíblico do painel (livro/capítulo/versículo/tradução). */
  context: PanelContext;
  /** Referência legível do contexto (ex.: "Gênesis 1:1"). */
  contextLabel: string;
  /** Semente de abertura pedida por outra ferramenta, quando houver. */
  seed?: WorkspacePanelSeed;
  /** Leva o Leitor principal ao versículo, sem sair do ambiente. */
  onJumpToReference: (
    bookId: string,
    chapter: number,
    verse: number,
  ) => void;
  /**
   * Abre outra ferramenta do catálogo num painel do ambiente
   * (reaproveita o lugar onde ela já está, sem duplicar).
   */
  onOpenModule: (
    moduleId: string,
    seed?: Omit<WorkspacePanelSeed, 'nonce'>,
  ) => void;
  /**
   * Abre o Atlas (sai do ambiente, como já fazia o Assistente);
   * com id de lugar, abre já naquele ponto do mapa.
   */
  onOpenAtlas: (lugarId?: string) => void;
  /**
   * Abre um módulo do aplicativo fora do catálogo de painéis
   * (ex.: ficha em Personagens ou Genealogias a partir do
   * verbete de um nome), como o Atlas já saía do ambiente.
   * Sem ele, esses destinos não abrem nada — nunca fingir.
   */
  onOpenAppModule?: (
    moduleId: DaletModuleId,
    destino?: DaletDestino,
  ) => void;
  /** Lugares do Atlas para o editor do Caderno (baixa ao buscar). */
  carregarLugaresAtlas?: () => Promise<CadernoLugarOpcao[]>;
}

/** Opções de livro no formato que as views de micronúcleo esperam. */
export function panelBookOptions() {
  return BIBLICAL_BOOKS.map((book) => ({
    id: book.id,
    order: book.order,
    name: book.name,
    abbr: book.abbr,
    testament: book.testament,
    chapters: book.chapters,
  }));
}

/**
 * Termo de ferramenta de palavra (21 dez 2026): palavra/Strong
 * clicados mandam; clicar outro versículo sem palavra mantém a
 * última palavra em estudo, em vez de limpar a ferramenta e
 * reexecutar busca vazia. Semente de outra ferramenta também
 * entra como termo atual.
 */
export function useUltimoTermo(termoAtual: string | undefined) {
  const [ultimo, setUltimo] = useState(termoAtual);
  if (termoAtual && termoAtual !== ultimo) {
    setUltimo(termoAtual);
    return termoAtual;
  }
  return ultimo;
}

/** Livro do contexto, com retorno seguro ao primeiro livro. */
export function panelContextBook(context: PanelContext) {
  return (
    BIBLICAL_BOOKS.find((book) => book.id === context.bookId) ??
    BIBLICAL_BOOKS[0]
  );
}

/**
 * Extrai livro/capítulo/versículo de um título de referência
 * (ex.: "Gênesis 1:1 · H7225"), como os módulos monolíticos
 * registram o destino no `selectedTool`.
 */
function parseReferenceTitle(title: string) {
  const books = [...BIBLICAL_BOOKS].sort(
    (a, b) => b.name.length - a.name.length,
  );
  for (const book of books) {
    if (!title.startsWith(book.name)) continue;
    const match = title
      .slice(book.name.length)
      .match(/^\s+(\d+)(?::(\d+))?/);
    if (match) {
      return {
        bookId: book.id,
        chapter: Number(match[1]),
        verse: match[2] ? Number(match[2]) : 1,
      };
    }
  }
  return null;
}

/**
 * Props de módulo para os componentes monolíticos reaproveitados no
 * painel (Interlinear, Strong, Pesquisa Avançada): a navegação
 * global deles é traduzida para o ambiente — versículo vai ao
 * Leitor principal, Strong abre em painel, Laboratório de Idiomas
 * abre o léxico do testamento em estudo. Nada sai do Workspace sem
 * o usuário pedir, e o comportamento fora dele não muda.
 */
export function panelModuleProps(
  props: PanelToolProps,
  moduleId: DaletModuleId,
  extra?: Partial<DaletModuleProps>,
): DaletModuleProps {
  let lastTool: DaletToolItem | null = null;
  return {
    activeModule: {
      id: moduleId,
      label: moduleId,
      shortLabel: moduleId,
      group: 'instrumentos',
      description: '',
      iconName: 'book',
      supportsContextPanel: false,
      // Painel do Workspace só existe no Estudo (contrato modoApp).
      modos: ['estudo'],
      defaultContextTitle: '',
      component: (() => null) as unknown as DaletModuleProps['activeModule']['component'],
    },
    selectedTool: null,
    onSelectTool: (tool) => {
      lastTool = tool;
    },
    onNavigateModule: (target, destino) => {
      if (target === 'leitura-biblica') {
        if (destino?.tipo === 'versiculo') {
          props.onJumpToReference(
            destino.bookId,
            destino.chapter,
            Math.max(1, destino.verse ?? 1),
          );
          return;
        }
        const parsed = lastTool
          ? parseReferenceTitle(lastTool.title)
          : null;
        if (parsed) {
          props.onJumpToReference(
            parsed.bookId,
            parsed.chapter,
            parsed.verse,
          );
        }
        return;
      }
      if (target === 'dicionario-strong') {
        props.onOpenModule('catalogo:strong', {
          strongCode:
            destino?.tipo === 'strong' ? destino.code : lastTool?.code,
        });
        return;
      }
      if (target === 'dicionario-nomes') {
        props.onOpenModule('catalogo:nomes-biblicos', {
          nomeId: destino?.tipo === 'nome' ? destino.id : undefined,
        });
        return;
      }
      if (target === 'povos-civilizacoes') {
        props.onOpenModule('catalogo:povos-do-mundo');
        return;
      }
      if (
        target === 'enciclopedia-personagens' ||
        target === 'genealogias-biblicas'
      ) {
        // Sem painel próprio no catálogo: sai do ambiente para o
        // módulo de sempre, como o Atlas — antes o botão do
        // vínculo no verbete de nome não abria nada no painel.
        props.onOpenAppModule?.(target, destino);
        return;
      }
      if (target === 'atlas-biblico') {
        props.onOpenAtlas(
          destino?.tipo === 'lugar' ? destino.id : undefined,
        );
        return;
      }
      if (target === 'laboratorio-idiomas') {
        const book = panelContextBook(props.context);
        props.onOpenModule(
          book.testament === 'NT'
            ? 'catalogo:lexico-grego'
            : 'catalogo:lexico-hebraico',
          { strongCode: lastTool?.code },
        );
      }
    },
    onOpenContextPanel: () => undefined,
    favoriteInstrumentIds: [],
    onToggleFavoriteInstrument: () => undefined,
    recentStudies: [],
    readingContinuity: {
      bookAndChapter: props.contextLabel,
      translationLabel: props.context.translationId,
      sectionTitle: '',
      progressLabel: '',
      moduleId: 'leitura-biblica',
    },
    ...extra,
  };
}

/**
 * Módulo de entrada pelo registro central (arquitetura lote 7,
 * 1 jan 2027): o painel compõe a mesma vista da página inteira sem
 * importar a entrada — quem importa entrada, só com import()
 * preguiçoso, é a raiz de composição (core/modulesRegistry.ts).
 * Mesmo chunk preguiçoso do registro; o Suspense do catálogo cobre
 * a espera. Props extras de painel (panelContext, palavraClicada…)
 * seguem declaradas no adaptador, como antes.
 */
export function moduloDoRegistro<Props extends DaletModuleProps = DaletModuleProps>(
  id: DaletModuleId,
): ComponentType<Props> {
  return getDaletModuleById(id).component as ComponentType<Props>;
}
