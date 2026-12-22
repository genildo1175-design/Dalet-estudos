/**
 * "Povos do mundo" dentro do painel do Workspace (17 dez 2026,
 * pedido de Genildo a partir do print do seletor de ferramentas).
 *
 * Mesma base única dos 15 povos do módulo Povos e Civilizações e
 * da prateleira da Biblioteca — nenhuma cópia, nenhum módulo novo:
 * a lista sai de `BIBLICAL_CIVILIZATIONS` e a ficha aberta é a
 * mesma `CivilizationDossierPanel`, com as abas Resumo × Texto
 * completo, o selo de tradução por IA não revisada e o crédito uma
 * vez só, como nos outros dois lugares.
 *
 * Associação ao texto bíblico principal: o painel recebe o
 * contexto (livro/capítulo) pelo mesmo mecanismo das outras
 * ferramentas do catálogo — sincronizado com o Principal, salvo
 * escolha do usuário no controle do painel — e destaca no topo os
 * povos ligados a esse contexto pela regra de `povosLigacao.ts`
 * (referência registrada no mesmo capítulo, senão no mesmo
 * livro; sem referência, estado honesto, sem associação fingida).
 * Trocar o capítulo no Principal atualiza os destaques, mas não
 * fecha a ficha que o usuário está lendo. Referência tocada na
 * ficha volta ao texto principal pelo caminho do painel.
 *
 * Painel estreito: uma coluna só, botões de toque largo, texto
 * que quebra sem rolagem horizontal. A escolha da ferramenta e o
 * arranjo persistem pelo arranjo do Workspace; a aba Resumo ×
 * Texto completo persiste na chave única dos Povos. O povo aberto
 * é navegação da sessão, como nas outras ferramentas.
 */
import { useMemo, useState } from 'react';
import { ArrowLeft, Globe } from 'lucide-react';
import { CivilizationDossierPanel } from './CivilizationDossierPanel';
import { BIBLICAL_CIVILIZATIONS } from './civilizationsData';
import {
  normalizarCodigoLivro,
  povosLigadosAoContexto,
  type PovoLigado,
} from './povosLigacao';
import type { CivilizationHostBridge } from './contracts';
import {
  coberturaTextoCompletoPovos,
  minutosResumoPovo,
  rotuloTemposPovo,
} from '../data/povosTextoCompleto';

export interface PovosDoMundoPanelViewProps {
  /** Livro do contexto do painel (acompanha o Principal). */
  contextBookId: string;
  /** Capítulo do contexto do painel. */
  contextChapter: number;
  /** Referência legível do contexto (ex.: "Êxodo 1:11"). */
  contextLabel: string;
  /** Leva o texto principal ao versículo, pela política do painel. */
  onJumpToReference: (
    bookId: string,
    chapter: number,
    verse: number,
  ) => void;
}

export function PovosDoMundoPanelView(
  props: PovosDoMundoPanelViewProps,
) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected =
    BIBLICAL_CIVILIZATIONS.find((povo) => povo.id === selectedId) ??
    null;

  const ligados = useMemo(
    () =>
      povosLigadosAoContexto(
        BIBLICAL_CIVILIZATIONS,
        props.contextBookId,
        props.contextChapter,
      ),
    [props.contextBookId, props.contextChapter],
  );

  const { onJumpToReference } = props;
  const hostBridge = useMemo<CivilizationHostBridge>(
    () => ({
      openVerseInReader: ({ bookId, chapter, verse }) =>
        onJumpToReference(normalizarCodigoLivro(bookId), chapter, verse),
    }),
    [onJumpToReference],
  );

  if (selected) {
    return (
      <div className="min-w-0 space-y-3">
        <p className="text-xs leading-relaxed text-[var(--dalet-ink-muted)]">
          Contexto atual: {props.contextLabel}
          {ligados.length > 0
            ? ` · povos ligados: ${ligados.map((l) => l.povo.name).join(', ')}`
            : ' · nenhum povo ligado a este capítulo'}
        </p>
        <button
          type="button"
          onClick={() => setSelectedId(null)}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--dalet-border)] px-4 text-sm font-semibold text-[var(--dalet-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          Todos os povos
        </button>
        <CivilizationDossierPanel
          civilization={selected}
          hostBridge={hostBridge}
        />
      </div>
    );
  }

  const cobertura = coberturaTextoCompletoPovos(
    BIBLICAL_CIVILIZATIONS.length,
  );

  const botaoPovo = (
    povo: (typeof BIBLICAL_CIVILIZATIONS)[number],
    detalhe: string,
    selo?: string,
  ) => (
    <button
      key={povo.id}
      type="button"
      onClick={() => setSelectedId(povo.id)}
      className="block min-h-[52px] w-full min-w-0 cursor-pointer rounded-xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3.5 py-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
    >
      <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
        <span className="font-serif text-base font-semibold leading-snug text-[var(--dalet-ink)]">
          {povo.name}
        </span>
        {selo ? (
          <span className="rounded-full border border-[var(--dalet-gold-600)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-gold-700)]">
            {selo}
          </span>
        ) : null}
      </span>
      <span className="mt-0.5 block min-w-0 break-words text-xs leading-snug text-[var(--dalet-ink-muted)]">
        {detalhe}
      </span>
    </button>
  );

  const detalheLigado = (ligado: PovoLigado) =>
    ligado.referencias
      .map(
        (ref) =>
          `${ref.bookName} ${ref.chapter}:${ref.verse} — ${ref.note}`,
      )
      .join(' · ');

  return (
    <div className="min-w-0 space-y-4">
      <header className="min-w-0 space-y-1">
        <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--dalet-gold-700)]">
          <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Povos do mundo
        </p>
        <p className="text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
          Os {cobertura.total} povos da Bíblia, com Resumo e Texto
          completo ({cobertura.comTexto} de {cobertura.total} com
          texto completo), ao lado do texto principal.
        </p>
      </header>

      <section aria-label={`Povos ligados a ${props.contextLabel}`} className="min-w-0 space-y-2">
        <h3 className="text-sm font-semibold text-[var(--dalet-ink)]">
          Ligado a {props.contextLabel}
        </h3>
        {ligados.length > 0 ? (
          <div className="space-y-2">
            {ligados.map((ligado) =>
              botaoPovo(
                ligado.povo,
                detalheLigado(ligado),
                ligado.ligacao === 'capitulo'
                  ? 'Neste capítulo'
                  : 'Neste livro',
              ),
            )}
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-[var(--dalet-border-strong)] bg-[var(--dalet-surface-subtle)] p-3.5 text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
            Nenhum dos {cobertura.total} povos tem referência
            registrada neste livro. Escolha qualquer um na lista
            abaixo; ao trocar de livro no texto principal, os povos
            ligados aparecem aqui.
          </p>
        )}
      </section>

      <section aria-label="Todos os povos" className="min-w-0 space-y-2">
        <h3 className="text-sm font-semibold text-[var(--dalet-ink)]">
          Todos os povos ({cobertura.total})
        </h3>
        <div className="space-y-2">
          {BIBLICAL_CIVILIZATIONS.map((povo) =>
            botaoPovo(
              povo,
              `${povo.regionLabel} · ${rotuloTemposPovo(
                povo.id,
                minutosResumoPovo(povo),
              )}`,
            ),
          )}
        </div>
      </section>
    </div>
  );
}
