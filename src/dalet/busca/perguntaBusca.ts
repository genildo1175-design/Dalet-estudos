/**
 * Fidelidade à pergunta na busca universal (21 dez 2026).
 *
 * Causa do defeito: a busca apagava as palavras da pergunta
 * ("quem", "foi" são palavras vazias em buscaTexto.ts) e sobrava
 * só o assunto — "quem foi Jesus?" virava busca por "Jesus" e
 * devolvia centenas de resultados, sem responder. A IA só existia
 * num botão depois de todos os resultados.
 *
 * Este classificador puro separa, ANTES da busca:
 * - pergunta: quem/o que/por que/como/onde/quando/quantos, peça de
 *   explicação, lista, comparação, conversa e seguimento. A tela
 *   responde primeiro (cérebro de respostas existente, no
 *   Assistente) e os resultados viram exploração depois.
 * - busca comum: termo, nome, frase, referência ou código Strong.
 *   Continua sendo busca, como sempre.
 *
 * Português informal e ditado por voz entram pelas formas que o
 * cérebro já corrige (esplica, siguinifica, quantu, menorez,
 * listi, mostri) e pelas abreviações comuns (pq, o q, quem q).
 * Sem rede, sem estado: só a forma da consulta.
 */

import { normalizarBusca } from './buscaTexto';

export type TipoConsultaBusca = 'pergunta' | 'busca';

export interface ConsultaClassificada {
  tipo: TipoConsultaBusca;
  /** Por que foi classificada assim (para prova e depuração). */
  motivo: string;
  /** Pergunta curta que só faz sentido seguindo a anterior. */
  seguimento: boolean;
}

export interface OpcoesClassificacao {
  /**
   * A consulta é uma referência/código reconhecido direto
   * (resultadoDireto da busca). Referência sozinha é busca;
   * referência dentro de pergunta continua pergunta.
   */
  direto?: boolean;
  /** Já houve uma pergunta respondida nesta conversa da busca. */
  temConversa?: boolean;
}

const PERGUNTA: Omit<ConsultaClassificada, 'motivo'> = {
  tipo: 'pergunta',
  seguimento: false,
};
const BUSCA: Omit<ConsultaClassificada, 'motivo'> = {
  tipo: 'busca',
  seguimento: false,
};

/** Começo interrogativo: quem foi, o que é, onde, quando, como... */
const INICIO_INTERROGATIVO =
  /^(quem|o que|qual|quais|onde|quando|como|por ?que|porque|pq|quantos|quantas|quanto|quanta|cade|o q|quem q|qual q)\b/;

/** Interrogativo no meio: "me diz quem foi...", "sabe onde fica...". */
const INTERROGATIVO_NO_MEIO =
  /\b(quem (foi|e|era|foram|sao)|o que (e|sao|foi|significa|quer dizer)|onde (fica|ficava|nasceu|morreu|esta|estava|aconteceu)|quando (nasceu|morreu|aconteceu|foi|comecou)|por ?que|porque|quantos|quantas|quanto|qual (e|foi|era)|quais (sao|foram|eram)|como (era|foi|aconteceu|funcionava|se chamava))\b/;

/** Peça de explicação, lista, comparação ou conversa. */
const PECA_DE_RESPOSTA =
  /\b(explique|explica|explicar|esplica|esplicar|significa|siguinifica|significado|siguinificado|quer dizer|sentido de|liste|lista|listi|mostre|mostra|mostri|compare|compara|comparando|diferenca entre|resuma|resumo de|descreva|me fala|me conta|me diz|me de|me da|me passa|fala ai|conta ai|diz ai|sabe me dizer|o que dizem|comentarios (sobre|de|do|da)|que dizem os comentarios|entender (sobre|o|a|os|as)|quero entender|me ajuda a entender|ranking|top \d|menores|maiores|menorez|maiorez|mais curtos|mais longos|primeiros \d|ultimos \d)\b/;

/** Seguimento curto da conversa: "e no Novo Testamento?" etc. */
const SEGUIMENTO =
  /^(e|agora|mas|entao|tambem|so)\b|\b(mostra mais|mostre mais|mais \d|proximos|outros|continua|continuando|por caracteres|por palavras|por letras|e os maiores|e os menores|e quantos|e quais)\b/;

/** Saudação/conversa sozinha, sem assunto de busca. */
const CONVERSA =
  /^(oi|ola|bom dia|boa tarde|boa noite|como (vai|esta|ta) voce|tudo bem|obrigado|obrigada|valeu)[\s!.?]*$/;

/** Correções leves de ditado, só para reconhecer a forma. */
const DITADO: Record<string, string> = {
  quantu: 'quanto',
  quantus: 'quantos',
  esplica: 'explica',
  esplicar: 'explicar',
  siguinifica: 'significa',
  siguinificado: 'significado',
  listi: 'liste',
  mostri: 'mostre',
  menorez: 'menores',
  maiorez: 'maiores',
  versicolos: 'versiculos',
  bibia: 'biblia',
};

function formaDaConsulta(consulta: string): string {
  return normalizarBusca(consulta)
    .replace(/[“”‘’]/g, '"')
    .split(/\s+/)
    .map((palavra) => {
      const limpa = palavra.replace(/[^a-z0-9]/g, '');
      return DITADO[limpa] ?? palavra;
    })
    .join(' ')
    .trim();
}

export function classificarConsultaBusca(
  consultaBruta: string,
  opcoes: OpcoesClassificacao = {},
): ConsultaClassificada {
  const consulta = consultaBruta.trim().replace(/\s+/g, ' ');
  if (consulta.length < 2) return { ...BUSCA, motivo: 'consulta curta' };

  const forma = formaDaConsulta(consulta);
  const semPontuacao = forma.replace(/[?!.,;:"'()]/g, ' ').replace(/\s+/g, ' ').trim();
  const palavras = semPontuacao.split(/\s+/).filter(Boolean);
  const terminaPergunta = /\?\s*$/.test(consulta);

  // Código Strong sozinho é busca direta, sempre.
  if (/^[hg]\d{1,4}$/.test(semPontuacao)) {
    return { ...BUSCA, motivo: 'código Strong' };
  }

  // Conversa/saudação sozinha responde, não busca.
  if (CONVERSA.test(forma)) {
    return { ...PERGUNTA, motivo: 'conversa' };
  }

  // Seguimento: com conversa aberta, a forma curta herda a anterior.
  // Sem conversa, "e no Novo Testamento?" ainda é pergunta (o cérebro
  // trata sem anterior), mas não marca seguimento.
  if (SEGUIMENTO.test(semPontuacao) && palavras.length <= 9) {
    if (opcoes.temConversa) {
      return { tipo: 'pergunta', motivo: 'seguimento da conversa', seguimento: true };
    }
    if (terminaPergunta || /^(e|agora|mas|entao)\b/.test(semPontuacao)) {
      return { ...PERGUNTA, motivo: 'pergunta curta de seguimento' };
    }
  }

  if (INICIO_INTERROGATIVO.test(semPontuacao) && palavras.length >= 2) {
    return { ...PERGUNTA, motivo: 'começa com palavra de pergunta' };
  }
  if (INTERROGATIVO_NO_MEIO.test(semPontuacao)) {
    return { ...PERGUNTA, motivo: 'pergunta no meio da frase' };
  }
  if (PECA_DE_RESPOSTA.test(semPontuacao) && palavras.length >= 2) {
    return { ...PERGUNTA, motivo: 'peça de explicação, lista ou comparação' };
  }

  // "graça?" (uma palavra) é busca; frase com "?" é pergunta.
  if (terminaPergunta && palavras.length >= 3) {
    return { ...PERGUNTA, motivo: 'frase terminada em interrogação' };
  }
  if (terminaPergunta && palavras.length === 2 && !opcoes.direto) {
    return { ...PERGUNTA, motivo: 'pergunta curta com interrogação' };
  }

  // Referência sozinha ("Romanos 8:1", "Salmos 23") é busca direta.
  if (opcoes.direto) {
    return { ...BUSCA, motivo: 'referência ou código direto' };
  }

  // Termo, nome ou frase sem forma de pergunta: busca comum.
  return { ...BUSCA, motivo: 'termo ou frase de busca' };
}
