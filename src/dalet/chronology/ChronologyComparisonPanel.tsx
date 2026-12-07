import { AlertTriangle, BookOpen, Clock, GitCompare, ShieldCheck } from 'lucide-react';
import type {
  ChronologyCertaintyLevel,
  ChronologyEventRecord,
  ChronologyHostBridge,
} from './contracts';

interface ChronologyComparisonPanelProps {
  event: ChronologyEventRecord | null;
  hostBridge: ChronologyHostBridge;
}

const CERTAINTY_LABELS: Record<ChronologyCertaintyLevel, string> = {
  ancorada_epigrafia: 'Ancorada em sincronismo epigráfico',
  consenso_aproximado: 'Consenso histórico aproximado',
  intervalo_debatido: 'Intervalo cronológico debatido',
  narrativa_pre_datacao: 'Pré-datação arqueológica / cálculo textual variável',
};

export function ChronologyComparisonPanel({
  event,
  hostBridge,
}: ChronologyComparisonPanelProps) {
  if (!event) {
    return (
      <aside className="bg-white border border-[#E6E4DC] rounded-xl p-6 shadow-sm xl:sticky xl:top-6">
        <div className="flex items-center gap-2 text-[#A6843E] mb-2">
          <Clock className="w-4 h-4" />
          <span className="text-xs font-mono uppercase tracking-[0.14em]">
            Comparador Cronológico
          </span>
        </div>
        <h3 className="font-serif text-2xl text-[#1D2618]">
          Selecione um marco na linha do tempo
        </h3>
        <p className="text-sm text-[#5C6458] mt-2 leading-relaxed">
          Escolha qualquer período ou acontecimento para examinar datas estimadas,
          sincronismos históricos, divergências entre tradições textuais e propostas
          acadêmicas comparadas.
        </p>
      </aside>
    );
  }

  const isCertaintyAnchored =
    event.certaintyLevel === 'ancorada_epigrafia' ||
    event.certaintyLevel === 'consenso_aproximado';

  return (
    <aside className="bg-white border border-[#E6E4DC] rounded-xl p-5 sm:p-6 shadow-sm space-y-5 xl:sticky xl:top-6">
      <div className="space-y-2 border-b border-[#E6E4DC] pb-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C6458]">
          <span className="font-mono text-[#A6843E]">{event.code}</span>
          <span aria-hidden="true">·</span>
          <span>{event.eraLabel}</span>
          <span aria-hidden="true">·</span>
          <span>
            {event.testament === 'AT'
              ? 'Antigo Testamento'
              : event.testament === 'NT'
                ? 'Novo Testamento'
                : 'Intertestamentário'}
          </span>
        </div>

        <h2 className="font-serif text-2xl sm:text-3xl text-[#1D2618] leading-tight">
          {event.title}
        </h2>

        <p className="text-xs text-[#5C6458]">
          Personagens centrais:{' '}
          <span className="font-medium text-[#1D2618]">
            {event.keyCharacters.join(', ')}
          </span>
        </p>
      </div>

      {/* Datas estimadas e intervalos históricos */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div className="p-3 rounded-lg bg-[#FAFAF7] border border-[#E6E4DC]">
          <span className="block text-[11px] font-medium text-[#5C6458]">
            Datação estimada
          </span>
          <span className="mt-1 block font-mono text-sm font-semibold text-[#2C3B24] tabular-nums">
            {event.estimatedDateDisplay}
          </span>
        </div>
        <div className="p-3 rounded-lg bg-[#FAFAF7] border border-[#E6E4DC]">
          <span className="block text-[11px] font-medium text-[#5C6458]">
            Intervalo histórico
          </span>
          <span className="mt-1 block text-xs font-medium text-[#1D2618] tabular-nums">
            {event.historicalIntervalDisplay}
          </span>
        </div>
      </div>

      {/* Grau de certeza histórica */}
      <div
        className={`p-3.5 rounded-lg border space-y-1 ${
          isCertaintyAnchored
            ? 'bg-[#F4F7F2] border-[#D8E0D2]'
            : 'bg-[#FAF6EC] border-[#E6D9B8]'
        }`}
      >
        <div className="flex items-center gap-2 text-xs font-semibold text-[#1D2618]">
          {isCertaintyAnchored ? (
            <ShieldCheck className="w-4 h-4 text-[#2C3B24] shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-[#8B6B2B] shrink-0" />
          )}
          <span>{CERTAINTY_LABELS[event.certaintyLevel]}</span>
        </div>
        <p className="text-xs text-[#5C6458] leading-relaxed">{event.certaintyNote}</p>
      </div>

      <p className="text-sm text-[#2A3324] leading-relaxed">{event.summary}</p>

      {/* Divergências cronológicas e propostas comparadas */}
      <div className="space-y-3 pt-1">
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.14em] text-[#5C6458]">
          <GitCompare className="w-3.5 h-3.5 text-[#A6843E]" />
          <span>Comparação de Propostas & Divergências</span>
        </div>

        <p className="text-xs text-[#5C6458] leading-relaxed bg-[#FAFAF7] p-3 rounded-lg border border-[#E6E4DC]">
          {event.divergenceSummary}
        </p>

        <div className="space-y-2">
          {event.proposals.map((proposal, idx) => (
            <div
              key={`prop-${idx}`}
              className="p-3 rounded-lg border border-[#E6E4DC] bg-white space-y-1"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-xs font-semibold text-[#1D2618]">
                  {proposal.systemName}
                </span>
                <span className="text-xs font-mono font-medium text-[#2C3B24] tabular-nums">
                  {proposal.dateEstimate}
                </span>
              </div>
              <p className="text-xs text-[#5C6458] leading-relaxed">
                {proposal.basisNote}
              </p>
            </div>
          ))}
        </div>
      </div>

      {event.externalSynchronism && (
        <div className="p-3 rounded-lg bg-[#FAFAF7] border border-[#E6E4DC] text-xs">
          <span className="font-semibold text-[#2C3B24]">Sincronismo externo: </span>
          <span className="text-[#5C6458]">{event.externalSynchronism}</span>
        </div>
      )}

      {/* Referências bíblicas */}
      <div className="space-y-2 border-t border-[#E6E4DC] pt-4">
        <h3 className="text-xs font-mono uppercase tracking-[0.14em] text-[#5C6458]">
          Referências Bíblicas
        </h3>
        <div className="space-y-2">
          {event.biblicalReferences.map((ref) => (
            <div
              key={`${ref.bookId}-${ref.chapter}-${ref.verse}`}
              className="p-2.5 rounded-lg bg-[#FAFAF7] border border-[#E6E4DC] flex items-start justify-between gap-2"
            >
              <div>
                <p className="text-xs font-semibold text-[#2C3B24]">
                  {ref.bookName} {ref.chapter}:{ref.verse}
                </p>
                <p className="text-xs text-[#5C6458] mt-0.5 leading-relaxed">{ref.note}</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  hostBridge.openVerseInReader({
                    bookId: ref.bookId,
                    bookName: ref.bookName,
                    chapter: ref.chapter,
                    verse: ref.verse,
                    eventTitle: event.title,
                  })
                }
                className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded border border-[#D8D4C8] bg-white text-[#2C3B24] hover:border-[#2C3B24] transition-colors"
              >
                <BookOpen className="w-3 h-3" />
                Ler
              </button>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
