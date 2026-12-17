/**
 * Apresentação do texto completo dos Povos (correção de
 * 17 dez 2026, a partir do print de Romanos na Biblioteca).
 *
 * Causa do desarranjo: o sumário do artigo vinha embutido na
 * `abertura` como linhas soltas de um parágrafo só, no tamanho
 * do corpo do texto, sem hierarquia nem recuo — e o detector de
 * referências lia "…Governadores Romanos\n2. Proselitismo…"
 * como a citação "Romanos 2", soltando o nome do livro em
 * vermelho no meio da lista e quebrando a numeração
 * ("2 . Proselitismo Judaico").
 *
 * Aqui mora só a regra de apresentação, pura e provada no
 * check: separar verbete × sumário × corpo da abertura, montar
 * o índice organizado (do sumário do autor quando ele existe,
 * senão dos títulos das partes), classificar o nível de cada
 * título e reconhecer as tabelas em linhas com "|". Nenhuma
 * palavra do texto traduzido muda: o sumário continua na tela,
 * agora como índice; o corpo continua inteiro.
 *
 * Mora em data/ (core), junto do registro, porque quem desenha
 * é components/PovoLeituraAbas.tsx (fonte única nos três
 * lugares: Biblioteca, módulo Povos e painel do Workspace).
 */
import type { PovoTextoCompleto } from './povosTextoCompleto';

/** 1 = parte maior (I., II., Artigo, LITERATURA); 2 = seção
 * numerada ou título sem número; 3 = subseção ((1), (2) ou
 * título sem número entre seções numeradas). */
export type NivelTituloPovo = 1 | 2 | 3;

export interface AberturaPovo {
  /** Linha do verbete (nome, pronúncia, original), se houver. */
  verbete: string;
  /** Linhas do sumário do autor, na ordem, sem linhas vazias. */
  sumario: string[];
  /** Parágrafos de corpo que abrem o artigo (depois do sumário
   * ou a abertura inteira, quando não há sumário). */
  corpo: string[];
}

export interface ItemIndicePovo {
  /** Rótulo inteiro, como o autor o escreveu. */
  rotulo: string;
  /** Numeração separada ("I.", "2.", "(1)") ou '' sem número. */
  numero: string;
  /** Rótulo sem a numeração. */
  texto: string;
  nivel: NivelTituloPovo;
  /** Parte para onde o toque salta; null quando o item do
   * sumário não casa com nenhuma parte (fica só leitura). */
  parteIndice: number | null;
}

const LINHA_SUMARIO =
  /^(?:[IVXL]+\.\s+\S|\d+\.\s+\S|\(\d+\)\s+\S|LITERATURA\.?$|BIBLIOGRAFIA\.?$)/;

function linhaDeSumario(linha: string): boolean {
  const limpa = linha.trim();
  return limpa.length > 0 && limpa.length <= 90 && LINHA_SUMARIO.test(limpa);
}

/** Linha curta sem ponto final: subitem sem número do sumário
 * (ex.: "Assentos dos caldeus", entre itens numerados). */
function linhaCurtaDeSumario(linha: string): boolean {
  const limpa = linha.trim();
  return (
    limpa.length > 0 && limpa.length <= 70 && !/[.:;]$/.test(limpa)
  );
}

/**
 * Separa a abertura em verbete, sumário e corpo. Formas reais
 * nos 15 povos: verbete + sumário + parágrafo (Persas,
 * Cananeus, Amorreus, Assírios, Babilônios); verbete e sumário
 * sem parágrafo (Romanos, Fenícios, Filisteus, Hititas — em
 * Egípcios a primeira parte vem na mesma linha do verbete); e
 * abertura só de corpo, sem sumário (Amonitas, Edomitas,
 * Midianitas, Moabitas, Gregos). Sem sumário reconhecível,
 * nada se perde: tudo vira corpo, como antes.
 */
export function separarAberturaPovo(abertura: string): AberturaPovo {
  const linhas = abertura.split('\n');

  // Egípcios: "EGITO, e'-jipt: I. O PAÍS" — verbete e primeira
  // parte na mesma linha; o resto das linhas é o sumário.
  const mesmaLinha = linhas[0]?.match(/^(.*?:)\s+([IVXL]+\.\s+\S.*)$/);
  if (
    mesmaLinha &&
    linhas.slice(1).filter(linhaDeSumario).length >= 3
  ) {
    const resto = linhas.slice(1);
    const fimSumario = resto.findIndex((linha) => linha.trim().length === 0);
    const linhasSumario = fimSumario === -1 ? resto : resto.slice(0, fimSumario);
    const corpo =
      fimSumario === -1
        ? []
        : resto
            .slice(fimSumario)
            .join('\n')
            .split(/\n{2,}/)
            .map((paragrafo) => paragrafo.trim())
            .filter(Boolean);
    return {
      verbete: mesmaLinha[1].trim(),
      sumario: [
        mesmaLinha[2].trim(),
        ...linhasSumario.map((linha) => linha.trim()).filter(Boolean),
      ],
      corpo,
    };
  }

  for (let inicio = 0; inicio < linhas.length; inicio += 1) {
    if (!linhaDeSumario(linhas[inicio])) continue;
    // O bloco do sumário vai até a primeira linha vazia (ou o
    // fim): dentro dele, toda linha é item numerado/de parte
    // ou subitem curto sem número.
    let fim = inicio;
    while (fim < linhas.length && linhas[fim].trim().length > 0) {
      fim += 1;
    }
    const bloco = linhas.slice(inicio, fim).map((linha) => linha.trim());
    const numeradas = bloco.filter(linhaDeSumario).length;
    const soItens = bloco.every(
      (linha) => linhaDeSumario(linha) || linhaCurtaDeSumario(linha),
    );
    if (numeradas < 3 || !soItens) continue;
    const corpo = linhas
      .slice(fim)
      .join('\n')
      .split(/\n{2,}/)
      .map((paragrafo) => paragrafo.trim())
      .filter(Boolean);
    return {
      verbete: linhas
        .slice(0, inicio)
        .map((linha) => linha.trim())
        .filter(Boolean)
        .join(' '),
      sumario: bloco,
      corpo,
    };
  }

  return {
    verbete: '',
    sumario: [],
    corpo: abertura
      .split(/\n{2,}/)
      .map((paragrafo) => paragrafo.trim())
      .filter(Boolean),
  };
}

/** Nível de um título isolado, pela forma que o autor lhe deu. */
export function nivelTituloPovo(titulo: string): NivelTituloPovo {
  const limpo = titulo.trim();
  if (/^Artigo\s+\d+\s+—/.test(limpo)) return 1;
  if (/^[IVXL]+\.\s+\S/.test(limpo)) return 1;
  if (/^(?:LITERATURA|BIBLIOGRAFIA)\.?$/i.test(limpo)) return 1;
  if (/^\(\d+\)\s+\S/.test(limpo)) return 3;
  return 2;
}

/**
 * Níveis das partes na sequência: título sem número entre duas
 * seções numeradas é subseção (Babilônios: "Assentos dos
 * caldeus:" e "Seu fim trágico:"); título sem número em artigo
 * sem numeração (Amonitas, Midianitas) fica no nível 2.
 */
export function niveisPartesPovo(
  partes: { titulo: string }[],
): NivelTituloPovo[] {
  const niveis = partes.map((parte) => nivelTituloPovo(parte.titulo));
  return niveis.map((nivel, indice) => {
    const semNumero = !/^(?:[IVXL]+\.|\d+\.|\(\d+\)|Artigo\s+\d+\s+—)/.test(
      partes[indice].titulo.trim(),
    );
    if (
      semNumero &&
      nivel === 2 &&
      niveis[indice - 1] === 2 &&
      niveis[indice + 1] === 2 &&
      /^\d+\./.test(partes[indice - 1].titulo.trim()) &&
      /^\d+\./.test(partes[indice + 1].titulo.trim())
    ) {
      return 3;
    }
    return nivel;
  });
}

function separarNumero(rotulo: string): { numero: string; texto: string } {
  const casamento = rotulo
    .trim()
    .match(/^([IVXL]+\.|\d+\.|\(\d+\))\s+(.*)$/);
  if (!casamento) return { numero: '', texto: rotulo.trim() };
  return { numero: casamento[1], texto: casamento[2].trim() };
}

function palavrasNormalizadas(texto: string): Set<string> {
  return new Set(
    texto
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, ' ')
      .split(' ')
      .filter(Boolean)
      .map((palavra) =>
        palavra === 'bibliografia' ? 'literatura' : palavra,
      ),
  );
}

function semelhanca(a: string, b: string): number {
  const palavrasA = palavrasNormalizadas(a);
  const palavrasB = palavrasNormalizadas(b);
  if (palavrasA.size === 0 || palavrasB.size === 0) return 0;
  let comuns = 0;
  for (const palavra of palavrasA) {
    if (palavrasB.has(palavra)) comuns += 1;
  }
  return comuns / Math.max(palavrasA.size, palavrasB.size);
}

/**
 * Índice organizado do texto completo. Com sumário do autor,
 * os itens são as linhas dele (palavra por palavra), cada uma
 * ligada à parte correspondente na sequência — partes que o
 * sumário não lista (subseções, bibliografias do meio em
 * Romanos) são puladas sem quebrar a ligação das seguintes.
 * Sem sumário, os itens são os títulos das partes. Artigo com
 * menos de três partes tituladas (Midianitas) não ganha índice:
 * uma linha só não é índice.
 */
export function indicePovo(texto: PovoTextoCompleto): ItemIndicePovo[] {
  const { sumario } = separarAberturaPovo(texto.abertura);
  const niveis = niveisPartesPovo(texto.partes);

  if (sumario.length >= 3) {
    let proximaParte = 0;
    const itens = sumario.map((linha) => {
      const { numero, texto: rotuloTexto } = separarNumero(linha);
      let melhor: number | null = null;
      let melhorNota = 0;
      const limite = Math.min(texto.partes.length, proximaParte + 8);
      for (let indice = proximaParte; indice < limite; indice += 1) {
        const nota = semelhanca(linha, texto.partes[indice].titulo);
        if (nota > melhorNota) {
          melhorNota = nota;
          melhor = indice;
        }
      }
      const parteIndice = melhorNota >= 0.45 ? melhor : null;
      if (parteIndice !== null) proximaParte = parteIndice + 1;
      return {
        rotulo: linha,
        numero,
        texto: rotuloTexto,
        nivel: nivelTituloPovo(linha),
        parteIndice,
      } satisfies ItemIndicePovo;
    });
    // Subitem sem número entre itens numerados recua um nível.
    return itens.map((item, indice) => {
      if (
        item.numero === '' &&
        item.nivel === 2 &&
        itens[indice - 1]?.nivel === 2 &&
        itens[indice + 1]?.nivel === 2
      ) {
        return { ...item, nivel: 3 as NivelTituloPovo };
      }
      return item;
    });
  }

  const tituladas = texto.partes
    .map((parte, indice) => ({ parte, indice }))
    .filter(({ parte }) => parte.titulo.trim().length > 0);
  if (tituladas.length < 3) return [];
  return tituladas.map(({ parte, indice }) => {
    const { numero, texto: rotuloTexto } = separarNumero(parte.titulo);
    return {
      rotulo: parte.titulo,
      numero,
      texto: rotuloTexto,
      nivel: niveis[indice],
      parteIndice: indice,
    };
  });
}

/**
 * Tabela em linhas com "|" (genealogia de Persas, contemporâneos
 * dos reis hititas): devolve as linhas já divididas em células,
 * ou null quando o parágrafo não é tabela. Nenhuma célula some:
 * célula vazia continua vazia na tela.
 */
export function tabelaPovo(paragrafo: string): string[][] | null {
  if (!paragrafo.includes('|') || !paragrafo.includes('\n')) return null;
  return paragrafo
    .split('\n')
    .map((linha) => linha.split('|').map((celula) => celula.trim()));
}

/**
 * O verbete do artigo original precisa de explicação na tela
 * (pedido de Genildo, 17 dez 2026, a partir de "ROMA, rom:"):
 * ele é correto na fonte, mas cru para quem lê — nome em caixa
 * alta, pronúncia indicada pela obra e formas no original, sem
 * dizer o que cada pedaço é. Vale para os 10 povos com verbete
 * separado e para os que abrem o corpo já pelo verbete sem
 * sumário (Moabe, Edom, Amon, Midian): primeiro parágrafo
 * começando por nome em caixa alta. Gregos abre com a nota
 * editorial dos três artigos, sem verbete — sem explicação.
 * Só apresentação: nenhuma palavra do texto traduzido muda.
 */
export function aberturaTemVerbete(abertura: AberturaPovo): boolean {
  if (abertura.verbete.trim().length > 0) return true;
  const primeiro = abertura.corpo[0]?.trim() ?? '';
  return /^[A-ZÀ-Þ]{3,}(?:[,;\s]|$)/.test(primeiro);
}

/** Explicação curta do verbete, nomeando cada pedaço. */
export const EXPLICACAO_VERBETE_POVO =
  'Verbete do artigo original: primeiro vem o nome, depois a pronúncia indicada pela obra (em inglês) e, entre parênteses, as formas no original.';
