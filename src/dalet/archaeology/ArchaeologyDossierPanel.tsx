import { BookOpen, Landmark, MapPin, Scale, Sparkles } from 'lucide-react';
import { LazyArtifactImage } from './LazyArtifactImage';
import type {
  ArchaeologyArtifactRecord,
  ArchaeologyEvidenceMarker,
  ArchaeologyHostBridge,
  ArchaeologyRelationDegree,
} from './contracts';

const MARKER_LABELS: Record<ArchaeologyEvidenceMarker, string> = {
  'bem-documentado': 'Bem documentado',
  'identificacao-provavel': 'Identificação provável',
  'interpretacao-debatida': 'Interpretação debatida',
  hipotese: 'Hipótese',
  'evidencia-indireta': 'Evidência indireta',
  'relacao-contextual': 'Relação contextual',
};

interface ArchaeologyDossierPanelProps {
  artifact: ArchaeologyArtifactRecord | null;
  hostBridge: ArchaeologyHostBridge;
}

const RELATION_LABELS: Record<ArchaeologyRelationDegree, string> = {
  direto: 'Relação Direta / Nominal',
  contextual: 'Contexto Histórico-Material',
  convergente: 'Convergência Estratigráfica',
};

export function ArchaeologyDossierPanel({
  artifact,
  hostBridge,
}: ArchaeologyDossierPanelProps) {
  if (!artifact) {
    return (
      <aside className="bg-white border border-[#E6E4DC] rounded-xl p-6 shadow-sm xl:sticky xl:top-6 dark:bg-[#1D2320] dark:border-[#323B36]">
        <div className="flex items-center gap-2 text-[#A6843E] mb-2 dark:text-[#DFB85C]">
          <Landmark className="w-4 h-4" />
          <span className="text-xs font-mono uppercase tracking-[0.14em]">
            Ficha Arqueológica
          </span>
        </div>
        <h3 className="font-serif text-2xl text-[#1D2618] dark:text-[#F0EDE4]">
          Selecione uma descoberta no catálogo
        </h3>
        <p className="text-sm text-[#5C6458] mt-2 leading-relaxed dark:text-[#C2C7C0]">
          Clique em qualquer artefato, inscrição, manuscrito ou sítio na lista ao lado ou
          na linha histórica para abrir sua ficha museológica completa.
        </p>
      </aside>
    );
  }

  return (
    <aside className="bg-white border border-[#E6E4DC] rounded-xl overflow-hidden shadow-sm xl:sticky xl:top-6 dark:bg-[#1D2320] dark:border-[#323B36]">
      <figure className="bg-[#FAFAF7] dark:bg-[#161B18]">
        <LazyArtifactImage artifact={artifact} aspectClassName="aspect-[4/3]" priority />
        <figcaption className="px-5 py-2.5 text-xs text-[#5C6458] border-b border-[#E6E4DC] dark:text-[#C2C7C0] dark:border-[#323B36]">
          <span className="font-serif italic">
            {artifact.catalogCode} — {artifact.imageCaption}
          </span>
          {artifact.imageCredit.status === 'licenciada' ? (
            <span className="mt-1 block not-italic">
              Fotografia: {artifact.imageCredit.autor} · {artifact.imageCredit.licenca} ·{' '}
              {artifact.imageCredit.instituicao}
              {artifact.imageCredit.fonteUrl && (
                <>
                  {' · '}
                  <a
                    href={artifact.imageCredit.fonteUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="underline decoration-[#A6843E] underline-offset-2"
                  >
                    fonte e licença
                  </a>
                </>
              )}
              {artifact.imageCredit.acessadoEm && <> · acessado em {artifact.imageCredit.acessadoEm}</>}
              {artifact.imageCredit.alteracao && <> · {artifact.imageCredit.alteracao}</>}
            </span>
          ) : (
            <span className="mt-1 block not-italic">
              Sem fotografia licenciada neste registro — placa editorial do Dalet, não é foto do achado.
            </span>
          )}
        </figcaption>
      </figure>

      <div className="p-5 sm:p-6 space-y-5">
        {/* Cabeçalho da ficha sem pílulas */}
        <div className="space-y-2 border-b border-[#E6E4DC] pb-4 dark:border-[#323B36]">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C6458] dark:text-[#C2C7C0]">
            <span className="font-mono text-[#A6843E] dark:text-[#DFB85C]">{artifact.catalogCode}</span>
            <span aria-hidden="true">·</span>
            <span>{artifact.categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{artifact.testament === 'AT' ? 'Antigo Testamento' : 'Novo Testamento'}</span>
            <span aria-hidden="true">·</span>
            <span className="font-medium text-[#7A5D20] dark:text-[#DFB85C]">
              {MARKER_LABELS[artifact.evidenceMarker]}
            </span>
          </div>

          <h2 className="font-serif text-2xl sm:text-3xl text-[#1D2618] leading-tight dark:text-[#F0EDE4]">
            {artifact.title}
          </h2>
          {artifact.originalOrTechnicalName && (
            <p className="text-xs font-mono text-[#6B7267] dark:text-[#9AA39C]">
              {artifact.originalOrTechnicalName}
            </p>
          )}
        </div>

        {/* Lista de metadados museológicos (Accession Grid) */}
        <dl className="divide-y divide-[#ECEAE2] text-xs border-y border-[#ECEAE2] dark:divide-[#323B36] dark:border-[#323B36]">
          <div className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
            <dt className="font-medium text-[#5C6458] shrink-0 dark:text-[#9AA39C]">Datação arqueológica</dt>
            <dd className="text-[#1D2618] font-mono tabular-nums sm:text-right dark:text-[#F0EDE4]">
              {artifact.datingLabel}
            </dd>
          </div>
          <div className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
            <dt className="font-medium text-[#5C6458] shrink-0 dark:text-[#9AA39C]">Período</dt>
            <dd className="text-[#1D2618] sm:text-right dark:text-[#F0EDE4]">{artifact.periodLabel}</dd>
          </div>
          <div className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
            <dt className="font-medium text-[#5C6458] shrink-0 dark:text-[#9AA39C]">Local de descoberta</dt>
            <dd className="text-[#1D2618] sm:text-right inline-flex items-start sm:justify-end gap-1 dark:text-[#F0EDE4]">
              <MapPin className="w-3.5 h-3.5 text-[#A6843E] shrink-0 mt-0.5 dark:text-[#DFB85C]" />
              <span>{artifact.discoveryLocation}</span>
            </dd>
          </div>
          <div className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
            <dt className="font-medium text-[#5C6458] shrink-0 dark:text-[#9AA39C]">Museu / Instituição</dt>
            <dd className="text-[#1D2618] sm:text-right dark:text-[#F0EDE4]">{artifact.museumOrInstitution}</dd>
          </div>
          <div className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
            <dt className="font-medium text-[#5C6458] shrink-0 dark:text-[#9AA39C]">Material e dimensões</dt>
            <dd className="text-[#1D2618] sm:text-right dark:text-[#F0EDE4]">{artifact.materialAndDimensions}</dd>
          </div>
          <div className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
            <dt className="font-medium text-[#5C6458] shrink-0 dark:text-[#9AA39C]">Civilizações / Regiões</dt>
            <dd className="text-[#1D2618] sm:text-right dark:text-[#F0EDE4]">{artifact.regions.join(' · ')}</dd>
          </div>
        </dl>

        {/* Descrição do achado */}
        <div className="space-y-1.5">
          <h3 className="text-xs font-mono uppercase tracking-[0.14em] text-[#5C6458] dark:text-[#9AA39C]">
            Informação histórica
          </h3>
          <p className="text-sm text-[#2A3324] leading-relaxed dark:text-[#D5DAD2]">{artifact.description}</p>
        </div>

        {/* Grau de relação com o texto bíblico */}
        <div className="p-3.5 rounded-lg bg-[#FAFAF7] border border-[#E6E4DC] space-y-1 dark:bg-[#242B27] dark:border-[#323B36]">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#2C3B24] dark:text-[#82D0C2]">
            <Scale className="w-3.5 h-3.5 text-[#A6843E] dark:text-[#DFB85C]" />
            <span>Grau de relação: {RELATION_LABELS[artifact.relationDegree]}</span>
          </div>
          <p className="text-xs text-[#5C6458] leading-relaxed dark:text-[#C2C7C0]">
            {artifact.relationDegreeSummary}
          </p>
        </div>

        {/* Separação epistêmica rigorosa */}
        <div className="space-y-3 pt-1">
          <h3 className="text-xs font-mono uppercase tracking-[0.14em] text-[#5C6458] dark:text-[#9AA39C]">
            Distinção Metodológica
          </h3>

          <div className="p-3.5 rounded-lg bg-[#F5F7F3] border border-[#D9E0D3] space-y-1 dark:bg-[#192824] dark:border-[#314A43]">
            <p className="text-xs font-semibold text-[#2C3B24] dark:text-[#82D0C2]">
              01. Evidência arqueológica material
            </p>
            <p className="text-xs text-[#2A3324] leading-relaxed dark:text-[#D0E2DA]">
              {artifact.archaeologicalEvidence}
            </p>
          </div>

          <div className="p-3.5 rounded-lg bg-[#FAF8F3] border border-[#E6DEC8] space-y-1 dark:bg-[#282215] dark:border-[#594722]">
            <p className="text-xs font-semibold text-[#7A5D20] dark:text-[#DFB85C]">
              02. Hipótese acadêmica e debate
            </p>
            <p className="text-xs text-[#4F452E] leading-relaxed dark:text-[#EFE4CA]">
              {artifact.academicHypothesis}
            </p>
          </div>

          <div className="p-3.5 rounded-lg bg-[#F9F9F7] border border-[#E2E0D8] space-y-1 dark:bg-[#242B27] dark:border-[#3A453F]">
            <p className="text-xs font-semibold text-[#4B5246] inline-flex items-center gap-1.5 dark:text-[#C2C7C0]">
              <Sparkles className="w-3 h-3 text-[#8E8A7E] dark:text-[#9AA39C]" />
              03. Interpretação religiosa / teológica
            </p>
            <p className="text-xs text-[#5C6458] leading-relaxed dark:text-[#C2C7C0]">
              {artifact.religiousInterpretation}
            </p>
          </div>
        </div>

        <div className="p-3.5 rounded-lg border border-dashed border-[#C5BEAA] space-y-1 dark:border-[#424E47]">
          <p className="text-xs font-semibold text-[#4B5246] dark:text-[#C2C7C0]">
            Limites da evidência
          </p>
          <p className="text-xs text-[#5C6458] leading-relaxed dark:text-[#C2C7C0]">
            {artifact.evidenceLimits}
          </p>
        </div>

        {/* Passagens bíblicas relacionadas */}
        <div className="space-y-2">
          <h3 className="text-xs font-mono uppercase tracking-[0.14em] text-[#5C6458] dark:text-[#9AA39C]">
            Relação bíblica — passagens relacionadas
          </h3>
          <div className="space-y-2">
            {artifact.biblicalReferences.map((ref) => (
              <div
                key={`${ref.bookId}-${ref.chapter}-${ref.verse}`}
                className="p-2.5 rounded-lg bg-[#FAFAF7] border border-[#E6E4DC] flex items-start justify-between gap-2 dark:bg-[#242B27] dark:border-[#323B36]"
              >
                <div>
                  <p className="text-xs font-semibold text-[#2C3B24] dark:text-[#82D0C2]">
                    {ref.bookName} {ref.chapter}:{ref.verse}
                  </p>
                  <p className="text-xs text-[#5C6458] mt-0.5 leading-relaxed dark:text-[#C2C7C0]">
                    {ref.note}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    hostBridge.openVerseInReader({
                      bookId: ref.bookId,
                      bookName: ref.bookName,
                      chapter: ref.chapter,
                      verse: ref.verse,
                      artifactTitle: artifact.title,
                    })
                  }
                  className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded border border-[#D8D4C8] bg-white text-[#2C3B24] hover:border-[#2C3B24] transition-colors dark:border-[#3A453F] dark:bg-[#1D2320] dark:text-[#6BC2B2] dark:hover:border-[#6BC2B2]"
                >
                  <BookOpen className="w-3 h-3" />
                  Ler
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Referências científicas */}
        <div className="space-y-2 border-t border-[#E6E4DC] pt-4 dark:border-[#323B36]">
          <h3 className="text-xs font-mono uppercase tracking-[0.14em] text-[#5C6458] dark:text-[#9AA39C]">
            Referências Científicas & Acervo
          </h3>
          <ul className="space-y-1.5 text-xs text-[#5C6458] leading-relaxed list-disc pl-4 dark:text-[#C2C7C0]">
            {artifact.scientificReferences.map((citation, idx) => (
              <li key={`cit-${idx}`}>{citation}</li>
            ))}
          </ul>
        </div>
      </div>
    </aside>
  );
}
