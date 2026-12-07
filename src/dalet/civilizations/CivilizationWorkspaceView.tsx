import { useEffect, useState } from 'react';
import { Globe, MapPin, Search, ShieldCheck, X } from 'lucide-react';
import { CivilizationDossierPanel } from './CivilizationDossierPanel';
import { CivilizationMapCanvas } from './CivilizationMapCanvas';
import type {
  BiblicalCivilizationEntry,
  CivilizationDataProvider,
  CivilizationHostBridge,
  CivilizationMacroRegion,
} from './contracts';

interface CivilizationWorkspaceViewProps {
  provider: CivilizationDataProvider;
  hostBridge: CivilizationHostBridge;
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
}: CivilizationWorkspaceViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [region, setRegion] = useState<CivilizationMacroRegion>('todas');
  const [civilizations, setCivilizations] = useState<BiblicalCivilizationEntry[]>([]);
  const [selectedCiv, setSelectedCiv] = useState<BiblicalCivilizationEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');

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
    <div className="space-y-6">
      {/* Cabeçalho e filtros */}
      <section className="bg-white border border-[#E6E4DC] rounded-xl p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 max-w-3xl">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.14em] text-[#A6843E]">
              <Globe className="w-3.5 h-3.5" />
              <span>História Comparada do Antigo Oriente Próximo e Mediterrâneo</span>
            </div>
            <h2 className="font-serif text-3xl text-[#1D2618] leading-tight">
              Povos e Civilizações Bíblicas
            </h2>
            <p className="text-sm text-[#5C6458] leading-relaxed">
              Estudo integrado dos 15 povos que interagiram com Israel e a igreja primitiva,
              articulando mapas territoriais, religião, economia, governantes, fontes
              arqueológicas e distinção rigorosa de evidências.
            </p>
          </div>

          <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FAFAF7] border border-[#E6E4DC] text-xs text-[#5C6458] shrink-0">
            <span className="font-mono tabular-nums font-semibold text-[#1D2618]">
              {civilizations.length}
            </span>
            <span>povo(s) exibido(s)</span>
          </div>
        </div>

        {/* Pesquisa */}
        <div className="relative">
          <Search className="w-4 h-4 text-[#6B7267] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar povo, capital (Nínive, Tiro, Dibom), deus (Quemos, Marduque), governante ou fonte..."
            className="w-full pl-10 pr-9 py-2.5 text-sm rounded-xl border border-[#D8D4C8] bg-[#FAFAF7] text-[#1D2618] placeholder:text-[#7E857A] focus:outline-none focus:border-[#2C3B24] focus:bg-white transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Limpar pesquisa"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7267] hover:text-[#1D2618] cursor-pointer"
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
                    ? 'bg-[#2C3B24] text-[#F5F5F0] border-[#2C3B24]'
                    : 'bg-[#FAFAF7] text-[#495244] border-[#E0DDD3] hover:border-[#A6843E]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-start gap-2.5 p-3 rounded-lg bg-[#F4F6F2] border border-[#D8E0D2] text-xs text-[#2A3324]">
          <ShieldCheck className="w-4 h-4 text-[#2C3B24] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            {notice ||
              'Cada ficha diferencia explicitamente relatos bíblicos, documentos históricos/arqueológicos e hipóteses acadêmicas em aberto.'}
          </p>
        </div>
      </section>

      {/* Mapa + Catálogo + Ficha */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 space-y-6">
          <CivilizationMapCanvas
            civilizations={civilizations}
            selectedId={selectedCiv?.id ?? null}
            onSelectCivilization={setSelectedCiv}
          />

          {loading ? (
            <div className="bg-white border border-[#E6E4DC] rounded-xl p-8 text-center text-sm text-[#5C6458]">
              Carregando catálogo das civilizações...
            </div>
          ) : civilizations.length === 0 ? (
            <div className="bg-white border border-[#E6E4DC] rounded-xl p-8 text-center space-y-2">
              <p className="font-serif text-xl text-[#1D2618]">
                Nenhuma civilização encontrada para esta busca
              </p>
              <p className="text-sm text-[#5C6458]">
                Limpe o termo de pesquisa ou selecione "Todos os povos".
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {civilizations.map((civ) => {
                const isSelected = selectedCiv?.id === civ.id;
                return (
                  <button
                    key={civ.id}
                    type="button"
                    onClick={() => setSelectedCiv(civ)}
                    className={`text-left rounded-xl border overflow-hidden transition-colors cursor-pointer flex flex-col ${
                      isSelected
                        ? 'bg-[#2C3B24] text-[#F5F5F0] border-[#2C3B24] shadow-sm'
                        : 'bg-white text-[#1D2618] border-[#E6E4DC] hover:border-[#A6843E]'
                    }`}
                  >
                    <img
                      src={civ.imageUrl}
                      alt={civ.imageCaption}
                      className="w-full h-28 object-cover"
                      loading="lazy"
                    />
                    <div className="p-4 space-y-1.5 flex-1 flex flex-col justify-between">
                      <div>
                        <p
                          className={`text-[10px] font-mono uppercase tracking-[0.12em] ${
                            isSelected ? 'text-[#E3C988]' : 'text-[#A6843E]'
                          }`}
                        >
                          {civ.regionLabel}
                        </p>
                        <h3 className="font-serif text-xl font-semibold leading-snug mt-0.5">
                          {civ.name}
                        </h3>
                        <p
                          className={`text-xs mt-1 line-clamp-2 leading-relaxed ${
                            isSelected ? 'text-[#DCE0D7]' : 'text-[#4A5344]'
                          }`}
                        >
                          {civ.relationsWithIsrael}
                        </p>
                      </div>

                      <div
                        className={`pt-2 border-t flex items-center justify-between gap-2 text-[11px] ${
                          isSelected
                            ? 'border-[#3E5134] text-[#D6DBCF]'
                            : 'border-[#ECEAE2] text-[#5C6458]'
                        }`}
                      >
                        <span className="inline-flex items-center gap-1 truncate">
                          <MapPin className="w-3 h-3 shrink-0 text-[#A6843E]" />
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

        <div className="xl:col-span-5">
          <CivilizationDossierPanel civilization={selectedCiv} hostBridge={hostBridge} />
        </div>
      </div>
    </div>
  );
}
