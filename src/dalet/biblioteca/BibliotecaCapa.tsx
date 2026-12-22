import { rotuloTemposPovo } from '../data/povosTextoCompleto';
import { arteDaChave } from './bibliotecaCapas';
import { rotuloMinutos, type BibliotecaItem } from './bibliotecaTipos';

/**
 * Capa composta: arte em domínio público/licença aberta com título,
 * etiqueta e tempo de leitura em tipografia do Dalet por cima.
 * A variação muda corte e véu para itens da mesma arte não ficarem
 * idênticos. Sem arte (não deve acontecer), cai num fundo do tema.
 */

const VEUS = [
  'linear-gradient(180deg, rgba(12,14,10,0.18) 0%, rgba(12,14,10,0.55) 55%, rgba(12,14,10,0.88) 100%)',
  'linear-gradient(165deg, rgba(43,33,24,0.25) 0%, rgba(43,33,24,0.62) 60%, rgba(24,18,12,0.9) 100%)',
  'linear-gradient(195deg, rgba(20,36,32,0.22) 0%, rgba(20,36,32,0.6) 58%, rgba(10,20,18,0.9) 100%)',
  'linear-gradient(180deg, rgba(30,20,36,0.2) 0%, rgba(30,20,36,0.58) 55%, rgba(16,10,22,0.9) 100%)',
  'linear-gradient(170deg, rgba(54,26,18,0.22) 0%, rgba(54,26,18,0.6) 58%, rgba(30,14,10,0.9) 100%)',
  'linear-gradient(190deg, rgba(16,26,44,0.22) 0%, rgba(16,26,44,0.6) 58%, rgba(8,14,26,0.9) 100%)',
];

/**
 * Rótulo de tempos do cartão de entrada de um item: povo com
 * texto completo mostra os dois tempos (Resumo × Texto
 * completo), povo sem texto mostra o tempo do Resumo nomeado, e
 * os demais itens seguem no tempo único de sempre. O tempo do
 * texto completo vem do registro de Povos pela fonte do item
 * (fonteId), sem número fixo: lote novo acompanha sozinho.
 */
export function rotuloTemposItem(item: BibliotecaItem): string {
  if (item.colecaoId === 'povos') {
    return rotuloTemposPovo(item.fonteId, item.minutos);
  }
  if (item.textoCompleto && item.minutosTextoCompleto) {
    return `Resumo ${item.minutos} min · Texto completo ${item.minutosTextoCompleto} min`;
  }
  return rotuloMinutos(item.minutos);
}

const POSICOES = [
  '50% 30%',
  '50% 15%',
  '35% 30%',
  '65% 30%',
  '50% 45%',
  '50% 60%',
];

interface BibliotecaCapaProps {
  item: BibliotecaItem;
  /** Largura visual da capa; altura segue proporção de livro 2:3. */
  className?: string;
  mostrarTempo?: boolean;
  /**
   * Tempo exibido na capa, quando difere do item: na leitura de
   * povo, o tempo da aba aberta (Resumo × Texto completo), para a
   * capa do cabeçalho não contradizer a aba. Sem isto, o cartão
   * de entrada mostra os tempos do item (rotuloTemposItem: povo
   * com texto completo mostra Resumo e Texto completo).
   */
  minutos?: number;
}

export function BibliotecaCapa({
  item,
  className = 'w-36 sm:w-44',
  mostrarTempo = true,
  minutos,
}: BibliotecaCapaProps) {
  const arte = arteDaChave(item.arteId);
  const variacao = item.variacao % VEUS.length;
  return (
    <span
      className={`relative block shrink-0 overflow-hidden rounded-r-md rounded-l-[3px] shadow-md ring-1 ring-black/15 ${className}`}
      style={{ aspectRatio: '2 / 3', backgroundColor: 'var(--dalet-olive-900)' }}
    >
      {arte ? (
        <img
          src={arte.arquivo}
          alt=""
          loading="lazy"
          decoding="async"
          width={400}
          height={600}
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: POSICOES[variacao] }}
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
      ) : null}
      <span
        aria-hidden="true"
        className="absolute inset-0"
        style={{ background: VEUS[variacao] }}
      />
      {/* Lombada */}
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-[6px]"
        style={{
          background:
            'linear-gradient(90deg, rgba(0,0,0,0.45), rgba(255,255,255,0.14) 55%, rgba(0,0,0,0.25))',
        }}
      />
      <span className="absolute inset-x-0 bottom-0 block p-3 pl-4 text-left">
        <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#E4C77B]">
          {item.etiqueta}
        </span>
        <span className="font-dalet-display mt-1 block text-[17px] font-semibold leading-snug text-white">
          {item.titulo}
        </span>
        {mostrarTempo ? (
          <span className="mt-1 block text-[11px] leading-snug text-white/85">
            {minutos !== undefined
              ? rotuloMinutos(minutos)
              : rotuloTemposItem(item)}
          </span>
        ) : null}
      </span>
    </span>
  );
}

interface BibliotecaPrateleiraProps {
  titulo: string;
  contagem: string;
  itens: BibliotecaItem[];
  onVerTudo: () => void;
  onAbrirItem: (item: BibliotecaItem) => void;
}

export function BibliotecaPrateleira({
  titulo,
  contagem,
  itens,
  onVerTudo,
  onAbrirItem,
}: BibliotecaPrateleiraProps) {
  return (
    <section aria-label={titulo} className="min-w-0 space-y-3">
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">
            {titulo}
          </h3>
          <p className="text-xs text-[var(--dalet-ink-muted)]">{contagem}</p>
        </div>
        <button
          type="button"
          onClick={onVerTudo}
          className="min-h-[44px] shrink-0 cursor-pointer px-2 text-sm font-semibold text-[var(--dalet-gold-700)]"
        >
          Ver tudo
        </button>
      </div>
      <div className="dalet-prateleira-fileira -mx-4 flex gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
        {itens.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onAbrirItem(item)}
            aria-label={`Abrir ${item.titulo}, ${item.etiqueta}, ${rotuloTemposItem(item)}`}
            className="group relative shrink-0 cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] rounded-md"
          >
            <BibliotecaCapa item={item} />
            {/* Prévia ao passar o mouse (web): resumo sem esconder nada do toque. */}
            <span className="pointer-events-none absolute inset-0 hidden flex-col justify-end rounded-md bg-black/78 p-3 opacity-0 transition-opacity duration-150 group-hover:opacity-100 lg:flex">
              <span className="line-clamp-6 text-[12px] leading-relaxed text-white/92">
                {item.resumo}
              </span>
              <span className="mt-2 text-[12px] font-semibold text-[#E4C77B]">
                Abrir · {rotuloTemposItem(item)}
              </span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
