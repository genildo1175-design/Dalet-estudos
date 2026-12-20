import { useCallback, useEffect, useRef, useState } from 'react';
import { ERAS } from './dados';
import { focoDoEvento, imagemDoEvento } from './imagens';
import { rotuloDataEvento } from './motor';
import type { EventoTempo, ReferenciaBiblica, RespostaPesquisaIa } from './contracts';

/**
 * O assunto aberto da Linha do Tempo (pedido de Genildo, 18 dez
 * 2026): ao clicar no card enxuto da perspectiva — ou num ponto do
 * mapa, ou num item da lista — o assunto abre com a imagem e todo o
 * conteúdo, sem truncar, em três modos que o usuário alterna por
 * botões claros e cuja escolha persiste como ele deixou:
 *
 * - popup: janela dentro da tela, sobre a linha, rolagem interna;
 * - tela cheia: página de revista no padrão do DALET | OS TEMPOS
 *   DE DEUS (pedido de Genildo, 19 dez 2026): barra escura
 *   arredondada com os modos e o fechar, cabeçalho com linha fina,
 *   selo dourado, título serifado grande e subtítulo com era e
 *   data, a imagem do evento inteira na largura ampla (sem
 *   laterais desfocadas e sem cortar cabeça) e a ficha em card
 *   largo, com rótulos dourados e texto de leitura confortável;
 * - janela flutuante: janela sobre a tela, arrastável pelo título,
 *   redimensionável pela quina e minimizável, sem perder a linha
 *   atrás.
 *
 * Fechar devolve à linha no mesmo ponto. Toques de pelo menos 44px.
 */
export type ModoAssunto = 'popup' | 'enciclopedia' | 'flutuante';

const CHAVE_MODO_ASSUNTO = 'dalet-linha-tempo-assunto-modo-v1';

function lerModoSalvo(): ModoAssunto {
  try {
    const salvo = window.localStorage.getItem(CHAVE_MODO_ASSUNTO);
    return salvo === 'enciclopedia' || salvo === 'flutuante' ? salvo : 'popup';
  } catch {
    return 'popup';
  }
}

export interface AssuntoEventoTempoProps {
  evento: EventoTempo;
  onAbrirVersiculo: (referencia: ReferenciaBiblica, tituloEvento: string) => void;
  /** Mostra "Ver no mapa" quando o evento tem lugar ou rota. */
  onVerMapa?: () => void;
  /** Pesquisa por IA do assunto (ponte do hospedeiro). */
  onPesquisarIa?: (evento: EventoTempo) => Promise<RespostaPesquisaIa>;
  onFechar: () => void;
}

const ROTULOS_MODO: Array<[ModoAssunto, string]> = [
  ['popup', 'Popup'],
  ['enciclopedia', 'Tela cheia'],
  ['flutuante', 'Janela flutuante'],
];

export function AssuntoEventoTempo({
  evento,
  onAbrirVersiculo,
  onVerMapa,
  onPesquisarIa,
  onFechar,
}: AssuntoEventoTempoProps) {
  const [modo, setModo] = useState<ModoAssunto>(() => lerModoSalvo());
  const [minimizado, setMinimizado] = useState(false);
  const [posicao, setPosicao] = useState<{ x: number; y: number } | null>(null);
  const arrastoRef = useRef<{ dx: number; dy: number } | null>(null);
  const janelaRef = useRef<HTMLDivElement | null>(null);
  const era = ERAS.find((e) => e.id === evento.eraId);
  const cor = era?.cor ?? '#8a6d3b';

  const trocarModo = useCallback((novo: ModoAssunto) => {
    setModo(novo);
    setMinimizado(false);
    try {
      window.localStorage.setItem(CHAVE_MODO_ASSUNTO, novo);
    } catch {
      // Armazenamento restrito: o modo vale nesta sessão.
    }
  }, []);

  useEffect(() => {
    const aoTeclar = (tecla: KeyboardEvent) => {
      if (tecla.key === 'Escape') onFechar();
    };
    document.addEventListener('keydown', aoTeclar);
    return () => document.removeEventListener('keydown', aoTeclar);
  }, [onFechar]);

  // Janela flutuante: arrastar pelo título (dedo ou mouse), sem sair
  // da tela. Botões da barra não arrastam.
  const iniciarArrasto = (inicio: React.PointerEvent) => {
    if (modo !== 'flutuante') return;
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

  const barraModos = (
    <div
      className="flex shrink-0 flex-wrap items-center gap-1.5 border-b border-stone-200 bg-white/95 px-3 py-2"
      role="tablist"
      aria-label="Modo de leitura do assunto"
    >
      {ROTULOS_MODO.map(([id, rotulo]) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={modo === id}
          onClick={() => trocarModo(id)}
          className={`min-h-[44px] rounded-full px-3.5 text-sm font-bold ${
            modo === id
              ? 'bg-[#2C3B24] text-white'
              : 'border border-stone-300 bg-white text-stone-800'
          }`}
        >
          {rotulo}
        </button>
      ))}
      <span className="flex-1" />
      {modo === 'flutuante' ? (
        <button
          type="button"
          aria-label={minimizado ? 'Restaurar janela' : 'Minimizar janela'}
          onClick={() => setMinimizado(!minimizado)}
          className="flex h-[44px] w-[44px] items-center justify-center rounded-full border border-stone-300 bg-white text-lg font-bold text-stone-800"
        >
          {minimizado ? '▢' : '—'}
        </button>
      ) : null}
      <button
        type="button"
        aria-label="Fechar assunto"
        onClick={onFechar}
        className="flex h-[44px] w-[44px] items-center justify-center rounded-full bg-[#2C3B24] text-xl font-bold text-white"
      >
        ×
      </button>
    </div>
  );

  // Tela cheia em formato de revista: os mesmos controles (modos e
  // fechar, sem duplicar) dentro da barra escura arredondada do
  // padrão das revistas, fixa no topo da rolagem da página.
  const barraRevista = (
    <div
      className="sticky top-3 z-10 flex flex-wrap items-center gap-1.5 rounded-3xl border border-[#3A2E18] bg-[#14100A] px-2 py-1.5 shadow-lg"
      role="tablist"
      aria-label="Modo de leitura do assunto"
    >
      {ROTULOS_MODO.map(([id, rotulo]) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={modo === id}
          onClick={() => trocarModo(id)}
          className={`min-h-[44px] rounded-full border px-3.5 text-sm font-bold transition-colors cursor-pointer ${
            modo === id
              ? 'border-[#C69B3A] bg-[#C69B3A] text-[#14100A]'
              : 'border-[#C69B3A]/60 text-[#DFB85C] hover:bg-white/10'
          }`}
        >
          {rotulo}
        </button>
      ))}
      <span className="flex-1" />
      <button
        type="button"
        aria-label="Fechar assunto"
        onClick={onFechar}
        className="flex h-[44px] w-[44px] items-center justify-center rounded-full border border-[#C69B3A] bg-[#C69B3A] text-xl font-bold text-[#14100A] cursor-pointer"
      >
        ×
      </button>
    </div>
  );

  const conteudo = (
    <ConteudoAssunto
      evento={evento}
      cor={cor}
      tituloEra={era?.titulo ?? ''}
      enciclopedia={modo === 'enciclopedia'}
      onAbrirVersiculo={onAbrirVersiculo}
      onVerMapa={onVerMapa}
      onPesquisarIa={onPesquisarIa}
    />
  );

  if (modo === 'enciclopedia') {
    return (
      <div
        className="fixed inset-0 z-[130] flex flex-col bg-[#FBF7EC] dark:bg-[#14100A]"
        role="dialog"
        aria-modal="true"
        aria-label={`Assunto: ${evento.titulo}`}
      >
        <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
          <div className="mx-auto w-full max-w-[1440px] space-y-5 px-4 pb-6 pt-3 sm:px-5 sm:pt-4 lg:px-6">
            {barraRevista}
            {conteudo}
          </div>
        </div>
      </div>
    );
  }

  if (modo === 'flutuante') {
    return (
      <div
        ref={janelaRef}
        role="dialog"
        aria-label={`Assunto: ${evento.titulo}`}
        className="fixed z-[120] flex flex-col overflow-hidden rounded-3xl border border-[#D8DFCE] bg-white shadow-2xl"
        style={
          posicao
            ? {
                left: posicao.x,
                top: posicao.y,
                width: 'min(540px, 94vw)',
                height: minimizado ? 'auto' : 'min(74dvh, 720px)',
                resize: minimizado ? 'none' : 'both',
                minWidth: '280px',
                minHeight: minimizado ? undefined : '320px',
                maxWidth: '96vw',
                maxHeight: '92dvh',
              }
            : {
                right: '12px',
                bottom: '12px',
                width: 'min(540px, 94vw)',
                height: minimizado ? 'auto' : 'min(74dvh, 720px)',
                resize: minimizado ? 'none' : 'both',
                minWidth: '280px',
                minHeight: minimizado ? undefined : '320px',
                maxWidth: '96vw',
                maxHeight: '92dvh',
              }
        }
      >
        <div
          className="shrink-0 cursor-move touch-none select-none"
          onPointerDown={iniciarArrasto}
          onPointerMove={moverArrasto}
          onPointerUp={terminarArrasto}
          onPointerCancel={terminarArrasto}
        >
          <p className="truncate bg-[#2C3B24] px-4 py-2 text-sm font-bold text-amber-100">
            {evento.titulo}
          </p>
          {barraModos}
        </div>
        {minimizado ? null : (
          <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden">{conteudo}</div>
        )}
      </div>
    );
  }

  // Popup dentro da tela, sobre a linha.
  return (
    <div
      className="fixed inset-0 z-[120] flex items-end justify-center bg-black/60 p-2 sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Assunto: ${evento.titulo}`}
      onClick={onFechar}
    >
      <div
        className="flex max-h-[90dvh] w-full max-w-[680px] flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        {barraModos}
        <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden">{conteudo}</div>
      </div>
    </div>
  );
}

/**
 * O assunto completo, sem truncar: imagem, título, data, resumo e
 * todas as seções. Popup e janela flutuante seguem como estavam;
 * na tela cheia o mesmo conteúdo vira página de revista, no
 * padrão visual do DALET | OS TEMPOS DE DEUS.
 */
function ConteudoAssunto({
  evento,
  cor,
  tituloEra,
  enciclopedia,
  onAbrirVersiculo,
  onVerMapa,
  onPesquisarIa,
}: {
  evento: EventoTempo;
  cor: string;
  tituloEra: string;
  enciclopedia: boolean;
  onAbrirVersiculo: AssuntoEventoTempoProps['onAbrirVersiculo'];
  onVerMapa?: () => void;
  onPesquisarIa?: AssuntoEventoTempoProps['onPesquisarIa'];
}) {
  const [pesquisa, setPesquisa] = useState<
    | { estado: 'parado' }
    | { estado: 'buscando' }
    | { estado: 'erro'; mensagem: string }
    | { estado: 'pronto'; dados: RespostaPesquisaIa }
  >({ estado: 'parado' });
  const pesquisar = async () => {
    if (!onPesquisarIa || pesquisa.estado === 'buscando') return;
    setPesquisa({ estado: 'buscando' });
    try {
      setPesquisa({ estado: 'pronto', dados: await onPesquisarIa(evento) });
    } catch (err) {
      setPesquisa({
        estado: 'erro',
        mensagem:
          err instanceof Error
            ? err.message
            : 'A pesquisa por IA não respondeu agora. Tente de novo em instantes.',
      });
    }
  };
  const secao = (titulo: string, corpo: React.ReactNode) => (
    <section className={enciclopedia ? 'mt-7' : 'mt-4'}>
      <h4
        className={
          enciclopedia
            ? 'text-[11px] font-bold uppercase tracking-[0.22em] text-[#A6843E] dark:text-[#DFB85C]'
            : 'text-[11px] font-bold uppercase tracking-wide'
        }
        style={enciclopedia ? undefined : { color: cor }}
      >
        {titulo}
      </h4>
      <div
        className={
          enciclopedia
            ? 'mt-1.5 max-w-3xl text-[15px] leading-relaxed text-[#3E463B] dark:text-[#D5DAD2]'
            : 'mt-1.5 text-sm leading-relaxed text-stone-800'
        }
      >
        {corpo}
      </div>
    </section>
  );

  const acoes = (
    <div className={enciclopedia ? 'flex flex-wrap gap-2' : 'mt-4 flex flex-wrap gap-2'}>
      {onVerMapa ? (
        <button
          type="button"
          onClick={onVerMapa}
          className="min-h-[44px] rounded-full bg-[#2C3B24] px-4 text-sm font-bold text-white"
        >
          Ver no mapa
        </button>
      ) : null}
      {onPesquisarIa ? (
        <button
          type="button"
          onClick={() => void pesquisar()}
          disabled={pesquisa.estado === 'buscando'}
          aria-label={`Pesquisa por IA sobre ${evento.titulo}`}
          className="min-h-[44px] rounded-full border border-amber-700 bg-amber-50 px-4 text-sm font-bold text-amber-900 disabled:opacity-60"
        >
          {pesquisa.estado === 'buscando'
            ? 'Pesquisando…'
            : '✦ Pesquisa por IA'}
        </button>
      ) : null}
    </div>
  );
  const blocoPesquisa = (
    <>
      {pesquisa.estado === 'buscando' ? (
        <p
          className={`mt-3 text-sm font-medium ${
            enciclopedia ? 'text-[#52564E] dark:text-[#C2C7C0]' : 'text-stone-600'
          }`}
          role="status"
        >
          Consultando fontes e preparando a resposta detalhada…
        </p>
      ) : null}
      {pesquisa.estado === 'erro' ? (
        <div className="mt-3 rounded-2xl border border-red-200 bg-red-50 p-3" role="alert">
          <p className="text-sm font-medium text-red-900">{pesquisa.mensagem}</p>
          <button
            type="button"
            onClick={() => void pesquisar()}
            className="mt-2 min-h-[44px] rounded-full bg-[#2C3B24] px-4 text-sm font-bold text-white"
          >
            Tentar de novo
          </button>
        </div>
      ) : null}
      {pesquisa.estado === 'pronto' ? (
        <section
          className="mt-4 rounded-2xl border border-amber-200 bg-amber-50/70 p-4"
          aria-label="Resposta da pesquisa por IA"
        >
          <div className="flex items-start gap-2">
            <h4 className="flex-1 text-base font-bold text-stone-900">
              {pesquisa.dados.titulo}
            </h4>
            <button
              type="button"
              aria-label="Fechar resposta da pesquisa por IA"
              onClick={() => setPesquisa({ estado: 'parado' })}
              className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full border border-stone-300 bg-white text-lg font-bold text-stone-800"
            >
              ×
            </button>
          </div>
          <p className="mt-1 text-[11px] font-bold uppercase tracking-wide text-amber-800">
            {pesquisa.dados.selo}
          </p>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-stone-800">
            {pesquisa.dados.resposta}
          </p>
          {pesquisa.dados.pontos.length > 0 ? (
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-relaxed text-stone-800">
              {pesquisa.dados.pontos.map((ponto) => (
                <li key={ponto}>{ponto}</li>
              ))}
            </ul>
          ) : null}
          {pesquisa.dados.limites ? (
            <p className="mt-3 text-sm italic leading-relaxed text-stone-600">
              {pesquisa.dados.limites}
            </p>
          ) : null}
          {pesquisa.dados.fontes.length > 0 ? (
            <p className="mt-3 text-sm text-stone-700">
              Fontes consultadas:{' '}
              {pesquisa.dados.fontes.map((fonte, indice) => (
                <span key={fonte.url}>
                  {indice > 0 ? ' · ' : ''}
                  <a
                    href={fonte.url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-emerald-800 underline"
                  >
                    {fonte.titulo}
                  </a>
                </span>
              ))}
            </p>
          ) : null}
        </section>
      ) : null}
    </>
  );
  const secoes = (
    <>
      {secao('O que aconteceu', <p>{evento.detalhe}</p>)}
      {evento.curiosidades
        ? secao('Detalhe e curiosidades', <p>{evento.curiosidades}</p>)
        : null}
      {evento.simultaneo ? secao('Ao mesmo tempo', <p>{evento.simultaneo}</p>) : null}
      {evento.guerra ? secao('Guerra', <p>{evento.guerra}</p>) : null}
      {evento.profecia ? secao('Profecia', <p>{evento.profecia}</p>) : null}
      {evento.pessoas.length > 0
        ? secao('Pessoas', <p>{evento.pessoas.join(', ')}</p>)
        : null}
      {evento.lugares.length > 0
        ? secao(
            'Lugares',
            <p>{evento.lugares.map((lugar) => lugar.nome).join(', ')}</p>,
          )
        : null}
      {evento.referencias.length > 0
        ? secao(
            'Referências',
            <span className="flex flex-wrap gap-2">
              {evento.referencias.map((referencia) => (
                <button
                  key={`${referencia.bookId}-${referencia.chapter}-${referencia.verse}-${referencia.rotulo}`}
                  type="button"
                  onClick={() => onAbrirVersiculo(referencia, evento.titulo)}
                  className="min-h-[44px] rounded-full bg-emerald-800 px-3 text-sm font-bold text-white"
                >
                  {referencia.rotulo} no Leitor
                </button>
              ))}
            </span>,
          )
        : null}
    </>
  );

  if (enciclopedia) {
    // Página de revista: cabeçalho da referência, imagem inteira
    // na largura ampla e a ficha em card largo. As classes são as
    // mesmas do DALET | OS TEMPOS DE DEUS (TemposDeDeusRevista e
    // CalendarWorkspaceView), copiadas sem importar a revista.
    return (
      <article className="min-w-0 space-y-5">
        <header className="border-y-2 border-[#1E241C] py-4 text-center dark:border-[#F0EDE4]">
          <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#A6843E] dark:text-[#DFB85C]">
            Revista eletrônica de estudos bíblicos
          </p>
          <h3 className="mt-1 font-serif text-[30px] font-semibold leading-tight tracking-tight text-[#1E241C] dark:text-[#F0EDE4] sm:text-[44px]">
            {evento.titulo}
          </h3>
          <p className="mt-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[#A6843E] dark:text-[#DFB85C]">
            {tituloEra} · {rotuloDataEvento(evento)}
            {evento.fonteHistorica ? ' · fonte histórica' : ''}
          </p>
          <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">
            {evento.resumo}
          </p>
        </header>
        <figure className="overflow-hidden rounded-2xl border border-[#E5E3DC] bg-white dark:border-[#323B36] dark:bg-[#1D2320]">
          {/* Imagem inteira, na proporção dela, ocupando a largura
              ampla: sem laterais desfocadas e sem cortar cabeça. */}
          <img
            src={imagemDoEvento(evento)}
            alt={`Ilustração da era ${tituloEra}: ${evento.titulo}`}
            loading="eager"
            decoding="async"
            className="block h-auto w-full object-contain"
          />
        </figure>
        <div className="overflow-hidden rounded-2xl border border-[#E5E3DC] bg-white dark:border-[#323B36] dark:bg-[#1D2320]">
          <div className="p-5 sm:p-6">
            {onVerMapa || onPesquisarIa ? acoes : null}
            {blocoPesquisa}
            {secoes}
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="min-w-0">
      <figure className="relative shrink-0 overflow-hidden">
        <img
          src={imagemDoEvento(evento)}
          alt={`Ilustração da era ${tituloEra}: ${evento.titulo}`}
          loading="eager"
          decoding="async"
          className="relative h-[212px] w-full object-cover sm:h-[252px]"
          style={{ objectPosition: focoDoEvento(evento) }}
        />
      </figure>
      <div className="mx-auto min-w-0 px-4 pb-6">
        <p
          className="pt-4 text-[11px] font-bold uppercase tracking-wide"
          style={{ color: cor }}
        >
          {tituloEra} · {rotuloDataEvento(evento)}
          {evento.fonteHistorica ? ' · fonte histórica' : ''}
        </p>
        <h3 className="mt-1 text-xl font-bold leading-snug text-stone-900">
          {evento.titulo}
        </h3>
        <p className="mt-2 text-sm font-medium leading-relaxed text-stone-700">
          {evento.resumo}
        </p>
        {acoes}
        {blocoPesquisa}
        {secoes}
      </div>
    </article>
  );
}
