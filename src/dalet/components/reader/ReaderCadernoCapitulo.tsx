/**
 * Faixa do Caderno no capítulo (17 dez 2026): as anotações ligadas
 * ao capítulo aberto aparecem no fim do texto, e dá para anotar o
 * capítulo sem sair do Leitor. Mesma base única do Caderno
 * (`dalet_caderno_v1`); preguiçoso como os cartões do capítulo.
 */
import { useState } from 'react';
import {
  CADERNO_TIPO_LABELS,
  carregarCaderno,
  criarEntrada,
  entradasDoCapitulo,
  salvarCaderno,
  type CadernoBase,
} from '../../core/cadernoBase';

interface Props {
  bookId: string;
  bookName: string;
  chapter: number;
  onOpenCaderno: () => void;
}

export function ReaderCadernoCapitulo({ bookId, bookName, chapter, onOpenCaderno }: Props) {
  const [base, setBase] = useState<CadernoBase>(() => carregarCaderno());
  const [texto, setTexto] = useState('');
  const [aviso, setAviso] = useState<string | null>(null);
  const ligadas = entradasDoCapitulo(base, bookId, chapter);
  const referencia = `${bookName} ${chapter}`;

  function anotarCapitulo() {
    if (!texto.trim()) {
      setAviso('Escreva a anotação do capítulo antes de guardar.');
      return;
    }
    const entrada = criarEntrada({
      tipo: 'anotacao',
      titulo: `Anotação de ${referencia}`,
      corpo: texto.trim(),
      referencia,
      bookId,
      chapter,
      verse: null,
    });
    const nova = { ...base, entradas: [entrada, ...base.entradas] };
    if (!salvarCaderno(nova)) {
      setAviso('Não foi possível salvar neste aparelho.');
      return;
    }
    setBase(nova);
    setTexto('');
    setAviso('Anotação guardada no Caderno, ligada a este capítulo.');
  }

  return (
    <section
      aria-label={`Caderno neste capítulo: ${referencia}`}
      className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-dalet-display text-lg font-semibold text-[var(--dalet-olive-950)]">
          Meu caderno neste capítulo ({ligadas.length})
        </h3>
        <button type="button" onClick={onOpenCaderno}
          className="text-sm font-semibold text-[var(--dalet-gold-700)] underline cursor-pointer">
          Abrir o Caderno
        </button>
      </div>
      {ligadas.length === 0 ? (
        <p className="text-sm text-[var(--dalet-ink-muted)]">
          Nenhuma anotação ligada a {referencia} ainda.
        </p>
      ) : (
        <ul className="divide-y divide-[var(--dalet-border)]">
          {ligadas.slice(0, 12).map((e) => (
            <li key={e.id} className="py-2">
              <p className="text-sm font-semibold text-[var(--dalet-ink)]">
                {e.fixado ? '📌 ' : ''}{e.titulo}
                <span className="ml-2 text-xs font-normal text-[var(--dalet-ink-subtle)]">
                  {CADERNO_TIPO_LABELS[e.tipo]}
                  {e.verse ? ` · v. ${e.verse}` : ''}
                </span>
              </p>
              {e.corpo && (
                <p className="text-sm text-[var(--dalet-ink-muted)] line-clamp-2">{e.corpo}</p>
              )}
            </li>
          ))}
        </ul>
      )}
      <div className="space-y-2">
        <label htmlFor="caderno-capitulo-texto" className="text-xs font-medium text-[var(--dalet-ink-muted)]">
          Anotar este capítulo
        </label>
        <textarea
          id="caderno-capitulo-texto"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          rows={3}
          placeholder={`O que você guardou de ${referencia}?`}
          className="w-full rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-ivory)] px-3 py-2 text-sm text-[var(--dalet-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
        />
        <button type="button" onClick={anotarCapitulo}
          className="rounded-md bg-[var(--dalet-olive-800)] px-4 py-2 text-sm font-semibold text-white cursor-pointer">
          Guardar no Caderno
        </button>
        {aviso && <p role="status" className="text-sm text-[var(--dalet-ink-muted)]">{aviso}</p>}
      </div>
    </section>
  );
}
