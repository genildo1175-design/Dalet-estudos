/**
 * Abertura de página no modelo exato das Genealogias
 * (correção de Genildo, 22 dez 2026, a partir dos prints):
 * depois da topbar do sol vem a barra de sumário escura
 * (#14100A, cor preservada), depois uma linha, os dizeres do
 * cabeçalho (kicker, DALET | PÁGINA, chamada), outra linha e
 * então o assunto. Clicar em "Sumário" na barra abre o painel
 * escuro com os assuntos numerados, clicáveis, como o sumário
 * da publicação nas Genealogias. Setas andam entre as seções e
 * a barrinha dourada mostra o progresso de leitura.
 *
 * Sem `titulo`, rende só barra + painel (subpáginas da
 * Biblioteca, que já têm cabeçalho e abas próprias acima).
 * Topbar do sol e menu verde são da casca e não passam aqui.
 */
import { useEffect, useRef, useState } from 'react';
import { CabecalhoRevista } from './CabecalhoRevista';
import { DaletIcon } from './DaletIcons';
import type { ItemSumarioInterno } from './SumarioInterno';

interface SumarioRevistaProps {
  /** Rótulo da barra e do painel, ex.: "DALET | ARQUEOLOGIA". */
  rotulo: string;
  itens: ItemSumarioInterno[];
  /** Manchete completa; sem ela, só barra + painel. */
  titulo?: string;
  chamada?: string;
  /** Seção ativa controlada pela página (abas/vistas). */
  secaoAtiva?: string;
  /** Acompanhar a rolagem para marcar a seção ativa. */
  acompanharRolagem?: boolean;
  className?: string;
}

function rolarParaItem(item: ItemSumarioInterno) {
  if (item.onSelecionar) {
    item.onSelecionar();
    return;
  }
  document
    .getElementById(item.alvoId ?? item.id)
    ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export function SumarioRevista({
  rotulo,
  itens,
  titulo,
  chamada,
  secaoAtiva,
  acompanharRolagem = true,
  className = '',
}: SumarioRevistaProps) {
  const [aberto, setAberto] = useState(false);
  const [ativaInterna, setAtiva] = useState(itens[0]?.id ?? '');
  const [progresso, setProgresso] = useState(0);
  const painelRef = useRef<HTMLDivElement>(null);
  const ativa = secaoAtiva ?? ativaInterna;
  const chaveItens = itens.map((item) => item.id).join('|');

  useEffect(() => {
    if (secaoAtiva === undefined && itens.length > 0 && !itens.some((i) => i.id === ativa)) {
      setAtiva(itens[0].id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chaveItens]);

  // Seção ativa acompanha a rolagem, como nas Genealogias.
  useEffect(() => {
    if (!acompanharRolagem || typeof IntersectionObserver === 'undefined') return;
    const alvos = itens
      .map((item) => ({ id: item.id, elemento: document.getElementById(item.alvoId ?? item.id) }))
      .filter((a): a is { id: string; elemento: HTMLElement } => a.elemento !== null);
    if (alvos.length === 0) return;
    const observador = new IntersectionObserver(
      (entradas) => {
        const visivel = entradas
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (!visivel) return;
        const alvo = alvos.find((a) => a.elemento === visivel.target);
        if (alvo) setAtiva(alvo.id);
      },
      { rootMargin: '-15% 0px -70% 0px' },
    );
    alvos.forEach((a) => observador.observe(a.elemento));
    return () => observador.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chaveItens, acompanharRolagem]);

  // Progresso de leitura na barrinha dourada da barra escura.
  useEffect(() => {
    const area = document.getElementById('dalet-workspace');
    if (!area) return;
    let quadro = 0;
    const atualizar = () => {
      cancelAnimationFrame(quadro);
      quadro = requestAnimationFrame(() => {
        const total = area.scrollHeight - area.clientHeight;
        const bruto = total > 0 ? Math.min(1, area.scrollTop / total) : 0;
        setProgresso(Math.round(bruto * 1000) / 1000);
      });
    };
    atualizar();
    area.addEventListener('scroll', atualizar, { passive: true });
    return () => {
      cancelAnimationFrame(quadro);
      area.removeEventListener('scroll', atualizar);
    };
  }, []);

  const indiceAtual = Math.max(0, itens.findIndex((i) => i.id === ativa));
  const anterior = itens[indiceAtual - 1];
  const proxima = itens[indiceAtual + 1];
  const rotuloAtual = itens[indiceAtual]?.rotulo ?? rotulo;

  const escolher = (item: ItemSumarioInterno) => {
    setAtiva(item.id);
    setAberto(false);
    rolarParaItem(item);
  };

  const alternarPainel = () => {
    const abrir = !aberto;
    setAberto(abrir);
    if (abrir) {
      requestAnimationFrame(() =>
        painelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }),
      );
    }
  };

  return (
    <div className={`min-w-0 space-y-5 ${className}`}>
      {/* Barra de sumário escura, logo depois da topbar. */}
      <div className="sticky top-0 z-30 bg-[var(--dalet-ivory)] py-2 print:hidden">
        <nav
          aria-label={`Sumário de ${rotulo}`}
          className="overflow-hidden rounded-full border border-[#3A2E18] bg-[#14100A] shadow-lg"
        >
          <div className="flex items-center gap-1 px-2 py-1.5">
            <button
              type="button"
              onClick={alternarPainel}
              aria-expanded={aberto}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 text-xs font-bold text-[#F5EBD0] hover:bg-white/10 cursor-pointer"
            >
              <DaletIcon name="list-tree" size={16} />
              Sumário
            </button>
            <span className="hidden min-w-0 flex-1 truncate px-1 text-xs text-[#C9B98F] sm:block">
              {rotuloAtual}
            </span>
            <span className="flex-1 sm:hidden" />
            <button
              type="button"
              disabled={!anterior}
              onClick={() => anterior && escolher(anterior)}
              aria-label="Seção anterior"
              title="Seção anterior"
              className="flex h-[44px] w-[44px] items-center justify-center rounded-full text-[#F5EBD0] hover:bg-white/10 disabled:opacity-35 cursor-pointer disabled:cursor-default"
            >
              <DaletIcon name="chevron-left" size={19} />
            </button>
            <button
              type="button"
              disabled={!proxima}
              onClick={() => proxima && escolher(proxima)}
              aria-label="Próxima seção"
              title="Próxima seção"
              className="flex h-[44px] w-[44px] items-center justify-center rounded-full text-[#F5EBD0] hover:bg-white/10 disabled:opacity-35 cursor-pointer disabled:cursor-default"
            >
              <DaletIcon name="chevron-right" size={19} />
            </button>
          </div>
          <div
            role="progressbar"
            aria-label="Progresso de leitura"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progresso * 100)}
            className="h-[3px] bg-white/10"
          >
            <div
              className="h-full bg-[#DFB85C] transition-[width] duration-150"
              style={{ width: `${Math.round(progresso * 100)}%` }}
            />
          </div>
        </nav>
      </div>

      {/* Linha, dizeres do cabeçalho, outra linha. */}
      {titulo ? <CabecalhoRevista titulo={titulo} chamada={chamada ?? ''} /> : null}

      {/* Sumário clicável com os assuntos numerados. */}
      {aberto ? (
        <div
          ref={painelRef}
          className="scroll-mt-24 overflow-hidden rounded-2xl border border-[#3A2E18] bg-[#14100A]"
        >
          <div className="p-5 sm:p-6">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#DFB85C]">
              {rotulo} · sumário
            </p>
            <ol className="mt-3 divide-y divide-white/10">
              {itens.map((item, indice) => {
                const ehAtiva = item.id === ativa;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => escolher(item)}
                      aria-current={ehAtiva ? 'true' : undefined}
                      className={`grid w-full grid-cols-[44px_1fr_auto] items-baseline gap-3 px-2 py-3 text-left cursor-pointer hover:bg-white/5 ${
                        ehAtiva ? 'bg-white/5' : ''
                      }`}
                    >
                      <span className="font-serif text-[19px] font-semibold tabular-nums text-[#DFB85C]">
                        {String(indice + 1).padStart(2, '0')}
                      </span>
                      <span
                        className={`min-w-0 font-serif text-[17px] font-semibold leading-snug ${
                          ehAtiva ? 'text-[#DFB85C]' : 'text-[#F5EBD0]'
                        }`}
                      >
                        {item.rotulo}
                      </span>
                      <span aria-hidden="true" className="text-[#DFB85C]">
                        →
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      ) : null}
    </div>
  );
}
