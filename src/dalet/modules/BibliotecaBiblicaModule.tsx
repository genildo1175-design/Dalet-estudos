import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  BibliotecaCapa,
  rotuloTemposItem,
} from '../biblioteca/BibliotecaCapa';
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
import { useModoApp } from '../core/modoApp';
import { EVENTO_COPIA_IMPORTADA } from '../minha-biblioteca/eventoCopiaImportada';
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
 * Corte de peso, lote 2 (29 dez 2026): a casca (cabeçalho, abas,
 * destinos, progresso e retorno) carrega com o módulo; cada vista
 * — Ler, prateleira, ficha, leitura, Livros da Bíblia,
 * Comentários, Minha leitura, Favoritos e Histórico — só carrega
 * quando é acionada. Nenhuma vista muda de visual, função,
 * persistência ou retorno: são os mesmos componentes, com as
 * mesmas propriedades, montados no mesmo lugar. Os dados pesados
 * seguem onde já estavam: classicCommentary só entra ao abrir
 * Comentários no Modo Estudo e o texto completo de cada clássico
 * (ex.: Murray) só ao abrir aquela leitura.
 */
const BibliotecaLerView = lazy(() =>
  import('../biblioteca/BibliotecaLerView').then((m) => ({
    default: m.BibliotecaLerView,
  })),
);
const BibliotecaColecaoView = lazy(() =>
  import('../biblioteca/BibliotecaColecaoView').then((m) => ({
    default: m.BibliotecaColecaoView,
  })),
);
const BibliotecaItemView = lazy(() =>
  import('../biblioteca/BibliotecaColecaoView').then((m) => ({
    default: m.BibliotecaItemView,
  })),
);
const BibliotecaLeituraView = lazy(() =>
  import('../biblioteca/BibliotecaLeituraView').then((m) => ({
    default: m.BibliotecaLeituraView,
  })),
);
const LivrosBibliaView = lazy(() =>
  import('../biblioteca/LivrosBibliaView').then((m) => ({
    default: m.LivrosBibliaView,
  })),
);
const ComentariosBibliotecaView = lazy(() =>
  import('../biblioteca/ComentariosBibliotecaView').then((m) => ({
    default: m.ComentariosBibliotecaView,
  })),
);
const MinhaLeituraView = lazy(() =>
  import('../minha-biblioteca/MinhaLeituraView').then((m) => ({
    default: m.MinhaLeituraView,
  })),
);
const FavoritosView = lazy(() =>
  import('../minha-biblioteca/FavoritosView').then((m) => ({
    default: m.FavoritosView,
  })),
);
const TextosAntigosView = lazy(() =>
  import('../biblioteca/TextosAntigosView').then((m) => ({
    default: m.TextosAntigosView,
  })),
);
const HistoricoView = lazy(() =>
  import('../minha-biblioteca/HistoricoView').then((m) => ({
    default: m.HistoricoView,
  })),
);

// Catálogo e adaptadores de leitura também só entram quando uma
// aba que os usa é acionada (Livros da Bíblia e Comentários não
// pagam esse peso ao abrir direto nelas).
function carregarCatalogoBiblioteca() {
  return import('../biblioteca/bibliotecaCatalogo').then((m) =>
    m.carregarCatalogoBiblioteca(),
  );
}
function carregarLeituraBiblioteca(item: BibliotecaItem) {
  return import('../biblioteca/bibliotecaAdaptadores').then((m) =>
    m.carregarLeituraBiblioteca(item),
  );
}

function CarregandoVista() {
  return (
    <LoadingState title="Abrindo a Biblioteca" description="Carregando…" />
  );
}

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
  | 'historico'
  | 'textos-antigos';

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
  { id: 'textos-antigos', rotulo: 'Textos antigos' },
];

export default function BibliotecaBiblicaModule(props: DaletModuleProps) {
  const { onNavigateModule, onSelectTool, initialDestino, destinoRequestNonce } =
    props;
  const { modo } = useModoApp();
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
    if (aba === 'livros' || aba === 'comentarios' || aba === 'textos-antigos' || itens) return;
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
    } else if (initialDestino.tipo === 'leitura' && initialDestino.colecao === 'textos-antigos') {
      setAba('textos-antigos');
      setRota({ tipo: 'vitrine' });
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
      case 'textos-antigos':
        return abrirLeitura('textos-antigos');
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
              aba === 'ler' || aba === 'textos-antigos'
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
          {ABAS.filter((a) => a.id !== 'textos-antigos' || modo === 'estudo').map((itemAba) => {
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

      {aba === 'textos-antigos' && modo === 'estudo' ? (
        <Suspense fallback={<CarregandoVista />}>
          <TextosAntigosView onAbrirReferencia={abrirReferencia} />
        </Suspense>
      ) : aba === 'livros' ? (
        <Suspense fallback={<CarregandoVista />}>
          <LivrosBibliaView {...props} />
        </Suspense>
      ) : aba === 'comentarios' ? (
        <Suspense fallback={<CarregandoVista />}>
          <ComentariosBibliotecaView
            key={JSON.stringify(pedidoComentarios)}
            props={props}
            pedidoInicial={pedidoComentarios}
          />
        </Suspense>
      ) : aba === 'favoritos' ? (
        <Suspense fallback={<CarregandoVista />}>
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
        </Suspense>
      ) : aba === 'minha-leitura' ? (
        <Suspense fallback={<CarregandoVista />}>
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
        </Suspense>
      ) : aba === 'historico' ? (
        <Suspense fallback={<CarregandoVista />}>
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
        </Suspense>
      ) : erroCatalogo ? (
        <EmptyState
          title="Não foi possível abrir as prateleiras"
          description="Não foi possível carregar a Biblioteca. Tente de novo."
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
          description="Carregando…"
        />
      ) : rota.tipo === 'colecao' ? (
        <Suspense fallback={<CarregandoVista />}>
        <BibliotecaColecaoView
          colecaoId={rota.colecaoId}
          filtroInicial={rota.filtroInicial}
          itens={itens}
          onVoltar={() => setRota({ tipo: 'vitrine' })}
          onAbrirItem={abrirItem}
        />
        </Suspense>
      ) : rota.tipo === 'item' ? (
        <Suspense fallback={<CarregandoVista />}>
        <BibliotecaItemView
          item={rota.item}
          progresso={progresso}
          partesTitulos={partesDoItem}
          onVoltar={() => setRota(rota.de)}
          onLer={lerItem}
          onAlternarFavorito={aoAlternarFavorito}
        />
        </Suspense>
      ) : rota.tipo === 'leitura' ? (
        <Suspense fallback={<CarregandoVista />}>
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
        </Suspense>
      ) : (
        <Suspense fallback={<CarregandoVista />}>
          <BibliotecaLerView
            itens={itens}
            progresso={progresso}
            onAbrirColecao={abrirColecao}
            onAbrirItem={abrirItem}
            onContinuarItem={lerItem}
          />
        </Suspense>
      )}
    </div>
  );
}
