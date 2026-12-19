import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { getBiblicalTextService } from '../services/biblicalTextService';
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

function lerFixadaSalva(): boolean {
  try {
    return window.localStorage.getItem(CHAVE_FIXADA) === 'direita';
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
  onIrTextoCompleto: () => void;
}) {
  const [fixada, setFixada] = useState<boolean>(() => lerFixadaSalva());
  const [posicao, setPosicao] = useState<{ x: number; y: number } | null>(null);
  const [texto, setTexto] = useState<EstadoTexto>({ estado: 'carregando' });
  const [tentativa, setTentativa] = useState(0);
  const [elementoTelaCheia, setElementoTelaCheia] = useState<Element | null>(
    () => document.fullscreenElement,
  );
  const arrastoRef = useRef<{ dx: number; dy: number } | null>(null);
  const janelaRef = useRef<HTMLDivElement | null>(null);

  const rotulo = `${referencia.bookName} ${referencia.chapter}:${referencia.verse}`;

  // Texto do versículo na edição que ele usa no Leitor (ARC/CVC
  // salva na posição de leitura), pela mesma fonte do Leitor.
  useEffect(() => {
    let cancelado = false;
    setTexto({ estado: 'carregando' });
    const edicao = loadReaderPosition().translationId;
    getBiblicalTextService()
      .getVerse(referencia.bookId, referencia.chapter, referencia.verse, edicao)
      .then((versiculo) => {
        if (cancelado) return;
        if (!versiculo || !versiculo.text.trim()) {
          setTexto({
            estado: 'erro',
            mensagem: `O texto de ${rotulo} não veio agora. Toque em tentar de novo ou abra o texto completo.`,
          });
          return;
        }
        setTexto({ estado: 'pronto', texto: versiculo.text.trim(), edicao });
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
  }, [referencia.bookId, referencia.chapter, referencia.verse, rotulo, tentativa]);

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
        width: 'min(420px, 94vw)',
        maxHeight: 'min(70dvh, 560px)',
      }
    : {
        right: '12px',
        bottom: '12px',
        width: 'min(420px, 94vw)',
        maxHeight: 'min(70dvh, 560px)',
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
            'fixed inset-x-2 bottom-2 z-[140] flex max-h-[55dvh] flex-col overflow-hidden rounded-3xl border border-[#D8DFCE] bg-white shadow-2xl sm:inset-x-auto sm:bottom-0 sm:right-0 sm:top-0 sm:max-h-none sm:w-[380px] sm:rounded-none sm:border-y-0 sm:border-r-0'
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
            <p className="truncate text-xs text-amber-100/80">
              A partir de {referencia.elementName}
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
            onClick={onIrTextoCompleto}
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
              <span className="mr-1 font-bold text-emerald-800">{referencia.verse}</span>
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
