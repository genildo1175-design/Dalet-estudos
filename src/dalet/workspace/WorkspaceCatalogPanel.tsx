/**
 * Painel de ferramenta do catálogo (Lote 2): cada ferramenta baixa
 * só quando é selecionada num painel, em chunk próprio, e o que já
 * baixou é reaproveitado ao trocar de painel. Erro de carregamento
 * mostra "Tentar novamente" sem derrubar o ambiente nem os outros
 * painéis. Este arquivo só entra no chunk preguiçoso do Workspace.
 */
import {
  Component,
  Suspense,
  lazy,
  type ComponentType,
  type ReactNode,
} from 'react';
import type { PanelToolProps } from './panels/panelTipos';

const CATALOG_PANELS: Record<
  string,
  ComponentType<PanelToolProps>
> = {
  'catalogo:interlinear': lazy(() => import('./panels/InterlinearPanel')),
  'catalogo:concordancia': lazy(
    () => import('./panels/ConcordanciaPanel'),
  ),
  'catalogo:strong': lazy(() => import('./panels/StrongPanel')),
  'catalogo:nomes-biblicos': lazy(() => import('./panels/NomesPanel')),
  'catalogo:ficha-palavra': lazy(
    () => import('./panels/FichaPalavraPanel'),
  ),
  'catalogo:lexico-hebraico': lazy(
    () => import('./panels/LexicoHebraicoPanel'),
  ),
  'catalogo:lexico-grego': lazy(
    () => import('./panels/LexicoGregoPanel'),
  ),
  'catalogo:morfologia': lazy(() => import('./panels/MorfologiaPanel')),
  'catalogo:referencias-cruzadas': lazy(
    () => import('./panels/ReferenciasCruzadasPanel'),
  ),
  'catalogo:pesquisa-avancada': lazy(
    () => import('./panels/PesquisaAvancadaPanel'),
  ),
  'catalogo:laboratorio-exegese': lazy(
    () => import('./panels/LaboratorioExegesePanel'),
  ),
  'catalogo:assistente': lazy(() => import('./panels/AssistentePanel')),
  'catalogo:povos-do-mundo': lazy(() => import('./panels/PovosPanel')),
  'catalogo:arqueologia': lazy(() => import('./panels/ArqueologiaPanel')),
  'catalogo:caderno': lazy(() => import('./panels/CadernoPanel')),
};

class CatalogPanelBoundary extends Component<
  { label: string; children: ReactNode },
  { failed: boolean; attempt: number }
> {
  state = { failed: false, attempt: 0 };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) {
      return (
        <div key={this.state.attempt} className="contents">
          {this.props.children}
        </div>
      );
    }
    return (
      <div className="flex flex-col items-start gap-3 p-4">
        <p className="text-sm text-[var(--dalet-ink)]">
          Não foi possível carregar {this.props.label}.
          Os outros painéis continuam funcionando.
        </p>
        <button
          type="button"
          onClick={() =>
            this.setState((prev) => ({
              failed: false,
              attempt: prev.attempt + 1,
            }))
          }
          className="min-h-[44px] rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 text-sm font-medium text-[var(--dalet-ink)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
        >
          Tentar novamente
        </button>
      </div>
    );
  }
}

export function WorkspaceCatalogPanel(
  props: PanelToolProps & { moduleId: string; label: string },
) {
  const Panel = CATALOG_PANELS[props.moduleId];
  if (!Panel) {
    return (
      <p className="p-4 text-sm text-[var(--dalet-ink-muted)]">
        Ferramenta indisponível neste painel.
      </p>
    );
  }
  return (
    <CatalogPanelBoundary label={props.label}>
      <Suspense
        fallback={
          <p
            role="status"
            className="p-4 text-sm text-[var(--dalet-ink-muted)]"
          >
            Carregando {props.label}…
          </p>
        }
      >
        <Panel
          context={props.context}
          contextLabel={props.contextLabel}
          seed={props.seed}
          onJumpToReference={props.onJumpToReference}
          onOpenModule={props.onOpenModule}
          onOpenAtlas={props.onOpenAtlas}
          onOpenAppModule={props.onOpenAppModule}
          carregarLugaresAtlas={props.carregarLugaresAtlas}
        />
      </Suspense>
    </CatalogPanelBoundary>
  );
}
