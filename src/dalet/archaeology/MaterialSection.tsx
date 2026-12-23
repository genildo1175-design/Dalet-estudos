import { useEffect, useMemo, useState } from 'react';
import { DaletBottomSheet } from '../ui/DaletBottomSheet';
import { filtrarMaterial } from './archaeologyProvider';
import { ARCHAEOLOGY_MATERIAL, MATERIAL_PROXIMAS_LEVAS } from './materialData';
import { MaterialDossierPanel } from './MaterialDossierPanel';
import { GeographyDossierPanel } from './GeographyDossierPanel';
import type {
  ArchaeologyArtifactRecord,
  ArchaeologyGeographyEntity,
  ArchaeologyHostBridge,
  ArchaeologyMaterialEntity,
  ArchaeologyMaterialKindFilter,
  ArchaeologyQueryParams,
} from './contracts';

const KIND_OPTIONS: Array<{ id: ArchaeologyMaterialKindFilter; label: string }> = [
  { id: 'todos', label: 'Todos' },
  { id: 'inscricao', label: 'Inscrições' },
  { id: 'manuscrito', label: 'Manuscritos' },
  { id: 'ceramica', label: 'Cerâmica e ostraca' },
  { id: 'moeda', label: 'Moedas' },
  { id: 'monumento', label: 'Monumentos' },
  { id: 'objeto', label: 'Objetos' },
];

const STORAGE_KEY = 'dalet-arqueologia-material-v1';

interface Props {
  searchQuery: string;
  testament: ArchaeologyQueryParams['testament'];
  region: ArchaeologyQueryParams['region'];
  hostBridge: ArchaeologyHostBridge;
  onSelectArtifact: (artifact: ArchaeologyArtifactRecord) => void;
  compact?: boolean;
  initialEntityId?: string | null;
  destinoRequestNonce?: number;
}

/**
 * Seção Cultura material (Fase 3). Reusa busca e filtros de
 * testamento/região da Fase 1; filtro por categoria salvo no
 * aparelho. Container queries pela largura do painel, sem
 * rolagem horizontal da página.
 */
export function MaterialSection({ searchQuery, testament, region, hostBridge, onSelectArtifact, compact, initialEntityId, destinoRequestNonce }: Props) {
  const [kind, setKind] = useState<ArchaeologyMaterialKindFilter>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw && KIND_OPTIONS.some((o) => o.id === raw)) return raw as ArchaeologyMaterialKindFilter;
    } catch { /* sem armazenamento, abre em Todos */ }
    return 'todos';
  });
  const [selected, setSelected] = useState<ArchaeologyMaterialEntity | null>(null);
  const [place, setPlace] = useState<ArchaeologyGeographyEntity | null>(null);

  useEffect(() => {
    try { window.localStorage.setItem(STORAGE_KEY, kind); } catch { /* idem */ }
  }, [kind]);

  useEffect(() => {
    if (!initialEntityId) return;
    const alvo = ARCHAEOLOGY_MATERIAL.find((e) => e.id === initialEntityId);
    if (alvo) { setKind('todos'); setSelected(alvo); }
  }, [initialEntityId, destinoRequestNonce]);

  const items = useMemo(
    () => filtrarMaterial({ searchQuery, testament, region, kind }),
    [searchQuery, testament, region, kind],
  );
  const total = ARCHAEOLOGY_MATERIAL.length;
  const contar = (k: string) => ARCHAEOLOGY_MATERIAL.filter((e) => e.kind === k).length;

  return (
    <section id="arqueologia-material" className="@container scroll-mt-24 min-w-0 space-y-4">
      <div className="space-y-2">
        <h2 className="font-dalet-display text-2xl font-semibold text-[#1D2618] dark:text-[#F0EDE4]">
          Cultura material
        </h2>
        {!compact && (
          <p className="max-w-3xl text-sm leading-relaxed text-[#5C6458] dark:text-[#C2C7C0]">
            Leva completa da Fase 3: {total} fichas — {contar('inscricao')} inscrições,{' '}
            {contar('manuscrito')} manuscritos, {contar('ceramica')} cerâmicas e ostraca,{' '}
            {contar('moeda')} moedas, {contar('monumento')} monumentos e {contar('objeto')} objetos —
            ligadas aos registros do acervo, aos lugares da geografia e às passagens
            bíblicas. A busca e os filtros acima também valem aqui. {MATERIAL_PROXIMAS_LEVAS}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Categoria de cultura material">
        {KIND_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => setKind(opt.id)}
            className={`shrink-0 whitespace-nowrap rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
              kind === opt.id
                ? 'border-[#2C3B24] bg-[#2C3B24] text-[#F5F5F0] dark:border-[#6BC2B2] dark:bg-[#6BC2B2] dark:text-[#131715]'
                : 'border-[#E0DDD3] bg-[#FAFAF7] text-[#5C6458] hover:border-[#2C3B24]/40 dark:border-[#3A453F] dark:bg-[#242B27] dark:text-[#C2C7C0]'
            }`}
          >
            {opt.label}
          </button>
        ))}
        <span className="text-xs tabular-nums text-[#5C6458] dark:text-[#9AA39C]">
          {items.length} de {total} fichas
        </span>
      </div>

      {items.length === 0 ? (
        <p className="rounded-xl border border-[#E6E4DC] bg-white p-6 text-center text-sm text-[#5C6458] dark:border-[#323B36] dark:bg-[#1D2320] dark:text-[#C2C7C0]">
          Nenhuma ficha de cultura material para a busca e os filtros atuais.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 @lg:grid-cols-2 @4xl:grid-cols-3">
          {items.map((item) => (
            <article
              key={item.id}
              className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-[#E6E4DC] bg-white transition-colors hover:border-[#A6843E] dark:border-[#323B36] dark:bg-[#1D2320] dark:hover:border-[#DFB85C]"
            >
              <button type="button" onClick={() => setSelected(item)} className="flex flex-1 flex-col p-4 text-left">
                <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#A6843E] dark:text-[#DFB85C]">
                  {item.kindLabel} · {item.periodoLabel}
                </span>
                <h3 className="mt-1 font-serif text-xl leading-snug text-[#1D2618] dark:text-[#F0EDE4]">
                  {item.nome}
                </h3>
                <p className="text-xs font-mono tabular-nums text-[#5C6458] dark:text-[#9AA39C]">
                  {item.datacaoLabel} · {item.localDescoberta}
                </p>
                <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#5C6458] dark:text-[#C2C7C0]">
                  {item.resumo}
                </p>
                <span className="mt-auto pt-3 text-[11px] font-medium text-[#2C3B24] dark:text-[#6BC2B2]">
                  Abrir ficha
                </span>
              </button>
            </article>
          ))}
        </div>
      )}

      <DaletBottomSheet
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        size="xl"
        subtitle={selected ? `${selected.kindLabel} · ${selected.datacaoLabel}` : undefined}
        title={selected?.nome}
        ariaLabel="Ficha de cultura material"
        contentClassName="p-4 sm:p-5"
      >
        {selected && (
          <MaterialDossierPanel
            entity={selected}
            hostBridge={hostBridge}
            onSelectMaterial={setSelected}
            onSelectGeography={(e) => { setSelected(null); setPlace(e); }}
            onSelectArtifact={(a) => { setSelected(null); onSelectArtifact(a); }}
          />
        )}
      </DaletBottomSheet>

      <DaletBottomSheet
        isOpen={Boolean(place)}
        onClose={() => setPlace(null)}
        size="xl"
        subtitle={place ? `${place.kindLabel} · ${place.regiaoHistorica}` : undefined}
        title={place?.nome}
        ariaLabel="Ficha de lugar arqueológico"
        contentClassName="p-4 sm:p-5"
      >
        {place && (
          <GeographyDossierPanel
            entity={place}
            hostBridge={hostBridge}
            onSelectEntity={setPlace}
            onSelectArtifact={(a) => { setPlace(null); onSelectArtifact(a); }}
          />
        )}
      </DaletBottomSheet>
    </section>
  );
}
