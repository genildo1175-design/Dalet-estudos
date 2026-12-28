/**
 * Cabeçalho e banner no padrão revista das Genealogias
 * (22 dez 2026, padronização aprovada por Genildo a partir da
 * amostra): fundo creme da página, kicker dourado, manchete
 * serifada "DALET | PÁGINA", chamada curta e banner com imagem
 * pintura clássica e faixa verde escura. Peça única da casa de
 * UI para as páginas entrarem no padrão sem duplicar arranjo;
 * topbar do sol e menu verde são da casca e não passam por aqui.
 */

import { useState } from 'react';

interface CabecalhoRevistaProps {
  /** Manchete completa, ex.: "DALET | DESCOBRIR". */
  titulo: string;
  chamada: string;
  kicker?: string;
}

export function CabecalhoRevista({
  titulo,
  chamada,
  kicker = 'Revista eletrônica de estudos bíblicos',
}: CabecalhoRevistaProps) {
  return (
    <header className="min-w-0 border-y-2 border-[#1E241C] px-1 py-4 text-center dark:border-[#F0EDE4]">
      <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-[var(--dalet-gold-700)]">
        {kicker}
      </p>
      <h1 className="font-dalet-display mt-2 break-words text-4xl font-semibold leading-tight text-[var(--dalet-olive-950)] sm:text-5xl">
        {titulo}
      </h1>
      <p className="mx-auto mt-3 max-w-2xl text-base leading-relaxed text-[var(--dalet-ink-muted)]">
        {chamada}
      </p>
    </header>
  );
}

interface BannerRevistaProps {
  imagem: string;
  imagemAlt: string;
  selo: string;
  titulo: string;
  onAbrir?: () => void;
  /** Pré-carga leve do destino no hover/foco/toque inicial. */
  onPrecarregar?: () => void;
  rotuloAcessivel?: string;
}

/**
 * Banner editorial: imagem pintura clássica em cima, faixa verde
 * escura com selo dourado e título serifado embaixo. Com
 * `onAbrir` é botão inteiro; sem, é só figura de abertura.
 */
export function BannerRevista({
  imagem,
  imagemAlt,
  selo,
  titulo,
  onAbrir,
  onPrecarregar,
  rotuloAcessivel,
}: BannerRevistaProps) {
  // Resposta imediata ao toque: sem isto o banner parecia travado
  // enquanto o módulo destino baixava (28 dez 2026).
  const [abrindo, setAbrindo] = useState(false);
  const conteudo = (
    <>
      <img
        src={imagem}
        alt={imagemAlt}
        width={1024}
        height={640}
        loading="lazy"
        decoding="async"
        className="h-44 w-full object-cover sm:h-64"
      />
      <span className="block bg-[#22301C] px-5 py-4 text-left">
        <span className="block text-[11px] font-bold uppercase tracking-[0.18em] text-[#DFB85C]">
          {selo}
        </span>
        <span className="font-dalet-display mt-1 block break-words text-2xl font-semibold leading-tight text-[#F5EBD0]">
          {titulo}
        </span>
      </span>
    </>
  );
  const classe =
    'block w-full min-w-0 overflow-hidden rounded-2xl border border-[var(--dalet-border)]';
  if (!onAbrir) {
    return <div className={classe}>{conteudo}</div>;
  }
  return (
    <button
      type="button"
      aria-busy={abrindo}
      onPointerEnter={onPrecarregar}
      onPointerDown={onPrecarregar}
      onFocus={onPrecarregar}
      onClick={() => {
        setAbrindo(true);
        onAbrir();
      }}
      aria-label={rotuloAcessivel ?? titulo}
      className={`${classe} relative cursor-pointer text-left transition-transform active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${abrindo ? 'opacity-80' : ''}`}
    >
      {conteudo}
      {abrindo && (
        <span
          role="status"
          className="absolute right-3 top-3 rounded-full bg-[#14100A]/85 px-3 py-1 text-xs font-semibold text-[#F5EBD0]"
        >
          Abrindo…
        </span>
      )}
    </button>
  );
}
