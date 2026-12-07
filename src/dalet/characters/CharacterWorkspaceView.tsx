import { useEffect, useState } from 'react';
import { Search, ShieldCheck, Users, X } from 'lucide-react';
import { CharacterDirectoryGrid } from './CharacterDirectoryGrid';
import { CharacterDossierInspector } from './CharacterDossierInspector';
import { CHARACTER_CATEGORY_LABELS } from './characterData';
import type {
  BiblicalCharacterEntry,
  CharacterCategory,
  CharacterDataProvider,
  CharacterHostBridge,
} from './contracts';

interface CharacterWorkspaceViewProps {
  provider: CharacterDataProvider;
  hostBridge: CharacterHostBridge;
}

const CATEGORY_FILTER_OPTIONS: Array<{ id: CharacterCategory; label: string }> = [
  { id: 'todas', label: 'Todas as categorias' },
  { id: 'patriarcas', label: CHARACTER_CATEGORY_LABELS.patriarcas },
  { id: 'profetas', label: CHARACTER_CATEGORY_LABELS.profetas },
  { id: 'reis', label: CHARACTER_CATEGORY_LABELS.reis },
  { id: 'sacerdotes', label: CHARACTER_CATEGORY_LABELS.sacerdotes },
  { id: 'juizes', label: CHARACTER_CATEGORY_LABELS.juizes },
  { id: 'apostolos', label: CHARACTER_CATEGORY_LABELS.apostolos },
  { id: 'discipulos', label: CHARACTER_CATEGORY_LABELS.discipulos },
  { id: 'mulheres', label: CHARACTER_CATEGORY_LABELS.mulheres },
  {
    id: 'governantes_estrangeiros',
    label: CHARACTER_CATEGORY_LABELS.governantes_estrangeiros,
  },
  {
    id: 'personagens_historicos',
    label: CHARACTER_CATEGORY_LABELS.personagens_historicos,
  },
];

const PAGE_SIZE = 8;

export function CharacterWorkspaceView({
  provider,
  hostBridge,
}: CharacterWorkspaceViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState<CharacterCategory>('todas');
  const [page, setPage] = useState(1);

  const [items, setItems] = useState<BiblicalCharacterEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedCharacter, setSelectedCharacter] =
    useState<BiblicalCharacterEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);

    provider
      .queryCharacters({
        searchQuery,
        category,
        page,
        pageSize: PAGE_SIZE,
      })
      .then((res) => {
        if (!active) return;
        setItems(res.items);
        setTotal(res.total);
        setTotalPages(res.totalPages);
        setNotice(res.notice);

        setSelectedCharacter((prev) => {
          if (prev && res.items.some((item) => item.id === prev.id)) {
            return prev;
          }
          return res.items[0] ?? null;
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [provider, searchQuery, category, page]);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setPage(1);
  };

  const handleCategoryChange = (nextCategory: CharacterCategory) => {
    setCategory(nextCategory);
    setPage(1);
  };

  const handleSelectCharacterById = (id: string) => {
    const target = provider.getCharacterById(id);
    if (target) {
      setSelectedCharacter(target);
    }
  };

  return (
    <div className="space-y-6">
      {/* Cabeçalho de pesquisa e filtros */}
      <section className="bg-white border border-[#E6E4DC] rounded-xl p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 max-w-3xl">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.14em] text-[#A6843E]">
              <Users className="w-3.5 h-3.5" />
              <span>Acervo Biográfico & Prosopografia Bíblica</span>
            </div>
            <h2 className="font-serif text-3xl text-[#1D2618] leading-tight">
              Enciclopédia de Personagens
            </h2>
            <p className="text-sm text-[#5C6458] leading-relaxed">
              Pesquise personagens do Antigo e Novo Testamento com nome no idioma original,
              etimologia documentada, árvore familiar, linha de vida, contexto histórico e
              desambiguação de homônimos.
            </p>
          </div>

          <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FAFAF7] border border-[#E6E4DC] text-xs text-[#5C6458] shrink-0">
            <span className="font-mono tabular-nums font-semibold text-[#1D2618]">
              {total}
            </span>
            <span>personagem(ns) catalogado(s)</span>
          </div>
        </div>

        {/* Pesquisa por nome, idioma original, local ou termo */}
        <div className="relative">
          <Search className="w-4 h-4 text-[#6B7267] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Pesquisar por nome (ex: Abraão, Débora, Pilatos), Strong, local ou homônimo..."
            className="w-full pl-10 pr-9 py-2.5 text-sm rounded-xl border border-[#D8D4C8] bg-[#FAFAF7] text-[#1D2618] placeholder:text-[#7E857A] focus:outline-none focus:border-[#2C3B24] focus:bg-white transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => handleSearchChange('')}
              aria-label="Limpar pesquisa"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7267] hover:text-[#1D2618] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filtros das 10 categorias */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          {CATEGORY_FILTER_OPTIONS.map((opt) => {
            const active = category === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleCategoryChange(opt.id)}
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

        <div className="flex items-start gap-2.5 p-3 rounded-lg bg-[#F4F6F2] border border-[#D8E0D2] text-xs text-[#2A3324]">
          <ShieldCheck className="w-4 h-4 text-[#2C3B24] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            {notice ||
              'Rigor documental: biografias, parentescos e etimologias seguem exclusivamente fontes bíblicas e históricas verificadas.'}
          </p>
        </div>
      </section>

      {/* Grid paginado + Ficha enciclopédica lateral */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7">
          <CharacterDirectoryGrid
            items={items}
            selectedId={selectedCharacter?.id ?? null}
            page={page}
            totalPages={totalPages}
            total={total}
            loading={loading}
            onSelectCharacter={setSelectedCharacter}
            onPageChange={setPage}
          />
        </div>

        <div className="xl:col-span-5">
          <CharacterDossierInspector
            character={selectedCharacter}
            onSelectCharacterById={handleSelectCharacterById}
            hostBridge={hostBridge}
          />
        </div>
      </div>
    </div>
  );
}
