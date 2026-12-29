/**
 * Cartão da resposta direta "quem foi X?" (28 dez 2026): monta a
 * resposta só com campos que já existem em Personagens — resumo,
 * período, genealogia, linha de vida e referências clicáveis ao
 * versículo exato. Sem IA, nos dois modos. Carregado preguiçosamente
 * pela busca só quando a pergunta tem a forma "quem foi…"; a base de
 * personagens também só baixa aqui, na primeira pergunta que casa.
 */
import { useEffect, useState } from 'react';
import { abrirVersiculo } from '../core/destinos';
import type { BiblicalCharacterEntry } from '../characters/contracts';
import type { VerbeteNome } from '../nomes/nomesData';
import type { BuscaDestino } from './buscaTipos';
import {
  casarNomePessoa,
  casarPersonagem,
  nomeDaPerguntaQuem,
} from './respostaDireta';

interface Props {
  consulta: string;
  onAbrirDestino: (destino: BuscaDestino) => void;
  /** Na lupa do Leitor: referência leva o próprio Leitor ao versículo. */
  onAbrirVersiculo?: (bookId: string, chapter: number, verse: number) => void;
}

export function RespostaDiretaPersonagem({
  consulta,
  onAbrirDestino,
  onAbrirVersiculo,
}: Props) {
  const [personagem, setPersonagem] = useState<BiblicalCharacterEntry | null>(
    null,
  );
  const [verbeteNome, setVerbeteNome] = useState<VerbeteNome | null>(null);
  const nome = nomeDaPerguntaQuem(consulta);

  useEffect(() => {
    let vivo = true;
    if (!nome) {
      setPersonagem(null);
      setVerbeteNome(null);
      return;
    }
    void import('../characters/characterData').then(
      async ({ carregarPersonagens }) => {
        const personagens = await carregarPersonagens().catch(() => []);
        const casado = casarPersonagem(nome, personagens);
        if (!vivo) return;
        setPersonagem(casado);
        if (casado) {
          setVerbeteNome(null);
          return;
        }
        // Reserva: Dicionário de Nomes, só nome de pessoa e só o que
        // o verbete traz (significado, nota, referências).
        const { carregarNomes } = await import('../nomes/nomesData');
        const verbetes = await carregarNomes().catch(() => []);
        if (vivo) setVerbeteNome(casarNomePessoa(nome, verbetes));
      },
    );
    return () => {
      vivo = false;
    };
  }, [nome]);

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

  if (!nome) return null;

  if (!personagem && verbeteNome) {
    return (
      <article className="rounded-2xl border border-[var(--dalet-gold-500)]/60 bg-[var(--dalet-ivory)]/70 px-5 py-5">
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--dalet-gold-700)]">
          Resposta direta · conteúdo do Dalet, sem IA
        </p>
        <h3 className="mt-1 font-serif text-[26px] font-semibold leading-tight text-[var(--dalet-olive-950)]">
          Quem foi {verbeteNome.nomePt}?
        </h3>
        {verbeteNome.incerteza && (
          <p className="mt-2 text-base leading-relaxed text-[var(--dalet-ink)]">
            {verbeteNome.nomePt}: {verbeteNome.incerteza}
          </p>
        )}
        <p className="mt-2 text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
          <strong>Significado do nome:</strong> {verbeteNome.significadoPt}
          {verbeteNome.transliteracao
            ? ` (${verbeteNome.transliteracao})`
            : ''}
        </p>
        {verbeteNome.referencias.length > 0 && (
          <div className="mt-4">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--dalet-gold-700)]">
              Na Bíblia
            </p>
            <ul className="mt-2 space-y-1.5">
              {verbeteNome.referencias.map((ref) => (
                <li key={`${ref.bookId}-${ref.chapter}-${ref.verse}`}>
                  <button
                    type="button"
                    onClick={() => abrirRef(ref.bookId, ref.chapter, ref.verse)}
                    className="text-left text-sm leading-relaxed text-[var(--dalet-ink)] underline decoration-[var(--dalet-gold-500)] underline-offset-4 cursor-pointer hover:text-[var(--dalet-gold-700)]"
                  >
                    {ref.rotulo}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        <p className="mt-4 text-[11px] text-[var(--dalet-ink-subtle)]">
          Fonte: Dicionário de Nomes do Dalet. Abaixo, todas as
          ocorrências do nome nos 66 livros.
        </p>
      </article>
    );
  }

  if (!personagem) return null;

  return (
    <article
      data-pergunta-ancora="resposta"
      className="scroll-mt-24 rounded-2xl border border-[var(--dalet-gold-500)]/60 bg-[var(--dalet-ivory)]/70 px-5 py-5"
    >
      <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--dalet-gold-700)]">
        Resposta direta · conteúdo do Dalet, sem IA
      </p>
      <h3 className="mt-1 font-serif text-[26px] font-semibold leading-tight text-[var(--dalet-olive-950)]">
        Quem foi {personagem.name.replace(/\s*\([^)]*\)\s*/g, '')}?
      </h3>
      <p className="mt-2 text-base leading-relaxed text-[var(--dalet-ink)]">
        {personagem.name.replace(/\s*\([^)]*\)\s*/g, '')} foi{' '}
        {personagem.summary.charAt(0).toLowerCase() +
          personagem.summary.slice(1)}
      </p>
      <p className="mt-2 text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
        <strong>Período:</strong> {personagem.historicalPeriod}
      </p>
      <p className="mt-1 text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
        <strong>Família:</strong> {personagem.genealogySummary}
      </p>

      {personagem.lifeline.length > 0 && (
        <ol className="mt-4 space-y-3">
          {personagem.lifeline.map((marco) => (
            <li key={marco.orderLabel} className="flex gap-3">
              <span className="font-serif text-lg font-semibold text-[var(--dalet-gold-700)]">
                {marco.orderLabel}
              </span>
              <span>
                <span className="block font-semibold text-[var(--dalet-olive-950)]">
                  {marco.title}
                </span>
                <span className="block text-sm leading-relaxed text-[var(--dalet-ink)]">
                  {marco.description}{' '}
                  <span className="font-dalet-mono text-xs font-semibold text-[var(--dalet-gold-700)]">
                    {marco.reference}
                  </span>
                </span>
              </span>
            </li>
          ))}
        </ol>
      )}

      {personagem.references.length > 0 && (
        <div className="mt-4">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--dalet-gold-700)]">
            Na Bíblia
          </p>
          <ul className="mt-2 space-y-1.5">
            {personagem.references.map((ref) => (
              <li key={`${ref.bookId}-${ref.chapter}-${ref.verse}`}>
                <button
                  type="button"
                  onClick={() => abrirRef(ref.bookId, ref.chapter, ref.verse)}
                  className="text-left text-sm leading-relaxed text-[var(--dalet-ink)] underline decoration-[var(--dalet-gold-500)] underline-offset-4 cursor-pointer hover:text-[var(--dalet-gold-700)]"
                >
                  {ref.bookName} {ref.chapter}:{ref.verse} — {ref.note}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <p className="mt-4 text-[11px] text-[var(--dalet-ink-subtle)]">
        Fonte: Personagens do Dalet. Explorar e o painel de IA continuam
        abaixo, depois da resposta.
      </p>
    </article>
  );
}
