/**
 * Faixa do Caderno no capítulo (17 dez 2026): as anotações ligadas
 * ao capítulo aberto aparecem no fim do texto, com a formatação,
 * e abrem no mesmo editor do Caderno — a anotação é uma só, na
 * base única (`dalet_caderno_v1`). Preguiçoso como os cartões do
 * capítulo; o editor só baixa ao tocar em editar.
 */
import { lazy, Suspense, useState } from 'react';
import {
  CADERNO_TIPO_LABELS,
  carregarCaderno,
  criarEntrada,
  entradasDoCapitulo,
  gravarEntradaNaBase,
  salvarCaderno,
  type CadernoBase,
  type CadernoEntrada,
  type CadernoLugarOpcao,
} from '../../core/cadernoBase';
import {
  CadernoLugaresLista,
  CadernoTextoFormatado,
} from '../caderno/CadernoTextoFormatado';

const CadernoEditor = lazy(() =>
  import('../caderno/CadernoEditor').then((m) => ({
    default: m.default,
  })),
);

interface Props {
  bookId: string;
  bookName: string;
  chapter: number;
  modoEstudo: boolean;
  carregarLugares: () => Promise<CadernoLugarOpcao[]>;
  onAbrirLugar: (id: string) => void;
  onOpenCaderno: () => void;
}

export function ReaderCadernoCapitulo({
  bookId, bookName, chapter, modoEstudo,
  carregarLugares, onAbrirLugar, onOpenCaderno,
}: Props) {
  const [base, setBase] = useState<CadernoBase>(() => carregarCaderno());
  const [texto, setTexto] = useState('');
  const [aviso, setAviso] = useState<string | null>(null);
  const [editando, setEditando] = useState<CadernoEntrada | null>(null);
  const ligadas = entradasDoCapitulo(base, bookId, chapter);
  const referencia = `${bookName} ${chapter}`;

  function gravar(nova: CadernoBase, mensagem: string): boolean {
    if (!salvarCaderno(nova)) {
      setAviso('Não foi possível salvar neste aparelho.');
      return false;
    }
    setBase(nova);
    setAviso(mensagem);
    return true;
  }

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
    if (gravar(
      gravarEntradaNaBase(base, entrada),
      'Anotação guardada no Caderno, ligada a este capítulo.',
    )) {
      setTexto('');
    }
  }

  function criarProjeto(titulo: string): string | null {
    const projeto = criarEntrada({ tipo: 'projeto', titulo });
    const nova = gravarEntradaNaBase(base, projeto);
    if (!salvarCaderno(nova)) return null;
    setBase(nova);
    return projeto.id;
  }

  if (editando) {
    return (
      <Suspense
        fallback={
          <p role="status" className="text-sm text-[var(--dalet-ink-muted)]">
            Carregando o editor do Caderno…
          </p>
        }
      >
        <CadernoEditor
          key={editando.id}
          entrada={editando}
          projetos={base.entradas.filter(
            (e) => e.tipo === 'projeto' && !e.excluidoEm)}
          outras={base.entradas.filter(
            (e) => !e.excluidoEm && e.id !== editando.id)}
          pastas={base.pastas}
          etiquetas={[...new Set([
            ...base.etiquetas,
            ...base.entradas.flatMap((e) => e.tags),
          ])]}
          modoEstudo={modoEstudo}
          carregarLugares={carregarLugares}
          onAbrirLugar={onAbrirLugar}
          onCriarProjeto={criarProjeto}
          onAbrirCaderno={onOpenCaderno}
          onSalvar={(entrada) => {
            if (gravar(
              gravarEntradaNaBase(base, entrada),
              'Guardado no Caderno, neste aparelho.',
            )) {
              setEditando(null);
            }
          }}
          onCancelar={() => setEditando(null)}
          onAbrirEntrada={(id) => {
            const outra = base.entradas.find((e) => e.id === id);
            if (outra) setEditando(outra);
          }}
        />
      </Suspense>
    );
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
          className="min-h-[40px] text-sm font-semibold text-[var(--dalet-gold-700)] underline cursor-pointer">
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
            <li key={e.id} className="space-y-2 py-3">
              <p className="text-sm font-semibold text-[var(--dalet-ink)]">
                {e.fixado ? '📌 ' : ''}{e.titulo}
                <span className="ml-2 text-xs font-normal text-[var(--dalet-ink-subtle)]">
                  {CADERNO_TIPO_LABELS[e.tipo]}
                  {e.verse ? ` · v. ${e.verse}` : ''}
                </span>
              </p>
              {e.extra.versiculoTexto && (
                <blockquote className="border-l-4 border-[var(--dalet-gold-600)] bg-[var(--dalet-ivory)] px-3 py-2 text-sm italic text-[var(--dalet-ink)]">
                  “{e.extra.versiculoTexto}”
                </blockquote>
              )}
              {e.corpo && (
                <div className="max-h-48 overflow-hidden">
                  <CadernoTextoFormatado entrada={e} />
                </div>
              )}
              <CadernoLugaresLista lugares={e.lugares} onAbrir={onAbrirLugar} />
              <button
                type="button"
                onClick={() => setEditando(e)}
                className="min-h-[40px] text-sm font-semibold text-[var(--dalet-gold-700)] underline cursor-pointer"
              >
                Abrir / editar no Caderno
              </button>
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
          className="min-h-[44px] rounded-md bg-[var(--dalet-olive-800)] px-4 py-2 text-sm font-semibold text-white cursor-pointer">
          Guardar no Caderno
        </button>
        {aviso && <p role="status" className="text-sm text-[var(--dalet-ink-muted)]">{aviso}</p>}
      </div>
    </section>
  );
}
