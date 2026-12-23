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
import { ComentariosBibliotecaView } from '../biblioteca/ComentariosBibliotecaView';
import {
  abrirComentarios,
  abrirFavoritos,
  abrirHistorico,
  abrirItemBiblioteca,
  abrirLeitura,
  abrirLivros,
  abrirMinhaLeitura,
  abrirPorId,
  type DaletDestino, abrirVersiculo } from '../core/destinos';
import { FavoritosView } from '../minha-biblioteca/FavoritosView';
import { HistoricoView } from '../minha-biblioteca/HistoricoView';
import { MinhaLeituraView } from '../minha-biblioteca/MinhaLeituraView';
import { EVENTO_COPIA_IMPORTADA } from '../minha-biblioteca/copiaSeguranca';
import type { DaletModuleProps } from '../types/navigation';
import { EmptyState, LoadingState } from '../ui';
import { CabecalhoRevistaMinhaBiblioteca } from '../minha-biblioteca/MinhaBibliotecaRevista';
import imgRevistaFavoritos from '../../assets/images/inicio-retome-favoritos-v4.webp';
import imgRevistaMinhaLeitura from '../../assets/images/inicio-retome-biblia-v4.webp';
import imgRevistaHistorico from '../../assets/images/inicio-retome-marcacoes-v4.webp';
import '../biblioteca/biblioteca.css';
import '../minha-biblioteca/minha-biblioteca-revista.css';
import '../biblioteca/biblioteca-revista.css';

/**
 * Biblioteca do Dalet (transformada em 14 dez 2026): uma casa só com
 * abas Ler (prateleiras ilustradas), Livros da Bíblia (66 livros,
 * intacto), Comentários (aba da casa desde o Lote 2 das seis
 * páginas, substituindo o módulo separado) e Minha leitura.
 */

type AbaBiblioteca =
  | 'ler'
  | 'livros'
  | 'comentarios'
  | 'minha-leitura'
  | 'favoritos'
  | 'historico';

type RotaInterna =
  | { tipo: 'vitrine' }
  | { tipo: 'colecao'; colecaoId: BibliotecaColecaoId; filtroInicial?: string }
  | { tipo: 'item'; item: BibliotecaItem; de: RotaInterna }
  | { tipo: 'leitura'; item: BibliotecaItem; de: RotaInterna };

const ABAS: Array<{ id: AbaBiblioteca; rotulo: string }> = [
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
  const [pedidoComentarios, setPedidoComentarios] = useState<{
    authorId?: string;
    bookId?: string;
    chapter?: number;
    verse?: number;
  } | null>(null);
  const secaoAplicadaRef = useRef<number>(-1);
  // Item pedido pela busca universal enquanto o catálogo carrega.
  const itemPendenteRef = useRef<string | null>(null);

  useEffect(() => {
    if (aba === 'livros' || aba === 'comentarios' || itens) return;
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

  const abrirColecao = useCallback(
    (colecaoId: BibliotecaColecaoId, filtroInicial?: string) => {
      setAba('ler');
      setRota({ tipo: 'colecao', colecaoId, filtroInicial });
      document.getElementById('dalet-workspace')?.scrollTo({ top: 0 });
    },
    [],
  );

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
    } else if (initialDestino.tipo === 'comentarios') {
      setPedidoComentarios({
        authorId: initialDestino.authorId,
        bookId: initialDestino.bookId,
        chapter: initialDestino.chapter,
        verse: initialDestino.verse,
      });
      setAba('comentarios');
      setRota({ tipo: 'vitrine' });
    } else if (
      initialDestino.tipo === 'minha-leitura' ||
      initialDestino.tipo === 'favoritos' ||
      initialDestino.tipo === 'historico'
    ) {
      setAba(initialDestino.tipo);
      setRota({ tipo: 'vitrine' });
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

  // Cópia de segurança importada (lote 7): progresso/favorito das
  // capas relidos na hora, sem recarregar na mão.
  useEffect(() => {
    const aoImportar = () => setProgresso(carregarProgressoBiblioteca());
    window.addEventListener(EVENTO_COPIA_IMPORTADA, aoImportar);
    return () =>
      window.removeEventListener(EVENTO_COPIA_IMPORTADA, aoImportar);
  }, []);

  const aoProgresso = useCallback((item: BibliotecaItem, valor: number) => {
    setProgresso((atual) => salvarProgressoItem(atual, item.id, valor));
  }, []);

  const aoAlternarFavorito = useCallback((item: BibliotecaItem) => {
    setProgresso((atual) => alternarFavoritoItem(atual, item.id));
  }, []);

  const abrirReferencia = useCallback(
    (referencia: BibliotecaReferencia) => {
      onNavigateModule(
        'leitura-biblica',
        abrirVersiculo(referencia.bookId, referencia.chapter, referencia.verse),
      );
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

  // Trocar de aba pela barra horizontal grava o mesmo destino
  // tipado do menu lateral: esquerda, horizontal e última tela
  // apontam para a mesma página (22 dez 2026). O destino volta
  // pela casca e reaplica a aba; estado interno não se perde.
  const destinoDaAba = (nova: AbaBiblioteca): DaletDestino => {
    switch (nova) {
      case 'ler':
        return abrirLeitura();
      case 'livros':
        return abrirLivros();
      case 'comentarios':
        return abrirComentarios();
      case 'minha-leitura':
        return abrirMinhaLeitura();
      case 'favoritos':
        return abrirFavoritos();
      case 'historico':
        return abrirHistorico();
    }
  };
  const trocarAba = (nova: AbaBiblioteca) => {
    if (nova === aba) {
      setRota({ tipo: 'vitrine' });
      document.getElementById('dalet-workspace')?.scrollTo({ top: 0 });
      return;
    }
    onNavigateModule('biblioteca-biblica', destinoDaAba(nova));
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

  // Visual revista digital em toda a Biblioteca (Minha Biblioteca em
  // 20 dez 2026; Ler e Livros da Bíblia em 21 dez 2026, mesmo
  // modelo): barra escura de sumário com as mesmas abas, cabeçalho
  // editorial e imagem da casa de cada assunto — no Ler, a imagem é
  // a estante pintada do próprio bloco, sem duplicar no cabeçalho.
  // Nenhuma função, destino ou dado muda.
  const minhaBiblioteca =
    aba === 'favoritos' || aba === 'minha-leitura' || aba === 'historico';
  // As abas Livros da Bíblia e Comentários trazem o próprio cabeçalho editorial
  // DALET | LIVROS (22 dez 2026); aqui ela não ganha manchete nem
  // faixa repetidas — só a barra de abas continua por cima.
  const tituloAtual =
    aba === 'minha-leitura'
      ? 'Minha leitura'
      : aba === 'favoritos'
        ? 'Favoritos'
        : aba === 'historico'
          ? 'Histórico'
          : 'DALET | BIBLIOTECA';
  const imagemRevista =
    aba === 'favoritos'
      ? imgRevistaFavoritos
      : aba === 'historico'
        ? imgRevistaHistorico
        : aba === 'minha-leitura'
          ? imgRevistaMinhaLeitura
          : undefined;

  return (
    <div
      className={`mx-auto w-full min-w-0 max-w-[1440px] space-y-6 px-4 py-3 sm:px-5 sm:py-4 lg:px-6 dalet-mb-revista${
        minhaBiblioteca ? '' : ' dalet-bib-revista'
      }`}
    >
      <header className="flex flex-col gap-4">
        {aba === 'livros' || aba === 'comentarios' ? null : (
          <CabecalhoRevistaMinhaBiblioteca
            selo={
              minhaBiblioteca
                ? 'Minha Biblioteca'
                : 'Revista eletrônica de estudos bíblicos'
            }
            titulo={tituloAtual}
            subtitulo={
              aba === 'ler'
                ? 'Clássicos da fé, sermões, notas, personagens, povos e cada livro da Bíblia — para ler e estudar, no seu ritmo.'
                : undefined
            }
            imagem={imagemRevista}
          />
        )}
        <nav
          aria-label="Seções da Biblioteca"
          className="mb-sumario order-first flex items-center gap-1 overflow-x-auto p-1.5"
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
      ) : aba === 'comentarios' ? (
        <ComentariosBibliotecaView
          key={JSON.stringify(pedidoComentarios)}
          props={props}
          pedidoInicial={pedidoComentarios}
        />
      ) : aba === 'favoritos' ? (
        <FavoritosView
          titulosLeitura={Object.fromEntries(
            (itens ?? []).map((item) => [item.id, item.titulo]),
          )}
          onAbrirLeitura={(itemId) => {
            const item = itens?.find((i) => i.id === itemId);
            if (item) abrirItem(item);
            else onNavigateModule('biblioteca-biblica', abrirItemBiblioteca(itemId));
          }}
          onNavigateModule={onNavigateModule}
        />
      ) : aba === 'minha-leitura' ? (
        <MinhaLeituraView
          onNavigateModule={onNavigateModule}
          leiturasBiblioteca={
            erroCatalogo ? (
              <section aria-label="Leituras da Biblioteca" className="space-y-3">
                <h3 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">Leituras da Biblioteca</h3>
                <p className="text-sm text-[var(--dalet-ink-muted)]">
                  Não foi possível abrir as prateleiras agora; sua posição na Bíblia, capítulos marcados e planos continuam aqui neste aparelho.
                </p>
                <button type="button" onClick={() => {
                  setErroCatalogo(false);
                  carregarCatalogoBiblioteca()
                    .then(setItens)
                    .catch(() => setErroCatalogo(true));
                }} className="min-h-[48px] cursor-pointer rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 text-sm font-semibold text-[var(--dalet-ink)]">
                  Tentar de novo
                </button>
              </section>
            ) : !itens ? (
              <section aria-label="Leituras da Biblioteca" className="space-y-3">
                <h3 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">Leituras da Biblioteca</h3>
                <p className="text-sm text-[var(--dalet-ink-muted)]">Abrindo as leituras da Biblioteca…</p>
              </section>
            ) : minhaLeitura.continuar.length === 0 && minhaLeitura.terminados.length === 0 ? (
              <section aria-label="Leituras da Biblioteca" className="space-y-3">
                <h3 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">Leituras da Biblioteca</h3>
                <EmptyState title="Sua leitura começa aqui" description="Quando você começar uma leitura nas prateleiras, ela aparece aqui para continuar de onde parou, guardada neste aparelho." actionLabel="Ver as prateleiras" onAction={() => trocarAba('ler')} />
              </section>
            ) : (
              <div className="min-w-0 space-y-8">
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
            )
          }
        />
      ) : aba === 'historico' ? (
        <HistoricoView
          titulosLeitura={Object.fromEntries(
            (itens ?? []).map((item) => [item.id, item.titulo]),
          )}
          onAbrirLeitura={(itemId) => {
            const item = itens?.find((i) => i.id === itemId);
            if (item) lerItem(item);
            else onNavigateModule('biblioteca-biblica', abrirItemBiblioteca(itemId));
          }}
          onNavigateModule={onNavigateModule}
        />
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
      ) : rota.tipo === 'colecao' ? (
        <BibliotecaColecaoView
          colecaoId={rota.colecaoId}
          filtroInicial={rota.filtroInicial}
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
