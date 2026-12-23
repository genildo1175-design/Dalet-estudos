import { useEffect, useMemo, useState } from 'react';
import { DaletBottomSheet } from '../ui/DaletBottomSheet';
import { filtrarContexto } from './archaeologyProvider';
import { ARCHAEOLOGY_CONTEXT, CONTEXTO_PROXIMAS_LEVAS } from './contextData';
import { CONTEXT_IMAGES } from './contextImages';
import { ContextDossierPanel } from './ContextDossierPanel';
import { GeographyDossierPanel } from './GeographyDossierPanel';
import { MaterialDossierPanel } from './MaterialDossierPanel';
import type {
  ArchaeologyArtifactRecord,
  ArchaeologyContextEntity,
  ArchaeologyContextKindFilter,
  ArchaeologyGeographyEntity,
  ArchaeologyHostBridge,
  ArchaeologyMaterialEntity,
  ArchaeologyQueryParams,
} from './contracts';

const KIND_OPTIONS: Array<{ id: ArchaeologyContextKindFilter; label: string }> = [
  { id: 'todos', label: 'Todos' },
  { id: 'povo', label: 'Povos' },
  { id: 'imperio', label: 'Impérios' },
  { id: 'personagem', label: 'Personagens' },
  { id: 'evento', label: 'Cronologia e eventos' },
];

const STORAGE_KEY = 'dalet-arqueologia-contexto-v1';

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
 * Seção Contexto histórico (Fase 4). Reusa busca e filtros de
 * testamento/região da Fase 1; filtro por categoria salvo no
 * aparelho; cartões em ordem cronológica com imagem padrão da
 * aplicação. Container queries pela largura do painel, sem
 * rolagem horizontal da página.
 */
export function ContextSection({ searchQuery, testament, region, hostBridge, onSelectArtifact, compact, initialEntityId, destinoRequestNonce }: Props) {
  const [kind, setKind] = useState<ArchaeologyContextKindFilter>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw && KIND_OPTIONS.some((o) => o.id === raw)) return raw as ArchaeologyContextKindFilter;
    } catch { /* sem armazenamento, abre em Todos */ }
    return 'todos';
  });
  const [selected, setSelected] = useState<ArchaeologyContextEntity | null>(null);
  const [place, setPlace] = useState<ArchaeologyGeographyEntity | null>(null);
  const [material, setMaterial] = useState<ArchaeologyMaterialEntity | null>(null);

  useEffect(() => {
    try { window.localStorage.setItem(STORAGE_KEY, kind); } catch { /* idem */ }
  }, [kind]);

  useEffect(() => {
    if (!initialEntityId) return;
    const alvo = ARCHAEOLOGY_CONTEXT.find((e) => e.id === initialEntityId);
    if (alvo) { setKind('todos'); setSelected(alvo); }
  }, [initialEntityId, destinoRequestNonce]);

  const items = useMemo(
    () => filtrarContexto({ searchQuery, testament, region, kind }),
    [searchQuery, testament, region, kind],
  );
  const total = ARCHAEOLOGY_CONTEXT.length;
  const contar = (k: string) => ARCHAEOLOGY_CONTEXT.filter((e) => e.kind === k).length;

  return (
    <section id="arqueologia-contexto" className="@container scroll-mt-24 min-w-0 space-y-4">
      <div className="space-y-2">
        <h2 className="font-dalet-display text-2xl font-semibold text-[#1D2618] dark:text-[#F0EDE4]">
          Contexto histórico
        </h2>
        {!compact && (
          <p className="max-w-3xl text-[15px] leading-relaxed text-[#3E463B] dark:text-[#C2C7C0]">
            Leva completa da Fase 4: {total} fichas — {contar('povo')} povos,{' '}
            {contar('imperio')} impérios, {contar('personagem')} personagens com
            evidência externa e {contar('evento')} eventos de cronologia — ligadas
            aos registros do acervo, aos lugares, à cultura material e às
            passagens bíblicas, sem repetir Povos, Personagens e Linha do Tempo:
            aqui a evidência externa fica separada do texto bíblico. A busca e
            os filtros acima também valem aqui. {CONTEXTO_PROXIMAS_LEVAS}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Categoria de contexto histórico">
        {KIND_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => setKind(opt.id)}
            className={`shrink-0 whitespace-nowrap rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
              kind === opt.id
                ? 'border-[#2C3B24] bg-[#2C3B24] text-[#F5F5F0] dark:border-[#6BC2B2] dark:bg-[#6BC2B2] dark:text-[#131715]'
                : 'border-[#E0DDD3] bg-[#FAFAF7] text-[#3E463B] hover:border-[#2C3B24]/40 dark:border-[#3A453F] dark:bg-[#242B27] dark:text-[#C2C7C0]'
            }`}
          >
            {opt.label}
          </button>
        ))}
        <span className="text-xs tabular-nums text-[#3E463B] dark:text-[#9AA39C]">
          {items.length} de {total} fichas
        </span>
      </div>

      {items.length === 0 ? (
        <p className="rounded-xl border border-[#E6E4DC] bg-white p-6 text-center text-sm text-[#3E463B] dark:border-[#323B36] dark:bg-[#1D2320] dark:text-[#C2C7C0]">
          Nenhuma ficha de contexto histórico para a busca e os filtros atuais.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 @lg:grid-cols-2 @4xl:grid-cols-3">
          {items.map((item) => {
            const imagem = CONTEXT_IMAGES[item.imagemPadrao];
            return (
              <article
                key={item.id}
                className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-[#E6E4DC] bg-white transition-colors hover:border-[#A6843E] dark:border-[#323B36] dark:bg-[#1D2320] dark:hover:border-[#DFB85C]"
              >
                <button type="button" onClick={() => setSelected(item)} className="flex flex-1 flex-col text-left">
                  {imagem && (
                    <img src={imagem.src} alt={imagem.alt} loading="lazy" className="h-36 w-full object-cover" />
                  )}
                  <span className="flex flex-1 flex-col p-4">
                    <span className="text-[11px] font-mono font-medium uppercase tracking-[0.14em] text-[#7A5E22] dark:text-[#DFB85C]">
                      {item.kindLabel} · {item.periodoLabel}
                    </span>
                    <span className="mt-1 font-serif text-xl font-semibold leading-snug text-[#1D2618] dark:text-[#F0EDE4]">
                      {item.nome}
                    </span>
                    <span className="text-xs font-mono font-medium tabular-nums text-[#3E463B] dark:text-[#9AA39C]">
                      {item.datacaoLabel} · {item.territorio}
                    </span>
                    <span className="mt-2 line-clamp-3 text-[13px] leading-relaxed text-[#3E463B] dark:text-[#C2C7C0]">
                      {item.resumo}
                    </span>
                    <span className="mt-auto pt-3 text-[11px] font-medium text-[#2C3B24] dark:text-[#6BC2B2]">
                      Abrir ficha
                    </span>
                  </span>
                </button>
              </article>
            );
          })}
        </div>
      )}

      <DaletBottomSheet
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        size="xl"
        subtitle={selected ? `${selected.kindLabel} · ${selected.datacaoLabel}` : undefined}
        title={selected?.nome}
        ariaLabel="Ficha de contexto histórico"
        contentClassName="p-4 sm:p-5"
      >
        {selected && (
          <ContextDossierPanel
            entity={selected}
            hostBridge={hostBridge}
            onSelectContext={setSelected}
            onSelectGeography={(e) => { setSelected(null); setPlace(e); }}
            onSelectMaterial={(e) => { setSelected(null); setMaterial(e); }}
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

      <DaletBottomSheet
        isOpen={Boolean(material)}
        onClose={() => setMaterial(null)}
        size="xl"
        subtitle={material ? `${material.kindLabel} · ${material.datacaoLabel}` : undefined}
        title={material?.nome}
        ariaLabel="Ficha de cultura material"
        contentClassName="p-4 sm:p-5"
      >
        {material && (
          <MaterialDossierPanel
            entity={material}
            hostBridge={hostBridge}
            onSelectMaterial={setMaterial}
            onSelectGeography={(e) => { setMaterial(null); setPlace(e); }}
            onSelectArtifact={(a) => { setMaterial(null); onSelectArtifact(a); }}
          />
        )}
      </DaletBottomSheet>
    </section>
  );
}
