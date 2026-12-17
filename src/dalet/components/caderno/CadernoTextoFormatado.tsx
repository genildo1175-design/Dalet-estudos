/**
 * Leitura da anotação formatada (17 dez 2026): os mesmos blocos
 * guardados na base única, desenhados no Caderno, na faixa do
 * capítulo, no painel do Workspace e na lista — a formatação
 * acompanha a anotação em todo lugar. Cor da fonte e marca-texto
 * usam as classes do tema (tom por fundo claro/escuro e por
 * modo do painel, em dalet-theme.css).
 */
import type { CadernoEntrada, CadernoLugar } from '../../core/cadernoBase';
import {
  blocosDaEntrada,
  classeCorFonte,
  classeMarcaTexto,
  CADERNO_TAMANHOS,
  type CadernoBloco,
  type CadernoTrecho,
} from '../../core/cadernoFormato';

const ALINHAMENTO: Record<CadernoBloco['alinhamento'], string> = {
  esquerda: 'text-left',
  centro: 'text-center',
  direita: 'text-right',
  justificado: 'text-justify',
};

function Trecho({ trecho }: { trecho: CadernoTrecho }) {
  const tamanho = CADERNO_TAMANHOS.find((t) => t.id === trecho.tamanho);
  const classes = [
    trecho.negrito ? 'font-bold' : '',
    trecho.italico ? 'italic' : '',
    trecho.sublinhado ? 'underline' : '',
    trecho.riscado ? 'line-through' : '',
    trecho.cor ? classeCorFonte(trecho.cor) : '',
    trecho.marca ? classeMarcaTexto(trecho.marca) : '',
  ].filter(Boolean).join(' ');
  return (
    <span
      className={classes || undefined}
      style={tamanho && tamanho.id !== 'normal'
        ? { fontSize: `${tamanho.em}em` } : undefined}
    >
      {trecho.texto}
    </span>
  );
}

function Bloco({ bloco, numero }: { bloco: CadernoBloco; numero: number }) {
  const dentro = bloco.trechos.map((t, i) => <Trecho key={i} trecho={t} />);
  const alinhamento = ALINHAMENTO[bloco.alinhamento];
  switch (bloco.tipo) {
    case 'titulo':
      return (
        <h4 className={`font-dalet-display text-xl font-semibold leading-snug text-[var(--dalet-olive-950)] ${alinhamento}`}>
          {dentro}
        </h4>
      );
    case 'subtitulo':
      return (
        <h5 className={`font-dalet-display text-lg font-semibold leading-snug text-[var(--dalet-olive-950)] ${alinhamento}`}>
          {dentro}
        </h5>
      );
    case 'citacao':
      return (
        <blockquote className={`border-l-4 border-[var(--dalet-gold-600)] bg-[var(--dalet-ivory)] px-3 py-2 italic ${alinhamento}`}>
          {dentro}
        </blockquote>
      );
    case 'lista':
      return (
        <p className={`pl-5 -indent-4 ${alinhamento}`}>• {dentro}</p>
      );
    case 'lista-numerada':
      return (
        <p className={`pl-5 -indent-4 ${alinhamento}`}>{numero}. {dentro}</p>
      );
    default:
      return <p className={`whitespace-pre-wrap ${alinhamento}`}>{dentro}</p>;
  }
}

/** Texto formatado da entrada (ou do corpo puro antigo). */
export function CadernoTextoFormatado({
  entrada,
  className = '',
}: {
  entrada: Pick<CadernoEntrada, 'corpo' | 'corpoFormatado'>;
  className?: string;
}) {
  const blocos = blocosDaEntrada(entrada);
  if (blocos.length === 0) return null;
  let numero = 0;
  return (
    <div className={`space-y-2 text-sm leading-relaxed text-[var(--dalet-ink)] ${className}`}>
      {blocos.map((bloco, i) => {
        numero = bloco.tipo === 'lista-numerada' ? numero + 1 : 0;
        return <Bloco key={i} bloco={bloco} numero={numero} />;
      })}
    </div>
  );
}

/**
 * Cartão de lugar do Atlas ligado à anotação: nome, tipo, nome
 * de hoje e ponto; tocar abre o Atlas naquele lugar (sem copiar
 * mapa protegido nem duplicar o Atlas dentro da anotação).
 */
export function CadernoLugarCartao({
  lugar,
  onAbrir,
  onRemover,
}: {
  lugar: CadernoLugar;
  onAbrir?: (id: string) => void;
  onRemover?: (id: string) => void;
}) {
  return (
    <div className="flex min-w-0 items-start gap-3 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-ivory)] p-3">
      <span aria-hidden="true" className="mt-0.5 text-lg leading-none">📍</span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-[var(--dalet-ink)]">
          {lugar.nome}
          {lugar.tipo ? (
            <span className="ml-2 text-xs font-normal text-[var(--dalet-ink-subtle)]">
              {lugar.tipo}
            </span>
          ) : null}
        </p>
        <p className="text-xs leading-relaxed text-[var(--dalet-ink-muted)]">
          {lugar.nomeModerno ? `Hoje: ${lugar.nomeModerno} · ` : ''}
          {lugar.totalReferencias > 0
            ? `${lugar.totalReferencias} referência(s) na Bíblia · `
            : ''}
          {`${Math.abs(lugar.lat).toFixed(3)}° ${lugar.lat >= 0 ? 'N' : 'S'}, ` +
            `${Math.abs(lugar.lng).toFixed(3)}° ${lugar.lng >= 0 ? 'L' : 'O'}`}
        </p>
        <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1">
          {onAbrir && (
            <button
              type="button"
              onClick={() => onAbrir(lugar.id)}
              className="min-h-[36px] text-sm font-semibold text-[var(--dalet-gold-700)] underline cursor-pointer"
            >
              Abrir no Atlas
            </button>
          )}
          {onRemover && (
            <button
              type="button"
              onClick={() => onRemover(lugar.id)}
              className="min-h-[36px] text-xs text-red-800 cursor-pointer"
            >
              Remover da anotação
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function CadernoLugaresLista({
  lugares,
  onAbrir,
  onRemover,
}: {
  lugares: CadernoLugar[];
  onAbrir?: (id: string) => void;
  onRemover?: (id: string) => void;
}) {
  if (lugares.length === 0) return null;
  return (
    <div className="space-y-2">
      {lugares.map((lugar) => (
        <CadernoLugarCartao
          key={lugar.id}
          lugar={lugar}
          onAbrir={onAbrir}
          onRemover={onRemover}
        />
      ))}
    </div>
  );
}
