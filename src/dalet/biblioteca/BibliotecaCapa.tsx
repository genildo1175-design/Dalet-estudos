import { rotuloTemposPovo } from '../data/povosTextoCompleto';
import { FileiraCarrossel } from './FileiraCarrossel';
import { arteDaChave, filtroCapa } from './bibliotecaCapas';
import { srcDaArte } from './bibliotecaCapasImagens';
import { rotuloMinutos, type BibliotecaItem } from './bibliotecaTipos';

/**
 * Capa composta no padrão escuro/dourado da aplicação: arte
 * gerada da casa (ou, em Assírios/Mesopotâmia, arte arqueológica
 * em licença aberta com filtro quente) sob véu escuro de oliva/
 * marrom, moldura dourada fina e lombada, com título, etiqueta e
 * tempo de leitura em tipografia do Dalet por cima. A variação
 * muda o ângulo do véu e a altura do corte para itens da mesma
 * arte não ficarem idênticos, sem mover o ponto focal horizontal
 * registrado da arte (rosto/assunto nunca cortado). Sem arte
 * (não deve acontecer), cai num fundo do tema.
 */

const VEUS = [
  'linear-gradient(180deg, rgba(16,18,11,0.16) 0%, rgba(16,18,11,0.52) 55%, rgba(12,13,8,0.9) 100%)',
  'linear-gradient(165deg, rgba(43,33,18,0.22) 0%, rgba(43,33,18,0.58) 60%, rgba(24,18,10,0.92) 100%)',
  'linear-gradient(195deg, rgba(24,32,18,0.2) 0%, rgba(24,32,18,0.56) 58%, rgba(13,17,10,0.92) 100%)',
  'linear-gradient(180deg, rgba(36,28,16,0.18) 0%, rgba(36,28,16,0.55) 55%, rgba(20,15,9,0.92) 100%)',
  'linear-gradient(170deg, rgba(48,32,16,0.2) 0%, rgba(48,32,16,0.57) 58%, rgba(27,18,10,0.92) 100%)',
  'linear-gradient(190deg, rgba(20,24,14,0.2) 0%, rgba(20,24,14,0.57) 58%, rgba(11,13,8,0.92) 100%)',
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

/** Altura do corte por variação; o x é o foco registrado da arte. */
const POSICOES_Y = ['30%', '20%', '38%', '26%', '34%', '44%'];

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
      className={`relative block shrink-0 overflow-hidden rounded-r-md rounded-l-[3px] shadow-md ring-1 ring-[#8a6d2f]/40 ${className}`}
      style={{ aspectRatio: '2 / 3', backgroundColor: 'var(--dalet-olive-900)' }}
    >
      {arte ? (
        <img
          src={srcDaArte(arte)}
          alt=""
          loading="lazy"
          decoding="async"
          width={400}
          height={600}
          className="absolute inset-0 h-full w-full object-cover"
          style={{
            objectPosition: `${arte.focoX}% ${POSICOES_Y[variacao]}`,
            filter: filtroCapa(arte),
          }}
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
      {/* Moldura dourada fina, no padrão das artes da casa */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-[5px] rounded-r-[4px] rounded-l-[2px] border border-[#E4C77B]/35"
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
      <FileiraCarrossel rotulo={titulo} className="-mx-4 sm:mx-0">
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
      </FileiraCarrossel>
    </section>
  );
}
