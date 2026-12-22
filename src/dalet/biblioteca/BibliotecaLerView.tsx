import { useMemo, useState } from 'react';
import { DaletSearchInput, EmptyState, SumarioRevista } from '../ui';
import {
  BibliotecaCapa,
  BibliotecaPrateleira,
  rotuloTemposItem,
} from './BibliotecaCapa';
import { BibliotecaHero } from './BibliotecaHero';
import { FileiraCarrossel } from './FileiraCarrossel';
import { BibliotecaAutores } from './BibliotecaAutores';
import {
  estaComecado,
  type BibliotecaProgressoMapa,
} from './bibliotecaProgresso';
import {
  BIBLIOTECA_COLECOES,
  normalizarBusca,
  type BibliotecaColecaoId,
  type BibliotecaItem,
} from './bibliotecaTipos';

interface BibliotecaLerViewProps {
  itens: BibliotecaItem[];
  progresso: BibliotecaProgressoMapa;
  onAbrirColecao: (colecaoId: BibliotecaColecaoId, filtroInicial?: string) => void;
  onAbrirItem: (item: BibliotecaItem) => void;
  onContinuarItem: (item: BibliotecaItem) => void;
}

type FiltroTempo = 'todos' | 'curtas' | 'medias' | 'longas';

export function BibliotecaLerView({
  itens,
  progresso,
  onAbrirColecao,
  onAbrirItem,
  onContinuarItem,
}: BibliotecaLerViewProps) {
  const [busca, setBusca] = useState('');
  const [filtroTempo, setFiltroTempo] = useState<FiltroTempo>('todos');
  const [soFavoritos, setSoFavoritos] = useState(false);
  const [soComecados, setSoComecados] = useState(false);

  const buscando =
    busca.trim().length > 0 ||
    filtroTempo !== 'todos' ||
    soFavoritos ||
    soComecados;

  const resultados = useMemo(() => {
    if (!buscando) return [];
    const termo = normalizarBusca(busca.trim());
    return itens.filter((item) => {
      if (filtroTempo === 'curtas' && item.minutos > 3) return false;
      if (filtroTempo === 'medias' && (item.minutos < 4 || item.minutos > 8)) return false;
      if (filtroTempo === 'longas' && item.minutos < 9) return false;
      if (soFavoritos && !progresso[item.id]?.favorito) return false;
      if (soComecados && !estaComecado(progresso[item.id])) return false;
      if (termo && !item.busca.includes(termo)) return false;
      return true;
    });
  }, [buscando, busca, filtroTempo, soFavoritos, soComecados, itens, progresso]);

  const continuar = useMemo(
    () =>
      itens
        .filter((item) => estaComecado(progresso[item.id]))
        .sort(
          (a, b) =>
            (progresso[b.id]?.atualizadoEm ?? 0) -
            (progresso[a.id]?.atualizadoEm ?? 0),
        )
        .slice(0, 10),
    [itens, progresso],
  );


  const limparFiltros = () => {
    setBusca('');
    setFiltroTempo('todos');
    setSoFavoritos(false);
    setSoComecados(false);
  };

  const chip = (ativo: boolean) =>
    `min-h-[44px] cursor-pointer rounded-full border px-4 text-sm font-medium whitespace-nowrap transition-colors ${
      ativo
        ? 'border-[var(--dalet-olive-900)] bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
        : 'border-[var(--dalet-border)] bg-[var(--dalet-surface)] text-[var(--dalet-ink-muted)]'
    }`;

  return (
    <div className="min-w-0 space-y-8">
      <div className="space-y-3">
        <DaletSearchInput
          value={busca}
          onChange={setBusca}
          placeholder="Buscar na Biblioteca: título, autor, personagem, povo, livro..."
          aria-label="Buscar na Biblioteca"
        />
        {/* Acima do banner ficam só os filtros que não estão nas
            lombadas: tempo, favoritos e começados. As prateleiras
            abrem tocando no livro do banner, sem chip repetido. */}
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar leituras">
          <button type="button" className={chip(filtroTempo === 'curtas')} aria-pressed={filtroTempo === 'curtas'} onClick={() => setFiltroTempo(filtroTempo === 'curtas' ? 'todos' : 'curtas')}>
            Até 3 min
          </button>
          <button type="button" className={chip(filtroTempo === 'medias')} aria-pressed={filtroTempo === 'medias'} onClick={() => setFiltroTempo(filtroTempo === 'medias' ? 'todos' : 'medias')}>
            4–8 min
          </button>
          <button type="button" className={chip(filtroTempo === 'longas')} aria-pressed={filtroTempo === 'longas'} onClick={() => setFiltroTempo(filtroTempo === 'longas' ? 'todos' : 'longas')}>
            9 min ou mais
          </button>
          <button type="button" className={chip(soFavoritos)} aria-pressed={soFavoritos} onClick={() => setSoFavoritos((v) => !v)}>
            Só favoritos
          </button>
          <button type="button" className={chip(soComecados)} aria-pressed={soComecados} onClick={() => setSoComecados((v) => !v)}>
            Começados
          </button>
        </div>
      </div>

      {/* Sumário interno da página (componente único da casa):
          rola para as seções reais, sem repetir as abas da
          Biblioteca. Na busca ele sai, porque as seções saem. */}
      {!buscando ? (
        <SumarioRevista
rotulo="DALET | BIBLIOTECA"
          itens={[
            { id: 'ler-estante', rotulo: 'Estante' },
            { id: 'ler-autores', rotulo: 'Autores' },
            ...(continuar.length > 0
              ? [{ id: 'ler-continuar', rotulo: 'Continuar lendo' }]
              : []),
            { id: 'ler-prateleiras', rotulo: 'Prateleiras' },
          ]}
        />
      ) : null}

      {buscando ? (
        resultados.length > 0 ? (
          <section aria-label="Resultados da busca" className="space-y-4">
            <p className="text-sm text-[var(--dalet-ink-muted)]">
              {resultados.length}{' '}
              {resultados.length === 1 ? 'leitura encontrada' : 'leituras encontradas'}
            </p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-4">
              {resultados.map((item) => (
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
          </section>
        ) : (
          <EmptyState
            title="Nenhuma leitura encontrada"
            description="Nada nas prateleiras combina com essa busca e esses filtros."
            actionLabel="Limpar busca e filtros"
            onAction={limparFiltros}
          />
        )
      ) : (
        <>
          {/* Estante desenhada: cada prateleira real é um livro clicável */}
          <div id="ler-estante" className="dalet-sumario-secao">
            <BibliotecaHero
              contagens={Object.fromEntries(
                BIBLIOTECA_COLECOES.map((colecao) => [
                  colecao.id,
                  itens.filter((i) => i.colecaoId === colecao.id).length,
                ]),
              )}
              onAbrirColecao={onAbrirColecao}
            />
          </div>

          {/* Autores depois do banner, no padrão das revistas;
              o destaque rotativo saiu para não duplicar a entrada
              das coleções que o banner já abre. */}
          <div id="ler-autores" className="dalet-sumario-secao">
            <BibliotecaAutores
              itens={itens}
              onAbrirColecao={onAbrirColecao}
              onAbrirItem={onAbrirItem}
            />
          </div>

          {continuar.length > 0 ? (
            <section id="ler-continuar" aria-label="Continuar lendo" className="dalet-sumario-secao min-w-0 space-y-3">
              <h3 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">
                Continuar lendo
              </h3>
              <FileiraCarrossel rotulo="Continuar lendo" className="-mx-4 sm:mx-0">
                {continuar.map((item) => {
                  const feito = progresso[item.id]?.progresso ?? 0;
                  const faltam = Math.max(1, Math.round(item.minutos * (1 - feito)));
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onContinuarItem(item)}
                      aria-label={`Continuar ${item.titulo}, faltam cerca de ${faltam} minutos`}
                      className="shrink-0 cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] rounded-md"
                    >
                      <BibliotecaCapa item={item} mostrarTempo={false} />
                      <span className="mt-2 block w-36 sm:w-44">
                        <span className="block h-1.5 overflow-hidden rounded-full bg-[var(--dalet-border)]">
                          <span
                            className="block h-full rounded-full bg-[var(--dalet-gold-600)]"
                            style={{ width: `${Math.round(feito * 100)}%` }}
                          />
                        </span>
                        <span className="mt-1 block text-[11px] text-[var(--dalet-ink-muted)]">
                          Faltam ~{faltam} min
                        </span>
                      </span>
                    </button>
                  );
                })}
              </FileiraCarrossel>
            </section>
          ) : null}

          <div id="ler-prateleiras" className="dalet-sumario-secao space-y-8">
          {BIBLIOTECA_COLECOES.map((colecao) => {
            const daColecao = itens.filter((i) => i.colecaoId === colecao.id);
            return (
              <BibliotecaPrateleira
                key={colecao.id}
                titulo={colecao.titulo}
                contagem={`${daColecao.length} leituras`}
                itens={daColecao.slice(0, 14)}
                onVerTudo={() => onAbrirColecao(colecao.id)}
                onAbrirItem={onAbrirItem}
              />
            );
          })}
          </div>
        </>
      )}
    </div>
  );
}
