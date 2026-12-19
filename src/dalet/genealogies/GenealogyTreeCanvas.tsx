import { AlertCircle, ArrowDown, ArrowRight, Columns, GitFork, Rows } from 'lucide-react';
import {
  getAncestorsChain,
  getDirectChildren,
  getPersonById,
  getSiblings,
} from './genealogyProvider';
import type { GenealogyPersonNode } from './contracts';

interface GenealogyTreeCanvasProps {
  focalPerson: GenealogyPersonNode;
  orientation: 'vertical' | 'horizontal';
  onChangeOrientation: (mode: 'vertical' | 'horizontal') => void;
  onSelectPerson: (person: GenealogyPersonNode) => void;
}

function TreePersonCard({
  person,
  roleLabel,
  isFocal = false,
  onClick,
}: {
  person: GenealogyPersonNode;
  roleLabel: string;
  isFocal?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`text-left p-3 rounded-xl border transition-colors cursor-pointer ${
        isFocal
          ? 'bg-[#2C3B24] dark:bg-[#24322D] text-[#F5F5F0] dark:text-[#F0EDE4] border-[#2C3B24] dark:border-[#6BC2B2] shadow-sm min-w-[200px]'
          : 'bg-[#FAFAF7] dark:bg-[#242B27] text-[#1D2618] dark:text-[#F0EDE4] border-[#D8D4C8] dark:border-[#323B36] hover:border-[#A6843E] dark:hover:border-[#DFB85C] min-w-[170px]'
      }`}
    >
      <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-[0.12em]">
        <span className={isFocal ? 'text-[#E3C988] dark:text-[#DFB85C]' : 'text-[#A6843E] dark:text-[#DFB85C]'}>
          {roleLabel}
        </span>
        {person.textualOmissionsOrDivergences && (
          <AlertCircle
            className={`w-3 h-3 shrink-0 ${isFocal ? 'text-[#E3C988] dark:text-[#DFB85C]' : 'text-[#8B6B2B] dark:text-[#DFB85C]'}`}
            aria-label="Possui observação de variante ou omissão textual"
          />
        )}
      </div>

      <p className="font-serif text-lg font-semibold leading-snug mt-0.5">
        {person.name}
      </p>

      {person.ages?.totalLifespan && (
        <p
          className={`text-[11px] font-mono tabular-nums mt-1 ${
            isFocal ? 'text-[#D6DBCF] dark:text-[#B5C9C2]' : 'text-[#5C6458] dark:text-[#A4ADA6]'
          }`}
        >
          Vida: {person.ages.totalLifespan}
        </p>
      )}
    </button>
  );
}

export function GenealogyTreeCanvas({
  focalPerson,
  orientation,
  onChangeOrientation,
  onSelectPerson,
}: GenealogyTreeCanvasProps) {
  const ancestors = getAncestorsChain(focalPerson.id);
  const directParent = getPersonById(focalPerson.fatherId);
  const siblings = getSiblings(focalPerson.id);
  const children = getDirectChildren(focalPerson.id);

  // Últimos 3 antepassados na árvore principal + trilha completa no topo
  const recentAncestors = ancestors.slice(-3);
  const grandchildren = children.flatMap((child) =>
    getDirectChildren(child.id).map((grandchild) => ({
      parentName: child.name,
      node: grandchild,
    })),
  );

  return (
    <section className="bg-white dark:bg-[#1D2320] border border-[#E6E4DC] dark:border-[#323B36] rounded-xl p-5 shadow-sm space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6E4DC] dark:border-[#323B36] pb-3.5">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.14em] text-[#A6843E] dark:text-[#DFB85C]">
            <GitFork className="w-3.5 h-3.5" />
            <span>Árvore Genealógica Interativa</span>
          </div>
          <p className="text-xs text-[#5C6458] dark:text-[#B5BDB6]">
            Clique em qualquer antepassado, irmão ou descendente para recentralizar a árvore.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-[#D8D4C8] dark:border-[#3B453F] bg-[#FAFAF7] dark:bg-[#242B27] p-1 shrink-0">
          <button
            type="button"
            onClick={() => onChangeOrientation('vertical')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              orientation === 'vertical'
                ? 'bg-[#2C3B24] dark:bg-[#6BC2B2] text-[#F5F5F0] dark:text-[#131715]'
                : 'text-[#5C6458] dark:text-[#B5BDB6] hover:text-[#1D2618] dark:hover:text-[#F0EDE4]'
            }`}
          >
            <Rows className="w-3.5 h-3.5" />
            Linhagem vertical
          </button>
          <button
            type="button"
            onClick={() => onChangeOrientation('horizontal')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              orientation === 'horizontal'
                ? 'bg-[#2C3B24] dark:bg-[#6BC2B2] text-[#F5F5F0] dark:text-[#131715]'
                : 'text-[#5C6458] dark:text-[#B5BDB6] hover:text-[#1D2618] dark:hover:text-[#F0EDE4]'
            }`}
          >
            <Columns className="w-3.5 h-3.5" />
            Linhagem horizontal
          </button>
        </div>
      </div>

      {/* Trilha completa de antepassados (Breadcrumbs genealógicos) */}
      {ancestors.length > 0 && (
        <div className="p-3 rounded-lg bg-[#FAFAF7] dark:bg-[#242B27] border border-[#E6E4DC] dark:border-[#323B36] space-y-1.5">
          <span className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#5C6458] dark:text-[#A4ADA6]">
            Cadeia ascendente documentada ({ancestors.length} antepassados)
          </span>
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {ancestors.map((anc) => (
              <span key={`bread-${anc.id}`} className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onSelectPerson(anc)}
                  className="font-medium text-[#2C3B24] dark:text-[#82D0C2] hover:text-[#A6843E] dark:hover:text-[#DFB85C] hover:underline cursor-pointer"
                >
                  {anc.name}
                </button>
                <span aria-hidden="true" className="text-[#A6843E] dark:text-[#DFB85C]">
                  →
                </span>
              </span>
            ))}
            <span className="font-semibold text-[#1D2618] dark:text-[#F0EDE4]">{focalPerson.name}</span>
          </div>
        </div>
      )}

      <p className="text-xs leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">
        {orientation === 'horizontal'
          ? 'A árvore pode deslizar de lado; a página continua rolando na vertical.'
          : 'Antepassados, filhos e irmãos aparecem na mesma página, sem rolagem presa dentro da árvore.'}
      </p>

      {orientation === 'vertical' ? (
        <div className="space-y-4">
          {/* Nível 1: Antepassado imediato / cadeia recente */}
          {recentAncestors.length > 0 && (
            <div className="space-y-2">
              <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#6B7267] dark:text-[#A4ADA6]">
                Antepassados diretos
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                {recentAncestors.map((anc, idx) => (
                  <div key={`v-anc-${anc.id}`} className="flex items-center gap-2">
                    <TreePersonCard
                      person={anc}
                      roleLabel={
                        anc.id === directParent?.id
                          ? 'Pai / Ascendente direto'
                          : 'Ascendente anterior'
                      }
                      onClick={() => onSelectPerson(anc)}
                    />
                    {idx < recentAncestors.length - 1 && (
                      <ArrowRight className="w-4 h-4 text-[#A6843E] dark:text-[#DFB85C] shrink-0" />
                    )}
                  </div>
                ))}
              </div>
              <div className="flex justify-start pl-6">
                <ArrowDown className="w-4 h-4 text-[#A6843E] dark:text-[#DFB85C]" />
              </div>
            </div>
          )}

          {/* Nível 2: Pessoa em foco + Cônjuges + Irmãos */}
          <div className="space-y-2">
            <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#6B7267] dark:text-[#A4ADA6]">
              Personagem selecionado e geração contemporânea
            </p>
            <div className="flex flex-wrap items-stretch gap-3">
              <TreePersonCard
                person={focalPerson}
                roleLabel="Em foco"
                isFocal
                onClick={() => onSelectPerson(focalPerson)}
              />

              {focalPerson.spouseNames && focalPerson.spouseNames.length > 0 && (
                <div className="p-3 rounded-xl border border-dashed border-[#C9C4B4] dark:border-[#424E47] bg-[#FAFAF7] dark:bg-[#242B27] flex flex-col justify-center min-w-[160px]">
                  <span className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#6B7267] dark:text-[#A4ADA6]">
                    Cônjuge(s) registrados
                  </span>
                  <p className="text-xs font-medium text-[#1D2618] dark:text-[#F0EDE4] mt-1">
                    {focalPerson.spouseNames.join(' · ')}
                  </p>
                </div>
              )}

              {siblings.length > 0 && (
                <div className="flex flex-wrap gap-2 items-center pl-2 border-l border-[#E6E4DC] dark:border-[#323B36]">
                  {siblings.slice(0, 5).map((sib) => (
                    <TreePersonCard
                      key={`v-sib-${sib.id}`}
                      person={sib}
                      roleLabel="Irmão / Irmã"
                      onClick={() => onSelectPerson(sib)}
                    />
                  ))}
                  {siblings.length > 5 && (
                    <span className="text-xs text-[#5C6458] dark:text-[#A4ADA6] px-2">
                      +{siblings.length - 5} irmãos na ficha
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Nível 3: Filhos documentados */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 pl-6">
              <ArrowDown className="w-4 h-4 text-[#A6843E] dark:text-[#DFB85C]" />
              <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#6B7267] dark:text-[#A4ADA6]">
                Descendentes diretos registrados ({children.length})
              </span>
            </div>

            {children.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {children.map((child) => (
                  <TreePersonCard
                    key={`v-ch-${child.id}`}
                    person={child}
                    roleLabel="Filho(a)"
                    onClick={() => onSelectPerson(child)}
                  />
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#5C6458] dark:text-[#A4ADA6] bg-[#FAFAF7] dark:bg-[#242B27] px-3.5 py-2.5 rounded-lg border border-[#E6E4DC] dark:border-[#323B36]">
                Nenhum descendente subsequente registrado neste ramo do catálogo.
              </p>
            )}
          </div>

          {/* Nível 4: Netos documentados (quando houver) */}
          {grandchildren.length > 0 && (
            <div className="space-y-2 pt-1">
              <div className="flex items-center gap-2 pl-6">
                <ArrowDown className="w-4 h-4 text-[#A6843E] dark:text-[#DFB85C]" />
                <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#6B7267] dark:text-[#A4ADA6]">
                  Geração seguinte documentada ({grandchildren.length})
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {grandchildren.slice(0, 6).map(({ parentName, node }) => (
                  <TreePersonCard
                    key={`v-gc-${node.id}`}
                    person={node}
                    roleLabel={`Via ${parentName}`}
                    onClick={() => onSelectPerson(node)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* MODO HORIZONTAL: Colunas geracionais da esquerda para a direita */
        <div className="overflow-x-auto pb-2">
          <div className="flex items-start gap-4 min-w-max">
            {directParent && (
              <div className="flex items-center gap-3">
                <div className="space-y-2">
                  <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#6B7267] dark:text-[#A4ADA6]">
                    Geração anterior
                  </p>
                  <TreePersonCard
                    person={directParent}
                    roleLabel="Pai / Ascendente"
                    onClick={() => onSelectPerson(directParent)}
                  />
                </div>
                <ArrowRight className="w-4 h-4 text-[#A6843E] dark:text-[#DFB85C] mt-6 shrink-0" />
              </div>
            )}

            <div className="space-y-2">
              <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#6B7267] dark:text-[#A4ADA6]">
                Em foco
              </p>
              <TreePersonCard
                person={focalPerson}
                roleLabel="Personagem"
                isFocal
                onClick={() => onSelectPerson(focalPerson)}
              />
              {siblings.length > 0 && (
                <div className="pt-2 space-y-1.5">
                  <p className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#6B7267] dark:text-[#A4ADA6]">
                    Irmãos ({siblings.length})
                  </p>
                  <div className="space-y-1.5 pr-1">
                    {siblings.map((sib) => (
                      <button
                        key={`h-sib-${sib.id}`}
                        type="button"
                        onClick={() => onSelectPerson(sib)}
                        className="w-full text-left px-3 py-1.5 rounded-lg border border-[#E6E4DC] dark:border-[#323B36] bg-[#FAFAF7] dark:bg-[#242B27] hover:border-[#A6843E] dark:hover:border-[#DFB85C] text-xs font-medium text-[#1D2618] dark:text-[#F0EDE4] cursor-pointer"
                      >
                        {sib.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {children.length > 0 && (
              <div className="flex items-start gap-3">
                <ArrowRight className="w-4 h-4 text-[#A6843E] dark:text-[#DFB85C] mt-10 shrink-0" />
                <div className="space-y-2">
                  <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#6B7267] dark:text-[#A4ADA6]">
                    Descendentes ({children.length})
                  </p>
                  <div className="space-y-2 pr-1">
                    {children.map((child) => (
                      <TreePersonCard
                        key={`h-ch-${child.id}`}
                        person={child}
                        roleLabel="Filho(a)"
                        onClick={() => onSelectPerson(child)}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {grandchildren.length > 0 && (
              <div className="flex items-start gap-3">
                <ArrowRight className="w-4 h-4 text-[#A6843E] dark:text-[#DFB85C] mt-10 shrink-0" />
                <div className="space-y-2">
                  <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#6B7267] dark:text-[#A4ADA6]">
                    Netos ({grandchildren.length})
                  </p>
                  <div className="space-y-2 pr-1">
                    {grandchildren.slice(0, 6).map(({ parentName, node }) => (
                      <TreePersonCard
                        key={`h-gc-${node.id}`}
                        person={node}
                        roleLabel={`Via ${parentName}`}
                        onClick={() => onSelectPerson(node)}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
