/**
 * QR Code do link do Telão, gerado no próprio aparelho.
 *
 * Sem biblioteca nova e sem serviço externo: o link do telão não
 * sai para site de QR de terceiros. Implementação enxuta do padrão
 * QR (modo byte, correção de erro M, versões 1–6 — o link do
 * Dalet tem 54 caracteres e cai na versão 4), com Reed–Solomon
 * sobre GF(256), máscaras avaliadas pelas regras de penalidade do
 * padrão e bits de formato BCH. A prova scripts/check-telao.ts
 * confere estrutura, formato, ida e volta dos dados e síndrome
 * zero do Reed–Solomon.
 */

interface VersaoQr {
  versao: number;
  /** Codewords de dados no total. */
  dados: number;
  /** Codewords de correção por bloco. */
  correcaoPorBloco: number;
  blocos: number;
  alinhamento: number[];
  bitsRestantes: number;
}

// Tabela do padrão para correção M, versões 1–6. Nessas versões os
// blocos têm todos o mesmo tamanho, o que simplifica o entrelaçar.
const VERSOES: VersaoQr[] = [
  { versao: 1, dados: 16, correcaoPorBloco: 10, blocos: 1, alinhamento: [], bitsRestantes: 0 },
  { versao: 2, dados: 28, correcaoPorBloco: 16, blocos: 1, alinhamento: [6, 18], bitsRestantes: 7 },
  { versao: 3, dados: 44, correcaoPorBloco: 26, blocos: 1, alinhamento: [6, 22], bitsRestantes: 7 },
  { versao: 4, dados: 64, correcaoPorBloco: 18, blocos: 2, alinhamento: [6, 26], bitsRestantes: 7 },
  { versao: 5, dados: 86, correcaoPorBloco: 24, blocos: 2, alinhamento: [6, 30], bitsRestantes: 7 },
  { versao: 6, dados: 108, correcaoPorBloco: 16, blocos: 4, alinhamento: [6, 34], bitsRestantes: 7 },
];

// GF(256) com polinômio primitivo x^8+x^4+x^3+x^2+1 (0x11d).
const EXP = new Array<number>(512).fill(0);
const LOG = new Array<number>(256).fill(0);
{
  let valor = 1;
  for (let i = 0; i < 255; i += 1) {
    EXP[i] = valor;
    LOG[valor] = i;
    valor <<= 1;
    if (valor & 0x100) valor ^= 0x11d;
  }
  for (let i = 255; i < 512; i += 1) EXP[i] = EXP[i - 255];
}

function multiplicar(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return EXP[LOG[a] + LOG[b]];
}

function polinomioGerador(grau: number): number[] {
  let poli = [1];
  for (let i = 0; i < grau; i += 1) {
    const proximo = new Array<number>(poli.length + 1).fill(0);
    for (let j = 0; j < poli.length; j += 1) {
      proximo[j] ^= multiplicar(poli[j], EXP[i]);
      proximo[j + 1] ^= poli[j];
    }
    poli = proximo;
  }
  return poli;
}

function correcaoReedSolomon(dados: number[], grau: number): number[] {
  const gerador = polinomioGerador(grau);
  const resto = new Array<number>(grau).fill(0);
  for (const byte of dados) {
    const fator = byte ^ resto.shift()!;
    resto.push(0);
    // Gerador em coeficientes crescentes; o registrador usa os
    // coeficientes em ordem decrescente, sem o termo líder.
    for (let i = 0; i < grau; i += 1) {
      resto[i] ^= multiplicar(gerador[grau - 1 - i], fator);
    }
  }
  return resto;
}

function codewordsDeDados(bytes: number[], totalDados: number): number[] {
  const bits: number[] = [];
  const empurrar = (valor: number, quantidade: number) => {
    for (let i = quantidade - 1; i >= 0; i -= 1) {
      bits.push((valor >>> i) & 1);
    }
  };
  empurrar(0b0100, 4); // modo byte
  empurrar(bytes.length, 8); // comprimento (versões 1–9)
  for (const byte of bytes) empurrar(byte, 8);
  const capacidade = totalDados * 8;
  empurrar(0, Math.min(4, capacidade - bits.length)); // terminador
  while (bits.length % 8 !== 0) bits.push(0);
  const preenchimentos = [0xec, 0x11];
  for (let i = 0; bits.length < capacidade; i += 1) {
    empurrar(preenchimentos[i % 2], 8);
  }
  const codewords: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let j = 0; j < 8; j += 1) byte = (byte << 1) | bits[i + j];
    codewords.push(byte);
  }
  return codewords;
}

function entrelacar(dados: number[], versao: VersaoQr): number[] {
  const porBloco = versao.dados / versao.blocos;
  const blocosDados: number[][] = [];
  const blocosCorrecao: number[][] = [];
  for (let b = 0; b < versao.blocos; b += 1) {
    const bloco = dados.slice(b * porBloco, (b + 1) * porBloco);
    blocosDados.push(bloco);
    blocosCorrecao.push(correcaoReedSolomon(bloco, versao.correcaoPorBloco));
  }
  const saida: number[] = [];
  for (let i = 0; i < porBloco; i += 1) {
    for (const bloco of blocosDados) saida.push(bloco[i]);
  }
  for (let i = 0; i < versao.correcaoPorBloco; i += 1) {
    for (const bloco of blocosCorrecao) saida.push(bloco[i]);
  }
  return saida;
}

type Matriz = (boolean | null)[][];

function matrizBase(tamanho: number, alinhamento: number[]): Matriz {
  const matriz: Matriz = Array.from({ length: tamanho }, () =>
    new Array<boolean | null>(tamanho).fill(null),
  );
  const marcar = (x: number, y: number, escuro: boolean) => {
    if (x >= 0 && x < tamanho && y >= 0 && y < tamanho) matriz[y][x] = escuro;
  };
  // Padrões de localização nos três cantos, com separador claro.
  const localizador = (cx: number, cy: number) => {
    for (let dy = -4; dy <= 4; dy += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const distancia = Math.max(Math.abs(dx), Math.abs(dy));
        marcar(cx + dx, cy + dy, distancia !== 2 && distancia !== 4);
      }
    }
  };
  localizador(3, 3);
  localizador(tamanho - 4, 3);
  localizador(3, tamanho - 4);
  // Linhas de tempo.
  for (let i = 8; i < tamanho - 8; i += 1) {
    marcar(i, 6, i % 2 === 0);
    marcar(6, i, i % 2 === 0);
  }
  // Padrões de alinhamento (fora dos cantos dos localizadores).
  for (const cy of alinhamento) {
    for (const cx of alinhamento) {
      const canto =
        (cx === alinhamento[0] && cy === alinhamento[0]) ||
        (cx === alinhamento[alinhamento.length - 1] && cy === alinhamento[0]) ||
        (cx === alinhamento[0] && cy === alinhamento[alinhamento.length - 1]);
      if (canto) continue;
      for (let dy = -2; dy <= 2; dy += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          marcar(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
        }
      }
    }
  }
  // Módulo escuro fixo e reserva dos bits de formato.
  marcar(8, tamanho - 8, true);
  for (let i = 0; i < 9; i += 1) {
    if (matriz[8][i] === null) matriz[8][i] = false;
    if (matriz[i][8] === null) matriz[i][8] = false;
  }
  for (let i = 0; i < 8; i += 1) {
    if (matriz[8][tamanho - 1 - i] === null) matriz[8][tamanho - 1 - i] = false;
    if (matriz[tamanho - 1 - i][8] === null) matriz[tamanho - 1 - i][8] = false;
  }
  return matriz;
}

function colocarDados(matriz: Matriz, codewords: number[], bitsRestantes: number): void {
  const tamanho = matriz.length;
  const bits: number[] = [];
  for (const byte of codewords) {
    for (let i = 7; i >= 0; i -= 1) bits.push((byte >>> i) & 1);
  }
  for (let i = 0; i < bitsRestantes; i += 1) bits.push(0);
  let indice = 0;
  let subindo = true;
  for (let coluna = tamanho - 1; coluna >= 1; coluna -= 2) {
    if (coluna === 6) coluna = 5; // pula a coluna de tempo
    for (let passo = 0; passo < tamanho; passo += 1) {
      const linha = subindo ? tamanho - 1 - passo : passo;
      for (const x of [coluna, coluna - 1]) {
        if (matriz[linha][x] === null) {
          matriz[linha][x] = indice < bits.length ? bits[indice] === 1 : false;
          indice += 1;
        }
      }
    }
    subindo = !subindo;
  }
}

const MASCARAS: Array<(linha: number, coluna: number) => boolean> = [
  (l, c) => (l + c) % 2 === 0,
  (l) => l % 2 === 0,
  (_l, c) => c % 3 === 0,
  (l, c) => (l + c) % 3 === 0,
  (l, c) => (Math.floor(l / 2) + Math.floor(c / 3)) % 2 === 0,
  (l, c) => ((l * c) % 2) + ((l * c) % 3) === 0,
  (l, c) => (((l * c) % 2) + ((l * c) % 3)) % 2 === 0,
  (l, c) => (((l + c) % 2) + ((l * c) % 3)) % 2 === 0,
];

function aplicarMascara(base: Matriz, reservada: Matriz, mascara: number): boolean[][] {
  const tamanho = base.length;
  const saida: boolean[][] = [];
  for (let l = 0; l < tamanho; l += 1) {
    const linha: boolean[] = [];
    for (let c = 0; c < tamanho; c += 1) {
      let escuro = base[l][c] === true;
      if (reservada[l][c] === null && MASCARAS[mascara](l, c)) escuro = !escuro;
      linha.push(escuro);
    }
    saida.push(linha);
  }
  return saida;
}

/** Bits de formato para correção M (indicador 00) e a máscara dada. */
function bitsDeFormato(mascara: number): number {
  const dados = mascara; // 00 (M) seguido dos 3 bits da máscara
  let resto = dados;
  for (let i = 0; i < 10; i += 1) {
    resto = (resto << 1) ^ (((resto >>> 9) & 1) * 0x537);
  }
  return (((dados << 10) | (resto & 0x3ff)) ^ 0x5412) & 0x7fff;
}

function colocarFormato(matriz: boolean[][], mascara: number): void {
  const tamanho = matriz.length;
  const bits = bitsDeFormato(mascara);
  const bit = (i: number) => ((bits >>> i) & 1) === 1;
  for (let i = 0; i <= 5; i += 1) matriz[8][i] = bit(i);
  matriz[8][7] = bit(6);
  matriz[8][8] = bit(7);
  matriz[7][8] = bit(8);
  for (let i = 9; i < 15; i += 1) matriz[14 - i][8] = bit(i);
  for (let i = 0; i < 8; i += 1) matriz[tamanho - 1 - i][8] = bit(i);
  for (let i = 8; i < 15; i += 1) matriz[8][tamanho - 15 + i] = bit(i);
  matriz[tamanho - 8][8] = true;
}

function penalidade(matriz: boolean[][]): number {
  const tamanho = matriz.length;
  let pontos = 0;
  // Regra 1: sequências de 5+ módulos iguais em linha/coluna.
  const sequencias = (linha: boolean[]) => {
    let total = 0;
    let atual = linha[0];
    let comprimento = 1;
    for (let i = 1; i < linha.length; i += 1) {
      if (linha[i] === atual) comprimento += 1;
      else {
        if (comprimento >= 5) total += comprimento - 2;
        atual = linha[i];
        comprimento = 1;
      }
    }
    if (comprimento >= 5) total += comprimento - 2;
    return total;
  };
  for (let l = 0; l < tamanho; l += 1) {
    pontos += sequencias(matriz[l]);
    pontos += sequencias(matriz.map((linha) => linha[l]));
  }
  // Regra 2: blocos 2x2 da mesma cor.
  for (let l = 0; l < tamanho - 1; l += 1) {
    for (let c = 0; c < tamanho - 1; c += 1) {
      const cor = matriz[l][c];
      if (matriz[l][c + 1] === cor && matriz[l + 1][c] === cor && matriz[l + 1][c + 1] === cor) {
        pontos += 3;
      }
    }
  }
  // Regra 3: padrão parecido com o localizador.
  const padrao = [true, false, true, true, true, false, true, false, false, false, false];
  const invertido = [...padrao].reverse();
  const confere = (linha: boolean[], inicio: number, alvo: boolean[]) =>
    alvo.every((valor, i) => linha[inicio + i] === valor);
  for (let l = 0; l < tamanho; l += 1) {
    const coluna = matriz.map((linha) => linha[l]);
    for (let i = 0; i + 11 <= tamanho; i += 1) {
      if (confere(matriz[l], i, padrao) || confere(matriz[l], i, invertido)) pontos += 40;
      if (confere(coluna, i, padrao) || confere(coluna, i, invertido)) pontos += 40;
    }
  }
  // Regra 4: proporção de módulos escuros longe de 50%.
  const escuros = matriz.flat().filter(Boolean).length;
  const percentual = (escuros * 100) / (tamanho * tamanho);
  pontos += Math.floor(Math.abs(percentual - 50) / 5) * 10;
  return pontos;
}

/**
 * Matriz do QR (true = módulo escuro), sem a margem clara —
 * quem desenha acrescenta a margem de 4 módulos.
 */
export function matrizQr(texto: string): boolean[][] {
  const bytes = [...new TextEncoder().encode(texto)];
  const versao = VERSOES.find((item) => bytes.length + 2 <= item.dados);
  if (!versao) throw new Error('Texto longo demais para o QR do Telão.');
  const dados = codewordsDeDados(bytes, versao.dados);
  const codewords = entrelacar(dados, versao);
  const tamanho = versao.versao * 4 + 17;
  const reservada = matrizBase(tamanho, versao.alinhamento);
  const comDados = matrizBase(tamanho, versao.alinhamento);
  colocarDados(comDados, codewords, versao.bitsRestantes);
  let melhor: boolean[][] | null = null;
  let menorPenalidade = Infinity;
  for (let mascara = 0; mascara < 8; mascara += 1) {
    const candidata = aplicarMascara(comDados, reservada, mascara);
    colocarFormato(candidata, mascara);
    const pontos = penalidade(candidata);
    if (pontos < menorPenalidade) {
      menorPenalidade = pontos;
      melhor = candidata;
    }
  }
  return melhor!;
}
