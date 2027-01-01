/**
 * Rádio Dalet (24 dez 2026, redesenho pedido por Genildo): rádio de
 * verdade, não player de faixas. Ao ligar, entra no ponto da grade
 * pelo relógio e toca sem adiantar/atrasar; miniplayer leve no canto
 * persiste entre telas. Motor fora do core, um só no app inteiro.
 * Enquanto ligada, nenhum outro áudio do Dalet toca por cima: os
 * outros players consultam `radioLigada()` antes de tocar e param
 * ao ouvir o evento de a rádio ligar. Só o usuário para a rádio.
 *
 * Sem cortes (reforço de Genildo, 24 dez 2026): a próxima faixa
 * pré-carrega 25 segundos antes, o fade de 5 segundos só avança
 * quando a que entra já está soando, e um vigia de 1 segundo
 * retoma a rádio se o sistema pausar, se a rede falhar ou se a
 * aba em segundo plano frear os eventos. Trocar de página não
 * toca no motor: ele vive fora das telas, um só no app inteiro.
 */
import { AMBIENTES, ambienteSalvo, criarLimitador, dbParaGanho, ganhoSecoPara, gerarImpulso, reforcoSalvo, suavizar } from './ambientes';

export type FaixaRadio = {
  id: string;
  titulo: string;
  artista: string;
  audioSrc: string;
  duracaoSegundos: number;
};

export const FAIXAS_RADIO: FaixaRadio[] = [
  { id: 'o-come-all-ye-faithful', titulo: 'O Come All Ye Faithful', artista: 'Scott Buckley · instrumental', audioSrc: '/api/audio?f=radio/scott-buckley-o-come-all-ye-faithful.mp3', duracaoSegundos: 146 },
  { id: 'amazing-grace-usaf-band', titulo: 'Amazing Grace', artista: 'Banda da Força Aérea dos EUA · cordas', audioSrc: '/api/audio?f=radio/amazing-grace-usaf-band.mp3', duracaoSegundos: 125 },
  { id: 'ride-on-shining-glory', titulo: 'Ride On, Shining Glory', artista: 'Sascha Ende', audioSrc: '/api/audio?f=radio/sascha-ende-ride-on-shining-glory.mp3', duracaoSegundos: 310 },
  { id: 'amazing-grace-sascha-ende', titulo: 'Amazing Grace', artista: 'Sascha Ende · instrumental', audioSrc: '/api/audio?f=radio/sascha-ende-amazing-grace.mp3', duracaoSegundos: 360 },
  { id: 'emotional-piano', titulo: 'Emotional Piano', artista: 'Sascha Ende · piano', audioSrc: '/api/audio?f=radio/sascha-ende-emotional-piano.mp3', duracaoSegundos: 168 },
  { id: 'hymnus-a-patre-unigenite', titulo: 'Hymnus - A Patre unigenite', artista: 'Sascha Ende · coral', audioSrc: '/api/audio?f=radio/sascha-ende-hymnus-a-patre-unigenite.mp3', duracaoSegundos: 229 },
  { id: 'hallelujah-sascha-ende', titulo: 'Hallelujah', artista: 'Sascha Ende · coral gospel', audioSrc: '/api/audio?f=radio/sascha-ende-hallelujah.mp3', duracaoSegundos: 135 },
  { id: 'flying-angels-2025', titulo: 'Flying Angels 2025', artista: 'Sascha Ende · orquestra e coral', audioSrc: '/api/audio?f=radio/sascha-ende-flying-angels-2025.mp3', duracaoSegundos: 206 },
  { id: 'lift-me-up-sweet-jesus', titulo: 'Lift me up, sweet Jesus', artista: 'Sascha Ende · voz e coral gospel', audioSrc: '/api/audio?f=radio/sascha-ende-lift-me-up-sweet-jesus.mp3', duracaoSegundos: 207 },
  { id: 'angels-we-have-heard-piano', titulo: 'Angels We Have Heard (piano)', artista: 'Kevin MacLeod · piano', audioSrc: '/api/audio?f=radio/kevin-macleod-angels-we-have-heard-piano.mp3', duracaoSegundos: 244 },
  { id: 'brandenburg-no4-1-bwv1049', titulo: 'Brandenburg Concerto No4-1 BWV1049', artista: 'Kevin MacLeod · clássico', audioSrc: '/api/audio?f=radio/kevin-macleod-brandenburg-no4-1-bwv1049.mp3', duracaoSegundos: 438 },
  { id: 'relent', titulo: 'Relent', artista: 'Kevin MacLeod · harpa e clarinete', audioSrc: '/api/audio?f=radio/kevin-macleod-relent.mp3', duracaoSegundos: 175 },
  { id: 'windswept', titulo: 'Windswept', artista: 'Kevin MacLeod · violão e cordas', audioSrc: '/api/audio?f=radio/kevin-macleod-windswept.mp3', duracaoSegundos: 208 },
  { id: 'evening-fall-piano', titulo: 'Evening Fall (Piano)', artista: 'Kevin MacLeod · piano', audioSrc: '/api/audio?f=radio/kevin-macleod-evening-fall-piano.mp3', duracaoSegundos: 165 },
  { id: 'virtutes-instrumenti', titulo: 'Virtutes Instrumenti', artista: 'Kevin MacLeod · música sacra antiga', audioSrc: '/api/audio?f=radio/kevin-macleod-virtutes-instrumenti.mp3', duracaoSegundos: 262 },
  { id: 'childhood', titulo: 'Childhood', artista: 'Sascha Ende · piano e cordas', audioSrc: '/api/audio?f=radio/sascha-ende-childhood.mp3', duracaoSegundos: 192 },
  { id: 'wake-up', titulo: 'Wake Up', artista: 'Sascha Ende · piano, violoncelo e violino', audioSrc: '/api/audio?f=radio/sascha-ende-wake-up.mp3', duracaoSegundos: 182 },
  { id: 'i-wish', titulo: 'I Wish', artista: 'Lee Wastler · gospel cantado', audioSrc: '/api/audio?f=radio/lee-wastler-i-wish.mp3', duracaoSegundos: 245 },
  { id: 'a-solis-ortus-cardine', titulo: 'A solis ortus cardine', artista: 'Sascha Ende · hino latino, coral e orquestra', audioSrc: '/api/audio?f=radio/sascha-ende-a-solis-ortus-cardine.mp3', duracaoSegundos: 307 },
  { id: 'peace', titulo: 'Peace', artista: 'Sascha Ende · voz e piano', audioSrc: '/api/audio?f=radio/sascha-ende-peace.mp3', duracaoSegundos: 231 },
  { id: 'grace-abound', titulo: 'Grace Abound', artista: 'Lee Wastler · gospel cantado', audioSrc: '/api/audio?f=radio/lee-wastler-grace-abound.mp3', duracaoSegundos: 200 },
  { id: 'glory-to-the-king', titulo: 'Glory to the King', artista: 'Lee Wastler · gospel cantado', audioSrc: '/api/audio?f=radio/lee-wastler-glory-to-the-king.mp3', duracaoSegundos: 207 },
  { id: 'i-worship-thee', titulo: 'I Worship Thee', artista: 'Lee Wastler · gospel cantado', audioSrc: '/api/audio?f=radio/lee-wastler-i-worship-thee.mp3', duracaoSegundos: 190 },
  { id: 'dusty-streets', titulo: 'Dusty Streets', artista: 'Lee Wastler · gospel cantado', audioSrc: '/api/audio?f=radio/lee-wastler-dusty-streets.mp3', duracaoSegundos: 292 },
  { id: 'like-the-deer-instrumental', titulo: 'Like The Deer (instrumental)', artista: 'Sascha Ende · instrumental devocional', audioSrc: '/api/audio?f=radio/sascha-ende-like-the-deer-instrumental.mp3', duracaoSegundos: 227 },
  { id: 'those-left-behind', titulo: 'Those Left Behind', artista: 'Sascha Ende · instrumental solene', audioSrc: '/api/audio?f=radio/sascha-ende-those-left-behind.mp3', duracaoSegundos: 124 },
  { id: 'hymn-scott-buckley', titulo: 'Hymn', artista: 'Scott Buckley · piano e orquestra', audioSrc: '/api/audio?f=radio/scott-buckley-hymn.mp3', duracaoSegundos: 121 },
  { id: 'jesus-bleibet-meine-freude-bach', titulo: 'Jesus bleibet meine Freude', artista: 'J. S. Bach · Orchestra Gli Armonici', audioSrc: '/api/audio?f=radio/bach-jesus-bleibet-meine-freude.mp3', duracaoSegundos: 202 },
  { id: 'clarion-scott-buckley', titulo: 'Clarion', artista: 'Scott Buckley · clarinete, metais e coro', audioSrc: '/api/audio?f=radio/scott-buckley-clarion.mp3', duracaoSegundos: 196 },
  { id: 'amberlight-scott-buckley', titulo: 'Amberlight', artista: 'Scott Buckley · instrumental nostálgico', audioSrc: '/api/audio?f=radio/scott-buckley-amberlight.mp3', duracaoSegundos: 283 },
  { id: 'light-in-dark-places-scott-buckley', titulo: 'Light in Dark Places', artista: 'Scott Buckley · cordas e coro', audioSrc: '/api/audio?f=radio/scott-buckley-light-in-dark-places.mp3', duracaoSegundos: 139 },
  { id: 'first-snow-scott-buckley', titulo: 'First Snow', artista: 'Scott Buckley · piano, cordas e clarinete', audioSrc: '/api/audio?f=radio/scott-buckley-first-snow.mp3', duracaoSegundos: 213 },
];

export const CREDITOS_RADIO = [
  "'O Come All Ye Faithful' e 'Hymn' by Scott Buckley - released under CC-BY 4.0. www.scottbuckley.com.au",
  "'Clarion' by Scott Buckley - released under CC-BY 4.0. www.scottbuckley.com.au",
  "'Amberlight' by Scott Buckley - released under CC-BY 4.0. www.scottbuckley.com.au",
  "'Light in Dark Places (Original)' by Scott Buckley - released under CC-BY 4.0. www.scottbuckley.com.au",
  "'First Snow' by Scott Buckley - released under CC-BY 4.0. www.scottbuckley.com.au",
  "'Amazing Grace' — United States Air Force Band Strolling Strings, domínio público, via Wikimedia Commons.",
  "'Ride On, Shining Glory', 'Amazing Grace', 'Emotional Piano', 'Hymnus - A Patre unigenite', 'Hallelujah', 'Flying Angels 2025', 'Lift me up, sweet Jesus', 'Childhood', 'Wake Up', 'A solis ortus cardine', 'Peace', 'Like The Deer (instrumental)' e 'Those Left Behind' by Sascha Ende - released under CC-BY 4.0. ende.app",
  "\"Angels We Have Heard (piano)\" e \"Brandenburg Concerto No4-1 BWV1049\" Kevin MacLeod (incompetech.com) - Licensed under Creative Commons: By Attribution 4.0 License. http://creativecommons.org/licenses/by/4.0/",
  "Relent — Kevin MacLeod (incompetech.com), CC BY 4.0. https://creativecommons.org/licenses/by/4.0/",
  "Windswept — Kevin MacLeod (incompetech.com), CC BY 4.0. https://creativecommons.org/licenses/by/4.0/",
  "\"Evening Fall (Piano)\" Kevin MacLeod (incompetech.com) - Licensed under Creative Commons: By Attribution 4.0 License. http://creativecommons.org/licenses/by/4.0/",
  "\"Virtutes Instrumenti\" Kevin MacLeod (incompetech.com) - Licensed under Creative Commons: By Attribution 4.0 License. http://creativecommons.org/licenses/by/4.0/",
  "'I Wish' by Lee Wastler - released under CC-BY 4.0. Free Music Archive. https://freemusicarchive.org/music/lee-wastler/come-to-jesus/i-wish/",
  "'Grace Abound', 'Glory to the King', 'I Worship Thee' e 'Dusty Streets' by Lee Wastler - released under CC-BY-SA 4.0. Free Music Archive. https://freemusicarchive.org/music/lee-wastler/",
  "'Jesus bleibet meine Freude' (BWV 147) de J. S. Bach — Orchestra Gli Armonici, CC0 1.0, via Musopen/Wikimedia Commons. https://commons.wikimedia.org/wiki/File:Bach,_BWV_147,_10._Jesus_bleibet_meine_Freude.ogg",
];

export const EVENTO_RADIO_LIGOU = 'dalet-radio-ligou';

export type EstadoRadio = { ligada: boolean; indice: number };

let estado: EstadoRadio = { ligada: false, indice: 0 };
const ouvintes = new Set<() => void>();
function emitir() {
  ouvintes.forEach((ouvinte) => ouvinte());
}
export function assinarRadio(ouvinte: () => void) {
  ouvintes.add(ouvinte);
  return () => {
    ouvintes.delete(ouvinte);
  };
}
export function estadoRadio(): EstadoRadio {
  return estado;
}
export function radioLigada(): boolean {
  return estado.ligada;
}

/** Ponto da grade pelo relógio: quem liga no mesmo horário ouve o mesmo. */
export function pontoDaGrade(agora = new Date()): { indice: number; posicao: number } {
  const total = FAIXAS_RADIO.reduce((soma, faixa) => soma + faixa.duracaoSegundos, 0);
  let resto =
    (agora.getHours() * 3600 + agora.getMinutes() * 60 + agora.getSeconds()) % total;
  for (let i = 0; i < FAIXAS_RADIO.length; i += 1) {
    if (resto < FAIXAS_RADIO[i].duracaoSegundos) return { indice: i, posicao: resto };
    resto -= FAIXAS_RADIO[i].duracaoSegundos;
  }
  return { indice: 0, posicao: 0 };
}

function volumeSalvo(): number {
  try {
    const v = Number(localStorage.getItem('dalet-player-volume-v1') ?? 1);
    return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 1;
  } catch {
    return 1;
  }
}

// Equalizador/surround leves por Web Audio, mesmos ajustes salvos do
// player de Podcast/Pregação (dalet-player-eq-v1 etc.).
let ctx: AudioContext | null = null;
let nos: {
  grave: BiquadFilterNode;
  medio: BiquadFilterNode;
  agudo: BiquadFilterNode;
  molhado: GainNode;
  atraso: DelayNode;
  seco: GainNode;
  convolucao: ConvolverNode;
  ambienteMolhado: GainNode;
  ambienteAtraso: DelayNode;
  reforco: GainNode;
  ambienteAtual: number;
} | null = null;

function garantirEfeitos() {
  if (!atual || !entrante || ctx) {
    void ctx?.resume().catch(() => undefined);
    return;
  }
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new Ctx();
    const grave = ctx.createBiquadFilter();
    grave.type = 'lowshelf';
    grave.frequency.value = 200;
    const medio = ctx.createBiquadFilter();
    medio.type = 'peaking';
    medio.frequency.value = 1000;
    medio.Q.value = 0.8;
    const agudo = ctx.createBiquadFilter();
    agudo.type = 'highshelf';
    agudo.frequency.value = 4000;
    const seco = ctx.createGain();
    const molhado = ctx.createGain();
    molhado.gain.value = 0;
    const atraso = ctx.createDelay(0.2);
    atraso.delayTime.value = 0.012;
    const filtro = ctx.createBiquadFilter();
    filtro.type = 'highpass';
    filtro.frequency.value = 300;
    const convolucao = ctx.createConvolver();
    const ambienteMolhado = ctx.createGain();
    ambienteMolhado.gain.value = 0;
    const ambienteAtraso = ctx.createDelay(0.2);
    const reforco = ctx.createGain();
    reforco.connect(criarLimitador(ctx)).connect(ctx.destination);
    ctx.createMediaElementSource(atual).connect(grave);
    ctx.createMediaElementSource(entrante).connect(grave);
    grave.connect(medio).connect(agudo);
    agudo.connect(seco).connect(reforco);
    agudo.connect(atraso).connect(filtro).connect(molhado).connect(reforco);
    agudo.connect(ambienteAtraso).connect(convolucao).connect(ambienteMolhado).connect(reforco);
    nos = { grave, medio, agudo, seco, molhado, atraso, convolucao, ambienteMolhado, ambienteAtraso, reforco, ambienteAtual: -1 };
    ctx.onstatechange = () => {
      if (estado.ligada && ctx?.state === 'suspended') {
        void ctx.resume().catch(() => undefined);
      }
    };
    aplicarEfeitosSalvos();
    void ctx.resume().catch(() => undefined);
  } catch {
    ctx = null;
    nos = null;
  }
}

export function aplicarEfeitosSalvos() {
  if (!nos) return;
  try {
    const eq = JSON.parse(localStorage.getItem('dalet-player-eq-v1') ?? '[0,0,0]') as number[];
    const surround = Number(localStorage.getItem('dalet-player-surround-v1') ?? 0);
    const indiceAmbiente = ambienteSalvo();
    const ambiente = AMBIENTES[indiceAmbiente];
    if (!ctx) return;
    // Tudo com rampa curta: salto seco com o som tocando estala.
    suavizar(nos.grave.gain, eq[0] ?? 0, ctx);
    suavizar(nos.medio.gain, eq[1] ?? 0, ctx);
    suavizar(nos.agudo.gain, eq[2] ?? 0, ctx);
    suavizar(nos.molhado.gain, [0, 0.18, 0.32, 0.48][surround] ?? 0, ctx);
    suavizar(nos.atraso.delayTime, [0.012, 0.012, 0.02, 0.03][surround] ?? 0.012, ctx);
    suavizar(nos.seco.gain, ganhoSecoPara(ambiente.molhado), ctx, 0.15);
    suavizar(nos.ambienteAtraso.delayTime, ambiente.preAtraso, ctx, 0.15);
    suavizar(nos.reforco.gain, dbParaGanho(reforcoSalvo()), ctx, 0.15);
    if (nos.ambienteAtual !== indiceAmbiente) {
      // Troca o impulso com o molhado zerado por rampa, para a
      // troca de buffer nunca soar como estalo no meio da música.
      const nosTroca = nos;
      const ctxTroca = ctx;
      suavizar(nosTroca.ambienteMolhado.gain, 0, ctxTroca, 0.09);
      window.setTimeout(() => {
        if (nos !== nosTroca) return;
        nosTroca.convolucao.buffer = gerarImpulso(ctxTroca, ambiente);
        nosTroca.ambienteAtual = indiceAmbiente;
        suavizar(nosTroca.ambienteMolhado.gain, ambiente.molhado, ctxTroca, 0.25);
      }, 100);
    } else {
      suavizar(nos.ambienteMolhado.gain, ambiente.molhado, ctx, 0.15);
    }
  } catch {
    /* sem armazenamento */
  }
}

// Dois elementos só: o que toca e o que entra no fade de 5 segundos,
// que continua tocando sem reiniciar (regra do player da casa). A
// próxima faixa pré-carrega bem antes para a troca nunca esperar rede.
const PRECARGA_SEGUNDOS = 12;
const FADE_SEGUNDOS = 5;

let atual: HTMLAudioElement | null = null;
let entrante: HTMLAudioElement | null = null;
let cruzando = false;
let timerFade: number | null = null;
let vigia: number | null = null;
let preparadaIndice: number | null = null;
let ultimoPreparoIndice = -1;
let ultimoPreparoEm = 0;
let errosSeguidos = 0;

// Ordem aleatória (pedido de Genildo, 27 dez 2026): sorteia a próxima
// faixa sem repetir até tocar todas; depois embaralha de novo.
let filaAleatoria: number[] = [];
let proximoSorteado: number | null = null;
function embaralharFila(excluir: number) {
  filaAleatoria = FAIXAS_RADIO.map((_, i) => i).filter((i) => i !== excluir);
  for (let i = filaAleatoria.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [filaAleatoria[i], filaAleatoria[j]] = [filaAleatoria[j], filaAleatoria[i]];
  }
}
function proximoIndice(): number {
  if (proximoSorteado === null) {
    if (filaAleatoria.length === 0) embaralharFila(estado.indice);
    proximoSorteado = filaAleatoria.shift() ?? estado.indice;
  }
  return proximoSorteado;
}
function duracaoAtual(): number {
  return atual && Number.isFinite(atual.duration)
    ? atual.duration
    : FAIXAS_RADIO[estado.indice].duracaoSegundos;
}
function entranteSoando(): boolean {
  return !!entrante && !entrante.paused && entrante.readyState >= 2;
}

function atualizarMediaSession() {
  try {
    if (!('mediaSession' in navigator)) return;
    const faixa = FAIXAS_RADIO[estado.indice];
    navigator.mediaSession.metadata = new MediaMetadata({
      title: faixa.titulo,
      artist: faixa.artista,
      album: 'Rádio Dalet',
    });
    navigator.mediaSession.playbackState = estado.ligada ? 'playing' : 'none';
    navigator.mediaSession.setActionHandler('play', () => ligarRadio());
    navigator.mediaSession.setActionHandler('pause', () => pararRadio());
    navigator.mediaSession.setActionHandler('stop', () => pararRadio());
    // Rádio não adianta, não atrasa e não troca de faixa na mão.
    for (const acao of ['seekbackward', 'seekforward', 'seekto', 'previoustrack', 'nexttrack'] as const) {
      try {
        navigator.mediaSession.setActionHandler(acao, null);
      } catch {
        /* sem suporte a esta ação */
      }
    }
  } catch {
    /* sem Media Session neste aparelho */
  }
}

function prepararProxima() {
  if (!entrante || cruzando) return;
  const indice = proximoIndice();
  if (preparadaIndice === indice) return;
  // Faixa que falhou ao pré-carregar só tenta de novo depois de 5 s,
  // para não martelar a rede a cada passada do vigia.
  if (indice === ultimoPreparoIndice && Date.now() - ultimoPreparoEm < 5000) return;
  ultimoPreparoIndice = indice;
  ultimoPreparoEm = Date.now();
  preparadaIndice = indice;
  entrante.preload = 'auto';
  entrante.src = FAIXAS_RADIO[indice].audioSrc;
  entrante.volume = 0;
  entrante.load();
}

function concluirTroca(indice: number) {
  if (!atual || !entrante) return;
  if (timerFade !== null) window.clearTimeout(timerFade);
  timerFade = null;
  atual.pause();
  atual.removeAttribute('src');
  atual.load();
  const troca = atual;
  atual = entrante;
  entrante = troca;
  entrante.preload = 'none';
  entrante.volume = 0;
  cruzando = false;
  preparadaIndice = null;
  atual.volume = volumeSalvo();
  estado = { ligada: true, indice };
  proximoSorteado = null;
  atualizarMediaSession();
  emitir();
}

function iniciarFade() {
  if (cruzando || !atual || !entrante) return;
  prepararProxima();
  cruzando = true;
  const indice = proximoIndice();
  entrante.currentTime = 0;
  entrante.volume = 0;
  void entrante.play().catch(() => undefined);
  let acumulado = 0;
  let ultimo = performance.now();
  let esperandoDesde: number | null = null;
  const passo = () => {
    if (!estado.ligada || !atual || !entrante) return;
    const agora = performance.now();
    const dt = agora - ultimo;
    ultimo = agora;
    if (entranteSoando()) {
      acumulado += dt;
      errosSeguidos = 0;
      esperandoDesde = null;
    } else {
      if (entrante.paused && entrante.readyState >= 2) {
        void entrante.play().catch(() => undefined);
      }
      // A atual já acabou e a que entra não soa: espera um pouco a
      // rede e, se não vier, desiste desta faixa em vez de ficar muda.
      if (atual.ended) {
        if (esperandoDesde === null) esperandoDesde = agora;
        if (agora - esperandoDesde > 8000) {
          if (timerFade !== null) window.clearTimeout(timerFade);
          timerFade = null;
          cruzando = false;
          preparadaIndice = null;
          estado = { ligada: true, indice };
          avancarAgora();
          return;
        }
      }
    }
    // O fade só avança com a que entra soando: nunca baixa a atual
    // para o silêncio enquanto a próxima ainda está carregando.
    const progresso = Math.min(1, acumulado / (FADE_SEGUNDOS * 1000));
    const volume = volumeSalvo();
    atual.volume = volume * (1 - progresso);
    entrante.volume = volume * progresso;
    if (progresso >= 1 || (atual.ended && entranteSoando())) {
      concluirTroca(indice);
      return;
    }
    timerFade = window.setTimeout(passo, 50);
  };
  passo();
}

/** Avança já, sem fade: fim da faixa, erro ou desistência no fade. */
function avancarAgora() {
  if (!estado.ligada || !atual || !entrante) return;
  if (cruzando) {
    if (entranteSoando()) concluirTroca(proximoIndice());
    return;
  }
  const indice = proximoIndice();
  proximoSorteado = null;
  estado = { ligada: true, indice };
  if (preparadaIndice === indice) {
    // Usa a pré-carregada: troca de elemento, sem baixar do zero.
    atual.pause();
    atual.removeAttribute('src');
    atual.load();
    const troca = atual;
    atual = entrante;
    entrante = troca;
    entrante.preload = 'none';
    preparadaIndice = null;
    atual.currentTime = 0;
  } else {
    entrante.pause();
    entrante.removeAttribute('src');
    entrante.load();
    atual.src = FAIXAS_RADIO[indice].audioSrc;
  }
  atual.volume = volumeSalvo();
  void atual.play().catch(() => undefined);
  atualizarMediaSession();
  emitir();
}

/**
 * Vigia da rádio: roda a cada segundo enquanto ligada, além dos
 * eventos do elemento. Garante pré-carga e fade mesmo com a aba em
 * segundo plano e retoma se o sistema pausar o áudio por fora.
 */
function vigiar() {
  if (!estado.ligada || !atual) return;
  if (ctx && ctx.state === 'suspended') void ctx.resume().catch(() => undefined);
  if (cruzando) return;
  if (atual.ended) {
    avancarAgora();
    return;
  }
  if (atual.paused) {
    void atual.play().catch(() => undefined);
    return;
  }
  const restante = duracaoAtual() - atual.currentTime;
  if (restante <= PRECARGA_SEGUNDOS) prepararProxima();
  if (restante <= FADE_SEGUNDOS && atual.currentTime > 1) iniciarFade();
}

function aoErroAtual() {
  if (!estado.ligada) return;
  errosSeguidos += 1;
  if (errosSeguidos > FAIXAS_RADIO.length) {
    pararRadio();
    return;
  }
  if (cruzando) {
    if (entranteSoando()) concluirTroca(proximoIndice());
    return;
  }
  avancarAgora();
}

function aoErroEntrante() {
  if (!estado.ligada) return;
  preparadaIndice = null;
  if (!cruzando) return;
  // A que entra falhou: cancela o fade e devolve o volume à atual,
  // que segue até o fim; o vigia tenta preparar de novo.
  if (timerFade !== null) window.clearTimeout(timerFade);
  timerFade = null;
  cruzando = false;
  if (atual) atual.volume = volumeSalvo();
  if (atual?.ended) avancarAgora();
}

function prepararElementos() {
  if (atual && entrante) return;
  atual = new Audio();
  entrante = new Audio();
  atual.crossOrigin = 'anonymous';
  entrante.crossOrigin = 'anonymous';
  atual.preload = 'auto';
  entrante.preload = 'none';
  for (const elemento of [atual, entrante]) {
    elemento.addEventListener('timeupdate', vigiar);
    elemento.addEventListener('ended', avancarAgora);
    // Os elementos trocam de papel a cada faixa: o erro vale pelo
    // papel de agora, não pelo elemento em que o ouvinte nasceu.
    elemento.addEventListener('error', () => {
      if (elemento === atual) aoErroAtual();
      else aoErroEntrante();
    });
  }
  // Voltar para a aba ou tocar na tela retoma contexto e áudio que o
  // sistema tenha suspendido; com a rádio desligada, nada acontece.
  document.addEventListener('visibilitychange', () => {
    if (estado.ligada && !document.hidden) vigiar();
  });
  document.addEventListener('pointerdown', () => {
    if (!estado.ligada) return;
    if (ctx && ctx.state === 'suspended') void ctx.resume().catch(() => undefined);
    if (atual?.paused && !cruzando) void atual.play().catch(() => undefined);
  });
}

/** Liga já, no ponto da grade. Para qualquer outro áudio do Dalet. */
export function ligarRadio() {
  if (estado.ligada) return;
  prepararElementos();
  if (!atual || !entrante) return;
  // Nenhum outro som por cima: voz do aparelho para e os demais
  // players ouvem o evento e param.
  try {
    window.speechSynthesis?.cancel();
  } catch {
    /* sem voz */
  }
  window.dispatchEvent(new Event(EVENTO_RADIO_LIGOU));
  const ponto = pontoDaGrade();
  filaAleatoria = [];
  proximoSorteado = null;
  estado = { ligada: true, indice: ponto.indice };
  cruzando = false;
  preparadaIndice = null;
  errosSeguidos = 0;
  entrante.pause();
  entrante.removeAttribute('src');
  entrante.load();
  atual.src = FAIXAS_RADIO[ponto.indice].audioSrc;
  // Posição marcada antes de tocar: entra direto no ponto da grade,
  // sem soar do zero e saltar depois.
  if (ponto.posicao > 1) {
    try {
      atual.currentTime = ponto.posicao;
    } catch {
      /* busca inicial recusada; toca do começo da faixa */
    }
  }
  atual.volume = volumeSalvo();
  garantirEfeitos();
  void atual.play().catch(() => undefined);
  if (vigia === null) vigia = window.setInterval(vigiar, 1000);
  atualizarMediaSession();
  emitir();
}

/** Só o usuário para a rádio; aí os outros players voltam a poder tocar. */
export function pararRadio() {
  if (timerFade !== null) window.clearTimeout(timerFade);
  timerFade = null;
  if (vigia !== null) window.clearInterval(vigia);
  vigia = null;
  cruzando = false;
  preparadaIndice = null;
  for (const elemento of [atual, entrante]) {
    if (!elemento) continue;
    elemento.pause();
    elemento.removeAttribute('src');
    elemento.load();
  }
  estado = { ligada: false, indice: estado.indice };
  atualizarMediaSession();
  emitir();
}

export function aplicarVolumeRadio(volume: number) {
  if (atual && !cruzando) atual.volume = Math.min(1, Math.max(0, volume));
}
