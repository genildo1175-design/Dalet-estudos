import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { carregarLeituraBiblioteca } from '../biblioteca/bibliotecaAdaptadores';
import { carregarCatalogoBiblioteca } from '../biblioteca/bibliotecaCatalogo';
import { BibliotecaCapa } from '../biblioteca/BibliotecaCapa';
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
  salvarProgressoItem,
  type BibliotecaProgressoMapa,
} from '../biblioteca/bibliotecaProgresso';
import {
  rotuloMinutos,
  type BibliotecaColecaoId,
  type BibliotecaItem,
  type BibliotecaReferencia,
} from '../biblioteca/bibliotecaTipos';
import { LivrosBibliaView } from '../biblioteca/LivrosBibliaView';
import type { DaletModuleProps } from '../types/navigation';
import { DaletIcon, EmptyState, LoadingState } from '../ui';
import '../biblioteca/biblioteca.css';

/**
 * Biblioteca do Dalet (transformada em 14 dez 2026): uma casa só com
 * abas Ler (prateleiras ilustradas), Livros da Bíblia (66 livros,
 * intacto), Comentários (abre a biblioteca atual) e Minha leitura.
 */

type AbaBiblioteca = 'ler' | 'livros' | 'minha-leitura';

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
];

export default function BibliotecaBiblicaModule(props: DaletModuleProps) {
  const { onNavigateModule, onSelectTool, initialSectionId, sectionRequestNonce } =
    props;
  const [aba, setAba] = useState<AbaBiblioteca>('ler');
  const [rota, setRota] = useState<RotaInterna>({ tipo: 'vitrine' });
  const [itens, setItens] = useState<BibliotecaItem[] | null>(null);
  const [erroCatalogo, setErroCatalogo] = useState(false);
  const [progresso, setProgresso] = useState<BibliotecaProgressoMapa>(() =>
    carregarProgressoBiblioteca(),
  );
  const [partesDoItem, setPartesDoItem] = useState<string[] | null>(null);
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
    setRota((atual) => ({
      tipo: 'item',
      item,
      de: atual.tipo === 'colecao' ? atual : { tipo: 'vitrine' },
    }));
    document.getElementById('dalet-workspace')?.scrollTo({ top: 0 });
  }, []);

  const lerItem = useCallback((item: BibliotecaItem) => {
    setRota((atual) => ({
      tipo: 'leitura',
      item,
      de:
        atual.tipo === 'item' && atual.item.id === item.id
          ? atual
          : { tipo: 'item', item, de: { tipo: 'vitrine' } },
    }));
    document.getElementById('dalet-workspace')?.scrollTo({ top: 0 });
  }, []);

  useEffect(() => {
    const nonce = sectionRequestNonce ?? 0;
    if (secaoAplicadaRef.current === nonce) return;
    secaoAplicadaRef.current = nonce;
    if (!initialSectionId) return;
    if (initialSectionId === 'livros') {
      setAba('livros');
      setRota({ tipo: 'vitrine' });
    } else if (initialSectionId === 'minha-leitura') {
      setAba('minha-leitura');
      setRota({ tipo: 'vitrine' });
    } else if (initialSectionId.startsWith('ler:')) {
      abrirColecao(initialSectionId.slice(4) as BibliotecaColecaoId);
    } else if (initialSectionId === 'ler') {
      setAba('ler');
      setRota({ tipo: 'vitrine' });
    } else if (initialSectionId.startsWith('item:')) {
      // Busca universal: `item:<itemId>` (o itemId tem dois-pontos,
      // ex.: item:personagens:abraao) abre direto a leitura do item.
      const itemId = initialSectionId.slice('item:'.length);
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
  }, [initialSectionId, sectionRequestNonce, abrirColecao, itens, lerItem]);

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
          setPartesDoItem(leitura ? leitura.partes.map((p) => p.titulo) : null);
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
        onNavigateModule('povos-civilizacoes');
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
    if (!itens) return { continuar: [], favoritos: [] };
    const continuar = itens
      .filter((item) => estaComecado(progresso[item.id]))
      .sort(
        (a, b) =>
          (progresso[b.id]?.atualizadoEm ?? 0) -
          (progresso[a.id]?.atualizadoEm ?? 0),
      );
    const favoritos = itens.filter((item) => progresso[item.id]?.favorito);
    return { continuar, favoritos };
  }, [itens, progresso]);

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
      ) : aba === 'minha-leitura' ? (
        <div className="min-w-0 space-y-8">
          {minhaLeitura.continuar.length === 0 &&
          minhaLeitura.favoritos.length === 0 ? (
            <EmptyState
              title="Sua leitura começa aqui"
              description="Quando você começar uma leitura nas prateleiras ou favoritar uma capa, ela aparece nesta aba, guardada neste aparelho."
              actionLabel="Ver as prateleiras"
              onAction={() => trocarAba('ler')}
            />
          ) : null}
          {minhaLeitura.continuar.length > 0 ? (
            <section aria-label="Continuar lendo" className="space-y-3">
              <h3 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">
                Continuar lendo
              </h3>
              <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-4">
                {minhaLeitura.continuar.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => lerItem(item)}
                    aria-label={`Continuar ${item.titulo}, ${rotuloMinutos(item.minutos)}`}
                    className="cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] rounded-md"
                  >
                    <BibliotecaCapa item={item} className="w-full" />
                  </button>
                ))}
              </div>
            </section>
          ) : null}
          {minhaLeitura.favoritos.length > 0 ? (
            <section aria-label="Favoritos" className="space-y-3">
              <h3 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">
                Favoritos
              </h3>
              <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-4">
                {minhaLeitura.favoritos.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => abrirItem(item)}
                    aria-label={`Abrir ${item.titulo}, ${rotuloMinutos(item.minutos)}`}
                    className="cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] rounded-md"
                  >
                    <BibliotecaCapa item={item} className="w-full" />
                  </button>
                ))}
              </div>
            </section>
          ) : null}
          <section aria-label="Seus cadernos" className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigateModule('notas-estudo')}
              className="inline-flex min-h-[52px] cursor-pointer items-center gap-2 rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-6 text-[15px] font-semibold text-[var(--dalet-ink)]"
            >
              <DaletIcon name="notes" size={16} />
              Anotações e cadernos
            </button>
          </section>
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
