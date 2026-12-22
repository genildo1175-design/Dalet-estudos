/**
 * Painel do Caderno no Workspace (E18, 17 dez 2026): mostra as
 * anotações ligadas ao capítulo do painel, com a formatação, e
 * abre o mesmo editor do Caderno — a anotação é uma só, na base
 * única (`dalet_caderno_v1`). Referência tocada volta ao Leitor
 * principal pela política do painel; lugar tocado abre o Atlas
 * naquele ponto.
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
} from '../../core/cadernoBase';
import {
  CadernoLugaresLista,
  CadernoTextoFormatado,
} from '../../components/caderno/CadernoTextoFormatado';
import type { PanelToolProps } from './panelTipos';

const CadernoEditor = lazy(() =>
  import('../../components/caderno/CadernoEditor').then((m) => ({
    default: m.default,
  })),
);

export default function CadernoPanel(props: PanelToolProps) {
  const [base, setBase] = useState<CadernoBase>(() => carregarCaderno());
  const [texto, setTexto] = useState('');
  const [aviso, setAviso] = useState<string | null>(null);
  const [editando, setEditando] = useState<CadernoEntrada | null>(null);
  const { bookId, chapter } = props.context;
  const ligadas = entradasDoCapitulo(base, bookId, chapter);

  function gravar(nova: CadernoBase, mensagem: string): boolean {
    if (!salvarCaderno(nova)) {
      setAviso('Não foi possível salvar neste aparelho.');
      return false;
    }
    setBase(nova);
    setAviso(mensagem);
    return true;
  }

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
    if (gravar(
      gravarEntradaNaBase(base, entrada),
      'Guardado no Caderno, ligado a este capítulo.',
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
      <div className="p-3">
        <p className="mb-2 text-xs leading-relaxed text-[var(--dalet-ink-muted)]">
          Editando anotação — o texto está em {props.contextLabel}.
          Fechar o editor volta às anotações deste capítulo, sem
          perder o que foi guardado.
        </p>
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
            carregarLugares={props.carregarLugaresAtlas}
            onAbrirLugar={(id) => props.onOpenAtlas(id)}
            onCriarProjeto={criarProjeto}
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
      </div>
    );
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
            <li key={e.id} className="space-y-2 rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-3">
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
              <CadernoLugaresLista
                lugares={e.lugares}
                onAbrir={(id) => props.onOpenAtlas(id)}
              />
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
          className="min-h-[44px] rounded-md bg-[var(--dalet-olive-800)] px-4 py-2 text-sm font-semibold text-white cursor-pointer">
          Guardar no Caderno
        </button>
        {aviso && <p role="status" className="text-sm text-[var(--dalet-ink-muted)]">{aviso}</p>}
      </div>
    </div>
  );
}
