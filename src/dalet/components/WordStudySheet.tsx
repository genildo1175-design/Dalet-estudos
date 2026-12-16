import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Volume2 } from 'lucide-react';
import {
  enrichOccurrencesWithSamples,
  fetchStrongEntryResult,
  fetchStrongOccurrenceHighlights,
  fetchVerseStrongTokens,
  firstContentTokenCode,
  mapClickedWordToStrong,
  searchStrongOccurrences,
  searchWordOccurrences,
  splitDefinitionIntoSenses,
  splitVerseWords,
  type OrderedInterlinearToken,
  type VerseStrongOccurrence,
  type VerseTokenStrong,
} from '../services/wordStudyService';
import {
  parseBibleReference,
  type AdvancedSearchResultItem,
} from '../services/advancedSearchService';
import type { StrongLexicalEntry } from '../core/strongService';
import { CrossReferencesList } from './CrossReferencesList';
import type { DaletModuleId } from '../types/navigation';
import { DaletButton, DaletIcon } from '../ui';
import { DaletBrandMark } from '../ui/DaletBrandMark';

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
  /**
   * 'sheet' (padrão, celular): painel que sobe de baixo para cima.
   * 'page' (web/computador): ficha da palavra em página larga, no
   * arranjo pedido por Genildo em 12 dez 2026 — marca e voltar no
   * topo, original gigante à esquerda, cartão SIGNIFICADOS à direita
   * e OCORRÊNCIAS NA BÍBLIA em cartões abaixo. Mesma lógica e mesmos
   * dados; só muda a apresentação.
   */
  layout?: 'sheet' | 'page';
  /** Fecha a página web e volta ao Leitor na mesma posição. */
  onClose?: () => void;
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
  layout = 'sheet',
  onClose,
}: WordStudySheetProps) {
  const word = useMemo(() => cleanWord(context.word), [context.word]);
  const reference = `${context.bookName} ${context.chapter}:${context.verse}`;

  const [mode, setMode] = useState<'word' | 'strong'>('word');
  const [strongCode, setStrongCode] = useState<string | null>(null);
  const [strongEntry, setStrongEntry] = useState<StrongLexicalEntry | null>(null);
  const [strongEntryLoading, setStrongEntryLoading] = useState(false);
  // Falha de consulta da ficha, separada da ausência real (Lote 4):
  // erro mostra "tentar de novo", ausência mostra "não encontrada".
  const [strongEntryError, setStrongEntryError] = useState<string | null>(null);
  const [strongEntryReload, setStrongEntryReload] = useState(0);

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
  /**
   * Destaques confirmados nos cartões de ocorrência da página web,
   * por `${strongCode}:${itemId}` → contentIndex das palavras que o
   * mapeamento honesto liga a este Strong. Sem confirmação, sem
   * destaque (ver fetchStrongOccurrenceHighlights).
   */
  const [occurrenceHighlights, setOccurrenceHighlights] = useState<
    Record<string, number[]>
  >({});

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
    setStrongEntryError(null);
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
    setStrongEntryError(null);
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
    fetchStrongEntryResult(strongCode)
      .then((result) => {
        if (!active) return;
        if (result.status === 'ok') {
          setStrongEntry(result.entry);
          setStrongEntryError(null);
        } else if (result.status === 'absent' || result.status === 'invalid') {
          setStrongEntry(null);
          setStrongEntryError(null);
        } else {
          // Falha de consulta não é ausência: mantém a ficha vazia
          // com erro e botão de tentar de novo (defeito H7225).
          setStrongEntry(null);
          setStrongEntryError(
            'Não foi possível consultar a ficha Strong agora. Verifique a conexão e tente de novo.',
          );
        }
      })
      .finally(() => {
        if (active) setStrongEntryLoading(false);
      });
    return () => {
      active = false;
    };
  }, [mode, strongCode, strongEntryReload]);

  // Destaques das ocorrências — só na página web, em segundo plano:
  // os cartões aparecem de imediato e a palavra correspondente ganha
  // fundo claro quando o mapeamento confirma a correspondência.
  useEffect(() => {
    if (layout !== 'page' || mode !== 'strong' || !strongCode) return;
    const targets = strongItems
      .map((item) => {
        const key = `${strongCode}:${item.id}`;
        if (key in occurrenceHighlights) return null;
        const ref = parseBibleReference(item.reference);
        if (!ref || ref.chapter === null) return null;
        return {
          id: item.id,
          bookId: ref.bookId,
          chapter: ref.chapter,
          verse: ref.verse ?? item.verse,
          text: item.text,
        };
      })
      .filter((t): t is NonNullable<typeof t> => t !== null);
    if (targets.length === 0) return;
    let active = true;
    fetchStrongOccurrenceHighlights(targets, strongCode).then((found) => {
      if (!active) return;
      setOccurrenceHighlights((prev) => {
        const next = { ...prev };
        for (const [id, indexes] of Object.entries(found)) {
          next[`${strongCode}:${id}`] = indexes;
        }
        return next;
      });
    });
    return () => {
      active = false;
    };
  }, [layout, mode, strongCode, strongItems, occurrenceHighlights]);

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
    setStrongEntryError(null);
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

  // Abre no Strong da palavra clicada quando o mapeamento passou nas
  // travas; senão, no 1º token de CONTEÚDO — nunca no 1º token do
  // versículo (que pode ser um artigo).
  const handleOpenOriginalTab = () => {
    const code =
      suggestedStrongCode ??
      firstContentTokenCode(orderedTokens) ??
      (verseTokens.length > 0 ? verseTokens[0].code : null);
    if (code) openStrong(code);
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

  // ------------------------------------------------------------------
  // Página web da palavra (layout 'page', larguras de computador).
  // Arranjo pedido por Genildo a partir de print de referência: topo
  // discreto com marca e voltar, original gigante à esquerda com
  // transliteração + categoria, cartão SIGNIFICADOS à direita e
  // OCORRÊNCIAS NA BÍBLIA em cartões abaixo. Identidade e bases do
  // Dalet; nada copiado do modelo. No celular continua o sheet.
  // ------------------------------------------------------------------
  const senses = strongEntry
    ? splitDefinitionIntoSenses(strongEntry.definition)
    : [];
  const definitionNote = !strongEntry
    ? ''
    : strongEntry.definitionPtStatus === 'ia'
      ? 'Significados em português traduzidos por IA a partir do original em inglês de Strong — PT · IA, ainda não revisada por especialista.'
      : strongEntry.definitionPtStatus === 'revisada'
        ? 'Significados em português revisados, a partir do original em inglês de Strong.'
        : 'Significados no inglês original de Strong; tradução para o português ainda não revisada.';

  const renderOccurrenceCardWeb = (item: AdvancedSearchResultItem) => {
    const confirmed = new Set(
      strongCode
        ? (occurrenceHighlights[`${strongCode}:${item.id}`] ?? [])
        : [],
    );
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => jumpToItem(item)}
        title={`Abrir ${item.reference} no Leitor`}
        className="relative block w-full overflow-hidden rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-7 py-6 text-left shadow-sm transition-colors hover:border-[var(--dalet-gold-500)] cursor-pointer"
      >
        <span
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-1 bg-[var(--dalet-wine)]"
        />
        <span className="block text-[15px] font-semibold text-[var(--dalet-wine)]">
          {item.reference}
        </span>
        <span className="mt-2 block font-serif text-[22px] leading-relaxed text-[var(--dalet-ink)]">
          {splitVerseWords(item.text).map((part, i) =>
            part.contentIndex !== null && confirmed.has(part.contentIndex) ? (
              <mark
                key={i}
                className="rounded bg-[var(--dalet-gold-100)] px-1 text-inherit"
              >
                {part.text}
              </mark>
            ) : (
              <span key={i}>{part.text}</span>
            ),
          )}
        </span>
      </button>
    );
  };

  const renderPageShell = (inner: ReactNode) => (
    <div className="min-h-full bg-[var(--dalet-ivory)] text-[var(--dalet-ink)]">
      <header className="sticky top-0 z-10 border-b border-[var(--dalet-border)] bg-[var(--dalet-ivory)]">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-6">
          <DaletBrandMark size="sm" tone="olive" />
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-full border border-[var(--dalet-border-strong)] bg-[var(--dalet-surface)] px-5 py-2.5 text-[15px] font-medium text-[var(--dalet-olive-950)] transition-colors hover:border-[var(--dalet-gold-500)] cursor-pointer"
          >
            Voltar ao Leitor
          </button>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-6 pb-16 pt-8 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-[var(--dalet-ink-muted)]">
            Palavra clicada em {reference} · {context.translationLabel}
          </p>
          <div className="flex gap-1 rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-1">
            <button
              type="button"
              onClick={() => setMode('word')}
              aria-pressed={mode === 'word'}
              className={`min-h-[40px] rounded px-3 text-sm font-medium transition-colors cursor-pointer ${
                mode === 'word'
                  ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                  : 'text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-ink)]'
              }`}
            >
              A palavra “{word}”
            </button>
            <button
              type="button"
              onClick={handleOpenOriginalTab}
              aria-pressed={mode === 'strong'}
              disabled={verseTokens.length === 0 && !verseTokensLoading}
              className={`min-h-[40px] rounded px-3 text-sm font-medium transition-colors cursor-pointer disabled:opacity-40 ${
                mode === 'strong'
                  ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                  : 'text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-ink)]'
              }`}
            >
              No original (Strong)
            </button>
          </div>
        </div>
        {inner}
      </main>
    </div>
  );

  const content = (
    <div className="space-y-5 min-w-0">
      {/*
        Modelo do Strong: a palavra em português fica MENORZINHA acima
        e a palavra no original GIGANTE logo abaixo (na seção do Strong).
        Na aba da palavra, o português continua grande; na ficha do
        Strong, ele encolhe para dar lugar ao original gigante.
      */}
      <header className={`text-center pt-1 ${layout === 'page' ? 'hidden' : ''}`}>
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
      <div className={`grid grid-cols-2 gap-1 rounded-md bg-[var(--dalet-ivory)] border border-[var(--dalet-border)] p-1 ${layout === 'page' ? 'hidden' : ''}`}>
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
          onClick={handleOpenOriginalTab}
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
                {verseOccurrences.map((occ, occIndex) => (
                  <button
                    key={`${occ.code}:${occIndex}`}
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
              ainda não têm base de dados no Dalet — nada foi inventado aqui. O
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
                className="font-serif text-[64px] leading-[1.15] text-[var(--dalet-original-word)] break-words"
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
          ) : strongEntryError ? (
            <div className="text-center py-6 space-y-3">
              <p className="text-base text-[var(--dalet-ink-muted)]">
                {strongEntryError}
              </p>
              <button
                type="button"
                onClick={() => setStrongEntryReload((n) => n + 1)}
                className="rounded-full border border-[var(--dalet-gold-500)] px-4 py-2 text-sm font-semibold text-[var(--dalet-gold-700)] hover:bg-[var(--dalet-ivory)] cursor-pointer"
              >
                Tentar de novo
              </button>
            </div>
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
                  Base real no Supabase (dalet_cross_references,
                  OpenBible.info/TSK, CC BY 4.0): referências DESTE
                  versículo, ordenadas pelos votos da comunidade.
                  Tocar abre o versículo no Leitor. */}
              <section className="space-y-2 pt-3 border-t border-[var(--dalet-border)]">
                <h4 className="text-base font-semibold tracking-[0.08em] text-[var(--dalet-olive-950)]">
                  REFERÊNCIAS CRUZADAS
                </h4>
                <p className="text-[15px] leading-relaxed text-[var(--dalet-ink-subtle)]">
                  Passagens ligadas a {reference} na base clássica de
                  referências cruzadas, das mais relevantes para as
                  menos.
                </p>
                <CrossReferencesList
                  bookId={context.bookId}
                  chapter={context.chapter}
                  verse={context.verse}
                  onJumpToReference={onJumpToReference}
                  pageSize={10}
                />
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
          className="w-full min-h-[52px] rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-ivory)]/60 px-3 py-3 text-base font-semibold touch-manipulation text-[var(--dalet-olive-900)] hover:border-[var(--dalet-gold-500)] transition-colors cursor-pointer"
        >
          Trocar livro · ver os 66 livros
        </button>
      )}
    </div>
  );

  if (layout !== 'page') return content;

  // Aba da palavra, carregando ou ficha não encontrada: página com o
  // mesmo conteúdo do painel, em coluna confortável — nenhuma função
  // se perde na web.
  if (mode !== 'strong' || !strongCode || !strongEntry) {
    return renderPageShell(
      <div className="mx-auto mt-8 w-full max-w-3xl">{content}</div>,
    );
  }

  return renderPageShell(
    <>
      <div className="mt-10 grid items-start gap-12 lg:grid-cols-2">
        {/* Coluna esquerda: rótulo, original gigante, transliteração,
            categoria e significado principal */}
        <section className="min-w-0">
          <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[var(--dalet-wine)]">
            {strongEntry.area === 'hebraico'
              ? 'Hebraico bíblico'
              : 'Grego bíblico'}{' '}
            · {strongCode}
          </p>
          <p
            dir={strongEntry.area === 'hebraico' ? 'rtl' : 'ltr'}
            lang={strongEntry.area === 'hebraico' ? 'he' : 'el'}
            className="mt-4 text-left font-serif text-[104px] leading-[1.1] text-[var(--dalet-olive-950)] break-words"
          >
            {strongEntry.originalWord}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            {strongEntry.transliteration && (
              <span className="font-serif text-3xl italic text-[var(--dalet-olive-950)] break-words">
                {strongEntry.transliteration}
              </span>
            )}
            <span className="rounded-full bg-[var(--dalet-gold-100)] px-3 py-1 text-[12px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-wine)]">
              {strongEntry.partOfSpeech}
            </span>
            {speechSupported && (
              <button
                type="button"
                aria-label="Ouvir a palavra original"
                title="Ouvir a palavra original (síntese de voz do aparelho)"
                onClick={() =>
                  speakOriginal(strongEntry.originalWord, strongEntry.area)
                }
                className="inline-flex items-center justify-center rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-2.5 text-[var(--dalet-olive-900)] transition-colors hover:border-[var(--dalet-gold-500)] cursor-pointer"
              >
                <Volume2 size={22} />
                <span className="sr-only">Ouvir</span>
              </button>
            )}
          </div>
          {senses.length > 0 && (
            <p className="mt-6 font-serif text-3xl leading-snug text-[var(--dalet-ink)] break-words">
              {senses[0]}
            </p>
          )}
          {strongEntry.partOfSpeech === 'Não classificado' && (
            <p className="mt-2 text-[13px] text-[var(--dalet-ink-subtle)]">
              Sem ocorrência no interlinear para este verbete — categoria
              não registrada.
            </p>
          )}
          {suggestedStrongCode !== null &&
            strongCode === suggestedStrongCode && (
              <p className="mt-3 max-w-md text-[13px] leading-relaxed text-[var(--dalet-ink-subtle)]">
                Strong sugerido pela posição da palavra “{word}” no
                versículo — aproximação; o alinhamento palavra por palavra
                ainda não foi revisado (Fase 2b).
              </p>
            )}

          {/* Dados da ficha que o painel já oferecia */}
          <dl className="mt-8 space-y-2 text-[17px] leading-relaxed">
            <div className="flex flex-wrap gap-x-2">
              <dt className="text-[var(--dalet-ink-muted)]">Pronúncia:</dt>
              <dd className="font-semibold text-[var(--dalet-gold-700)]">
                {strongEntry.pronunciation}
              </dd>
            </div>
            <div className="flex flex-wrap gap-x-2">
              <dt className="text-[var(--dalet-ink-muted)]">Raiz:</dt>
              <dd className="break-words">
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
              </dd>
            </div>
            <div className="flex flex-wrap gap-x-2">
              <dt className="text-[var(--dalet-ink-muted)]">
                Ocorrências em toda a Bíblia:
              </dt>
              <dd>
                {strongLoading && strongItems.length === 0
                  ? 'consultando…'
                  : strongTotal.toLocaleString('pt-BR')}
              </dd>
            </div>
          </dl>

          {verseTokens.length > 1 && (
            <section className="mt-8 space-y-2">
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
                        : 'border-[var(--dalet-border)] bg-[var(--dalet-surface)] text-[var(--dalet-olive-900)] hover:border-[var(--dalet-gold-500)]'
                    }`}
                  >
                    {t.code} · {t.originalWord}
                  </button>
                ))}
              </div>
            </section>
          )}

          <button
            type="button"
            onClick={() =>
              onOpenDictionary('dicionario-strong', strongCode ?? undefined)
            }
            className="mt-8 flex w-full max-w-md items-center gap-3 rounded-2xl bg-[#ece7f8] px-4 py-3.5 text-left cursor-pointer"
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
        </section>

        {/* Coluna direita: cartão SIGNIFICADOS numerado */}
        <section className="min-w-0 rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-7 shadow-sm">
          <h4 className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[var(--dalet-ink-muted)]">
            Significados
          </h4>
          {senses.length === 0 ? (
            <p className="mt-4 text-base text-[var(--dalet-ink-muted)]">
              Definição não disponível nesta edição.
            </p>
          ) : (
            <ol className="mt-2 divide-y divide-[var(--dalet-border)]">
              {senses.map((sense, i) => (
                <li key={i} className="flex items-baseline gap-4 py-4">
                  <span className="shrink-0 font-serif text-lg text-[var(--dalet-wine)]">
                    {i + 1}.
                  </span>
                  <span className="min-w-0 font-serif text-xl leading-relaxed text-[var(--dalet-ink)] break-words">
                    {sense}
                  </span>
                </li>
              ))}
            </ol>
          )}
          <p className="mt-4 text-[13px] leading-relaxed text-[var(--dalet-ink-subtle)]">
            {definitionNote}
          </p>
        </section>
      </div>

      {/* OCORRÊNCIAS NA BÍBLIA — cartões com a palavra correspondente
          destacada só quando o mapeamento confirma */}
      <section className="mt-14 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h4 className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[var(--dalet-ink-muted)]">
            Ocorrências na Bíblia
          </h4>
          <span className="font-dalet-mono text-sm text-[var(--dalet-gold-700)]">
            {strongLoading && strongItems.length === 0
              ? 'consultando…'
              : `${strongTotal.toLocaleString('pt-BR')} ${
                  strongTotal === 1 ? 'ocorrência' : 'ocorrências'
                }`}
          </span>
        </div>
        <p className="max-w-3xl text-[13px] leading-relaxed text-[var(--dalet-ink-subtle)]">
          Toque num cartão para abrir o versículo no Leitor. A palavra
          correspondente vem destacada apenas quando o mapeamento com o
          original confirma a correspondência; sem confirmação, o
          versículo aparece sem destaque.
        </p>
        {strongError ? (
          <p className="text-sm text-[#844332]">{strongError}</p>
        ) : strongItems.length === 0 && !strongLoading ? (
          <p className="text-sm text-[var(--dalet-ink-muted)]">
            Nenhuma ocorrência de {strongCode} no interlinear.
          </p>
        ) : (
          <div className="space-y-4">
            {strongItems.map(renderOccurrenceCardWeb)}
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
        {strongItems.length > 0 && strongPage >= strongPages && (
          <p className="text-[13px] text-[var(--dalet-ink-subtle)]">
            Fim da lista — {strongTotal.toLocaleString('pt-BR')}{' '}
            ocorrências no total.
          </p>
        )}
      </section>

      {/* NOTAS — sem base real: estado honesto, como no painel */}
      <section className="mt-12 space-y-1.5">
        <h4 className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[var(--dalet-ink-muted)]">
          Notas
        </h4>
        <p className="text-base leading-relaxed text-[var(--dalet-ink-muted)]">
          Ainda não há notas de estudo revisadas para esta palavra na base
          do Dalet.
        </p>
      </section>

      {/* REFERÊNCIAS CRUZADAS do versículo de origem */}
      <section className="mt-12 space-y-2 border-t border-[var(--dalet-border)] pt-6">
        <h4 className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[var(--dalet-ink-muted)]">
          Referências cruzadas
        </h4>
        <p className="text-[15px] leading-relaxed text-[var(--dalet-ink-subtle)]">
          Passagens ligadas a {reference} na base clássica de referências
          cruzadas, das mais relevantes para as menos.
        </p>
        <CrossReferencesList
          bookId={context.bookId}
          chapter={context.chapter}
          verse={context.verse}
          onJumpToReference={onJumpToReference}
          pageSize={10}
        />
      </section>

      {/* Estudos relacionados — só o que já existe de verdade */}
      <section className="mt-12 space-y-2 border-t border-[var(--dalet-border)] pt-6">
        <h4 className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[var(--dalet-ink-muted)]">
          Estudos relacionados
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
      </section>

      {onOpenBookSelector && (
        <button
          type="button"
          onClick={onOpenBookSelector}
          className="mt-12 min-h-[52px] w-full rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3 py-3 text-base font-semibold text-[var(--dalet-olive-900)] transition-colors hover:border-[var(--dalet-gold-500)] cursor-pointer"
        >
          Trocar livro · ver os 66 livros
        </button>
      )}
    </>,
  );
}
