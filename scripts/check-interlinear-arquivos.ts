/**
 * Prova dos arquivos do interlinear (1 jan 2027): manifesto confere
 * com os arquivos (bytes + sha256), total de tokens bate com a base
 * exportada, amostras conhecidas decodificam certo e nenhum código
 * do cliente/servidor consulta mais a tabela interlinear_words.
 * Só leitura local, sem rede.
 */
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DIR = path.join(ROOT, 'public', 'dados', 'interlinear');
let falhas = 0;
function ok(cond: boolean, nome: string) {
  if (!cond) {
    falhas += 1;
    console.error(`FALHA: ${nome}`);
  }
}

const manifesto = JSON.parse(
  readFileSync(path.join(DIR, 'manifesto-v1.json'), 'utf8'),
);
ok(manifesto.totalTokens === 443061, `total 443061 (veio ${manifesto.totalTokens})`);
ok(Object.keys(manifesto.livros).length === 66, '66 livros no manifesto');

let somaLivros = 0;
for (const [livro, info] of Object.entries<any>(manifesto.livros)) {
  const bruto = readFileSync(path.join(DIR, info.arquivo));
  ok(bruto.length === info.bytes, `${livro} bytes`);
  ok(
    createHash('sha256').update(bruto).digest('hex') === info.sha256,
    `${livro} sha256`,
  );
  const dados = JSON.parse(bruto.toString('utf8')).dados;
  ok(dados.livro === livro && dados.total === info.tokens, `${livro} total`);
  let contados = 0;
  for (const cap of Object.values<any>(dados.capitulos)) {
    for (const vers of Object.values<any>(cap)) contados += vers.length;
  }
  ok(contados === info.tokens, `${livro} tokens contados ${contados}`);
  somaLivros += info.tokens;
}
ok(somaLivros === manifesto.totalTokens, 'soma dos livros = total');

let somaOcorrencias = 0;
for (const [faixa, info] of Object.entries<any>(manifesto.ocorrencias)) {
  const bruto = readFileSync(path.join(DIR, info.arquivo));
  ok(bruto.length === info.bytes, `ocorrencias ${faixa} bytes`);
  ok(
    createHash('sha256').update(bruto).digest('hex') === info.sha256,
    `ocorrencias ${faixa} sha256`,
  );
  const dados = JSON.parse(bruto.toString('utf8')).dados;
  let contadas = 0;
  for (const lista of Object.values<any>(dados.codigos)) contadas += lista.length;
  ok(contadas === info.ocorrencias, `ocorrencias ${faixa} contadas`);
  somaOcorrencias += info.ocorrencias;
}
ok(somaOcorrencias === 436613, `ocorrências com Strong 436613 (veio ${somaOcorrencias})`);

// Amostras conhecidas
const gen = JSON.parse(readFileSync(path.join(DIR, 'gen-v1.json'), 'utf8')).dados;
const gen11 = gen.capitulos['1']['1'];
ok(gen11.length === 7, `Gênesis 1:1 com 7 tokens (veio ${gen11.length})`);
ok(gen11[0][4] === 'H7225', 'Gênesis 1:1 primeiro Strong H7225');
ok(
  gen.vocab.semPontos[gen11[0][10]] === 'בראשית',
  'Gênesis 1:1 primeira palavra bereshit',
);

const sal = JSON.parse(readFileSync(path.join(DIR, 'sal-v1.json'), 'utf8')).dados;
const sal119 = Object.values<any>(sal.capitulos['119']).reduce(
  (n, vers) => n + vers.length,
  0,
);
ok(sal119 > 1000, `Salmo 119 inteiro no arquivo (${sal119} tokens)`);

const joa = JSON.parse(readFileSync(path.join(DIR, 'joa-v1.json'), 'utf8')).dados;
ok(joa.capitulos['1']['1'][0][4] === 'G1722', 'João 1:1 primeiro Strong G1722');

const h7000 = JSON.parse(
  readFileSync(path.join(DIR, 'ocorrencias-H7000-v1.json'), 'utf8'),
).dados;
const h7225 = h7000.codigos['H7225'];
ok(Array.isArray(h7225) && h7225.length > 0, 'H7225 tem ocorrências');
ok(
  h7225[0][0] === 0 && h7225[0][1] === 1 && h7225[0][2] === 1,
  'H7225 primeira ocorrência em Gênesis 1:1',
);

// Nenhuma consulta direta à tabela restou no cliente/servidor
// (comentários históricos podem citar o nome).
function varrer(dir: string): string[] {
  const achados: string[] = [];
  for (const nome of readdirSync(dir, { withFileTypes: true })) {
    const caminho = path.join(dir, nome.name);
    if (nome.isDirectory()) achados.push(...varrer(caminho));
    else if (/\.(ts|tsx)$/.test(nome.name)) {
      const texto = readFileSync(caminho, 'utf8');
      for (const linha of texto.split('\n')) {
        const limpa = linha.trim();
        if (
          limpa.includes('interlinear_words') &&
          !limpa.startsWith('*') &&
          !limpa.startsWith('//')
        ) {
          achados.push(`${path.relative(ROOT, caminho)}: ${limpa}`);
        }
      }
    }
  }
  return achados;
}
const restantes = [...varrer(path.join(ROOT, 'src')), ...varrer(path.join(ROOT, 'api'))];
ok(restantes.length === 0, `sem consulta à tabela (restou: ${restantes.join(' | ')})`);

if (falhas > 0) {
  console.error(`check-interlinear-arquivos: ${falhas} falha(s)`);
  process.exit(1);
}
console.log(
  `check-interlinear-arquivos: OK — 443.061 tokens, 66 livros, ${somaOcorrencias} ocorrências, Salmo 119 com ${sal119} tokens`,
);
