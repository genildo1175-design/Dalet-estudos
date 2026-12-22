import { BookOpen, Landmark, MapPin, Scale } from 'lucide-react';
import { ARCHAEOLOGY_CATALOG } from './archaeologyData';
import { ARCHAEOLOGY_GEOGRAPHY } from './geographyData';
import type {
  ArchaeologyArtifactRecord,
  ArchaeologyEvidenceMarker,
  ArchaeologyGeographyEntity,
  ArchaeologyHostBridge,
} from './contracts';

const MARKER_LABELS: Record<ArchaeologyEvidenceMarker, string> = {
  'bem-documentado': 'Bem documentado',
  'identificacao-provavel': 'Identificação provável',
  'interpretacao-debatida': 'Interpretação debatida',
  hipotese: 'Hipótese',
  'evidencia-indireta': 'Evidência indireta',
  'relacao-contextual': 'Relação contextual',
};

interface Props {
  entity: ArchaeologyGeographyEntity;
  hostBridge: ArchaeologyHostBridge;
  onSelectEntity: (entity: ArchaeologyGeographyEntity) => void;
  onSelectArtifact: (artifact: ArchaeologyArtifactRecord) => void;
}

/** Ficha completa de região/cidade/sítio (Fase 2), mesmo padrão editorial da Fase 1. */
export function GeographyDossierPanel({ entity, hostBridge, onSelectEntity, onSelectArtifact }: Props) {
  const artifacts = entity.artifactIds
    .map((id) => ARCHAEOLOGY_CATALOG.find((a) => a.id === id))
    .filter((a): a is ArchaeologyArtifactRecord => Boolean(a));
  const related = entity.relatedEntityIds
    .map((id) => ARCHAEOLOGY_GEOGRAPHY.find((e) => e.id === id))
    .filter((e): e is ArchaeologyGeographyEntity => Boolean(e));

  return (
    <article className="@container min-w-0 space-y-4">
      <div className="rounded-xl border border-[#E6E4DC] bg-[#FAFAF7] px-4 py-6 text-center dark:border-[#323B36] dark:bg-[#161B18]">
        <Landmark className="mx-auto h-6 w-6 text-[#A6843E] dark:text-[#DFB85C]" />
        <p className="mt-2 text-xs font-medium text-[#5C6458] dark:text-[#C2C7C0]">
          Sem fotografia licenciada nesta ficha — placa editorial, sem ilustração
          gerada apresentada como foto do lugar.
        </p>
      </div>

      <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-[#E6E4DC] bg-[#E6E4DC] dark:border-[#323B36] dark:bg-[#323B36] @md:grid-cols-2">
        {[
          ['Nome bíblico', entity.nome],
          ['Nome histórico', entity.nomeHistorico],
          ['Nome atual', entity.nomeAtual],
          ['País atual', entity.paisAtual],
          ['Região histórica', entity.regiaoHistorica],
          ['Período', entity.periodoLabel],
          ['Segurança da identificação', MARKER_LABELS[entity.evidenceMarker]],
          ['Coordenada', entity.coordinate
            ? `${entity.coordinate.lat}, ${entity.coordinate.lon} · ${entity.coordinate.fonte}`
            : 'Sem ponto único nesta leva (região ou sítio sem coordenada própria conferida)'],
        ].map(([rotulo, valor]) => (
          <div key={rotulo} className="bg-white px-4 py-2.5 dark:bg-[#1D2320]">
            <dt className="text-[11px] uppercase tracking-[0.12em] text-[#5C6458] dark:text-[#9AA39C]">{rotulo}</dt>
            <dd className="text-sm text-[#1D2618] dark:text-[#F0EDE4]">{valor}</dd>
          </div>
        ))}
      </dl>

      {entity.atlasDestino && hostBridge.openInAtlas && (
        <button
          type="button"
          onClick={() => hostBridge.openInAtlas?.(entity.atlasDestino!)}
          className="inline-flex items-center gap-1.5 rounded-md border border-[#2C3B24] px-3 py-1.5 text-xs font-medium text-[#2C3B24] hover:bg-[#2C3B24] hover:text-[#F5F5F0] dark:border-[#6BC2B2] dark:text-[#82D0C2] dark:hover:bg-[#6BC2B2] dark:hover:text-[#131715]"
        >
          <MapPin className="h-3.5 w-3.5" /> Ver no Atlas
        </button>
      )}

      {[
        ['História', entity.historia],
        ['Arqueologia — escavações e achados', entity.arqueologia],
        ['Relação bíblica', entity.relacaoBiblica],
      ].map(([titulo, texto]) => (
        <section key={titulo} className="space-y-1.5">
          <h3 className="text-xs font-mono uppercase tracking-[0.14em] text-[#5C6458] dark:text-[#9AA39C]">{titulo}</h3>
          <p className="text-sm leading-relaxed text-[#2C3B24] dark:text-[#E6E4DC]">{texto}</p>
        </section>
      ))}

      <section className="space-y-2">
        <h3 className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-[0.14em] text-[#5C6458] dark:text-[#9AA39C]">
          <BookOpen className="h-3.5 w-3.5" /> Passagens relacionadas
        </h3>
        <ul className="space-y-1.5">
          {entity.biblicalReferences.map((ref) => (
            <li key={`${ref.bookId}-${ref.chapter}-${ref.verse}`}>
              <button
                type="button"
                onClick={() => hostBridge.openVerseInReader({
                  bookId: ref.bookId, bookName: ref.bookName,
                  chapter: ref.chapter, verse: ref.verse, artifactTitle: entity.nome,
                })}
                className="text-left text-sm font-medium text-[#2C3B24] underline decoration-[#A6843E] underline-offset-2 dark:text-[#82D0C2]"
              >
                {ref.bookName} {ref.chapter}:{ref.verse}
              </button>
              <span className="text-sm text-[#5C6458] dark:text-[#C2C7C0]"> — {ref.note}</span>
            </li>
          ))}
        </ul>
      </section>

      {artifacts.length > 0 && (
        <section className="space-y-2">
          <h3 className="text-xs font-mono uppercase tracking-[0.14em] text-[#5C6458] dark:text-[#9AA39C]">
            Registros do acervo ligados a este lugar
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {artifacts.map((a) => (
              <button key={a.id} type="button" onClick={() => onSelectArtifact(a)}
                className="rounded-md border border-[#E0DDD3] bg-white px-2.5 py-1 text-xs font-medium text-[#2C3B24] hover:border-[#A6843E] dark:border-[#3A453F] dark:bg-[#242B27] dark:text-[#F0EDE4]">
                {a.title}
              </button>
            ))}
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="space-y-2">
          <h3 className="text-xs font-mono uppercase tracking-[0.14em] text-[#5C6458] dark:text-[#9AA39C]">
            Lugares ligados
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {related.map((e) => (
              <button key={e.id} type="button" onClick={() => onSelectEntity(e)}
                className="rounded-md border border-[#E0DDD3] bg-white px-2.5 py-1 text-xs font-medium text-[#2C3B24] hover:border-[#A6843E] dark:border-[#3A453F] dark:bg-[#242B27] dark:text-[#F0EDE4]">
                {e.nome} · {e.kindLabel}
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="space-y-1.5 rounded-xl border border-[#E6E4DC] bg-[#FAFAF7] p-4 dark:border-[#323B36] dark:bg-[#161B18]">
        <h3 className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-[0.14em] text-[#5C6458] dark:text-[#9AA39C]">
          <Scale className="h-3.5 w-3.5" /> Limites da evidência
        </h3>
        <p className="text-sm leading-relaxed text-[#2C3B24] dark:text-[#E6E4DC]">{entity.evidenceLimits}</p>
      </section>

      <section className="space-y-1.5">
        <h3 className="text-xs font-mono uppercase tracking-[0.14em] text-[#5C6458] dark:text-[#9AA39C]">
          Bibliografia verificável
        </h3>
        <ul className="list-disc space-y-1 pl-5 text-sm text-[#5C6458] dark:text-[#C2C7C0]">
          {entity.scientificReferences.map((ref) => <li key={ref}>{ref}</li>)}
        </ul>
      </section>
    </article>
  );
}
