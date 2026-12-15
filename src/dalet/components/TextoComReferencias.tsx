/**
 * Texto corrido com referências bíblicas clicáveis no próprio lugar
 * da menção (pedido de Genildo, 15 dez 2026): nos comentários, toda
 * menção a livro + capítulo + versículo vira link onde está escrita,
 * em vez de link solto no fim do texto.
 *
 * - Mouse: passar por cima sinaliza (cor vinho da paleta, sublinhado
 *   e fundo dourado suave) e abre um popup pequeno com o trecho na
 *   ARC; clicar abre a passagem no Leitor.
 * - Teclado: o link é um botão focável; focar mostra a prévia,
 *   Enter/Espaço abre, Escape fecha a prévia.
 * - Celular (sem mouse): o primeiro toque mostra a prévia com o
 *   botão "Abrir no Leitor" dentro dela; tocar de novo no link (ou
 *   no botão da prévia) abre a passagem. Tocar fora fecha. Assim a
 *   prévia não rouba o toque de quem só quer ler, e ninguém é
 *   levado para outra tela sem querer.
 *
 * A prévia busca o trecho nas bases do app (ARC, pelo serviço de
 * texto bíblico, que já tem cache de capítulo) e guarda em memória
 * por referência. Sem rede/base, mostra estado honesto — nunca
 * inventa texto. O popup é posicionado junto ao link, preso à
 * largura da tela (sem rolagem horizontal), acima quando cabe e
 * abaixo quando não cabe.
 *
 * Componente único: página de comentários/Descobrir, painel do
 * Leitor (e Workspace, que reaproveita o painel) e leituras da
 * Biblioteca usam este mesmo componente, cada um passando o seu
 * destino de abertura.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  segmentarReferencias,
  type ReferenciaNoTexto,
} from '../core/referenciasNoTexto';
import { getBiblicalTextService } from '../services/biblicalTextService';

export interface TextoComReferenciasProps {
  text: string;
  /** Abre a passagem mencionada (destino de cada tela). */
  onOpenReference: (reference: ReferenciaNoTexto) => void;
}

/** Prévias já buscadas nesta sessão: chave -> texto ARC ou null. */
const previaCache = new Map<string, Promise<string | null>>();

function buscarPrevia(reference: ReferenciaNoTexto): Promise<string | null> {
  const chave = `${reference.bookId}:${reference.chapter}:${reference.verseStart}-${reference.verseEnd}`;
  const existente = previaCache.get(chave);
  if (existente) return existente;
  const promessa = (async () => {
    try {
      const fim = Math.min(reference.verseEnd, reference.verseStart + 2);
      const passagem = await getBiblicalTextService().getPassage(
        reference.bookId,
        reference.chapter,
        reference.verseStart,
        fim,
        'ARC',
      );
      const texto = passagem.verses
        .map((verse) => verse.text.trim())
        .filter(Boolean)
        .join(' ');
      return texto || null;
    } catch {
      return null;
    }
  })();
  previaCache.set(chave, promessa);
  return promessa;
}

interface PreviaAberta {
  reference: ReferenciaNoTexto;
  /** Posição do popup (fixed), já presa à tela. */
  left: number;
  top: number;
  abaixo: boolean;
  largura: number;
  texto: string | null | undefined; // undefined = consultando
  /** Aberta por toque: mostra o botão de abrir dentro do popup. */
  porToque: boolean;
}

const LARGURA_MAXIMA = 320;
const MARGEM = 8;

function posicionar(ancora: HTMLElement): Omit<PreviaAberta, 'reference' | 'texto' | 'porToque'> {
  const rect = ancora.getBoundingClientRect();
  const largura = Math.min(LARGURA_MAXIMA, window.innerWidth - MARGEM * 2);
  const left = Math.min(
    Math.max(MARGEM, rect.left),
    Math.max(MARGEM, window.innerWidth - largura - MARGEM),
  );
  // Acima do link quando há espaço; senão abaixo. A altura real do
  // popup varia com o trecho, então o modo "acima" ancora pela base.
  const abaixo = rect.top < 190;
  const top = abaixo ? rect.bottom + 6 : rect.top - 6;
  return { left, top, abaixo, largura };
}

function ReferenciaClicavel({
  reference,
  onOpenReference,
}: {
  reference: ReferenciaNoTexto;
  onOpenReference: (reference: ReferenciaNoTexto) => void;
}) {
  const [previa, setPrevia] = useState<PreviaAberta | null>(null);
  const botaoRef = useRef<HTMLButtonElement | null>(null);
  const popupRef = useRef<HTMLSpanElement | null>(null);
  const temporizador = useRef<number | null>(null);
  const ultimoPonteiro = useRef<string>('mouse');

  const fechar = () => {
    if (temporizador.current) window.clearTimeout(temporizador.current);
    temporizador.current = null;
    setPrevia(null);
  };

  const abrirPrevia = (porToque: boolean) => {
    const ancora = botaoRef.current;
    if (!ancora) return;
    setPrevia({
      reference,
      ...posicionar(ancora),
      texto: undefined,
      porToque,
    });
    buscarPrevia(reference).then((texto) => {
      setPrevia((atual) =>
        atual && atual.reference === reference ? { ...atual, texto } : atual,
      );
    });
  };

  // Fecha com Escape, toque/clique fora e rolagem da página (o popup
  // é fixed; rolar descolaria ele do link).
  useEffect(() => {
    if (!previa) return;
    const aoTeclar = (event: KeyboardEvent) => {
      if (event.key === 'Escape') fechar();
    };
    const aoTocarFora = (event: PointerEvent) => {
      const alvo = event.target as Node;
      if (
        !botaoRef.current?.contains(alvo) &&
        !popupRef.current?.contains(alvo)
      ) {
        fechar();
      }
    };
    const aoRolar = () => {
      if (!previa.porToque) fechar();
    };
    document.addEventListener('keydown', aoTeclar);
    document.addEventListener('pointerdown', aoTocarFora);
    window.addEventListener('scroll', aoRolar, { passive: true, capture: true });
    return () => {
      document.removeEventListener('keydown', aoTeclar);
      document.removeEventListener('pointerdown', aoTocarFora);
      window.removeEventListener('scroll', aoRolar, { capture: true });
    };
    // fechar é estável o bastante para este efeito.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [previa !== null, previa?.porToque]);

  return (
    <>
      <button
        ref={botaoRef}
        type="button"
        aria-label={`Abrir ${reference.canonical} no Leitor`}
        onPointerDown={(event) => {
          ultimoPonteiro.current = event.pointerType;
        }}
        onMouseEnter={() => {
          temporizador.current = window.setTimeout(() => abrirPrevia(false), 250);
        }}
        onMouseLeave={fechar}
        onFocus={() => abrirPrevia(false)}
        onBlur={(event) => {
          if (!popupRef.current?.contains(event.relatedTarget as Node)) fechar();
        }}
        onClick={() => {
          // Celular: primeiro toque só mostra a prévia; o segundo
          // toque no link abre. Mouse/teclado abrem direto.
          if (ultimoPonteiro.current === 'touch' && !previa?.porToque) {
            abrirPrevia(true);
            return;
          }
          fechar();
          onOpenReference(reference);
        }}
        className="inline cursor-pointer rounded-sm px-0.5 font-semibold text-[var(--dalet-wine)] underline decoration-dotted decoration-[var(--dalet-gold-600)] underline-offset-2 transition-colors hover:bg-[var(--dalet-gold-100)] hover:decoration-solid focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
      >
        {reference.label}
      </button>
      {previa ? (
        <span
          ref={popupRef}
          role="tooltip"
          onMouseEnter={() => {
            if (temporizador.current) window.clearTimeout(temporizador.current);
          }}
          onMouseLeave={() => {
            if (!previa.porToque) fechar();
          }}
          className="fixed z-50 block rounded-xl border border-[var(--dalet-border-strong)] bg-[var(--dalet-surface)] p-3 text-left shadow-lg"
          style={{
            left: previa.left,
            top: previa.top,
            width: previa.largura,
            transform: previa.abaixo ? undefined : 'translateY(-100%)',
          }}
        >
          <span className="block text-xs font-bold uppercase tracking-[0.08em] text-[var(--dalet-gold-700)]">
            {reference.canonical} · ARC
          </span>
          <span className="mt-1 block text-sm leading-relaxed text-[var(--dalet-ink)]">
            {previa.texto === undefined
              ? 'Consultando a base…'
              : previa.texto
                ? `“${previa.texto}”${reference.verseEnd > reference.verseStart + 2 ? ' …' : ''}`
                : 'Não consegui carregar a prévia agora.'}
          </span>
          {previa.porToque ? (
            <button
              type="button"
              onClick={() => {
                fechar();
                onOpenReference(reference);
              }}
              className="mt-2 inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-full bg-[var(--dalet-olive-900)] px-4 text-sm font-semibold text-[var(--dalet-ivory)]"
            >
              Abrir {reference.canonical} no Leitor
            </button>
          ) : (
            <span className="mt-1 block text-xs text-[var(--dalet-ink-subtle)]">
              Clique para abrir no Leitor.
            </span>
          )}
        </span>
      ) : null}
    </>
  );
}

export function TextoComReferencias({ text, onOpenReference }: TextoComReferenciasProps) {
  const segmentos = useMemo(() => segmentarReferencias(text), [text]);
  return (
    <>
      {segmentos.map((segmento, indice) =>
        segmento.type === 'text' ? (
          <span key={indice}>{segmento.text}</span>
        ) : (
          <ReferenciaClicavel
            key={indice}
            reference={segmento.reference}
            onOpenReference={onOpenReference}
          />
        ),
      )}
    </>
  );
}
