import { useState } from 'react';
import type { SanctuaryElementEntry, TabernacleHostBridge } from './contracts';
import { useDaletWindowMode } from '../ui/DaletBottomSheet';

interface SanctuaryElementDossierPanelProps {
  element: SanctuaryElementEntry | null;
  hostBridge: TabernacleHostBridge;
}

export function SanctuaryElementDossierPanel({
  element,
  hostBridge,
}: SanctuaryElementDossierPanelProps) {
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);
  // Na janela da web (popup/gaveta/tela cheia) quem rola é o corpo
  // da casca: a altura com rolagem própria abaixo (100vh menos
  // 13rem, mais o cabeçalho da ficha) passa do corpo do popup e
  // viraria segunda rolagem dentro dele, e o sticky do `xl:` era
  // para coluna fixa da página. No celular fica como hoje.
  const { isWeb } = useDaletWindowMode();

  if (!element) {
    return (
      <aside className="rounded-xl border border-[#E5E3DC] bg-white p-6 text-center dark:border-[#323B36] dark:bg-[#1D2320]">
        <p className="font-serif text-lg font-semibold text-[#1E241C] dark:text-[#F0EDE4]">
          Nenhum elemento selecionado
        </p>
        <p className="mt-1.5 text-sm text-[#6B6F66] dark:text-[#9AA39C]">
          Clique em qualquer ambiente ou objeto na planta interativa ou no catálogo para abrir sua
          ficha explicativa.
        </p>
      </aside>
    );
  }

  const showImage =
    Boolean(element.didacticImageUrl) &&
    failedImageUrl !== element.didacticImageUrl;

  return (
    <aside
      aria-labelledby="element-dossier-title"
      className={`rounded-xl border border-[#E5E3DC] bg-white ${
        isWeb ? '' : 'xl:sticky xl:top-4'
      } dark:border-[#323B36] dark:bg-[#1D2320]`}
    >
      {/* Cabeçalho editorial sem pílulas estáticas */}
      <header className="border-b border-[#EFECE4] bg-[#FAF8F2] p-5 dark:border-[#323B36] dark:bg-[#242B27]">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#6E7669] dark:text-[#9AA39C]">
          <span className="font-mono font-semibold tabular-nums text-[#2C3B24] dark:text-[#82D0C2]">
            {String(element.orderNumber).padStart(2, '0')}
          </span>
          <span aria-hidden="true">·</span>
          <span>{element.categoryLabel}</span>
          <span aria-hidden="true">·</span>
          <span>{element.zoneLabel}</span>
        </div>

        <div className="mt-2.5 flex flex-wrap items-baseline justify-between gap-3">
          <h2
            id="element-dossier-title"
            className="font-serif text-2xl font-semibold leading-tight text-[#1E241C] dark:text-[#F0EDE4]"
          >
            {element.name}
          </h2>
          <span dir="rtl" className="font-serif text-xl font-medium text-[#1A524F] dark:text-[#6BC2B2]">
            {element.hebrewTerm}
          </span>
        </div>

        <p className="mt-1 font-mono text-xs text-[#7A5B1A] dark:text-[#DFB85C]">
          {element.transliteration}
        </p>
      </header>

      <div
        className={`space-y-4 p-5 text-sm leading-relaxed text-[#383C34] dark:text-[#D5DAD2] ${
          isWeb ? '' : 'max-h-[calc(100vh-13rem)] overflow-y-auto'
        }`}
      >
        {/* Ilustração didática sob demanda com aviso epistêmico obrigatório */}
        {element.didacticImageUrl && (
          <figure className="overflow-hidden rounded-lg border border-[#E5E3DC] bg-[#F7F4EC] dark:border-[#323B36] dark:bg-[#161B18]">
            {showImage ? (
              <img
                src={element.didacticImageUrl}
                alt={element.didacticImageCaption ?? `Reconstrução didática de ${element.name}`}
                loading="lazy"
                decoding="async"
                width={960}
                height={600}
                referrerPolicy="no-referrer"
                onError={() => setFailedImageUrl(element.didacticImageUrl ?? null)}
                className="aspect-[16/10] w-full object-cover"
              />
            ) : (
              <div className="flex aspect-[16/10] w-full flex-col items-center justify-center bg-[#EFECE4] p-4 text-center text-xs text-[#52564E] dark:bg-[#242B27] dark:text-[#C2C7C0]">
                <span className="font-serif text-base font-semibold text-[#2C3B24] dark:text-[#82D0C2]">
                  {element.name}
                </span>
                <span className="mt-1">Diagrama didático indisponível no momento.</span>
              </div>
            )}
            <figcaption className="border-t border-[#E5E3DC] bg-[#FAF8F2] px-3 py-2 text-[11px] leading-snug text-[#5D5748] dark:border-[#323B36] dark:bg-[#242B27] dark:text-[#C2C7C0]">
              <strong className="font-semibold text-[#7A5B1A] dark:text-[#DFB85C]">
                Reconstrução didática hipotética:
              </strong>{' '}
              {element.didacticImageCaption ??
                'Representação visual conceitual para fins de estudo; não constitui registro arqueológico direto.'}
            </figcaption>
          </figure>
        )}

        {/* Medidas bíblicas */}
        <section className="space-y-1">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#787B72] dark:text-[#9AA39C]">
            Medidas Bíblicas e Escala
          </h3>
          <p className="font-medium tabular-nums text-[#1E241C] dark:text-[#F0EDE4]">
            {element.biblicalDimensions}
          </p>
          <p className="text-xs tabular-nums text-[#5D6158] dark:text-[#9AA39C]">
            Equivalência aproximada: {element.metricApprox} (variação histórica do côvado entre ~45 cm
            padrão e ~52,5 cm real).
          </p>
        </section>

        {/* Materiais utilizados */}
        <section className="border-t border-[#EFECE4] pt-3.5 dark:border-[#323B36]">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#787B72] dark:text-[#9AA39C]">
            Materiais Utilizados
          </h3>
          <ul className="mt-1.5 space-y-1.5 text-[13px]">
            {element.materials.map((mat) => (
              <li key={mat} className="flex gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-sm bg-[#A6843E] dark:bg-[#DFB85C]" />
                <span>{mat}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Função litúrgica */}
        <section className="border-t border-[#EFECE4] pt-3.5 dark:border-[#323B36]">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#787B72] dark:text-[#9AA39C]">
            Função no Culto Bíblico
          </h3>
          <p className="mt-1">{element.liturgicalFunction}</p>
        </section>

        {/* Distinção Epistêmica: Textual vs. Histórico/Arqueológico vs. Hipotético */}
        <section className="space-y-2.5 border-t border-[#EFECE4] pt-3.5 dark:border-[#323B36]">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#787B72] dark:text-[#9AA39C]">
            Diferenciação Documental &amp; Epistêmica
          </h3>

          <div className="rounded-lg border border-[#D4DFD1] bg-[#F4F8F2] p-3 dark:border-[#314A43] dark:bg-[#192824]">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#2C3B24] dark:text-[#82D0C2]">
              Dados Textuais Bíblicos
            </p>
            <p className="mt-1 text-[13px] leading-relaxed text-[#2D342A] dark:text-[#D0E2DA]">
              {element.textualData}
            </p>
          </div>

          <div className="rounded-lg border border-[#D4E0DE] bg-[#F3F8F7] p-3 dark:border-[#2F4E4B] dark:bg-[#182928]">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#1A524F] dark:text-[#6BC2B2]">
              Fontes Históricas e Arqueologia
            </p>
            <p className="mt-1 text-[13px] leading-relaxed text-[#2C3836] dark:text-[#CDE0DD]">
              {element.archaeologicalAndHistoricalContext}
            </p>
          </div>

          <div className="rounded-lg border border-[#E4DEC9] bg-[#FBF8F0] p-3 dark:border-[#594722] dark:bg-[#282215]">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#7A5B1A] dark:text-[#DFB85C]">
              Reconstruções Hipotéticas (Não Arqueológicas)
            </p>
            <p className="mt-1 text-[13px] leading-relaxed text-[#464133] dark:text-[#EFE4CA]">
              {element.hypotheticalReconstructions}
            </p>
          </div>
        </section>

        {/* Referências bíblicas clicáveis */}
        <section className="border-t border-[#EFECE4] pt-3.5 dark:border-[#323B36]">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#787B72] dark:text-[#9AA39C]">
            Referências Bíblicas (Abrir no Leitor)
          </h3>
          <div className="mt-2 flex flex-col gap-1.5">
            {element.references.map((ref) => (
              <button
                key={`${element.id}-${ref.bookId}-${ref.chapter}-${ref.verse}`}
                type="button"
                onClick={() =>
                  hostBridge.openVerseInReader({
                    bookId: ref.bookId,
                    bookName: ref.bookName,
                    chapter: ref.chapter,
                    verse: ref.verse,
                    elementName: element.name,
                  })
                }
                className="flex items-center justify-between gap-2 rounded-lg border border-[#E2DFD6] bg-[#FAF9F5] px-3 py-2 text-left text-xs transition-colors hover:border-[#1A524F] hover:bg-[#EEF6F5] cursor-pointer dark:border-[#323B36] dark:bg-[#242B27] dark:hover:border-[#6BC2B2] dark:hover:bg-[#1D312D]"
              >
                <div>
                  <span className="font-semibold text-[#1A524F] dark:text-[#6BC2B2]">
                    {ref.bookName} {ref.chapter}:{ref.verse}
                  </span>
                  <span className="ml-2 text-[#52564E] dark:text-[#C2C7C0]">{ref.note}</span>
                </div>
                <span className="shrink-0 font-medium text-[#A6843E] dark:text-[#DFB85C]">
                  Ler →
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>
    </aside>
  );
}
