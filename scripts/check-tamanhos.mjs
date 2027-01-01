/**
 * Medição e teto de tamanho do build (desempenho, 24 dez 2026).
 *
 * Roda no fim do `npm run check`, depois do `npm run build`, e
 * imprime a medida de cada pedaço vigiado. Se algum passar do
 * teto, reprova: regressão de peso não passa calada. Subir um
 * teto é decisão consciente registrada no CONTINUIDADE.md, não
 * ajuste automático — teto novo sem motivo desfaz a prova.
 *
 * Tetos de 24 dez 2026, sobre a medida do dia com folga curta:
 * entrada 164 KB, Leitor 185 KB (com o índice leve de Nomes),
 * base de Nomes 712 KB (só baixa no toque num nome ou ao abrir
 * Nomes/busca), comentários clássicos 352 KB.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const TETOS = [
  // [rótulo, padrão do arquivo em dist/assets, teto bruto, teto gzip]
  ['entrada (index)', /^index-[^.]+\.js$/, 180_000, 52_000],
  ['React (vendor)', /^vendor-react-[^.]+\.js$/, 240_000, 75_000],
  ['página inicial', /^InicioModule-[^.]+\.js$/, 60_000, 17_000],
  ['Leitor', /^LeituraBiblicaModule-[^.]+\.js$/, 205_000, 60_000],
  ['carregador de Personagens/Nomes (base no servidor)', /^catalogoPessoas-[^.]+\.js$/, 10_000, 4_000],
  ['comentários clássicos', /^classicCommentary-[^.]+\.js$/, 390_000, 135_000],
  ['CSS da entrada', /^index-[^.]+\.css$/, 265_000, 42_000],
];
const TETO_MAIOR_JS = [1_100_000, 300_000];
// Teto total subiu de 9,50 para 9,55 MB em 24 dez 2026 e para
// 9,65, para 9,75 e para 9,85, para 9,95, para 10,05, para 10,15, para 10,25, para 10,35 e para 10,55 MB em 25 dez 2026 (decisões registradas no
// CONTINUIDADE.md): textos completos são pedaços preguiçosos
// que só baixam ao abrir a leitura — Lição XXI de Murray e os
// quarenta e três Personagens (Abraão, Jacó, José, Moisés, Elias, Isaías,
// Jeremias, Daniel, Saul, Davi, Salomão, Ezequias, Josias,
// Arão, Esdras, Caifás, Zacarias, Débora, Gideão, Sansão, Samuel,
// Pedro, João, Tiago, Paulo, Estêvão, Barnabé, Timóteo, Sara,
// Rute, Ester, Maria de Nazaré, Maria Madalena, Priscila,
// Faraó do Êxodo, Nabucodonosor, Ciro, Pilatos, Herodes Antipas,
// Neemias, João Batista, Gamaliel I e Herodes, o Grande — 43/43,
// total medido 10.477,4 KB, dentro do teto de 10,55 MB sem subir);
// entrada e inicialização não mudam.
// 25 dez 2026, lote 6 do Centro (Revista Dalet — Línguas
// Bíblicas, edição nº 1, pedaço preguiçoso próprio que só baixa
// ao abrir a revista): total medido 10.559,8 KB, teto sobe para
// 10,60 MB com motivo registrado e declarado para aprovação de
// Genildo na amostra do lote; entrada e inicialização não mudam.
// 25 dez 2026, lote 4 da Escatologia (Monte das Oliveiras,
// pedaço preguiçoso que só baixa ao abrir a revista): total
// medido 10.610,6 KB, teto sobe para 10,65 MB com motivo
// registrado e aprovado por Genildo junto com o lote às
// 18:08 -03; entrada e inicialização não mudam.
// 25 dez 2026, lote 7 da Escatologia (ressurreição, juízo,
// milênio e escolas, pedaço preguiçoso que só baixa ao abrir
// a revista): total medido 10.663,2 KB, teto sobe para
// 10,70 MB com motivo registrado e aprovado por Genildo junto
// com o lote às 19:40 -03; entrada e inicialização não mudam.
// 25 dez 2026, lote 2 do Simbolismo e Tipologia (elementos
// naturais e animais, pedaço preguiçoso que só baixa ao abrir
// a revista): total medido 10.718,5 KB, teto sobe para
// 10,75 MB com motivo registrado e aprovado por Genildo junto
// com o lote às 23:28 -03; entrada e inicialização não mudam.
// 25 dez 2026, lote 3 do Simbolismo e Tipologia (objetos, cores
// e materiais, pedaço preguiçoso que só baixa ao abrir a
// revista): total medido 10.752,2 KB, teto sobe para
// 10,80 MB com motivo registrado e aprovado por Genildo junto
// com o lote às 23:38 -03; entrada e inicialização não mudam.
// 25–26 dez 2026, lote 5 do Simbolismo e Tipologia
// (tabernáculo/templo e festas no símbolo, pedaço preguiçoso
// que só baixa ao abrir a revista): total medido 10.815,3 KB,
// teto sobe para 10,85 MB com motivo registrado e aprovado por
// Genildo junto com o lote às 00:01 -03 de 26 dez; entrada e
// inicialização não mudam.
// 26 dez 2026, lote 7 do Simbolismo e Tipologia (personagens
// tipológicos, pedaço preguiçoso que só baixa ao abrir a
// revista): total medido 10.888,3 KB, teto sobe para
// 10,90 MB com motivo registrado e aprovado por Genildo junto
// com o lote às 09:45 -03; entrada e inicialização não mudam.
// 26 dez 2026, lote 8 do Simbolismo e Tipologia (sonhos/visões
// e cristologia, pedaço preguiçoso que só baixa ao abrir a
// revista): total medido 10.930,6 KB, teto sobe para
// 10,95 MB com motivo registrado e aprovado por Genildo junto
// com o lote às 10:00 -03; entrada e inicialização não mudam.
// 26 dez 2026, lote 9 do Simbolismo e Tipologia (glossário,
// biblioteca e fechamento, pedaço preguiçoso que só baixa ao
// abrir a revista): total medido 10.962,7 KB, teto sobe para
// 11,00 MB com motivo registrado e aprovado por Genildo junto
// com o lote às 10:15 -03; entrada e inicialização não mudam.
// 26 dez 2026, lote 2 do Devocional (mais sete dias, pedaço
// preguiçoso que só baixa ao abrir o módulo): total medido
// 11.017,7 KB, teto sobe para 11,05 MB com motivo registrado
// e aprovado por Genildo junto com o lote às 20:26 -03;
// entrada e inicialização não mudam.
// 27 dez 2026, fundo Piano emocional (textos/podcast/pregação)
// + faixa 16 Childhood na Rádio: total conjunto medido
// 11.050,7 KB, teto sobe para 11,06 MB com motivo registrado
// e aprovado por Genildo às 00:04 -03; entrada e
// inicialização não mudam.
const TETO_TOTAL_JS = 11_060_000;

const arquivos = readdirSync('dist/assets');
const kb = (bytes) => `${(bytes / 1000).toFixed(1)} KB`;

let falhas = 0;
function medir(rotulo, nome, tetoBruto, tetoGzip) {
  const caminho = `dist/assets/${nome}`;
  const bruto = statSync(caminho).size;
  const gzip = gzipSync(readFileSync(caminho)).length;
  const estourou = bruto > tetoBruto || gzip > tetoGzip;
  if (estourou) falhas += 1;
  console.log(
    `${estourou ? 'ESTOUROU' : 'ok      '} ${rotulo}: ${kb(bruto)} ` +
      `(gzip ${kb(gzip)}; teto ${kb(tetoBruto)}/${kb(tetoGzip)}) ${nome}`,
  );
}

for (const [rotulo, padrao, tetoBruto, tetoGzip] of TETOS) {
  const achados = arquivos.filter((nome) => padrao.test(nome));
  if (achados.length !== 1) {
    falhas += 1;
    console.log(
      `ESTOUROU ${rotulo}: esperava 1 arquivo, achei ${achados.length} (${achados.join(', ') || 'nenhum'})`,
    );
    continue;
  }
  medir(rotulo, achados[0], tetoBruto, tetoGzip);
}

const js = arquivos.filter((nome) => nome.endsWith('.js'));
const maior = js
  .map((nome) => [nome, statSync(`dist/assets/${nome}`).size])
  .sort((a, b) => b[1] - a[1])[0];
medir('maior pedaço JS', maior[0], TETO_MAIOR_JS[0], TETO_MAIOR_JS[1]);

const totalJs = js.reduce(
  (soma, nome) => soma + statSync(`dist/assets/${nome}`).size,
  0,
);
// Dados grandes no servidor (29 dez 2026): JSON versionado em
// dist/dados, fora do JS, com cópia no aparelho depois de abrir.
for (const nome of ['nomes-v1.json', 'murray-permanecer-v1.json', 'personagens-v1.json', 'enoque-v1.json', 'jasar-v1.json', 'enoque-pt-v1.json', 'jasar-pt-v1.json', 'livros-contexto-v1.json', 'original-hebraico-1-v1.json', 'original-hebraico-2-v1.json', 'original-hebraico-3-v1.json', 'original-grego-v1.json', 'original-aramaico-v1.json', 'josefo/antiguidades-livro01-pt-v1.json', 'josefo/antiguidades-livro01-en-v1.json']) {
  try {
    const bruto = statSync(`dist/dados/${nome}`).size;
    console.log(`ok      dados no servidor: ${kb(bruto)} dados/${nome}`);
  } catch {
    falhas += 1;
    console.log(`ESTOUROU dados no servidor: faltou dist/dados/${nome}`);
  }
}
const totalEstourou = totalJs > TETO_TOTAL_JS;
if (totalEstourou) falhas += 1;
console.log(
  `${totalEstourou ? 'ESTOUROU' : 'ok      '} total JS do build: ${kb(totalJs)} ` +
    `em ${js.length} pedaços (teto ${kb(TETO_TOTAL_JS)})`,
);

if (falhas > 0) {
  console.error(
    `\n${falhas} teto(s) de tamanho estourado(s). Cortar peso ou, ` +
      'se o crescimento for decisão, subir o teto registrando o motivo.',
  );
  process.exit(1);
}
console.log('\nTamanhos dentro dos tetos.');
