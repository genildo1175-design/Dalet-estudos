/**
 * Painel do Caderno no Workspace (E18, 17 dez 2026): mostra as
 * anotações ligadas ao capítulo do painel e permite anotar sem
 * sair do ambiente. Mesma base única do Caderno
 * (`dalet_caderno_v1`, core/cadernoBase); referência tocada volta
 * ao Leitor principal pela política do painel.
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
import type { PanelToolProps } from './panelTipos';

export default function CadernoPanel(props: PanelToolProps) {
  const [base, setBase] = useState<CadernoBase>(() => carregarCaderno());
  const [texto, setTexto] = useState('');
  const [aviso, setAviso] = useState<string | null>(null);
  const { bookId, chapter } = props.context;
  const ligadas = entradasDoCapitulo(base, bookId, chapter);

  function anotar() {
    if (!texto.trim()) {
      setAviso('Escreva a anotação antes de guardar.');
      return;
    }
    const entrada = criarEntrada({
      tipo: 'anotacao',
      titulo: `Anotação de ${props.contextLabel}`,
      corpo: texto.trim(),
      referencia: props.contextLabel,
      bookId,
      chapter,
      verse: props.context.verse ?? null,
    });
    const nova = { ...base, entradas: [entrada, ...base.entradas] };
    if (!salvarCaderno(nova)) {
      setAviso('Não foi possível salvar neste aparelho.');
      return;
    }
    setBase(nova);
    setTexto('');
    setAviso('Guardado no Caderno, ligado a este capítulo.');
  }

  return (
    <div className="space-y-3 p-3">
      <h3 className="font-dalet-display text-base font-semibold text-[var(--dalet-olive-950)]">
        Caderno · {props.contextLabel} ({ligadas.length})
      </h3>
      {ligadas.length === 0 ? (
        <p className="text-sm text-[var(--dalet-ink-muted)]">
          Nenhuma anotação ligada a este capítulo ainda.
        </p>
      ) : (
        <ul className="space-y-2">
          {ligadas.slice(0, 20).map((e) => (
            <li key={e.id} className="rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-3">
              <p className="text-sm font-semibold text-[var(--dalet-ink)]">
                {e.fixado ? '📌 ' : ''}{e.titulo}
              </p>
              <p className="text-xs text-[var(--dalet-ink-subtle)]">
                {CADERNO_TIPO_LABELS[e.tipo]}
                {e.referencia ? (
                  <>
                    {' · '}
                    <button type="button" className="underline cursor-pointer"
                      onClick={() => props.onJumpToReference(
                        e.bookId ?? bookId, e.chapter ?? chapter, e.verse ?? 1,
                      )}>
                      {e.referencia}
                    </button>
                  </>
                ) : null}
              </p>
              {e.corpo && (
                <p className="mt-1 text-sm text-[var(--dalet-ink-muted)] line-clamp-3">{e.corpo}</p>
              )}
            </li>
          ))}
        </ul>
      )}
      <div className="space-y-2">
        <label htmlFor="caderno-painel-texto" className="text-xs font-medium text-[var(--dalet-ink-muted)]">
          Anotar este capítulo
        </label>
        <textarea
          id="caderno-painel-texto"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          rows={3}
          className="w-full rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-ivory)] px-3 py-2 text-sm text-[var(--dalet-ink)]"
        />
        <button type="button" onClick={anotar}
          className="rounded-md bg-[var(--dalet-olive-800)] px-4 py-2 text-sm font-semibold text-white cursor-pointer">
          Guardar no Caderno
        </button>
        {aviso && <p role="status" className="text-sm text-[var(--dalet-ink-muted)]">{aviso}</p>}
      </div>
    </div>
  );
}
