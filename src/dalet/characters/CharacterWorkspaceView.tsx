import { useEffect, useRef, useState } from 'react';
import type { DaletDestino } from '../core/destinos';
import { Search, ShieldCheck, X } from 'lucide-react';
import { DaletBottomSheet } from '../ui/DaletBottomSheet';
import { BannerRevista } from '../ui/CabecalhoRevista';
import { SumarioRevista } from '../ui/SumarioRevista';
import IMG_PATRIARCAS from '../../assets/images/genealogias/capa-abraao-patriarcas.webp';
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
  /** Pedido da busca universal: abrir o item exato (ver buscaTipos.ts). */
  initialDestino?: DaletDestino | null;
  destinoRequestNonce?: number;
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
  initialDestino,
  destinoRequestNonce,
}: CharacterWorkspaceViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState<CharacterCategory>('todas');
  const [page, setPage] = useState(1);

  const [items, setItems] = useState<BiblicalCharacterEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedCharacter, setSelectedCharacter] =
    useState<BiblicalCharacterEntry | null>(null);
  const [dossierOpen, setDossierOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');
  // Alvo vindo da busca universal: a paginação não pode trocá-lo pelo
  // primeiro da página quando a lista recarrega.
  const buscaAlvoRef = useRef<string | null>(null);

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
          if (prev && prev.id === buscaAlvoRef.current) return prev;
          if (prev && res.items.some((item) => item.id === prev.id)) {
            return prev;
          }
          return res.items[0] ?? null;
        });
      })
      .catch(() => {
        if (!active) return;
        setItems([]);
        setTotal(0);
        setTotalPages(1);
        setNotice(
          'Não foi possível carregar os personagens agora. Confira a internet e tente de novo.',
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [provider, searchQuery, category, page]);

  const handleSearchChange = (value: string) => {
    buscaAlvoRef.current = null;
    setSearchQuery(value);
    setPage(1);
  };

  const handleCategoryChange = (nextCategory: CharacterCategory) => {
    buscaAlvoRef.current = null;
    setCategory(nextCategory);
    setPage(1);
  };

  const handleSelectCharacterById = (id: string) => {
    void provider
      .getCharacterById(id)
      .then((target) => {
        if (target) {
          setSelectedCharacter(target);
          setDossierOpen(true);
        }
      })
      .catch(() => {
        setNotice(
          'Não foi possível carregar esta ficha agora. Confira a internet e tente de novo.',
        );
      });
  };

  // Busca universal: `personagem:<id>` abre a ficha exata, limpando
  // filtros que poderiam escondê-la. Reaplica a cada pedido (nonce).
  useEffect(() => {
    if (initialDestino?.tipo !== 'personagem') return;
    const id = initialDestino.id;
    let vivo = true;
    void provider
      .getCharacterById(id)
      .then((alvo) => {
        if (!vivo || !alvo) return;
        buscaAlvoRef.current = id;
        setSearchQuery('');
        setCategory('todas');
        setPage(1);
        setSelectedCharacter(alvo);
        setDossierOpen(true);
      })
      .catch(() => {
        if (vivo) {
          setNotice(
            'Não foi possível carregar esta ficha agora. Confira a internet e tente de novo.',
          );
        }
      });
    return () => {
      vivo = false;
    };
  }, [initialDestino, destinoRequestNonce, provider]);

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-5 px-4 py-3 sm:px-5 sm:py-4 lg:px-6">
      {/* Padrão revista Genealogias (22 dez 2026). */}
      <SumarioRevista
        rotulo="DALET | PERSONAGENS"
        titulo="DALET | PERSONAGENS"
        chamada="Patriarcas, profetas, reis, sacerdotes, apóstolos e mulheres da Bíblia — nome no original, família, linha de vida e contexto histórico."
        itens={[
          { id: 'personagens-pesquisa', rotulo: 'Pesquisa e categorias' },
          { id: 'personagens-catalogo', rotulo: 'Catálogo' },
        ]}
      />
      <div className="border-t border-[var(--dalet-border)] pt-5">
        <BannerRevista
          imagem={IMG_PATRIARCAS}
          imagemAlt="Abraão e os patriarcas"
          selo="Personagens da Bíblia"
          titulo="As pessoas que Deus chamou pelo nome"
        />
      </div>
      <section
        id="personagens-pesquisa"
        className="scroll-mt-24 space-y-4 rounded-xl border border-[#E6E4DC] bg-white p-5 shadow-sm dark:border-[#323B36] dark:bg-[#1D2320] sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-dalet-display text-2xl font-semibold text-[#1D2618] dark:text-[#F0EDE4]">Pesquisa e categorias</h2>
        </div>
        {/* Pesquisa por nome, idioma original, local ou termo */}
        <div className="relative">
          <Search className="w-4 h-4 text-[#6B7267] dark:text-[#9AA39C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Pesquisar por nome (ex: Abraão, Débora, Pilatos), Strong, local ou homônimo..."
            className="w-full pl-10 pr-9 py-2.5 text-sm rounded-xl border border-[#D8D4C8] dark:border-[#424E47] bg-[#FAFAF7] dark:bg-[#161B18] text-[#1D2618] dark:text-[#F0EDE4] placeholder:text-[#7E857A] dark:placeholder:text-[#8A948D] focus:outline-none focus:border-[#2C3B24] dark:focus:border-[#6BC2B2] focus:bg-white dark:focus:bg-[#1D2320] transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => handleSearchChange('')}
              aria-label="Limpar pesquisa"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7267] dark:text-[#9AA39C] hover:text-[#1D2618] dark:hover:text-[#F0EDE4] cursor-pointer"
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
                    ? 'bg-[#2C3B24] dark:bg-[#6BC2B2] text-[#F5F5F0] dark:text-[#131715] border-[#2C3B24] dark:border-[#6BC2B2]'
                    : 'bg-[#FAFAF7] dark:bg-[#242B27] text-[#495244] dark:text-[#B5BDB6] border-[#E0DDD3] dark:border-[#3B453F] hover:border-[#A6843E] dark:hover:border-[#DFB85C]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-start gap-2.5 p-3 rounded-lg bg-[#F4F6F2] dark:bg-[#192824] border border-[#D8E0D2] dark:border-[#314A43] text-xs text-[#2A3324] dark:text-[#D5DAD2]">
          <ShieldCheck className="w-4 h-4 text-[#2C3B24] dark:text-[#6BC2B2] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            {notice ||
              'Rigor documental: biografias, parentescos e etimologias seguem exclusivamente fontes bíblicas e históricas verificadas.'}
          </p>
        </div>
      </section>

      {/* Grid paginado em largura ampla (dossiê abre em Bottom Sheet) */}
      <div id="personagens-catalogo" className="scroll-mt-24">
        <CharacterDirectoryGrid
          items={items}
          selectedId={selectedCharacter?.id ?? null}
          page={page}
          totalPages={totalPages}
          total={total}
          loading={loading}
          onSelectCharacter={(char) => {
            setSelectedCharacter(char);
            setDossierOpen(true);
          }}
          onPageChange={setPage}
        />
      </div>

      <DaletBottomSheet
        isOpen={dossierOpen && Boolean(selectedCharacter)}
        onClose={() => setDossierOpen(false)}
        size="xl"
        subtitle={
          selectedCharacter
            ? `Enciclopédia de Personagens · ${selectedCharacter.originalName.language}`
            : undefined
        }
        title={selectedCharacter?.name}
        ariaLabel="Ficha enciclopédica do personagem bíblico"
        contentClassName="p-4 sm:p-5"
      >
        <CharacterDossierInspector
          character={selectedCharacter}
          onSelectCharacterById={handleSelectCharacterById}
          hostBridge={hostBridge}
        />
      </DaletBottomSheet>
    </div>
  );
}
