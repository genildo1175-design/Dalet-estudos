import {
  ArrowLeft,
  BookMarked,
  BookOpen,
  GitBranch,
  Layers,
  Scale,
  Search,
  ShieldCheck,
} from 'lucide-react';
import type {
  GreekLexiconEntry,
  GreekLexiconHostBridge,
} from './contracts';
import { useDaletWindowMode } from '../ui/DaletBottomSheet';

export interface GreekLexicalSheetProps {
  entry: GreekLexiconEntry;
  hostBridge: GreekLexiconHostBridge;
  onBackToList: () => void;
  onSelectEntryByStrong: (strongCode: string) => void;
}

export function GreekLexicalSheet({
  entry,
  hostBridge,
  onBackToList,
  onSelectEntryByStrong,
}: GreekLexicalSheetProps) {
  const primaryStrong = entry.strongNumbers[0];
  // Gaveta da web (720px): o `lg:` olha a janela do navegador
  // (≥1024px), não a gaveta, e as seções lado a lado (7+5 de 12,
  // a menor com ~220px úteis) ficariam apertadas. Na gaveta cada
  // seção ocupa a linha inteira e o cabeçalho empilha; popup
  // (896px, a largura de hoje), tela cheia e celular não mudam.
  // As grades de 3 em largura total (~600px úteis) cabem e ficam.
  const { mode } = useDaletWindowMode();
  const isDrawer = mode === 'drawer';

  return (
    <article className="min-w-0 space-y-6">
      {/* Navegação superior */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToList}
          className="inline-flex items-center gap-1.5 rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3 py-1.5 text-sm font-medium text-[var(--dalet-text)] transition-colors hover:border-[var(--dalet-border-strong)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>Voltar à lista do Léxico</span>
        </button>

        <div className="flex flex-wrap items-center gap-2 text-sm text-[var(--dalet-text-muted)]">
          <span>Ficha Lexical Individual</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono text-[var(--dalet-olive)]">
            {entry.strongNumbers.join(' / ')}
          </span>
        </div>
      </div>

      {/* Cabeçalho da entrada grega */}
      <section className="min-w-0 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4 sm:p-8">
        <div
          className={`flex min-w-0 flex-col gap-6 border-b border-[var(--dalet-border)] pb-6 ${
            isDrawer ? '' : 'lg:flex-row lg:items-end lg:justify-between'
          }`}
        >
          <div className="min-w-0">
            <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-[var(--dalet-gold)]">
              {entry.partOfSpeech} · Novo Testamento Grego
            </p>
            <div className="mt-2 flex flex-wrap items-baseline gap-4">
              <h2
                lang="el"
                className="dalet-serif min-w-0 text-5xl font-semibold tracking-wide break-words text-[var(--dalet-text)] sm:text-5xl"
              >
                {entry.greekWord}
              </h2>
              <span
                lang="el"
                className="text-lg text-[var(--dalet-text-muted)]"
                title="Forma lexical canônica"
              >
                Forma lexical: {entry.lexicalForm}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-base text-[var(--dalet-text-muted)]">
              <span>
                Transliteração:{' '}
                <strong className="font-semibold italic text-[var(--dalet-text)]">
                  {entry.transliteration}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Pronúncia:{' '}
                <span className="font-mono text-sm text-[var(--dalet-text)]">
                  {entry.pronunciation}
                </span>
              </span>
            </div>
          </div>

          {/* Ações via contratos */}
          <div className="flex flex-wrap items-center gap-2.5">
            {primaryStrong && (
              <button
                type="button"
                onClick={() =>
                  hostBridge.openStrongEntry(primaryStrong, entry.greekWord)
                }
                className="inline-flex items-center gap-1.5 rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-surface-subtle)] px-3.5 py-2 text-sm font-medium text-[var(--dalet-text)] transition-colors hover:border-[var(--dalet-olive)] hover:text-[var(--dalet-olive)]"
              >
                <BookMarked className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Abrir no Strong ({primaryStrong})</span>
              </button>
            )}

            <button
              type="button"
              onClick={() =>
                hostBridge.openConcordanceForWord({
                  greekWord: entry.greekWord,
                  strongCode: primaryStrong,
                })
              }
              className="inline-flex items-center gap-1.5 rounded-md border border-[var(--dalet-olive)] bg-[var(--dalet-olive)] px-3.5 py-2 text-sm font-medium text-[var(--dalet-on-olive)] transition-colors hover:bg-[var(--dalet-olive-deep)]"
            >
              <Search className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>Localizar na Concordância</span>
            </button>
          </div>
        </div>

        {/* Métricas objetivas */}
        <dl className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <dt className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]">
              Raiz (quando identificável)
            </dt>
            <dd className="mt-1 text-base font-medium text-[var(--dalet-text)]">
              {entry.root.identifiable ? (
                <span lang="el">
                  {entry.root.rootForm}{' '}
                  <span className="text-sm italic text-[var(--dalet-text-muted)]">
                    ({entry.root.transliteration})
                  </span>
                </span>
              ) : (
                'Não identificável de modo consensual'
              )}
            </dd>
          </div>

          <div>
            <dt className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]">
              Ocorrências no Novo Testamento
            </dt>
            <dd className="mt-1 font-mono text-lg font-semibold tabular-nums text-[var(--dalet-text)]">
              {entry.ntOccurrencesCount.toLocaleString('pt-BR')} ocorrências
            </dd>
            <p className="mt-0.5 text-[13px] text-[var(--dalet-text-subtle)]">
              {entry.ntOccurrencesScopeNote}
            </p>
          </div>

          <div>
            <dt className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]">
              Número Strong
            </dt>
            <dd className="mt-1.5 flex flex-wrap gap-1.5">
              {entry.strongNumbers.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() =>
                    hostBridge.openStrongEntry(code, entry.greekWord)
                  }
                  className="rounded border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] px-2 py-0.5 font-mono text-sm text-[var(--dalet-olive)] hover:border-[var(--dalet-olive)]"
                >
                  {code}
                </button>
              ))}
            </dd>
          </div>
        </dl>
      </section>

      {/* Definição lexical + Diferentes sentidos vs Flexões */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className={`rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6 ${
            isDrawer ? 'lg:col-span-12' : 'lg:col-span-7'
          }`}>
          <h3 className="dalet-serif text-2xl font-semibold text-[var(--dalet-text)]">
            Definição Lexical
          </h3>
          {entry.definitionPtStatus === 'ia' && (
            <p className="mt-2 inline-block rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] px-2 py-0.5 text-xs font-semibold text-[var(--dalet-gold)]">
              Português · traduzida por IA — não revisada
            </p>
          )}
          {entry.definitionPtStatus === 'revisada' && (
            <p className="mt-2 inline-block rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] px-2 py-0.5 text-xs font-semibold text-[var(--dalet-gold)]">
              Português · revisada
            </p>
          )}
          <ol className="mt-4 space-y-2.5 border-t border-[var(--dalet-border)] pt-4">
            {entry.lexicalDefinitions.map((def, idx) => (
              <li
                key={def}
                className="flex min-w-0 items-baseline gap-3 break-words text-base leading-relaxed text-[var(--dalet-text)]"
              >
                <span className="font-mono text-sm font-semibold tabular-nums text-[var(--dalet-gold)]">
                  0{idx + 1}.
                </span>
                <span>{def}</span>
              </li>
            ))}
          </ol>

          <div className="mt-6 border-t border-[var(--dalet-border)] pt-5">
            <h4 className="dalet-serif text-xl font-semibold text-[var(--dalet-text)]">
              Diferentes Sentidos no Koiné Neotestamentário
            </h4>
            <div className="mt-3 divide-y divide-[var(--dalet-border)]">
              {entry.senses.map((sense) => (
                <div key={sense.id} className="py-3.5 first:pt-1 last:pb-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-sm font-semibold text-[var(--dalet-olive)]">
                      {sense.label}
                    </span>
                    <span className="font-mono text-[13px] text-[var(--dalet-text-subtle)]">
                      Ref.: {sense.exampleReference}
                    </span>
                  </div>
                  <p className="mt-1 text-base font-medium text-[var(--dalet-text)]">
                    {sense.definition}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[var(--dalet-text-muted)]">
                    {sense.contextualNote}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Classe gramatical, Flexões e Raiz */}
        <section className={`rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6 ${
            isDrawer ? 'lg:col-span-12' : 'lg:col-span-5'
          }`}>
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-[var(--dalet-olive)]" strokeWidth={1.75} />
            <h3 className="dalet-serif text-2xl font-semibold text-[var(--dalet-text)]">
              Classe Gramatical & Flexões
            </h3>
          </div>

          <p className="mt-2 text-sm text-[var(--dalet-text-muted)]">
            {entry.partOfSpeech} · {entry.inflectionsSummary}
          </p>

          <div className="mt-4 overflow-hidden rounded-md border border-[var(--dalet-border)]">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] text-[13px] font-semibold uppercase tracking-[0.06em] text-[var(--dalet-text-subtle)]">
                  <th className="px-3 py-2">Flexão / Caso</th>
                  <th className="px-3 py-2">Forma Grega</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--dalet-border)]">
                {entry.inflections.map((inf) => (
                  <tr key={inf.label}>
                    <td className="px-3 py-2.5 align-top">
                      <span className="font-medium text-[var(--dalet-text)]">
                        {inf.label}
                      </span>
                      <p className="mt-0.5 text-[13px] text-[var(--dalet-text-subtle)]">
                        {inf.notes}
                      </p>
                    </td>
                    <td
                      lang="el"
                      className="dalet-serif px-3 py-2.5 align-top text-lg font-medium text-[var(--dalet-olive)]"
                    >
                      {inf.form}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 border-t border-[var(--dalet-border)] pt-3.5 text-sm">
            <p className="font-semibold uppercase tracking-[0.06em] text-[var(--dalet-text-subtle)]">
              Nota Morfológica / Raiz
            </p>
            <p className="mt-1 leading-relaxed text-[var(--dalet-text-muted)]">
              {entry.root.note}
            </p>
          </div>
        </section>
      </div>

      {/* Comparação de traduções + Palavras derivadas */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className={`rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6 ${
            isDrawer ? 'lg:col-span-12' : 'lg:col-span-7'
          }`}>
          <div className="flex items-center gap-2 border-b border-[var(--dalet-border)] pb-3">
            <Scale className="h-4 w-4 text-[var(--dalet-gold)]" strokeWidth={1.75} />
            <h3 className="dalet-serif text-2xl font-semibold text-[var(--dalet-text)]">
              Comparação de Traduções
            </h3>
          </div>

          <div className="mt-3 divide-y divide-[var(--dalet-border)]">
            {entry.translationComparisons.map((item) => (
              <div key={item.id} className="py-3.5 first:pt-1 last:pb-0">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-sm font-semibold text-[var(--dalet-olive)]">
                    {item.approachLabel}
                  </span>
                  <span className="font-mono text-[13px] text-[var(--dalet-text-subtle)]">
                    Ex.: {item.reference}
                  </span>
                </div>
                <p className="mt-1 text-base font-semibold text-[var(--dalet-text)]">
                  {item.rendering}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-[var(--dalet-text-muted)]">
                  {item.rationale}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className={`rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6 ${
            isDrawer ? 'lg:col-span-12' : 'lg:col-span-5'
          }`}>
          <div className="flex items-center gap-2 border-b border-[var(--dalet-border)] pb-3">
            <GitBranch className="h-4 w-4 text-[var(--dalet-olive)]" strokeWidth={1.75} />
            <h3 className="dalet-serif text-2xl font-semibold text-[var(--dalet-text)]">
              Relação com Palavras Derivadas
            </h3>
          </div>

          {entry.derivedWords.length === 0 ? (
            <p className="mt-4 text-sm leading-relaxed text-[var(--dalet-text-muted)]">
              Nenhuma palavra derivada vinculada neste recorte demonstrativo.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-[var(--dalet-border)]">
              {entry.derivedWords.map((rel) => (
                <li key={rel.strongNumber} className="py-3 first:pt-1 last:pb-0">
                  <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-2">
                    <div className="flex min-w-0 flex-wrap items-baseline gap-2.5">
                      <span
                        lang="el"
                        className="dalet-serif text-xl font-semibold text-[var(--dalet-text)]"
                      >
                        {rel.greekWord}
                      </span>
                      <span className="text-sm italic text-[var(--dalet-text-muted)]">
                        {rel.transliteration}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectEntryByStrong(rel.strongNumber)}
                      className="rounded border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] px-2 py-0.5 font-mono text-sm text-[var(--dalet-olive)] hover:border-[var(--dalet-olive)]"
                    >
                      {rel.strongNumber}
                    </button>
                  </div>
                  <p className="mt-1 text-[13px] text-[var(--dalet-text-subtle)]">
                    {rel.partOfSpeech}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[var(--dalet-text-muted)]">
                    {rel.relationNote}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Contexto de utilização + Acesso a versículos */}
      <section className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6">
        <div className="flex items-center gap-2 border-b border-[var(--dalet-border)] pb-3">
          <BookOpen className="h-4 w-4 text-[var(--dalet-olive)]" strokeWidth={1.75} />
          <h3 className="dalet-serif text-2xl font-semibold text-[var(--dalet-text)]">
            Contexto de Utilização no Novo Testamento
          </h3>
        </div>

        <dl className="mt-4 grid grid-cols-1 gap-4 border-b border-[var(--dalet-border)] pb-5 md:grid-cols-3">
          <div>
            <dt className="text-[13px] font-semibold uppercase tracking-[0.06em] text-[var(--dalet-text-subtle)]">
              Distribuição no NT
            </dt>
            <dd className="mt-1 text-sm leading-relaxed text-[var(--dalet-text-muted)]">
              {entry.usageContext.ntCorpusDistribution}
            </dd>
          </div>
          <div>
            <dt className="text-[13px] font-semibold uppercase tracking-[0.06em] text-[var(--dalet-text-subtle)]">
              Pano de Fundo na Septuaginta (LXX)
            </dt>
            <dd className="mt-1 text-sm leading-relaxed text-[var(--dalet-text-muted)]">
              {entry.usageContext.lxxBackground}
            </dd>
          </div>
          <div>
            <dt className="text-[13px] font-semibold uppercase tracking-[0.06em] text-[var(--dalet-text-subtle)]">
              Padrões Sintáticos
            </dt>
            <dd className="mt-1 text-sm leading-relaxed text-[var(--dalet-text-muted)]">
              {entry.usageContext.syntacticPatterns}
            </dd>
          </div>
        </dl>

        <ul className="mt-3 divide-y divide-[var(--dalet-border)]">
          {entry.usageContext.verseReferences.map((refItem) => (
            <li
              key={refItem.id}
              className="flex flex-col gap-3 py-3.5 first:pt-1 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <h4 className="dalet-serif text-lg font-semibold text-[var(--dalet-text)]">
                  {refItem.bookName} {refItem.chapter}:{refItem.verse}
                </h4>
                <p className="mt-0.5 text-sm text-[var(--dalet-text-muted)]">
                  {refItem.excerptNote}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  hostBridge.openVerseInReader({
                    bookId: refItem.bookId,
                    bookName: refItem.bookName,
                    chapter: refItem.chapter,
                    verse: refItem.verse,
                    greekWord: entry.greekWord,
                    strongCode: primaryStrong,
                  })
                }
                className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-[var(--dalet-olive)] px-3 py-1.5 text-sm font-medium text-[var(--dalet-olive)] transition-colors hover:bg-[var(--dalet-olive)] hover:text-[var(--dalet-on-olive)]"
              >
                <BookOpen className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Abrir no Leitor Bíblico</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      {/* Fontes lexicais e licenciamento (Thayer, Abbott-Smith) */}
      <footer className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-5">
        <div className="flex items-center gap-2 border-b border-[var(--dalet-border)] pb-3">
          <ShieldCheck className="h-4 w-4 text-[var(--dalet-olive)]" strokeWidth={1.75} />
          <h3 className="dalet-serif text-xl font-semibold text-[var(--dalet-text)]">
            Fontes Lexicais & Estrutura de Licenciamento
          </h3>
        </div>

        <ul className="mt-3 divide-y divide-[var(--dalet-border)] text-sm">
          {entry.lexicalSources.map((src) => (
            <li key={src.id} className="py-2.5 first:pt-1 last:pb-0">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-semibold text-[var(--dalet-text)]">
                  {src.sourceName}
                </span>
                <span className="font-mono text-[13px] text-[var(--dalet-gold)]">
                  {src.licenseStatus}
                </span>
              </div>
              <p className="mt-0.5 text-[13px] text-[var(--dalet-text-subtle)]">
                {src.authorOrEdition}
              </p>
              <p className="mt-1 leading-relaxed text-[var(--dalet-text-muted)]">
                {src.summaryNote}
              </p>
            </li>
          ))}
        </ul>
      </footer>
    </article>
  );
}
