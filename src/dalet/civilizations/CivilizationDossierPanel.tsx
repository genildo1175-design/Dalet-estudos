import { useState } from 'react';
import {
  BookOpen,
  Calendar,
  Clock,
  Coins,
  Crown,
  Flame,
  Landmark,
  MapPin,
  Scale,
  ScrollText,
} from 'lucide-react';
import type { BiblicalCivilizationEntry, CivilizationHostBridge } from './contracts';

interface CivilizationDossierPanelProps {
  civilization: BiblicalCivilizationEntry | null;
  hostBridge: CivilizationHostBridge;
}

type CivDossierTab = 'sociedade' | 'israel_biblia' | 'cronologia_fontes' | 'epistemologia';

export function CivilizationDossierPanel({
  civilization,
  hostBridge,
}: CivilizationDossierPanelProps) {
  const [activeTab, setActiveTab] = useState<CivDossierTab>('sociedade');

  if (!civilization) {
    return (
      <aside className="bg-white border border-[#E6E4DC] rounded-xl p-6 shadow-sm xl:sticky xl:top-6">
        <div className="flex items-center gap-2 text-[#A6843E] mb-2">
          <Landmark className="w-4 h-4" />
          <span className="text-xs font-mono uppercase tracking-[0.14em]">
            Ficha da Civilização
          </span>
        </div>
        <h3 className="font-serif text-2xl text-[#1D2618]">
          Selecione um povo
        </h3>
        <p className="text-sm text-[#5C6458] mt-2 leading-relaxed">
          Clique no mapa ou no catálogo para explorar origem, organização política,
          religião, governantes, linha do tempo e fontes arqueológicas.
        </p>
      </aside>
    );
  }

  return (
    <aside className="bg-white border border-[#E6E4DC] rounded-xl overflow-hidden shadow-sm xl:sticky xl:top-6">
      {/* Fotografia museológica autorizada */}
      <figure className="relative bg-[#1D2618]">
        <img
          src={civilization.imageUrl}
          alt={civilization.imageCaption}
          className="w-full h-44 object-cover"
          loading="lazy"
        />
        <figcaption className="px-4 py-2 bg-[#1D2618]/90 text-[11px] text-[#E6E4DC] leading-snug">
          {civilization.imageCaption}
        </figcaption>
      </figure>

      <div className="p-5 sm:p-6 space-y-5">
        {/* Cabeçalho */}
        <header className="space-y-2 border-b border-[#E6E4DC] pb-4">
          <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#A6843E]">
            {civilization.regionLabel}
          </p>
          <h2 className="font-serif text-3xl text-[#1D2618] leading-tight">
            {civilization.name}
          </h2>
          <div className="space-y-1 text-xs text-[#4A5344] pt-1">
            <p className="flex items-start gap-2">
              <Calendar className="w-3.5 h-3.5 text-[#A6843E] shrink-0 mt-0.5" />
              <span>
                <strong className="font-semibold text-[#1D2618]">Período:</strong>{' '}
                {civilization.existencePeriod}
              </span>
            </p>
            <p className="flex items-start gap-2">
              <MapPin className="w-3.5 h-3.5 text-[#A6843E] shrink-0 mt-0.5" />
              <span>
                <strong className="font-semibold text-[#1D2618]">Centros:</strong>{' '}
                {civilization.keyCapitalsOrCenters.join(' · ')}
              </span>
            </p>
          </div>
        </header>

        {/* Abas da ficha */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 p-1 rounded-xl bg-[#FAFAF7] border border-[#E6E4DC]">
          {(
            [
              { id: 'sociedade', label: 'Sociedade' },
              { id: 'israel_biblia', label: 'Israel & Bíblia' },
              { id: 'cronologia_fontes', label: 'Linha & Fontes' },
              { id: 'epistemologia', label: 'Distinção' },
            ] as Array<{ id: CivDossierTab; label: string }>
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-2 py-1.5 text-[11px] font-medium rounded-lg transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#2C3B24] text-[#F5F5F0]'
                  : 'text-[#5C6458] hover:text-[#1D2618]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Aba 1: Origem, Localização, Política, Costumes, Religião, Economia e Governantes */}
        {activeTab === 'sociedade' && (
          <div className="space-y-3.5 text-xs text-[#2A3324] leading-relaxed">
            <div className="p-3 rounded-lg bg-[#FAFAF7] border border-[#E6E4DC] space-y-1">
              <p className="font-mono uppercase tracking-[0.12em] text-[10px] text-[#5C6458]">
                Origem Histórica e Localização
              </p>
              <p>{civilization.historicalOrigin}</p>
              <p className="text-[#4A5344] pt-1">{civilization.geographicLocation}</p>
            </div>

            <div className="p-3 rounded-lg bg-[#FAFAF7] border border-[#E6E4DC] space-y-1">
              <p className="font-mono uppercase tracking-[0.12em] text-[10px] text-[#5C6458] flex items-center gap-1.5">
                <Crown className="w-3 h-3 text-[#A6843E]" />
                Organização Política e Costumes
              </p>
              <p>{civilization.politicalOrganization}</p>
              <p className="text-[#4A5344] pt-1">{civilization.customs}</p>
            </div>

            <div className="p-3 rounded-lg bg-[#FAFAF7] border border-[#E6E4DC] space-y-1">
              <p className="font-mono uppercase tracking-[0.12em] text-[10px] text-[#5C6458] flex items-center gap-1.5">
                <Flame className="w-3 h-3 text-[#A6843E]" />
                Religião e Práticas Religiosas
              </p>
              <p>{civilization.religion}</p>
            </div>

            <div className="p-3 rounded-lg bg-[#FAFAF7] border border-[#E6E4DC] space-y-1">
              <p className="font-mono uppercase tracking-[0.12em] text-[10px] text-[#5C6458] flex items-center gap-1.5">
                <Coins className="w-3 h-3 text-[#A6843E]" />
                Economia
              </p>
              <p>{civilization.economy}</p>
            </div>

            <div className="space-y-1.5">
              <p className="font-mono uppercase tracking-[0.12em] text-[10px] text-[#5C6458]">
                Governantes Conhecidos
              </p>
              <ul className="space-y-1 list-disc pl-4">
                {civilization.knownRulers.map((ruler, idx) => (
                  <li key={`${civilization.id}-rul-${idx}`}>{ruler}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Aba 2: Relações com Israel, Acontecimentos e Referências Bíblicas */}
        {activeTab === 'israel_biblia' && (
          <div className="space-y-4 text-xs text-[#2A3324] leading-relaxed">
            <div className="p-3 rounded-lg bg-[#F4F6F2] border border-[#D8E0D2] space-y-1">
              <p className="font-mono uppercase tracking-[0.12em] text-[10px] text-[#2C3B24] font-semibold">
                Relações com Israel
              </p>
              <p>{civilization.relationsWithIsrael}</p>
            </div>

            <div className="space-y-1.5">
              <p className="font-mono uppercase tracking-[0.12em] text-[10px] text-[#5C6458]">
                Acontecimentos Bíblicos Relacionados
              </p>
              <ul className="space-y-1 list-disc pl-4">
                {civilization.biblicalEvents.map((ev, idx) => (
                  <li key={`${civilization.id}-ev-${idx}`}>{ev}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-2 pt-2 border-t border-[#E6E4DC]">
              <p className="font-mono uppercase tracking-[0.12em] text-[10px] text-[#5C6458]">
                Referências nas Escrituras
              </p>
              {civilization.biblicalReferences.map((ref) => (
                <div
                  key={`${civilization.id}-${ref.bookId}-${ref.chapter}-${ref.verse}`}
                  className="p-2.5 rounded-lg bg-[#FAFAF7] border border-[#E6E4DC] flex items-start justify-between gap-2"
                >
                  <div>
                    <p className="font-semibold text-[#2C3B24]">
                      {ref.bookName} {ref.chapter}:{ref.verse}
                    </p>
                    <p className="text-[#5C6458] mt-0.5">{ref.note}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      hostBridge.openVerseInReader({
                        bookId: ref.bookId,
                        bookName: ref.bookName,
                        chapter: ref.chapter,
                        verse: ref.verse,
                        civilizationName: civilization.name,
                      })
                    }
                    className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded border border-[#D8D4C8] bg-white text-[#2C3B24] hover:border-[#2C3B24] cursor-pointer"
                  >
                    <BookOpen className="w-3 h-3" />
                    Ler
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Aba 3: Linha do tempo própria e Fontes Arqueológicas/Históricas */}
        {activeTab === 'cronologia_fontes' && (
          <div className="space-y-4 text-xs text-[#2A3324]">
            <div className="space-y-2">
              <p className="font-mono uppercase tracking-[0.12em] text-[10px] text-[#5C6458] flex items-center gap-1.5">
                <Clock className="w-3 h-3 text-[#A6843E]" />
                Linha do Tempo Histórica
              </p>
              <ol className="space-y-2">
                {civilization.timeline.map((step, idx) => (
                  <li
                    key={`${civilization.id}-tl-${idx}`}
                    className="p-3 rounded-lg bg-[#FAFAF7] border border-[#E6E4DC] space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-semibold text-[#A6843E]">
                        {step.periodLabel}
                      </span>
                      <span className="px-2 py-0.5 rounded border border-[#D8D4C8] bg-white text-[10px] font-mono text-[#2C3B24]">
                        {step.sourceKind}
                      </span>
                    </div>
                    <p className="font-semibold text-[#1D2618]">{step.title}</p>
                    <p className="text-[#4A5344] leading-relaxed">{step.description}</p>
                  </li>
                ))}
              </ol>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-[#E6E4DC]">
              <p className="font-mono uppercase tracking-[0.12em] text-[10px] text-[#5C6458] flex items-center gap-1.5">
                <ScrollText className="w-3 h-3 text-[#A6843E]" />
                Fontes Arqueológicas e Históricas
              </p>
              <ul className="space-y-1.5 list-disc pl-4 leading-relaxed">
                {civilization.archaeologicalSources.map((src, idx) => (
                  <li key={`${civilization.id}-src-${idx}`}>{src}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Aba 4: Distinção entre Informações Bíblicas, Registros Históricos e Hipóteses Acadêmicas */}
        {activeTab === 'epistemologia' && (
          <div className="space-y-3 text-xs leading-relaxed">
            <div className="flex items-center gap-1.5 font-mono uppercase tracking-[0.12em] text-[10px] text-[#5C6458]">
              <Scale className="w-3.5 h-3.5 text-[#A6843E]" />
              <span>Separação Metodológica de Fontes</span>
            </div>

            <div className="p-3 rounded-lg bg-[#F4F6F2] border border-[#D8E0D2] space-y-1">
              <p className="font-semibold text-[#2C3B24]">1. Informações Bíblicas</p>
              <p className="text-[#2A3324]">
                {civilization.epistemicDistinction.biblicalData}
              </p>
            </div>

            <div className="p-3 rounded-lg bg-[#FAFAF7] border border-[#D8D4C8] space-y-1">
              <p className="font-semibold text-[#1D2618]">
                2. Registros Históricos e Arqueológicos
              </p>
              <p className="text-[#2A3324]">
                {civilization.epistemicDistinction.historicalRecords}
              </p>
            </div>

            <div className="p-3 rounded-lg bg-[#FAF6EC] border border-[#E6D9B8] space-y-1">
              <p className="font-semibold text-[#7A5D20]">3. Hipóteses Acadêmicas</p>
              <p className="text-[#4F452E]">
                {civilization.epistemicDistinction.academicHypotheses}
              </p>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
