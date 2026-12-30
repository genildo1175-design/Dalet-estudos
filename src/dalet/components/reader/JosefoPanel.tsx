/**
 * Fonte Josefo no painel Comentários do Leitor (30 dez 2026).
 *
 * Josefo não é comentarista clássico nem Escritura: é fonte
 * histórica ligada à passagem. Por isso o cartão vive fora do
 * catálogo dos 9 comentaristas (contagem intacta), com selo
 * próprio, e só aparece quando o índice leve de ligações
 * (core/josefoDados) aponta uma seção para o capítulo ou
 * versículo aberto. O texto só baixa ao abrir o cartão —
 * abrir o painel Comentários não baixa Josefo.
 */
import { useEffect, useState } from 'react';
import {
  JOSEFO_CREDITO,
  JOSEFO_SELO,
  carregarJosefo,
  josefoParaPassagem,
  pedirAbrirJosefo,
  type JosefoLivro,
} from '../../core/josefoDados';
import { TextoComReferencias } from '../TextoComReferencias';

export function JosefoComentariosCard({
  bookId,
  chapter,
  verse,
  scope,
  abertoInicial,
  onJumpToReference,
  onOpenJosefo,
}: {
  bookId: string;
  chapter: number;
  verse: number | null;
  scope: 'chapter' | 'verse';
  abertoInicial?: boolean;
  onJumpToReference: (bookId: string, chapter: number, verse: number) => void;
  /** Abre Biblioteca → Textos antigos já na seção de Josefo. */
  onOpenJosefo?: () => void;
}) {
  const ligacoes = josefoParaPassagem(bookId, chapter, verse, scope);
  const [aberto, setAberto] = useState(Boolean(abertoInicial));
  const [livros, setLivros] = useState<Partial<Record<number, JosefoLivro>>>({});
  const [erro, setErro] = useState(false);

  // Passagem mudou com o painel aberto: o cartão acompanha o
  // texto, sem ficar aberto mostrando a seção anterior.
  useEffect(() => {
    setAberto(Boolean(abertoInicial));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookId, chapter, verse, scope]);

  // Baixa só o(s) livro(s) das Antiguidades ligados a esta
  // passagem (Livro I e/ou II), ao abrir o cartão.
  const livrosNecessarios = [...new Set(ligacoes.map((l) => l.livroNumero))];
  useEffect(() => {
    if (!aberto) return;
    const faltando = livrosNecessarios.filter((n) => !livros[n]);
    if (faltando.length === 0) return;
    let vivo = true;
    setErro(false);
    Promise.all(faltando.map((n) => carregarJosefo('pt', n).then((d) => [n, d] as const)))
      .then((pares) => {
        if (vivo) setLivros((antes) => ({ ...antes, ...Object.fromEntries(pares) }));
      })
      .catch(() => {
        if (vivo) setErro(true);
      });
    return () => {
      vivo = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aberto, livrosNecessarios.join(','), livros]);

  if (ligacoes.length === 0) return null;

  const carregando = livrosNecessarios.some((n) => !livros[n]);
  const secoes = ligacoes.flatMap((ligacao) => {
    const cap = livros[ligacao.livroNumero]?.capitulos.find(
      (c) => c.capitulo === ligacao.capitulo,
    );
    const secao = cap?.versiculos.find((s) => s.n === ligacao.secao);
    return secao ? [{ ligacao, secao }] : [];
  });

  return (
    <div className="overflow-hidden rounded-xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)]">
      <button
        type="button"
        aria-expanded={aberto}
        onClick={() => setAberto((v) => !v)}
        className="flex min-h-[52px] w-full items-center justify-between gap-3 px-4 py-3 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--dalet-gold-600)]"
      >
        <span className="min-w-0">
          <span className="block font-semibold text-[var(--dalet-gold-700)]">
            Flávio Josefo
          </span>
          <span className="block text-xs text-[var(--dalet-ink-subtle)]">
            séc. I · História dos Hebreus ·{' '}
            {ligacoes.map((l) => l.rotulo).join(' · ')}
          </span>
        </span>
        <span aria-hidden className="shrink-0 text-lg text-[var(--dalet-gold-700)]">
          {aberto ? '▾' : '▸'}
        </span>
      </button>
      {aberto && (
        <div className="space-y-4 px-4 pb-4">
          <p className="text-xs font-semibold text-[var(--dalet-ink-muted)]">
            {JOSEFO_SELO}
          </p>
          {erro ? (
            <p className="text-[var(--dalet-ink-muted)]">
              Não foi possível abrir Josefo agora. Confira a internet e
              toque de novo; depois da primeira abertura, ele fica
              guardado neste aparelho.
            </p>
          ) : carregando ? (
            <p role="status" className="text-[var(--dalet-ink-muted)]">
              Abrindo Josefo…
            </p>
          ) : secoes.length === 0 ? (
            <p className="text-[var(--dalet-ink-muted)]">
              A seção ligada a esta passagem ainda não está neste
              aparelho.
            </p>
          ) : (
            secoes.map(({ ligacao, secao }) => (
              <div key={`${ligacao.livroNumero}:${ligacao.capitulo}:${ligacao.secao}`} className="space-y-2">
                <p className="text-xs font-semibold text-[var(--dalet-wine)]">
                  {ligacao.rotulo}
                </p>
                <p className="whitespace-pre-line text-justify text-[var(--dalet-ink-muted)]">
                  <TextoComReferencias
                    text={secao.t}
                    onOpenReference={(ref) =>
                      onJumpToReference(ref.bookId, ref.chapter, ref.verseStart)
                    }
                  />
                </p>
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--dalet-ink-subtle)]">
                  <span>Texto bíblico:</span>
                  {secao.referencias.map((ref) => (
                    <button
                      key={ref.rotulo}
                      type="button"
                      onClick={() =>
                        onJumpToReference(ref.bookId, ref.chapter, ref.verseStart)
                      }
                      className="min-h-[32px] font-semibold text-[var(--dalet-wine)] underline-offset-2 cursor-pointer hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
                    >
                      {ref.rotulo}
                    </button>
                  ))}
                </p>
                {onOpenJosefo && (
                  <button
                    type="button"
                    onClick={() => {
                      pedirAbrirJosefo(ligacao.capitulo, ligacao.secao, ligacao.livroNumero);
                      onOpenJosefo();
                    }}
                    className="min-h-[44px] rounded-full border border-[var(--dalet-border)] px-5 text-sm font-semibold text-[var(--dalet-ink)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
                  >
                    Ler em Josefo
                  </button>
                )}
              </div>
            ))
          )}
          <p className="text-xs text-[var(--dalet-ink-subtle)]">{JOSEFO_CREDITO}.</p>
        </div>
      )}
    </div>
  );
}
