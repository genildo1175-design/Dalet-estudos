/**
 * Sumário interno reutilizável das páginas da Biblioteca
 * (22 dez 2026, arranjo aprovado por Genildo a partir do padrão
 * das Genealogias e da página Livros e capítulos): faixa discreta
 * com "Sumário" e botões que rolam suavemente até as seções reais
 * da própria página, sem repetir as abas da Biblioteca.
 *
 * - Seção ativa acompanha a rolagem (IntersectionObserver) e o
 *   toque; `aria-current` marca a ativa.
 * - Teclado: Tab chega aos botões; setas esquerda/direita e
 *   Home/End andam entre eles.
 * - Celular: a faixa desliza de lado dentro dela mesma, sem
 *   rolagem horizontal da página.
 * - Item sem `onSelecionar` rola para o elemento `alvoId` (ou o
 *   próprio `id`); item com `onSelecionar` decide o destino
 *   (ex.: Livros, onde Antigo/Novo Testamento ajustam o filtro
 *   antes de rolar). Nesse caso a página pode desligar o
 *   acompanhamento de rolagem quando duas seções dividem o
 *   mesmo alvo.
 * - A seção ativa é estado passageiro de navegação, não opção do
 *   usuário: não persiste no aparelho.
 */
import { useEffect, useRef, useState } from 'react';
import './sumario-interno.css';

export interface ItemSumarioInterno {
  id: string;
  rotulo: string;
  /** Elemento de destino; padrão: o próprio `id`. */
  alvoId?: string;
  /** Destino próprio (ajustar filtro, remontar seção etc.). */
  onSelecionar?: () => void;
}

interface SumarioInternoProps {
  itens: ItemSumarioInterno[];
  /** Seção inicial destacada; padrão: a primeira. */
  secaoInicial?: string;
  /**
   * Seção ativa controlada pela página (abas do Descobrir e do
   * Assistente, 22 dez 2026): quando presente, manda no destaque
   * e o toque só avisa por `onSelecionar` do item.
   */
  secaoAtiva?: string;
  /** Acompanhar a rolagem para marcar a seção ativa. */
  acompanharRolagem?: boolean;
  className?: string;
}

export function SumarioInterno({
  itens,
  secaoInicial,
  secaoAtiva,
  acompanharRolagem = true,
  className = '',
}: SumarioInternoProps) {
  const [ativaInterna, setAtiva] = useState<string>(
    secaoInicial ?? itens[0]?.id ?? '',
  );
  const ativa = secaoAtiva ?? ativaInterna;
  const faixaRef = useRef<HTMLElement>(null);
  const botoesRef = useRef(new Map<string, HTMLButtonElement>());
  const chaveItens = itens.map((item) => item.id).join('|');

  // Se a seção ativa sair da página (filtro, nível, busca), volta
  // para a primeira seção real — nunca destaca destino ausente.
  useEffect(() => {
    if (secaoAtiva === undefined && itens.length > 0 && !itens.some((item) => item.id === ativa)) {
      setAtiva(itens[0].id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chaveItens]);

  useEffect(() => {
    if (!acompanharRolagem || typeof IntersectionObserver === 'undefined') {
      return;
    }
    const alvos = itens
      .map((item) => ({
        id: item.id,
        elemento: document.getElementById(item.alvoId ?? item.id),
      }))
      .filter(
        (alvo): alvo is { id: string; elemento: HTMLElement } =>
          alvo.elemento !== null,
      );
    if (alvos.length === 0) return;
    const observador = new IntersectionObserver(
      (entradas) => {
        const visivel = entradas
          .filter((entrada) => entrada.isIntersecting)
          .sort(
            (a, b) =>
              a.boundingClientRect.top - b.boundingClientRect.top,
          )[0];
        if (!visivel) return;
        const alvo = alvos.find(
          (item) => item.elemento === visivel.target,
        );
        if (alvo) setAtiva(alvo.id);
      },
      { rootMargin: '-15% 0px -70% 0px' },
    );
    alvos.forEach((alvo) => observador.observe(alvo.elemento));
    return () => observador.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chaveItens, acompanharRolagem]);

  // A seção ativa continua visível dentro da faixa no celular.
  // Rola SÓ a faixa na horizontal: `scrollIntoView` no botão
  // rolaria também a página para revelar a faixa no topo —
  // era o defeito relatado em 22 dez 2026 (rolar com o mouse
  // e o texto voltar ao topo sozinho quando a seção ativa
  // mudava). Aqui nenhum ancestral além da faixa se move.
  useEffect(() => {
    const faixa = faixaRef.current;
    const botao = botoesRef.current.get(ativa);
    if (!faixa || !botao) return;
    const inicioBotao =
      botao.getBoundingClientRect().left -
      faixa.getBoundingClientRect().left +
      faixa.scrollLeft;
    const fimBotao = inicioBotao + botao.offsetWidth;
    if (inicioBotao < faixa.scrollLeft) {
      faixa.scrollTo({ left: inicioBotao - 8 });
    } else if (fimBotao > faixa.scrollLeft + faixa.clientWidth) {
      faixa.scrollTo({ left: fimBotao - faixa.clientWidth + 8 });
    }
  }, [ativa]);

  const selecionar = (item: ItemSumarioInterno) => {
    setAtiva(item.id);
    if (item.onSelecionar) {
      item.onSelecionar();
      return;
    }
    const alvo = document.getElementById(item.alvoId ?? item.id);
    if (!alvo) return;
    const movimentoReduzido = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    alvo.scrollIntoView({
      behavior: movimentoReduzido ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  const aoTeclar = (
    evento: React.KeyboardEvent<HTMLButtonElement>,
    indice: number,
  ) => {
    let destino: number | null = null;
    if (evento.key === 'ArrowRight') destino = indice + 1;
    else if (evento.key === 'ArrowLeft') destino = indice - 1;
    else if (evento.key === 'Home') destino = 0;
    else if (evento.key === 'End') destino = itens.length - 1;
    if (destino === null) return;
    evento.preventDefault();
    const limitado = Math.max(0, Math.min(itens.length - 1, destino));
    botoesRef.current.get(itens[limitado].id)?.focus();
  };

  if (itens.length === 0) return null;

  return (
    <nav
      ref={faixaRef}
      aria-label="Sumário desta página"
      className={`dalet-sumario-interno flex items-center gap-1.5 px-0.5 py-1 ${className}`}
    >
      <span
        aria-hidden="true"
        className="shrink-0 px-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--dalet-gold-700)]"
      >
        Sumário
      </span>
      {itens.map((item, indice) => {
        const ehAtiva = ativa === item.id;
        return (
          <button
            key={item.id}
            ref={(botao) => {
              if (botao) botoesRef.current.set(item.id, botao);
              else botoesRef.current.delete(item.id);
            }}
            type="button"
            onClick={() => selecionar(item)}
            onKeyDown={(evento) => aoTeclar(evento, indice)}
            aria-current={ehAtiva ? 'true' : undefined}
            className={`min-h-[40px] shrink-0 cursor-pointer whitespace-nowrap rounded-full px-3.5 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
              ehAtiva
                ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                : 'text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-ink)]'
            }`}
          >
            {item.rotulo}
          </button>
        );
      })}
    </nav>
  );
}
