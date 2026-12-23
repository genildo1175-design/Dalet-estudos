import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LinhaDoTempoView } from '../linha-do-tempo/LinhaDoTempoView';
import type {
  EventoTempo,
  PonteLinhaTempo,
  RespostaPesquisaIa,
} from '../linha-do-tempo/contracts';
import { AssuntoEventoTempo } from '../linha-do-tempo/AssuntoEventoTempo';
import { ERAS, EVENTOS } from '../linha-do-tempo/dados';
import { imagemDoEvento } from '../linha-do-tempo/imagens';
import {
  carregarCaderno,
  criarEntrada,
  gravarEntradaNaBase,
  salvarCaderno,
} from '../core/cadernoBase';
import { abrirNota, abrirVersiculo as destinoVersiculo } from '../core/destinos';
import type { CapturarPrintMapa } from '../atlas/SatelliteAtlasView';
import {
  CHEGADA_LINHA_TEMPO_KEY,
  eraForMapId,
  type ChegadaLinhaTempo,
} from '../atlas/atlasTimeline';
import type { JourneyMap, MapStop } from '../atlas/journeyMaps';
import type { DaletModuleProps } from '../types/navigation';
import {
  HISTORIA_MUSIC_TRACKS,
  alternarMusicaHistoria,
  escolherFaixaHistoria,
  faixaHistoriaAtual,
  iniciarMusicaHistoria,
  pararMusicaHistoriaAoSair,
  setHistoriaMusicVolume,
  useHistoriaMusic,
} from '../services/historiaMusicService';

/**
 * Música da História na barra de baixo (pedido de Genildo,
 * 18 dez 2026, 15:20): nada de barra extra em cima do painel.
 * Nos cards, o grupo da música entra na mesma barra dos cards,
 * do lado esquerdo — parar/continuar, as três faixas, volume
 * fino e crédito curto visível sob o nome da faixa, ligado à
 * página da fonte — e os controles dos cards ficam do lado
 * direito. No mapa, pílula discreta e recolhida embaixo, à
 * esquerda, acima do crédito do fundo e sem cobrir o mapa;
 * expandindo, mostra o mesmo grupo. Toca ao abrir a cronologia
 * — cards e mapa, parecendo um filme — e só existe neste
 * módulo: ao sair, o efeito do módulo para a música de verdade.
 */
function GrupoMusicaHistoria({ className = '' }: { className?: string }) {
  const musica = useHistoriaMusic();
  const faixa = faixaHistoriaAtual();
  const tocando = musica.status === 'tocando' || musica.status === 'carregando';
  const bloqueada = musica.status === 'bloqueada';
  return (
    <div
      role="group"
      aria-label="Música da cronologia"
      className={`flex min-w-0 max-w-full items-center gap-0.5 text-amber-50 sm:gap-1.5 ${className}`}
    >
      <span aria-hidden="true" className="hidden shrink-0 text-sm min-[400px]:inline">
        ♪
      </span>
      <button
        type="button"
        onClick={alternarMusicaHistoria}
        aria-label={tocando ? 'Parar a música da cronologia' : 'Tocar a música da cronologia'}
        className="flex h-[36px] shrink-0 items-center gap-1 rounded-full bg-white/10 px-2 text-[12px] font-bold sm:h-[40px] sm:px-2.5 sm:text-[13px]"
      >
        <span aria-hidden="true">{tocando ? '⏸' : '▶'}</span>
        <span className={bloqueada ? 'inline' : 'hidden sm:inline'}>
          {bloqueada ? 'Tocar a música' : tocando ? 'Parar' : 'Tocar'}
        </span>
      </button>
      {musica.status === 'erro' ? (
        <span
          role="img"
          aria-label="A música não carregou agora; toque em Tocar para tentar de novo"
          title="A música não carregou agora; toque em Tocar para tentar de novo"
          className="shrink-0 text-[12px] text-amber-300"
        >
          ⚠
        </span>
      ) : null}
      <a
        href={faixa.fonteUrl}
        target="_blank"
        rel="noreferrer"
        title={faixa.credito}
        aria-label={`${faixa.label}. ${faixa.credito}`}
        className="min-w-0 flex-1 sm:max-w-[230px] sm:flex-none"
      >
        <span className="block truncate text-[11px] font-semibold leading-tight sm:text-[12px]">
          {faixa.label}
        </span>
        <span className="block truncate text-[9px] leading-tight text-amber-100/75 underline decoration-dotted underline-offset-2">
          {faixa.creditoCurto}
        </span>
      </a>
      <div className="flex shrink-0 items-center gap-1" role="group" aria-label="Escolher a música da cronologia">
        {HISTORIA_MUSIC_TRACKS.map((item, indice) => (
          <button
            key={item.id}
            type="button"
            onClick={() => escolherFaixaHistoria(item.id)}
            aria-pressed={musica.trackId === item.id}
            aria-label={`Música ${indice + 1}: ${item.label}`}
            title={item.label}
            className={
              musica.trackId === item.id
                ? 'flex h-[26px] w-[26px] items-center justify-center rounded-full bg-amber-300 text-[12px] font-black text-stone-900 sm:h-[28px] sm:w-[28px]'
                : 'flex h-[26px] w-[26px] items-center justify-center rounded-full bg-white/15 text-[12px] font-bold text-amber-50 sm:h-[28px] sm:w-[28px]'
            }
          >
            {indice + 1}
          </button>
        ))}
      </div>
      <div className="flex shrink-0 items-center gap-1" role="group" aria-label="Volume da música da cronologia">
        <button
          type="button"
          onClick={() => setHistoriaMusicVolume(musica.volume - 0.05)}
          aria-label="Diminuir volume da música da cronologia"
          className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-white/15 text-sm font-black sm:h-[28px] sm:w-[28px]"
        >
          −
        </button>
        <span className="hidden w-[34px] text-center text-[11px] font-bold min-[420px]:block">
          {Math.round(musica.volume * 100)}%
        </span>
        <button
          type="button"
          onClick={() => setHistoriaMusicVolume(musica.volume + 0.05)}
          aria-label="Aumentar volume da música da cronologia"
          className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-white/15 text-sm font-black sm:h-[28px] sm:w-[28px]"
        >
          +
        </button>
      </div>
    </div>
  );
}

const CHAVE_PAINEL_MUSICA_MAPA = 'dalet_historia_music_painel_mapa_v1';

/**
 * No mapa, a música fica numa pílula discreta embaixo, à
 * esquerda — do outro lado ficam anotar e tela cheia — acima do
 * crédito do fundo, sem cobrir o mapa nem duplicar controle.
 * Recolhida mostra parar/continuar, a faixa e abrir; expandida
 * mostra o mesmo grupo dos cards. A escolha de recolher ou
 * expandir persiste como o usuário deixar.
 */
function ControleMusicaHistoriaMapa() {
  const musica = useHistoriaMusic();
  const faixa = faixaHistoriaAtual();
  const tocando = musica.status === 'tocando' || musica.status === 'carregando';
  const [aberto, setAberto] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(CHAVE_PAINEL_MUSICA_MAPA) === 'aberto';
    } catch {
      return false;
    }
  });
  const alternarPainel = () => {
    setAberto((valor) => {
      try {
        window.localStorage.setItem(
          CHAVE_PAINEL_MUSICA_MAPA,
          valor ? 'recolhido' : 'aberto',
        );
      } catch {
        // Armazenamento restrito: o painel vale nesta sessão.
      }
      return !valor;
    });
  };
  return (
    <div className="absolute bottom-8 left-2 z-50 flex max-w-[calc(100%-16px)] flex-col items-start gap-1 sm:left-3">
      {aberto ? (
        <div className="max-w-full rounded-2xl bg-black/70 px-2 py-1.5 shadow-2xl backdrop-blur">
          <GrupoMusicaHistoria className="w-full" />
          {musica.status === 'erro' ? (
            <p className="mt-1 text-[10px] leading-tight text-amber-200">
              A música não carregou agora; toque em Tocar para tentar de novo.
            </p>
          ) : null}
        </div>
      ) : null}
      <div className="flex items-center gap-1 rounded-full bg-black/65 py-1 pl-2 pr-1 text-amber-50 shadow-lg">
        <span aria-hidden="true" className="text-sm">♪</span>
        <button
          type="button"
          onClick={alternarMusicaHistoria}
          aria-label={tocando ? 'Parar a música da cronologia' : 'Tocar a música da cronologia'}
          className="flex h-[36px] items-center gap-1 rounded-full px-1.5 text-[12px] font-bold"
        >
          <span aria-hidden="true">{tocando ? '⏸' : '▶'}</span>
          {musica.status === 'bloqueada' ? <span>Tocar a música</span> : null}
        </button>
        <span className="max-w-[120px] truncate text-[11px] font-semibold sm:max-w-[190px]">
          {faixa.label}
        </span>
        <button
          type="button"
          onClick={alternarPainel}
          aria-expanded={aberto}
          aria-label={aberto ? 'Recolher o controle da música' : 'Abrir o controle da música'}
          className="flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-full bg-white/15 text-[12px] font-bold"
        >
          <span aria-hidden="true">{aberto ? '⌄' : '⌃'}</span>
        </button>
      </div>
    </div>
  );
}

/**
 * Adaptador fino da Linha do Tempo (pasta isolada `linha-do-tempo/`).
 * Traduz as props do aplicativo para o contrato da pasta e entrega o
 * mapa: um mapa só na aplicação — o do Atlas (MapLibre com Mapa,
 * Relevo e Satélite, o mesmo do menu lateral e da tela do texto
 * bíblico), carregado preguiçosamente e compartilhando o chunk do
 * Atlas, com as 17 eras no seletor e a animação da rota. Nada de
 * segundo motor de mapa (correção de Genildo, 18 dez 2026).
 */
const SatelliteAtlasView = lazy(() =>
  import('../atlas/SatelliteAtlasView').then((modulo) => ({
    default: modulo.SatelliteAtlasView,
  })),
);

/** Limite da imagem guardada na anotação: leve no aparelho. */
const IMAGEM_ANOTACAO_MAX_CHARS = 420_000;

function quebrarTexto(
  ctx: CanvasRenderingContext2D,
  texto: string,
  larguraMax: number,
  maxLinhas: number,
): string[] {
  const palavras = texto.split(/\s+/).filter(Boolean);
  const linhas: string[] = [];
  let atual = '';
  for (const palavra of palavras) {
    const tentativa = atual ? `${atual} ${palavra}` : palavra;
    if (ctx.measureText(tentativa).width <= larguraMax || !atual) {
      atual = tentativa;
    } else {
      linhas.push(atual);
      atual = palavra;
      if (linhas.length >= maxLinhas) break;
    }
  }
  if (atual && linhas.length < maxLinhas) linhas.push(atual);
  return linhas;
}

/**
 * Imagem do card para a anotação: capa, era/data, título e
 * referência compostos num quadro leve (960×640, JPEG), sem
 * biblioteca de captura — a capa é do próprio aplicativo.
 */
async function comporImagemCard(evento: EventoTempo): Promise<string | null> {
  try {
    const era = ERAS.find((e) => e.id === evento.eraId);
    const img = new Image();
    img.src = imagemDoEvento(evento);
    await img.decode();
    const tela = document.createElement('canvas');
    tela.width = 960;
    tela.height = 640;
    const ctx = tela.getContext('2d');
    if (!ctx) return null;
    ctx.fillStyle = '#171208';
    ctx.fillRect(0, 0, 960, 640);
    // Capa em 16/9 no topo, cobrindo sem deformar.
    const escala = Math.max(960 / img.naturalWidth, 420 / img.naturalHeight);
    const larg = img.naturalWidth * escala;
    const alt = img.naturalHeight * escala;
    ctx.drawImage(img, (960 - larg) / 2, Math.min(0, (420 - alt) / 2), larg, alt);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 420, 960, 220);
    ctx.fillStyle = era?.cor ?? '#8a6d3b';
    ctx.font = '700 26px sans-serif';
    ctx.fillText(
      `${(era?.titulo ?? '').toUpperCase()} · ${evento.data.toUpperCase()}`.slice(0, 64),
      40, 468,
    );
    ctx.fillStyle = '#1c1917';
    ctx.font = '700 44px sans-serif';
    quebrarTexto(ctx, evento.titulo, 880, 2).forEach((linha, i) => {
      ctx.fillText(linha, 40, 522 + i * 52);
    });
    ctx.fillStyle = '#57534e';
    ctx.font = '400 26px sans-serif';
    const refs = evento.referencias.map((r) => r.rotulo).join(' · ');
    if (refs) ctx.fillText(refs.slice(0, 72), 40, 612);
    let dados = tela.toDataURL('image/jpeg', 0.82);
    if (dados.length > IMAGEM_ANOTACAO_MAX_CHARS) {
      dados = tela.toDataURL('image/jpeg', 0.62);
    }
    return dados.length <= IMAGEM_ANOTACAO_MAX_CHARS ? dados : null;
  } catch {
    return null;
  }
}

export default function CronologiaBiblicaModule({
  onSelectTool,
  onNavigateModule,
  onOpenContextPanel,
  initialDestino,
  destinoRequestNonce,
}: DaletModuleProps) {
  const abrirVersiculo = useCallback<PonteLinhaTempo['abrirVersiculo']>(
    (referencia, tituloEvento) => {
      onSelectTool({
        id: `lt-ref-${referencia.bookName}-${referencia.chapter}-${referencia.verse}`,
        code: 'LT-REF',
        title: `${referencia.bookName} ${referencia.chapter}:${referencia.verse}`,
        category: 'Linha do Tempo',
        summary: `Evento "${tituloEvento}" aberto no Leitor Bíblico.`,
        availabilityLabel: 'Via Linha do Tempo',
        iconName: 'clock',
        targetModuleId: 'leitura-biblica',
        contextNotes: [
          `Evento da linha do tempo: ${tituloEvento}`,
          `Referência bíblica selecionada: ${referencia.rotulo}`,
        ],
      });
      onOpenContextPanel();
      onNavigateModule(
        'leitura-biblica',
        destinoVersiculo(referencia.bookId, referencia.chapter, referencia.verse),
      );
    },
    [onNavigateModule, onOpenContextPanel, onSelectTool],
  );

  // Música da História: toca ao abrir a cronologia e para de
  // verdade ao sair dela — nunca por trás do texto bíblico.
  useEffect(() => {
    iniciarMusicaHistoria();
    return () => pararMusicaHistoriaAoSair();
  }, []);

  // Assunto do ponto tocado no mapa: o mesmo popup da Perspectiva
  // (popup, tela cheia enciclopédia ou janela flutuante), uma ficha só.
  const [cardMapa, setCardMapa] = useState<EventoTempo | null>(null);
  // Anotação criada a partir do card/mapa: confirmação na tela,
  // sem sair da cronologia; abrir o Caderno é escolha da pessoa.
  const [anotacaoCriada, setAnotacaoCriada] = useState<{
    id: string;
    titulo: string;
  } | null>(null);
  const [avisoAnotacao, setAvisoAnotacao] = useState<string | null>(null);
  const [gerandoAnotacao, setGerandoAnotacao] = useState(false);
  const capturarMapaRef = useRef<CapturarPrintMapa | null>(null);
  const registrarCapturaMapa = useCallback(
    (capturar: CapturarPrintMapa | null) => {
      capturarMapaRef.current = capturar;
    },
    [],
  );

  const guardarAnotacao = useCallback(
    (dados: {
      titulo: string;
      corpo: string;
      referencia: string;
      imagem: string | null;
      nomeImagem: string;
      evento?: EventoTempo;
    }) => {
      if (!dados.imagem) {
        setAvisoAnotacao(
          'Não consegui gerar a imagem agora. Nada foi guardado; tente de novo em instantes.',
        );
        return;
      }
      const ref = dados.evento?.referencias[0];
      const entrada = criarEntrada({
        tipo: 'anotacao',
        titulo: dados.titulo,
        corpo: dados.corpo,
        referencia: dados.referencia,
        bookId: ref?.bookId ?? null,
        chapter: ref?.chapter ?? null,
        verse: ref?.verse ?? null,
        tags: ['linha-do-tempo'],
        origem: 'linha-do-tempo',
        extra: { fonte: 'Linha do Tempo Bíblica' },
        anexos: [{
          nome: dados.nomeImagem,
          tipo: 'image/jpeg',
          tamanho: Math.round((dados.imagem.length * 3) / 4),
          dados: dados.imagem,
        }],
      });
      const base = carregarCaderno();
      if (!salvarCaderno(gravarEntradaNaBase(base, entrada))) {
        setAvisoAnotacao(
          'A anotação não coube no armazenamento deste aparelho. Nada foi guardado; apague anexos antigos no Caderno e tente de novo.',
        );
        return;
      }
      setAvisoAnotacao(null);
      setAnotacaoCriada({ id: entrada.id, titulo: entrada.titulo });
    },
    [],
  );

  const anotarCard = useCallback(
    async (evento: EventoTempo) => {
      if (gerandoAnotacao) return;
      setGerandoAnotacao(true);
      try {
        const era = ERAS.find((e) => e.id === evento.eraId);
        const imagem = await comporImagemCard(evento);
        guardarAnotacao({
          titulo: evento.titulo,
          corpo: [
            `${era?.titulo ?? ''} · ${evento.data}`,
            evento.resumo,
            '',
            'Minhas anotações:',
            '',
          ].join('\n'),
          referencia: evento.referencias.map((r) => r.rotulo).join(' · '),
          imagem,
          nomeImagem: `card-${evento.id}.jpg`,
          evento,
        });
      } finally {
        setGerandoAnotacao(false);
      }
    },
    [gerandoAnotacao, guardarAnotacao],
  );

  const anotarMapa = useCallback(async () => {
    if (gerandoAnotacao) return;
    setGerandoAnotacao(true);
    try {
      const print = await capturarMapaRef.current?.();
      guardarAnotacao({
        titulo: print?.titulo ?? 'Mapa da Linha do Tempo',
        corpo: print
          ? `${print.detalhe}\n\nMinhas anotações:\n`
          : '',
        referencia: '',
        imagem: print?.dados ?? null,
        nomeImagem: 'mapa-linha-do-tempo.jpg',
      });
    } finally {
      setGerandoAnotacao(false);
    }
  }, [gerandoAnotacao, guardarAnotacao]);
  const abrirCardParada = useCallback((stop: MapStop, journey: JourneyMap) => {
    const evento =
      EVENTOS.find(
        (e) =>
          e.rotaId === journey.id &&
          e.referencias.some(
            (r) =>
              r.bookId === stop.bookId &&
              r.chapter === stop.chapter &&
              r.verse === stop.verse,
          ),
      ) ??
      EVENTOS.find(
        (e) =>
          e.rotaId === journey.id &&
          e.lugares.some((l) => l.nome.startsWith(stop.name)),
      );
    setCardMapa(
      evento ?? {
        id: `parada-${journey.id}-${stop.name}`,
        eraId: eraForMapId(journey.id),
        titulo: stop.name,
        data: journey.subtitle,
        certeza: 'cerca-de',
        anoOrdem: 0,
        resumo: stop.note,
        detalhe: stop.detalhe ?? stop.note,
        pessoas: [],
        lugares: [{ nome: stop.name, lat: stop.lat, lon: stop.lon }],
        referencias: [
          {
            bookId: stop.bookId,
            bookName: stop.refLabel,
            chapter: stop.chapter,
            verse: stop.verse,
            rotulo: stop.refLabel,
          },
        ],
        rotaId: journey.id,
      },
    );
  }, []);

  // Tela cheia do mapa (pedido de Genildo): botão claro sobre o
  // mapa; sem suporte a fullscreen, expande na própria página.
  // A altura é explícita nos dois estados: com altura percentual
  // sem pai com altura, o mapa colapsava dentro da tela cheia e
  // ela "não abria" (print da web, 18 dez 2026).
  const mapaWrapRef = useRef<HTMLDivElement | null>(null);
  const [mapaExpandido, setMapaExpandido] = useState(false);
  useEffect(() => {
    const aoMudar = () => {
      if (!document.fullscreenElement) setMapaExpandido(false);
    };
    document.addEventListener('fullscreenchange', aoMudar);
    return () => document.removeEventListener('fullscreenchange', aoMudar);
  }, []);
  const alternarTelaCheiaMapa = useCallback(async () => {
    const wrap = mapaWrapRef.current;
    if (!wrap) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        setMapaExpandido(false);
        return;
      }
      if (wrap.requestFullscreen) {
        await wrap.requestFullscreen();
        setMapaExpandido(true);
        return;
      }
      throw new Error('sem fullscreen');
    } catch {
      setMapaExpandido((valor) => !valor);
    }
  }, []);

  // Pesquisa por IA de cada card aberto (pedido de Genildo,
  // 18 dez 2026): manda o contexto do evento para a rota do
  // servidor, que consulta fontes na internet e responde com a
  // IA já existente — chave só no servidor, nada no navegador.
  const pesquisarIa = useCallback(
    async (evento: EventoTempo): Promise<RespostaPesquisaIa> => {
      const era = ERAS.find((e) => e.id === evento.eraId);
      const resposta = await fetch('/api/linha-tempo/pesquisa-ia', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          titulo: evento.titulo,
          era: era?.titulo ?? '',
          data: evento.data,
          resumo: evento.resumo,
          detalhe: evento.detalhe,
          pessoas: evento.pessoas.join(', '),
          lugares: evento.lugares.map((l) => l.nome).join(', '),
          referencias: evento.referencias.map((r) => r.rotulo).join(', '),
        }),
      });
      const payload = (await resposta.json().catch(() => null)) as
        | (Partial<RespostaPesquisaIa> & { error?: string })
        | null;
      if (!resposta.ok || !payload?.resposta) {
        throw new Error(
          payload?.error ||
            'A pesquisa por IA não respondeu agora. Tente de novo em instantes — a ficha do card continua aqui.',
        );
      }
      return {
        titulo: payload.titulo ?? evento.titulo,
        resposta: payload.resposta,
        pontos: payload.pontos ?? [],
        limites: payload.limites ?? '',
        selo:
          payload.selo ??
          'Resposta gerada por IA · não revisada — confira nas fontes',
        fontes: payload.fontes ?? [],
      };
    },
    [],
  );

  // Chegada vinda do mapa do texto/Atlas: consome uma vez e abre
  // no Mapa na era/rota de lá; parada tocada abre o card dela.
  const [chegada] = useState<ChegadaLinhaTempo | null>(() => {
    try {
      const raw = window.localStorage.getItem(CHEGADA_LINHA_TEMPO_KEY);
      if (!raw) return null;
      window.localStorage.removeItem(CHEGADA_LINHA_TEMPO_KEY);
      const parsed = JSON.parse(raw) as Partial<ChegadaLinhaTempo>;
      return typeof parsed.eraId === 'string'
        ? {
            eraId: parsed.eraId,
            rotaId: typeof parsed.rotaId === 'string' ? parsed.rotaId : null,
            parada: parsed.parada,
          }
        : null;
    } catch {
      return null;
    }
  });
  const eventoDaChegada = chegada?.parada
    ? (EVENTOS.find(
        (e) =>
          e.rotaId === chegada.rotaId &&
          e.referencias.some(
            (r) =>
              r.bookId === chegada.parada?.bookId &&
              r.chapter === chegada.parada?.chapter &&
              r.verse === chegada.parada?.verse,
          ),
      ) ?? null)
    : null;

  const ponte = useMemo<PonteLinhaTempo>(
    () => ({
      abrirVersiculo,
      anotarCard: (evento) => void anotarCard(evento),
      pesquisarIa,
      renderControlesMusica: () => (
        <GrupoMusicaHistoria className="basis-full sm:basis-auto" />
      ),
      renderMapa: (pedido) => (
        <div
          ref={mapaWrapRef}
          className={
            mapaExpandido
              ? 'fixed inset-0 z-[90] h-[100dvh] w-full bg-[#eef3ea]'
              : 'relative overflow-hidden rounded-2xl border border-[#D8DFCE]'
          }
        >
          <button
            type="button"
            onClick={alternarTelaCheiaMapa}
            aria-pressed={mapaExpandido}
            aria-label={mapaExpandido ? 'Sair da tela cheia' : 'Tela cheia'}
            className="absolute bottom-3 right-3 z-50 flex h-[44px] w-[44px] items-center justify-center rounded-full bg-black/65 text-base font-bold text-amber-100 shadow-lg"
          >
            {/* Só o símbolo, sem o nome sujando a tela (pedido de
                Genildo, 18 dez 2026); o rótulo acessível fica. */}
            <span aria-hidden="true">{mapaExpandido ? '⤢' : '⛶'}</span>
          </button>
          <ControleMusicaHistoriaMapa />
          <button
            type="button"
            onClick={() => void anotarMapa()}
            disabled={gerandoAnotacao}
            aria-label="Enviar print deste mapa para as anotações"
            title="Anotar sobre este mapa"
            className="absolute bottom-3 right-[64px] z-50 flex h-[44px] w-[44px] items-center justify-center rounded-full bg-black/65 text-base font-bold text-amber-100 shadow-lg disabled:opacity-50"
          >
            <span aria-hidden="true">✎</span>
          </button>
          <Suspense
            fallback={
              <p className="flex h-[clamp(380px,calc(100dvh-380px),620px)] items-center justify-center bg-[#eef3ea] text-sm font-semibold text-[#374151]">
                Abrindo o mapa…
              </p>
            }
          >
            <SatelliteAtlasView
              modoLinhaTempo
              alturaClassName={
                mapaExpandido
                  ? 'h-full min-h-0'
                  : 'h-[clamp(380px,calc(100dvh-380px),620px)]'
              }
              eraControladaId={pedido.eraId}
              onEraSelecionada={pedido.onEraSelecionada}
              rotaControladaId={pedido.rotaId}
              controleNonce={pedido.nonce}
              onParadaLinhaTempo={abrirCardParada}
              registrarCapturaMapa={registrarCapturaMapa}
              onOpenPassage={(stop: MapStop) =>
                abrirVersiculo(
                  {
                    bookId: stop.bookId,
                    bookName: stop.refLabel,
                    chapter: stop.chapter,
                    verse: stop.verse,
                    rotulo: stop.refLabel,
                  },
                  stop.name,
                )
              }
            />
          </Suspense>
          {cardMapa ? (
            <AssuntoEventoTempo
              key={cardMapa.id}
              evento={cardMapa}
              onAbrirVersiculo={abrirVersiculo}
              onPesquisarIa={pesquisarIa}
              onFechar={() => setCardMapa(null)}
            />
          ) : null}
        </div>
      ),
    }),
    [abrirVersiculo, abrirCardParada, anotarCard, anotarMapa, pesquisarIa, gerandoAnotacao, registrarCapturaMapa, cardMapa, mapaExpandido, alternarTelaCheiaMapa],
  );

  return (
    <>
      <LinhaDoTempoView
        ponte={ponte}
        chegadaEraId={chegada?.eraId ?? null}
        chegadaRotaId={chegada?.rotaId ?? null}
        destinoEventoId={
          initialDestino?.tipo === 'evento'
            ? initialDestino.id
            : (eventoDaChegada?.id ?? null)
        }
        destinoNonce={destinoRequestNonce}
      />
      {avisoAnotacao ? (
        <div
          role="alert"
          className="fixed inset-x-3 bottom-20 z-[95] mx-auto max-w-[520px] rounded-2xl border border-amber-200 bg-[#fffbeb] p-4 shadow-2xl"
        >
          <p className="text-sm font-semibold text-stone-900">{avisoAnotacao}</p>
          <button
            type="button"
            onClick={() => setAvisoAnotacao(null)}
            className="mt-2 min-h-[44px] rounded-lg bg-[#2C3B24] px-4 text-sm font-bold text-white"
          >
            Entendi
          </button>
        </div>
      ) : null}
      {anotacaoCriada ? (
        <div
          role="dialog"
          aria-label="Anotação criada"
          className="fixed inset-x-3 bottom-20 z-[95] mx-auto max-w-[520px] rounded-2xl border border-[#D8DFCE] bg-white p-4 shadow-2xl"
        >
          <p className="text-sm font-bold text-stone-900">
            Anotação criada no Caderno, com a imagem dentro dela.
          </p>
          <p className="mt-1 truncate text-sm text-stone-600">
            {anotacaoCriada.titulo}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                const id = anotacaoCriada.id;
                setAnotacaoCriada(null);
                onNavigateModule('notas-estudo', abrirNota(id));
              }}
              className="min-h-[44px] rounded-lg bg-[#2C3B24] px-4 text-sm font-bold text-white"
            >
              Abrir e escrever
            </button>
            <button
              type="button"
              onClick={() => setAnotacaoCriada(null)}
              className="min-h-[44px] rounded-lg border border-[#D8DFCE] px-4 text-sm font-bold text-stone-800"
            >
              Continuar aqui
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
