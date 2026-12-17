import { useEffect, useState, type ReactNode } from 'react';
import { BIBLICAL_BOOKS } from '../data/biblicalBooks';
import { BOOK_INTRODUCTIONS } from '../data/bookIntroductions';
import {
  CLASSIC_COMMENTARY_SEAL,
  classicCommentariesFor,
} from '../data/classicCommentary';
import { CROSS_REFERENCES_ATTRIBUTION } from '../services/crossReferencesService';
import {
  fetchPassageDiscovery,
  type PassageDiscovery,
} from '../services/passageDiscoverService';
import { DaletBottomSheet } from '../ui/DaletBottomSheet';
import { TextoComReferencias } from './TextoComReferencias';

interface PassageDiscoverSheetProps {
  /** Referência tocada, ex.: "João 1:1". Null = fechado. */
  reference: string | null;
  bookId: string | null;
  chapter: number | null;
  verse: number | null;
  onClose: () => void;
  /** Abre a passagem no Leitor (navega e fecha a folha). */
  onOpenInReader: (reference: string) => void;
  /** Abre a ficha de um verbete Strong no Dicionário. */
  onOpenStrong: (code: string, originalWord: string) => void;
}

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h3 className="text-xs font-semibold tracking-[0.08em] uppercase text-[var(--dalet-gold-700)]">
      {children}
    </h3>
  );
}

/**
 * Descobrir de verdade: tocar num cartão/passagem abre, de baixo para
 * cima, tudo o que está relacionado àquele livro/capítulo/versículo —
 * ficha do livro (autor, época, tema, contexto), texto do versículo,
 * palavras-chave do capítulo no original e passagens relacionadas.
 * Só dados reais das bases do Dalet; seção sem base mostra o estado
 * honesto em vez de inventar.
 */
export function PassageDiscoverSheet({
  reference,
  bookId,
  chapter,
  verse,
  onClose,
  onOpenInReader,
  onOpenStrong,
}: PassageDiscoverSheetProps) {
  const [data, setData] = useState<PassageDiscovery | null>(null);
  const [loading, setLoading] = useState(false);

  const book = bookId ? BIBLICAL_BOOKS.find((b) => b.id === bookId) : null;
  const intro = bookId ? BOOK_INTRODUCTIONS[bookId] : undefined;
  const commentaries =
    bookId && chapter && verse
      ? classicCommentariesFor(bookId, chapter, verse)
      : [];
  // Acordeão de comentaristas: um aberto por vez, Matthew Henry primeiro.
  const [openCommentaryAuthor, setOpenCommentaryAuthor] = useState<
    string | null
  >(null);
  useEffect(() => {
    setOpenCommentaryAuthor(commentaries[0]?.author.id ?? null);
    // Reinicia o acordeão quando a passagem muda.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reference]);

  useEffect(() => {
    if (!reference || !bookId || !chapter || !verse) {
      setData(null);
      return;
    }
    let alive = true;
    setLoading(true);
    setData(null);
    fetchPassageDiscovery(bookId, chapter, verse)
      .then((result) => {
        if (alive) setData(result);
      })
      .catch(() => {
        if (alive) {
          setData({
            verseText: null,
            chapterVerseCount: null,
            keywords: [],
            crossReferences: [],
            crossReferencesTotal: 0,
          });
        }
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [reference, bookId, chapter, verse]);

  if (!reference || !book) return null;

  const testamentLabel =
    book.testament === 'AT' ? 'Antigo Testamento' : 'Novo Testamento';

  return (
    <DaletBottomSheet
      isOpen
      onClose={onClose}
      title={`Descobrir · ${reference}`}
      subtitle={`${book.name} · ${testamentLabel} · ${book.category}`}
      ariaLabel={`Descobrir ${reference}`}
      panelColorId="descobrir"
      size="lg"
      defaultExpanded
      footer={
        <button
          type="button"
          onClick={() => onOpenInReader(reference)}
          className="w-full min-h-[52px] rounded-full bg-[var(--dalet-olive-900)] text-white text-[15px] font-semibold cursor-pointer"
        >
          Abrir {reference} no Leitor
        </button>
      }
    >
      <div className="space-y-7 text-[15px] leading-relaxed">
        {/* Texto do versículo */}
        <section className="space-y-2">
          <SectionTitle>O versículo</SectionTitle>
          {loading && !data ? (
            <p className="text-[var(--dalet-ink-muted)]">Consultando a base…</p>
          ) : data?.verseText ? (
            <blockquote className="font-dalet-display text-lg leading-snug text-[var(--dalet-olive-950)]">
              “{data.verseText}”
              <span className="block mt-1 text-xs font-sans text-[var(--dalet-ink-subtle)]">
                {reference} · ARC
                {data.chapterVerseCount
                  ? ` · o capítulo tem ${data.chapterVerseCount} versículos`
                  : ''}
              </span>
            </blockquote>
          ) : (
            <p className="text-[var(--dalet-ink-muted)]">
              Não consegui carregar o texto agora. Abra no Leitor para ler a
              passagem.
            </p>
          )}
        </section>

        {/* Ficha do livro */}
        <section className="space-y-3">
          <SectionTitle>Sobre o livro de {book.name}</SectionTitle>
          {intro ? (
            <>
              <dl className="space-y-2">
                <div>
                  <dt className="font-semibold text-[var(--dalet-olive-950)]">
                    Quem escreveu
                  </dt>
                  <dd className="text-[var(--dalet-ink-muted)]">{intro.author}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-[var(--dalet-olive-950)]">
                    Em que época
                  </dt>
                  <dd className="text-[var(--dalet-ink-muted)]">{intro.era}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-[var(--dalet-olive-950)]">
                    Tema central
                  </dt>
                  <dd className="text-[var(--dalet-ink-muted)]">{intro.theme}</dd>
                </div>
              </dl>
              <p className="text-[var(--dalet-ink-muted)]">{intro.context}</p>
              <p className="text-xs text-[var(--dalet-ink-subtle)]">
                {book.chapters} capítulos · {testamentLabel} · {book.category}.
                Autoria e datas são as tradicionalmente atribuídas, com
                aproximações onde a pesquisa não tem certeza.
              </p>
            </>
          ) : (
            <p className="text-[var(--dalet-ink-muted)]">
              A ficha introdutória deste livro ainda está em preparação.
            </p>
          )}
        </section>

        {/* Comentários clássicos da passagem, em acordeão por autor */}
        <section className="space-y-3">
          <SectionTitle>Comentário</SectionTitle>
          {commentaries.length > 0 ? (
            <>
              <p className="text-sm text-[var(--dalet-ink-muted)]">
                Comentaristas clássicos em domínio público sobre esta
                passagem. Toque num nome para abrir o comentário dele.
              </p>
              <div className="overflow-hidden rounded-xl border border-[var(--dalet-border)]">
                {commentaries.map(({ author, section }, index) => {
                  const isOpen = openCommentaryAuthor === author.id;
                  return (
                    <div
                      key={author.id}
                      className={
                        index > 0
                          ? 'border-t border-[var(--dalet-border)]'
                          : undefined
                      }
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() =>
                          setOpenCommentaryAuthor(isOpen ? null : author.id)
                        }
                        className="flex w-full min-h-[52px] items-center justify-between gap-3 px-4 py-3 text-left cursor-pointer"
                      >
                        <span className="min-w-0">
                          <span className="block font-semibold text-[var(--dalet-gold-700)]">
                            {author.name}
                          </span>
                          <span className="block text-xs text-[var(--dalet-ink-subtle)]">
                            {author.years} · {author.work}
                          </span>
                        </span>
                        <span
                          aria-hidden
                          className="shrink-0 text-lg text-[var(--dalet-gold-700)]"
                        >
                          {isOpen ? '▾' : '▸'}
                        </span>
                      </button>
                      {isOpen ? (
                        <div className="space-y-2 px-4 pb-4">
                          <p className="whitespace-pre-line text-[var(--dalet-ink-muted)]">
                            <TextoComReferencias
                              text={section.textPt}
                              onOpenReference={(ref) =>
                                onOpenInReader(ref.canonical)
                              }
                            />
                          </p>
                          <p className="text-xs text-[var(--dalet-ink-subtle)]">
                            {author.credit} · sobre {book.name}{' '}
                            {section.chapter}:{section.verseStart}
                            {section.verseEnd > section.verseStart
                              ? `–${section.verseEnd}`
                              : ''}
                            . {author.seal ?? CLASSIC_COMMENTARY_SEAL}.
                          </p>
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <p className="text-[var(--dalet-ink-muted)]">
              Ainda não há comentário clássico traduzido para esta passagem
              na base do Dalet. Nem todo autor clássico comenta cada trecho
              — onde nenhum cobre, a tela mostra este estado honesto, sem
              seção fingida nem promessa de tradução a caminho.
            </p>
          )}
        </section>

        {/* Palavras-chave do capítulo */}
        <section className="space-y-3">
          <SectionTitle>
            Palavras-chave de {book.name} {chapter} no original
          </SectionTitle>
          {loading && !data ? (
            <p className="text-[var(--dalet-ink-muted)]">
              Contando as palavras do capítulo no interlinear…
            </p>
          ) : data && data.keywords.length > 0 ? (
            <>
              <ul className="space-y-2">
                {data.keywords.map((word) => (
                  <li key={word.code}>
                    <button
                      type="button"
                      onClick={() => onOpenStrong(word.code, word.originalWord)}
                      className="w-full text-left rounded-xl border border-[var(--dalet-border)] bg-[var(--dalet-ivory)] px-4 py-3 cursor-pointer"
                    >
                      <span className="flex items-baseline justify-between gap-3">
                        <span className="min-w-0">
                          <span className="font-dalet-display text-xl font-semibold text-[var(--dalet-olive-950)]">
                            {word.originalWord}
                          </span>{' '}
                          <span className="text-sm text-[var(--dalet-ink-muted)]">
                            {word.transliteration}
                          </span>
                        </span>
                        <span className="shrink-0 text-xs text-[var(--dalet-ink-subtle)]">
                          {word.code} · PT · IA
                        </span>
                      </span>
                      <span className="block mt-0.5 text-[var(--dalet-ink-muted)]">
                        {word.shortDefinitionPt}
                      </span>
                      <span className="block mt-0.5 text-xs text-[var(--dalet-ink-subtle)]">
                        {word.chapterCount}× neste capítulo ·{' '}
                        {word.totalOccurrences.toLocaleString('pt-BR')}× na
                        Bíblia
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-[var(--dalet-ink-subtle)]">
                Contagem real dos tokens do interlinear deste capítulo;
                significado da base Strong em português, traduzido por IA e
                ainda não revisado. Toque numa palavra para abrir a ficha
                completa.
              </p>
            </>
          ) : (
            <p className="text-[var(--dalet-ink-muted)]">
              Não consegui carregar as palavras do capítulo agora.
            </p>
          )}
        </section>

        {/* Passagens relacionadas */}
        <section className="space-y-3">
          <SectionTitle>Passagens relacionadas</SectionTitle>
          {loading && !data ? (
            <p className="text-[var(--dalet-ink-muted)]">
              Buscando referências cruzadas…
            </p>
          ) : data && data.crossReferences.length > 0 ? (
            <>
              <ul className="space-y-2">
                {data.crossReferences.map((item, itemIndex) => (
                  // Índice na chave: referência e votos podem se
                  // repetir na base; chave repetida vaza nó antigo
                  // ao trocar de passagem (ver painel Comentários).
                  <li key={`${item.reference}-${item.votes}-${itemIndex}`}>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenInReader(
                          `${item.bookName} ${item.chapter}:${item.verseStart}`,
                        )
                      }
                      className="w-full text-left rounded-xl border border-[var(--dalet-border)] px-4 py-3 cursor-pointer"
                    >
                      <span className="font-semibold text-[var(--dalet-olive-950)]">
                        {item.reference}
                      </span>
                      {item.text ? (
                        <span className="block mt-0.5 text-[var(--dalet-ink-muted)]">
                          {item.text}
                        </span>
                      ) : null}
                    </button>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-[var(--dalet-ink-subtle)]">
                {data.crossReferencesTotal} passagens ligadas a {reference} na
                base de referências cruzadas. {CROSS_REFERENCES_ATTRIBUTION}
              </p>
            </>
          ) : (
            <p className="text-[var(--dalet-ink-muted)]">
              Nenhuma passagem relacionada carregada agora.
            </p>
          )}
        </section>
      </div>
    </DaletBottomSheet>
  );
}
