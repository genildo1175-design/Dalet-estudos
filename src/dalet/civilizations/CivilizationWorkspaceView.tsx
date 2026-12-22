import { useEffect, useRef, useState } from 'react';
import type { DaletDestino } from '../core/destinos';
import { MapPin, Search, ShieldCheck, X } from 'lucide-react';
import { DaletBottomSheet } from '../ui/DaletBottomSheet';
import { BannerRevista } from '../ui/CabecalhoRevista';
import { SumarioRevista } from '../ui/SumarioRevista';
import IMG_BABEL from '../../assets/images/genealogias/babel-dispersao.webp';
import { CivilizationDossierPanel } from './CivilizationDossierPanel';
import { CivilizationMapCanvas } from './CivilizationMapCanvas';
import { BIBLICAL_CIVILIZATIONS } from './civilizationsData';
import {
  coberturaTextoCompletoPovos,
  minutosResumoPovo,
  rotuloTemposPovo,
  temTextoCompletoPovo,
} from '../data/povosTextoCompleto';
import type {
  BiblicalCivilizationEntry,
  CivilizationDataProvider,
  CivilizationHostBridge,
  CivilizationMacroRegion,
} from './contracts';

interface CivilizationWorkspaceViewProps {
  provider: CivilizationDataProvider;
  hostBridge: CivilizationHostBridge;
  /** Pedido da busca universal: abrir o item exato (ver buscaTipos.ts). */
  initialDestino?: DaletDestino | null;
  destinoRequestNonce?: number;
}

const REGION_OPTIONS: Array<{ id: CivilizationMacroRegion; label: string }> = [
  { id: 'todas', label: 'Todos os povos (15)' },
  { id: 'levante_anatolia', label: 'Levante & Anatólia' },
  { id: 'mesopotamia_iran', label: 'Mesopotâmia & Pérsia' },
  { id: 'egito_norte_africa', label: 'Egito & Nilo' },
  { id: 'mediterraneo_greco_romano', label: 'Grécia & Roma' },
];

export function CivilizationWorkspaceView({
  provider,
  hostBridge,
  initialDestino,
  destinoRequestNonce,
}: CivilizationWorkspaceViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [region, setRegion] = useState<CivilizationMacroRegion>('todas');
  const [civilizations, setCivilizations] = useState<BiblicalCivilizationEntry[]>([]);
  const [selectedCiv, setSelectedCiv] = useState<BiblicalCivilizationEntry | null>(null);
  const [dossierOpen, setDossierOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');
  // Alvo da busca universal: a recarga da lista não pode substituí-lo.
  const buscaAlvoRef = useRef<string | null>(null);

  const handleOpenCivilization = (civ: BiblicalCivilizationEntry) => {
    setSelectedCiv(civ);
    setDossierOpen(true);
  };

  // Busca universal: `povo:<id>` abre a ficha exata do povo.
  useEffect(() => {
    if (initialDestino?.tipo !== 'povo') return;
    const id = initialDestino.id;
    const alvo = BIBLICAL_CIVILIZATIONS.find((civ) => civ.id === id);
    if (!alvo) return;
    buscaAlvoRef.current = id;
    setSearchQuery('');
    setRegion('todas');
    handleOpenCivilization(alvo);
  }, [initialDestino, destinoRequestNonce]);

  useEffect(() => {
    let active = true;
    setLoading(true);

    provider
      .loadCivilizations({ searchQuery, region })
      .then((slice) => {
        if (!active) return;
        setCivilizations(slice.items);
        setNotice(slice.notice);

        setSelectedCiv((prev) => {
          if (prev && prev.id === buscaAlvoRef.current) return prev;
          if (prev && slice.items.some((item) => item.id === prev.id)) {
            return prev;
          }
          return slice.items[0] ?? null;
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [provider, searchQuery, region]);

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-5 px-4 py-3 sm:px-5 sm:py-4 lg:px-6">
      {/* Padrão revista Genealogias (22 dez 2026). */}
      <SumarioRevista
        rotulo="DALET | POVOS"
        titulo="DALET | POVOS"
        chamada="Os 15 povos que interagiram com Israel e a igreja primitiva — mapas, religião, economia, governantes e fontes, com a evidência distinguida da hipótese."
        itens={[
          { id: 'povos-pesquisa', rotulo: 'Pesquisa e regiões' },
          { id: 'povos-mapa', rotulo: 'Mapa' },
          { id: 'povos-catalogo', rotulo: 'Catálogo' },
        ]}
      />
      <div className="border-t border-[var(--dalet-border)] pt-5">
        <BannerRevista
          imagem={IMG_BABEL}
          imagemAlt="Babel e a dispersão dos povos"
          selo="História comparada do Antigo Oriente"
          titulo="As nações ao redor do povo de Deus"
        />
      </div>
      <section
        id="povos-pesquisa"
        className="scroll-mt-24 space-y-4 rounded-xl border border-[#E6E4DC] bg-white p-5 shadow-sm dark:border-[#323B36] dark:bg-[#1D2320] sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <h2 className="font-dalet-display text-2xl font-semibold text-[#1D2618] dark:text-[#F0EDE4]">Pesquisa e regiões</h2>
            <p className="text-xs font-medium text-[#5C6458] dark:text-[#B5BDB6]">
              {(() => {
                const cobertura = coberturaTextoCompletoPovos(
                  BIBLICAL_CIVILIZATIONS.length,
                );
                return `Texto completo: ${cobertura.comTexto} de ${cobertura.total}`;
              })()}
            </p>
          </div>
          <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FAFAF7] dark:bg-[#242B27] border border-[#E6E4DC] dark:border-[#323B36] text-xs text-[#5C6458] dark:text-[#B5BDB6] shrink-0">
            <span className="font-mono tabular-nums font-semibold text-[#1D2618] dark:text-[#F0EDE4]">
              {civilizations.length}
            </span>
            <span>povo(s) exibido(s)</span>
          </div>
        </div>
        {/* Pesquisa */}
        <div className="relative">
          <Search className="w-4 h-4 text-[#6B7267] dark:text-[#9AA39C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar povo, capital (Nínive, Tiro, Dibom), deus (Quemos, Marduque), governante ou fonte..."
            className="w-full pl-10 pr-9 py-2.5 text-sm rounded-xl border border-[#D8D4C8] dark:border-[#424E47] bg-[#FAFAF7] dark:bg-[#161B18] text-[#1D2618] dark:text-[#F0EDE4] placeholder:text-[#7E857A] dark:placeholder:text-[#8A948D] focus:outline-none focus:border-[#2C3B24] dark:focus:border-[#6BC2B2] focus:bg-white dark:focus:bg-[#1D2320] transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Limpar pesquisa"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7267] dark:text-[#9AA39C] hover:text-[#1D2618] dark:hover:text-[#F0EDE4] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filtros macrorregionais */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          {REGION_OPTIONS.map((opt) => {
            const active = region === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setRegion(opt.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#2C3B24] dark:bg-[#6BC2B2] text-[#F5F5F0] dark:text-[#131715] border-[#2C3B24] dark:border-[#6BC2B2]'
                    : 'bg-[#FAFAF7] dark:bg-[#242B27] text-[#495244] dark:text-[#B5BDB6] border-[#E0DDD3] dark:border-[#3B453F] hover:border-[#A6843E] dark:hover:border-[#DFB85C]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-start gap-2.5 p-3 rounded-lg bg-[#F4F6F2] dark:bg-[#192824] border border-[#D8E0D2] dark:border-[#314A43] text-xs text-[#2A3324] dark:text-[#D5DAD2]">
          <ShieldCheck className="w-4 h-4 text-[#2C3B24] dark:text-[#6BC2B2] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            {notice ||
              'Cada ficha diferencia explicitamente relatos bíblicos, documentos históricos/arqueológicos e hipóteses acadêmicas em aberto.'}
          </p>
        </div>
      </section>

      {/* Mapa + Catálogo */}
      <div className="space-y-6">
        <div id="povos-mapa" className="scroll-mt-24">
        <CivilizationMapCanvas
          civilizations={civilizations}
          selectedId={selectedCiv?.id ?? null}
          onSelectCivilization={handleOpenCivilization}
        />
        </div>
        <div id="povos-catalogo" className="scroll-mt-24 space-y-6">

        {loading ? (
          <div className="bg-white dark:bg-[#1D2320] border border-[#E6E4DC] dark:border-[#323B36] rounded-xl p-8 text-center text-sm text-[#5C6458] dark:text-[#B5BDB6]">
            Carregando catálogo das civilizações...
          </div>
        ) : civilizations.length === 0 ? (
          <div className="bg-white dark:bg-[#1D2320] border border-[#E6E4DC] dark:border-[#323B36] rounded-xl p-8 text-center space-y-2">
            <p className="font-serif text-xl text-[#1D2618] dark:text-[#F0EDE4]">
              Nenhuma civilização encontrada para esta busca
            </p>
            <p className="text-sm text-[#5C6458] dark:text-[#B5BDB6]">
              Limpe o termo de pesquisa ou selecione "Todos os povos".
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {civilizations.map((civ) => {
              const isSelected = selectedCiv?.id === civ.id;
              return (
                <button
                  key={civ.id}
                  type="button"
                  onClick={() => handleOpenCivilization(civ)}
                    className={`text-left rounded-xl border overflow-hidden transition-colors cursor-pointer flex flex-col ${
                      isSelected
                        ? 'bg-[#2C3B24] dark:bg-[#24322D] text-[#F5F5F0] dark:text-[#F0EDE4] border-[#2C3B24] dark:border-[#6BC2B2] shadow-sm'
                        : 'bg-white dark:bg-[#1D2320] text-[#1D2618] dark:text-[#F0EDE4] border-[#E6E4DC] dark:border-[#323B36] hover:border-[#A6843E] dark:hover:border-[#DFB85C]'
                    }`}
                  >
                    <img
                      src={civ.imageUrl}
                      alt={civ.imageCaption}
                      className="w-full h-28 object-cover"
                      loading="lazy"
                      decoding="async"
                      width={960}
                      height={540}
                    />
                    <div className="p-4 space-y-1.5 flex-1 flex flex-col justify-between">
                      <div>
                        <p
                          className={`text-[10px] font-mono uppercase tracking-[0.12em] ${
                            isSelected ? 'text-[#E3C988] dark:text-[#DFB85C]' : 'text-[#A6843E] dark:text-[#DFB85C]'
                          }`}
                        >
                          {civ.regionLabel}
                        </p>
                        <h3 className="font-serif text-xl font-semibold leading-snug mt-0.5">
                          {civ.name}
                        </h3>
                        {temTextoCompletoPovo(civ.id) ? (
                          <p className="mt-1">
                            <span
                              className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] ${
                                isSelected
                                  ? 'border-[#E3C988] text-[#E3C988] dark:border-[#DFB85C] dark:text-[#DFB85C]'
                                  : 'border-[#A6843E] text-[#7A5D20] dark:border-[#DFB85C] dark:text-[#DFB85C]'
                              }`}
                            >
                              Texto completo
                            </span>
                          </p>
                        ) : null}
                        <p
                          className={`text-[11px] mt-1 leading-snug ${
                            isSelected ? 'text-[#DCE0D7] dark:text-[#C8D1CC]' : 'text-[#5C6458] dark:text-[#A4ADA6]'
                          }`}
                        >
                          {rotuloTemposPovo(civ.id, minutosResumoPovo(civ))}
                        </p>
                        <p
                          className={`text-xs mt-1 line-clamp-2 leading-relaxed ${
                            isSelected ? 'text-[#DCE0D7] dark:text-[#C8D1CC]' : 'text-[#4A5344] dark:text-[#B5BDB6]'
                          }`}
                        >
                          {civ.relationsWithIsrael}
                        </p>
                      </div>

                      <div
                        className={`pt-2 border-t flex items-center justify-between gap-2 text-[11px] ${
                          isSelected
                            ? 'border-[#3E5134] dark:border-[#3B524A] text-[#D6DBCF] dark:text-[#B5C9C2]'
                            : 'border-[#ECEAE2] dark:border-[#323B36] text-[#5C6458] dark:text-[#A4ADA6]'
                        }`}
                      >
                        <span className="inline-flex items-center gap-1 truncate">
                          <MapPin className="w-3 h-3 shrink-0 text-[#A6843E] dark:text-[#DFB85C]" />
                          <span className="truncate">
                            {civ.keyCapitalsOrCenters[0]}
                          </span>
                        </span>
                        <span className="font-mono tabular-nums shrink-0">
                          {civ.biblicalReferences.length} ref(s)
                        </span>
                      </div>
                    </div>
                  </button>
              );
            })}
          </div>
        )}
        </div>
      </div>

      <DaletBottomSheet
        isOpen={dossierOpen && Boolean(selectedCiv)}
        onClose={() => setDossierOpen(false)}
        size="xl"
        subtitle={
          selectedCiv
            ? `${selectedCiv.regionLabel}${selectedCiv.keyCapitalsOrCenters[0] ? ` · ${selectedCiv.keyCapitalsOrCenters[0]}` : ''}`
            : undefined
        }
        title={selectedCiv?.name}
        ariaLabel="Ficha da civilização bíblica"
        contentClassName="p-4 sm:p-5"
      >
        <CivilizationDossierPanel civilization={selectedCiv} hostBridge={hostBridge} />
      </DaletBottomSheet>
    </div>
  );
}
