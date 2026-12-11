import { getRelatedSymbols } from './symbolismProvider';
import type {
  BiblicalSymbolEntry,
  CanonicalStage,
  SymbolismHostBridge,
} from './contracts';

interface SymbolConnectionNetworkProps {
  entry: BiblicalSymbolEntry | null;
  onSelectSymbol: (symbol: BiblicalSymbolEntry) => void;
  hostBridge: SymbolismHostBridge;
}

const CANONICAL_STAGES: CanonicalStage[] = [
  'Pentateuco',
  'Históricos e Poéticos',
  'Profetas',
  'Evangelhos e Atos',
  'Epístolas',
  'Apocalipse',
];

export function SymbolConnectionNetwork({
  entry,
  onSelectSymbol,
  hostBridge,
}: SymbolConnectionNetworkProps) {
  if (!entry) {
    return (
      <section className="rounded-xl border border-[#E5E3DC] bg-white p-8 text-center dark:border-[#323B36] dark:bg-[#1D2320]">
        <p className="font-serif text-lg font-semibold text-[#1E241C] dark:text-[#F0EDE4]">
          Selecione um símbolo ou número para visualizar sua rede de conexões.
        </p>
      </section>
    );
  }

  const relatedSymbols = getRelatedSymbols(entry.relatedIds);

  // Coordenadas em torno do nó central para o grafo SVG
  const centerX = 360;
  const centerY = 165;
  const radiusX = 240;
  const radiusY = 112;

  const relatedNodes = relatedSymbols.map((rel, idx) => {
    const angle =
      relatedSymbols.length === 1
        ? 0
        : -Math.PI / 2 + (idx * 2 * Math.PI) / relatedSymbols.length;
    return {
      symbol: rel,
      x: centerX + Math.cos(angle) * radiusX,
      y: centerY + Math.sin(angle) * radiusY,
    };
  });

  return (
    <div className="space-y-5">
      {/* Grafo interativo de relações temáticas */}
      <section
        aria-labelledby="rede-conexoes-heading"
        className="rounded-xl border border-[#E5E3DC] bg-white p-5 space-y-4 dark:border-[#323B36] dark:bg-[#1D2320]"
      >
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A6843E] dark:text-[#DFB85C]">
              Rede Visual de Conexões
            </p>
            <h2
              id="rede-conexoes-heading"
              className="mt-1 font-serif text-2xl font-semibold text-[#1E241C] dark:text-[#F0EDE4]"
            >
              Relações Temáticas e Tipológicas
            </h2>
          </div>
          <span className="text-xs text-[#6B6F66] dark:text-[#9AA39C]">
            Clique em um nó conectado para navegar entre símbolos relacionados
          </span>
        </div>

        <div className="overflow-x-auto rounded-lg border border-[#DFD9C9] bg-[#FBF9F4] p-2 dark:border-[#3A453F] dark:bg-[#171C19]">
          <svg
            viewBox="0 0 720 330"
            className="mx-auto w-full min-w-[540px] max-w-[720px] select-none"
            role="img"
            aria-label={`Rede de conexões temáticas para ${entry.title}`}
          >
            {/* Arestas ligando o nó central aos nós relacionados e entre paralelos */}
            {relatedNodes.map((node) => (
              <line
                key={`edge-${node.symbol.id}`}
                x1={centerX}
                y1={centerY}
                x2={node.x}
                y2={node.y}
                stroke="var(--dalet-border-strong)"
                strokeWidth="1.5"
                strokeDasharray="5 3"
              />
            ))}

            {/* Nós relacionados */}
            {relatedNodes.map((node) => {
              const shortTitle = node.symbol.categoryLabel.replace(/^\d+\.\s*/, '');
              return (
                <g
                  key={`node-${node.symbol.id}`}
                  onClick={() => onSelectSymbol(node.symbol)}
                  className="cursor-pointer"
                >
                  <rect
                    x={node.x - 84}
                    y={node.y - 24}
                    width="168"
                    height="48"
                    rx="8"
                    fill="var(--dalet-surface)"
                    stroke="var(--dalet-olive)"
                    strokeWidth="1.5"
                  />
                  <text
                    x={node.x}
                    y={node.y - 4}
                    fontSize="11.5"
                    fontWeight="600"
                    fill="var(--dalet-text)"
                    textAnchor="middle"
                  >
                    {shortTitle}
                  </text>
                  <text
                    x={node.x}
                    y={node.y + 13}
                    fontSize="10"
                    fill="var(--dalet-olive)"
                    textAnchor="middle"
                  >
                    Abrir conexão →
                  </text>
                </g>
              );
            })}

            {/* Nó central selecionado */}
            <g>
              <rect
                x={centerX - 108}
                y={centerY - 32}
                width="216"
                height="64"
                rx="10"
                fill="var(--dalet-teal-showcase)"
                stroke="var(--dalet-gold)"
                strokeWidth="2"
              />
              <text
                x={centerX}
                y={centerY - 6}
                fontSize="10"
                fontWeight="600"
                fill="#E4C77B"
                textAnchor="middle"
              >
                {entry.categoryLabel}
              </text>
              <text
                x={centerX}
                y={centerY + 14}
                fontSize="12.5"
                fontWeight="700"
                fill="#F5F5F0"
                textAnchor="middle"
              >
                {entry.title.split('(')[0].trim()}
              </text>
            </g>
          </svg>
        </div>
      </section>

      {/* Trajetória Canônica de Gênesis até Apocalipse */}
      <section
        aria-labelledby="trajetoria-canonica-heading"
        className="rounded-xl border border-[#E5E3DC] bg-white p-5 space-y-4 dark:border-[#323B36] dark:bg-[#1D2320]"
      >
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A6843E] dark:text-[#DFB85C]">
            Arco Bíblico Completo
          </p>
          <h2
            id="trajetoria-canonica-heading"
            className="mt-1 font-serif text-2xl font-semibold text-[#1E241C] dark:text-[#F0EDE4]"
          >
            Ocorrências e Contexto: de Gênesis a Apocalipse
          </h2>
          <p className="mt-1 text-sm text-[#52564E] dark:text-[#C2C7C0]">
            Distribuição progressiva do motivo pelos blocos canônicos, distinguindo uso literal/narrativo de emprego simbólico ou tipológico.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {CANONICAL_STAGES.map((stage, idx) => {
            const stageOccurrences = entry.occurrences.filter(
              (o) => o.stage === stage,
            );
            return (
              <div
                key={stage}
                className="flex flex-col justify-between rounded-xl border border-[#E5E3DC] bg-[#FCFAF6] p-3.5 dark:border-[#323B36] dark:bg-[#242B27]"
              >
                <div>
                  <div className="flex items-center justify-between border-b border-[#ECE8DD] pb-2 dark:border-[#3A453F]">
                    <span className="text-xs font-semibold text-[#2C3B24] dark:text-[#82D0C2]">
                      0{idx + 1}. {stage}
                    </span>
                    <span className="font-mono text-[11px] tabular-nums text-[#787B72] dark:text-[#9AA39C]">
                      {stageOccurrences.length} reg.
                    </span>
                  </div>

                  {stageOccurrences.length > 0 ? (
                    <div className="mt-2.5 space-y-2.5">
                      {stageOccurrences.map((occ) => (
                        <div
                          key={`${stage}-${occ.bookId}-${occ.chapter}-${occ.verse}`}
                          className="rounded-lg border border-[#E5E3DC] bg-white p-2.5 text-xs dark:border-[#323B36] dark:bg-[#1D2320]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                hostBridge.openVerseInReader({
                                  bookId: occ.bookId,
                                  bookName: occ.bookName,
                                  chapter: occ.chapter,
                                  verse: occ.verse,
                                  symbolTitle: entry.title,
                                })
                              }
                              className="font-semibold text-[#1A524F] hover:underline cursor-pointer dark:text-[#6BC2B2]"
                            >
                              {occ.bookName} {occ.chapter}:{occ.verse} →
                            </button>
                          </div>
                          <p className="mt-1 leading-relaxed text-[#383C34] dark:text-[#D5DAD2]">
                            {occ.contextSummary}
                          </p>
                          <p className="mt-1 text-[11px] italic text-[#6B6F66] dark:text-[#9AA39C]">
                            {occ.literalOrSymbolicNote}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-3 text-xs italic text-[#8A8D84] dark:text-[#8A948D]">
                      Sem ocorrência destacada neste bloco na seleção resumida.
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
