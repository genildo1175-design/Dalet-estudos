import { useMemo, useState } from 'react';
import { DaletIcon, DaletSearchInput, EmptyState } from '../ui';
import { oneOf, usePersistedState } from '../core/usePersistedState';
import { arteDaChave, creditoCompleto, filtroCapa } from './bibliotecaCapas';
import { srcDaArte } from './bibliotecaCapasImagens';
import { BibliotecaCapa, rotuloTemposItem } from './BibliotecaCapa';
import {
  estaComecado,
  estaTerminado,
  type BibliotecaProgressoMapa,
} from './bibliotecaProgresso';
import {
  colecaoPorId,
  normalizarBusca,
  rotuloMinutos,
  type BibliotecaColecaoId,
  type BibliotecaItem,
} from './bibliotecaTipos';

type Ordenacao = 'colecao' | 'az' | 'curtas';

interface BibliotecaColecaoViewProps {
  colecaoId: BibliotecaColecaoId;
  filtroInicial?: string;
  itens: BibliotecaItem[];
  onVoltar: () => void;
  onAbrirItem: (item: BibliotecaItem) => void;
}

export function BibliotecaColecaoView({
  colecaoId,
  filtroInicial,
  itens,
  onVoltar,
  onAbrirItem,
}: BibliotecaColecaoViewProps) {
  const colecao = colecaoPorId(colecaoId);
  const arte = arteDaChave(colecao.arteId);
  const [busca, setBusca] = useState('');
  const [ordenacao, setOrdenacao] = usePersistedState<Ordenacao>(
    'dalet-biblioteca-ordenacao-v1',
    'colecao',
    oneOf(['colecao', 'az', 'curtas']),
  );
  const [filtro, setFiltro] = useState<string>(filtroInicial ?? 'todos');

  const daColecao = useMemo(
    () => itens.filter((i) => i.colecaoId === colecaoId),
    [itens, colecaoId],
  );
  const filtros = useMemo(
    () => Array.from(new Set(daColecao.map((i) => i.filtro))),
    [daColecao],
  );

  const visiveis = useMemo(() => {
    const termo = normalizarBusca(busca.trim());
    const lista = daColecao.filter((item) => {
      if (filtro !== 'todos' && item.filtro !== filtro) return false;
      if (termo && !item.busca.includes(termo)) return false;
      return true;
    });
    if (ordenacao === 'az') {
      return [...lista].sort((a, b) => a.titulo.localeCompare(b.titulo, 'pt-BR'));
    }
    if (ordenacao === 'curtas') {
      return [...lista].sort((a, b) => a.minutos - b.minutos);
    }
    return lista;
  }, [daColecao, busca, filtro, ordenacao]);

  const chip = (ativo: boolean) =>
    `min-h-[44px] cursor-pointer rounded-full border px-4 text-sm font-medium whitespace-nowrap transition-colors ${
      ativo
        ? 'border-[var(--dalet-olive-900)] bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
        : 'border-[var(--dalet-border)] bg-[var(--dalet-surface)] text-[var(--dalet-ink-muted)]'
    }`;

  return (
    <div className="min-w-0 space-y-6">
      <button
        type="button"
        onClick={onVoltar}
        className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 text-sm font-semibold text-[var(--dalet-gold-700)]"
      >
        <DaletIcon name="arrow-left" size={16} />
        Biblioteca
      </button>

      <header
        className="relative overflow-hidden rounded-2xl shadow-md ring-1 ring-[#8a6d2f]/40"
        style={{ backgroundColor: 'var(--dalet-olive-900)' }}
      >
        {arte ? (
          <img
            src={srcDaArte(arte)}
            alt=""
            loading="lazy"
            decoding="async"
            width={960}
            height={540}
            className="absolute inset-0 h-full w-full object-cover"
            style={{
              objectPosition: `${arte.focoX}% 32%`,
              filter: filtroCapa(arte),
              // Assunto nasce à esquerda, onde vai o texto:
              // espelhar só o banner o leva para a direita livre.
              transform: arte.espelharBanner ? 'scaleX(-1)' : undefined,
            }}
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
        ) : null}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(100deg, rgba(14,16,10,0.92) 30%, rgba(14,16,10,0.58) 65%, rgba(14,16,10,0.28) 100%)',
          }}
        />
        {/* Moldura dourada fina, no padrão das capas */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[6px] rounded-[10px] border border-[#E4C77B]/30"
        />
        <div className="relative max-w-xl space-y-2 p-6 text-white sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E4C77B]">
            {daColecao.length} leituras
            {colecaoId === 'povos'
              ? ` · texto completo: ${daColecao.filter((i) => i.textoCompleto).length} de ${daColecao.length}`
              : ''}
          </p>
          <h3 className="font-dalet-display text-3xl font-semibold leading-tight sm:text-4xl">
            {colecao.titulo}
          </h3>
          <p className="text-[15px] leading-relaxed text-white/90">{colecao.descricao}</p>
          {arte ? <p className="pt-1 text-[11px] text-white/70">{creditoCompleto(arte)}</p> : null}
        </div>
      </header>

      <div className="space-y-3">
        <DaletSearchInput
          value={busca}
          onChange={setBusca}
          placeholder={`Buscar em ${colecao.titulo}...`}
          aria-label={`Buscar em ${colecao.titulo}`}
        />
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar e ordenar">
          <button type="button" className={chip(filtro === 'todos')} aria-pressed={filtro === 'todos'} onClick={() => setFiltro('todos')}>
            Todos
          </button>
          {filtros.map((valor) => (
            <button
              key={valor}
              type="button"
              className={chip(filtro === valor)}
              aria-pressed={filtro === valor}
              onClick={() => setFiltro(valor)}
            >
              {valor}
            </button>
          ))}
          <span aria-hidden="true" className="mx-1 hidden h-6 w-px bg-[var(--dalet-border)] sm:block" />
          {(
            [
              ['colecao', 'Ordem da coleção'],
              ['az', 'A–Z'],
              ['curtas', 'Mais curtas'],
            ] as Array<[Ordenacao, string]>
          ).map(([valor, rotulo]) => (
            <button
              key={valor}
              type="button"
              className={chip(ordenacao === valor)}
              aria-pressed={ordenacao === valor}
              onClick={() => setOrdenacao(valor)}
            >
              {rotulo}
            </button>
          ))}
        </div>
      </div>

      {visiveis.length > 0 ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-4">
          {visiveis.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onAbrirItem(item)}
              aria-label={`Abrir ${item.titulo}, ${item.etiqueta}, ${rotuloTemposItem(item)}`}
              className="cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] rounded-md"
            >
              <BibliotecaCapa item={item} className="w-full" />
            </button>
          ))}
        </div>
      ) : (
        <EmptyState
          title="Nada por aqui com esse filtro"
          description="Nenhuma leitura desta coleção combina com a busca e o filtro escolhidos."
          actionLabel="Mostrar a coleção inteira"
          onAction={() => {
            setBusca('');
            setFiltro('todos');
          }}
        />
      )}
    </div>
  );
}

interface BibliotecaItemViewProps {
  item: BibliotecaItem;
  progresso: BibliotecaProgressoMapa;
  partesTitulos: string[] | null;
  onVoltar: () => void;
  onLer: (item: BibliotecaItem) => void;
  onAlternarFavorito: (item: BibliotecaItem) => void;
}

export function BibliotecaItemView({
  item,
  progresso,
  partesTitulos,
  onVoltar,
  onLer,
  onAlternarFavorito,
}: BibliotecaItemViewProps) {
  const colecao = colecaoPorId(item.colecaoId);
  const arte = arteDaChave(item.arteId);
  const estado = progresso[item.id];
  const comecado = estaComecado(estado);
  const terminado = estaTerminado(estado);

  return (
    <div className="min-w-0 space-y-6">
      <button
        type="button"
        onClick={onVoltar}
        className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 text-sm font-semibold text-[var(--dalet-gold-700)]"
      >
        <DaletIcon name="arrow-left" size={16} />
        {colecao.titulo}
      </button>

      <div className="flex flex-col gap-6 sm:flex-row">
        <BibliotecaCapa item={item} className="w-44 sm:w-52" />
        <div className="min-w-0 max-w-2xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--dalet-gold-700)]">
            {colecao.titulo} · {item.etiqueta}
          </p>
          <h3 className="font-dalet-display text-3xl font-semibold leading-tight text-[var(--dalet-olive-950)] sm:text-4xl">
            {item.titulo}
          </h3>
          <p className="text-sm text-[var(--dalet-ink-muted)]">
            {item.colecaoId === 'povos'
              ? item.textoCompleto && item.minutosTextoCompleto
                ? `Resumo: ${item.minutos} min · Texto completo: ${item.minutosTextoCompleto} min`
                : `Resumo: ${item.minutos} min · Texto completo: em breve`
              : rotuloMinutos(item.minutos)}
            {terminado ? ' · leitura concluída' : ''}
            {comecado
              ? ` · você parou em ${Math.round((estado?.progresso ?? 0) * 100)}%`
              : ''}
          </p>
          <p className="text-[15px] leading-relaxed text-[var(--dalet-ink)]">
            {item.resumo}
          </p>
          <p className="text-xs italic text-[var(--dalet-ink-subtle)]">{item.selo}</p>
          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => onLer(item)}
              className="inline-flex min-h-[52px] cursor-pointer items-center gap-2 rounded-full bg-[var(--dalet-olive-900)] px-7 text-[15px] font-semibold text-[var(--dalet-ivory)]"
            >
              <DaletIcon name="book" size={17} />
              {comecado ? 'Continuar de onde parou' : terminado ? 'Ler de novo' : 'Ler'}
            </button>
            <button
              type="button"
              onClick={() => onAlternarFavorito(item)}
              aria-pressed={estado?.favorito === true}
              className="inline-flex min-h-[52px] cursor-pointer items-center gap-2 rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-6 text-[15px] font-semibold text-[var(--dalet-ink)]"
            >
              <DaletIcon name="star" size={17} />
              {estado?.favorito ? 'Favorito' : 'Favoritar'}
            </button>
          </div>
          {arte ? (
            <p className="pt-2 text-[11px] leading-relaxed text-[var(--dalet-ink-subtle)]">
              Capa: {creditoCompleto(arte)}
            </p>
          ) : null}
        </div>
      </div>

      {partesTitulos && partesTitulos.length > 0 ? (
        <section aria-label="Partes desta leitura" className="max-w-2xl space-y-2">
          <h4 className="font-dalet-display text-xl font-semibold text-[var(--dalet-olive-950)]">
            Nesta leitura
          </h4>
          <ol className="space-y-1.5">
            {partesTitulos.map((titulo, indice) => (
              <li
                key={`${titulo}-${indice}`}
                className="flex items-baseline gap-3 rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 py-3 text-[15px] text-[var(--dalet-ink)]"
              >
                <span className="font-dalet-mono text-xs text-[var(--dalet-gold-700)]">
                  {indice + 1}
                </span>
                {titulo}
              </li>
            ))}
          </ol>
        </section>
      ) : null}
    </div>
  );
}
