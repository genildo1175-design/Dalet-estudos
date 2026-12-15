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
        neste painel, sem sair do Ambiente de Estudo.
      </p>
    );
  }
  return (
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
  );
}
