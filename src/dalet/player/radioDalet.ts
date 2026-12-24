/**
 * Rádio Dalet (24 dez 2026, redesenho pedido por Genildo): rádio de
 * verdade, não player de faixas. Ao ligar, entra no ponto da grade
 * pelo relógio e toca sem adiantar/atrasar; miniplayer leve no canto
 * persiste entre telas. Motor fora do core, um só no app inteiro.
 * Enquanto ligada, nenhum outro áudio do Dalet toca por cima: os
 * outros players consultam `radioLigada()` antes de tocar e param
 * ao ouvir o evento de a rádio ligar. Só o usuário para a rádio.
 */
export type FaixaRadio = {
  id: string;
  titulo: string;
  artista: string;
  audioSrc: string;
  duracaoSegundos: number;
};

export const FAIXAS_RADIO: FaixaRadio[] = [
  { id: 'o-come-all-ye-faithful', titulo: 'O Come All Ye Faithful', artista: 'Scott Buckley · instrumental', audioSrc: '/radio/scott-buckley-o-come-all-ye-faithful.mp3', duracaoSegundos: 146 },
  { id: 'amazing-grace-usaf-band', titulo: 'Amazing Grace', artista: 'Banda da Força Aérea dos EUA · cordas', audioSrc: '/radio/amazing-grace-usaf-band.mp3', duracaoSegundos: 125 },
  { id: 'ride-on-shining-glory', titulo: 'Ride On, Shining Glory', artista: 'Sascha Ende', audioSrc: '/radio/sascha-ende-ride-on-shining-glory.mp3', duracaoSegundos: 310 },
  { id: 'amazing-grace-sascha-ende', titulo: 'Amazing Grace', artista: 'Sascha Ende · instrumental', audioSrc: '/radio/sascha-ende-amazing-grace.mp3', duracaoSegundos: 360 },
  { id: 'emotional-piano', titulo: 'Emotional Piano', artista: 'Sascha Ende · piano', audioSrc: '/radio/sascha-ende-emotional-piano.mp3', duracaoSegundos: 168 },
];

export const CREDITOS_RADIO = [
  "'O Come All Ye Faithful' by Scott Buckley - released under CC-BY 4.0. www.scottbuckley.com.au",
  "'Amazing Grace' — United States Air Force Band Strolling Strings, domínio público, via Wikimedia Commons.",
  "'Ride On, Shining Glory', 'Amazing Grace' e 'Emotional Piano' by Sascha Ende - released under CC-BY 4.0. ende.app",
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

// Dois elementos só: o que toca e o que entra no fade de 5 segundos,
// que continua tocando sem reiniciar (regra do player da casa).
let atual: HTMLAudioElement | null = null;
let entrante: HTMLAudioElement | null = null;
let cruzando = false;
let timerFade: number | null = null;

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
    ctx.createMediaElementSource(atual).connect(grave);
    ctx.createMediaElementSource(entrante).connect(grave);
    grave.connect(medio).connect(agudo);
    agudo.connect(seco).connect(ctx.destination);
    agudo.connect(atraso).connect(filtro).connect(molhado).connect(ctx.destination);
    nos = { grave, medio, agudo, molhado, atraso };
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
    nos.grave.gain.value = eq[0] ?? 0;
    nos.medio.gain.value = eq[1] ?? 0;
    nos.agudo.gain.value = eq[2] ?? 0;
    const surround = Number(localStorage.getItem('dalet-player-surround-v1') ?? 0);
    nos.molhado.gain.value = [0, 0.18, 0.32, 0.48][surround] ?? 0;
    nos.atraso.delayTime.value = [0.012, 0.012, 0.02, 0.03][surround] ?? 0.012;
  } catch {
    /* sem armazenamento */
  }
}

function prepararElementos() {
  if (atual && entrante) return;
  atual = new Audio();
  entrante = new Audio();
  atual.preload = 'auto';
  entrante.preload = 'none';
  atual.addEventListener('timeupdate', vigiarFade);
  entrante.addEventListener('timeupdate', vigiarFade);
  atual.addEventListener('ended', avancarSemFade);
  entrante.addEventListener('ended', avancarSemFade);
}

function vigiarFade() {
  if (!estado.ligada || cruzando || !atual || !entrante) return;
  const duracao = Number.isFinite(atual.duration)
    ? atual.duration
    : FAIXAS_RADIO[estado.indice].duracaoSegundos;
  if (duracao - atual.currentTime > 5 || atual.currentTime < 1) return;
  cruzando = true;
  const proximoIndice = (estado.indice + 1) % FAIXAS_RADIO.length;
  entrante.src = FAIXAS_RADIO[proximoIndice].audioSrc;
  entrante.currentTime = 0;
  entrante.volume = 0;
  void entrante.play().catch(() => undefined);
  const inicio = performance.now();
  const passo = () => {
    if (!estado.ligada || !atual || !entrante) return;
    const progresso = Math.min(1, (performance.now() - inicio) / 5000);
    const volume = volumeSalvo();
    atual.volume = volume * (1 - progresso);
    entrante.volume = volume * progresso;
    if (progresso < 1) {
      timerFade = window.setTimeout(passo, 100);
      return;
    }
    // A que entrou continua tocando, sem parar nem reiniciar.
    atual.pause();
    atual.removeAttribute('src');
    const troca = atual;
    atual = entrante;
    entrante = troca;
    cruzando = false;
    estado = { ligada: true, indice: proximoIndice };
    emitir();
  };
  passo();
}

function avancarSemFade() {
  if (!estado.ligada || cruzando || !atual) return;
  const proximoIndice = (estado.indice + 1) % FAIXAS_RADIO.length;
  estado = { ligada: true, indice: proximoIndice };
  atual.src = FAIXAS_RADIO[proximoIndice].audioSrc;
  atual.currentTime = 0;
  atual.volume = volumeSalvo();
  void atual.play().catch(() => undefined);
  emitir();
}

/** Liga já, no ponto da grade. Para qualquer outro áudio do Dalet. */
export function ligarRadio() {
  if (estado.ligada) return;
  prepararElementos();
  if (!atual) return;
  // Nenhum outro som por cima: voz do aparelho para e os demais
  // players ouvem o evento e param.
  try {
    window.speechSynthesis?.cancel();
  } catch {
    /* sem voz */
  }
  window.dispatchEvent(new Event(EVENTO_RADIO_LIGOU));
  const ponto = pontoDaGrade();
  estado = { ligada: true, indice: ponto.indice };
  atual.src = FAIXAS_RADIO[ponto.indice].audioSrc;
  atual.volume = volumeSalvo();
  const buscar = () => {
    if (atual && ponto.posicao > 1) atual.currentTime = ponto.posicao;
  };
  atual.addEventListener('loadedmetadata', buscar, { once: true });
  garantirEfeitos();
  void atual.play().catch(() => undefined);
  emitir();
}

/** Só o usuário para a rádio; aí os outros players voltam a poder tocar. */
export function pararRadio() {
  if (timerFade !== null) window.clearTimeout(timerFade);
  timerFade = null;
  cruzando = false;
  for (const elemento of [atual, entrante]) {
    if (!elemento) continue;
    elemento.pause();
    elemento.removeAttribute('src');
    elemento.load();
  }
  estado = { ligada: false, indice: estado.indice };
  emitir();
}

export function aplicarVolumeRadio(volume: number) {
  if (atual && !cruzando) atual.volume = Math.min(1, Math.max(0, volume));
}
