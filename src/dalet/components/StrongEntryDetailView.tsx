import {
  GREEK_MAX_ID,
  HEBREW_MAX_ID,
  type StrongLexicalEntry,
  type StrongOccurrenceItem,
} from '../services/strongLexiconService';
import { DaletButton } from '../ui/DaletButton';
import { DaletIcon } from '../ui/DaletIcons';

interface StrongEntryDetailViewProps {
  entry: StrongLexicalEntry;
  onBackToIndex: () => void;
  onSelectStrongCode: (code: string) => void;
  onOpenVerseInReader: (occurrence: StrongOccurrenceItem, entry: StrongLexicalEntry) => void;
}

/**
 * Página individual da entrada lexical Strong (H0001–H8674 ou G0001–G5624).
 * Exibe todos os campos lexicais exigidos, lista de ocorrências, acesso aos versículos
 * e relação com palavras derivadas quando disponível nos dados.
 */
export function StrongEntryDetailView({
  entry,
  onBackToIndex,
  onSelectStrongCode,
  onOpenVerseInReader,
}: StrongEntryDetailViewProps) {
  const isHebrew = entry.area === 'hebraico';
  const maxId = isHebrew ? HEBREW_MAX_ID : GREEK_MAX_ID;
  const prefix = isHebrew ? 'H' : 'G';

  const prevCode =
    entry.numericId > 1
      ? `${prefix}${String(entry.numericId - 1).padStart(4, '0')}`
      : null;
  const nextCode =
    entry.numericId < maxId
      ? `${prefix}${String(entry.numericId + 1).padStart(4, '0')}`
      : null;

  return (
    <div className="min-w-0 space-y-6">
      {/* Barra superior de retorno e navegação sequencial entre identificadores */}
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
        <DaletButton
          variant="ghost"
          size="sm"
          leadingIcon={<DaletIcon name="arrow-left" size={15} />}
          onClick={onBackToIndex}
        >
          Voltar ao índice {isHebrew ? 'Hebraico' : 'Grego'}
        </DaletButton>

        <div className="flex items-center gap-2">
          <DaletButton
            variant="secondary"
            size="sm"
            disabled={!prevCode}
            leadingIcon={<DaletIcon name="chevron-left" size={14} />}
            onClick={() => prevCode && onSelectStrongCode(prevCode)}
          >
            {prevCode ?? 'Início'}
          </DaletButton>

          <span className="font-dalet-mono text-sm text-[var(--dalet-ink-subtle)] px-1">
            {entry.code}
          </span>

          <DaletButton
            variant="secondary"
            size="sm"
            disabled={!nextCode}
            trailingIcon={<DaletIcon name="chevron-right" size={14} />}
            onClick={() => nextCode && onSelectStrongCode(nextCode)}
          >
            {nextCode ?? 'Fim'}
          </DaletButton>
        </div>
      </div>

      {/* Aviso de transparência sobre dados demonstrativos / dicionários licenciados */}
      <div className="rounded-md bg-[var(--dalet-surface-subtle)] border border-[var(--dalet-gold-300)]/80 px-4 py-3 text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
        <strong className="font-semibold text-[var(--dalet-gold-700)]">
          Transparência lexical:
        </strong>{' '}
        {entry.sourceNotice}
      </div>

      {/* Ficha principal da entrada lexical */}
      <article className="min-w-0 rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-4 sm:p-8 space-y-6">
        <header className="flex min-w-0 flex-col gap-4 pb-6 border-b border-[var(--dalet-border)] sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-[var(--dalet-ink-subtle)]">
              <span className="font-medium text-[var(--dalet-gold-700)]">
                {isHebrew ? 'Hebraico Bíblico (H0001–H8674)' : 'Grego Bíblico (G0001–G5624)'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-dalet-mono font-semibold text-[var(--dalet-olive-950)]">
                {entry.code}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {entry.isDemonstrativeSample
                  ? 'Amostra demonstrativa'
                  : 'Base Strong · Supabase'}
              </span>
            </div>

            <h2
              dir={isHebrew ? 'rtl' : 'ltr'}
              lang={isHebrew ? 'he' : 'el'}
              className="font-dalet-display text-5xl sm:text-5xl font-semibold break-words text-[var(--dalet-olive-950)]"
            >
              {entry.originalWord}
            </h2>
          </div>

          <div className="min-w-0 text-left sm:text-right space-y-0.5">
            <p className="text-sm text-[var(--dalet-ink-subtle)]">Transliteração</p>
            <p className="text-xl font-medium italic break-words text-[var(--dalet-olive-900)]">
              {entry.transliteration}
            </p>
          </div>
        </header>

        {/* Grade estruturada dos campos lexicais obrigatórios */}
        <dl className="grid min-w-0 grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5 text-[17px] leading-relaxed">
          <div className="min-w-0 space-y-1 pb-4 border-b border-[var(--dalet-border)]">
            <dt className="text-sm font-medium text-[var(--dalet-ink-subtle)]">
              Palavra original
            </dt>
            <dd
              dir={isHebrew ? 'rtl' : 'ltr'}
              lang={isHebrew ? 'he' : 'el'}
              className="text-xl font-semibold text-[var(--dalet-olive-950)]"
            >
              {entry.originalWord}
            </dd>
          </div>

          <div className="min-w-0 space-y-1 pb-4 border-b border-[var(--dalet-border)]">
            <dt className="text-sm font-medium text-[var(--dalet-ink-subtle)]">
              {isHebrew ? 'Escrita hebraica' : 'Escrita grega'}
            </dt>
            <dd
              dir={isHebrew ? 'rtl' : 'ltr'}
              lang={isHebrew ? 'he' : 'el'}
              className="text-xl font-medium text-[var(--dalet-ink)]"
            >
              {entry.scriptText}
            </dd>
          </div>

          <div className="min-w-0 space-y-1 pb-4 border-b border-[var(--dalet-border)]">
            <dt className="text-sm font-medium text-[var(--dalet-ink-subtle)]">
              Transliteração
            </dt>
            <dd className="italic break-words text-[var(--dalet-ink)]">{entry.transliteration}</dd>
          </div>

          <div className="min-w-0 space-y-1 pb-4 border-b border-[var(--dalet-border)]">
            <dt className="text-sm font-medium text-[var(--dalet-ink-subtle)]">
              Pronúncia
            </dt>
            <dd className="break-words text-[var(--dalet-ink)]">{entry.pronunciation}</dd>
          </div>

          <div className="min-w-0 space-y-1 pb-4 border-b border-[var(--dalet-border)]">
            <dt className="text-sm font-medium text-[var(--dalet-ink-subtle)]">
              Raiz
            </dt>
            <dd className="flex min-w-0 flex-wrap items-center gap-2 break-words text-[var(--dalet-ink)]">
              <span>{entry.rootInfo}</span>
              {entry.rootCode && (
                <button
                  type="button"
                  onClick={() => onSelectStrongCode(entry.rootCode!)}
                  className="font-dalet-mono text-sm font-medium text-[var(--dalet-gold-700)] hover:underline cursor-pointer"
                >
                  Abrir {entry.rootCode}
                </button>
              )}
            </dd>
          </div>

          <div className="min-w-0 space-y-1 pb-4 border-b border-[var(--dalet-border)]">
            <dt className="text-sm font-medium text-[var(--dalet-ink-subtle)]">
              Classe gramatical
            </dt>
            <dd className="text-[var(--dalet-ink)]">{entry.partOfSpeech}</dd>
          </div>

          <div className="min-w-0 md:col-span-2 space-y-1.5">
            <dt className="flex flex-wrap items-center gap-2 text-sm font-medium text-[var(--dalet-ink-subtle)]">
              Definição
              {entry.definitionPtStatus === 'ia' && (
                <span className="rounded-full border border-[var(--dalet-gold-300)] bg-[var(--dalet-surface-subtle)] px-2 py-0.5 text-xs font-semibold text-[var(--dalet-gold-700)]">
                  Português · traduzida por IA — não revisada
                </span>
              )}
              {entry.definitionPtStatus === 'revisada' && (
                <span className="rounded-full border border-[var(--dalet-gold-300)] bg-[var(--dalet-surface-subtle)] px-2 py-0.5 text-xs font-semibold text-[var(--dalet-gold-700)]">
                  Português · revisada
                </span>
              )}
            </dt>
            <dd className="text-[18px] leading-relaxed break-words text-[var(--dalet-ink)]">
              {entry.definition}
            </dd>
          </div>
        </dl>
      </article>

      {/* 5 & 6. Lista de ocorrências bíblicas + acesso aos versículos */}
      <section
        aria-labelledby="occurrences-heading"
        className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] overflow-hidden"
      >
        <div className="px-4 sm:px-6 py-4 border-b border-[var(--dalet-border)] flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h3
              id="occurrences-heading"
              className="font-dalet-display text-3xl font-semibold break-words text-[var(--dalet-olive-950)]"
            >
              Ocorrências bíblicas
            </h3>
            <p className="text-sm text-[var(--dalet-ink-muted)]">
              {entry.isDemonstrativeSample
                ? 'Lista demonstrativa de passagens com acesso direto ao Leitor Bíblico.'
                : entry.occurrencesCount !== undefined
                  ? `Este verbete ocorre ${entry.occurrencesCount.toLocaleString('pt-BR')} ${entry.occurrencesCount === 1 ? 'vez' : 'vezes'} no texto original (contagem do interlinear completo).`
                  : 'Passagens onde o verbete ocorre no texto original.'}
            </p>
          </div>
          <span className="font-dalet-mono text-base font-semibold text-[var(--dalet-gold-700)]">
            {(entry.occurrencesCount ?? entry.occurrences.length).toLocaleString('pt-BR')}
          </span>
        </div>

        {entry.occurrences.length > 0 ? (
          <div className="divide-y divide-[var(--dalet-border)]">
            {entry.occurrences.map((occ) => (
              <div
                key={occ.id}
                className="px-4 sm:px-6 py-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <p className="font-dalet-display text-xl font-semibold break-words text-[var(--dalet-olive-950)]">
                    {occ.reference}
                  </p>
                  <p className="text-sm break-words text-[var(--dalet-ink-muted)]">
                    {occ.snippetNote}
                  </p>
                </div>

                <DaletButton
                  variant="subtle"
                  size="sm"
                  trailingIcon={<DaletIcon name="arrow-right" size={14} />}
                  onClick={() => onOpenVerseInReader(occ, entry)}
                >
                  Acessar versículo
                </DaletButton>
              </div>
            ))}
          </div>
        ) : (
          <div className="px-6 py-8 text-base text-[var(--dalet-ink-muted)]">
            {entry.isDemonstrativeSample
              ? <>A lista completa de ocorrências bíblicas para <strong>{entry.code}</strong> será preenchida após a integração da concordância léxica licenciada.</>
              : <>São <strong>{(entry.occurrencesCount ?? 0).toLocaleString('pt-BR')} ocorrências</strong> de {entry.code} no texto original. Para ver as passagens uma a uma, toque na palavra no Leitor Bíblico ou busque <strong>{entry.code}</strong> na Pesquisa Avançada / Concordância.</>}
          </div>
        )}
      </section>

      {/* 7. Relação com palavras derivadas */}
      <section
        aria-labelledby="derived-heading"
        className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-6 space-y-4"
      >
        <div>
          <h3
            id="derived-heading"
            className="font-dalet-display text-3xl font-semibold text-[var(--dalet-olive-950)]"
          >
            Palavras derivadas e relacionadas
          </h3>
          <p className="text-sm text-[var(--dalet-ink-muted)]">
            Relações morfológicas exibidas quando os dados lexicais permitirem.
          </p>
        </div>

        {entry.derivedWords.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {entry.derivedWords.map((rel) => (
              <button
                key={rel.code}
                type="button"
                onClick={() => onSelectStrongCode(rel.code)}
                className="min-w-0 rounded-md bg-[var(--dalet-ivory)]/80 border border-[var(--dalet-border)] p-4 text-left hover:border-[var(--dalet-olive-700)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                  <span className="font-dalet-mono text-sm font-medium text-[var(--dalet-gold-700)]">
                    {rel.code}
                  </span>
                  <span className="min-w-0 text-xl font-semibold break-words text-[var(--dalet-olive-950)]">
                    {rel.originalWord}
                  </span>
                </div>
                <p className="text-sm italic break-words text-[var(--dalet-ink-muted)] mt-1">
                  {rel.transliteration}
                </p>
                <p className="text-sm break-words text-[var(--dalet-ink)] mt-1.5">
                  {rel.relationLabel}
                </p>
              </button>
            ))}
          </div>
        ) : (
          <p className="text-base text-[var(--dalet-ink-muted)]">
            Ainda não há dados de derivação conectados para {entry.code}.
          </p>
        )}
      </section>
    </div>
  );
}
