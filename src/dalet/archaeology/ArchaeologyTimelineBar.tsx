import { Clock } from 'lucide-react';
import type { ArchaeologyArtifactRecord } from './contracts';

interface ArchaeologyTimelineBarProps {
  items: ArchaeologyArtifactRecord[];
  selectedId: string | null;
  onSelect: (artifact: ArchaeologyArtifactRecord) => void;
}

function formatShortYear(year: number): string {
  if (year < 0) return `${Math.abs(year)} a.C.`;
  return `${year} d.C.`;
}

export function ArchaeologyTimelineBar({
  items,
  selectedId,
  onSelect,
}: ArchaeologyTimelineBarProps) {
  if (!items.length) return null;

  return (
    <section
      aria-label="Linha histórica dos achados arqueológicos"
      className="bg-white border border-[#E6E4DC] rounded-xl p-4 sm:p-5 shadow-sm space-y-3 dark:bg-[#1D2320] dark:border-[#323B36]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-medium text-[#2C3B24] dark:text-[#82D0C2]">
          <Clock className="w-4 h-4 text-[#A6843E] dark:text-[#DFB85C]" />
          <span>Linha Histórica dos Achados ({items.length} registros em ordem cronológica)</span>
        </div>
        <span className="text-[11px] font-mono text-[#6B7267] tabular-nums dark:text-[#9AA39C]">
          {formatShortYear(items[0].datingYearSort)} —{' '}
          {formatShortYear(items[items.length - 1].datingYearSort)}
        </span>
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="flex items-stretch gap-2.5 min-w-max">
          {items.map((item) => {
            const active = item.id === selectedId;
            return (
              <button
                key={`tl-${item.id}`}
                type="button"
                onClick={() => onSelect(item)}
                className={`text-left w-48 shrink-0 p-2.5 rounded-lg border transition-colors ${
                  active
                    ? 'bg-[#2C3B24] text-[#F5F5F0] border-[#2C3B24] dark:bg-[#6BC2B2] dark:text-[#131715] dark:border-[#6BC2B2]'
                    : 'bg-[#FAFAF7] text-[#1D2618] border-[#E6E4DC] hover:border-[#A6843E] dark:bg-[#242B27] dark:text-[#F0EDE4] dark:border-[#323B36] dark:hover:border-[#DFB85C]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
                  <span className={active ? 'text-[#E3C988] dark:text-[#131715]' : 'text-[#A6843E] dark:text-[#DFB85C]'}>
                    {formatShortYear(item.datingYearSort)}
                  </span>
                  <span className={active ? 'text-[#D6DBCF] dark:text-[#1F2E2A]' : 'text-[#6B7267] dark:text-[#9AA39C]'}>
                    {item.testament}
                  </span>
                </div>
                <p className="text-xs font-semibold mt-1 line-clamp-2 leading-snug">
                  {item.title}
                </p>
                <p
                  className={`text-[11px] mt-1 truncate ${
                    active ? 'text-[#D6DBCF] dark:text-[#1F2E2A]' : 'text-[#5C6458] dark:text-[#C2C7C0]'
                  }`}
                >
                  {item.regions.join(' · ')}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
