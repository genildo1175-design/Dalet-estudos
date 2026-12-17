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
import {
  PovoLeituraAbas,
  type PovoTextoVisivel,
} from '../components/PovoLeituraAbas';
import { loadPersistedValue, oneOf } from '../core/usePersistedState';
import {
  CHAVE_ABA_POVOS,
  minutosAbaPovo,
  minutosResumoPovo,
  type PovoAba,
} from '../data/povosTextoCompleto';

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
  // Aba Resumo × Texto completo aberta, para o tempo do cabeçalho
  // acompanhar a aba (mesma fonte única da Biblioteca).
  const [povoVisivel, setPovoVisivel] = useState<PovoTextoVisivel | null>(
    null,
  );

  if (!civilization) {
    return (
      <aside className="bg-white dark:bg-[#1D2320] border border-[#E6E4DC] dark:border-[#323B36] rounded-xl p-6 shadow-sm xl:sticky xl:top-6">
        <div className="flex items-center gap-2 text-[#A6843E] dark:text-[#DFB85C] mb-2">
          <Landmark className="w-4 h-4" />
          <span className="text-xs font-mono uppercase tracking-[0.14em]">
            Ficha da Civilização
          </span>
        </div>
        <h3 className="font-serif text-2xl text-[#1D2618] dark:text-[#F0EDE4]">
          Selecione um povo
        </h3>
        <p className="text-sm text-[#5C6458] dark:text-[#B5BDB6] mt-2 leading-relaxed">
          Clique no mapa ou no catálogo para explorar origem, organização política,
          religião, governantes, linha do tempo e fontes arqueológicas.
        </p>
      </aside>
    );
  }

  // Tempo do cabeçalho acompanha a aba aberta, como na Biblioteca:
  // com a aba já avisada, vale o tempo dela; antes do primeiro
  // aviso (abertura, troca de povo), vale a aba salva no aparelho,
  // para abrir já certo. Povo sem texto completo mantém o tempo
  // do Resumo.
  const minutosResumo = minutosResumoPovo(civilization);
  const minutosCabecalho =
    povoVisivel?.povoId === civilization.id
      ? povoVisivel.minutos
      : minutosAbaPovo(
          civilization.id,
          loadPersistedValue<PovoAba>(
            CHAVE_ABA_POVOS,
            'resumo',
            oneOf(['resumo', 'completo']),
          ),
          minutosResumo,
        );

  return (
    <aside className="bg-white dark:bg-[#1D2320] border border-[#E6E4DC] dark:border-[#323B36] rounded-xl overflow-hidden shadow-sm xl:sticky xl:top-6">
      {/* Fotografia museológica autorizada */}
      <figure className="relative bg-[#1D2618] dark:bg-[#131715]">
        <img
          src={civilization.imageUrl}
          alt={civilization.imageCaption}
          className="w-full h-44 object-cover"
          loading="lazy"
          decoding="async"
          width={960}
          height={540}
        />
        <figcaption className="px-4 py-2 bg-[#1D2618]/90 dark:bg-[#131715]/95 text-[11px] text-[#E6E4DC] leading-snug">
          {civilization.imageCaption}
        </figcaption>
      </figure>

      <div className="p-5 sm:p-6 space-y-5">
        {/* Cabeçalho */}
        <header className="space-y-2 border-b border-[#E6E4DC] dark:border-[#323B36] pb-4">
          <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#A6843E] dark:text-[#DFB85C]">
            {civilization.regionLabel}
          </p>
          <h2 className="font-serif text-3xl text-[#1D2618] dark:text-[#F0EDE4] leading-tight">
            {civilization.name}
          </h2>
          <div className="space-y-1 text-xs text-[#4A5344] dark:text-[#B5BDB6] pt-1">
            <p className="flex items-start gap-2">
              <Calendar className="w-3.5 h-3.5 text-[#A6843E] dark:text-[#DFB85C] shrink-0 mt-0.5" />
              <span>
                <strong className="font-semibold text-[#1D2618] dark:text-[#F0EDE4]">Período:</strong>{' '}
                {civilization.existencePeriod}
              </span>
            </p>
            <p className="flex items-start gap-2">
              <MapPin className="w-3.5 h-3.5 text-[#A6843E] dark:text-[#DFB85C] shrink-0 mt-0.5" />
              <span>
                <strong className="font-semibold text-[#1D2618] dark:text-[#F0EDE4]">Centros:</strong>{' '}
                {civilization.keyCapitalsOrCenters.join(' · ')}
              </span>
            </p>
            <p className="flex items-start gap-2">
              <Clock className="w-3.5 h-3.5 text-[#A6843E] dark:text-[#DFB85C] shrink-0 mt-0.5" />
              <span>
                <strong className="font-semibold text-[#1D2618] dark:text-[#F0EDE4]">Leitura:</strong>{' '}
                {minutosCabecalho} min de leitura
              </span>
            </p>
          </div>
        </header>

        {/* Resumo (as 4 abas da ficha, intactas) × Texto completo
            (piloto Persas): mesmo componente e mesma aba salva da
            leitura da Biblioteca. */}
        <div className="text-sm">
          <PovoLeituraAbas
            povoId={civilization.id}
            nome={civilization.name}
            minutosResumo={minutosResumo}
            onTextoVisivelChange={setPovoVisivel}
            onJumpToReference={(bookId, chapter, verse, rotulo) =>
              hostBridge.openVerseInReader({
                bookId,
                // Nome do livro a partir do rótulo da referência
                // ("Daniel 6:28" -> "Daniel"), caminho existente.
                bookName: rotulo.replace(/\s+\d+:\d+.*$/, ''),
                chapter,
                verse,
                civilizationName: civilization.name,
              })
            }
            resumo={
              <div className="space-y-5">
        {/* Abas da ficha */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 p-1 rounded-xl bg-[#FAFAF7] dark:bg-[#242B27] border border-[#E6E4DC] dark:border-[#323B36]">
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
                  ? 'bg-[#2C3B24] dark:bg-[#6BC2B2] text-[#F5F5F0] dark:text-[#131715]'
                  : 'text-[#5C6458] dark:text-[#B5BDB6] hover:text-[#1D2618] dark:hover:text-[#F0EDE4]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Aba 1: Origem, Localização, Política, Costumes, Religião, Economia e Governantes */}
        {activeTab === 'sociedade' && (
          <div className="space-y-3.5 text-xs text-[#2A3324] dark:text-[#D5DAD2] leading-relaxed">
            <div className="p-3 rounded-lg bg-[#FAFAF7] dark:bg-[#242B27] border border-[#E6E4DC] dark:border-[#323B36] space-y-1">
              <p className="font-mono uppercase tracking-[0.12em] text-[10px] text-[#5C6458] dark:text-[#A4ADA6]">
                Origem Histórica e Localização
              </p>
              <p>{civilization.historicalOrigin}</p>
              <p className="text-[#4A5344] dark:text-[#B5BDB6] pt-1">{civilization.geographicLocation}</p>
            </div>

            <div className="p-3 rounded-lg bg-[#FAFAF7] dark:bg-[#242B27] border border-[#E6E4DC] dark:border-[#323B36] space-y-1">
              <p className="font-mono uppercase tracking-[0.12em] text-[10px] text-[#5C6458] dark:text-[#A4ADA6] flex items-center gap-1.5">
                <Crown className="w-3 h-3 text-[#A6843E] dark:text-[#DFB85C]" />
                Organização Política e Costumes
              </p>
              <p>{civilization.politicalOrganization}</p>
              <p className="text-[#4A5344] dark:text-[#B5BDB6] pt-1">{civilization.customs}</p>
            </div>

            <div className="p-3 rounded-lg bg-[#FAFAF7] dark:bg-[#242B27] border border-[#E6E4DC] dark:border-[#323B36] space-y-1">
              <p className="font-mono uppercase tracking-[0.12em] text-[10px] text-[#5C6458] dark:text-[#A4ADA6] flex items-center gap-1.5">
                <Flame className="w-3 h-3 text-[#A6843E] dark:text-[#DFB85C]" />
                Religião e Práticas Religiosas
              </p>
              <p>{civilization.religion}</p>
            </div>

            <div className="p-3 rounded-lg bg-[#FAFAF7] dark:bg-[#242B27] border border-[#E6E4DC] dark:border-[#323B36] space-y-1">
              <p className="font-mono uppercase tracking-[0.12em] text-[10px] text-[#5C6458] dark:text-[#A4ADA6] flex items-center gap-1.5">
                <Coins className="w-3 h-3 text-[#A6843E] dark:text-[#DFB85C]" />
                Economia
              </p>
              <p>{civilization.economy}</p>
            </div>

            <div className="space-y-1.5">
              <p className="font-mono uppercase tracking-[0.12em] text-[10px] text-[#5C6458] dark:text-[#A4ADA6]">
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
          <div className="space-y-4 text-xs text-[#2A3324] dark:text-[#D5DAD2] leading-relaxed">
            <div className="p-3 rounded-lg bg-[#F4F6F2] dark:bg-[#192824] border border-[#D8E0D2] dark:border-[#314A43] space-y-1">
              <p className="font-mono uppercase tracking-[0.12em] text-[10px] text-[#2C3B24] dark:text-[#82D0C2] font-semibold">
                Relações com Israel
              </p>
              <p>{civilization.relationsWithIsrael}</p>
            </div>

            <div className="space-y-1.5">
              <p className="font-mono uppercase tracking-[0.12em] text-[10px] text-[#5C6458] dark:text-[#A4ADA6]">
                Acontecimentos Bíblicos Relacionados
              </p>
              <ul className="space-y-1 list-disc pl-4">
                {civilization.biblicalEvents.map((ev, idx) => (
                  <li key={`${civilization.id}-ev-${idx}`}>{ev}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-2 pt-2 border-t border-[#E6E4DC] dark:border-[#323B36]">
              <p className="font-mono uppercase tracking-[0.12em] text-[10px] text-[#5C6458] dark:text-[#A4ADA6]">
                Referências nas Escrituras
              </p>
              {civilization.biblicalReferences.map((ref) => (
                <div
                  key={`${civilization.id}-${ref.bookId}-${ref.chapter}-${ref.verse}`}
                  className="p-2.5 rounded-lg bg-[#FAFAF7] dark:bg-[#242B27] border border-[#E6E4DC] dark:border-[#323B36] flex items-start justify-between gap-2"
                >
                  <div>
                    <p className="font-semibold text-[#2C3B24] dark:text-[#82D0C2]">
                      {ref.bookName} {ref.chapter}:{ref.verse}
                    </p>
                    <p className="text-[#5C6458] dark:text-[#B5BDB6] mt-0.5">{ref.note}</p>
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
                    className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded border border-[#D8D4C8] dark:border-[#3B453F] bg-white dark:bg-[#1D2320] text-[#2C3B24] dark:text-[#82D0C2] hover:border-[#2C3B24] dark:hover:border-[#6BC2B2] cursor-pointer"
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
          <div className="space-y-4 text-xs text-[#2A3324] dark:text-[#D5DAD2]">
            <div className="space-y-2">
              <p className="font-mono uppercase tracking-[0.12em] text-[10px] text-[#5C6458] dark:text-[#A4ADA6] flex items-center gap-1.5">
                <Clock className="w-3 h-3 text-[#A6843E] dark:text-[#DFB85C]" />
                Linha do Tempo Histórica
              </p>
              <ol className="space-y-2">
                {civilization.timeline.map((step, idx) => (
                  <li
                    key={`${civilization.id}-tl-${idx}`}
                    className="p-3 rounded-lg bg-[#FAFAF7] dark:bg-[#242B27] border border-[#E6E4DC] dark:border-[#323B36] space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-semibold text-[#A6843E] dark:text-[#DFB85C]">
                        {step.periodLabel}
                      </span>
                      <span className="px-2 py-0.5 rounded border border-[#D8D4C8] dark:border-[#3B453F] bg-white dark:bg-[#1D2320] text-[10px] font-mono text-[#2C3B24] dark:text-[#82D0C2]">
                        {step.sourceKind}
                      </span>
                    </div>
                    <p className="font-semibold text-[#1D2618] dark:text-[#F0EDE4]">{step.title}</p>
                    <p className="text-[#4A5344] dark:text-[#B5BDB6] leading-relaxed">{step.description}</p>
                  </li>
                ))}
              </ol>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-[#E6E4DC] dark:border-[#323B36]">
              <p className="font-mono uppercase tracking-[0.12em] text-[10px] text-[#5C6458] dark:text-[#A4ADA6] flex items-center gap-1.5">
                <ScrollText className="w-3 h-3 text-[#A6843E] dark:text-[#DFB85C]" />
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
            <div className="flex items-center gap-1.5 font-mono uppercase tracking-[0.12em] text-[10px] text-[#5C6458] dark:text-[#A4ADA6]">
              <Scale className="w-3.5 h-3.5 text-[#A6843E] dark:text-[#DFB85C]" />
              <span>Separação Metodológica de Fontes</span>
            </div>

            <div className="p-3 rounded-lg bg-[#F4F6F2] dark:bg-[#192824] border border-[#D8E0D2] dark:border-[#314A43] space-y-1">
              <p className="font-semibold text-[#2C3B24] dark:text-[#82D0C2]">1. Informações Bíblicas</p>
              <p className="text-[#2A3324] dark:text-[#D5DAD2]">
                {civilization.epistemicDistinction.biblicalData}
              </p>
            </div>

            <div className="p-3 rounded-lg bg-[#FAFAF7] dark:bg-[#242B27] border border-[#D8D4C8] dark:border-[#323B36] space-y-1">
              <p className="font-semibold text-[#1D2618] dark:text-[#F0EDE4]">
                2. Registros Históricos e Arqueológicos
              </p>
              <p className="text-[#2A3324] dark:text-[#D5DAD2]">
                {civilization.epistemicDistinction.historicalRecords}
              </p>
            </div>

            <div className="p-3 rounded-lg bg-[#FAF6EC] dark:bg-[#282215] border border-[#E6D9B8] dark:border-[#594722] space-y-1">
              <p className="font-semibold text-[#7A5D20] dark:text-[#DFB85C]">3. Hipóteses Acadêmicas</p>
              <p className="text-[#4F452E] dark:text-[#EFE4CA]">
                {civilization.epistemicDistinction.academicHypotheses}
              </p>
            </div>
          </div>
        )}
              </div>
            }
          />
        </div>
      </div>
    </aside>
  );
}
