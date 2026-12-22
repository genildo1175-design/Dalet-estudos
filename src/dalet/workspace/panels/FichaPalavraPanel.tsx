/**
 * Adaptador de painel: ficha da palavra clicada no texto bíblico
 * (mesmo WordStudySheet do popup), aberta num painel/janela do
 * Ambiente de Estudo — pedido de Genildo em 15 dez 2026.
 */
import { WordStudySheet } from '../../components/WordStudySheet';
import type { PanelToolProps } from './panelTipos';

export default function FichaPalavraPanel(props: PanelToolProps) {
  const context = props.seed?.wordContext;
  if (!context) {
    return (
      <p className="p-2 text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
        Clique numa palavra do texto bíblico e a ficha dela abre
        aqui, sem sair do Ambiente de Estudo.
      </p>
    );
  }
  const foraDoVersiculo =
    context.bookId !== props.context.bookId ||
    context.chapter !== props.context.chapter ||
    context.verse !== props.context.verse;
  return (
    <>
      {foraDoVersiculo && (
        <p className="mb-2 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] px-3 py-2 text-xs leading-relaxed text-[var(--dalet-ink-muted)]">
          Ficha de “{context.word}” ({context.bookName}{' '}
          {context.chapter}:{context.verse}). O texto está em{' '}
          {props.contextLabel} — clique numa palavra dele e a ficha
          troca para ela.
        </p>
      )}
    <WordStudySheet
      key={`${context.bookId}:${context.chapter}:${context.verse}:${context.word}:${props.seed?.strongCode ?? ''}`}
      context={context}
      initialStrongCode={props.seed?.strongCode ?? null}
      onJumpToReference={props.onJumpToReference}
      onOpenDictionary={(_moduleId, term) =>
        props.onOpenModule('catalogo:strong', {
          term,
          strongCode: term?.match(/^[HGhg]\d+$/) ? term : undefined,
        })
      }
    />
    </>
  );
}
