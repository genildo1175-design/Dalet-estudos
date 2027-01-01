/**
 * Prova do Telão Fase 1 (1 jan 2027): estado, anterior/próximo,
 * código do link, QR gerado no aparelho e o SQL da migration 011.
 * Sem rede: a parte da base é conferida no texto da migration e
 * o comportamento ao vivo fica para depois do SQL rodado.
 */
import { readFileSync } from 'node:fs';
import {
  codigoDoCaminho,
  estadoVizinho,
  limitarTamanho,
  linkDoTelao,
  montarEstadoVersiculo,
  validarEstadoTelao,
} from '../src/dalet/core/telaoService';
import { matrizQr } from '../src/dalet/telao/qrTelao';

let verificacoes = 0;
function conferir(condicao: boolean, rotulo: string): void {
  verificacoes += 1;
  if (!condicao) throw new Error(`FALHOU: ${rotulo}`);
}

const versiculos = [
  { numero: 16, texto: 'Porque Deus amou o mundo de tal maneira…' },
  { numero: 17, texto: 'Porque Deus enviou o seu Filho ao mundo…' },
  { numero: 18, texto: 'Quem crê nele não é condenado…' },
];
const estado = montarEstadoVersiculo({
  livroId: 'joa',
  livro: 'João',
  capitulo: 3,
  versiculo: 16,
  texto: versiculos[0].texto,
  traducao: 'ARC',
  versiculos,
  prefs: { tamanho: 120, tema: 'claro' },
});
conferir(estado.tipo === 'versiculo', 'estado de versículo monta');
if (estado.tipo === 'versiculo') {
  conferir(estado.referencia === 'João 3:16', 'referência exata');
  conferir(estado.tamanho === 120 && estado.tema === 'claro', 'prefs no estado');
  const proximo = estadoVizinho(estado, 1);
  conferir(
    proximo?.tipo === 'versiculo' && proximo.versiculo === 17 &&
      proximo.referencia === 'João 3:17' && proximo.texto === versiculos[1].texto,
    'próximo dentro do capítulo',
  );
  conferir(estadoVizinho(estado, -1) === null, 'sem anterior no começo da lista');
  const ultimo = estadoVizinho(proximo!, 1);
  conferir(
    ultimo?.tipo === 'versiculo' && ultimo.versiculo === 18 &&
      estadoVizinho(ultimo, 1) === null,
    'sem próximo no fim do capítulo',
  );
}
conferir(validarEstadoTelao(null).tipo === 'espera', 'estado vazio vira espera');
conferir(validarEstadoTelao({ tipo: 'x' }).tipo === 'espera', 'tipo errado vira espera');
conferir(
  validarEstadoTelao({ tipo: 'versiculo', versiculo: 0, capitulo: 3, texto: 'x' }).tipo ===
    'espera',
  'versículo inválido vira espera',
);
conferir(validarEstadoTelao({ tipo: 'preto' }).tipo === 'preto', 'tela preta válida');
conferir(limitarTamanho(500) === 180 && limitarTamanho(1) === 60, 'tamanho limitado');
conferir(limitarTamanho('nada') === 100, 'tamanho ilegível volta a 100');

conferir(codigoDoCaminho('/telao/0123456789abcdef') === '0123456789abcdef', 'código do caminho');
conferir(codigoDoCaminho('/telao/0123456789ABCDEF/') === '0123456789abcdef', 'código maiúsculo normaliza');
conferir(codigoDoCaminho('/telao/curto') === null, 'código curto não abre TV');
conferir(codigoDoCaminho('/') === null, 'raiz não é TV');
conferir(
  linkDoTelao('0123456789abcdef', 'https://dalet-estudos.vercel.app/') ===
    'https://dalet-estudos.vercel.app/telao/0123456789abcdef',
  'link do telão',
);

// --- QR: estrutura, formato, ida e volta e Reed–Solomon ---
const link = 'https://dalet-estudos.vercel.app/telao/0123456789abcdef';
const matriz = matrizQr(link);
conferir(matriz.length === 33, 'link de 54 caracteres cai na versão 4 (33x33)');
conferir(matriz.every((linha) => linha.length === 33), 'matriz quadrada');
// Localizadores nos três cantos.
for (const [cx, cy] of [[3, 3], [29, 3], [3, 29]] as const) {
  conferir(matriz[cy][cx] === true, `centro do localizador ${cx},${cy}`);
  conferir(matriz[cy - 3][cx - 3] === true, `borda do localizador ${cx},${cy}`);
  conferir(matriz[cy - 2][cx] === false, `anel claro do localizador ${cx},${cy}`);
}
conferir(matriz[6][8] === true && matriz[6][9] === false, 'linha de tempo alterna');
conferir(matriz[33 - 8][8] === true, 'módulo escuro fixo');

// Bits de formato: BCH válido e correção M (indicador 00).
function bitsFormato(m: boolean[][]): number {
  let bits = 0;
  for (let i = 0; i <= 5; i += 1) if (m[8][i]) bits |= 1 << i;
  if (m[8][7]) bits |= 1 << 6;
  if (m[8][8]) bits |= 1 << 7;
  if (m[7][8]) bits |= 1 << 8;
  for (let i = 9; i < 15; i += 1) if (m[14 - i][8]) bits |= 1 << i;
  return bits;
}
const formato = bitsFormato(matriz) ^ 0x5412;
conferir((formato >>> 13) === 0, 'formato declara correção M');
const mascara = (formato >>> 10) & 0b111;
{
  let resto = formato >>> 10;
  for (let i = 0; i < 10; i += 1) {
    resto = (resto << 1) ^ (((resto >>> 9) & 1) * 0x537);
  }
  conferir((resto & 0x3ff) === (formato & 0x3ff), 'BCH do formato confere');
}

// Ida e volta: desmascara, lê os codewords na ordem do padrão,
// desentrelaça os 2 blocos da versão 4-M e confere modo, tamanho,
// texto e síndrome zero do Reed–Solomon de cada bloco.
const MASCARAS: Array<(l: number, c: number) => boolean> = [
  (l, c) => (l + c) % 2 === 0,
  (l) => l % 2 === 0,
  (_l, c) => c % 3 === 0,
  (l, c) => (l + c) % 3 === 0,
  (l, c) => (Math.floor(l / 2) + Math.floor(c / 3)) % 2 === 0,
  (l, c) => ((l * c) % 2) + ((l * c) % 3) === 0,
  (l, c) => (((l * c) % 2) + ((l * c) % 3)) % 2 === 0,
  (l, c) => (((l + c) % 2) + ((l * c) % 3)) % 2 === 0,
];
function reservado(l: number, c: number, tamanho: number): boolean {
  if (l === 6 || c === 6) return true;
  if (l <= 8 && c <= 8) return true;
  if (l <= 8 && c >= tamanho - 8) return true;
  if (l >= tamanho - 8 && c <= 8) return true;
  // Alinhamento da versão 4: centro (26,26), 5x5.
  if (Math.abs(l - 26) <= 2 && Math.abs(c - 26) <= 2) return true;
  return false;
}
{
  const tamanho = matriz.length;
  const bits: number[] = [];
  let subindo = true;
  for (let coluna = tamanho - 1; coluna >= 1; coluna -= 2) {
    if (coluna === 6) coluna = 5;
    for (let passo = 0; passo < tamanho; passo += 1) {
      const linha = subindo ? tamanho - 1 - passo : passo;
      for (const x of [coluna, coluna - 1]) {
        if (reservado(linha, x, tamanho)) continue;
        let escuro = matriz[linha][x];
        if (MASCARAS[mascara](linha, x)) escuro = !escuro;
        bits.push(escuro ? 1 : 0);
      }
    }
    subindo = !subindo;
  }
  const codewords: number[] = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) {
    let byte = 0;
    for (let j = 0; j < 8; j += 1) byte = (byte << 1) | bits[i + j];
    codewords.push(byte);
  }
  conferir(codewords.length === 100, 'versão 4 tem 100 codewords');
  // Desentrelaça: 64 de dados (2 blocos de 32) + 36 de correção (2x18).
  const blocos: number[][] = [[], []];
  for (let i = 0; i < 64; i += 1) blocos[i % 2].push(codewords[i]);
  const dados = [...blocos[0], ...blocos[1]];
  const correcoes: number[][] = [[], []];
  for (let i = 0; i < 36; i += 1) correcoes[i % 2].push(codewords[64 + i]);
  // Modo byte + comprimento + texto.
  const fluxo: number[] = [];
  for (const byte of dados) for (let i = 7; i >= 0; i -= 1) fluxo.push((byte >>> i) & 1);
  const ler = (inicio: number, quantidade: number) =>
    fluxo.slice(inicio, inicio + quantidade).reduce((acc, bit) => (acc << 1) | bit, 0);
  conferir(ler(0, 4) === 0b0100, 'QR em modo byte');
  conferir(ler(4, 8) === link.length, 'QR com o comprimento do link');
  let textoLido = '';
  for (let i = 0; i < link.length; i += 1) {
    textoLido += String.fromCharCode(ler(12 + i * 8, 8));
  }
  conferir(textoLido === link, 'QR guarda o link exato');
  // Síndrome zero: dados+correção divisível pelo gerador.
  const EXP = new Array<number>(512).fill(0);
  const LOG = new Array<number>(256).fill(0);
  let valor = 1;
  for (let i = 0; i < 255; i += 1) {
    EXP[i] = valor;
    LOG[valor] = i;
    valor <<= 1;
    if (valor & 0x100) valor ^= 0x11d;
  }
  for (let i = 255; i < 512; i += 1) EXP[i] = EXP[i - 255];
  const mult = (a: number, b: number) => (a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]]);
  for (let b = 0; b < 2; b += 1) {
    const bloco = [...blocos[b], ...correcoes[b]];
    for (let raiz = 0; raiz < 18; raiz += 1) {
      let soma = 0;
      for (const byte of bloco) soma = mult(soma, EXP[raiz]) ^ byte;
      conferir(soma === 0, `síndrome zero bloco ${b} raiz ${raiz}`);
    }
  }
}

// --- SQL da migration 011 ---
const sql = readFileSync(
  new URL('../supabase/migrations/011_telao.sql', import.meta.url),
  'utf8',
);
for (const trecho of [
  'create table if not exists public.dalet_telao',
  'enable row level security',
  'revoke all on table public.dalet_telao from anon, authenticated',
  'dalet_telao_meu',
  'dalet_telao_salvar',
  'dalet_telao_novo_link',
  'dalet_telao_ler',
  'grant execute on function public.dalet_telao_ler(text) to anon, authenticated',
  'auth.uid()',
]) {
  conferir(sql.includes(trecho), `SQL contém ${trecho}`);
}
conferir(!/service_role|senha|password/i.test(sql.replace(/--.*$/gm, '')), 'SQL sem segredo');

console.log(`Telão Fase 1 conferido: ${verificacoes} verificações verdes.`);
