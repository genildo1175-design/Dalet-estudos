import { useEffect, useState } from 'react';
import {
  CROSS_REFERENCES_ATTRIBUTION,
  fetchCrossReferencesForVerse,
  type CrossReferenceItem,
} from '../services/crossReferencesService';

interface CrossReferencesListProps {
  bookId: string;
  chapter: number;
  verse: number;
  /** Abre o versículo de destino no Leitor. */
  onJumpToReference: (bookId: string, chapter: number, verse: number) => void;
  pageSize?: number;
}

/**
 * Lista de referências cruzadas reais de um versículo (base
 * OpenBible.info/TSK no Supabase, ordenadas pelos votos da
 * comunidade). Tocar numa referência abre o versículo no Leitor.
 * Sem referência ou com erro, mostra o estado honesto — nada
 * inventado.
 */
export function CrossReferencesList({
  bookId,
  chapter,
  verse,
  onJumpToReference,
  pageSize = 10,
}: CrossReferencesListProps) {
  const [items, setItems] = useState<CrossReferenceItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setItems([]);
    setTotalCount(0);
    fetchCrossReferencesForVerse(bookId, chapter, verse, pageSize, 0)
      .then((result) => {
        if (cancelled) return;
        setItems(result.items);
        setTotalCount(result.totalCount);
      })
      .catch(() => {
        if (!cancelled) {
          setError(
            'Não foi possível consultar as referências cruzadas agora.',
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [bookId, chapter, verse, pageSize, reload]);

  const loadMore = () => {
    if (loading) return;
    setLoading(true);
    fetchCrossReferencesForVerse(bookId, chapter, verse, pageSize, items.length)
      .then((result) => {
        setItems((prev) => [...prev, ...result.items]);
        setTotalCount(result.totalCount);
      })
      .catch(() => {
        setError('Não foi possível carregar mais referências agora.');
      })
      .finally(() => setLoading(false));
  };

  if (error && items.length === 0) {
    return (
      <div className="space-y-2">
        <p className="text-base leading-relaxed text-[var(--dalet-ink-muted)]">
          {error}
        </p>
        <button
          type="button"
          onClick={() => setReload((n) => n + 1)}
          className="rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-ivory)] px-3 py-2 text-base font-medium text-[var(--dalet-olive-900)] hover:border-[var(--dalet-gold-500)] cursor-pointer"
        >
          Tentar de novo
        </button>
      </div>
    );
  }

  if (loading && items.length === 0) {
    return (
      <p className="text-base text-[var(--dalet-ink-muted)]">
        Consultando as referências cruzadas…
      </p>
    );
  }

  if (items.length === 0) {
    return (
      <p className="text-base leading-relaxed text-[var(--dalet-ink-muted)]">
        Nenhuma referência cruzada registrada para este versículo na base.
        Nenhuma conexão foi inventada.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      <p className="text-sm text-[var(--dalet-ink-subtle)]">
        {totalCount.toLocaleString('pt-BR')}{' '}
        {totalCount === 1 ? 'referência' : 'referências'} — toque para abrir
        no Leitor.
      </p>
      <div className="space-y-1.5">
        {items.map((item) => (
          <button
            key={`${item.bookId}-${item.chapter}-${item.verseStart}-${item.chapterEnd}-${item.verseEnd}`}
            type="button"
            onClick={() =>
              onJumpToReference(item.bookId, item.chapter, item.verseStart)
            }
            className="w-full rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-ivory)]/50 px-3 py-2.5 text-left hover:border-[var(--dalet-gold-500)] transition-colors cursor-pointer"
          >
            <span className="flex items-baseline justify-between gap-2">
              <span className="font-dalet-mono text-base font-semibold text-[var(--dalet-gold-700)]">
                {item.reference}
              </span>
              <span className="text-sm text-[var(--dalet-ink-muted)] shrink-0">
                {item.bookName} · {item.votes.toLocaleString('pt-BR')} votos
              </span>
            </span>
            {item.text && (
              <span className="block text-[17px] leading-relaxed text-[var(--dalet-olive-950)] mt-0.5 break-words">
                {item.text}
              </span>
            )}
          </button>
        ))}
      </div>
      {error && (
        <p className="text-base text-[var(--dalet-ink-muted)]">{error}</p>
      )}
      {items.length < totalCount && (
        <button
          type="button"
          onClick={loadMore}
          disabled={loading}
          className="rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-ivory)] px-3 py-2 text-base font-medium text-[var(--dalet-olive-900)] hover:border-[var(--dalet-gold-500)] disabled:opacity-60 cursor-pointer"
        >
          {loading ? 'Carregando…' : 'Carregar mais referências'}
        </button>
      )}
      <p className="text-[13px] leading-relaxed text-[var(--dalet-ink-subtle)]">
        {CROSS_REFERENCES_ATTRIBUTION}
      </p>
    </div>
  );
}
