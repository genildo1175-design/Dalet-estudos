import { useMemo, useState } from 'react';
import { DALET_MODULES } from '../registry/modulesRegistry';
import type { DaletModuleProps } from '../types/navigation';
import { DaletButton, DaletIcon, DaletSearchInput, EmptyState } from '../ui';

/**
 * Módulo de inventário que demonstra os módulos independentes registrados para carregamento sob demanda.
 */
export default function BibliotecaModulosModule({
  activeModule,
  onNavigateModule,
}: DaletModuleProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredModules = useMemo(() => {
    const normalized = searchTerm.trim().toLowerCase();
    if (!normalized) return DALET_MODULES;
    return DALET_MODULES.filter(
      (item) =>
        item.label.toLowerCase().includes(normalized) ||
        item.description.toLowerCase().includes(normalized) ||
        item.id.toLowerCase().includes(normalized),
    );
  }, [searchTerm]);

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between pb-6 border-b border-[var(--dalet-border)]">
        <div className="space-y-1.5">
          <p className="text-xs font-medium tracking-[0.06em] text-[var(--dalet-gold-700)]">
            Registro modular · React.lazy
          </p>
          <h2 className="font-dalet-display text-3xl font-semibold text-[var(--dalet-olive-950)]">
            Ferramentas do Dalet
          </h2>
          <p className="max-w-2xl text-sm text-[var(--dalet-ink-muted)]">
            Todos os módulos abaixo residem em arquivos independentes e são carregados somente ao serem selecionados no menu.
          </p>
        </div>

        <DaletSearchInput
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="Pesquisar módulo registrado..."
          containerClassName="sm:max-w-xs"
        />
      </header>

      {filteredModules.length > 0 ? (
        <div className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] divide-y divide-[var(--dalet-border)]">
          {filteredModules.map((mod) => {
            const isCurrent = mod.id === activeModule.id;
            return (
              <div
                key={mod.id}
                className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md border ${
                      isCurrent
                        ? 'bg-[var(--dalet-olive-900)] border-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                        : 'bg-[var(--dalet-ivory)] border-[var(--dalet-border)] text-[var(--dalet-olive-800)]'
                    }`}
                  >
                    <DaletIcon name={mod.iconName} size={18} />
                  </div>

                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <h3 className="font-dalet-display text-xl font-semibold text-[var(--dalet-olive-950)]">
                        {mod.label}
                      </h3>
                      <span className="font-dalet-mono text-xs text-[var(--dalet-ink-subtle)]">
                        {mod.id}
                      </span>
                      {isCurrent && (
                        <>
                          <span aria-hidden="true" className="text-[var(--dalet-ink-subtle)]">
                            ·
                          </span>
                          <span className="text-xs font-medium text-[var(--dalet-gold-700)]">
                            Ativo
                          </span>
                        </>
                      )}
                    </div>
                    <p className="text-sm text-[var(--dalet-ink-muted)] leading-relaxed">
                      {mod.description}
                    </p>
                  </div>
                </div>

                <div className="shrink-0">
                  <DaletButton
                    variant={isCurrent ? 'subtle' : 'secondary'}
                    size="sm"
                    disabled={isCurrent}
                    onClick={() => onNavigateModule(mod.id)}
                  >
                    {isCurrent ? 'Em exibição' : 'Carregar módulo'}
                  </DaletButton>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="Nenhum módulo encontrado"
          description="Não há módulos registrados com o termo informado na pesquisa."
          actionLabel="Limpar pesquisa"
          onAction={() => setSearchTerm('')}
        />
      )}
    </div>
  );
}
