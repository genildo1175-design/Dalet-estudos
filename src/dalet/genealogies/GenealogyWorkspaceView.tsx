import { useEffect, useState } from 'react';
import {
  AlertCircle,
  GitCompare,
  GitFork,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { GenealogyComparisonView } from './GenealogyComparisonView';
import { GenealogyPersonInspector } from './GenealogyPersonInspector';
import { GenealogyTreeCanvas } from './GenealogyTreeCanvas';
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
}: GenealogyWorkspaceViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [section, setSection] = useState<GenealogyLineageSection>('todas');
  const [viewMode, setViewMode] = useState<'arvore' | 'comparacao'>('arvore');
  const [orientation, setOrientation] = useState<'vertical' | 'horizontal'>('vertical');

  const [people, setPeople] = useState<GenealogyPersonNode[]>([]);
  const [comparisons, setComparisons] = useState<GenealogyComparisonEntry[]>([]);
  const [selectedPerson, setSelectedPerson] = useState<GenealogyPersonNode | null>(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');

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
  };

  return (
    <div className="space-y-6">
      {/* Cabeçalho de pesquisa, filtros por linhagem e alternância Árvore / Comparação */}
      <section className="bg-white border border-[#E6E4DC] rounded-xl p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.14em] text-[#A6843E]">
              <GitFork className="w-3.5 h-3.5" />
              <span>Investigação Genealógica Bíblica</span>
            </div>
            <h2 className="font-serif text-3xl text-[#1D2618] leading-tight">
              Genealogias Bíblicas
            </h2>
            <p className="text-sm text-[#5C6458] leading-relaxed">
              Navegue pelas linhagens de Adão, Sete, Caim, Noé, Sem, Abraão, Isaque, Jacó,
              as Doze Tribos, a Casa de Davi e as genealogias de Jesus em Mateus e Lucas.
            </p>
          </div>

          <div className="inline-flex rounded-xl border border-[#D8D4C8] bg-[#FAFAF7] p-1 shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('arvore')}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                viewMode === 'arvore'
                  ? 'bg-[#2C3B24] text-[#F5F5F0]'
                  : 'text-[#5C6458] hover:text-[#1D2618]'
              }`}
            >
              <GitFork className="w-3.5 h-3.5" />
              Árvore & Linhagens
            </button>
            <button
              type="button"
              onClick={() => setViewMode('comparacao')}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                viewMode === 'comparacao'
                  ? 'bg-[#2C3B24] text-[#F5F5F0]'
                  : 'text-[#5C6458] hover:text-[#1D2618]'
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
            <Search className="w-4 h-4 text-[#6B7267] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar personagem, nome alternativo (ex: Jeconias, Eli), livro ou variante..."
              className="w-full pl-10 pr-9 py-2.5 text-sm rounded-xl border border-[#D8D4C8] bg-[#FAFAF7] text-[#1D2618] placeholder:text-[#7E857A] focus:outline-none focus:border-[#2C3B24] focus:bg-white transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Limpar pesquisa"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7267] hover:text-[#1D2618] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FAFAF7] border border-[#E6E4DC] text-xs text-[#5C6458] shrink-0">
            <span className="font-mono tabular-nums font-semibold text-[#1D2618]">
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
                    ? 'bg-[#2C3B24] text-[#F5F5F0] border-[#2C3B24]'
                    : 'bg-[#FAFAF7] text-[#495244] border-[#E0DDD3] hover:border-[#A6843E]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Nota metodológica de fidelidade textual */}
        <div className="flex items-start gap-2.5 p-3 rounded-lg bg-[#F4F6F2] border border-[#D8E0D2] text-xs text-[#2A3324]">
          <ShieldCheck className="w-4 h-4 text-[#2C3B24] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            {notice ||
              'Rigor textual: parentescos, idades e lacunas seguem exclusivamente o registro bíblico (TM, LXX e NT), sem preenchimento artificial de elos omitidos.'}
          </p>
        </div>
      </section>

      {/* Conteúdo principal + Ficha lateral */}
      {viewMode === 'comparacao' ? (
        <GenealogyComparisonView comparisons={comparisons} hostBridge={hostBridge} />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-8 space-y-6">
            {loading ? (
              <div className="bg-white border border-[#E6E4DC] rounded-xl p-8 text-center text-sm text-[#5C6458]">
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
              <div className="bg-white border border-[#E6E4DC] rounded-xl p-8 text-center space-y-2">
                <p className="font-serif text-xl text-[#1D2618]">
                  Nenhum personagem encontrado para esta busca
                </p>
                <p className="text-sm text-[#5C6458]">
                  Ajuste o termo pesquisado ou selecione outra linhagem bíblica acima.
                </p>
              </div>
            )}

            {/* Índice clicável dos personagens do recorte atual */}
            {people.length > 0 && (
              <section className="bg-white border border-[#E6E4DC] rounded-xl p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between gap-2 border-b border-[#E6E4DC] pb-3">
                  <div>
                    <h3 className="text-xs font-mono uppercase tracking-[0.14em] text-[#5C6458]">
                      Índice de Personagens ({people.length})
                    </h3>
                    <p className="text-xs text-[#6B7267] mt-0.5">
                      Selecione um personagem para centralizar sua árvore ascendente e descendente.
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
                        onClick={() => setSelectedPerson(person)}
                        className={`text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#2C3B24] text-[#F5F5F0] border-[#2C3B24]'
                            : 'bg-[#FAFAF7] text-[#1D2618] border-[#E0DDD3] hover:border-[#A6843E]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-serif text-lg font-semibold leading-snug">
                            {person.name}
                          </span>
                          {person.textualOmissionsOrDivergences && (
                            <AlertCircle
                              className={`w-3.5 h-3.5 shrink-0 ${
                                isSelected ? 'text-[#E3C988]' : 'text-[#A6843E]'
                              }`}
                              aria-label="Possui observação textual"
                            />
                          )}
                        </div>
                        <p
                          className={`text-[11px] mt-0.5 line-clamp-1 ${
                            isSelected ? 'text-[#D6DBCF]' : 'text-[#5C6458]'
                          }`}
                        >
                          {person.generationLabel}
                        </p>
                        {person.ages?.totalLifespan && (
                          <p
                            className={`text-[11px] font-mono tabular-nums mt-1 ${
                              isSelected ? 'text-[#E3C988]' : 'text-[#2C3B24]'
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

          <div className="xl:col-span-4">
            <GenealogyPersonInspector
              person={selectedPerson}
              onSelectPerson={handleSelectPersonFromTree}
              hostBridge={hostBridge}
            />
          </div>
        </div>
      )}
    </div>
  );
}
