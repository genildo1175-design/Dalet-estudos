/**
 * Cartão da resposta direta de pergunta frequente (29 dez 2026):
 * aparece na hora, sem botão e sem IA, na busca universal e na lupa
 * do Leitor, nos dois modos. Referências clicáveis ao versículo
 * exato; autoria de livro vem das fichas que já existem no Dalet.
 */
import { useEffect, useState } from 'react';
import { abrirVersiculo } from '../core/destinos';
import type { BuscaDestino } from './buscaTipos';
import {
  respostaPerguntaFrequente,
  type RespostaFrequente,
} from './perguntasFrequentes';

interface Props {
  consulta: string;
  onAbrirDestino: (destino: BuscaDestino) => void;
  /** Na lupa do Leitor: referência leva o próprio Leitor ao versículo. */
  onAbrirVersiculo?: (bookId: string, chapter: number, verse: number) => void;
}

export function RespostaDiretaPergunta({
  consulta,
  onAbrirDestino,
  onAbrirVersiculo,
}: Props) {
  const resposta: RespostaFrequente | null =
    respostaPerguntaFrequente(consulta);
  const [autoria, setAutoria] = useState<string | null>(null);

  useEffect(() => {
    let vivo = true;
    setAutoria(null);
    if (!resposta?.livroAutoriaId) return;
    void import('../data/bookIntroductions').then(({ BOOK_INTRODUCTIONS }) => {
      if (!vivo) return;
      const ficha = BOOK_INTRODUCTIONS[resposta.livroAutoriaId as string];
      if (ficha) {
        setAutoria(
          `${ficha.author}. Época: ${ficha.era}. Tema: ${ficha.theme}`,
        );
      }
    });
    return () => {
      vivo = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resposta?.livroAutoriaId]);

  if (!resposta) return null;
  const texto = resposta.livroAutoriaId ? autoria : resposta.resposta;
  if (!texto) return null;

  const abrirRef = (bookId: string, chapter: number, verse: number) => {
    if (onAbrirVersiculo) {
      onAbrirVersiculo(bookId, chapter, verse);
      return;
    }
    onAbrirDestino({
      moduleId: 'leitura-biblica',
      destino: abrirVersiculo(bookId, chapter, verse),
    });
  };

  return (
    <article
      data-pergunta-ancora="resposta"
      className="scroll-mt-24 rounded-2xl border border-[var(--dalet-gold-500)]/60 bg-[var(--dalet-ivory)]/70 px-5 py-5"
    >
      <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--dalet-gold-700)]">
        Resposta direta · conteúdo do Dalet, sem IA
      </p>
      <h3 className="mt-1 font-serif text-[26px] font-semibold leading-tight text-[var(--dalet-olive-950)]">
        {resposta.pergunta}
      </h3>
      <p className="mt-2 text-base leading-relaxed text-[var(--dalet-ink)]">
        {texto}
      </p>
      {resposta.detalhe && (
        <p className="mt-2 text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
          {resposta.detalhe}
        </p>
      )}
      {resposta.referencias.length > 0 && (
        <div className="mt-4">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--dalet-gold-700)]">
            Na Bíblia
          </p>
          <ul className="mt-2 space-y-1.5">
            {resposta.referencias.map((r) => (
              <li key={`${r.bookId}-${r.chapter}-${r.verse}`}>
                <button
                  type="button"
                  onClick={() => abrirRef(r.bookId, r.chapter, r.verse)}
                  className="text-left text-sm leading-relaxed text-[var(--dalet-ink)] underline decoration-[var(--dalet-gold-500)] underline-offset-4 cursor-pointer hover:text-[var(--dalet-gold-700)]"
                >
                  {r.bookName} {r.chapter}:{r.verse}
                  {r.nota ? ` — ${r.nota}` : ''}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <p className="mt-4 text-[11px] text-[var(--dalet-ink-subtle)]">
        Fonte: base ARC e fichas do Dalet. Explorar continua abaixo,
        depois da resposta.
      </p>
    </article>
  );
}
