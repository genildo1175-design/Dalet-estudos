import { Suspense } from 'react';
import type { DaletDestino } from '../core/destinos';
import type {
  DaletModuleDefinition,
  DaletModuleId,
  DaletReadingContinuity,
  DaletRecentStudy,
  DaletToolItem,
} from '../types/navigation';
import { LoadingState } from '../ui/LoadingState';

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
}: CentralWorkspaceProps) {
  const ModuleComponent = activeModule.component;

  return (
    <main
      id="dalet-workspace"
      className="dalet-linen-texture flex-1 min-w-0 overflow-y-auto overflow-x-hidden bg-[var(--dalet-ivory)]"
    >
      <div
        className={`mx-auto w-full ${
          activeModule.id === 'leitura-biblica'
            ? 'max-w-[1160px] px-4 pt-6 pb-24 sm:px-6 sm:pt-8 sm:pb-24 lg:h-full lg:max-w-none lg:px-0 lg:py-0'
            : activeModule.id === 'atlas-biblico'
              ? // Atlas em tela cheia, como aplicativo de mapas (pedido de
                // Genildo, 13 dez 2026): mapa de margem a margem ocupando
                // toda a área visível acima da navegação inferior, sem
                // respiro nem rolagem da página; controles só com
                // símbolos e cartão inferior recolhido por cima.
                'max-w-none px-0 pt-0 pb-0'
              : activeModule.id === 'assistente-investigacao'
              ? // Assistente de margem a margem no celular e tela inteira na
                // web (pedido de Genildo, 13 dez 2026): sem teto de largura.
                'max-w-none px-3 pt-4 pb-24 sm:px-6 sm:pt-6 lg:px-10 lg:py-8'
              : 'max-w-[1160px] px-4 pt-6 pb-24 sm:px-6 sm:pt-8 sm:pb-24 lg:px-10 lg:py-9'
        }`}
      >
        <Suspense
          fallback={
            <LoadingState
              title={`Carregando ${activeModule.label}`}
              description="O módulo está sendo carregado sob demanda na área central."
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
      </div>
    </main>
  );
}
