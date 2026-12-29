import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { usePersistedState } from '../core/usePersistedState';
import {
  ROTULO_TIPO_NOME,
  carregarNomes,
  type ReferenciaNome,
  type VerbeteNome,
  type VinculoNome,
} from './nomesData';

/**
 * Verbete completo do DALET | NOMES (redesign 21 dez 2026): um só
 * componente para a página inteira, o painel do Workspace e a folha
 * que abre ao tocar num nome reconhecido no texto bíblico — sem
 * duplicar conteúdo nem base. Mostra tudo o que o verbete tem:
 * tipo, original, transliteração, Strong, significado traduzido
 * com selo, significado na fonte (opção salva neste aparelho, a
 * mesma de sempre), incerteza declarada, referências e vínculo
 * para Personagens, Povos, Genealogias ou Atlas quando já existe.
 */

export interface NomesHostBridge {
  openVerse: (referencia: ReferenciaNome, nome: string) => void;
  openStrong: (code: string) => void;
  openVinculo: (vinculo: VinculoNome) => void;
}

export function VerbeteNomeCompleto({
  verbete,
  hostBridge,
}: {
  verbete: VerbeteNome;
  hostBridge: NomesHostBridge;
}) {
  // Opção do usuário: mostrar também o significado como está na
  // fonte (inglês). Mesma chave de sempre, salva neste aparelho
  // (regra de 17 dez 2026) e valendo nas três superfícies.
  const [mostrarFonte, setMostrarFonte] = usePersistedState<boolean>(
    'dalet-nomes-mostrar-fonte-v1',
    false,
    (raw) => (typeof raw === 'boolean' ? raw : undefined),
  );

  return (
    <article className="rounded-3xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-5 sm:p-7">
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-3xl font-bold leading-tight text-[var(--dalet-ink)]">
          {verbete.nomePt}
        </h2>
        <span className="shrink-0 rounded-full bg-[#EEF2E6] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-[#3E4F35] dark:bg-[#22301E] dark:text-[#B9CBA6]">
          {ROTULO_TIPO_NOME[verbete.tipo]}
        </span>
      </div>

      {verbete.original ? (
        <p className="mt-2 text-sm text-[var(--dalet-ink-muted)]">
          <span
            dir="auto"
            className="text-xl font-semibold text-[var(--dalet-ink)]"
          >
            {verbete.original}
          </span>
          {verbete.transliteracao ? ` · ${verbete.transliteracao}` : ''}
          {verbete.strong ? ` · Strong ${verbete.strong}` : ''}
        </p>
      ) : null}

      <p className="mt-4 text-lg font-semibold leading-relaxed text-[var(--dalet-ink)]">
        “{verbete.significadoPt}”
      </p>
      <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.08em] text-[#8A6D2F] dark:text-[#DFB85C]">
        Tradução por IA, não revisada
      </p>

      <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm font-semibold text-[var(--dalet-ink)]">
        <input
          type="checkbox"
          checked={mostrarFonte}
          onChange={(evento) => setMostrarFonte(evento.target.checked)}
          className="h-4 w-4 accent-[#3E4F35]"
        />
        Mostrar significado na fonte (inglês)
      </label>
      {mostrarFonte ? (
        <p className="mt-2 text-sm italic leading-relaxed text-[var(--dalet-ink-muted)]">
          {verbete.nomeFonte}: “{verbete.significadoFonte}” — Hitchcock,
          1869/1874.
        </p>
      ) : null}

      {verbete.incerteza ? (
        <p className="mt-3 text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
          {verbete.incerteza}
        </p>
      ) : null}

      <div className="mt-5 border-t border-[var(--dalet-border)] pt-4">
        <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--dalet-ink-muted)]">
          No texto
        </h3>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {verbete.referencias.map((referencia) => (
            <button
              key={referencia.rotulo}
              type="button"
              onClick={() => hostBridge.openVerse(referencia, verbete.nomePt)}
              className="min-h-[40px] rounded-full border border-[#A6843E]/70 px-3.5 py-1.5 text-xs font-bold text-[#8A6D2F] transition-colors hover:bg-[#A6843E]/10 dark:text-[#DFB85C]"
            >
              {referencia.rotulo}
            </button>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {verbete.strong ? (
            <button
              type="button"
              onClick={() => hostBridge.openStrong(verbete.strong as string)}
              className="min-h-[40px] rounded-full bg-[#3E4F35] px-3.5 py-1.5 text-xs font-bold text-[#F5EFE0]"
            >
              Verbete Strong {verbete.strong} e ocorrências
            </button>
          ) : null}
          {verbete.vinculo ? (
            <button
              type="button"
              onClick={() =>
                hostBridge.openVinculo(verbete.vinculo as VinculoNome)
              }
              className="min-h-[40px] rounded-full border border-[var(--dalet-border)] px-3.5 py-1.5 text-xs font-bold text-[var(--dalet-ink)]"
            >
              {verbete.vinculo.rotulo}
            </button>
          ) : null}
        </div>
      </div>

      <p className="mt-5 text-xs leading-relaxed text-[var(--dalet-ink-muted)]">
        Fonte: Roswell D. Hitchcock, “An Interpreting Dictionary of
        Scripture Proper Names” (1874, c.1869), domínio público.
      </p>
    </article>
  );
}

/**
 * Folha do verbete completo sobre o texto bíblico: tocar num nome
 * reconhecido abre esta folha sem sair do capítulo; fechar volta
 * ao ponto exato de leitura, porque o Leitor nunca desmonta.
 */
export function NomeVerbeteSheet({
  nomeId,
  hostBridge,
  onFechar,
}: {
  nomeId: string;
  hostBridge: NomesHostBridge;
  onFechar: () => void;
}) {
  const [verbete, setVerbete] = useState<VerbeteNome | null>(null);
  const [estado, setEstado] = useState<'carregando' | 'pronto' | 'erro'>(
    'carregando',
  );
  useEffect(() => {
    let vivo = true;
    setEstado('carregando');
    carregarNomes()
      .then((verbetes) => {
        if (!vivo) return;
        setVerbete(verbetes.find((item) => item.id === nomeId) ?? null);
        setEstado('pronto');
      })
      .catch(() => {
        if (vivo) setEstado('erro');
      });
    return () => {
      vivo = false;
    };
  }, [nomeId]);
  const fecharRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    fecharRef.current?.focus();
    const aoTeclar = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') onFechar();
    };
    window.addEventListener('keydown', aoTeclar);
    return () => window.removeEventListener('keydown', aoTeclar);
  }, [onFechar]);

  if (estado === 'pronto' && !verbete) return null;

  return (
    <div
      className="fixed inset-0 z-[140] flex items-end justify-center bg-black/50 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={verbete ? `Dicionário de nomes: ${verbete.nomePt}` : 'Dicionário de nomes'}
      data-dalet-bottom-sheet
      onClick={onFechar}
    >
      <div
        className="max-h-[88dvh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-[var(--dalet-surface)] p-3 pb-5 shadow-2xl sm:rounded-3xl sm:p-4"
        onClick={(evento) => evento.stopPropagation()}
      >
        <div className="mb-2 flex items-center justify-between gap-3 px-1">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#8A6D2F] dark:text-[#DFB85C]">
            DALET | NOMES
          </p>
          <button
            ref={fecharRef}
            type="button"
            onClick={onFechar}
            aria-label="Fechar o verbete e voltar ao texto"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--dalet-border)] text-[var(--dalet-ink)]"
          >
            <X size={19} />
          </button>
        </div>
        {verbete ? (
          <VerbeteNomeCompleto verbete={verbete} hostBridge={hostBridge} />
        ) : (
          <p className="px-2 py-8 text-center text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
            {estado === 'erro'
              ? 'Não foi possível carregar este verbete agora. Confira a internet e toque no nome de novo.'
              : 'Carregando o verbete…'}
          </p>
        )}
      </div>
    </div>
  );
}
