/**
 * Áudio das línguas originais pela voz do aparelho
 * (speechSynthesis), sem arquivo de áudio hospedado — pedido de
 * Genildo em 30 dez 2026: hebraico e grego audíveis no texto
 * bíblico, nos cursos e onde a aplicação mostrar o original.
 *
 * Limites honestos, declarados na tela onde o botão aparece:
 * - A voz depende do aparelho: nem todo celular/PC tem voz em
 *   hebraico (he-IL) ou grego (el-GR). Sem voz do idioma, NÃO se
 *   lê o original com voz portuguesa (sairia som errado): devolve
 *   'sem-voz' e, havendo pronúncia escrita de reserva, lê essa
 *   aproximação com a voz portuguesa, declarada como aproximação.
 * - A voz grega dos aparelhos lê pela pronúncia moderna, não pela
 *   restaurada de sala de aula; a hebraica é a do hebraico atual.
 * - Aramaico (Peshitta, escrita siríaca) não tem voz nos aparelhos
 *   comuns: fica sem áudio, com aviso, sem fingir com outra voz.
 */

export type IdiomaVoz = 'he-IL' | 'el-GR' | 'pt-BR' | 'it-IT';
export type ResultadoVoz = 'falando' | 'sem-voz' | 'sem-suporte';

export interface OpcoesVoz {
  /** Velocidade: 1 = normal do aparelho. Ensino usa 0.8. */
  rate?: number;
  /** Pronúncia escrita (transliteração) para ler com voz pt-BR
   *  quando o aparelho não tem voz do idioma original. */
  reservaPt?: string;
  onFim?: () => void;
}

/**
 * Limpa o texto para a voz sem mudar o que está na tela:
 * cantilação hebraica (acentos de canto) fora, vogais (niqqud)
 * ficam — são elas que a voz lê; maqaf vira espaço; pontuação
 * de edição e parênteses fora. Grego politônico fica como está:
 * a voz moderna lê os acentos sem tropeçar.
 */
export function limparParaVoz(texto: string, idioma: IdiomaVoz): string {
  let t = texto.replace(/\s+/g, ' ').trim();
  if (idioma === 'he-IL') {
    t = t
      .replace(/[֑-֯׀]/g, '') // cantilação e paseq
      .replace(/־/g, ' ') // maqaf
      .replace(/[׃׆]/g, '.'); // sof pasuq vira pausa
  }
  return t.replace(/[[\](){}<>«»"]/g, '').replace(/\s+/g, ' ').trim();
}

/** Quebra texto longo em pedaços: voz de aparelho corta fala
 *  muito longa (capítulo inteiro numa frase só trava). */
export function pedacosParaVoz(texto: string, max = 180): string[] {
  const frases = texto.split(/(?<=[.!?;:·])\s+/).filter(Boolean);
  const out: string[] = [];
  for (const frase of frases.length ? frases : [texto]) {
    if (frase.length <= max) { out.push(frase); continue; }
    let resto = frase;
    while (resto.length > max) {
      const corte = resto.lastIndexOf(' ', max);
      const fim = corte > 40 ? corte : max;
      out.push(resto.slice(0, fim).trim());
      resto = resto.slice(fim).trim();
    }
    if (resto) out.push(resto);
  }
  return out.filter(Boolean);
}

function vozesDoAparelho(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    const synth = window.speechSynthesis;
    const prontas = synth.getVoices();
    if (prontas.length) { resolve(prontas); return; }
    // No Chrome/Android a lista chega depois (voiceschanged);
    // esperar um pouco antes de decidir que não há voz.
    let feito = false;
    const terminar = () => {
      if (feito) return;
      feito = true;
      synth.removeEventListener?.('voiceschanged', terminar);
      resolve(synth.getVoices());
    };
    synth.addEventListener?.('voiceschanged', terminar);
    setTimeout(terminar, 900);
  });
}

export async function vozDisponivel(idioma: IdiomaVoz): Promise<boolean> {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  const vozes = await vozesDoAparelho();
  if (!vozes.length) return true; // lista vazia: tenta pelo lang
  return vozes.some((v) => v.lang.toLowerCase().startsWith(idioma.slice(0, 2)));
}

export function pararVoz() {
  try { window.speechSynthesis?.cancel(); } catch { /* sem voz */ }
}

/**
 * Fala o texto no idioma pedido. Devolve o que aconteceu para a
 * tela mostrar o estado certo (falando / sem voz neste aparelho).
 */
export async function falarTexto(
  texto: string,
  idioma: IdiomaVoz,
  opcoes: OpcoesVoz = {},
): Promise<ResultadoVoz> {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    opcoes.onFim?.();
    return 'sem-suporte';
  }
  const synth = window.speechSynthesis;
  const vozes = await vozesDoAparelho();
  const voz = vozes.find((v) => v.lang.toLowerCase().startsWith(idioma.slice(0, 2)));
  if (vozes.length && !voz) {
    if (opcoes.reservaPt) {
      // Aproximação declarada: pronúncia escrita com voz pt-BR.
      return falarTexto(opcoes.reservaPt, 'pt-BR', { ...opcoes, reservaPt: undefined })
        .then(() => 'sem-voz' as ResultadoVoz);
    }
    opcoes.onFim?.();
    return 'sem-voz';
  }
  const limpo = limparParaVoz(texto, idioma);
  if (!limpo) { opcoes.onFim?.(); return 'sem-voz'; }
  synth.cancel();
  const pedacos = pedacosParaVoz(limpo);
  pedacos.forEach((pedaco, i) => {
    const fala = new SpeechSynthesisUtterance(pedaco);
    fala.lang = idioma;
    fala.rate = opcoes.rate ?? 0.85;
    if (voz) fala.voice = voz;
    if (i === pedacos.length - 1) {
      fala.onend = () => opcoes.onFim?.();
      fala.onerror = () => opcoes.onFim?.();
    }
    synth.speak(fala);
  });
  return 'falando';
}

/** Compatível com os botões que já existiam (letras, acadêmico,
 *  enciclopédia): mesma assinatura, agora com a limpeza e a
 *  espera da lista de vozes por baixo. */
export function falarPronuncia(texto: string, idioma: IdiomaVoz) {
  void falarTexto(texto, idioma);
}
