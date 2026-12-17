import { useEffect, useRef, useState } from 'react';
import type { DaletDestino } from '../core/destinos';
import {
  loadPersistedValue,
  oneOf,
  persistValue,
  usePersistedState,
} from '../core/usePersistedState';
import {
  AlertCircle,
  GitCompare,
  GitFork,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { DaletBottomSheet } from '../ui/DaletBottomSheet';
import { GenealogyComparisonView } from './GenealogyComparisonView';
import { GenealogyPersonInspector } from './GenealogyPersonInspector';
import { GenealogyTreeCanvas } from './GenealogyTreeCanvas';
import { GENEALOGY_COMPARISONS } from './genealogyData';
import { getPersonById } from './genealogyProvider';
import type {
  GenealogyComparisonEntry,
  GenealogyDataProvider,
  GenealogyHostBridge,
  GenealogyLineageSection,
  GenealogyPersonNode,
} from './contracts';

interface GenealogyWorkspaceViewProps {
  provider: GenealogyDataProvider;
  hostBridge: GenealogyHostBridge;
  /** Pedido da busca universal: abrir o item exato (ver buscaTipos.ts). */
  initialDestino?: DaletDestino | null;
  destinoRequestNonce?: number;
}

const LINEAGE_SECTION_OPTIONS: Array<{
  id: GenealogyLineageSection;
  label: string;
}> = [
  { id: 'todas', label: 'Todas as linhagens' },
  { id: 'adao_sete', label: 'Adão e Sete' },
  { id: 'caim', label: 'Descendência de Caim' },
  { id: 'noe_sem', label: 'Noé e Sem' },
  { id: 'abraao_isaque_jaco', label: 'Abraão, Isaque e Jacó' },
  { id: 'doze_tribos', label: 'Doze Tribos de Israel' },
  { id: 'casa_davi', label: 'Casa de Davi' },
  { id: 'mateus_jesus', label: 'Jesus em Mateus 1' },
  { id: 'lucas_jesus', label: 'Jesus em Lucas 3' },
];

export function GenealogyWorkspaceView({
  provider,
  hostBridge,
  initialDestino,
  destinoRequestNonce,
}: GenealogyWorkspaceViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [section, setSection] = useState<GenealogyLineageSection>('todas');
  // Vista e orientação lembradas; destino da busca universal troca
  // a vista na hora sem apagar a escolha salva.
  const [viewMode, setViewMode] = useState<'arvore' | 'comparacao'>(() =>
    loadPersistedValue(
      'dalet-genealogias-vista-v1',
      'arvore',
      oneOf(['arvore', 'comparacao']),
    ),
  );
  const handleViewMode = (next: 'arvore' | 'comparacao') => {
    setViewMode(next);
    persistValue('dalet-genealogias-vista-v1', next);
  };
  const [orientation, setOrientation] = usePersistedState<
    'vertical' | 'horizontal'
  >(
    'dalet-genealogias-orientacao-v1',
    'vertical',
    oneOf(['vertical', 'horizontal']),
  );

  const [people, setPeople] = useState<GenealogyPersonNode[]>([]);
  const [comparisons, setComparisons] = useState<GenealogyComparisonEntry[]>([]);
  // Comparação pedida pela busca universal: vai para o topo da aba.
  const [comparacaoAlvoId, setComparacaoAlvoId] = useState<string | null>(null);
  const [selectedPerson, setSelectedPerson] = useState<GenealogyPersonNode | null>(null);
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');
  // Alvo da busca universal: a recarga não pode substituí-lo.
  const buscaAlvoRef = useRef<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);

    provider
      .loadGenealogySlice({ searchQuery, section })
      .then((slice) => {
        if (!active) return;
        setPeople(slice.people);
        setComparisons(slice.comparisons);
        setNotice(slice.notice);

        setSelectedPerson((prev) => {
          if (prev && prev.id === buscaAlvoRef.current) return prev;
          if (prev && slice.people.some((item) => item.id === prev.id)) {
            return prev;
          }
          const defaultFocus =
            slice.people.find((item) => item.id === 'davi') ??
            slice.people[0] ??
            null;
          return defaultFocus;
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [provider, searchQuery, section]);

  const handleSelectPersonFromTree = (person: GenealogyPersonNode) => {
    setSelectedPerson(person);
    setInspectorOpen(true);
  };

  // Busca universal: `comparacao:<id>` abre a aba de comparação com
  // o quadro pedido no topo (a subview lista todos, sem seleção
  // própria; ordenar é o mínimo honesto sem mexer nela).
  useEffect(() => {
    if (initialDestino?.tipo !== 'comparacao') return;
    const id = initialDestino.id;
    if (!GENEALOGY_COMPARISONS.some((entry) => entry.id === id)) return;
    setSearchQuery('');
    setSection('todas');
    setComparacaoAlvoId(id);
    setViewMode('comparacao');
    setInspectorOpen(false);
  }, [initialDestino, destinoRequestNonce]);

  // Busca universal: `pessoa:<id>` seleciona a pessoa e abre a ficha.
  useEffect(() => {
    if (initialDestino?.tipo !== 'pessoa') return;
    const id = initialDestino.id;
    const alvo = getPersonById(id);
    if (!alvo) return;
    buscaAlvoRef.current = id;
    setSearchQuery('');
    setSection('todas');
    setViewMode('arvore');
    handleSelectPersonFromTree(alvo);
  }, [initialDestino, destinoRequestNonce]);

  return (
    <div className="space-y-6">
      {/* Cabeçalho de pesquisa, filtros por linhagem e alternância Árvore / Comparação */}
      <section className="bg-white dark:bg-[#1D2320] border border-[#E6E4DC] dark:border-[#323B36] rounded-xl p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.14em] text-[#A6843E] dark:text-[#DFB85C]">
              <GitFork className="w-3.5 h-3.5" />
              <span>Investigação Genealógica Bíblica</span>
            </div>
            <h2 className="font-serif text-3xl text-[#1D2618] dark:text-[#F0EDE4] leading-tight">
              Genealogias Bíblicas
            </h2>
            <p className="text-sm text-[#5C6458] dark:text-[#B5BDB6] leading-relaxed">
              Navegue pelas linhagens de Adão, Sete, Caim, Noé, Sem, Abraão, Isaque, Jacó,
              as Doze Tribos, a Casa de Davi e as genealogias de Jesus em Mateus e Lucas.
            </p>
          </div>

          <div className="inline-flex rounded-xl border border-[#D8D4C8] dark:border-[#3B453F] bg-[#FAFAF7] dark:bg-[#242B27] p-1 shrink-0">
            <button
              type="button"
              onClick={() => handleViewMode('arvore')}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                viewMode === 'arvore'
                  ? 'bg-[#2C3B24] dark:bg-[#6BC2B2] text-[#F5F5F0] dark:text-[#131715]'
                  : 'text-[#5C6458] dark:text-[#B5BDB6] hover:text-[#1D2618] dark:hover:text-[#F0EDE4]'
              }`}
            >
              <GitFork className="w-3.5 h-3.5" />
              Árvore & Linhagens
            </button>
            <button
              type="button"
              onClick={() => handleViewMode('comparacao')}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                viewMode === 'comparacao'
                  ? 'bg-[#2C3B24] dark:bg-[#6BC2B2] text-[#F5F5F0] dark:text-[#131715]'
                  : 'text-[#5C6458] dark:text-[#B5BDB6] hover:text-[#1D2618] dark:hover:text-[#F0EDE4]'
              }`}
            >
              <GitCompare className="w-3.5 h-3.5" />
              Comparação ({comparisons.length})
            </button>
          </div>
        </div>

        {/* Barra de busca */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#6B7267] dark:text-[#9AA39C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar personagem, nome alternativo (ex: Jeconias, Eli), livro ou variante..."
              className="w-full pl-10 pr-9 py-2.5 text-sm rounded-xl border border-[#D8D4C8] dark:border-[#424E47] bg-[#FAFAF7] dark:bg-[#161B18] text-[#1D2618] dark:text-[#F0EDE4] placeholder:text-[#7E857A] dark:placeholder:text-[#8A948D] focus:outline-none focus:border-[#2C3B24] dark:focus:border-[#6BC2B2] focus:bg-white dark:focus:bg-[#1D2320] transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Limpar pesquisa"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7267] dark:text-[#9AA39C] hover:text-[#1D2618] dark:hover:text-[#F0EDE4] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FAFAF7] dark:bg-[#242B27] border border-[#E6E4DC] dark:border-[#323B36] text-xs text-[#5C6458] dark:text-[#B5BDB6] shrink-0">
            <span className="font-mono tabular-nums font-semibold text-[#1D2618] dark:text-[#F0EDE4]">
              {people.length}
            </span>
            <span>personagem(ns) no recorte</span>
          </div>
        </div>

        {/* Filtros de linhagem */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          {LINEAGE_SECTION_OPTIONS.map((opt) => {
            const active = section === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSection(opt.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#2C3B24] dark:bg-[#6BC2B2] text-[#F5F5F0] dark:text-[#131715] border-[#2C3B24] dark:border-[#6BC2B2]'
                    : 'bg-[#FAFAF7] dark:bg-[#242B27] text-[#495244] dark:text-[#B5BDB6] border-[#E0DDD3] dark:border-[#3B453F] hover:border-[#A6843E] dark:hover:border-[#DFB85C]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Nota metodológica de fidelidade textual */}
        <div className="flex items-start gap-2.5 p-3 rounded-lg bg-[#F4F6F2] dark:bg-[#192824] border border-[#D8E0D2] dark:border-[#314A43] text-xs text-[#2A3324] dark:text-[#D5DAD2]">
          <ShieldCheck className="w-4 h-4 text-[#2C3B24] dark:text-[#6BC2B2] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            {notice ||
              'Rigor textual: parentescos, idades e lacunas seguem exclusivamente o registro bíblico (TM, LXX e NT), sem preenchimento artificial de elos omitidos.'}
          </p>
        </div>
      </section>

      {/* Conteúdo principal */}
      {viewMode === 'comparacao' ? (
        <GenealogyComparisonView
          comparisons={
            comparacaoAlvoId
              ? [
                  ...comparisons.filter(
                    (entry) => entry.id === comparacaoAlvoId,
                  ),
                  ...comparisons.filter(
                    (entry) => entry.id !== comparacaoAlvoId,
                  ),
                ]
              : comparisons
          }
          hostBridge={hostBridge}
        />
      ) : (
        <div className="space-y-6">
          {loading ? (
            <div className="bg-white dark:bg-[#1D2320] border border-[#E6E4DC] dark:border-[#323B36] rounded-xl p-8 text-center text-sm text-[#5C6458] dark:text-[#B5BDB6]">
              Carregando linhagem genealógica sob demanda...
            </div>
          ) : selectedPerson ? (
            <GenealogyTreeCanvas
              focalPerson={selectedPerson}
              orientation={orientation}
              onChangeOrientation={setOrientation}
              onSelectPerson={handleSelectPersonFromTree}
            />
          ) : (
            <div className="bg-white dark:bg-[#1D2320] border border-[#E6E4DC] dark:border-[#323B36] rounded-xl p-8 text-center space-y-2">
              <p className="font-serif text-xl text-[#1D2618] dark:text-[#F0EDE4]">
                Nenhum personagem encontrado para esta busca
              </p>
              <p className="text-sm text-[#5C6458] dark:text-[#B5BDB6]">
                Ajuste o termo pesquisado ou selecione outra linhagem bíblica acima.
              </p>
            </div>
          )}

          {/* Índice clicável dos personagens do recorte atual */}
          {people.length > 0 && (
            <section className="bg-white dark:bg-[#1D2320] border border-[#E6E4DC] dark:border-[#323B36] rounded-xl p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-[#E6E4DC] dark:border-[#323B36] pb-3">
                <div>
                  <h3 className="text-xs font-mono uppercase tracking-[0.14em] text-[#5C6458] dark:text-[#A4ADA6]">
                    Índice de Personagens ({people.length})
                  </h3>
                  <p className="text-xs text-[#6B7267] dark:text-[#A4ADA6] mt-0.5">
                    Selecione um personagem para centralizar sua árvore e abrir sua ficha genealógica.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {people.map((person) => {
                  const isSelected = selectedPerson?.id === person.id;
                  return (
                    <button
                      key={`idx-${person.id}`}
                      type="button"
                      onClick={() => handleSelectPersonFromTree(person)}
                        className={`text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#2C3B24] dark:bg-[#24322D] text-[#F5F5F0] dark:text-[#F0EDE4] border-[#2C3B24] dark:border-[#6BC2B2]'
                            : 'bg-[#FAFAF7] dark:bg-[#242B27] text-[#1D2618] dark:text-[#F0EDE4] border-[#E0DDD3] dark:border-[#323B36] hover:border-[#A6843E] dark:hover:border-[#DFB85C]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-serif text-lg font-semibold leading-snug">
                            {person.name}
                          </span>
                          {person.textualOmissionsOrDivergences && (
                            <AlertCircle
                              className={`w-3.5 h-3.5 shrink-0 ${
                                isSelected ? 'text-[#E3C988] dark:text-[#DFB85C]' : 'text-[#A6843E] dark:text-[#DFB85C]'
                              }`}
                              aria-label="Possui observação textual"
                            />
                          )}
                        </div>
                        <p
                          className={`text-[11px] mt-0.5 line-clamp-1 ${
                            isSelected ? 'text-[#D6DBCF] dark:text-[#B5C9C2]' : 'text-[#5C6458] dark:text-[#A4ADA6]'
                          }`}
                        >
                          {person.generationLabel}
                        </p>
                        {person.ages?.totalLifespan && (
                          <p
                            className={`text-[11px] font-mono tabular-nums mt-1 ${
                              isSelected ? 'text-[#E3C988] dark:text-[#DFB85C]' : 'text-[#2C3B24] dark:text-[#82D0C2]'
                            }`}
                          >
                            Vida: {person.ages.totalLifespan}
                          </p>
                        )}
                      </button>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}

      <DaletBottomSheet
        isOpen={inspectorOpen && Boolean(selectedPerson)}
        onClose={() => setInspectorOpen(false)}
        size="xl"
        subtitle={selectedPerson?.generationLabel}
        title={selectedPerson?.name}
        ariaLabel="Ficha genealógica do personagem"
        contentClassName="p-4 sm:p-5"
      >
        <GenealogyPersonInspector
          person={selectedPerson}
          onSelectPerson={handleSelectPersonFromTree}
          hostBridge={hostBridge}
        />
      </DaletBottomSheet>
    </div>
  );
}
