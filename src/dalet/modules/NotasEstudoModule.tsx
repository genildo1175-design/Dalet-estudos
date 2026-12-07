import type { DaletModuleProps } from '../types/navigation';
import { EmptyState } from '../ui';

/**
 * Módulo estrutural reservado para o caderno de estudos e notas exegéticas.
 */
export default function NotasEstudoModule({
  onOpenContextPanel,
}: DaletModuleProps) {
  return (
    <div className="space-y-6">
      <header className="space-y-1.5 pb-6 border-b border-[var(--dalet-border)]">
        <p className="text-xs font-medium tracking-[0.06em] text-[var(--dalet-gold-700)]">
          Módulo sob demanda · Estrutura base
        </p>
        <h2 className="font-dalet-display text-3xl font-semibold text-[var(--dalet-olive-950)]">
          Caderno de Estudos
        </h2>
        <p className="max-w-2xl text-sm text-[var(--dalet-ink-muted)]">
          Área destinada à organização de anotações de estudo quando uma camada de persistência for conectada em etapas posteriores.
        </p>
      </header>

      <EmptyState
        iconName="notes"
        title="Estrutura de notas aguardando conexão de dados"
        description="Nesta etapa visual, nenhum banco de dados está conectado e nenhuma anotação fictícia é exibida. O painel contextual à direita permanece pronto para detalhar referências associadas."
        actionLabel="Abrir painel contextual"
        onAction={onOpenContextPanel}
      />
    </div>
  );
}
