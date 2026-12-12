import { useEffect, useMemo, useState } from 'react';
import {
  enrichOccurrencesWithSamples,
  fetchStrongEntry,
  fetchVerseStrongTokens,
  mapClickedWordToStrong,
  searchStrongOccurrences,
  searchWordOccurrences,
  type OrderedInterlinearToken,
  type VerseStrongOccurrence,
  type VerseTokenStrong,
} from '../services/wordStudyService';
import {
  parseBibleReference,
  type AdvancedSearchResultItem,
} from '../services/advancedSearchService';
import type { StrongLexicalEntry } from '../services/strongLexiconService';
import type { DaletModuleId } from '../types/navigation';
import { DaletButton, DaletIcon } from '../ui';

export interface WordStudyContext {
  word: string;
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  verseText: string;
  translationLabel: string;
  /**
   * Índice da palavra clicada entre as palavras de conteúdo do
   * versículo (0-based; null quando não é palavra de conteúdo). Usado
   * para sugerir o Strong correspondente por posição — aproximação,
   * não alinhamento revisado (ver mapClickedWordToStrong).
   */
  wordContentIndex?: number | null;
}

interface WordStudySheetProps {
  context: WordStudyContext;
  /** Pula para uma referência (fecha o sheet e abre o versículo no Leitor). */
  onJumpToReference: (bookId: string, chapter: number, verse: number) => void;
  /** Abre a ficha completa do Strong no Dicionário. */
  onOpenDictionary: (moduleId: DaletModuleId, term?: string) => void;
  /** Quando informado, o sheet já abre na aba do Strong com este código. */
  initialStrongCode?: string | null;
}

const PAGE_SIZE = 10;

function cleanWord(raw: string): string {
  return raw.replace(/^[^A-Za-zÀ-ÖØ-öø-ÿ]+|[^A-Za-zÀ-ÖØ-öø-ÿ]+$/g, '').trim();
}

export function WordStudySheet({
  context,
  onJumpToReference,
  onOpenDictionary,
  initialStrongCode = null,
}: WordStudySheetProps) {
  const word = useMemo(() => cleanWord(context.word), [context.word]);
  const reference = `${context.bookName} ${context.chapter}:${context.verse}`;

  const [mode, setMode] = useState<'word' | 'strong'>('word');
  const [strongCode, setStrongCode] = useState<string | null>(null);
  const [strongEntry, setStrongEntry] = useState<StrongLexicalEntry | null>(null);
  const [strongEntryLoading, setStrongEntryLoading] = useState(false);

  const [wordItems, setWordItems] = useState<AdvancedSearchResultItem[]>([]);
  const [wordTotal, setWordTotal] = useState(0);
  const [wordPages, setWordPages] = useState(0);
  const [wordPage, setWordPage] = useState(1);
  const [wordLoading, setWordLoading] = useState(false);
  const [wordError, setWordError] = useState<string | null>(null);
  const [wordMessage, setWordMessage] = useState('');

  const [strongItems, setStrongItems] = useState<AdvancedSearchResultItem[]>([]);
  const [strongTotal, setStrongTotal] = useState(0);
  const [strongPages, setStrongPages] = useState(0);
  const [strongPage, setStrongPage] = useState(1);
  const [strongLoading, setStrongLoading] = useState(false);
  const [strongError, setStrongError] = useState<string | null>(null);

  const [verseTokens, setVerseTokens] = useState<VerseTokenStrong[]>([]);
  const [verseOccurrences, setVerseOccurrences] = useState<VerseStrongOccurrence[]>([]);
  const [orderedTokens, setOrderedTokens] = useState<OrderedInterlinearToken[]>([]);
  const [verseTokensLoading, setVerseTokensLoading] = useState(false);
  const [verseTokensError, setVerseTokensError] = useState<string | null>(null);
  const [verseTokensReload, setVerseTokensReload] = useState(0);
  /** Strong sugerido pela posição da palavra clicada (ou null). */
  const [suggestedStrongCode, setSuggestedStrongCode] = useState<string | null>(null);

  // Trocar de palavra/versículo reseta tudo.
  useEffect(() => {
    if (initialStrongCode) {
      setMode('strong');
      setStrongCode(initialStrongCode.toUpperCase());
    } else {
      setMode('word');
      setStrongCode(null);
    }
    setStrongEntry(null);
    setWordItems([]);
    setWordTotal(0);
    setWordPages(0);
    setWordPage(1);
    setStrongItems([]);
    setStrongTotal(0);
    setStrongPages(0);
    setStrongPage(1);
    setVerseTokens([]);
    setVerseOccurrences([]);
    setOrderedTokens([]);
    setVerseTokensLoading(false);
    setVerseTokensError(null);
    setSuggestedStrongCode(null);
  }, [word, context.bookId, context.chapter, context.verse, initialStrongCode]);

  // Ocorrências da palavra em toda a Bíblia (exact_word).
  useEffect(() => {
    if (!word) return;
    let active = true;
    setWordLoading(true);
    setWordError(null);
    searchWordOccurrences(word, 1, PAGE_SIZE)
      .then((res) => {
        if (!active) return;
        if (res.status === 'ready') {
          setWordItems(res.items);
          setWordTotal(res.totalCount);
          setWordPages(res.totalPages);
          setWordMessage(res.message);
          // Atenção: no modo exact_word a RPC devolve strong_codes vazio
          // (verificado ao vivo) — por isso a palavra NÃO é ligada a um
          // Strong por adivinhação. O usuário toca no Strong certo na
          // lista de tokens do versículo abaixo.
        } else {
          setWordItems([]);
          setWordTotal(0);
          setWordPages(0);
          setWordMessage(res.message);
        }
      })
      .catch((err) => {
        if (!active) return;
        setWordError(err instanceof Error ? err.message : 'Falha ao consultar a concordância.');
      })
      .finally(() => {
        if (active) setWordLoading(false);
      });
    return () => {
      active = false;
    };
  }, [word, context.chapter, context.verse]);

  // Tokens Strong do versículo (para a faixa "no original" e para o
  // painel de ocorrências do versículo).
  //
  // Carregamento em duas etapas, para a seção nunca ficar presa em
  // "Consultando o interlinear…": primeiro os tokens + contagens
  // (consulta rápida ao interlinear e a strong_entries) e SÓ DEPOIS as
  // amostras da concordância, em segundo plano — cada uma com teto de
  // 8 s. Antes, uma única Promise.all esperava a amostra mais lenta
  // (H0853, ~3,5 s) sem timeout e sem botão de tentar de novo.
  useEffect(() => {
    let active = true;
    setVerseTokensLoading(true);
    setVerseTokensError(null);
    fetchVerseStrongTokens(context.bookId, context.chapter, context.verse)
      .then(({ tokens, occurrences, orderedTokens: ordered }) => {
        if (!active) return;
        setVerseTokens(tokens);
        setVerseOccurrences(occurrences);
        setOrderedTokens(ordered);
        setVerseTokensLoading(false);
        // Amostras em segundo plano: não travam a seção.
        enrichOccurrencesWithSamples(occurrences).then((enriched) => {
          if (active) setVerseOccurrences(enriched);
        });
      })
      .catch(() => {
        if (!active) return;
        setVerseTokens([]);
        setVerseOccurrences([]);
        setOrderedTokens([]);
        setVerseTokensError(
          'Não foi possível consultar o interlinear para este versículo. Verifique a conexão e tente de novo.',
        );
        setVerseTokensLoading(false);
      });
    return () => {
      active = false;
    };
  }, [context.bookId, context.chapter, context.verse, verseTokensReload]);

  // Strong sugerido pela posição da palavra clicada. Só quando o
  // painel NÃO foi aberto com um Strong explícito (ex.: pelo painel
  // de estudo do versículo) e quando o mapeamento por posição passa
  // nas travas — senão, null e o comportamento atual (1º Strong).
  useEffect(() => {
    if (initialStrongCode) {
      setSuggestedStrongCode(null);
      return;
    }
    if (context.wordContentIndex === null || context.wordContentIndex === undefined) {
      setSuggestedStrongCode(null);
      return;
    }
    if (orderedTokens.length === 0) {
      setSuggestedStrongCode(null);
      return;
    }
    setSuggestedStrongCode(
      mapClickedWordToStrong({
        verseText: context.verseText,
        wordContentIndex: context.wordContentIndex,
        clickedWord: word,
        tokens: orderedTokens,
      }),
    );
  }, [
    orderedTokens,
    context.wordContentIndex,
    context.verseText,
    word,
    initialStrongCode,
  ]);

  // Ocorrências do Strong selecionado.
  useEffect(() => {
    if (mode !== 'strong' || !strongCode) return;
    let active = true;
    setStrongLoading(true);
    setStrongError(null);
    setStrongEntryLoading(true);
    searchStrongOccurrences(strongCode, 1, PAGE_SIZE)
      .then((res) => {
        if (!active) return;
        if (res.status === 'ready') {
          setStrongItems(res.items);
          setStrongTotal(res.totalCount);
          setStrongPages(res.totalPages);
        } else {
          setStrongItems([]);
          setStrongTotal(0);
          setStrongPages(0);
        }
      })
      .catch((err) => {
        if (!active) return;
        setStrongError(err instanceof Error ? err.message : 'Falha ao consultar a concordância.');
      })
      .finally(() => {
        if (active) setStrongLoading(false);
      });
    fetchStrongEntry(strongCode)
      .then((entry) => {
        if (active) setStrongEntry(entry);
      })
      .finally(() => {
        if (active) setStrongEntryLoading(false);
      });
    return () => {
      active = false;
    };
  }, [mode, strongCode]);

  const loadMoreWord = async () => {
    const nextPage = wordPage + 1;
    setWordLoading(true);
    try {
      const res = await searchWordOccurrences(word, nextPage, PAGE_SIZE);
      if (res.status === 'ready') {
        setWordItems((prev) => [...prev, ...res.items]);
        setWordPage(nextPage);
      }
    } finally {
      setWordLoading(false);
    }
  };

  const loadMoreStrong = async () => {
    if (!strongCode) return;
    const nextPage = strongPage + 1;
    setStrongLoading(true);
    try {
      const res = await searchStrongOccurrences(strongCode, nextPage, PAGE_SIZE);
      if (res.status === 'ready') {
        setStrongItems((prev) => [...prev, ...res.items]);
        setStrongPage(nextPage);
      }
    } finally {
      setStrongLoading(false);
    }
  };

  const openStrong = (code: string) => {
    setStrongCode(code.toUpperCase());
    setStrongEntry(null);
    setStrongItems([]);
    setStrongTotal(0);
    setStrongPages(0);
    setStrongPage(1);
    setMode('strong');
  };

  const jumpToItem = (item: AdvancedSearchResultItem) => {
    const ref = parseBibleReference(item.reference);
    if (ref && ref.chapter !== null) {
      onJumpToReference(ref.bookId, ref.chapter, ref.verse ?? 1);
    }
  };

  const renderOccurrence = (item: AdvancedSearchResultItem) => (
    <button
      key={item.id}
      type="button"
      onClick={() => jumpToItem(item)}
      className="w-full text-left rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-ivory)]/50 hover:bg-[var(--dalet-ivory)] hover:border-[var(--dalet-gold-500)] px-3 py-2.5 transition-colors cursor-pointer"
    >
      <span className="font-dalet-mono text-xs font-semibold text-[var(--dalet-gold-700)]">
        {item.reference}
      </span>
      <span className="block font-serif text-sm text-[var(--dalet-ink)] leading-relaxed mt-0.5 line-clamp-2">
        {item.text}
      </span>
    </button>
  );

  return (
    <div className="space-y-5 min-w-0">
      {/* Versículo de origem */}
      <div className="rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-ivory)]/60 px-3.5 py-3">
        <p className="text-[11px] font-medium tracking-[0.05em] text-[var(--dalet-gold-700)]">
          PALAVRA CLICADA EM {reference} · {context.translationLabel}
        </p>
        <p className="font-serif text-sm leading-relaxed text-[var(--dalet-ink)] mt-1">
          “{context.verseText}”
        </p>
      </div>

      {/* Alternância palavra / Strong */}
      <div className="grid grid-cols-2 gap-1 rounded-md bg-[var(--dalet-ivory)] border border-[var(--dalet-border)] p-1">
        <button
          type="button"
          onClick={() => setMode('word')}
          aria-pressed={mode === 'word'}
          className={`min-h-[36px] rounded px-2 text-xs font-medium transition-colors cursor-pointer ${
            mode === 'word'
              ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
              : 'text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-ink)]'
          }`}
        >
          A palavra “{word}”
        </button>
        <button
          type="button"
          onClick={() => {
            // Abre já no Strong da palavra clicada quando o mapeamento
            // por posição passou nas travas; senão, no 1º Strong.
            const code =
              suggestedStrongCode ??
              (verseTokens.length > 0 ? verseTokens[0].code : null);
            if (code) openStrong(code);
          }}
          aria-pressed={mode === 'strong'}
          disabled={verseTokens.length === 0 && !verseTokensLoading}
          className={`min-h-[36px] rounded px-2 text-xs font-medium transition-colors cursor-pointer disabled:opacity-40 ${
            mode === 'strong'
              ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
              : 'text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-ink)]'
          }`}
        >
          No original (Strong)
        </button>
      </div>

      {mode === 'word' ? (
        <>
          {/*
            Palavras deste versículo no original: a tradução por palavra
            em português ainda não existe (Fase 2b). A aba "No original"
            abre no Strong sugerido pela posição da palavra clicada
            quando o mapeamento passa nas travas (ver
            mapClickedWordToStrong); quando não passa, abre no 1º Strong
            e o usuário toca no Strong que quer estudar. Cada token já
            traz sua contagem na Bíblia.
          */}
          <section className="space-y-2">
            <h4 className="text-xs font-medium text-[var(--dalet-olive-950)]">
              Palavras deste versículo no original
            </h4>
            {verseTokensLoading ? (
              <p className="text-xs text-[var(--dalet-ink-muted)]">
                Consultando o interlinear…
              </p>
            ) : verseTokensError ? (
              <div className="space-y-2">
                <p className="text-xs leading-relaxed text-[#844332]">
                  {verseTokensError}
                </p>
                <DaletButton
                  variant="secondary"
                  size="sm"
                  onClick={() => setVerseTokensReload((n) => n + 1)}
                >
                  Tentar de novo
                </DaletButton>
              </div>
            ) : verseOccurrences.length === 0 ? (
              <p className="text-xs leading-relaxed text-[var(--dalet-ink-muted)]">
                Este versículo não tem palavras com número Strong no
                interlinear.
              </p>
            ) : (
              <div className="space-y-1.5">
                {verseOccurrences.map((occ) => (
                  <button
                    key={occ.code}
                    type="button"
                    onClick={() => openStrong(occ.code)}
                    className="w-full text-left rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-surface)] px-3.5 py-2.5 hover:border-[var(--dalet-gold-500)] transition-colors cursor-pointer"
                  >
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="font-dalet-mono text-sm font-semibold text-[var(--dalet-gold-700)]">
                        {occ.code}
                      </span>
                      <span className="text-xs text-[var(--dalet-ink-muted)] shrink-0">
                        {occ.count.toLocaleString('pt-BR')} ocorrências
                      </span>
                    </span>
                    <span className="block font-serif text-base text-[var(--dalet-olive-950)] mt-0.5 break-words">
                      {occ.originalWord}
                      {occ.transliteration ? ` · ${occ.transliteration}` : ''}
                    </span>
                  </button>
                ))}
              </div>
            )}
            <p className="text-[11px] leading-relaxed text-[var(--dalet-ink-subtle)]">
              Toque num Strong para ver a ficha e todas as ocorrências dele
              em toda a Bíblia.
            </p>
          </section>
        

          {/* Ocorrências da palavra em toda a Bíblia */}
          <section className="space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <h4 className="text-xs font-medium text-[var(--dalet-olive-950)]">
                Ocorrências de “{word}” em toda a Bíblia
              </h4>
              <span className="font-dalet-mono text-xs text-[var(--dalet-gold-700)] shrink-0">
                {wordLoading && wordItems.length === 0
                  ? 'consultando…'
                  : `${wordTotal.toLocaleString('pt-BR')} ${wordTotal === 1 ? 'ocorrência' : 'ocorrências'}`}
              </span>
            </div>

            {wordError ? (
              <p className="text-xs text-[#844332]">{wordError}</p>
            ) : wordItems.length === 0 && !wordLoading ? (
              <p className="text-xs leading-relaxed text-[var(--dalet-ink-muted)]">
                {wordMessage ||
                  `Nenhuma ocorrência exata de “${word}” na Bíblia (ARC).`}
              </p>
            ) : (
              <div className="space-y-1.5">
                {wordItems.map(renderOccurrence)}
              </div>
            )}

            {wordPage < wordPages && (
              <DaletButton
                variant="secondary"
                size="sm"
                onClick={loadMoreWord}
                disabled={wordLoading}
              >
                {wordLoading ? 'Carregando…' : 'Carregar mais ocorrências'}
              </DaletButton>
            )}
            {wordItems.length > 0 && wordPage >= wordPages && (
              <p className="text-[11px] text-[var(--dalet-ink-subtle)]">
                Fim da lista — {wordTotal.toLocaleString('pt-BR')} ocorrências no total.
              </p>
            )}
          </section>

          {/* Estudos relacionados — só o que já existe de verdade */}
          <section className="space-y-2 pt-3 border-t border-[var(--dalet-border)]">
            <h4 className="text-xs font-medium text-[var(--dalet-olive-950)]">
              Estudos relacionados a “{word}”
            </h4>
            <div className="flex flex-wrap gap-1.5">
              <DaletButton
                variant="secondary"
                size="sm"
                leadingIcon={<DaletIcon name="search" size={14} />}
                onClick={() => onOpenDictionary('pesquisa-avancada', word)}
              >
                Pesquisa Avançada
              </DaletButton>
              <DaletButton
                variant="secondary"
                size="sm"
                leadingIcon={<DaletIcon name="book" size={14} />}
                onClick={() => onOpenDictionary('concordancia-biblica', word)}
              >
                Concordância
              </DaletButton>
              <DaletButton
                variant="secondary"
                size="sm"
                leadingIcon={<DaletIcon name="book-marked" size={14} />}
                onClick={() => onOpenDictionary('dicionario-strong', word)}
              >
                Dicionário Strong
              </DaletButton>
            </div>
            <p className="text-[11px] leading-relaxed text-[var(--dalet-ink-subtle)]">
              Comentários, referências cruzadas e temas sobre esta palavra ainda
              não têm base de dados no Supabase — nada foi inventado aqui. O
              interlinear e a concordância acima são os dados reais
              disponíveis até agora.
            </p>
          </section>
        </>
      ) : (
        <>
          {/* Ficha do Strong selecionado */}
          <section className="space-y-2">
            <h4 className="text-xs font-medium text-[var(--dalet-olive-950)]">
              Ficha Strong {strongCode}
            </h4>
            {suggestedStrongCode !== null && strongCode === suggestedStrongCode && (
              <p className="text-[11px] leading-relaxed text-[var(--dalet-ink-subtle)]">
                Strong sugerido pela posição da palavra “{word}” no
                versículo — aproximação; o alinhamento palavra por palavra
                ainda não foi revisado (Fase 2b). Toque em “Outros Strong
                deste versículo” abaixo para trocar.
              </p>
            )}
            {strongEntryLoading ? (
              <p className="text-xs text-[var(--dalet-ink-muted)]">Carregando ficha…</p>
            ) : strongEntry ? (
              <div className="rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-surface)] px-3.5 py-3 space-y-1">
                <p className="font-serif text-xl text-[var(--dalet-olive-950)] break-words">
                  {strongEntry.originalWord}
                  {strongEntry.transliteration ? ` · ${strongEntry.transliteration}` : ''}
                </p>
                <p className="text-xs text-[var(--dalet-ink-muted)] break-words">
                  {strongEntry.pronunciation}
                  {strongEntry.partOfSpeech && strongEntry.partOfSpeech !== 'Não classificado'
                    ? ` · ${strongEntry.partOfSpeech}`
                    : ''}
                </p>
                <p className="text-xs leading-relaxed text-[var(--dalet-ink)] break-words">
                  {strongEntry.definition}
                </p>
                <p className="text-[11px] text-[var(--dalet-ink-subtle)]">
                  Definição original em inglês (Strong); tradução para o
                  português ainda não revisada.
                </p>
                <DaletButton
                  variant="primary"
                  size="sm"
                  onClick={() => onOpenDictionary('dicionario-strong', strongCode ?? undefined)}
                >
                  Abrir ficha completa no Dicionário
                </DaletButton>
              </div>
            ) : (
              <p className="text-xs text-[var(--dalet-ink-muted)]">
                Ficha não encontrada na base Strong para {strongCode}.
              </p>
            )}
          </section>

          {/* Ocorrências do Strong em toda a Bíblia */}
          <section className="space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <h4 className="text-xs font-medium text-[var(--dalet-olive-950)]">
                Ocorrências de {strongCode} em toda a Bíblia
              </h4>
              <span className="font-dalet-mono text-xs text-[var(--dalet-gold-700)] shrink-0">
                {strongLoading && strongItems.length === 0
                  ? 'consultando…'
                  : `${strongTotal.toLocaleString('pt-BR')} ocorrências`}
              </span>
            </div>
            {strongError ? (
              <p className="text-xs text-[#844332]">{strongError}</p>
            ) : strongItems.length === 0 && !strongLoading ? (
              <p className="text-xs text-[var(--dalet-ink-muted)]">
                Nenhuma ocorrência de {strongCode} no interlinear.
              </p>
            ) : (
              <div className="space-y-1.5">
                {strongItems.map(renderOccurrence)}
              </div>
            )}
            {strongPage < strongPages && (
              <DaletButton
                variant="secondary"
                size="sm"
                onClick={loadMoreStrong}
                disabled={strongLoading}
              >
                {strongLoading ? 'Carregando…' : 'Carregar mais ocorrências'}
              </DaletButton>
            )}
          </section>

          {/* Outros Strong deste versículo */}
          {verseTokens.length > 1 && (
            <section className="space-y-2 pt-3 border-t border-[var(--dalet-border)]">
              <h4 className="text-xs font-medium text-[var(--dalet-olive-950)]">
                Outros Strong deste versículo
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {verseTokens
                  .filter((t) => t.code !== strongCode)
                  .map((t) => (
                    <button
                      key={t.code}
                      type="button"
                      onClick={() => openStrong(t.code)}
                      className="rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-ivory)]/60 px-2.5 py-1.5 font-dalet-mono text-xs font-medium text-[var(--dalet-olive-900)] hover:border-[var(--dalet-gold-500)] cursor-pointer"
                    >
                      {t.code} · {t.originalWord}
                    </button>
                  ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
