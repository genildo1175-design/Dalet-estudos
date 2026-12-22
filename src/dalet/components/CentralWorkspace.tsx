import { Suspense } from 'react';
import type { DaletDestino } from '../core/destinos';
import type {
  DaletModuleDefinition,
  DaletModuleId,
  DaletReadingContinuity,
  DaletRecentStudy,
  DaletToolItem,
} from '../types/navigation';
import {
  decisaoDestinoNoModo,
  type ModoApp,
} from '../core/modoApp';
import { DaletIcon } from '../ui/DaletIcons';
import { LoadingState } from '../ui/LoadingState';
import { BotaoRetornoRevista } from './NavegacaoEditorialRevista';

interface CentralWorkspaceProps {
  activeModule: DaletModuleDefinition;
  selectedTool: DaletToolItem | null;
  onSelectTool: (tool: DaletToolItem | null) => void;
  onNavigateModule: (moduleId: DaletModuleId, destino?: DaletDestino) => void;
  initialDestino?: DaletDestino | null;
  destinoRequestNonce?: number;
  onOpenContextPanel: () => void;
  onOpenMobileMenu?: () => void;
  onGoBack?: () => void;
  favoriteInstrumentIds: string[];
  onToggleFavoriteInstrument: (instrumentId: string) => void;
  recentStudies: DaletRecentStudy[];
  readingContinuity: DaletReadingContinuity;
  /** Modo do app (lote 2 do Modo Simples): módulo só-estudo no
   *  simples vira convite, sem baixar nem montar o módulo. */
  modo: ModoApp;
  onAtivarModoEstudo: () => void;
  onVoltarInicio: () => void;
}

/**
 * Área central de trabalho responsável por montar os módulos independentes
 * sob demanda via React.Suspense sobre o fundo marfim principal (#F5F5F0).
 */
export function CentralWorkspace({
  activeModule,
  selectedTool,
  onSelectTool,
  onNavigateModule,
  initialDestino,
  destinoRequestNonce,
  onOpenContextPanel,
  onOpenMobileMenu,
  onGoBack,
  favoriteInstrumentIds,
  onToggleFavoriteInstrument,
  recentStudies,
  readingContinuity,
  modo,
  onAtivarModoEstudo,
  onVoltarInicio,
}: CentralWorkspaceProps) {
  const ModuleComponent = activeModule.component;
  const convidarEstudo =
    decisaoDestinoNoModo(activeModule, modo) === 'convidar-estudo';

  return (
    <main
      id="dalet-workspace"
      className="dalet-linen-texture flex-1 min-w-0 overflow-y-auto overflow-x-hidden bg-[var(--dalet-ivory)]"
    >
      <div
        className={`mx-auto w-full ${
          activeModule.id === 'inicio'
            ? // Inicial revista (20 dez 2026): margens laterais
              // menores, conteúdo perto das bordas; o respiro é o
              // do próprio InicioModule. Sem rolagem horizontal.
              'max-w-none px-0 pt-0 pb-0'
            : activeModule.id === 'leitura-biblica'
            ? 'max-w-[1160px] px-4 pt-6 pb-24 sm:px-6 sm:pt-8 sm:pb-24 lg:h-full lg:max-w-none lg:px-0 lg:py-0'
            : activeModule.id === 'atlas-biblico'
              ? // Atlas em tela cheia, como aplicativo de mapas (pedido de
                // Genildo, 13 dez 2026): mapa de margem a margem ocupando
                // toda a área visível acima da navegação inferior, sem
                // respiro nem rolagem da página; controles só com
                // símbolos e cartão inferior recolhido por cima.
                'max-w-none px-0 pt-0 pb-0'
              : activeModule.id === 'cronologia-biblica'
              ? // Linha do Tempo de margem a margem no celular (print
                // de Genildo, 18 dez 2026): sem faixa branca nas
                // laterais, o fundo da imagem preenche os lados.
                // Na web mantém o respiro e o teto da vista.
                'max-w-none px-0 pt-0 pb-24 sm:px-6 sm:pt-6 sm:pb-24 lg:px-10 lg:py-9'
              : activeModule.id === 'tabernaculo-templo' ||
                  activeModule.id === 'genealogias-biblicas' ||
                  activeModule.id === 'calendario-festas' ||
                  activeModule.id === 'dicionario-nomes' ||
                  activeModule.id === 'arqueologia-biblica' ||
                  activeModule.id === 'descobrir' ||
                  activeModule.id === 'assistente-investigacao' ||
                  activeModule.id === 'enciclopedia-personagens' ||
                  activeModule.id === 'povos-civilizacoes' ||
                  activeModule.id === 'simbolismo-tipologia' ||
                  activeModule.id === 'biblioteca-biblica'
              ? // Revistas com a mesma margem ampla das Genealogias
                // (prints de Genildo, 19 e 22 dez 2026): sem teto
                // estreito nem margem dupla; a margem lateral é
                // uma só — este respiro da casca mais o do
                // contêiner de cada revista (1440px, px-4/5/6),
                // igual em todas, banner seguindo a margem.
                'max-w-none px-0 pt-0 pb-24 sm:px-6 sm:pt-2 sm:pb-24 lg:px-10 lg:pb-9 lg:pt-3'
              : 'max-w-[1160px] px-4 pt-6 pb-24 sm:px-6 sm:pt-8 sm:pb-24 lg:px-10 lg:py-9'
        }`}
      >
        {convidarEstudo ? (
          <section
            aria-labelledby="convite-estudo-heading"
            className="mx-auto mt-10 max-w-xl rounded-3xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6 sm:p-8 text-center shadow-sm"
          >
            <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-[var(--dalet-olive-900)] text-[var(--dalet-gold-300)]">
              <DaletIcon name="compass" size={26} />
            </span>
            <h2
              id="convite-estudo-heading"
              className="mt-4 text-2xl font-semibold text-[var(--dalet-ink)]"
            >
              {activeModule.label} fica no Modo Estudo
            </h2>
            <p className="mt-2 text-[15px] text-[var(--dalet-ink-muted)]">
              Você está no modo simples, de leitura limpa. Ative o Modo
              Estudo para abrir esta ferramenta e todas as avançadas —
              a troca fica salva neste aparelho e você pode voltar
              quando quiser.
            </p>
            <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
              <button
                type="button"
                onClick={onAtivarModoEstudo}
                className="min-h-[48px] rounded-full bg-[var(--dalet-olive-900)] px-6 text-sm font-semibold text-[var(--dalet-ivory)] cursor-pointer transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
              >
                Ativar o Modo Estudo
              </button>
              <button
                type="button"
                onClick={onVoltarInicio}
                className="min-h-[48px] rounded-full border border-[var(--dalet-border)] px-6 text-sm font-semibold text-[var(--dalet-ink)] cursor-pointer transition-colors hover:bg-[var(--dalet-ivory)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
              >
                Voltar à página inicial
              </button>
            </div>
          </section>
        ) : (
        <Suspense
          fallback={
            <LoadingState
              title={`Carregando ${activeModule.label}`}
              description="Carregando…"
            />
          }
        >
          <ModuleComponent
            activeModule={activeModule}
            selectedTool={selectedTool}
            onSelectTool={onSelectTool}
            onNavigateModule={onNavigateModule}
            initialDestino={initialDestino}
            destinoRequestNonce={destinoRequestNonce}
            onOpenContextPanel={onOpenContextPanel}
            onOpenMobileMenu={onOpenMobileMenu}
            onGoBack={onGoBack}
            favoriteInstrumentIds={favoriteInstrumentIds}
            onToggleFavoriteInstrument={onToggleFavoriteInstrument}
            recentStudies={recentStudies}
            readingContinuity={readingContinuity}
          />
        </Suspense>
        )}
      </div>
      {/* Retorno exato das revistas (lote 1 de Genealogias):
          botão visível no Leitor para voltar à publicação no
          ponto exato de leitura. */}
      <BotaoRetornoRevista
        ativoNoLeitor={activeModule.id === 'leitura-biblica'}
        onVoltar={(moduleId) => onNavigateModule(moduleId)}
      />
    </main>
  );
}
