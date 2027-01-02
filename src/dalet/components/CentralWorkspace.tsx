import { Suspense, useEffect, useState } from 'react';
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
import { BotaoRetornoRevista, SetasPadraoDalet } from './NavegacaoEditorialRevista';
import { useTelaLimpaLeitor } from '../services/telaLimpaLeitor';
import { conferirDono } from '../adm/donoGate';
import {
  moduloBloqueado,
  moduloProtegido,
  useModulosGate,
} from '../adm/modulosGate';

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
  // Tela limpa: sem barra inferior, o respiro de baixo do Leitor
  // encolhe e o texto ganha a altura que era do menu.
  const telaLimpaLeitor = useTelaLimpaLeitor();
  const convidarEstudo =
    decisaoDestinoNoModo(activeModule, modo) === 'convidar-estudo';
  // Módulo desligado no ADM não monta para quem não é dono.
  // Só confere o dono quando o módulo ativo está na lista de
  // desligados; enquanto confere, o módulo não monta. Dono
  // confirmado abre normalmente; protegido nunca corta.
  const { desligados } = useModulosGate();
  const candidatoBloqueio =
    !moduloProtegido(activeModule.id) &&
    desligados.includes(activeModule.id);
  const [donoDoModuloDesligado, setDonoDoModuloDesligado] = useState<{
    moduloId: string;
    ehDono: boolean;
  } | null>(null);
  useEffect(() => {
    if (!candidatoBloqueio) return;
    let vivo = true;
    const moduloId = activeModule.id;
    void conferirDono().then((estadoDono) => {
      if (vivo) {
        setDonoDoModuloDesligado({
          moduloId,
          ehDono: estadoDono === 'dono',
        });
      }
    });
    return () => {
      vivo = false;
    };
  }, [candidatoBloqueio, activeModule.id]);
  const conferindoDono =
    candidatoBloqueio &&
    donoDoModuloDesligado?.moduloId !== activeModule.id;
  const bloqueadoDesligado =
    candidatoBloqueio &&
    !conferindoDono &&
    moduloBloqueado(
      activeModule.id,
      desligados,
      donoDoModuloDesligado?.ehDono ?? false,
    );

  return (
    <main
      id="dalet-workspace"
      className="dalet-linen-texture flex-1 min-w-0 overflow-y-auto overflow-x-hidden bg-[var(--dalet-ivory)]"
    >
      <div
        className={`mx-auto w-full ${
          activeModule.id === 'leitura-biblica'
            ? `max-w-[1160px] px-4 pt-6 sm:px-6 sm:pt-8 lg:h-full lg:max-w-none lg:px-0 lg:py-0 ${telaLimpaLeitor ? 'min-h-full pb-0 sm:pb-0' : 'pb-24 sm:pb-24'}`
            : activeModule.id === 'atlas-biblico'
              ? // Atlas em tela cheia, desenho próprio aprovado:
                // exceção fundamentada à regra do padrão revista.
                'max-w-none px-0 pt-0 pb-0'
              : activeModule.id === 'cronologia-biblica'
              ? // Linha do Tempo: Genildo mandou deixar como está
                // (22 dez 2026) — exceção registrada.
                'max-w-none px-0 pt-0 pb-24 sm:px-6 sm:pt-6 sm:pb-24 lg:px-10 lg:py-9'
              : // REGRA DO PADRÃO DALET (22 dez 2026): toda página
                // segue o modelo Genealogias — mesma margem ampla,
                // banner seguindo a margem, uma rolagem só.
                // Página nova entra aqui por padrão; exceção só
                // com decisão de Genildo registrada.
                'dalet-pagina-padrao max-w-none px-0 pt-0 pb-24 sm:px-6 sm:pt-2 sm:pb-24 lg:px-10 lg:pb-9 lg:pt-3'
        }`}
      >
        {conferindoDono ? (
          <p
            role="status"
            className="mx-auto mt-10 max-w-xl rounded-3xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6 text-center text-[15px] text-[var(--dalet-ink-muted)] shadow-sm"
          >
            Carregando…
          </p>
        ) : bloqueadoDesligado ? (
          <section
            aria-labelledby="modulo-desligado-heading"
            className="mx-auto mt-10 max-w-xl rounded-3xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6 sm:p-8 text-center shadow-sm"
          >
            <h2
              id="modulo-desligado-heading"
              className="text-2xl font-semibold text-[var(--dalet-ink)]"
            >
              Este módulo está desligado no momento.
            </h2>
            <button
              type="button"
              onClick={onVoltarInicio}
              className="mt-6 min-h-[48px] rounded-full bg-[var(--dalet-olive-900)] px-6 text-sm font-semibold text-[var(--dalet-ivory)] cursor-pointer transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              Voltar à página inicial
            </button>
          </section>
        ) : convidarEstudo ? (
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
      {/* Setas do padrão (último passo + topo): exceções são
          Atlas e Linha do Tempo (desenho próprio) e as revistas
          que já têm o par flutuante próprio. No Leitor entra só
          a seta de retorno ao topo, como nas outras páginas
          (ordem de Genildo, 30 dez 2026), sem o último passo. */}
      {activeModule.id === 'leitura-biblica' ? (
        <SetasPadraoDalet />
      ) : !['atlas-biblico','cronologia-biblica','genealogias-biblicas','calendario-festas','dicionario-nomes','tabernaculo-templo'].includes(activeModule.id) ? (
        <SetasPadraoDalet onUltimoPasso={onGoBack} />
      ) : null}
      <BotaoRetornoRevista
        ativoNoLeitor={activeModule.id === 'leitura-biblica'}
        onVoltar={(moduleId) => onNavigateModule(moduleId)}
      />
    </main>
  );
}
