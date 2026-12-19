import { AlertTriangle, BookOpen, GitCompare, Scale } from 'lucide-react';
import type { GenealogyComparisonEntry, GenealogyHostBridge } from './contracts';

interface GenealogyComparisonViewProps {
  comparisons: GenealogyComparisonEntry[];
  hostBridge: GenealogyHostBridge;
}

export function GenealogyComparisonView({
  comparisons,
  hostBridge,
}: GenealogyComparisonViewProps) {
  if (comparisons.length === 0) {
    return (
      <div className="bg-white dark:bg-[#1D2320] border border-[#E6E4DC] dark:border-[#323B36] rounded-xl p-8 text-center text-sm text-[#5C6458] dark:text-[#B5BDB6]">
        Nenhum quadro comparativo disponível para os critérios atuais.
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="bg-white dark:bg-[#1D2320] border border-[#E6E4DC] dark:border-[#323B36] rounded-xl p-5 shadow-sm flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.14em] text-[#A6843E] dark:text-[#DFB85C]">
            <GitCompare className="w-3.5 h-3.5" />
            <span>Comparação Crítica entre Genealogias</span>
          </div>
          <p className="text-sm text-[#5C6458] dark:text-[#B5BDB6] leading-relaxed">
            Confronto estrutural entre listas paralelas, registro de omissões intencionais,
            variações numéricas (TM vs. LXX) e hipóteses interpretativas sem imposição de consenso.
          </p>
        </div>
      </div>

      {comparisons.map((entry) => (
        <article
          id={`genealogias-comparacao-${entry.id}`}
          key={entry.id}
          className="bg-white dark:bg-[#1D2320] border border-[#E6E4DC] dark:border-[#323B36] rounded-xl p-5 sm:p-6 shadow-sm space-y-5"
        >
          <header className="border-b border-[#E6E4DC] dark:border-[#323B36] pb-4 space-y-1">
            <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#A6843E] dark:text-[#DFB85C]">
              {entry.scopeLabel}
            </p>
            <h3 className="font-serif text-2xl text-[#1D2618] dark:text-[#F0EDE4] leading-snug">
              {entry.title}
            </h3>
          </header>

          {/* Colunas paralelas das duas fontes */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-[#FAFAF7] dark:bg-[#242B27] border border-[#E6E4DC] dark:border-[#323B36] space-y-2">
              <h4 className="text-xs font-mono uppercase tracking-[0.12em] text-[#2C3B24] dark:text-[#82D0C2] font-semibold">
                {entry.leftSourceTitle}
              </h4>
              <p className="text-sm text-[#2A3324] dark:text-[#D5DAD2] leading-relaxed">{entry.leftSummary}</p>
            </div>

            <div className="p-4 rounded-xl bg-[#FAFAF7] dark:bg-[#242B27] border border-[#E6E4DC] dark:border-[#323B36] space-y-2">
              <h4 className="text-xs font-mono uppercase tracking-[0.12em] text-[#2C3B24] dark:text-[#82D0C2] font-semibold">
                {entry.rightSourceTitle}
              </h4>
              <p className="text-sm text-[#2A3324] dark:text-[#D5DAD2] leading-relaxed">{entry.rightSummary}</p>
            </div>
          </div>

          {/* Omissões, variantes e divergências */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-[#FAF6EC] dark:bg-[#282215] border border-[#E6D9B8] dark:border-[#594722] space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#7A5D20] dark:text-[#DFB85C]">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>Omissões, variantes e nomes alternativos</span>
              </div>
              <ul className="space-y-1.5 text-xs text-[#4F452E] dark:text-[#EFE4CA] leading-relaxed list-disc pl-4">
                {entry.omissionsAndVariants.map((item, idx) => (
                  <li key={`${entry.id}-ov-${idx}`}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-[#F4F6F2] dark:bg-[#192824] border border-[#D8E0D2] dark:border-[#314A43] space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#2C3B24] dark:text-[#82D0C2]">
                <Scale className="w-3.5 h-3.5 shrink-0 text-[#A6843E] dark:text-[#DFB85C]" />
                <span>Leituras e hipóteses interpretativas</span>
              </div>
              <ul className="space-y-1.5 text-xs text-[#2A3324] dark:text-[#D5DAD2] leading-relaxed list-disc pl-4">
                {entry.interpretiveApproaches.map((item, idx) => (
                  <li key={`${entry.id}-ia-${idx}`}>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Referências bíblicas clicáveis */}
          <footer className="pt-3 border-t border-[#E6E4DC] dark:border-[#323B36] flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#5C6458] dark:text-[#A4ADA6] mr-1">
              Passagens-chave:
            </span>
            {entry.references.map((ref) => (
              <button
                key={`${entry.id}-${ref.bookId}-${ref.chapter}-${ref.verse}`}
                type="button"
                onClick={() =>
                  hostBridge.openVerseInReader({
                    bookId: ref.bookId,
                    bookName: ref.bookName,
                    chapter: ref.chapter,
                    verse: ref.verse,
                    personName: entry.title,
                  })
                }
                title={ref.note}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-[#D8D4C8] dark:border-[#3B453F] bg-[#FAFAF7] dark:bg-[#242B27] text-[#2C3B24] dark:text-[#82D0C2] hover:border-[#2C3B24] dark:hover:border-[#6BC2B2] hover:bg-white dark:hover:bg-[#1D2320] transition-colors cursor-pointer"
              >
                <BookOpen className="w-3 h-3 text-[#A6843E] dark:text-[#DFB85C]" />
                <span>
                  {ref.bookName} {ref.chapter}:{ref.verse}
                </span>
              </button>
            ))}
          </footer>
        </article>
      ))}
    </div>
  );
}
