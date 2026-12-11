import { useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Calendar,
  Clock,
  GitFork,
  History,
  Languages,
  MapPin,
  ScrollText,
  Users,
} from 'lucide-react';
import { CHARACTER_CATEGORY_LABELS } from './characterData';
import type {
  BiblicalCharacterEntry,
  CharacterFamilyMemberLink,
  CharacterHostBridge,
} from './contracts';

interface CharacterDossierInspectorProps {
  character: BiblicalCharacterEntry | null;
  onSelectCharacterById: (id: string) => void;
  hostBridge: CharacterHostBridge;
}

type DossierTabId = 'ficha' | 'linha_vida' | 'familia' | 'semelhantes';

function FamilyMemberChip({
  member,
  onSelectCharacterById,
}: {
  member: CharacterFamilyMemberLink;
  onSelectCharacterById: (id: string) => void;
}) {
  if (member.linkedCharacterId) {
    return (
      <button
        type="button"
        onClick={() => onSelectCharacterById(member.linkedCharacterId!)}
        className="text-left px-2.5 py-1.5 rounded-lg border border-[#2C3B24] dark:border-[#314A43] bg-[#F4F6F2] dark:bg-[#192824] text-[#1D2618] dark:text-[#D5DAD2] hover:bg-[#2C3B24] dark:hover:bg-[#6BC2B2] hover:text-[#F5F5F0] dark:hover:text-[#131715] transition-colors cursor-pointer"
      >
        <p className="text-xs font-semibold leading-tight">{member.name}</p>
        <p className="text-[11px] opacity-80 leading-tight mt-0.5">{member.role}</p>
      </button>
    );
  }

  return (
    <div className="px-2.5 py-1.5 rounded-lg border border-[#E6E4DC] dark:border-[#323B36] bg-[#FAFAF7] dark:bg-[#242B27]">
      <p className="text-xs font-medium text-[#1D2618] dark:text-[#F0EDE4] leading-tight">{member.name}</p>
      <p className="text-[11px] text-[#5C6458] dark:text-[#A4ADA6] leading-tight mt-0.5">{member.role}</p>
    </div>
  );
}

export function CharacterDossierInspector({
  character,
  onSelectCharacterById,
  hostBridge,
}: CharacterDossierInspectorProps) {
  const [activeTab, setActiveTab] = useState<DossierTabId>('ficha');

  if (!character) {
    return (
      <aside className="bg-white dark:bg-[#1D2320] border border-[#E6E4DC] dark:border-[#323B36] rounded-xl p-6 shadow-sm xl:sticky xl:top-6">
        <div className="flex items-center gap-2 text-[#A6843E] dark:text-[#DFB85C] mb-2">
          <Users className="w-4 h-4" />
          <span className="text-xs font-mono uppercase tracking-[0.14em]">
            Ficha Enciclopédica
          </span>
        </div>
        <h3 className="font-serif text-2xl text-[#1D2618] dark:text-[#F0EDE4]">
          Selecione um personagem
        </h3>
        <p className="text-sm text-[#5C6458] dark:text-[#B5BDB6] mt-2 leading-relaxed">
          Clique em qualquer cartão do catálogo para examinar nome no idioma original,
          significado documentado, família, genealogia, linha de vida e homônimos.
        </p>
      </aside>
    );
  }

  return (
    <aside className="bg-white dark:bg-[#1D2320] border border-[#E6E4DC] dark:border-[#323B36] rounded-xl p-5 sm:p-6 shadow-sm space-y-5 xl:sticky xl:top-6">
      {/* Cabeçalho fixo do personagem */}
      <header className="space-y-2.5 border-b border-[#E6E4DC] dark:border-[#323B36] pb-4">
        <div className="flex flex-wrap gap-1.5">
          {character.categories.map((cat) => (
            <span
              key={cat}
              className="px-2 py-0.5 rounded border border-[#D8D4C8] dark:border-[#3B453F] bg-[#FAFAF7] dark:bg-[#242B27] text-[11px] font-mono text-[#2C3B24] dark:text-[#82D0C2]"
            >
              {CHARACTER_CATEGORY_LABELS[cat]}
            </span>
          ))}
        </div>

        <h2 className="font-serif text-3xl text-[#1D2618] dark:text-[#F0EDE4] leading-tight">
          {character.name}
        </h2>

        {/* Idioma original e Strong */}
        <div className="p-3 rounded-lg bg-[#FAFAF7] dark:bg-[#242B27] border border-[#E6E4DC] dark:border-[#323B36] space-y-1">
          <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[#5C6458] dark:text-[#A4ADA6]">
            <span className="inline-flex items-center gap-1.5">
              <Languages className="w-3.5 h-3.5 text-[#A6843E] dark:text-[#DFB85C]" />
              <span>Nome original ({character.originalName.language})</span>
            </span>
            {character.originalName.strongCode && (
              <span className="text-[#2C3B24] dark:text-[#82D0C2] font-semibold">
                {character.originalName.strongCode}
              </span>
            )}
          </div>
          <p className="text-base font-medium text-[#1D2618] dark:text-[#F0EDE4]">
            {character.originalName.script}{' '}
            <span className="text-xs font-mono text-[#5C6458] dark:text-[#A4ADA6]">
              ({character.originalName.transliteration})
            </span>
          </p>
        </div>

        {/* Significado do nome */}
        <div
          className={`p-3 rounded-lg border text-xs space-y-1 ${
            character.nameMeaningDocumented
              ? 'bg-[#F4F6F2] dark:bg-[#192824] border-[#D8E0D2] dark:border-[#314A43] text-[#2A3324] dark:text-[#D5DAD2]'
              : 'bg-[#FAF6EC] dark:bg-[#282215] border-[#E6D9B8] dark:border-[#594722] text-[#4F452E] dark:text-[#EFE4CA]'
          }`}
        >
          <div className="flex items-center gap-1.5 font-semibold">
            {!character.nameMeaningDocumented && (
              <AlertCircle className="w-3.5 h-3.5 text-[#8B6B2B] dark:text-[#DFB85C] shrink-0" />
            )}
            <span>
              {character.nameMeaningDocumented
                ? 'Significado do nome (documentado)'
                : 'Significado etimológico não comprovado'}
            </span>
          </div>
          <p className="leading-relaxed">{character.nameMeaning}</p>
        </div>

        {/* Período e locais */}
        <div className="grid grid-cols-1 gap-2 text-xs pt-1">
          <div className="flex items-start gap-2 text-[#2A3324] dark:text-[#D5DAD2]">
            <Calendar className="w-3.5 h-3.5 text-[#A6843E] dark:text-[#DFB85C] shrink-0 mt-0.5" />
            <span>
              <strong className="font-semibold text-[#1D2618] dark:text-[#F0EDE4]">Período histórico:</strong>{' '}
              {character.historicalPeriod}
            </span>
          </div>
          <div className="flex items-start gap-2 text-[#2A3324] dark:text-[#D5DAD2]">
            <MapPin className="w-3.5 h-3.5 text-[#A6843E] dark:text-[#DFB85C] shrink-0 mt-0.5" />
            <span>
              <strong className="font-semibold text-[#1D2618] dark:text-[#F0EDE4]">Locais de atuação:</strong>{' '}
              {character.locations.join(' · ')}
            </span>
          </div>
        </div>
      </header>

      {/* Navegação interna da ficha */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 p-1 rounded-xl bg-[#FAFAF7] dark:bg-[#242B27] border border-[#E6E4DC] dark:border-[#323B36]">
        {(
          [
            { id: 'ficha', label: 'Contexto' },
            { id: 'linha_vida', label: `Linha (${character.lifeline.length})` },
            { id: 'familia', label: 'Família' },
            { id: 'semelhantes', label: `Homônimos (${character.similarNames.length})` },
          ] as Array<{ id: DossierTabId; label: string }>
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

      {/* Conteúdo da aba ativa */}
      {activeTab === 'ficha' && (
        <div className="space-y-4">
          <div className="space-y-1.5">
            <h3 className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#5C6458] dark:text-[#A4ADA6] flex items-center gap-1.5">
              <History className="w-3.5 h-3.5 text-[#A6843E] dark:text-[#DFB85C]" />
              Contexto Histórico e Síntese
            </h3>
            <p className="text-sm text-[#1D2618] dark:text-[#F0EDE4] leading-relaxed">{character.summary}</p>
            <p className="text-xs text-[#4A5344] dark:text-[#B5BDB6] leading-relaxed bg-[#FAFAF7] dark:bg-[#242B27] p-3 rounded-lg border border-[#E6E4DC] dark:border-[#323B36]">
              {character.historicalContext}
            </p>
          </div>

          <div className="space-y-1.5">
            <h3 className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#5C6458] dark:text-[#A4ADA6] flex items-center gap-1.5">
              <ScrollText className="w-3.5 h-3.5 text-[#A6843E] dark:text-[#DFB85C]" />
              Acontecimentos Relacionados
            </h3>
            <ul className="space-y-1 text-xs text-[#2A3324] dark:text-[#D5DAD2] list-disc pl-4">
              {character.relatedEvents.map((ev, idx) => (
                <li key={`${character.id}-ev-${idx}`}>{ev}</li>
              ))}
            </ul>
          </div>

          {character.relatedCharacters.length > 0 && (
            <div className="space-y-1.5">
              <h3 className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#5C6458] dark:text-[#A4ADA6]">
                Relações com Outros Personagens
              </h3>
              <div className="space-y-1.5">
                {character.relatedCharacters.map((rel, idx) => (
                  <div
                    key={`${character.id}-rel-${idx}`}
                    className="p-2.5 rounded-lg bg-[#FAFAF7] dark:bg-[#242B27] border border-[#E6E4DC] dark:border-[#323B36] flex items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#1D2618] dark:text-[#F0EDE4]">{rel.name}</p>
                      <p className="text-[#5C6458] dark:text-[#B5BDB6]">{rel.relationship}</p>
                    </div>
                    {rel.linkedCharacterId && (
                      <button
                        type="button"
                        onClick={() => onSelectCharacterById(rel.linkedCharacterId!)}
                        className="shrink-0 px-2.5 py-1 rounded border border-[#D8D4C8] dark:border-[#3B453F] bg-white dark:bg-[#1D2320] text-[#2C3B24] dark:text-[#82D0C2] font-medium hover:border-[#2C3B24] dark:hover:border-[#6BC2B2] cursor-pointer"
                      >
                        Abrir ficha
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Referências bíblicas */}
          <div className="space-y-2 pt-2 border-t border-[#E6E4DC] dark:border-[#323B36]">
            <h3 className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#5C6458] dark:text-[#A4ADA6]">
              Referências Bíblicas
            </h3>
            <div className="space-y-2">
              {character.references.map((ref) => (
                <div
                  key={`${character.id}-${ref.bookId}-${ref.chapter}-${ref.verse}`}
                  className="p-2.5 rounded-lg bg-[#FAFAF7] dark:bg-[#242B27] border border-[#E6E4DC] dark:border-[#323B36] flex items-start justify-between gap-2"
                >
                  <div>
                    <p className="text-xs font-semibold text-[#2C3B24] dark:text-[#82D0C2]">
                      {ref.bookName} {ref.chapter}:{ref.verse}
                    </p>
                    <p className="text-xs text-[#5C6458] dark:text-[#B5BDB6] mt-0.5 leading-relaxed">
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
                        characterName: character.name,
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
        </div>
      )}

      {activeTab === 'linha_vida' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#5C6458] dark:text-[#A4ADA6] flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#A6843E] dark:text-[#DFB85C]" />
              Linha de Vida Bíblica
            </h3>
            {hostBridge.openInChronology && (
              <button
                type="button"
                onClick={() => hostBridge.openInChronology?.(character.name)}
                className="text-[11px] font-medium text-[#2C3B24] dark:text-[#82D0C2] hover:text-[#A6843E] dark:hover:text-[#DFB85C] hover:underline cursor-pointer"
              >
                Abrir Cronologia →
              </button>
            )}
          </div>

          <ol className="space-y-3">
            {character.lifeline.map((step) => (
              <li
                key={`${character.id}-life-${step.orderLabel}`}
                className="p-3 rounded-lg bg-[#FAFAF7] dark:bg-[#242B27] border border-[#E6E4DC] dark:border-[#323B36] space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#A6843E] dark:text-[#DFB85C] font-semibold">
                    Marco {step.orderLabel}
                  </span>
                  <span className="text-[11px] font-mono text-[#5C6458] dark:text-[#A4ADA6]">
                    {step.reference}
                  </span>
                </div>
                <p className="text-sm font-semibold text-[#1D2618] dark:text-[#F0EDE4]">{step.title}</p>
                <p className="text-xs text-[#4A5344] dark:text-[#B5BDB6] leading-relaxed">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      )}

      {activeTab === 'familia' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#5C6458] dark:text-[#A4ADA6] flex items-center gap-1.5">
              <GitFork className="w-3.5 h-3.5 text-[#A6843E] dark:text-[#DFB85C]" />
              Árvore Familiar e Genealogia
            </h3>
            {hostBridge.openInGenealogies && (
              <button
                type="button"
                onClick={() => hostBridge.openInGenealogies?.(character.name)}
                className="text-[11px] font-medium text-[#2C3B24] dark:text-[#82D0C2] hover:text-[#A6843E] dark:hover:text-[#DFB85C] hover:underline cursor-pointer"
              >
                Ver em Genealogias →
              </button>
            )}
          </div>

          <p className="text-xs text-[#2A3324] dark:text-[#D5DAD2] leading-relaxed p-3 rounded-lg bg-[#FAFAF7] dark:bg-[#242B27] border border-[#E6E4DC] dark:border-[#323B36]">
            {character.genealogySummary}
          </p>

          <div className="space-y-3">
            <div>
              <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#6B7267] dark:text-[#A4ADA6] mb-1.5">
                Pais / Ascendentes imediatos
              </p>
              {character.family.parents.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {character.family.parents.map((m, idx) => (
                    <FamilyMemberChip
                      key={`par-${idx}`}
                      member={m}
                      onSelectCharacterById={onSelectCharacterById}
                    />
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#6B7267] dark:text-[#A4ADA6]">Não registrados no texto bíblico.</p>
              )}
            </div>

            {character.family.spouses.length > 0 && (
              <div>
                <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#6B7267] dark:text-[#A4ADA6] mb-1.5">
                  Cônjuge(s)
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {character.family.spouses.map((m, idx) => (
                    <FamilyMemberChip
                      key={`spo-${idx}`}
                      member={m}
                      onSelectCharacterById={onSelectCharacterById}
                    />
                  ))}
                </div>
              </div>
            )}

            {character.family.siblings.length > 0 && (
              <div>
                <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#6B7267] dark:text-[#A4ADA6] mb-1.5">
                  Irmãos / Irmãs
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {character.family.siblings.map((m, idx) => (
                    <FamilyMemberChip
                      key={`sib-${idx}`}
                      member={m}
                      onSelectCharacterById={onSelectCharacterById}
                    />
                  ))}
                </div>
              </div>
            )}

            <div>
              <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#6B7267] dark:text-[#A4ADA6] mb-1.5">
                Descendentes diretos
              </p>
              {character.family.children.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {character.family.children.map((m, idx) => (
                    <FamilyMemberChip
                      key={`chi-${idx}`}
                      member={m}
                      onSelectCharacterById={onSelectCharacterById}
                    />
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#6B7267] dark:text-[#A4ADA6]">
                  Nenhuma descendência direta registrada no texto.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'semelhantes' && (
        <div className="space-y-3">
          <h3 className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#5C6458] dark:text-[#A4ADA6]">
            Personagens com Nomes Semelhantes / Homônimos
          </h3>
          {character.similarNames.length > 0 ? (
            <div className="space-y-2.5">
              {character.similarNames.map((sim, idx) => (
                <div
                  key={`${character.id}-sim-${idx}`}
                  className="p-3 rounded-lg bg-[#FAFAF7] dark:bg-[#242B27] border border-[#E6E4DC] dark:border-[#323B36] space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#1D2618] dark:text-[#F0EDE4]">{sim.name}</p>
                    <span className="text-[11px] font-mono text-[#A6843E] dark:text-[#DFB85C]">
                      {sim.reference}
                    </span>
                  </div>
                  <p className="text-xs text-[#4A5344] dark:text-[#B5BDB6] leading-relaxed">
                    {sim.distinction}
                  </p>
                  {sim.linkedCharacterId && (
                    <button
                      type="button"
                      onClick={() => onSelectCharacterById(sim.linkedCharacterId!)}
                      className="inline-flex items-center px-2.5 py-1 text-[11px] font-medium rounded border border-[#D8D4C8] dark:border-[#3B453F] bg-white dark:bg-[#1D2320] text-[#2C3B24] dark:text-[#82D0C2] hover:border-[#2C3B24] dark:hover:border-[#6BC2B2] cursor-pointer"
                    >
                      Comparar ficha →
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#5C6458] dark:text-[#B5BDB6]">
              Não há homônimos bíblicos relevantes registrados para este nome.
            </p>
          )}
        </div>
      )}
    </aside>
  );
}
