import { AlertTriangle, BookOpen, GitFork, Users } from 'lucide-react';
import {
  getAncestorsChain,
  getDirectChildren,
  getPersonById,
  getSiblings,
} from './genealogyProvider';
import type { GenealogyHostBridge, GenealogyPersonNode } from './contracts';

interface GenealogyPersonInspectorProps {
  person: GenealogyPersonNode | null;
  onSelectPerson: (person: GenealogyPersonNode) => void;
  hostBridge: GenealogyHostBridge;
}

export function GenealogyPersonInspector({
  person,
  onSelectPerson,
  hostBridge,
}: GenealogyPersonInspectorProps) {
  if (!person) {
    return (
      <aside className="bg-white dark:bg-[#1D2320] border border-[#E6E4DC] dark:border-[#323B36] rounded-xl p-6 shadow-sm xl:sticky xl:top-6">
        <div className="flex items-center gap-2 text-[#A6843E] dark:text-[#DFB85C] mb-2">
          <GitFork className="w-4 h-4" />
          <span className="text-xs font-mono uppercase tracking-[0.14em]">
            Ficha Genealógica
          </span>
        </div>
        <h3 className="font-serif text-2xl text-[#1D2618] dark:text-[#F0EDE4]">
          Selecione um personagem
        </h3>
        <p className="text-sm text-[#5C6458] dark:text-[#B5BDB6] mt-2 leading-relaxed">
          Clique em qualquer nome na árvore ou na lista para visualizar antepassados,
          descendentes, idades registradas nas Escrituras e variantes textuais.
        </p>
      </aside>
    );
  }

  const father = getPersonById(person.fatherId);
  const ancestors = getAncestorsChain(person.id);
  const siblings = getSiblings(person.id);
  const children = getDirectChildren(person.id);

  return (
    <aside className="bg-white dark:bg-[#1D2320] border border-[#E6E4DC] dark:border-[#323B36] rounded-xl p-5 sm:p-6 shadow-sm space-y-5 xl:sticky xl:top-6">
      <div className="space-y-2 border-b border-[#E6E4DC] dark:border-[#323B36] pb-4">
        <p className="text-xs font-mono text-[#A6843E] dark:text-[#DFB85C]">{person.generationLabel}</p>
        <h2 className="font-serif text-3xl text-[#1D2618] dark:text-[#F0EDE4] leading-tight">
          {person.name}
        </h2>
        {person.alternateNames && person.alternateNames.length > 0 && (
          <p className="text-xs text-[#5C6458] dark:text-[#B5BDB6]">
            Nomes alternativos / variantes:{' '}
            <span className="font-medium text-[#1D2618] dark:text-[#F0EDE4]">
              {person.alternateNames.join(' · ')}
            </span>
          </p>
        )}
      </div>

      {/* Idades registradas nas Escrituras */}
      <div className="p-3.5 rounded-lg bg-[#FAFAF7] dark:bg-[#242B27] border border-[#E6E4DC] dark:border-[#323B36] space-y-1.5">
        <h3 className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#5C6458] dark:text-[#A4ADA6]">
          Idades registradas nas Escrituras
        </h3>
        {person.ages ? (
          <div className="space-y-1 text-xs">
            {person.ages.ageAtBirthOfNamedSon && (
              <p className="text-[#1D2618] dark:text-[#F0EDE4] font-mono tabular-nums">
                Ao gerar descendente: {person.ages.ageAtBirthOfNamedSon}
              </p>
            )}
            {person.ages.totalLifespan && (
              <p className="text-[#2C3B24] dark:text-[#82D0C2] font-mono font-semibold tabular-nums">
                Tempo total de vida: {person.ages.totalLifespan}
              </p>
            )}
            {person.ages.note && (
              <p className="text-[#5C6458] dark:text-[#B5BDB6]">{person.ages.note}</p>
            )}
          </div>
        ) : (
          <p className="text-xs text-[#5C6458] dark:text-[#A4ADA6]">
            Idades não informadas no texto bíblico para este personagem.
          </p>
        )}
      </div>

      <p className="text-sm text-[#2A3324] dark:text-[#D5DAD2] leading-relaxed">{person.summary}</p>

      {/* Relações familiares navegáveis */}
      <div className="space-y-3">
        <h3 className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#5C6458] dark:text-[#A4ADA6] flex items-center gap-1.5">
          <Users className="w-3.5 h-3.5 text-[#A6843E] dark:text-[#DFB85C]" />
          Relações Familiares Documentadas
        </h3>

        <dl className="divide-y divide-[#ECEAE2] dark:divide-[#323B36] text-xs border-y border-[#ECEAE2] dark:border-[#323B36]">
          <div className="py-2.5 flex items-start justify-between gap-3">
            <dt className="text-[#5C6458] dark:text-[#A4ADA6] shrink-0">Pai / Ascendente</dt>
            <dd className="text-right">
              {father ? (
                <button
                  type="button"
                  onClick={() => onSelectPerson(father)}
                  className="font-semibold text-[#2C3B24] dark:text-[#82D0C2] hover:text-[#A6843E] dark:hover:text-[#DFB85C] hover:underline cursor-pointer"
                >
                  {father.name}
                </button>
              ) : (
                <span className="text-[#6B7267] dark:text-[#8A948D]">Tronco inicial / não informado</span>
              )}
            </dd>
          </div>

          <div className="py-2.5 flex items-start justify-between gap-3">
            <dt className="text-[#5C6458] dark:text-[#A4ADA6] shrink-0">Antepassados rastreados</dt>
            <dd className="text-right font-mono tabular-nums text-[#1D2618] dark:text-[#F0EDE4]">
              {ancestors.length} geração(ões)
            </dd>
          </div>

          {person.spouseNames && person.spouseNames.length > 0 && (
            <div className="py-2.5 flex items-start justify-between gap-3">
              <dt className="text-[#5C6458] dark:text-[#A4ADA6] shrink-0">Cônjuge(s)</dt>
              <dd className="text-right text-[#1D2618] dark:text-[#F0EDE4]">
                {person.spouseNames.join(', ')}
              </dd>
            </div>
          )}

          {siblings.length > 0 && (
            <div className="py-2.5 space-y-1.5">
              <dt className="text-[#5C6458] dark:text-[#A4ADA6]">Irmãos / Irmãs ({siblings.length})</dt>
              <dd className="flex flex-wrap gap-1.5">
                {siblings.map((sib) => (
                  <button
                    key={`ins-sib-${sib.id}`}
                    type="button"
                    onClick={() => onSelectPerson(sib)}
                    className="px-2 py-1 rounded border border-[#E0DDD3] dark:border-[#3B453F] bg-[#FAFAF7] dark:bg-[#242B27] text-[#2C3B24] dark:text-[#82D0C2] hover:border-[#A6843E] dark:hover:border-[#DFB85C] cursor-pointer"
                  >
                    {sib.name}
                  </button>
                ))}
              </dd>
            </div>
          )}

          <div className="py-2.5 space-y-1.5">
            <dt className="text-[#5C6458] dark:text-[#A4ADA6]">
              Descendentes diretos ({children.length})
            </dt>
            <dd>
              {children.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {children.map((ch) => (
                    <button
                      key={`ins-ch-${ch.id}`}
                      type="button"
                      onClick={() => onSelectPerson(ch)}
                      className="px-2 py-1 rounded border border-[#D8D4C8] dark:border-[#3B453F] bg-white dark:bg-[#1D2320] text-[#2C3B24] dark:text-[#82D0C2] font-medium hover:border-[#2C3B24] dark:hover:border-[#6BC2B2] cursor-pointer"
                    >
                      {ch.name}
                    </button>
                  ))}
                </div>
              ) : (
                <span className="text-[#6B7267] dark:text-[#8A948D]">
                  Sem descendência registrada neste ramo.
                </span>
              )}
            </dd>
          </div>
        </dl>
      </div>

      {/* Omissões, variantes e divergências de interpretação */}
      {person.textualOmissionsOrDivergences && (
        <div className="p-3.5 rounded-lg bg-[#FAF6EC] dark:bg-[#282215] border border-[#E6D9B8] dark:border-[#594722] space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#7A5D20] dark:text-[#DFB85C]">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>Omissões, variantes e divergências textuais</span>
          </div>
          <p className="text-xs text-[#4F452E] dark:text-[#EFE4CA] leading-relaxed">
            {person.textualOmissionsOrDivergences}
          </p>
        </div>
      )}

      {/* Referências bíblicas */}
      <div className="space-y-2 border-t border-[#E6E4DC] dark:border-[#323B36] pt-4">
        <h3 className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#5C6458] dark:text-[#A4ADA6]">
          Referências Bíblicas
        </h3>
        <div className="space-y-2">
          {person.references.map((ref) => (
            <div
              key={`${ref.bookId}-${ref.chapter}-${ref.verse}`}
              className="p-2.5 rounded-lg bg-[#FAFAF7] dark:bg-[#242B27] border border-[#E6E4DC] dark:border-[#323B36] flex items-start justify-between gap-2"
            >
              <div>
                <p className="text-xs font-semibold text-[#2C3B24] dark:text-[#82D0C2]">
                  {ref.bookName} {ref.chapter}:{ref.verse}
                </p>
                <p className="text-xs text-[#5C6458] dark:text-[#B5BDB6] mt-0.5 leading-relaxed">{ref.note}</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  hostBridge.openVerseInReader({
                    bookId: ref.bookId,
                    bookName: ref.bookName,
                    chapter: ref.chapter,
                    verse: ref.verse,
                    personName: person.name,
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
    </aside>
  );
}
