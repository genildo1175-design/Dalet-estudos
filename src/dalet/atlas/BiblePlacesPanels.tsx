import { useMemo, useState, useRef } from 'react';
import { BookOpen, Search, X } from 'lucide-react';
import { BIBLICAL_BOOKS } from '../data/biblicalBooks';
import type { BiblePlace, BiblePlaceRef } from './biblePlacesData';
import { searchAtlasPlaces, type AtlasSearchResult } from './biblePlacesLayer';
import type { MapStop } from './journeyMaps';

/**
 * Busca e cartão dos lugares bíblicos do Atlas (primeiro lote).
 *
 * A busca é um painel pequeno que só abre pelo símbolo de lupa no canto,
 * no mesmo padrão dos painéis de camadas e rotas — fechada, a tela
 * continua limpa. Ela procura o Atlas inteiro: os lugares novos e as
 * cidades das rotas atuais, que abrem o raio-X que já existe. O cartão segue o padrão do Atlas: no celular sobe de
 * baixo para cima; na web é um pop-up ao lado do ponto, sobre o mapa
 * visível, sem borrão.
 *
 * Só dados da base na tela: nome, tipo, local moderno provável,
 * confiança em palavras e referências bíblicas. Nada de texto histórico
 * inventado e nada de bastidor (código, número cru de confiança).
 */

const MAX_SEARCH_RESULTS = 12;
const MAX_CARD_REFS = 5;

const bookById = new Map(BIBLICAL_BOOKS.map((book) => [book.id, book]));

/** "Atos 16:12", com o nome de livro que o app já usa. */
function refLabel(ref: BiblePlaceRef): string | null {
  const book = bookById.get(ref.bookId);
  return book ? `${book.name} ${ref.chapter}:${ref.verse}` : null;
}

export function BiblePlacesSearch({
  visibleJourneyIds,
  onSelect,
  onClose,
}: {
  /** Rotas na tela: cidade já visível abre sem trocar época nem rota. */
  visibleJourneyIds: string[];
  onSelect: (result: AtlasSearchResult) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const results = useMemo(
    () => searchAtlasPlaces(query, visibleJourneyIds),
    [query, visibleJourneyIds],
  );
  const shown = results.slice(0, MAX_SEARCH_RESULTS);

  return (
    <div
      className="w-64 max-w-[calc(100vw-76px)] overflow-hidden rounded-2xl border p-1.5 shadow-lg sm:w-80 sm:max-w-none"
      style={{
        background: 'var(--dalet-surface)',
        borderColor: 'var(--dalet-border)',
        color: 'var(--dalet-ink)',
      }}
      role="search"
      aria-label="Buscar um lugar bíblico"
    >
      <div
        className="flex items-center gap-1 rounded-xl border px-2"
        style={{ borderColor: 'var(--dalet-border)' }}
      >
        <Search
          size={17}
          aria-hidden
          className="shrink-0"
          style={{ color: 'var(--dalet-ink-muted)' }}
        />
        <input
          type="search"
          value={query}
          autoFocus
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Escape') onClose();
            if (event.key === 'Enter' && shown[0]) onSelect(shown[0]);
          }}
          placeholder="Nome do lugar"
          aria-label="Nome do lugar bíblico"
          // 16px para o celular não dar zoom sozinho ao tocar no campo.
          className="min-h-[46px] min-w-0 flex-1 bg-transparent text-base outline-none"
        />
        <button
          type="button"
          aria-label="Fechar a busca"
          onClick={onClose}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
          style={{ color: 'var(--dalet-ink-muted)' }}
        >
          <X size={16} aria-hidden />
        </button>
      </div>

      {query.trim() === '' ? (
        <p
          className="px-3 py-2.5 text-[13px] leading-snug"
          style={{ color: 'var(--dalet-ink-muted)' }}
        >
          Digite o nome, com ou sem acento — por exemplo, Babilônia ou Jerusalém.
        </p>
      ) : shown.length === 0 ? (
        <p
          className="px-3 py-2.5 text-[13px] leading-snug"
          style={{ color: 'var(--dalet-ink-muted)' }}
          role="status"
        >
          Nenhum lugar com esse nome no Atlas.
        </p>
      ) : (
        <div className="max-h-[50dvh] overflow-y-auto" role="listbox" aria-label="Lugares encontrados">
          {shown.map((result) => (
            <button
              key={
                result.type === 'place'
                  ? result.place.id
                  : `rota:${result.stop.lat}:${result.stop.lon}`
              }
              type="button"
              role="option"
              aria-selected={false}
              onClick={() => onSelect(result)}
              className="flex min-h-[48px] w-full items-center gap-2.5 rounded-xl px-3 py-1.5 text-left"
            >
              <span
                aria-hidden
                className="h-2.5 w-2.5 shrink-0 rounded-full border-2 border-white shadow"
                style={{
                  // Cor da rota na cidade das rotas; dourado no lugar novo.
                  background: result.type === 'route-city' ? result.journey.color : '#7a5a14',
                }}
              />
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold leading-tight">
                  {result.name}
                </span>
                <span
                  className="block truncate text-[12px] leading-tight"
                  style={{ color: 'var(--dalet-ink-muted)' }}
                >
                  {result.type === 'route-city'
                    ? `Cidade das rotas · ${result.journey.shortTitle}`
                    : result.place.kind}
                </span>
              </span>
            </button>
          ))}
          {results.length > shown.length ? (
            <p
              className="px-3 py-2 text-[12px]"
              style={{ color: 'var(--dalet-ink-muted)' }}
            >
              E mais {results.length - shown.length} — continue digitando para afinar.
            </p>
          ) : null}
        </div>
      )}
    </div>
  );
}

export function BiblePlaceCard({
  place,
  isWeb,
  anchor,
  hostWidth,
  hostHeight,
  onClose,
  onOpenPassage,
}: {
  place: BiblePlace;
  isWeb: boolean;
  /** Ponto do lugar na tela, para o pop-up da web ficar ao lado dele. */
  anchor: { x: number; y: number } | null;
  hostWidth?: number;
  hostHeight?: number;
  onClose: () => void;
  onOpenPassage: (stop: MapStop) => void;
}) {
  // Referência cujo livro o app não reconhece não vai para a tela com
  // código cru; as reconhecidas abrem no Leitor pelo mesmo caminho do
  // raio-X das cidades (onOpenPassage).
  const refs = place.refs
    .slice(0, MAX_CARD_REFS)
    .map((ref) => ({ ref, label: refLabel(ref) }))
    .filter((item): item is { ref: BiblePlaceRef; label: string } => item.label !== null);
  const extraRefs = place.refCount - Math.min(place.refs.length, MAX_CARD_REFS);
  const arrasteAlcaRef = useRef<number | null>(null);

  const width = 360;
  const webPosition = (() => {
    const w = hostWidth ?? 1200;
    const h = hostHeight ?? 800;
    const point = anchor ?? { x: w / 2, y: h / 2 };
    const left = Math.max(
      12,
      Math.min(
        point.x > w / 2 ? point.x - width - 20 : point.x + 20,
        Math.max(12, w - width - 12),
      ),
    );
    const top = Math.min(Math.max(12, point.y - 110), Math.max(12, h - 520));
    return { left, top };
  })();

  return (
    <section
      aria-label={`Lugar bíblico: ${place.name}`}
      className={
        isWeb
          ? 'dalet-atlas-popup absolute z-20 flex w-[360px] flex-col rounded-[24px] border shadow-[0_18px_50px_rgba(15,35,55,0.35)]'
          : 'absolute inset-x-0 bottom-0 z-10 flex flex-col rounded-t-[28px] border-t shadow-[0_-8px_30px_rgba(15,35,55,0.25)] sm:inset-x-auto sm:bottom-3 sm:left-3 sm:w-[410px] sm:rounded-[28px] sm:border'
      }
      style={{
        background: 'var(--dalet-surface)',
        borderColor: 'var(--dalet-border)',
        color: 'var(--dalet-ink)',
        maxHeight: isWeb ? 'min(78%, 600px)' : '62%',
        ...(isWeb ? webPosition : null),
      }}
      onClick={(event) => event.stopPropagation()}
    >
      {!isWeb ? (
        /* Alça de verdade, não enfeite: tocar ou arrastar para
           baixo fecha o cartão (mesmo cuidado da aba de eras). */
        <button
          type="button"
          aria-label="Esconder o cartão do lugar"
          onClick={onClose}
          onPointerDown={(event) => {
            arrasteAlcaRef.current = event.clientY;
          }}
          onPointerUp={(event) => {
            const inicio = arrasteAlcaRef.current;
            arrasteAlcaRef.current = null;
            if (inicio !== null && event.clientY - inicio > 40) onClose();
          }}
          onPointerCancel={() => {
            arrasteAlcaRef.current = null;
          }}
          className="flex min-h-[44px] w-full shrink-0 touch-none select-none items-center justify-center"
        >
          <span
            aria-hidden
            className="h-1.5 w-12 rounded-full"
            style={{ background: 'var(--dalet-border-strong, var(--dalet-border))' }}
          />
        </button>
      ) : null}
      <div className="min-h-0 overflow-y-auto px-4 pb-4 pt-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p
              className="text-[11px] font-bold uppercase tracking-[0.14em]"
              style={{ color: 'var(--dalet-gold-700, #8B6B2B)' }}
            >
              Lugar bíblico · {place.kind}
            </p>
            <h2
              className="text-[22px] font-semibold leading-tight"
              style={{ fontFamily: 'var(--dalet-font-display)' }}
            >
              {place.name}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Fechar o cartão do lugar"
            onClick={onClose}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border"
            style={{ borderColor: 'var(--dalet-border)', color: 'var(--dalet-ink-muted)' }}
          >
            <X size={16} aria-hidden />
          </button>
        </div>

        {place.modernName ? (
          <p className="mt-2 text-[15px] leading-relaxed">
            Local moderno provável: <span className="font-semibold">{place.modernName}</span>
          </p>
        ) : null}
        <p className="mt-1 text-sm" style={{ color: 'var(--dalet-ink-muted)' }}>
          {place.confidence === 'muito alta'
            ? 'Identificação de confiança muito alta.'
            : 'Identificação de alta confiança.'}
        </p>

        {refs.length > 0 ? (
          <div className="mt-3">
            <h3 className="text-[15px] font-semibold">Na Bíblia</h3>
            <ul className="mt-1.5 grid gap-1.5">
              {refs.map(({ ref, label }, index) => (
                <li key={`${ref.bookId}-${ref.chapter}-${ref.verse}-${index}`}>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenPassage({
                        name: place.name,
                        lat: place.lat,
                        lon: place.lng,
                        refLabel: label,
                        bookId: ref.bookId,
                        chapter: ref.chapter,
                        verse: ref.verse,
                        note: '',
                      })
                    }
                    className="flex min-h-[48px] w-full items-center gap-2.5 rounded-2xl border px-3 py-2 text-left text-sm font-semibold"
                    style={{ borderColor: 'var(--dalet-border)' }}
                  >
                    <BookOpen
                      size={16}
                      aria-hidden
                      className="shrink-0"
                      style={{ color: 'var(--dalet-gold-700, #8B6B2B)' }}
                    />
                    <span className="min-w-0 truncate">{label}</span>
                    <span
                      className="ml-auto shrink-0 text-[12px] font-medium"
                      style={{ color: 'var(--dalet-ink-muted)' }}
                    >
                      Abrir no Leitor
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            {extraRefs > 0 ? (
              <p className="mt-1.5 text-[13px]" style={{ color: 'var(--dalet-ink-muted)' }}>
                E mais {extraRefs} {extraRefs === 1 ? 'referência' : 'referências'} na Bíblia.
              </p>
            ) : null}
          </div>
        ) : null}

        <p className="mt-3 text-[11px]" style={{ color: 'var(--dalet-ink-muted)' }}>
          Lugares: OpenBible.info (CC BY 4.0).
        </p>
      </div>
    </section>
  );
}
