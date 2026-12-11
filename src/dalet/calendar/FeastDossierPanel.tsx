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
      <aside className="rounded-xl border border-[#E5E3DC] dark:border-[#323B36] bg-white dark:bg-[#1D2320] p-6 text-center">
        <p className="font-serif text-lg font-semibold text-[#1E241C] dark:text-[#F0EDE4]">
          Nenhuma solenidade selecionada
        </p>
        <p className="mt-1.5 text-sm text-[#6B6F66] dark:text-[#A4ADA6]">
          Selecione uma festa no calendário, na linha do tempo ou no índice para abrir sua ficha
          completa.
        </p>
      </aside>
    );
  }

  return (
    <aside
      aria-labelledby="feast-dossier-title"
      className="rounded-xl border border-[#E5E3DC] dark:border-[#323B36] bg-white dark:bg-[#1D2320] xl:sticky xl:top-4 overflow-hidden"
    >
      {/* Cabeçalho editorial da ficha */}
      <header className="border-b border-[#EFECE4] dark:border-[#323B36] bg-[#FAF8F2] dark:bg-[#242B27] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-md border border-[#D8D3C4] dark:border-[#3B453F] bg-white dark:bg-[#1D2320] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#2C3B24] dark:text-[#82D0C2]">
            {feast.categoryLabel}
          </span>
          <span className="font-mono text-xs font-medium text-[#7A5B1A] dark:text-[#DFB85C]">
            {feast.transliteration}
          </span>
        </div>

        <div className="mt-3 flex flex-wrap items-baseline justify-between gap-3">
          <h2
            id="feast-dossier-title"
            className="font-serif text-2xl font-semibold leading-tight text-[#1E241C] dark:text-[#F0EDE4]"
          >
            {feast.name}
          </h2>
          <span
            dir="rtl"
            className="font-serif text-2xl font-medium text-[#1A524F] dark:text-[#6BC2B2]"
          >
            {feast.hebrewName}
          </span>
        </div>

        <p className="mt-2 text-sm text-[#4A4E46] dark:text-[#C2C7C0]">
          <strong className="font-semibold text-[#2C3B24] dark:text-[#82D0C2]">Significado:</strong>{' '}
          {feast.meaning}
        </p>

        <div className="mt-3 rounded-lg border border-[#E5E3DC] dark:border-[#323B36] bg-white dark:bg-[#1D2320] px-3 py-2 text-xs text-[#2F332B] dark:text-[#D5DAD2]">
          <strong className="font-semibold text-[#1A524F] dark:text-[#6BC2B2]">
            Momento no Calendário Bíblico:
          </strong>{' '}
          {feast.biblicalTiming}
        </div>
      </header>

      {/* Corpo da ficha */}
      <div className="max-h-[calc(100vh-14rem)] space-y-4 overflow-y-auto p-5 text-sm leading-relaxed text-[#383C34] dark:text-[#D5DAD2]">
        {/* Estação e vínculo agrícola */}
        <section>
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#787B72] dark:text-[#9AA39C]">
            Ciclo Agrícola e Estação Natural
          </h3>
          <p className="mt-1">{feast.seasonAndAgriculture}</p>
        </section>

        {/* Contexto histórico */}
        <section className="border-t border-[#EFECE4] dark:border-[#323B36] pt-3.5">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#787B72] dark:text-[#9AA39C]">
            Contexto Histórico
          </h3>
          <p className="mt-1">{feast.historicalContext}</p>
        </section>

        {/* Práticas descritas nas Escrituras */}
        <section className="border-t border-[#EFECE4] dark:border-[#323B36] pt-3.5">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#787B72] dark:text-[#9AA39C]">
            Práticas Descritas nas Escrituras
          </h3>
          <ul className="mt-1.5 space-y-1.5 text-[13px]">
            {feast.scripturalPractices.map((practice) => (
              <li key={practice} className="flex gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-sm bg-[#2C3B24] dark:bg-[#6BC2B2]" />
                <span>{practice}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Relações com outras passagens */}
        <section className="border-t border-[#EFECE4] dark:border-[#323B36] pt-3.5">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#787B72] dark:text-[#9AA39C]">
            Relações com Outras Passagens Bíblicas
          </h3>
          <p className="mt-1">{feast.relatedPassagesSummary}</p>
        </section>

        {/* Referências bíblicas clicáveis */}
        <section className="border-t border-[#EFECE4] dark:border-[#323B36] pt-3.5">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#787B72] dark:text-[#9AA39C]">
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
                className="flex items-center justify-between gap-2 rounded-lg border border-[#E2DFD6] dark:border-[#323B36] bg-[#FAF9F5] dark:bg-[#242B27] px-3 py-2 text-left text-xs transition-colors hover:border-[#1A524F] dark:hover:border-[#6BC2B2] hover:bg-[#EEF6F5] dark:hover:bg-[#192824]"
              >
                <div>
                  <span className="font-semibold text-[#1A524F] dark:text-[#6BC2B2]">
                    {ref.bookName} {ref.chapter}:{ref.verse}
                  </span>
                  <span className="ml-2 text-[#52564E] dark:text-[#B5BDB6]">{ref.note}</span>
                </div>
                <span className="shrink-0 font-medium text-[#A6843E] dark:text-[#DFB85C]">
                  Ler →
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Interpretações Judaicas vs. Cristãs separadas */}
        <section className="space-y-2.5 border-t border-[#EFECE4] dark:border-[#323B36] pt-3.5">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#787B72] dark:text-[#9AA39C]">
            Leituras &amp; Tradições Interpretativas
          </h3>

          <div className="rounded-lg border border-[#D9E3DF] dark:border-[#314A43] bg-[#F5F9F8] dark:bg-[#192824] p-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#1A524F] dark:text-[#6BC2B2]">
              Interpretação e Prática Judaica
            </p>
            <p className="mt-1 text-[13px] leading-relaxed text-[#2D3836] dark:text-[#D5DAD2]">
              {feast.jewishInterpretations}
            </p>
          </div>

          <div className="rounded-lg border border-[#E4DEC9] dark:border-[#594722] bg-[#FBF9F2] dark:bg-[#282215] p-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#7A5B1A] dark:text-[#DFB85C]">
              Interpretação Teológica Cristã
            </p>
            <p className="mt-1 text-[13px] leading-relaxed text-[#3D392E] dark:text-[#EFE4CA]">
              {feast.christianInterpretations}
            </p>
          </div>
        </section>

        {/* Divergências e cautela epistêmica */}
        <section className="rounded-lg border border-[#DFD8C5] dark:border-[#594722] bg-[#F8F6EF] dark:bg-[#282215] p-3 text-xs leading-relaxed text-[#4E4A3E] dark:text-[#EFE4CA]">
          <p className="font-semibold uppercase tracking-[0.08em] text-[#2C3B24] dark:text-[#DFB85C]">
            Divergências Históricas &amp; Cautela Metodológica
          </p>
          <p className="mt-1">{feast.divergencesAndNotes}</p>
        </section>
      </div>
    </aside>
  );
}
