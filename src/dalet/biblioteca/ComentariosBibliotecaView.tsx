import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import imgWesley from '../../assets/images/autores-biblioteca/autor-john-wesley.webp';
import imgSpurgeon from '../../assets/images/autores-biblioteca/autor-charles-spurgeon.webp';
import imgMackintosh from '../../assets/images/autores-biblioteca/autor-c-h-mackintosh.webp';
import imgHenry from '../../assets/images/autores-biblioteca/autor-matthew-henry.webp';
import imgJamieson from '../../assets/images/autores-biblioteca/autor-jamieson-fausset-brown.webp';
import imgClarke from '../../assets/images/autores-biblioteca/autor-adam-clarke.webp';
import imgCalvino from '../../assets/images/autores-biblioteca/autor-john-calvin.webp';
import imgGill from '../../assets/images/autores-biblioteca/autor-john-gill.webp';
import imgBarnes from '../../assets/images/autores-biblioteca/autor-albert-barnes.webp';
import { BIBLICAL_BOOKS } from '../core/biblicalBooks';
import { useModoApp } from '../core/modoApp';
import { abrirVersiculo } from '../core/destinos';
import type { DaletModuleProps } from '../types/navigation';
import { SumarioRevista } from '../ui/SumarioRevista';
import { TextoComReferencias } from '../components/TextoComReferencias';
import { interpretarReferenciaComentario } from './comentariosBibliotecaPagina';
import type {
  ClassicCommentaryAuthor,
  ClassicCommentarySection,
} from '../data/classicCommentary';

/**
 * Comentários dentro da Biblioteca (Lote 2 das seis páginas,
 * 22 dez 2026, decisão de Genildo): aba real da casa substituindo o
 * módulo separado. Reutiliza a base clássica única
 * (data/classicCommentary.ts — 9 autores, seções resumidas ligadas
 * ao texto, Henry completo em Gênesis 1–2 e Mackintosh em
 * Gênesis 1–50 declarados na cobertura), carregada sob demanda só
 * ao abrir esta aba. Lote 3 (22 dez 2026): os 9 comentaristas
 * com imagem de época conferida uma a uma; Jamieson, Fausset e
 * Brown, três autores, em cena de trabalho sem rosto único
 * inventado.
 * No Modo Simples o conteúdo continua sendo do Modo Estudo, como
 * era no módulo separado: a aba mostra o convite, sem montar a
 * base.
 */

// Acervo bibliográfico do antigo módulo separado (fichas, comparador,
// favoritos e bibliografia), preservado como seção da casa — carregado
// sob demanda, sem duplicar a base de textos clássicos acima.
const CommentaryLibraryView = lazy(() =>
  import('./comentarios-acervo/CommentaryLibraryView').then((m) => ({
    default: m.CommentaryLibraryView,
  })),
);

const IMAGENS: Record<string, string> = {
  'matthew-henry': imgHenry,
  'jamieson-fausset-brown': imgJamieson,
  'adam-clarke': imgClarke,
  'john-calvin': imgCalvino,
  'john-gill': imgGill,
  'albert-barnes': imgBarnes,
  'john-wesley': imgWesley,
  'charles-spurgeon': imgSpurgeon,
  'c-h-mackintosh': imgMackintosh,
};

interface BaseComentarios {
  autores: ClassicCommentaryAuthor[];
  secoes: ClassicCommentarySection[];
  selo: string;
  doCapitulo: (
    bookId: string,
    chapter: number,
  ) => { author: ClassicCommentaryAuthor; sections: ClassicCommentarySection[] }[];
}

export interface ComentariosBibliotecaViewProps {
  props: DaletModuleProps;
  /** Autor/referência pedidos por destino externo (busca, menu). */
  pedidoInicial?: {
    authorId?: string;
    bookId?: string;
    chapter?: number;
    verse?: number;
  } | null;
}

export function ComentariosBibliotecaView({
  props,
  pedidoInicial,
}: ComentariosBibliotecaViewProps) {
  const { modo } = useModoApp();
  const [base, setBase] = useState<BaseComentarios | null>(null);
  const [erro, setErro] = useState(false);
  const [autorId, setAutorId] = useState<string | null>(
    pedidoInicial?.authorId ?? null,
  );
  const [bookId, setBookId] = useState(pedidoInicial?.bookId ?? 'gen');
  const [chapter, setChapter] = useState(pedidoInicial?.chapter ?? 1);
  const [verse, setVerse] = useState<number | undefined>(
    pedidoInicial?.verse,
  );
  const [busca, setBusca] = useState('');
  const [provider, setProvider] = useState<unknown>(null);
  useEffect(() => {
    if (modo !== 'estudo' || provider) return;
    let vivo = true;
    import('./comentarios-acervo/commentaryProvider')
      .then((m) => {
        if (vivo) setProvider(m.createCommentaryProvider());
      })
      .catch(() => undefined);
    return () => {
      vivo = false;
    };
  }, [modo, provider]);

  useEffect(() => {
    if (modo !== 'estudo' || base) return;
    let vivo = true;
    import('../data/classicCommentary')
      .then((mod) => {
        if (!vivo) return;
        setBase({
          autores: mod.CLASSIC_COMMENTARY_AUTHORS,
          secoes: mod.CLASSIC_COMMENTARY_SECTIONS,
          selo: mod.CLASSIC_COMMENTARY_SEAL,
          doCapitulo: mod.classicCommentariesForChapter,
        });
      })
      .catch(() => {
        if (vivo) setErro(true);
      });
    return () => {
      vivo = false;
    };
  }, [modo, base]);

  const livro = BIBLICAL_BOOKS.find((b) => b.id === bookId) ?? BIBLICAL_BOOKS[0];
  const grupos = useMemo(() => {
    if (!base) return [];
    return base
      .doCapitulo(bookId, chapter)
      .filter((g) => !autorId || g.author.id === autorId)
      .map((g) => ({
        ...g,
        sections: verse
          ? g.sections.filter(
              (s) => verse >= s.verseStart && verse <= s.verseEnd,
            )
          : g.sections,
      }))
      .filter((g) => g.sections.length > 0);
  }, [base, bookId, chapter, verse, autorId]);

  const secoesPorAutor = useMemo(() => {
    const mapa = new Map<string, number>();
    for (const s of base?.secoes ?? []) {
      mapa.set(s.authorId, (mapa.get(s.authorId) ?? 0) + 1);
    }
    return mapa;
  }, [base]);

  const abrirNoLeitor = (bId: string, cap: number, ver?: number) => {
    props.onNavigateModule(
      'leitura-biblica',
      abrirVersiculo(bId, cap, ver, 'ARC'),
    );
  };

  const buscar = () => {
    const ref = interpretarReferenciaComentario(busca);
    if (!ref) return;
    setBookId(ref.bookId);
    setChapter(ref.chapter);
    setVerse(ref.verse);
    document
      .getElementById('comentarios-leitura')
      ?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-w-0 space-y-8">
      <header className="overflow-hidden rounded-2xl bg-[#10231a] px-5 py-8 text-center sm:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[var(--dalet-gold-600)]">
          Dalet / Biblioteca / Comentários
        </p>
        <h2 className="font-dalet-display mt-2 text-3xl font-bold text-[var(--dalet-ivory)] sm:text-4xl">
          DALET | COMENTÁRIOS
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-[var(--dalet-ivory)]/85">
          Nove comentaristas clássicos em domínio público, ligados ao texto
          bíblico capítulo a capítulo — resumo/tradução nossa, não revisado,
          com a cobertura de cada autor declarada.
        </p>
      </header>

      {modo !== 'estudo' ? (
        <section
          aria-label="Comentários no Modo Estudo"
          className="rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6 text-center"
        >
          <h3 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">
            Comentários fica no Modo Estudo
          </h3>
          <p className="mx-auto mt-2 max-w-xl text-sm text-[var(--dalet-ink-muted)]">
            No Modo Simples a leitura segue limpa, sem ferramentas. Troque
            para o Modo Estudo para ler os comentaristas clássicos ao lado
            do texto.
          </p>
        </section>
      ) : erro ? (
        <p className="text-sm text-[var(--dalet-ink-muted)]">
          Não foi possível abrir os comentários agora. Tente de novo em
          instantes.
        </p>
      ) : !base ? (
        <p className="text-sm text-[var(--dalet-ink-muted)]">
          Abrindo os comentaristas clássicos…
        </p>
      ) : (
        <>
          <SumarioRevista
rotulo="DALET | COMENTÁRIOS"             itens={[
              { id: 'comentarios-autores', rotulo: 'Comentaristas' },
              { id: 'comentarios-leitura', rotulo: 'Ler por referência' },
              { id: 'comentarios-acervo', rotulo: 'Acervo bibliográfico' },
              { id: 'comentarios-cobertura', rotulo: 'Cobertura' },
            ]}
          />

          <section id="comentarios-autores" className="dalet-sumario-secao space-y-4">
            <h3 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">
              Comentaristas
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {base.autores.map((autor) => {
                const imagem = IMAGENS[autor.id];
                const ativo = autorId === autor.id;
                return (
                  <button
                    key={autor.id}
                    type="button"
                    aria-pressed={ativo}
                    onClick={() => {
                      setAutorId(ativo ? null : autor.id);
                      document
                        .getElementById('comentarios-leitura')
                        ?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className={`cursor-pointer overflow-hidden rounded-2xl border text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                      ativo
                        ? 'border-[var(--dalet-gold-600)]'
                        : 'border-[var(--dalet-border)]'
                    } bg-[var(--dalet-surface)]`}
                  >
                    <img
                      src={imagem}
                      alt=""
                      loading="lazy"
                      className="aspect-[16/10] w-full object-cover"
                      style={{ objectPosition: '50% 28%' }}
                    />
                    <span className="block space-y-1 p-4">
                      <span className="block text-xs font-semibold uppercase tracking-wide text-[var(--dalet-ink-muted)]">
                        {autor.years} · {secoesPorAutor.get(autor.id) ?? 0}{' '}
                        seções no Dalet
                      </span>
                      <span className="font-dalet-display block text-xl font-semibold text-[var(--dalet-olive-950)]">
                        {autor.name}
                      </span>
                      <span className="block text-sm text-[var(--dalet-ink-muted)]">
                        {autor.work} — {autor.coverage}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section id="comentarios-leitura" className="dalet-sumario-secao space-y-4">
            <h3 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">
              Ler por referência
            </h3>
            <div className="flex flex-wrap items-end gap-2">
              <label className="min-w-[180px] flex-1 text-sm font-semibold text-[var(--dalet-ink)]">
                Referência
                <input
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') buscar();
                  }}
                  placeholder="Ex.: Gênesis 1:1, João 3, Salmo 23"
                  className="mt-1 min-h-[48px] w-full rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 text-sm text-[var(--dalet-ink)]"
                />
              </label>
              <button
                type="button"
                onClick={buscar}
                className="min-h-[48px] cursor-pointer rounded-full bg-[var(--dalet-olive-900)] px-5 text-sm font-semibold text-[var(--dalet-ivory)]"
              >
                Buscar
              </button>
              <label className="text-sm font-semibold text-[var(--dalet-ink)]">
                Livro
                <select
                  value={bookId}
                  onChange={(e) => {
                    setBookId(e.target.value);
                    setChapter(1);
                    setVerse(undefined);
                  }}
                  className="mt-1 block min-h-[48px] rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3 text-sm"
                >
                  {BIBLICAL_BOOKS.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-sm font-semibold text-[var(--dalet-ink)]">
                Capítulo
                <select
                  value={chapter}
                  onChange={(e) => {
                    setChapter(Number(e.target.value));
                    setVerse(undefined);
                  }}
                  className="mt-1 block min-h-[48px] rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3 text-sm"
                >
                  {Array.from({ length: livro.chapters }, (_, i) => i + 1).map(
                    (cap) => (
                      <option key={cap} value={cap}>
                        {cap}
                      </option>
                    ),
                  )}
                </select>
              </label>
              {autorId ? (
                <button
                  type="button"
                  onClick={() => setAutorId(null)}
                  className="min-h-[48px] cursor-pointer rounded-full border border-[var(--dalet-border)] px-4 text-sm font-semibold text-[var(--dalet-ink)]"
                >
                  Ver todos os autores
                </button>
              ) : null}
            </div>

            <p className="text-sm font-semibold text-[var(--dalet-ink)]">
              {livro.name} {chapter}
              {verse ? `:${verse}` : ''} · {base.selo}
            </p>

            {grupos.length === 0 ? (
              <p className="rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-5 text-sm text-[var(--dalet-ink-muted)]">
                Ainda sem comentário clássico para esta referência na base do
                Dalet. A cobertura cresce lote a lote, sem texto inventado.
              </p>
            ) : (
              grupos.map((grupo) => (
                <article
                  key={grupo.author.id}
                  className="space-y-3 rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-5"
                >
                  <h4 className="font-dalet-display text-xl font-semibold text-[var(--dalet-olive-950)]">
                    {grupo.author.name}
                  </h4>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[var(--dalet-ink-muted)]">
                    {grupo.author.seal ?? base.selo}
                  </p>
                  {grupo.sections.map((secao, i) => (
                    <div
                      key={`${secao.authorId}:${secao.bookId}:${secao.chapter}:${secao.verseStart}-${secao.verseEnd}:${i}`}
                      className="space-y-1"
                    >
                      <p className="text-xs font-bold text-[var(--dalet-gold-600)]">
                        {livro.name} {secao.chapter}:{secao.verseStart}
                        {secao.verseEnd !== secao.verseStart
                          ? `–${secao.verseEnd}`
                          : ''}
                      </p>
                      <div className="text-[15px] leading-relaxed text-[var(--dalet-ink)]">
                        <TextoComReferencias
                          text={secao.textPt}
                          onOpenReference={(ref) =>
                            abrirNoLeitor(
                              ref.bookId,
                              ref.chapter,
                              ref.verseStart,
                            )
                          }
                        />
                      </div>
                    </div>
                  ))}
                  <p className="text-xs text-[var(--dalet-ink-muted)]">
                    {grupo.author.credit}
                  </p>
                </article>
              ))
            )}
          </section>

          <section id="comentarios-acervo" className="dalet-sumario-secao space-y-4">
            <h3 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">
              Acervo bibliográfico
            </h3>
            <p className="text-sm text-[var(--dalet-ink-muted)]">
              Fichas das obras, comparador, favoritos e bibliografia do
              antigo módulo, preservados nesta casa.
            </p>
            {provider ? (
              <Suspense
                fallback={
                  <p className="text-sm text-[var(--dalet-ink-muted)]">
                    Abrindo o acervo…
                  </p>
                }
              >
                <CommentaryLibraryView
                  books={BIBLICAL_BOOKS.map((b) => ({
                    id: b.id,
                    order: b.order,
                    name: b.name,
                    abbr: b.abbr,
                    testament: b.testament,
                    chapters: b.chapters,
                  }))}
                  provider={provider as never}
                  hostBridge={{
                    openPassageInReader: ({ bookId, chapter, verse }) =>
                      abrirNoLeitor(bookId, chapter, verse),
                  }}
                />
              </Suspense>
            ) : (
              <p className="text-sm text-[var(--dalet-ink-muted)]">
                Abrindo o acervo…
              </p>
            )}
          </section>

          <section id="comentarios-cobertura" className="dalet-sumario-secao space-y-3">
            <h3 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">
              Cobertura
            </h3>
            <p className="text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
              {base.secoes.length} seções resumidas de {base.autores.length}{' '}
              autores ligadas ao texto. Matthew Henry também em texto
              completo em Gênesis 1–2 e C. H. Mackintosh em texto completo
              em Gênesis 1–50, nas leituras e no painel do Leitor. Onde não
              há seção, a página declara — nada é completado por invenção.
            </p>
          </section>
        </>
      )}
    </div>
  );
}
