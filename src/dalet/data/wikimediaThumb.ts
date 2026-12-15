/**
 * Miniatura direta da Wikimedia Commons (lote 3 de velocidade).
 *
 * `Special:FilePath` responde com dois redirecionamentos antes da
 * imagem. A URL direta em `thumb.wikimedia.org` dispensa os dois, mas
 * exige as pastas derivadas do MD5 do nome do arquivo e só aceita as
 * larguras padrão da Wikimedia. Este ajudante é puro (sem imports),
 * para a tela e o servidor usarem a mesma regra; arte, crédito e
 * licença continuam nos dados de cada tela, sem mudança.
 */

const LARGURAS_PADRAO = [20, 40, 60, 120, 250, 330, 500, 960, 1280, 1920, 3840];

const S = [
  7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
  5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
  4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
  6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21,
];

const K = Array.from({ length: 64 }, (_, i) =>
  Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32),
);

function rotacionar(x: number, c: number): number {
  return (x << c) | (x >>> (32 - c));
}

/** MD5 em hexadecimal dos bytes UTF-8 do texto (só para a pasta da miniatura). */
function md5Hex(texto: string): string {
  const bytes = Array.from(new TextEncoder().encode(texto));
  const bits = bytes.length * 8;
  bytes.push(0x80);
  while (bytes.length % 64 !== 56) bytes.push(0);
  for (let i = 0; i < 8; i += 1) {
    bytes.push(Math.floor(bits / 2 ** (8 * i)) % 256);
  }

  let a0 = 0x67452301;
  let b0 = 0xefcdab89;
  let c0 = 0x98badcfe;
  let d0 = 0x10325476;

  for (let bloco = 0; bloco < bytes.length; bloco += 64) {
    const m: number[] = [];
    for (let i = 0; i < 16; i += 1) {
      const j = bloco + i * 4;
      m.push(bytes[j] | (bytes[j + 1] << 8) | (bytes[j + 2] << 16) | (bytes[j + 3] << 24));
    }
    let a = a0;
    let b = b0;
    let c = c0;
    let d = d0;
    for (let i = 0; i < 64; i += 1) {
      let f: number;
      let g: number;
      if (i < 16) {
        f = (b & c) | (~b & d);
        g = i;
      } else if (i < 32) {
        f = (d & b) | (~d & c);
        g = (5 * i + 1) % 16;
      } else if (i < 48) {
        f = b ^ c ^ d;
        g = (3 * i + 5) % 16;
      } else {
        f = c ^ (b | ~d);
        g = (7 * i) % 16;
      }
      const soma = (a + f + K[i] + m[g]) | 0;
      a = d;
      d = c;
      c = b;
      b = (b + rotacionar(soma, S[i])) | 0;
    }
    a0 = (a0 + a) | 0;
    b0 = (b0 + b) | 0;
    c0 = (c0 + c) | 0;
    d0 = (d0 + d) | 0;
  }

  return [a0, b0, c0, d0]
    .map((n) =>
      [0, 8, 16, 24]
        .map((deslocamento) => ((n >>> deslocamento) & 0xff).toString(16).padStart(2, '0'))
        .join(''),
    )
    .join('');
}

function nomeCanonico(file: string): string {
  let nome = file;
  try {
    nome = decodeURIComponent(file);
  } catch {
    nome = file;
  }
  return nome.replace(/ /g, '_');
}

function larguraPadrao(width: number): number {
  return LARGURAS_PADRAO.find((largura) => largura >= width) ?? 3840;
}

/** URL direta da miniatura, na largura padrão igual ou logo acima da pedida. */
export function wikimediaThumb(file: string, width = 500): string {
  const nome = nomeCanonico(file);
  const hash = md5Hex(nome);
  const largura = larguraPadrao(width);
  const codificado = encodeURIComponent(nome);
  return `https://thumb.wikimedia.org/wikipedia/commons/thumb/${hash[0]}/${hash.slice(0, 2)}/${codificado}/${largura}px-${codificado}`;
}

/** `srcSet` com larguras padrão da Wikimedia, para o aparelho escolher. */
export function wikimediaSrcSet(file: string, widths: number[]): string {
  const padroes = [...new Set(widths.map(larguraPadrao))].sort((a, b) => a - b);
  return padroes.map((largura) => `${wikimediaThumb(file, largura)} ${largura}w`).join(', ');
}
