import { useEffect, useMemo, useState } from 'react';
import { Volume2 } from 'lucide-react';
import {
  enrichOccurrencesWithSamples,
  fetchStrongEntry,
  fetchVerseStrongTokens,
  firstContentTokenCode,
  mapClickedWordToStrong,
  searchStrongOccurrences,
  searchWordOccurrences,
  splitDefinitionIntoSenses,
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
  /** Abre o seletor de livros (por cima deste sheet). */
  onOpenBookSelector?: () => void;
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
  onOpenBookSelector,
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
  /** Strong já aberto automaticamente para a palavra atual (evita reabrir). */
  const [autoOpenedStrong, setAutoOpenedStrong] = useState<string | null>(null);
  /** Síntese de voz do aparelho disponível (para ouvir a palavra original). */
  const [speechSupported] = useState(
    () => typeof window !== 'undefined' && 'speechSynthesis' in window,
  );
  const [speaking, setSpeaking] = useState(false);

  // Trocar de palavra/versículo reseta tudo.
  // A abertura padrão é SEMPRE a ficha do Strong da palavra clicada
  // (modelo do Strong: português menorzinho acima, original gigante
  // abaixo) — a aba "A palavra" continua existindo, mas nunca é a
  // abertura. O Strong é definido quando os tokens chegam (efeito de
  // sugestão abaixo); até lá, strongCode fica null e a seção mostra
  // "Consultando o original…".
  useEffect(() => {
    setMode('strong');
    setStrongCode(
      initialStrongCode ? initialStrongCode.toUpperCase() : null,
    );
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
    setAutoOpenedStrong(null);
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

  // Strong da palavra clicada, quando os tokens do versículo chegam.
  // Abertura padrão é a ficha dele (modelo do Strong). Se o mapeamento
  // falhar, abre o 1º token de CONTEÚDO — nunca o 1º token do
  // versículo, que pode ser um artigo (Rm 7:2: "lei" abria G3588).
  // Só abre quando o código muda; se o usuário trocar de Strong
  // manualmente, não reabre sozinho.
  //
  // CORRIGIDO (ficha sumia na 1ª abertura): este efeito zerava
  // strongEntry TODA vez que o sugerido chegava — inclusive quando o
  // usuário já tinha aberto a aba "No original" manualmente e a ficha
  // já estava carregada (ou carregando). Como mode/strongCode não
  // mudavam, o efeito de busca NÃO re-disparava e a ficha ficava em
  // "Ficha não encontrada". Agora, se a ficha desse Strong já está
  // aberta, só marca como auto-aberta e não zera nada.
  useEffect(() => {
    if (initialStrongCode) {
      setSuggestedStrongCode(null);
      return;
    }
    if (orderedTokens.length === 0) {
      setSuggestedStrongCode(null);
      return;
    }
    const suggested =
      context.wordContentIndex === null ||
      context.wordContentIndex === undefined
        ? null
        : mapClickedWordToStrong({
            verseText: context.verseText,
            wordContentIndex: context.wordContentIndex,
            clickedWord: word,
            tokens: orderedTokens,
          });
    setSuggestedStrongCode(suggested);
    const code = suggested ?? firstContentTokenCode(orderedTokens);
    if (!code) return;
    if (autoOpenedStrong === code) return;
    setAutoOpenedStrong(code);
    if (mode === 'strong' && strongCode === code) return;
    setStrongCode(code);
    setStrongEntry(null);
    setStrongEntryLoading(true);
    setStrongItems([]);
    setStrongTotal(0);
    setStrongPages(0);
    setStrongPage(1);
    setMode('strong');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    orderedTokens,
    context.wordContentIndex,
    context.verseText,
    word,
    initialStrongCode,
  ]);

  /** Lê a palavra original com a síntese de voz do aparelho. */
  const speakOriginal = (text: string, area: 'hebraico' | 'grego') => {
    if (!speechSupported || !text) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = area === 'hebraico' ? 'he-IL' : 'el-GR';
      utterance.onend = () => setSpeaking(false);
      utterance.onerror = () => setSpeaking(false);
      setSpeaking(true);
      window.speechSynthesis.speak(utterance);
    } catch {
      setSpeaking(false);
    }
  };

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
    const normalized = code.toUpperCase();
    // Mesma corrida do efeito de auto-abertura: tocar duas vezes no
    // mesmo Strong (aba "No original" ou chip "Neste versículo") zerava
    // a ficha carregada sem re-disparar a busca — mode e strongCode não
    // mudam, então o efeito [mode, strongCode] não roda de novo e a
    // tela ficava em "Ficha não encontrada". Se já está aberto, não
    // faz nada.
    if (mode === 'strong' && strongCode === normalized) return;
    setStrongCode(normalized);
    setStrongEntry(null);
    setStrongEntryLoading(true);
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
      <span className="font-dalet-mono text-sm font-semibold text-[var(--dalet-gold-700)]">
        {item.reference}
      </span>
      <span className="block font-serif text-[17px] text-[var(--dalet-ink)] leading-relaxed mt-0.5 line-clamp-2">
        {item.text}
      </span>
    </button>
  );

  return (
    <div className="space-y-5 min-w-0">
      {/*
        Modelo do Strong: a palavra em português fica MENORZINHA acima
        e a palavra no original GIGANTE logo abaixo (na seção do Strong).
        Na aba da palavra, o português continua grande; na ficha do
        Strong, ele encolhe para dar lugar ao original gigante.
      */}
      <header className="text-center pt-1">
        <h3
          className={`font-serif text-[var(--dalet-olive-950)] break-words ${
            mode === 'strong' ? 'text-xl font-medium' : 'text-4xl'
          }`}
        >
          {word}
        </h3>
        <p className="text-sm text-[var(--dalet-ink-muted)] mt-1">
          Palavra clicada em {reference} · {context.translationLabel}
        </p>
      </header>

      {/* Alternância palavra / Strong */}
      <div className="grid grid-cols-2 gap-1 rounded-md bg-[var(--dalet-ivory)] border border-[var(--dalet-border)] p-1">
        <button
          type="button"
          onClick={() => setMode('word')}
          aria-pressed={mode === 'word'}
          className={`min-h-[44px] rounded px-2 text-sm font-medium transition-colors cursor-pointer ${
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
            // Abre no Strong da palavra clicada quando o mapeamento
            // passou nas travas; senão, no 1º token de CONTEÚDO —
            // nunca no 1º token do versículo (que pode ser um artigo).
            const code =
              suggestedStrongCode ??
              firstContentTokenCode(orderedTokens) ??
              (verseTokens.length > 0 ? verseTokens[0].code : null);
            if (code) openStrong(code);
          }}
          aria-pressed={mode === 'strong'}
          disabled={verseTokens.length === 0 && !verseTokensLoading}
          className={`min-h-[44px] rounded px-2 text-sm font-medium transition-colors cursor-pointer disabled:opacity-40 ${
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
            <h4 className="text-sm font-medium text-[var(--dalet-olive-950)]">
              Palavras deste versículo no original
            </h4>
            {verseTokensLoading ? (
              <p className="text-sm text-[var(--dalet-ink-muted)]">
                Consultando o interlinear…
              </p>
            ) : verseTokensError ? (
              <div className="space-y-2">
                <p className="text-sm leading-relaxed text-[#844332]">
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
              <p className="text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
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
                      <span className="font-dalet-mono text-base font-semibold text-[var(--dalet-gold-700)]">
                        {occ.code}
                      </span>
                      <span className="text-sm text-[var(--dalet-ink-muted)] shrink-0">
                        {occ.count.toLocaleString('pt-BR')} ocorrências
                      </span>
                    </span>
                    <span className="block font-serif text-lg text-[var(--dalet-olive-950)] mt-0.5 break-words">
                      {occ.originalWord}
                      {occ.transliteration ? ` · ${occ.transliteration}` : ''}
                    </span>
                  </button>
                ))}
              </div>
            )}
            <p className="text-[13px] leading-relaxed text-[var(--dalet-ink-subtle)]">
              Toque num Strong para ver a ficha e todas as ocorrências dele
              em toda a Bíblia.
            </p>
          </section>
        

          {/* Ocorrências da palavra em toda a Bíblia */}
          <section className="space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <h4 className="text-sm font-medium text-[var(--dalet-olive-950)]">
                Ocorrências de “{word}” em toda a Bíblia
              </h4>
              <span className="font-dalet-mono text-sm text-[var(--dalet-gold-700)] shrink-0">
                {wordLoading && wordItems.length === 0
                  ? 'consultando…'
                  : `${wordTotal.toLocaleString('pt-BR')} ${wordTotal === 1 ? 'ocorrência' : 'ocorrências'}`}
              </span>
            </div>

            {wordError ? (
              <p className="text-sm text-[#844332]">{wordError}</p>
            ) : wordItems.length === 0 && !wordLoading ? (
              <p className="text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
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
              <p className="text-[13px] text-[var(--dalet-ink-subtle)]">
                Fim da lista — {wordTotal.toLocaleString('pt-BR')} ocorrências no total.
              </p>
            )}
          </section>

          {/* Estudos relacionados — só o que já existe de verdade */}
          <section className="space-y-2 pt-3 border-t border-[var(--dalet-border)]">
            <h4 className="text-sm font-medium text-[var(--dalet-olive-950)]">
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
            <p className="text-[13px] leading-relaxed text-[var(--dalet-ink-subtle)]">
              Comentários, referências cruzadas e temas sobre esta palavra ainda
              não têm base de dados no Supabase — nada foi inventado aqui. O
              interlinear e a concordância acima são os dados reais
              disponíveis até agora.
            </p>
          </section>
        </>
      ) : (
        <>
          {/*
            Modelo do Strong, na mesma ordem dos prints, com rolagem
            vertical do próprio sheet: palavra original ENORME,
            transliteração, dados da ficha, Palavra Viva, SIGNIFICADOS,
            NOTAS, OCORRÊNCIAS e, no final, REFERÊNCIAS CRUZADAS.
            Tudo com dados reais: nada de significados, notas ou
            referências inventadas (ver cada seção).
          */}
          {!strongCode ? (
            <p className="text-center text-base text-[var(--dalet-ink-muted)] py-6">
              {verseTokensLoading
                ? 'Consultando o original…'
                : 'Este versículo não tem palavras com número Strong no interlinear. Volte à aba da palavra para ver as ocorrências.'}
            </p>
          ) : strongEntryLoading ? (
            <p className="text-center text-base text-[var(--dalet-ink-muted)] py-6">
              Carregando ficha…
            </p>
          ) : strongEntry ? (
            <header className="text-center space-y-1">
              <p
                dir={strongEntry.area === 'hebraico' ? 'rtl' : 'ltr'}
                lang={strongEntry.area === 'hebraico' ? 'he' : 'el'}
                className="font-serif text-[64px] leading-[1.15] text-[#8c2f2e] break-words"
              >
                {strongEntry.originalWord}
              </p>
              {speechSupported && (
                <button
                  type="button"
                  aria-label="Ouvir a palavra original"
                  title="Ouvir a palavra original (síntese de voz do aparelho)"
                  onClick={() =>
                    speakOriginal(strongEntry.originalWord, strongEntry.area)
                  }
                  className="inline-flex items-center justify-center rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-ivory)]/60 p-2 text-[var(--dalet-olive-900)] hover:border-[var(--dalet-gold-500)] cursor-pointer"
                >
                  <Volume2 size={22} />
                  <span className="sr-only">Ouvir</span>
                </button>
              )}
              {strongEntry.transliteration && (
                <p className="font-serif italic text-2xl text-[var(--dalet-gold-700)] break-words">
                  {strongEntry.transliteration}
                </p>
              )}
            </header>
          ) : (
            <p className="text-center text-base text-[var(--dalet-ink-muted)] py-6">
              Ficha não encontrada na base Strong para {strongCode}.
            </p>
          )}

          {strongEntry && (
            <>
              {/* Dados da ficha */}
              <div className="space-y-1.5 text-[17px] leading-relaxed text-[var(--dalet-ink)]">
                <p className="break-words">
                  <span className="font-dalet-mono font-semibold">
                    {strongCode}
                  </span>
                  {' · '}
                  {strongEntry.area === 'hebraico' ? 'Hebraico' : 'Grego'}
                </p>
                <p className="break-words">
                  <span className="text-[var(--dalet-ink-muted)]">
                    Pronúncia:{' '}
                  </span>
                  <span className="font-semibold text-[var(--dalet-gold-700)]">
                    {strongEntry.pronunciation}
                  </span>
                </p>
                <p className="break-words">
                  <span className="text-[var(--dalet-ink-muted)]">
                    Categoria:{' '}
                  </span>
                  {strongEntry.partOfSpeech}
                </p>
                {strongEntry.partOfSpeech === 'Não classificado' && (
                  <p className="text-[13px] text-[var(--dalet-ink-subtle)]">
                    Sem ocorrência no interlinear para este verbete — categoria não registrada.
                  </p>
                )}
                <p className="break-words">
                  <span className="text-[var(--dalet-ink-muted)]">
                    Raiz:{' '}
                  </span>
                  {strongEntry.rootInfo}
                  {strongEntry.rootCode &&
                    strongEntry.rootCode !== strongCode && (
                      <button
                        type="button"
                        onClick={() => openStrong(strongEntry.rootCode!)}
                        className="ml-2 font-dalet-mono text-sm font-semibold text-[var(--dalet-gold-700)] hover:underline cursor-pointer"
                      >
                        Abrir {strongEntry.rootCode}
                      </button>
                    )}
                </p>
                <p>
                  <span className="text-[var(--dalet-ink-muted)]">
                    Ocorrências em toda a Bíblia:{' '}
                  </span>
                  {strongLoading && strongItems.length === 0
                    ? 'consultando…'
                    : strongTotal.toLocaleString('pt-BR')}
                </p>
              </div>
              {suggestedStrongCode !== null &&
                strongCode === suggestedStrongCode && (
                  <p className="text-[13px] leading-relaxed text-[var(--dalet-ink-subtle)]">
                    Strong sugerido pela posição da palavra “{word}” no
                    versículo — aproximação; o alinhamento palavra por
                    palavra ainda não foi revisado (Fase 2b).
                  </p>
                )}

              {/* Outros Strong deste versículo — trocar de ficha */}
              {verseTokens.length > 1 && (
                <section className="space-y-2">
                  <h4 className="text-sm font-medium text-[var(--dalet-olive-950)]">
                    Neste versículo
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {verseTokens.map((t) => (
                      <button
                        key={t.code}
                        type="button"
                        onClick={() => openStrong(t.code)}
                        aria-pressed={t.code === strongCode}
                        className={`rounded-md border px-2.5 py-1.5 font-dalet-mono text-sm font-medium cursor-pointer ${
                          t.code === strongCode
                            ? 'border-[var(--dalet-gold-500)] bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                            : 'border-[var(--dalet-border)] bg-[var(--dalet-ivory)]/60 text-[var(--dalet-olive-900)] hover:border-[var(--dalet-gold-500)]'
                        }`}
                      >
                        {t.code} · {t.originalWord}
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {/* Palavra Viva — porta de entrada para o estudo completo.
                  Não há texto de estudo curto próprio no app para esta
                  palavra (nada inventado): o cartão abre a ficha
                  completa no Dicionário Strong. */}
              <button
                type="button"
                onClick={() =>
                  onOpenDictionary('dicionario-strong', strongCode ?? undefined)
                }
                className="w-full flex items-center gap-3 rounded-2xl bg-[#ece7f8] px-4 py-3.5 text-left cursor-pointer"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--dalet-gold-500)] text-white">
                  <DaletIcon name="book" size={20} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-serif text-2xl text-[var(--dalet-olive-950)]">
                    Palavra Viva
                  </span>
                  <span className="block text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
                    Ver o estudo completo desta palavra no Dicionário
                  </span>
                </span>
                <DaletIcon
                  name="chevron-right"
                  size={20}
                  className="shrink-0 text-[var(--dalet-olive-900)]"
                />
              </button>

              {/* SIGNIFICADOS — sentidos extraídos da definição de
                  Strong (em português quando definition_pt existe,
                  senão no inglês original; ver splitDefinitionIntoSenses):
                  mesma informação, segmentada; nada inventado. */}
              <section className="space-y-2 pt-1">
                <h4 className="text-base font-semibold tracking-[0.08em] text-[var(--dalet-olive-950)]">
                  SIGNIFICADOS
                </h4>
                {splitDefinitionIntoSenses(strongEntry.definition).length ===
                0 ? (
                  <p className="text-base text-[var(--dalet-ink-muted)]">
                    Definição não disponível nesta edição.
                  </p>
                ) : (
                  <ol className="list-decimal space-y-1.5 pl-5 font-serif text-lg leading-relaxed text-[var(--dalet-ink)]">
                    {splitDefinitionIntoSenses(strongEntry.definition).map(
                      (sense, i) => (
                        <li key={i} className="break-words">
                          {sense}
                        </li>
                      ),
                    )}
                  </ol>
                )}
                <p className="text-[13px] leading-relaxed text-[var(--dalet-ink-subtle)]">
                  {strongEntry.definitionPtStatus === 'ia'
                    ? 'Sentidos extraídos da definição em português, traduzida por IA a partir do original em inglês de Strong — ainda não revisada por especialista.'
                    : strongEntry.definitionPtStatus === 'revisada'
                      ? 'Sentidos extraídos da definição em português revisada (original em inglês de Strong).'
                      : 'Sentidos extraídos da definição original em inglês (Strong); tradução para o português ainda não revisada.'}
                </p>
              </section>

              {/* NOTAS — sem base real: estado honesto. As notas
                  teológicas do aplicativo Strong não fazem parte desta
                  base; nenhum texto foi criado para preencher a seção. */}
              <section className="space-y-1.5 pt-1">
                <h4 className="text-base font-semibold tracking-[0.08em] text-[var(--dalet-olive-950)]">
                  NOTAS
                </h4>
                <p className="text-base leading-relaxed text-[var(--dalet-ink-muted)]">
                  Ainda não há notas de estudo revisadas para esta palavra
                  na base do Dalet.
                </p>
              </section>

              {/* OCORRÊNCIAS do Strong em toda a Bíblia */}
              <section className="space-y-2">
                <div className="flex items-baseline justify-between gap-2">
                  <h4 className="text-base font-semibold tracking-[0.08em] text-[var(--dalet-olive-950)]">
                    OCORRÊNCIAS (
                    {strongLoading && strongItems.length === 0
                      ? '…'
                      : strongTotal.toLocaleString('pt-BR')}
                    )
                  </h4>
                </div>
                {strongError ? (
                  <p className="text-sm text-[#844332]">{strongError}</p>
                ) : strongItems.length === 0 && !strongLoading ? (
                  <p className="text-sm text-[var(--dalet-ink-muted)]">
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

              {/* REFERÊNCIAS CRUZADAS — última seção, como no modelo.
                  A base de referências cruzadas NÃO existe no Supabase
                  (tabela cross_references com 0 linhas; RPC
                  dalet_cross_references_search não existe): por isso
                  as pílulas abaixo NÃO são referências cruzadas
                  teológicas — são passagens onde este mesmo Strong
                  ocorre, com o aviso explícito. Nada copiado de outro
                  app, nada inventado. */}
              <section className="space-y-2 pt-3 border-t border-[var(--dalet-border)]">
                <h4 className="text-base font-semibold tracking-[0.08em] text-[var(--dalet-olive-950)]">
                  REFERÊNCIAS CRUZADAS
                </h4>
                <p className="text-[13px] leading-relaxed text-[var(--dalet-ink-subtle)]">
                  A base de referências cruzadas ainda não existe no
                  Supabase. Por enquanto, estas são passagens onde este
                  mesmo Strong ocorre — toque para abrir.
                </p>
                {strongItems.length === 0 ? (
                  <p className="text-sm text-[var(--dalet-ink-muted)]">
                    {strongLoading
                      ? 'Consultando…'
                      : `Nenhuma ocorrência de ${strongCode} no interlinear.`}
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {Array.from(
                      new Map(
                        strongItems.map((item) => [item.reference, item]),
                      ).values(),
                    )
                      .slice(0, 24)
                      .map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => jumpToItem(item)}
                          className="rounded-full border border-[var(--dalet-gold-500)] px-3 py-1.5 font-dalet-mono text-sm font-medium text-[var(--dalet-olive-900)] hover:bg-[var(--dalet-ivory)] cursor-pointer"
                        >
                          {item.reference}
                        </button>
                      ))}
                  </div>
                )}
                {strongPage < strongPages && (
                  <p className="text-[13px] text-[var(--dalet-ink-subtle)]">
                    Carregue mais ocorrências acima para ver mais
                    referências aqui.
                  </p>
                )}
              </section>
            </>
          )}
        </>
      )}

      {/* Trocar de livro: no fim do painel, para a palavra original
          gigante ficar visível no topo ao abrir (pedido do Genildo).
          Abre o seletor de livros por cima deste sheet. */}
      {onOpenBookSelector && (
        <button
          type="button"
          onClick={onOpenBookSelector}
          className="w-full rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-ivory)]/60 px-3 py-3 text-base font-medium text-[var(--dalet-olive-900)] hover:border-[var(--dalet-gold-500)] transition-colors cursor-pointer"
        >
          Trocar livro · ver os 66 livros
        </button>
      )}
    </div>
  );
}
