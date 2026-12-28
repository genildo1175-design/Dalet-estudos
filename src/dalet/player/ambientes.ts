/**
 * Ambientes (reverberação) e reforço de volume do equalizador Dalet.
 * Pedidos por Genildo em 27 dez 2026: concerto, ao vivo, sala de estar,
 * hangar e auditório; reforço de volume independente do aparelho.
 * A reverberação usa convolução com impulso gerado na hora (ruído com
 * decaimento), sem arquivo externo e sem baixar nada.
 */
export type Ambiente = {
  nome: string;
  /** segundos de cauda da reverberação */
  duracao: number;
  /** quanto a cauda cai (maior = mais seca) */
  decaimento: number;
  /** volume da reverberação misturada (0 = desligado) */
  molhado: number;
  /** atraso antes da reverberação, em segundos */
  preAtraso: number;
};

export const AMBIENTES: Ambiente[] = [
  { nome: 'Desligado', duracao: 0, decaimento: 0, molhado: 0, preAtraso: 0 },
  { nome: 'Sala de estar', duracao: 0.7, decaimento: 3.2, molhado: 0.38, preAtraso: 0.008 },
  { nome: 'Ao vivo', duracao: 1.4, decaimento: 2.6, molhado: 0.55, preAtraso: 0.02 },
  { nome: 'Auditório', duracao: 2.2, decaimento: 2.2, molhado: 0.7, preAtraso: 0.03 },
  { nome: 'Concerto', duracao: 3.0, decaimento: 1.9, molhado: 0.85, preAtraso: 0.04 },
  { nome: 'Hangar', duracao: 4.5, decaimento: 1.5, molhado: 1.05, preAtraso: 0.06 },
];

/** Reforço de volume em dB, por cima do volume do aparelho. */
export const REFORCOS_DB = [0, 3, 6, 9, 12];

export const CHAVE_AMBIENTE = 'dalet-player-ambiente-v1';
export const CHAVE_REFORCO = 'dalet-player-reforco-v1';

export function ambienteSalvo(): number {
  try {
    const v = Number(localStorage.getItem(CHAVE_AMBIENTE) ?? 0);
    return Number.isInteger(v) && v >= 0 && v < AMBIENTES.length ? v : 0;
  } catch {
    return 0;
  }
}

export function reforcoSalvo(): number {
  try {
    const v = Number(localStorage.getItem(CHAVE_REFORCO) ?? 0);
    return REFORCOS_DB.includes(v) ? v : 0;
  } catch {
    return 0;
  }
}

/** Impulso estéreo de ruído com decaimento, gerado localmente. */
export function gerarImpulso(ctx: BaseAudioContext, ambiente: Ambiente): AudioBuffer | null {
  if (ambiente.duracao <= 0) return null;
  const taxa = ctx.sampleRate;
  const comprimento = Math.max(1, Math.floor(taxa * ambiente.duracao));
  const buffer = ctx.createBuffer(2, comprimento, taxa);
  for (let canal = 0; canal < 2; canal += 1) {
    const dados = buffer.getChannelData(canal);
    for (let i = 0; i < comprimento; i += 1) {
      dados[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / comprimento, ambiente.decaimento);
    }
  }
  return buffer;
}

/** Limitador suave para o reforço não distorcer nem estourar. */
export function criarLimitador(ctx: BaseAudioContext): DynamicsCompressorNode {
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -3;
  comp.knee.value = 12;
  comp.ratio.value = 12;
  comp.attack.value = 0.001;
  comp.release.value = 0.25;
  return comp;
}

export function dbParaGanho(db: number): number {
  return Math.pow(10, db / 20);
}

/**
 * Muda um parâmetro de áudio com rampa curta em vez de salto seco.
 * Salto seco em ganho/atraso com o som tocando produz estalo
 * (relato de Genildo, 28 dez 2026); a rampa de ~80ms some com ele
 * sem o ouvido perceber atraso na resposta do botão.
 */
export function suavizar(param: AudioParam, valor: number, ctx: BaseAudioContext, segundos = 0.08) {
  const agora = ctx.currentTime;
  param.cancelScheduledValues(agora);
  param.setValueAtTime(param.value, agora);
  param.linearRampToValueAtTime(valor, agora + segundos);
}

/** Teto da soma seco+molhado: quanto mais reverberação, menos seco. */
export function ganhoSecoPara(molhado: number): number {
  return 1 / (1 + molhado * 0.55);
}
