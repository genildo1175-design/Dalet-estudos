import type { BiblicalFeastEntry, CalendarHostBridge } from './contracts';

interface FeastDossierPanelProps {
  feast: BiblicalFeastEntry | null;
  hostBridge: CalendarHostBridge;
}

export function FeastDossierPanel({
  feast,
  hostBridge,
}: FeastDossierPanelProps) {
  if (!feast) {
    return (
      <aside className="rounded-xl border border-[#E5E3DC] bg-white p-6 text-center">
        <p className="font-serif text-lg font-semibold text-[#1E241C]">
          Nenhuma solenidade selecionada
        </p>
        <p className="mt-1.5 text-sm text-[#6B6F66]">
          Selecione uma festa no calendário, na linha do tempo ou no índice para abrir sua ficha
          completa.
        </p>
      </aside>
    );
  }

  return (
    <aside
      aria-labelledby="feast-dossier-title"
      className="rounded-xl border border-[#E5E3DC] bg-white xl:sticky xl:top-4"
    >
      {/* Cabeçalho editorial da ficha */}
      <header className="border-b border-[#EFECE4] bg-[#FAF8F2] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-md border border-[#D8D3C4] bg-white px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#2C3B24]">
            {feast.categoryLabel}
          </span>
          <span className="font-mono text-xs font-medium text-[#7A5B1A]">
            {feast.transliteration}
          </span>
        </div>

        <div className="mt-3 flex flex-wrap items-baseline justify-between gap-3">
          <h2
            id="feast-dossier-title"
            className="font-serif text-2xl font-semibold leading-tight text-[#1E241C]"
          >
            {feast.name}
          </h2>
          <span
            dir="rtl"
            className="font-serif text-2xl font-medium text-[#1A524F]"
          >
            {feast.hebrewName}
          </span>
        </div>

        <p className="mt-2 text-sm text-[#4A4E46]">
          <strong className="font-semibold text-[#2C3B24]">Significado:</strong>{' '}
          {feast.meaning}
        </p>

        <div className="mt-3 rounded-lg border border-[#E5E3DC] bg-white px-3 py-2 text-xs text-[#2F332B]">
          <strong className="font-semibold text-[#1A524F]">
            Momento no Calendário Bíblico:
          </strong>{' '}
          {feast.biblicalTiming}
        </div>
      </header>

      {/* Corpo da ficha */}
      <div className="max-h-[calc(100vh-14rem)] space-y-4 overflow-y-auto p-5 text-sm leading-relaxed text-[#383C34]">
        {/* Estação e vínculo agrícola */}
        <section>
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#787B72]">
            Ciclo Agrícola e Estação Natural
          </h3>
          <p className="mt-1">{feast.seasonAndAgriculture}</p>
        </section>

        {/* Contexto histórico */}
        <section className="border-t border-[#EFECE4] pt-3.5">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#787B72]">
            Contexto Histórico
          </h3>
          <p className="mt-1">{feast.historicalContext}</p>
        </section>

        {/* Práticas descritas nas Escrituras */}
        <section className="border-t border-[#EFECE4] pt-3.5">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#787B72]">
            Práticas Descritas nas Escrituras
          </h3>
          <ul className="mt-1.5 space-y-1.5 text-[13px]">
            {feast.scripturalPractices.map((practice) => (
              <li key={practice} className="flex gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-sm bg-[#2C3B24]" />
                <span>{practice}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Relações com outras passagens */}
        <section className="border-t border-[#EFECE4] pt-3.5">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#787B72]">
            Relações com Outras Passagens Bíblicas
          </h3>
          <p className="mt-1">{feast.relatedPassagesSummary}</p>
        </section>

        {/* Referências bíblicas clicáveis */}
        <section className="border-t border-[#EFECE4] pt-3.5">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#787B72]">
            Referências Bíblicas (Abrir no Leitor)
          </h3>
          <div className="mt-2 flex flex-col gap-1.5">
            {feast.references.map((ref) => (
              <button
                key={`${feast.id}-${ref.bookId}-${ref.chapter}-${ref.verse}`}
                type="button"
                onClick={() =>
                  hostBridge.openVerseInReader({
                    bookId: ref.bookId,
                    bookName: ref.bookName,
                    chapter: ref.chapter,
                    verse: ref.verse,
                    feastName: feast.name,
                  })
                }
                className="flex items-center justify-between gap-2 rounded-lg border border-[#E2DFD6] bg-[#FAF9F5] px-3 py-2 text-left text-xs transition-colors hover:border-[#1A524F] hover:bg-[#EEF6F5]"
              >
                <div>
                  <span className="font-semibold text-[#1A524F]">
                    {ref.bookName} {ref.chapter}:{ref.verse}
                  </span>
                  <span className="ml-2 text-[#52564E]">{ref.note}</span>
                </div>
                <span className="shrink-0 font-medium text-[#A6843E]">
                  Ler →
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Interpretações Judaicas vs. Cristãs separadas */}
        <section className="space-y-2.5 border-t border-[#EFECE4] pt-3.5">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#787B72]">
            Leituras &amp; Tradições Interpretativas
          </h3>

          <div className="rounded-lg border border-[#D9E3DF] bg-[#F5F9F8] p-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#1A524F]">
              Interpretação e Prática Judaica
            </p>
            <p className="mt-1 text-[13px] leading-relaxed text-[#2D3836]">
              {feast.jewishInterpretations}
            </p>
          </div>

          <div className="rounded-lg border border-[#E4DEC9] bg-[#FBF9F2] p-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#7A5B1A]">
              Interpretação Teológica Cristã
            </p>
            <p className="mt-1 text-[13px] leading-relaxed text-[#3D392E]">
              {feast.christianInterpretations}
            </p>
          </div>
        </section>

        {/* Divergências e cautela epistêmica */}
        <section className="rounded-lg border border-[#DFD8C5] bg-[#F8F6EF] p-3 text-xs leading-relaxed text-[#4E4A3E]">
          <p className="font-semibold uppercase tracking-[0.08em] text-[#2C3B24]">
            Divergências Históricas &amp; Cautela Metodológica
          </p>
          <p className="mt-1">{feast.divergencesAndNotes}</p>
        </section>
      </div>
    </aside>
  );
}
