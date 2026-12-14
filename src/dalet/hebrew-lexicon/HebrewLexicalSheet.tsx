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
  HebrewLexiconEntry,
  HebrewLexiconHostBridge,
} from './contracts';
import { useDaletWindowMode } from '../ui/DaletBottomSheet';

export interface HebrewLexicalSheetProps {
  entry: HebrewLexiconEntry;
  hostBridge: HebrewLexiconHostBridge;
  onBackToList: () => void;
  onSelectEntryByStrong: (strongCode: string) => void;
}

const ROOT_STATUS_LABEL: Record<HebrewLexiconEntry['root']['status'], string> = {
  attested: 'Raiz atestada no corpus bíblico',
  primary: 'Substantivo primário (sem raiz verbal derivada)',
  debated: 'Etimologia primária debatida na filologia',
};

export function HebrewLexicalSheet({
  entry,
  hostBridge,
  onBackToList,
  onSelectEntryByStrong,
}: HebrewLexicalSheetProps) {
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
      {/* Navegação superior da ficha */}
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

      {/* Cabeçalho principal do verbete */}
      <section className="min-w-0 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4 sm:p-8">
        <div
          className={`flex min-w-0 flex-col gap-6 border-b border-[var(--dalet-border)] pb-6 ${
            isDrawer ? '' : 'lg:flex-row lg:items-end lg:justify-between'
          }`}
        >
          <div className="min-w-0">
            <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-[var(--dalet-gold)]">
              {entry.partOfSpeech} · Antigo Testamento
            </p>
            <div className="mt-2 flex flex-wrap items-baseline gap-4">
              <h2
                dir="rtl"
                lang="he"
                className="dalet-serif min-w-0 text-5xl font-semibold tracking-wide break-words text-[var(--dalet-text)] sm:text-5xl"
              >
                {entry.hebrewWord}
              </h2>
              <span
                dir="rtl"
                lang="he"
                className="text-xl text-[var(--dalet-text-subtle)]"
                title="Forma consonantal sem niqqud"
              >
                ({entry.unpointedWord})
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

          {/* Ações integradas via contratos */}
          <div className="flex flex-wrap items-center gap-2.5">
            {primaryStrong && (
              <button
                type="button"
                onClick={() =>
                  hostBridge.openStrongEntry(primaryStrong, entry.hebrewWord)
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
                  hebrewWord: entry.hebrewWord,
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

        {/* Métricas objetivas da entrada */}
        <dl className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <dt className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]">
              Raiz Hebraica
            </dt>
            <dd className="mt-1 flex items-baseline gap-2 text-base font-medium text-[var(--dalet-text)]">
              <span dir="rtl" lang="he" className="dalet-serif text-xl">
                {entry.root.consonants}
              </span>
              <span className="text-sm italic text-[var(--dalet-text-muted)]">
                ({entry.root.transliteration})
              </span>
            </dd>
          </div>

          <div>
            <dt className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]">
              Ocorrências no Antigo Testamento
            </dt>
            <dd className="mt-1 font-mono text-lg font-semibold tabular-nums text-[var(--dalet-text)]">
              {entry.otOccurrencesCount.toLocaleString('pt-BR')} ocorrências
            </dd>
            <p className="mt-0.5 text-[13px] text-[var(--dalet-text-subtle)]">
              {entry.otOccurrencesScopeNote}
            </p>
          </div>

          <div>
            <dt className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]">
              Números Strong Correspondentes
            </dt>
            <dd className="mt-1.5 flex flex-wrap gap-1.5">
              {entry.strongNumbers.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() =>
                    hostBridge.openStrongEntry(code, entry.hebrewWord)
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

      {/* Definições lexicais + Morfologia e Forma Verbal */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className={`rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6 ${
            isDrawer ? 'lg:col-span-12' : 'lg:col-span-7'
          }`}>
          <h3 className="dalet-serif text-2xl font-semibold text-[var(--dalet-text)]">
            Definições Lexicais
          </h3>
          <p className="mt-1 text-sm text-[var(--dalet-text-subtle)]">
            Acepcões fundamentais registradas pela lexicografia semântica do hebraico bíblico.
          </p>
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

          {/* Significados possíveis conforme o contexto */}
          <div className="mt-6 border-t border-[var(--dalet-border)] pt-5">
            <h4 className="dalet-serif text-xl font-semibold text-[var(--dalet-text)]">
              Significados Possíveis Conforme o Contexto
            </h4>
            <div className="mt-3 divide-y divide-[var(--dalet-border)]">
              {entry.contextualMeanings.map((ctx) => (
                <div key={ctx.id} className="py-3.5 first:pt-1 last:pb-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-sm font-semibold text-[var(--dalet-olive)]">
                      {ctx.contextLabel}
                    </span>
                    <span className="font-mono text-[13px] text-[var(--dalet-text-subtle)]">
                      Ref.: {ctx.exampleReference}
                    </span>
                  </div>
                  <p className="mt-1 text-base font-medium text-[var(--dalet-text)]">
                    {ctx.meaning}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[var(--dalet-text-muted)]">
                    {ctx.usageNote}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Morfologia, Gênero, Singular/Plural, Forma Verbal e Raiz */}
        <section className={`rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6 ${
            isDrawer ? 'lg:col-span-12' : 'lg:col-span-5'
          }`}>
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-[var(--dalet-olive)]" strokeWidth={1.75} />
            <h3 className="dalet-serif text-2xl font-semibold text-[var(--dalet-text)]">
              Morfologia & Estrutura
            </h3>
          </div>

          <dl className="mt-4 divide-y divide-[var(--dalet-border)] border-t border-[var(--dalet-border)] text-sm">
            <div className="py-3">
              <dt className="font-semibold uppercase tracking-[0.06em] text-[var(--dalet-text-subtle)]">
                Classe Gramatical
              </dt>
              <dd className="mt-1 text-base font-medium text-[var(--dalet-text)]">
                {entry.partOfSpeech}
              </dd>
            </div>

            <div className="py-3">
              <dt className="font-semibold uppercase tracking-[0.06em] text-[var(--dalet-text-subtle)]">
                Singular & Estado Construto
              </dt>
              <dd className="mt-1 text-base text-[var(--dalet-text)]" dir="auto">
                {entry.morphology.singular}
              </dd>
            </div>

            <div className="py-3">
              <dt className="font-semibold uppercase tracking-[0.06em] text-[var(--dalet-text-subtle)]">
                Plural
              </dt>
              <dd className="mt-1 text-base text-[var(--dalet-text)]" dir="auto">
                {entry.morphology.plural}
              </dd>
            </div>

            <div className="py-3">
              <dt className="font-semibold uppercase tracking-[0.06em] text-[var(--dalet-text-subtle)]">
                Gênero & Observações Morfológicas
              </dt>
              <dd className="mt-1 text-base font-medium text-[var(--dalet-text)]">
                {entry.morphology.gender}
              </dd>
              <p className="mt-1 leading-relaxed text-[var(--dalet-text-muted)]">
                {entry.morphology.constructNotes}
              </p>
            </div>

            <div className="py-3">
              <dt className="font-semibold uppercase tracking-[0.06em] text-[var(--dalet-text-subtle)]">
                Forma Verbal (Binyanim / Troncos)
              </dt>
              {entry.verbalForm.applicable ? (
                <dd className="mt-1.5 space-y-2">
                  <ul className="space-y-1 text-base text-[var(--dalet-text)]">
                    {entry.verbalForm.binyanim.map((binyan) => (
                      <li key={binyan}>· {binyan}</li>
                    ))}
                  </ul>
                  <p className="leading-relaxed text-[var(--dalet-text-muted)]">
                    {entry.verbalForm.aspectNotes}
                  </p>
                </dd>
              ) : (
                <dd className="mt-1 leading-relaxed text-[var(--dalet-text-muted)]">
                  Não aplicável como forma verbal. {entry.verbalForm.aspectNotes}
                </dd>
              )}
            </div>

            <div className="py-3 pb-0">
              <dt className="font-semibold uppercase tracking-[0.06em] text-[var(--dalet-text-subtle)]">
                Estatuto da Raiz / Etimologia
              </dt>
              <dd className="mt-1 font-medium text-[var(--dalet-olive)]">
                {ROOT_STATUS_LABEL[entry.root.status]}
              </dd>
              <p className="mt-1 leading-relaxed text-[var(--dalet-text-muted)]">
                {entry.root.note}
              </p>
            </div>
          </dl>
        </section>
      </div>

      {/* Comparação metodológica: Lexical vs Contextual vs Teológico */}
      <section className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6">
        <div className="flex items-start gap-2.5 border-b border-[var(--dalet-border)] pb-4">
          <Scale className="mt-0.5 h-4 w-4 shrink-0 text-[var(--dalet-gold)]" strokeWidth={1.75} />
          <div>
            <h3 className="dalet-serif text-2xl font-semibold text-[var(--dalet-text)]">
              Comparação entre Diferentes Sentidos da Palavra
            </h3>
            <p className="mt-0.5 text-sm text-[var(--dalet-text-muted)]">
              Separação metodológica rigorosa entre significado lexical, uso
              contextual imediato e interpretação teológica sistemática.
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-3 md:divide-x md:divide-[var(--dalet-border)]">
          {entry.senseComparison.map((item, idx) => (
            <div
              key={item.dimension}
              className={idx > 0 ? 'md:pl-6' : undefined}
            >
              <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-gold)]">
                0{idx + 1}. Nível {item.dimension === 'lexical' ? 'Lexical' : item.dimension === 'contextual' ? 'Contextual' : 'Teológico'}
              </p>
              <h4 className="dalet-serif mt-1 text-xl font-semibold text-[var(--dalet-text)]">
                {item.title}
              </h4>
              <p className="mt-2 text-base leading-relaxed text-[var(--dalet-text)]">
                {item.summary}
              </p>
              <p className="mt-3 border-t border-[var(--dalet-border)] pt-2.5 text-sm leading-relaxed text-[var(--dalet-text-muted)]">
                {item.cautionNote}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Palavras derivadas + Acesso aos versículos */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Palavras derivadas */}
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
              Nenhuma derivação consensual direta vinculada neste verbete sem
              recorrer a hipóteses etimológicas não comprovadas.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-[var(--dalet-border)]">
              {entry.derivedWords.map((rel) => (
                <li key={rel.strongNumber} className="py-3 first:pt-1 last:pb-0">
                  <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-2">
                    <div className="flex min-w-0 flex-wrap items-baseline gap-2.5">
                      <span dir="rtl" lang="he" className="dalet-serif text-xl font-semibold text-[var(--dalet-text)]">
                        {rel.hebrewWord}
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

        {/* Acesso aos versículos */}
        <section className={`rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6 ${
            isDrawer ? 'lg:col-span-12' : 'lg:col-span-7'
          }`}>
          <div className="flex items-center justify-between gap-3 border-b border-[var(--dalet-border)] pb-3">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-[var(--dalet-olive)]" strokeWidth={1.75} />
              <h3 className="dalet-serif text-2xl font-semibold text-[var(--dalet-text)]">
                Acesso aos Versículos no Antigo Testamento
              </h3>
            </div>
            <span className="font-mono text-sm tabular-nums text-[var(--dalet-text-subtle)]">
              {entry.verseReferences.length} referência(s) destacadas
            </span>
          </div>

          <ul className="mt-3 divide-y divide-[var(--dalet-border)]">
            {entry.verseReferences.map((refItem) => (
              <li
                key={refItem.id}
                className="flex flex-col gap-3 py-3.5 first:pt-1 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <h4 className="dalet-serif text-lg font-semibold text-[var(--dalet-text)]">
                    {refItem.bookName} {refItem.chapter}:{refItem.verse}
                  </h4>
                  <p className="mt-0.5 text-sm text-[var(--dalet-text-muted)]">
                    {refItem.contextExcerpt}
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
                      hebrewWord: entry.hebrewWord,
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
      </div>

      {/* Identificação explícita da fonte lexical */}
      <footer className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-5 text-sm">
        <div className="flex items-start gap-2.5">
          <ShieldCheck
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--dalet-olive)]"
            strokeWidth={1.75}
          />
          <div className="space-y-1">
            <p className="font-semibold text-[var(--dalet-text)]">
              Fonte Lexical Utilizada: {entry.lexicalSource.sourceName}
            </p>
            <p className="text-[var(--dalet-text-muted)]">
              Regime / Licenciamento: {entry.lexicalSource.licenseType}
            </p>
            <p className="text-[var(--dalet-text-subtle)]">
              {entry.lexicalSource.verificationNote}
            </p>
          </div>
        </div>
      </footer>
    </article>
  );
}
