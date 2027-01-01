/**
 * Chave Exegética completa do capítulo — Léxico, Hermenêutica,
 * Exegese e Glossário — no arranjo dos prints de Genildo.
 *
 * O texto no original, a transliteração, a categoria e as contagens
 * do Glossário vêm dos tokens reais do interlinear (Supabase, capítulo
 * inteiro numa consulta). Explicações, hermenêutica, interpretação e
 * glossário comentado são conteúdo nosso gerado por IA em lotes por
 * capítulo (exegeticalKeyService), com selo honesto. Capítulo ainda
 * sem lote cai para a Chave anterior (fallback), sem inventar texto.
 */
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { BiblicalBook, ReaderVerse } from '../../data/biblicalBooks';
import type { InterlinearWordToken } from '../../data/interlinearData';
import { createInterlinearProvider } from '../../interlinear/interlinearProvider';
import {
  EXEGETICAL_KEY_SEAL,
  loadExegeticalKey,
  type ExegeticalChapter,
  type ExegeticalKeyword,
} from '../../services/exegeticalKeyService';
import { DaletIcon, type DaletIconName } from '../../ui';

export interface ReaderExegeticalKeyProps {
  currentBook: BiblicalBook;
  currentChapter: number;
  contextVerse: ReaderVerse | null;
  onOpenWord: (code: string, verse: ReaderVerse) => void;
  onJumpToReference: (bookId: string, chapter: number, verse: number) => void;
  /** Atalho palavra → departamento do Centro de Estudos (lote 2). */
  onOpenCentro?: (departamento: string, palavra?: { code: string; original: string; transliteration: string; meaning: string; verse: number }) => void;
  /** Chave anterior, usada em capítulo ainda sem lote completo. */
  fallback: ReactNode;
}

type TabId = 'lexico' | 'hermeneutica' | 'exegese' | 'glossario';

const TABS: { id: TabId; label: string }[] = [
  { id: 'lexico', label: 'Léxico' },
  { id: 'hermeneutica', label: 'Hermenêutica' },
  { id: 'exegese', label: 'Exegese' },
  { id: 'glossario', label: 'Glossário' },
];

/** Texto com referências [[cap:vers]] / [[bookId cap:vers|Rótulo]] clicáveis. */
function RichText({
  text,
  bookId,
  onJumpToReference,
}: {
  text: string;
  bookId: string;
  onJumpToReference: ReaderExegeticalKeyProps['onJumpToReference'];
}) {
  const parts = text.split(/(\[\[[^\]]+\]\])/g);
  return (
    <>
      {parts.map((part, index) => {
        const match = part.match(/^\[\[(.+)\]\]$/);
        if (!match) return <span key={index}>{part}</span>;
        const [target, label] = match[1].split('|').map((s) => s.trim());
        const sameBook = target.match(/^(\d+):(\d+)$/);
        const otherBook = target.match(/^([a-z0-9]+)\s+(\d+):(\d+)$/);
        const ref = sameBook
          ? { book: bookId, chapter: +sameBook[1], verse: +sameBook[2] }
          : otherBook
            ? {
                book: otherBook[1],
                chapter: +otherBook[2],
                verse: +otherBook[3],
              }
            : null;
        if (!ref) return <span key={index}>{label ?? target}</span>;
        return (
          <button
            key={index}
            type="button"
            onClick={() =>
              onJumpToReference(ref.book, ref.chapter, ref.verse)
            }
            className="mx-0.5 inline-flex min-h-[24px] items-center rounded-md bg-[var(--dalet-gold-100)] px-1.5 align-baseline text-[13px] font-bold text-[var(--dalet-wine)] cursor-pointer hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
          >
            {label ?? target}
          </button>
        );
      })}
    </>
  );
}

function FieldLabel({ children }: { children: ReactNode }) {
  return (
    <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--dalet-gold-700)]">
      {children}
    </p>
  );
}

export function ReaderExegeticalKey(props: ReaderExegeticalKeyProps) {
  const { currentBook, currentChapter, contextVerse } = props;
  const [data, setData] = useState<ExegeticalChapter | null | undefined>(
    undefined,
  );
  const [tokensByVerse, setTokensByVerse] = useState<Map<
    number,
    InterlinearWordToken[]
  > | null>(null);
  const [tokensNotice, setTokensNotice] = useState('');
  const [tab, setTab] = useState<TabId>('lexico');
  const verseRefs = useRef(new Map<number, HTMLElement>());

  useEffect(() => {
    let alive = true;
    setData(undefined);
    setTokensByVerse(null);
    setTokensNotice('');
    loadExegeticalKey(currentBook.id, currentChapter).then((result) => {
      if (alive) setData(result);
    });
    createInterlinearProvider()
      .getChapter(currentBook.id, currentChapter)
      .then((result) => {
        if (!alive) return;
        setTokensByVerse(result.tokensByVerse);
        setTokensNotice(result.notice);
      })
      .catch(() => {
        if (alive) {
          setTokensByVerse(new Map());
          setTokensNotice('Não consegui consultar o interlinear agora.');
        }
      });
    return () => {
      alive = false;
    };
  }, [currentBook.id, currentChapter]);

  // Ao abrir no Léxico, rola até o versículo em foco (sem selecionar nada).
  useEffect(() => {
    if (tab !== 'lexico' || !data || !contextVerse) return;
    const el = verseRefs.current.get(contextVerse.number);
    if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }, [tab, data, contextVerse]);

  const glossaryOccurrences = useMemo(() => {
    const map = new Map<string, { verses: number[]; total: number }>();
    if (!tokensByVerse) return map;
    for (const [verse, tokens] of tokensByVerse) {
      for (const token of tokens) {
        const code = token.strongCode.trim().toUpperCase();
        if (!code) continue;
        const entry = map.get(code) ?? { verses: [], total: 0 };
        entry.total += 1;
        if (!entry.verses.includes(verse)) entry.verses.push(verse);
        map.set(code, entry);
      }
    }
    for (const entry of map.values()) entry.verses.sort((a, b) => a - b);
    return map;
  }, [tokensByVerse]);

  if (data === undefined) {
    return (
      <p className="text-[15px] text-[var(--dalet-ink-muted)]">
        Abrindo a chave exegética de {currentBook.name} {currentChapter}…
      </p>
    );
  }
  if (data === null) return (<>
      {props.onOpenCentro && (
        <p className="mb-3">
          <button type="button" onClick={() => props.onOpenCentro?.('centro-pesquisa')}
            className="min-h-[36px] text-sm font-semibold text-[var(--dalet-gold-700)] underline underline-offset-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]">
            Estudar este capítulo no Centro de Estudos
          </button>
        </p>
      )}
      {props.fallback}
    </>);

  const isHebrew = currentBook.testament === 'AT';
  const rich = (text: string) => (
    <RichText
      text={text}
      bookId={currentBook.id}
      onJumpToReference={props.onJumpToReference}
    />
  );
  const verseForWord = (verse: number, text: string): ReaderVerse => ({
    number: verse,
    text,
    crossRefHints: [],
  });

  const atalhosCentro = (palavra: { code: string; original: string; transliteration: string; meaning: string; verse: number }) => {
    if (!props.onOpenCentro) return null;
    const itens: { departamento: string; icone: DaletIconName; rotulo: string }[] = [
      { departamento: 'centro-texto-leitura', icone: 'columns', rotulo: 'Texto e Leitura no Centro de Estudos' },
      { departamento: 'centro-lexico', icone: 'book-marked', rotulo: 'Léxico e Vocabulário no Centro de Estudos' },
      { departamento: 'centro-texto-leitura', icone: 'sliders', rotulo: 'Gramática e Análise no Centro de Estudos' },
      { departamento: 'centro-pesquisa', icone: 'compass', rotulo: 'Laboratório de Pesquisa no Centro de Estudos' },
    ];
    return (
      <span className="ml-2 inline-flex items-center gap-1 align-middle">
        {itens.map((item) => (
          <button key={item.departamento} type="button" aria-label={item.rotulo} title={item.rotulo}
            onClick={() => props.onOpenCentro?.(item.departamento, palavra)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--dalet-border)] text-[var(--dalet-gold-700)] cursor-pointer hover:border-[var(--dalet-gold-500)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]">
            <DaletIcon name={item.icone} size={16} />
          </button>
        ))}
      </span>
    );
  };

  const keywordCard = (
    keyword: ExegeticalKeyword,
    verse: number,
    translation: string,
  ) => {
    const token = tokensByVerse
      ?.get(verse)
      ?.find(
        (t) => t.strongCode.trim().toUpperCase() === keyword.code.toUpperCase(),
      );
    return (
      <li
        key={`${verse}-${keyword.code}-${keyword.original}`}
        className="rounded-xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-3.5"
      >
        <p className="text-[15px] leading-relaxed">
          <span className="font-serif text-xl text-[var(--dalet-olive-950)]">
            {keyword.original}
          </span>{' '}
          <span className="font-semibold text-[var(--dalet-ink)]">
            ({keyword.transliteration} — “{keyword.meaning}”)
          </span>
        </p>
        <p className="mt-0.5 text-sm italic text-[var(--dalet-ink-muted)]">
          {token?.partOfSpeech ? `${token.partOfSpeech} · ` : ''}
          Strong {keyword.code}
        </p>
        <p className="mt-1.5 text-[15px] leading-relaxed text-[var(--dalet-ink-muted)]">
          {rich(keyword.note)}
        </p>
        <button
          type="button"
          onClick={() =>
            props.onOpenWord(keyword.code, verseForWord(verse, translation))
          }
          className="mt-2 min-h-[36px] text-sm font-semibold text-[var(--dalet-gold-700)] underline underline-offset-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
        >
          Abrir ficha Strong
        </button>
        {atalhosCentro({ code: keyword.code, original: keyword.original, transliteration: keyword.transliteration, meaning: keyword.meaning, verse })}
      </li>
    );
  };

  return (
    <div className="space-y-5 text-[15px] leading-relaxed">
      <header className="space-y-1">
        <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--dalet-wine)]">
          Léxico, gramática e exegese
        </p>
        <h3 className="font-dalet-display text-2xl leading-tight text-[var(--dalet-olive-950)]">
          {currentBook.name} {currentChapter}
        </h3>
        <p className="text-xs text-[var(--dalet-ink-subtle)]">
          {EXEGETICAL_KEY_SEAL}. Original, transliteração e contagens vêm
          do interlinear real Dalet.
        </p>
      </header>

      <div
        role="tablist"
        aria-label="Abas da chave exegética"
        className="flex flex-wrap gap-1.5"
      >
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
            className={`min-h-[40px] rounded-full px-3.5 text-sm font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
              tab === item.id
                ? 'bg-[var(--dalet-wine)] text-white'
                : 'border border-[var(--dalet-border)] text-[var(--dalet-ink-muted)] hover:border-[var(--dalet-gold-500)]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'lexico' && (
        <div className="space-y-5">
          <p className="text-[var(--dalet-ink-muted)]">{rich(data.lexico.intro)}</p>
          {tokensByVerse === null ? (
            <p className="text-[var(--dalet-ink-muted)]">
              Consultando o interlinear do capítulo…
            </p>
          ) : tokensNotice ? (
            <p className="rounded-xl border border-dashed border-[var(--dalet-border-strong)] bg-[var(--dalet-surface-subtle)] p-3.5 text-sm text-[var(--dalet-ink-muted)]">
              Não consegui carregar o original agora.
            </p>
          ) : null}
          {data.lexico.verses.map((verse) => {
            const tokens = tokensByVerse?.get(verse.verse) ?? [];
            const isContext = contextVerse?.number === verse.verse;
            return (
              <section
                key={verse.verse}
                ref={(el) => {
                  if (el) verseRefs.current.set(verse.verse, el);
                  else verseRefs.current.delete(verse.verse);
                }}
                className={`scroll-mt-4 space-y-3 rounded-2xl p-1 ${
                  isContext
                    ? 'ring-2 ring-[var(--dalet-gold-500)] ring-offset-2 ring-offset-[var(--dalet-ivory)]'
                    : ''
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    aria-label={`Abrir ${currentBook.name} ${currentChapter}:${verse.verse} no Leitor`}
                    onClick={() =>
                      props.onJumpToReference(
                        currentBook.id,
                        currentChapter,
                        verse.verse,
                      )
                    }
                    className="mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--dalet-wine)] text-sm font-bold text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
                  >
                    {verse.verse}
                  </button>
                  <div className="min-w-0">
                    {tokens.length > 0 && (
                      <>
                        <p
                          dir={isHebrew ? 'rtl' : 'ltr'}
                          className="font-serif text-[21px] leading-relaxed text-[var(--dalet-olive-950)]"
                        >
                          {tokens.map((t) => t.originalWord).join(' ')}
                        </p>
                        <p className="text-sm italic text-[var(--dalet-ink-muted)]">
                          (
                          {tokens
                            .map((t) => t.transliteration)
                            .filter(Boolean)
                            .join(' ')}
                          )
                        </p>
                      </>
                    )}
                    <p className="mt-1 font-semibold text-[var(--dalet-wine)]">
                      → “{verse.translation}”
                    </p>
                    <p className="text-xs text-[var(--dalet-ink-subtle)]">
                      Tradução nossa a partir do original, para estudo.
                    </p>
                  </div>
                </div>
                {verse.keywords.length > 0 && (
                  <ul className="space-y-2">
                    {verse.keywords.map((keyword) =>
                      keywordCard(keyword, verse.verse, verse.translation),
                    )}
                  </ul>
                )}
                <div className="rounded-xl border border-[var(--dalet-gold-500)] bg-[var(--dalet-gold-100)] p-3.5">
                  <p className="text-xs font-bold uppercase tracking-[0.08em] text-[var(--dalet-gold-700)]">
                    ◆ Observação estrutural
                  </p>
                  <p className="mt-1 text-[var(--dalet-ink)]">
                    {rich(verse.structure)}
                  </p>
                </div>
              </section>
            );
          })}
        </div>
      )}

      {tab === 'hermeneutica' && (
        <div className="space-y-5">
          <p className="text-[var(--dalet-ink-muted)]">
            {rich(data.hermeneutica.intro)}
          </p>
          {data.hermeneutica.sections.map((section) => (
            <article
              key={`${section.from}-${section.to}-${section.title}`}
              className="space-y-3 rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4"
            >
              <h4 className="font-dalet-display text-lg leading-snug text-[var(--dalet-olive-950)]">
                {section.range} — {section.title}
              </h4>
              {(
                [
                  ['Como soa', section.sounds],
                  ['O que está acontecendo', section.happening],
                  ['Ligação com outros textos', section.connections],
                  ['Contexto', section.context],
                  ['Limites da leitura', section.limits],
                ] as const
              ).map(([label, text]) => (
                <div key={label} className="space-y-1">
                  <FieldLabel>{label}</FieldLabel>
                  <p className="text-[var(--dalet-ink-muted)]">{rich(text)}</p>
                </div>
              ))}
            </article>
          ))}
        </div>
      )}

      {tab === 'exegese' && (
        <div className="space-y-5">
          <section className="space-y-3">
            <FieldLabel>Interpretação central</FieldLabel>
            {data.exegese.central.map((paragraph, index) => (
              <p key={index} className="text-[var(--dalet-ink)]">
                {rich(paragraph)}
              </p>
            ))}
          </section>
          <section className="space-y-2">
            <FieldLabel>Aplicação teológica</FieldLabel>
            <ul className="list-disc space-y-2 pl-5 text-[var(--dalet-ink-muted)]">
              {data.exegese.application.map((point, index) => (
                <li key={index}>{rich(point)}</li>
              ))}
            </ul>
          </section>
        </div>
      )}

      {tab === 'glossario' && (
        <div className="space-y-4">
          <p className="text-[var(--dalet-ink-muted)]">
            {rich(data.glossario.intro)}
          </p>
          <FieldLabel>
            {isHebrew ? 'Palavras hebraicas' : 'Palavras gregas'}
          </FieldLabel>
          <dl className="space-y-4">
            {data.glossario.terms.map((term) => {
              const occurrence = glossaryOccurrences.get(
                term.code.toUpperCase(),
              );
              return (
                <div
                  key={term.code}
                  className="border-b border-[var(--dalet-border)] pb-4 last:border-0"
                >
                  <dt className="text-[16px] leading-relaxed">
                    <span className="font-serif text-xl text-[var(--dalet-olive-950)]">
                      {term.original}
                    </span>{' '}
                    <span className="font-semibold text-[var(--dalet-ink)]">
                      ({term.transliteration} — “{term.meaning}”)
                    </span>{' '}
                    <span className="text-xs font-semibold text-[var(--dalet-gold-700)]">
                      Strong {term.code}
                    </span>
                  </dt>
                  <dd className="mt-1 text-[var(--dalet-ink-muted)]">
                    {rich(term.explanation)}
                  </dd>
                  <dd className="mt-1 text-sm italic text-[var(--dalet-ink-subtle)]">
                    {tokensByVerse === null
                      ? 'Contando ocorrências no interlinear…'
                      : occurrence
                        ? `Aparece ${occurrence.total}× neste capítulo: vv. ${occurrence.verses.join(', ')} (contagem do interlinear).`
                        : 'Sem ocorrência localizada neste capítulo.'}
                  </dd>
                  <button
                    type="button"
                    onClick={() =>
                      props.onOpenWord(
                        term.code,
                        verseForWord(
                          occurrence?.verses[0] ?? contextVerse?.number ?? 1,
                          contextVerse?.text ?? '',
                        ),
                      )
                    }
                    className="mt-1 min-h-[36px] text-sm font-semibold text-[var(--dalet-gold-700)] underline underline-offset-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
                  >
                    Abrir ficha Strong
                  </button>
                  {atalhosCentro({ code: term.code, original: term.original, transliteration: term.transliteration, meaning: term.meaning, verse: occurrence?.verses[0] ?? contextVerse?.number ?? 1 })}
                </div>
              );
            })}
          </dl>
        </div>
      )}
    </div>
  );
}
