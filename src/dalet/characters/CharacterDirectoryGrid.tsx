import { ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import { CHARACTER_CATEGORY_LABELS } from './characterData';
import type { BiblicalCharacterEntry } from './contracts';

interface CharacterDirectoryGridProps {
  items: BiblicalCharacterEntry[];
  selectedId: string | null;
  page: number;
  totalPages: number;
  total: number;
  loading: boolean;
  onSelectCharacter: (character: BiblicalCharacterEntry) => void;
  onPageChange: (nextPage: number) => void;
}

export function CharacterDirectoryGrid({
  items,
  selectedId,
  page,
  totalPages,
  total,
  loading,
  onSelectCharacter,
  onPageChange,
}: CharacterDirectoryGridProps) {
  if (loading) {
    return (
      <div className="bg-white dark:bg-[#1D2320] border border-[#E6E4DC] dark:border-[#323B36] rounded-xl p-10 text-center text-sm text-[#5C6458] dark:text-[#B5BDB6]">
        Consultando catálogo de personagens sob demanda...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="bg-white dark:bg-[#1D2320] border border-[#E6E4DC] dark:border-[#323B36] rounded-xl p-10 text-center space-y-2">
        <p className="font-serif text-2xl text-[#1D2618] dark:text-[#F0EDE4]">
          Nenhum personagem encontrado
        </p>
        <p className="text-sm text-[#5C6458] dark:text-[#B5BDB6]">
          Ajuste o nome pesquisado ou altere o filtro de categoria acima.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {items.map((character) => {
          const isSelected = selectedId === character.id;
          return (
            <button
              key={character.id}
              type="button"
              onClick={() => onSelectCharacter(character)}
              className={`text-left p-4 rounded-xl border transition-colors cursor-pointer flex flex-col justify-between gap-3 ${
                isSelected
                  ? 'bg-[#2C3B24] dark:bg-[#24322D] text-[#F5F5F0] dark:text-[#F0EDE4] border-[#2C3B24] dark:border-[#6BC2B2] shadow-sm'
                  : 'bg-white dark:bg-[#1D2320] text-[#1D2618] dark:text-[#F0EDE4] border-[#E6E4DC] dark:border-[#323B36] hover:border-[#A6843E] dark:hover:border-[#DFB85C]'
              }`}
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`text-[11px] font-mono uppercase tracking-[0.12em] ${
                      isSelected ? 'text-[#E3C988] dark:text-[#DFB85C]' : 'text-[#A6843E] dark:text-[#DFB85C]'
                    }`}
                  >
                    {character.categories
                      .map((cat) => CHARACTER_CATEGORY_LABELS[cat])
                      .join(' · ')}
                  </span>
                  <span
                    className={`text-[11px] font-mono ${
                      isSelected ? 'text-[#D6DBCF] dark:text-[#B5C9C2]' : 'text-[#6B7267] dark:text-[#A4ADA6]'
                    }`}
                  >
                    {character.originalName.language}
                  </span>
                </div>

                <div>
                  <h3 className="font-serif text-2xl font-semibold leading-snug">
                    {character.name}
                  </h3>
                  <p
                    className={`text-xs font-mono mt-0.5 ${
                      isSelected ? 'text-[#D6DBCF] dark:text-[#B5C9C2]' : 'text-[#5C6458] dark:text-[#A4ADA6]'
                    }`}
                  >
                    {character.originalName.script} · {character.originalName.transliteration}
                  </p>
                </div>

                <p
                  className={`text-xs leading-relaxed line-clamp-2 ${
                    isSelected ? 'text-[#ECEEE8] dark:text-[#D5DAD2]' : 'text-[#4A5344] dark:text-[#B5BDB6]'
                  }`}
                >
                  {character.summary}
                </p>
              </div>

              <div
                className={`pt-2.5 border-t flex items-center justify-between gap-2 text-[11px] ${
                  isSelected
                    ? 'border-[#3E5134] dark:border-[#3B524A] text-[#D6DBCF] dark:text-[#B5C9C2]'
                    : 'border-[#ECEAE2] dark:border-[#323B36] text-[#5C6458] dark:text-[#A4ADA6]'
                }`}
              >
                <span className="inline-flex items-center gap-1 truncate">
                  <MapPin className="w-3 h-3 shrink-0 text-[#A6843E] dark:text-[#DFB85C]" />
                  <span className="truncate">{character.locations[0] ?? 'Região bíblica'}</span>
                </span>
                <span className="font-mono tabular-nums shrink-0">
                  {character.references.length} ref(s)
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Paginação */}
      <div className="bg-white dark:bg-[#1D2320] border border-[#E6E4DC] dark:border-[#323B36] rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[#5C6458] dark:text-[#B5BDB6]">
          Total de{' '}
          <span className="font-mono tabular-nums font-semibold text-[#1D2618] dark:text-[#F0EDE4]">
            {total}
          </span>{' '}
          personagem(ns) · Página{' '}
          <span className="font-mono tabular-nums font-semibold text-[#1D2618] dark:text-[#F0EDE4]">
            {page}
          </span>{' '}
          de{' '}
          <span className="font-mono tabular-nums font-semibold text-[#1D2618] dark:text-[#F0EDE4]">
            {totalPages}
          </span>
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#D8D4C8] dark:border-[#3B453F] bg-[#FAFAF7] dark:bg-[#242B27] text-[#1D2618] dark:text-[#F0EDE4] hover:border-[#2C3B24] dark:hover:border-[#6BC2B2] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            Anterior
          </button>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#D8D4C8] dark:border-[#3B453F] bg-[#FAFAF7] dark:bg-[#242B27] text-[#1D2618] dark:text-[#F0EDE4] hover:border-[#2C3B24] dark:hover:border-[#6BC2B2] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
          >
            Próxima
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
