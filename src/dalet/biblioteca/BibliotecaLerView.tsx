import { useMemo, useState } from 'react';
import { DaletIcon, DaletSearchInput, EmptyState } from '../ui';
import { arteDaChave } from './bibliotecaCapas';
import { BibliotecaCapa, BibliotecaPrateleira } from './BibliotecaCapa';
import { BibliotecaHero } from './BibliotecaHero';
import {
  estaComecado,
  type BibliotecaProgressoMapa,
} from './bibliotecaProgresso';
import {
  BIBLIOTECA_COLECOES,
  normalizarBusca,
  rotuloMinutos,
  type BibliotecaColecaoId,
  type BibliotecaItem,
} from './bibliotecaTipos';

interface BibliotecaLerViewProps {
  itens: BibliotecaItem[];
  progresso: BibliotecaProgressoMapa;
  onAbrirColecao: (colecaoId: BibliotecaColecaoId) => void;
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
  const [filtroColecao, setFiltroColecao] = useState<'todas' | BibliotecaColecaoId>(
    'todas',
  );
  const [filtroTempo, setFiltroTempo] = useState<FiltroTempo>('todos');
  const [soFavoritos, setSoFavoritos] = useState(false);
  const [soComecados, setSoComecados] = useState(false);

  const buscando =
    busca.trim().length > 0 ||
    filtroColecao !== 'todas' ||
    filtroTempo !== 'todos' ||
    soFavoritos ||
    soComecados;

  const resultados = useMemo(() => {
    if (!buscando) return [];
    const termo = normalizarBusca(busca.trim());
    return itens.filter((item) => {
      if (filtroColecao !== 'todas' && item.colecaoId !== filtroColecao) return false;
      if (filtroTempo === 'curtas' && item.minutos > 3) return false;
      if (filtroTempo === 'medias' && (item.minutos < 4 || item.minutos > 8)) return false;
      if (filtroTempo === 'longas' && item.minutos < 9) return false;
      if (soFavoritos && !progresso[item.id]?.favorito) return false;
      if (soComecados && !estaComecado(progresso[item.id])) return false;
      if (termo && !item.busca.includes(termo)) return false;
      return true;
    });
  }, [buscando, busca, filtroColecao, filtroTempo, soFavoritos, soComecados, itens, progresso]);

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

  // Destaque rotativo entre as coleções reais, um por dia.
  const destaque = useMemo(() => {
    const dia = Math.floor(Date.now() / 86400000);
    return BIBLIOTECA_COLECOES[dia % BIBLIOTECA_COLECOES.length];
  }, []);
  const arteDestaque = arteDaChave(destaque.arteId);
  const primeiroDoDestaque = itens.find((i) => i.colecaoId === destaque.id);

  const limparFiltros = () => {
    setBusca('');
    setFiltroColecao('todas');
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
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar leituras">
          <button type="button" className={chip(filtroColecao === 'todas')} aria-pressed={filtroColecao === 'todas'} onClick={() => setFiltroColecao('todas')}>
            Todas
          </button>
          {BIBLIOTECA_COLECOES.map((colecao) => (
            <button
              key={colecao.id}
              type="button"
              className={chip(filtroColecao === colecao.id)}
              aria-pressed={filtroColecao === colecao.id}
              onClick={() => setFiltroColecao(colecao.id)}
            >
              {colecao.titulo}
            </button>
          ))}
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
                  aria-label={`Abrir ${item.titulo}, ${item.etiqueta}, ${rotuloMinutos(item.minutos)}`}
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
          <BibliotecaHero
            contagens={Object.fromEntries(
              BIBLIOTECA_COLECOES.map((colecao) => [
                colecao.id,
                itens.filter((i) => i.colecaoId === colecao.id).length,
              ]),
            )}
            onAbrirColecao={onAbrirColecao}
          />

          {/* Destaque ilustrado da coleção do dia */}
          <section
            aria-label={`Destaque: ${destaque.titulo}`}
            className="relative overflow-hidden rounded-2xl shadow-md ring-1 ring-black/15"
            style={{ backgroundColor: 'var(--dalet-olive-900)' }}
          >
            {arteDestaque ? (
              <img
                src={arteDestaque.arquivo}
                alt=""
                loading="lazy"
                decoding="async"
                width={400}
                height={600}
                className="absolute inset-0 h-full w-full object-cover"
                style={{ objectPosition: '50% 30%' }}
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
                  'linear-gradient(100deg, rgba(14,18,12,0.9) 30%, rgba(14,18,12,0.55) 65%, rgba(14,18,12,0.25) 100%)',
              }}
            />
            <div className="relative max-w-xl space-y-3 p-6 text-white sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E4C77B]">
                Coleção em destaque
              </p>
              <h3 className="font-dalet-display text-3xl font-semibold leading-tight sm:text-4xl">
                {destaque.titulo}
              </h3>
              <p className="text-[15px] leading-relaxed text-white/90">
                {destaque.descricao}
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                {primeiroDoDestaque ? (
                  <button
                    type="button"
                    onClick={() => onAbrirItem(primeiroDoDestaque)}
                    className="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-[#1F2A1A]"
                  >
                    <DaletIcon name="book" size={16} />
                    Começar a ler
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => onAbrirColecao(destaque.id)}
                  className="inline-flex min-h-[48px] cursor-pointer items-center rounded-full border border-white/60 px-6 text-sm font-semibold text-white"
                >
                  Ver a coleção
                </button>
              </div>
              {arteDestaque ? (
                <p className="pt-1 text-[11px] text-white/70">{arteDestaque.credito}</p>
              ) : null}
            </div>
          </section>

          {continuar.length > 0 ? (
            <section aria-label="Continuar lendo" className="min-w-0 space-y-3">
              <h3 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">
                Continuar lendo
              </h3>
              <div className="dalet-prateleira-fileira -mx-4 flex gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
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
              </div>
            </section>
          ) : null}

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
        </>
      )}
    </div>
  );
}
