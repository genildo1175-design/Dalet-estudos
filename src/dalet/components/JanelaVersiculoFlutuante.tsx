import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  BIBLE_TRANSLATIONS,
  getBiblicalTextService,
  type BibleTranslationId,
} from '../services/biblicalTextService';
import { BIBLICAL_BOOKS } from '../core/biblicalBooks';
import { loadReaderPosition } from '../services/readerPersistenceService';
import { DaletIcon } from '../ui/DaletIcons';

/**
 * Janela flutuante do versículo (pedido de Genildo, 18 dez 2026,
 * 23:44): clicar no link do texto bíblico não sai da página — abre
 * esta janela sobre ela com o texto do versículo, arrastável pelo
 * título como a janela flutuante do assunto da Linha do Tempo.
 * No topo, só símbolos como nas outras janelas flutuantes
 * (pedido de Genildo, 18 dez 2026, 23:52): janelinha/painel para
 * fixar na direita ou soltar, tela cheia para ir ao texto
 * completo no Leitor e fechar. Sem texto visível nos botões;
 * o nome fica no rótulo acessível. A escolha de fixar persiste
 * como ele deixar.
 *
 * Lote 1 de Genealogias (19 dez 2026): tradução ARC/CVC
 * escolhível, versículo anterior/próximo atravessando capítulo
 * e livro, copiar e expandir para leitura maior — uma vez só
 * para as duas revistas, símbolos sem texto sujando o topo.
 * No celular, fixar na direita vira faixa inferior contida, sem
 * corte nem rolagem horizontal. Dentro da tela cheia da animação,
 * a janela entra no elemento em tela cheia por portal, senão o
 * navegador a esconderia atrás da cena.
 */

export interface ReferenciaJanelaVersiculo {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  /** De onde a referência foi tocada (peça, assunto, período). */
  elementName: string;
}

const CHAVE_FIXADA = 'dalet_janela_versiculo_fixada_v1';
const CHAVE_TRADUCAO = 'dalet_janela_versiculo_traducao_v1';
const CHAVE_EXPANDIDA = 'dalet_janela_versiculo_expandida_v1';

function lerFixadaSalva(): boolean {
  try {
    return window.localStorage.getItem(CHAVE_FIXADA) === 'direita';
  } catch {
    return false;
  }
}

function lerTraducaoSalva(): BibleTranslationId {
  try {
    const salva = window.localStorage.getItem(CHAVE_TRADUCAO);
    if (salva === 'ARC' || salva === 'CVC') return salva;
  } catch {
    /* usa a edição do Leitor abaixo */
  }
  return loadReaderPosition().translationId;
}

function lerExpandidaSalva(): boolean {
  try {
    return window.localStorage.getItem(CHAVE_EXPANDIDA) === 'expandida';
  } catch {
    return false;
  }
}

type EstadoTexto =
  | { estado: 'carregando' }
  | { estado: 'pronto'; texto: string; edicao: string }
  | { estado: 'erro'; mensagem: string };

export function JanelaVersiculoFlutuante({
  referencia,
  onFechar,
  onIrTextoCompleto,
}: {
  referencia: ReferenciaJanelaVersiculo;
  onFechar: () => void;
  onIrTextoCompleto: (
    referencia: ReferenciaJanelaVersiculo,
    traducao: BibleTranslationId,
  ) => void;
}) {
  const [atual, setAtual] = useState<ReferenciaJanelaVersiculo>(referencia);
  const [traducao, setTraducao] = useState<BibleTranslationId>(() =>
    lerTraducaoSalva(),
  );
  const [expandida, setExpandida] = useState<boolean>(() =>
    lerExpandidaSalva(),
  );
  const [copiado, setCopiado] = useState(false);
  const [versiculosCapitulo, setVersiculosCapitulo] = useState<number[]>([]);
  const [fixada, setFixada] = useState<boolean>(() => lerFixadaSalva());
  const [posicao, setPosicao] = useState<{ x: number; y: number } | null>(null);
  const [texto, setTexto] = useState<EstadoTexto>({ estado: 'carregando' });
  const [tentativa, setTentativa] = useState(0);
  const [elementoTelaCheia, setElementoTelaCheia] = useState<Element | null>(
    () => document.fullscreenElement,
  );
  const arrastoRef = useRef<{ dx: number; dy: number } | null>(null);
  const janelaRef = useRef<HTMLDivElement | null>(null);

  const rotulo = `${atual.bookName} ${atual.chapter}:${atual.verse}`;

  useEffect(() => {
    setAtual(referencia);
    setCopiado(false);
  }, [referencia]);

  // Texto do versículo na tradução escolhida na janela; sem
  // escolha salva, na edição que ele usa no Leitor (ARC/CVC),
  // pela mesma fonte do Leitor. O capítulo inteiro vem junto
  // para anterior/próximo saberem onde o capítulo termina.
  useEffect(() => {
    let cancelado = false;
    setTexto({ estado: 'carregando' });
    setCopiado(false);
    getBiblicalTextService()
      .getChapterVerses(atual.bookId, atual.chapter, traducao)
      .then((capitulo) => {
        if (cancelado) return;
        setVersiculosCapitulo(
          capitulo.verses.map((versiculo) => versiculo.verseNumber),
        );
        const versiculo = capitulo.verses.find(
          (item) => item.verseNumber === atual.verse,
        );
        if (!versiculo || !versiculo.text.trim()) {
          setTexto({
            estado: 'erro',
            mensagem: `O texto de ${rotulo} não veio agora. Toque em tentar de novo ou abra o texto completo.`,
          });
          return;
        }
        setTexto({
          estado: 'pronto',
          texto: versiculo.text.trim(),
          edicao: traducao,
        });
      })
      .catch(() => {
        if (cancelado) return;
        setTexto({
          estado: 'erro',
          mensagem: `Não foi possível carregar ${rotulo} agora. Verifique a conexão e tente de novo.`,
        });
      });
    return () => {
      cancelado = true;
    };
  }, [atual.bookId, atual.chapter, atual.verse, rotulo, traducao, tentativa]);

  // A janela acompanha a tela cheia: dentro dela, o portal vai para
  // o elemento em tela cheia; saindo, volta para a página.
  useEffect(() => {
    const aoMudar = () => setElementoTelaCheia(document.fullscreenElement);
    document.addEventListener('fullscreenchange', aoMudar);
    return () => document.removeEventListener('fullscreenchange', aoMudar);
  }, []);

  useEffect(() => {
    const aoTeclar = (tecla: KeyboardEvent) => {
      if (tecla.key === 'Escape') onFechar();
    };
    document.addEventListener('keydown', aoTeclar);
    return () => document.removeEventListener('keydown', aoTeclar);
  }, [onFechar]);

  const alternarFixada = useCallback(() => {
    setFixada((atual) => {
      const nova = !atual;
      try {
        window.localStorage.setItem(CHAVE_FIXADA, nova ? 'direita' : 'flutuante');
      } catch {
        // Armazenamento restrito: a escolha vale nesta sessão.
      }
      return nova;
    });
    setPosicao(null);
  }, []);

  const escolherTraducao = (nova: BibleTranslationId) => {
    setTraducao(nova);
    try {
      window.localStorage.setItem(CHAVE_TRADUCAO, nova);
    } catch {
      /* a escolha vale nesta sessão */
    }
  };

  const alternarExpandida = () => {
    setExpandida((atualExpandida) => {
      const nova = !atualExpandida;
      try {
        window.localStorage.setItem(
          CHAVE_EXPANDIDA,
          nova ? 'expandida' : 'normal',
        );
      } catch {
        /* a escolha vale nesta sessão */
      }
      return nova;
    });
    setPosicao(null);
  };

  const livroAtual = BIBLICAL_BOOKS.find((livro) => livro.id === atual.bookId);
  const indiceLivro = livroAtual ? BIBLICAL_BOOKS.indexOf(livroAtual) : -1;
  const podeAnterior = Boolean(
    livroAtual &&
      (atual.verse > 1 || atual.chapter > 1 || indiceLivro > 0),
  );
  const ultimoVersiculo = versiculosCapitulo.length
    ? Math.max(...versiculosCapitulo)
    : null;
  const podeProximo = Boolean(
    livroAtual &&
      (ultimoVersiculo === null ||
        atual.verse < ultimoVersiculo ||
        atual.chapter < livroAtual.chapters ||
        indiceLivro < BIBLICAL_BOOKS.length - 1),
  );

  const irVersiculoVizinho = async (direcao: -1 | 1) => {
    if (!livroAtual) return;
    const vizinhoNoCapitulo = atual.verse + direcao;
    if (
      vizinhoNoCapitulo >= 1 &&
      (ultimoVersiculo === null || vizinhoNoCapitulo <= ultimoVersiculo)
    ) {
      setAtual({ ...atual, verse: vizinhoNoCapitulo });
      return;
    }
    const capituloVizinho = atual.chapter + direcao;
    if (capituloVizinho >= 1 && capituloVizinho <= livroAtual.chapters) {
      if (direcao === 1) {
        setAtual({ ...atual, chapter: capituloVizinho, verse: 1 });
      } else {
        try {
          const capitulo = await getBiblicalTextService().getChapterVerses(
            atual.bookId,
            capituloVizinho,
            traducao,
          );
          const ultimo = Math.max(
            ...capitulo.verses.map((versiculo) => versiculo.verseNumber),
          );
          setAtual({ ...atual, chapter: capituloVizinho, verse: ultimo });
        } catch {
          setTexto({
            estado: 'erro',
            mensagem: 'Não foi possível abrir o versículo anterior agora.',
          });
        }
      }
      return;
    }
    const livroVizinho = BIBLICAL_BOOKS[indiceLivro + direcao];
    if (!livroVizinho) return;
    if (direcao === 1) {
      setAtual({
        ...atual,
        bookId: livroVizinho.id,
        bookName: livroVizinho.name,
        chapter: 1,
        verse: 1,
      });
    } else {
      try {
        const capitulo = await getBiblicalTextService().getChapterVerses(
          livroVizinho.id,
          livroVizinho.chapters,
          traducao,
        );
        const ultimo = Math.max(
          ...capitulo.verses.map((versiculo) => versiculo.verseNumber),
        );
        setAtual({
          ...atual,
          bookId: livroVizinho.id,
          bookName: livroVizinho.name,
          chapter: livroVizinho.chapters,
          verse: ultimo,
        });
      } catch {
        setTexto({
          estado: 'erro',
          mensagem: 'Não foi possível abrir o versículo anterior agora.',
        });
      }
    }
  };

  const copiarTexto = async () => {
    if (texto.estado !== 'pronto') return;
    const completo = `${rotulo} (${traducao})\n${texto.texto}`;
    try {
      await navigator.clipboard.writeText(completo);
    } catch {
      const area = document.createElement('textarea');
      area.value = completo;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      area.remove();
    }
    setCopiado(true);
  };

  // Arrastar pelo título (dedo ou mouse), só flutuando; botões da
  // barra não arrastam. Mesmo padrão da janela do assunto.
  const iniciarArrasto = (inicio: React.PointerEvent) => {
    if (fixada) return;
    if ((inicio.target as HTMLElement).closest('button')) return;
    const janela = janelaRef.current;
    if (!janela) return;
    const caixa = janela.getBoundingClientRect();
    arrastoRef.current = { dx: inicio.clientX - caixa.left, dy: inicio.clientY - caixa.top };
    setPosicao({ x: caixa.left, y: caixa.top });
    (inicio.currentTarget as HTMLElement).setPointerCapture(inicio.pointerId);
  };
  const moverArrasto = (movimento: React.PointerEvent) => {
    const arrasto = arrastoRef.current;
    const janela = janelaRef.current;
    if (!arrasto || !janela) return;
    const largura = janela.offsetWidth;
    const x = Math.min(
      Math.max(movimento.clientX - arrasto.dx, -largura + 96),
      window.innerWidth - 96,
    );
    const y = Math.min(Math.max(movimento.clientY - arrasto.dy, 0), window.innerHeight - 64);
    setPosicao({ x, y });
  };
  const terminarArrasto = () => {
    arrastoRef.current = null;
  };

  const estiloFlutuante: React.CSSProperties = posicao
    ? {
        left: posicao.x,
        top: posicao.y,
        width: expandida ? 'min(760px, 96vw)' : 'min(420px, 94vw)',
        maxHeight: expandida ? '92dvh' : 'min(70dvh, 560px)',
      }
    : {
        right: '12px',
        bottom: '12px',
        width: expandida ? 'min(760px, 96vw)' : 'min(420px, 94vw)',
        maxHeight: expandida ? '92dvh' : 'min(70dvh, 560px)',
      };

  const janela = (
    <div
      ref={janelaRef}
      role="dialog"
      aria-label={`Versículo ${rotulo}`}
      className={
        fixada
          ? // Fixa na direita: painel lateral na web; no celular,
            // faixa inferior contida. A página continua utilizável.
            expandida
            ? 'fixed inset-x-2 bottom-2 z-[140] flex max-h-[86dvh] flex-col overflow-hidden rounded-3xl border border-[#D8DFCE] bg-white shadow-2xl sm:inset-x-auto sm:bottom-0 sm:right-0 sm:top-0 sm:max-h-none sm:w-[560px] sm:rounded-none sm:border-y-0 sm:border-r-0'
            : 'fixed inset-x-2 bottom-2 z-[140] flex max-h-[55dvh] flex-col overflow-hidden rounded-3xl border border-[#D8DFCE] bg-white shadow-2xl sm:inset-x-auto sm:bottom-0 sm:right-0 sm:top-0 sm:max-h-none sm:w-[380px] sm:rounded-none sm:border-y-0 sm:border-r-0'
          : 'fixed z-[140] flex flex-col overflow-hidden rounded-3xl border border-[#D8DFCE] bg-white shadow-2xl'
      }
      style={fixada ? undefined : estiloFlutuante}
    >
      <div
        className={`shrink-0 select-none bg-[#2C3B24] px-4 py-2 ${fixada ? '' : 'cursor-move touch-none'}`}
        onPointerDown={iniciarArrasto}
        onPointerMove={moverArrasto}
        onPointerUp={terminarArrasto}
        onPointerCancel={terminarArrasto}
      >
        <div className="flex items-center gap-1">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-amber-100">{rotulo}</p>
            <p className="break-words text-xs leading-snug text-amber-100/80">
              A partir de {atual.elementName}
            </p>
          </div>
          <button
            type="button"
            aria-label={fixada ? 'Desafixar janela' : 'Fixar janela na direita'}
            aria-pressed={fixada}
            title={fixada ? 'Desafixar janela' : 'Fixar janela na direita'}
            onClick={alternarFixada}
            className={`flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200 ${
              fixada
                ? 'bg-amber-100 text-[#2C3B24] ring-1 ring-amber-300'
                : 'text-amber-100 hover:bg-white/10'
            }`}
          >
            <DaletIcon name={fixada ? 'window-popup' : 'window-drawer'} size={19} />
          </button>
          <button
            type="button"
            aria-label="Ir ao texto completo"
            title="Ir ao texto completo"
            onClick={() => onIrTextoCompleto(atual, traducao)}
            className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full text-amber-100 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
          >
            <DaletIcon name="fullscreen" size={18} />
          </button>
          <button
            type="button"
            aria-label="Fechar janela do versículo"
            title="Fechar"
            onClick={onFechar}
            className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full text-amber-100 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
          >
            <DaletIcon name="close" size={19} />
          </button>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1 border-b border-stone-200 bg-[#FAF7EE] px-2 py-1">
        <div
          role="group"
          aria-label="Tradução bíblica"
          className="flex rounded-full border border-stone-300 bg-white p-0.5"
        >
          {BIBLE_TRANSLATIONS.map((opcao) => (
            <button
              key={opcao.id}
              type="button"
              aria-pressed={traducao === opcao.id}
              title={opcao.name}
              onClick={() => escolherTraducao(opcao.id)}
              className={`min-h-[40px] rounded-full px-3 text-xs font-bold cursor-pointer ${
                traducao === opcao.id
                  ? 'bg-[#2C3B24] text-amber-100'
                  : 'text-stone-700 hover:bg-stone-100'
              }`}
            >
              {opcao.shortLabel}
            </button>
          ))}
        </div>
        <span className="flex-1" />
        <button
          type="button"
          disabled={!podeAnterior}
          onClick={() => void irVersiculoVizinho(-1)}
          aria-label="Versículo anterior"
          title="Versículo anterior"
          className="flex h-[44px] w-[44px] items-center justify-center rounded-full text-stone-800 hover:bg-stone-200/70 disabled:opacity-35 cursor-pointer disabled:cursor-default"
        >
          <DaletIcon name="chevron-left" size={20} />
        </button>
        <button
          type="button"
          disabled={!podeProximo}
          onClick={() => void irVersiculoVizinho(1)}
          aria-label="Próximo versículo"
          title="Próximo versículo"
          className="flex h-[44px] w-[44px] items-center justify-center rounded-full text-stone-800 hover:bg-stone-200/70 disabled:opacity-35 cursor-pointer disabled:cursor-default"
        >
          <DaletIcon name="chevron-right" size={20} />
        </button>
        <button
          type="button"
          disabled={texto.estado !== 'pronto'}
          onClick={() => void copiarTexto()}
          aria-label={copiado ? 'Texto copiado' : 'Copiar o texto do versículo'}
          title={copiado ? 'Copiado' : 'Copiar'}
          className="flex h-[44px] w-[44px] items-center justify-center rounded-full text-stone-800 hover:bg-stone-200/70 disabled:opacity-35 cursor-pointer disabled:cursor-default"
        >
          <DaletIcon name={copiado ? 'check' : 'copy'} size={18} />
        </button>
        <button
          type="button"
          aria-pressed={expandida}
          onClick={alternarExpandida}
          aria-label={expandida ? 'Reduzir janela para leitura normal' : 'Expandir janela para leitura maior'}
          title={expandida ? 'Reduzir janela' : 'Expandir janela'}
          className="flex h-[44px] w-[44px] items-center justify-center rounded-full text-stone-800 hover:bg-stone-200/70 cursor-pointer"
        >
          <DaletIcon name={expandida ? 'restore-window' : 'chevrons-up'} size={19} />
        </button>
        <span aria-live="polite" className="sr-only">
          {copiado ? 'Texto copiado.' : ''}
        </span>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-4 py-3">
        {texto.estado === 'carregando' ? (
          <p className="text-sm font-medium text-stone-600" role="status">
            Carregando o texto de {rotulo}…
          </p>
        ) : texto.estado === 'erro' ? (
          <div role="alert">
            <p className="text-sm font-medium text-red-900">{texto.mensagem}</p>
            <button
              type="button"
              onClick={() => setTentativa((valor) => valor + 1)}
              className="mt-2 min-h-[44px] rounded-full border border-stone-300 bg-white px-4 text-sm font-bold text-stone-800"
            >
              Tentar de novo
            </button>
          </div>
        ) : (
          <>
            <p className="text-base leading-relaxed text-stone-900">
              <span className="mr-1 font-bold text-emerald-800">{atual.verse}</span>
              {texto.texto}
            </p>
            <p className="mt-2 text-xs font-bold uppercase tracking-wide text-stone-500">
              {texto.edicao}
            </p>
          </>
        )}
      </div>
    </div>
  );

  return createPortal(janela, elementoTelaCheia ?? document.body);
}
