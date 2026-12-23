import { BookOpen, Landmark, Scale } from 'lucide-react';
import { ARCHAEOLOGY_CATALOG } from './archaeologyData';
import { ARCHAEOLOGY_GEOGRAPHY } from './geographyData';
import { ARCHAEOLOGY_MATERIAL } from './materialData';
import type {
  ArchaeologyArtifactRecord,
  ArchaeologyEvidenceMarker,
  ArchaeologyGeographyEntity,
  ArchaeologyHostBridge,
  ArchaeologyMaterialEntity,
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
  entity: ArchaeologyMaterialEntity;
  hostBridge: ArchaeologyHostBridge;
  onSelectMaterial: (entity: ArchaeologyMaterialEntity) => void;
  onSelectGeography: (entity: ArchaeologyGeographyEntity) => void;
  onSelectArtifact: (artifact: ArchaeologyArtifactRecord) => void;
}

/** Ficha completa de cultura material (Fase 3), mesmo padrão editorial das Fases 1-2. */
export function MaterialDossierPanel({ entity, hostBridge, onSelectMaterial, onSelectGeography, onSelectArtifact }: Props) {
  const artifacts = entity.artifactIds
    .map((id) => ARCHAEOLOGY_CATALOG.find((a) => a.id === id))
    .filter((a): a is ArchaeologyArtifactRecord => Boolean(a));
  const places = entity.geographyIds
    .map((id) => ARCHAEOLOGY_GEOGRAPHY.find((e) => e.id === id))
    .filter((e): e is ArchaeologyGeographyEntity => Boolean(e));
  const related = entity.relatedMaterialIds
    .map((id) => ARCHAEOLOGY_MATERIAL.find((e) => e.id === id))
    .filter((e): e is ArchaeologyMaterialEntity => Boolean(e));

  return (
    <article className="@container min-w-0 space-y-4">
      <div className="rounded-xl border border-[#E6E4DC] bg-[#FAFAF7] px-4 py-6 text-center dark:border-[#323B36] dark:bg-[#161B18]">
        <Landmark className="mx-auto h-6 w-6 text-[#A6843E] dark:text-[#DFB85C]" />
        <p className="mt-2 text-xs font-medium text-[#5C6458] dark:text-[#C2C7C0]">
          Sem fotografia licenciada nesta ficha — placa editorial, sem ilustração
          gerada apresentada como foto do achado. Reconstrução ilustrativa gerada
          por IA, quando houver, virá identificada e nunca como fotografia de
          achado arqueológico original.
        </p>
      </div>

      <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-[#E6E4DC] bg-[#E6E4DC] dark:border-[#323B36] dark:bg-[#323B36] @md:grid-cols-2">
        {[
          ['Categoria', entity.kindLabel],
          ['Nome técnico', entity.nomeTecnico],
          ['Datação', entity.datacaoLabel],
          ['Período', entity.periodoLabel],
          ['Local de descoberta', entity.localDescoberta],
          ['Conservação atual', entity.conservacao],
          ['Material', entity.material],
          ['Segurança da afirmação', MARKER_LABELS[entity.evidenceMarker]],
        ].map(([rotulo, valor]) => (
          <div key={rotulo} className="bg-white px-4 py-2.5 dark:bg-[#1D2320]">
            <dt className="text-[11px] uppercase tracking-[0.12em] text-[#5C6458] dark:text-[#9AA39C]">{rotulo}</dt>
            <dd className="text-sm text-[#1D2618] dark:text-[#F0EDE4]">{valor}</dd>
          </div>
        ))}
      </dl>

      {[
        ['Evidência material', entity.evidencia],
        ['Informação histórica', entity.historia],
        ['Relação bíblica', entity.relacaoBiblica],
        ['Interpretação acadêmica e hipótese', entity.interpretacao],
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
            Registros do acervo ligados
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

      {places.length > 0 && (
        <section className="space-y-2">
          <h3 className="text-xs font-mono uppercase tracking-[0.14em] text-[#5C6458] dark:text-[#9AA39C]">
            Lugares ligados
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {places.map((e) => (
              <button key={e.id} type="button" onClick={() => onSelectGeography(e)}
                className="rounded-md border border-[#E0DDD3] bg-white px-2.5 py-1 text-xs font-medium text-[#2C3B24] hover:border-[#A6843E] dark:border-[#3A453F] dark:bg-[#242B27] dark:text-[#F0EDE4]">
                {e.nome} · {e.kindLabel}
              </button>
            ))}
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="space-y-2">
          <h3 className="text-xs font-mono uppercase tracking-[0.14em] text-[#5C6458] dark:text-[#9AA39C]">
            Cultura material ligada
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {related.map((e) => (
              <button key={e.id} type="button" onClick={() => onSelectMaterial(e)}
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
