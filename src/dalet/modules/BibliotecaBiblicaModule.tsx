import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { carregarLeituraBiblioteca } from '../biblioteca/bibliotecaAdaptadores';
import { carregarCatalogoBiblioteca } from '../biblioteca/bibliotecaCatalogo';
import {
  BibliotecaCapa,
  rotuloTemposItem,
} from '../biblioteca/BibliotecaCapa';
import {
  BibliotecaColecaoView,
  BibliotecaItemView,
} from '../biblioteca/BibliotecaColecaoView';
import { BibliotecaLeituraView } from '../biblioteca/BibliotecaLeituraView';
import { BibliotecaLerView } from '../biblioteca/BibliotecaLerView';
import {
  alternarFavoritoItem,
  carregarProgressoBiblioteca,
  estaComecado,
  estaTerminado,
  salvarProgressoItem,
  type BibliotecaProgressoMapa,
} from '../biblioteca/bibliotecaProgresso';
import {
  titulosIndiceLeitura,
  type BibliotecaColecaoId,
  type BibliotecaItem,
  type BibliotecaReferencia,
} from '../biblioteca/bibliotecaTipos';
import { LivrosBibliaView } from '../biblioteca/LivrosBibliaView';
import { abrirPorId, abrirVersiculo } from '../core/destinos';
import {
  loadReaderFavorites,
  loadReaderHistory,
  persistClearHistory,
  persistFavoriteToggle,
  type ReaderFavoriteEntry,
  type ReaderHistoryEntry,
} from '../services/readerPersistenceService';
import type { DaletModuleProps } from '../types/navigation';
import { DaletIcon, EmptyState, LoadingState } from '../ui';
import '../biblioteca/biblioteca.css';

/**
 * Biblioteca do Dalet (transformada em 14 dez 2026): uma casa só com
 * abas Ler (prateleiras ilustradas), Livros da Bíblia (66 livros,
 * intacto), Comentários (abre a biblioteca atual) e Minha leitura.
 */

type AbaBiblioteca = 'ler' | 'livros' | 'minha-leitura' | 'favoritos' | 'historico';

type RotaInterna =
  | { tipo: 'vitrine' }
  | { tipo: 'colecao'; colecaoId: BibliotecaColecaoId }
  | { tipo: 'item'; item: BibliotecaItem; de: RotaInterna }
  | { tipo: 'leitura'; item: BibliotecaItem; de: RotaInterna };

const ABAS: Array<{ id: AbaBiblioteca | 'comentarios'; rotulo: string }> = [
  { id: 'ler', rotulo: 'Ler' },
  { id: 'livros', rotulo: 'Livros da Bíblia' },
  { id: 'comentarios', rotulo: 'Comentários' },
  { id: 'minha-leitura', rotulo: 'Minha leitura' },
  { id: 'favoritos', rotulo: 'Favoritos' },
  { id: 'historico', rotulo: 'Histórico' },
];

export default function BibliotecaBiblicaModule(props: DaletModuleProps) {
  const { onNavigateModule, onSelectTool, initialDestino, destinoRequestNonce } =
    props;
  const [aba, setAba] = useState<AbaBiblioteca>('ler');
  const [rota, setRota] = useState<RotaInterna>({ tipo: 'vitrine' });
  const [itens, setItens] = useState<BibliotecaItem[] | null>(null);
  const [erroCatalogo, setErroCatalogo] = useState(false);
  const [progresso, setProgresso] = useState<BibliotecaProgressoMapa>(() =>
    carregarProgressoBiblioteca(),
  );
  const [partesDoItem, setPartesDoItem] = useState<string[] | null>(null);
  const [versiculosFavoritos, setVersiculosFavoritos] = useState<
    Record<string, ReaderFavoriteEntry>
  >(() => loadReaderFavorites());
  const [historicoLeitura, setHistoricoLeitura] = useState<ReaderHistoryEntry[]>(
    () => loadReaderHistory(),
  );
  const [confirmarLimparHistorico, setConfirmarLimparHistorico] = useState(false);
  const secaoAplicadaRef = useRef<number>(-1);
  // Item pedido pela busca universal enquanto o catálogo carrega.
  const itemPendenteRef = useRef<string | null>(null);

  useEffect(() => {
    if (aba === 'livros' || itens) return;
    let vivo = true;
    carregarCatalogoBiblioteca()
      .then((catalogo) => {
        if (vivo) setItens(catalogo);
      })
      .catch(() => {
        if (vivo) setErroCatalogo(true);
      });
    return () => {
      vivo = false;
    };
  }, [aba, itens]);

  const abrirColecao = useCallback((colecaoId: BibliotecaColecaoId) => {
    setAba('ler');
    setRota({ tipo: 'colecao', colecaoId });
    document.getElementById('dalet-workspace')?.scrollTo({ top: 0 });
  }, []);

  const abrirItem = useCallback((item: BibliotecaItem) => {
    setAba('ler');
    setRota((atual) => ({
      tipo: 'item',
      item,
      // Voltar da ficha cai na prateleira da coleção do item, não
      // na vitrine inicial — mesmo abrindo pela vitrine, busca ou
      // outra aba.
      de:
        atual.tipo === 'colecao'
          ? atual
          : { tipo: 'colecao', colecaoId: item.colecaoId },
    }));
    document.getElementById('dalet-workspace')?.scrollTo({ top: 0 });
  }, []);

  const lerItem = useCallback((item: BibliotecaItem) => {
    setAba('ler');
    setRota((atual) => ({
      tipo: 'leitura',
      item,
      de:
        atual.tipo === 'item' && atual.item.id === item.id
          ? atual
          : {
              tipo: 'item',
              item,
              de: { tipo: 'colecao', colecaoId: item.colecaoId },
            },
    }));
    document.getElementById('dalet-workspace')?.scrollTo({ top: 0 });
  }, []);

  useEffect(() => {
    const nonce = destinoRequestNonce ?? 0;
    if (secaoAplicadaRef.current === nonce) return;
    secaoAplicadaRef.current = nonce;
    if (!initialDestino) return;
    if (initialDestino.tipo === 'livros') {
      setAba('livros');
      setRota({ tipo: 'vitrine' });
    } else if (
      initialDestino.tipo === 'minha-leitura' ||
      initialDestino.tipo === 'favoritos' ||
      initialDestino.tipo === 'historico'
    ) {
      setAba(initialDestino.tipo);
      setRota({ tipo: 'vitrine' });
      setVersiculosFavoritos(loadReaderFavorites());
      setHistoricoLeitura(loadReaderHistory());
      setProgresso(carregarProgressoBiblioteca());
    } else if (initialDestino.tipo === 'leitura' && initialDestino.colecao) {
      abrirColecao(initialDestino.colecao as BibliotecaColecaoId);
    } else if (initialDestino.tipo === 'leitura') {
      setAba('ler');
      setRota({ tipo: 'vitrine' });
    } else if (initialDestino.tipo === 'item-biblioteca') {
      // Busca universal: item da Biblioteca abre direto a leitura dele.
      const itemId = initialDestino.id;
      setAba('ler');
      const alvo = itens?.find((item) => item.id === itemId);
      if (alvo) {
        itemPendenteRef.current = null;
        lerItem(alvo);
      } else {
        // Catálogo ainda carregando: guarda e aplica ao chegar.
        itemPendenteRef.current = itemId;
      }
    }
  }, [initialDestino, destinoRequestNonce, abrirColecao, itens, lerItem]);

  // Aplica o item pendente da busca quando o catálogo termina.
  useEffect(() => {
    if (!itens || !itemPendenteRef.current) return;
    const alvo = itens.find((item) => item.id === itemPendenteRef.current);
    itemPendenteRef.current = null;
    if (alvo) lerItem(alvo);
  }, [itens, lerItem]);

  useEffect(() => {
    if (rota.tipo !== 'item') {
      setPartesDoItem(null);
      return;
    }
    let vivo = true;
    carregarLeituraBiblioteca(rota.item)
      .then((leitura) => {
        if (vivo) {
          setPartesDoItem(leitura ? titulosIndiceLeitura(leitura) : null);
        }
      })
      .catch(() => {
        if (vivo) setPartesDoItem(null);
      });
    return () => {
      vivo = false;
    };
  }, [rota]);

  const aoProgresso = useCallback((item: BibliotecaItem, valor: number) => {
    setProgresso((atual) => salvarProgressoItem(atual, item.id, valor));
  }, []);

  const aoAlternarFavorito = useCallback((item: BibliotecaItem) => {
    setProgresso((atual) => alternarFavoritoItem(atual, item.id));
  }, []);

  const abrirReferencia = useCallback(
    (referencia: BibliotecaReferencia) => {
      onNavigateModule('leitura-biblica');
      onSelectTool({
        id: `biblioteca-ref-${referencia.bookId}-${referencia.chapter}-${referencia.verse}-${Date.now()}`,
        code: referencia.rotulo,
        title: referencia.rotulo,
        category: 'Biblioteca',
        summary: `Passagem ${referencia.rotulo} aberta a partir da Biblioteca.`,
        availabilityLabel: 'ARC',
        iconName: 'book',
        targetModuleId: 'leitura-biblica',
        contextNotes: [`Referência: ${referencia.rotulo}`],
      });
    },
    [onNavigateModule, onSelectTool],
  );

  const fichaCompleta = useCallback(
    (item: BibliotecaItem) => {
      if (item.colecaoId === 'personagens') {
        onNavigateModule('enciclopedia-personagens');
      } else if (item.colecaoId === 'povos') {
        // Abre a ficha exata do povo (destino povo:<id>), não só o módulo.
        onNavigateModule('povos-civilizacoes', abrirPorId('povo', item.fonteId));
      } else if (item.colecaoId === 'livros') {
        setAba('livros');
        setRota({ tipo: 'vitrine' });
        document.getElementById('dalet-workspace')?.scrollTo({ top: 0 });
      }
    },
    [onNavigateModule],
  );

  const rotuloFicha = (item: BibliotecaItem): string | undefined => {
    if (item.colecaoId === 'personagens' || item.colecaoId === 'povos') {
      return 'Ver ficha completa';
    }
    if (item.colecaoId === 'livros') return 'Abrir nos Livros da Bíblia';
    return undefined;
  };

  const trocarAba = (nova: AbaBiblioteca | 'comentarios') => {
    if (nova === 'comentarios') {
      onNavigateModule('biblioteca-comentarios');
      return;
    }
    setAba(nova);
    setRota({ tipo: 'vitrine' });
    document.getElementById('dalet-workspace')?.scrollTo({ top: 0 });
  };

  const minhaLeitura = useMemo(() => {
    if (!itens) return { continuar: [], favoritos: [], terminados: [], recentes: [] };
    const continuar = itens
      .filter((item) => estaComecado(progresso[item.id]))
      .sort(
        (a, b) =>
          (progresso[b.id]?.atualizadoEm ?? 0) -
          (progresso[a.id]?.atualizadoEm ?? 0),
      );
    const favoritos = itens.filter((item) => progresso[item.id]?.favorito);
    const terminados = itens
      .filter((item) => estaTerminado(progresso[item.id]))
      .sort((a, b) => (progresso[b.id]?.atualizadoEm ?? 0) - (progresso[a.id]?.atualizadoEm ?? 0));
    const recentes = itens
      .filter((item) => (progresso[item.id]?.atualizadoEm ?? 0) > 0)
      .sort((a, b) => (progresso[b.id]?.atualizadoEm ?? 0) - (progresso[a.id]?.atualizadoEm ?? 0))
      .slice(0, 12);
    return { continuar, favoritos, terminados, recentes };
  }, [itens, progresso]);

  const listaVersiculosFavoritos = Object.entries(versiculosFavoritos)
    .map(([key, item]) => ({ key, ...item }))
    .sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''));
  const totalFavoritos = listaVersiculosFavoritos.length + minhaLeitura.favoritos.length;
  const abrirVersiculoFavorito = (item: ReaderFavoriteEntry) =>
    onNavigateModule(
      'leitura-biblica',
      abrirVersiculo(item.bookId, item.chapter, item.verse),
    );
  const removerVersiculoFavorito = (key: string, item: ReaderFavoriteEntry) => {
    const { next } = persistFavoriteToggle(key, item, versiculosFavoritos);
    setVersiculosFavoritos(next);
  };
  const formatarData = (valor: string | number | undefined) => {
    if (!valor) return '';
    const data = new Date(valor);
    return Number.isNaN(data.getTime())
      ? ''
      : data.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  return (
    <div className="min-w-0 space-y-6">
      <header className="space-y-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--dalet-gold-700)]">
            Biblioteca
          </p>
          <h2 className="font-dalet-display text-3xl font-semibold text-[var(--dalet-olive-950)] sm:text-4xl">
            {aba === 'livros'
              ? 'Livros da Bíblia'
              : aba === 'minha-leitura'
                ? 'Minha leitura'
                : aba === 'favoritos'
                  ? 'Favoritos'
                  : aba === 'historico'
                    ? 'Histórico'
                : 'Para ler e estudar'}
          </h2>
        </div>
        <nav
          aria-label="Seções da Biblioteca"
          className="flex gap-1 overflow-x-auto rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-1"
        >
          {ABAS.map((itemAba) => {
            const ativa = aba === itemAba.id;
            return (
              <button
                key={itemAba.id}
                type="button"
                onClick={() => trocarAba(itemAba.id)}
                aria-current={ativa ? 'page' : undefined}
                className={`min-h-[48px] flex-1 cursor-pointer whitespace-nowrap rounded-full px-4 text-sm font-semibold transition-colors ${
                  ativa
                    ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                    : 'text-[var(--dalet-ink-muted)]'
                }`}
              >
                {itemAba.rotulo}
              </button>
            );
          })}
        </nav>
      </header>

      {aba === 'livros' ? (
        <LivrosBibliaView {...props} />
      ) : erroCatalogo ? (
        <EmptyState
          title="Não foi possível abrir as prateleiras"
          description="Algo falhou ao carregar o acervo da Biblioteca. Tente de novo em instantes."
          actionLabel="Tentar de novo"
          onAction={() => {
            setErroCatalogo(false);
            carregarCatalogoBiblioteca()
              .then(setItens)
              .catch(() => setErroCatalogo(true));
          }}
        />
      ) : !itens ? (
        <LoadingState
          title="Abrindo a Biblioteca"
          description="Arrumando as prateleiras com o acervo do Dalet."
        />
      ) : aba === 'favoritos' ? (
        <div className="min-w-0 space-y-8">
          <p className="text-sm text-[var(--dalet-ink-muted)]">
            {totalFavoritos === 0
              ? 'Nenhum favorito ainda neste aparelho.'
              : `${totalFavoritos} ${totalFavoritos === 1 ? 'favorito salvo' : 'favoritos salvos'} neste aparelho — ${listaVersiculosFavoritos.length} em versículos e ${minhaLeitura.favoritos.length} em leituras.`}
          </p>
          {totalFavoritos === 0 ? (
            <EmptyState
              title="Seus favoritos aparecem aqui"
              description="Toque na estrela de um versículo no Leitor ou favorite uma capa da Biblioteca. A estrela preenchida sinaliza o que já está favoritado."
              actionLabel="Abrir o Leitor"
              onAction={() => onNavigateModule('leitura-biblica')}
            />
          ) : null}
          {listaVersiculosFavoritos.length > 0 ? (
            <section aria-label="Versículos favoritos" className="space-y-3">
              <h3 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">
                Versículos ({listaVersiculosFavoritos.length})
              </h3>
              <ul className="divide-y divide-[var(--dalet-border)] overflow-hidden rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)]">
                {listaVersiculosFavoritos.map((item) => (
                  <li key={item.key} className="flex items-center gap-2 px-4 py-2">
                    <DaletIcon name="star" size={18} fill="currentColor" className="text-[var(--dalet-gold-700)]" />
                    <button type="button" onClick={() => abrirVersiculoFavorito(item)} className="min-h-[48px] flex-1 cursor-pointer text-left">
                      <span className="block font-semibold text-[var(--dalet-ink)]">{item.reference}</span>
                      {item.createdAt ? <span className="block text-xs text-[var(--dalet-ink-subtle)]">Favoritado em {formatarData(item.createdAt)}</span> : null}
                    </button>
                    <button type="button" onClick={() => removerVersiculoFavorito(item.key, item)} aria-label={`Remover ${item.reference} dos favoritos`} className="min-h-[48px] cursor-pointer px-2 text-sm font-semibold text-[var(--dalet-ink-muted)]">
                      Remover
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {minhaLeitura.favoritos.length > 0 ? (
            <section aria-label="Leituras favoritas" className="space-y-3">
              <h3 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">
                Leituras ({minhaLeitura.favoritos.length})
              </h3>
              <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-4">
                {minhaLeitura.favoritos.map((item) => (
                  <div key={item.id} className="relative">
                    <button type="button" onClick={() => abrirItem(item)} aria-label={`Abrir ${item.titulo}, favoritado`} className="w-full cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] rounded-md">
                      <BibliotecaCapa item={item} className="w-full" />
                    </button>
                    <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-[var(--dalet-surface)] px-2 py-1 text-[11px] font-bold text-[var(--dalet-gold-700)] shadow">
                      <DaletIcon name="star" size={13} fill="currentColor" /> Favorito
                    </span>
                    <button type="button" onClick={() => aoAlternarFavorito(item)} className="mt-1 min-h-[44px] cursor-pointer text-sm font-semibold text-[var(--dalet-ink-muted)]">
                      Remover dos favoritos
                    </button>
                  </div>
                ))}
              </div>
            </section>
          ) : null}
        </div>
      ) : aba === 'historico' ? (
        <div className="min-w-0 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-[var(--dalet-ink-muted)]">
              {historicoLeitura.length} {historicoLeitura.length === 1 ? 'passagem recente' : 'passagens recentes'} e {minhaLeitura.recentes.length} {minhaLeitura.recentes.length === 1 ? 'leitura recente' : 'leituras recentes'}, só neste aparelho.
            </p>
            {historicoLeitura.length > 0 ? (
              <button type="button" onClick={() => {
                if (!confirmarLimparHistorico) { setConfirmarLimparHistorico(true); return; }
                setHistoricoLeitura(persistClearHistory().next);
                setConfirmarLimparHistorico(false);
              }} className="min-h-[48px] cursor-pointer rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 text-sm font-semibold text-[var(--dalet-ink)]">
                {confirmarLimparHistorico ? 'Confirmar limpar passagens?' : 'Limpar passagens'}
              </button>
            ) : null}
          </div>
          {historicoLeitura.length === 0 && minhaLeitura.recentes.length === 0 ? (
            <EmptyState title="Nada por aqui ainda" description="As passagens e leituras que você abrir aparecem neste histórico, guardadas só neste aparelho." actionLabel="Abrir o Leitor" onAction={() => onNavigateModule('leitura-biblica')} />
          ) : null}
          {historicoLeitura.length > 0 ? (
            <section aria-label="Passagens recentes" className="space-y-3">
              <h3 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">Passagens recentes</h3>
              <ul className="divide-y divide-[var(--dalet-border)] overflow-hidden rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)]">
                {historicoLeitura.map((item) => (
                  <li key={item.id}>
                    <button type="button" onClick={() => onNavigateModule('leitura-biblica', abrirVersiculo(item.bookId, item.chapter, item.verse ?? undefined, item.translationId))} className="flex min-h-[56px] w-full cursor-pointer items-center gap-3 px-4 py-2 text-left">
                      <DaletIcon name="history" size={18} className="text-[var(--dalet-gold-700)]" />
                      <span className="flex-1"><span className="block font-semibold text-[var(--dalet-ink)]">{item.reference}</span><span className="block text-xs text-[var(--dalet-ink-subtle)]">{item.translationId} · {formatarData(item.visitedAt)}</span></span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {minhaLeitura.recentes.length > 0 ? (
            <section aria-label="Leituras recentes" className="space-y-3">
              <h3 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">Leituras recentes</h3>
              <ul className="divide-y divide-[var(--dalet-border)] overflow-hidden rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)]">
                {minhaLeitura.recentes.map((item) => (
                  <li key={item.id}>
                    <button type="button" onClick={() => lerItem(item)} className="flex min-h-[56px] w-full cursor-pointer items-center gap-3 px-4 py-2 text-left">
                      <DaletIcon name="book" size={18} className="text-[var(--dalet-gold-700)]" />
                      <span className="flex-1"><span className="block font-semibold text-[var(--dalet-ink)]">{item.titulo}</span><span className="block text-xs text-[var(--dalet-ink-subtle)]">{Math.round((progresso[item.id]?.progresso ?? 0) * 100)}% lido · {formatarData(progresso[item.id]?.atualizadoEm)}</span></span>
                      {progresso[item.id]?.favorito ? <DaletIcon name="star" size={16} fill="currentColor" className="text-[var(--dalet-gold-700)]" /> : null}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      ) : aba === 'minha-leitura' ? (
        <div className="min-w-0 space-y-8">
          {minhaLeitura.continuar.length === 0 && minhaLeitura.terminados.length === 0 ? (
            <EmptyState title="Sua leitura começa aqui" description="Quando você começar uma leitura nas prateleiras, ela aparece aqui para continuar de onde parou, guardada neste aparelho." actionLabel="Ver as prateleiras" onAction={() => trocarAba('ler')} />
          ) : null}
          {minhaLeitura.continuar.length > 0 ? (
            <section aria-label="Continuar lendo" className="space-y-3">
              <h3 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">Continuar lendo</h3>
              <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-4">
                {minhaLeitura.continuar.map((item) => (
                  <button key={item.id} type="button" onClick={() => lerItem(item)} aria-label={`Continuar ${item.titulo}, ${rotuloTemposItem(item)}`} className="cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] rounded-md">
                    <BibliotecaCapa item={item} className="w-full" />
                    <span className="mt-1 block text-xs font-semibold text-[var(--dalet-ink-muted)]">{Math.round((progresso[item.id]?.progresso ?? 0) * 100)}% lido</span>
                  </button>
                ))}
              </div>
            </section>
          ) : null}
          {minhaLeitura.terminados.length > 0 ? (
            <section aria-label="Leituras concluídas" className="space-y-3">
              <h3 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">Concluídas ({minhaLeitura.terminados.length})</h3>
              <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-4">
                {minhaLeitura.terminados.map((item) => (
                  <button key={item.id} type="button" onClick={() => lerItem(item)} aria-label={`Reler ${item.titulo}`} className="cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] rounded-md">
                    <BibliotecaCapa item={item} className="w-full" />
                  </button>
                ))}
              </div>
            </section>
          ) : null}
        </div>
      ) : rota.tipo === 'colecao' ? (
        <BibliotecaColecaoView
          colecaoId={rota.colecaoId}
          itens={itens}
          onVoltar={() => setRota({ tipo: 'vitrine' })}
          onAbrirItem={abrirItem}
        />
      ) : rota.tipo === 'item' ? (
        <BibliotecaItemView
          item={rota.item}
          progresso={progresso}
          partesTitulos={partesDoItem}
          onVoltar={() => setRota(rota.de)}
          onLer={lerItem}
          onAlternarFavorito={aoAlternarFavorito}
        />
      ) : rota.tipo === 'leitura' ? (
        <BibliotecaLeituraView
          item={rota.item}
          progresso={progresso}
          onVoltar={() => setRota(rota.de)}
          onProgresso={aoProgresso}
          onAlternarFavorito={aoAlternarFavorito}
          onAbrirReferencia={abrirReferencia}
          onVerFichaCompleta={rotuloFicha(rota.item) ? fichaCompleta : undefined}
          rotuloFichaCompleta={rotuloFicha(rota.item)}
        />
      ) : (
        <BibliotecaLerView
          itens={itens}
          progresso={progresso}
          onAbrirColecao={abrirColecao}
          onAbrirItem={abrirItem}
          onContinuarItem={lerItem}
        />
      )}
    </div>
  );
}
