import { useMemo, useState } from 'react';
import { DALET_MODULES } from '../registry/modulesRegistry';
import type { DaletModuleProps } from '../types/navigation';
import { DaletButton, DaletIcon, DaletSearchInput, EmptyState } from '../ui';
import { SumarioRevista } from '../ui/SumarioRevista';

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
    const visiveis = DALET_MODULES.filter((m) => !m.somenteDono && !['sistema-visual', 'hebraico-biblico', 'grego-biblico', 'lexico-hebraico', 'lexico-grego', 'analise-morfologica', 'analise-sintatica', 'exegese', 'laboratorio-hermeneutica', 'pesquisa-avancada', 'comparador-traducoes'].includes(m.id));
    if (!normalized) return visiveis;
    return visiveis.filter(
      (item) =>
        item.label.toLowerCase().includes(normalized) ||
        item.description.toLowerCase().includes(normalized) ||
        item.id.toLowerCase().includes(normalized),
    );
  }, [searchTerm]);

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-5 px-4 py-3 sm:px-5 sm:py-4 lg:px-6 min-w-0 pb-8">
      {/* Padrão revista Genealogias (22 dez 2026): barra de
          sumário escura, manchete DALET | página e o assunto. */}
      <SumarioRevista
        rotulo="DALET | TODAS AS FERRAMENTAS"
        titulo="DALET | TODAS AS FERRAMENTAS"
        chamada="Ferramentas de estudo do Dalet — pesquise pelo nome e abra a que você quer usar."
        itens={[
          { id: 'ferramentas-busca', rotulo: 'Pesquisar ferramenta' },
          { id: 'ferramentas-lista', rotulo: 'Lista de ferramentas' },
        ]}
      />

      <section id="ferramentas-busca" aria-label="Pesquisar ferramenta" className="scroll-mt-24">
        <DaletSearchInput
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="Pesquisar ferramenta..."
          containerClassName="sm:max-w-xs"
        />
      </section>

      <section id="ferramentas-lista" aria-label="Lista de ferramentas" className="scroll-mt-24">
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
                      {isCurrent && (
                        <>
                          <span aria-hidden="true" className="text-[var(--dalet-ink-subtle)]">
                            ·
                          </span>
                          <span className="text-xs font-medium text-[var(--dalet-gold-700)]">
                            Você está aqui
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
                    {isCurrent ? 'Você está aqui' : 'Abrir'}
                  </DaletButton>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="Nenhuma ferramenta encontrada"
          description="Nenhuma ferramenta com esse termo."
          actionLabel="Limpar pesquisa"
          onAction={() => setSearchTerm('')}
        />
      )}
      </section>
    </div>
  );
}
