/**
 * Prova dos links bíblicos (22 dez 2026): toda referência registrada
 * no app (bookId + capítulo + versículo) resolve para um livro real
 * do catálogo dos 66, com capítulo dentro do livro — código antigo
 * (jdg, luk, act…) é traduzido pelo mapa único do core, nunca cai
 * em Gênesis. E nenhum adaptador de módulo abre o Leitor a partir
 * de uma referência específica sem mandar o destino exato.
 * Roda com `npm run links-biblicos` (incluído no `npm run check`).
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import {
  abrirVersiculo,
  decodeDestinoLegado,
  normalizarBookIdCanonico,
} from '../src/dalet/core/destinos';
import { BIBLICAL_BOOKS } from '../src/dalet/core/biblicalBooks';
import { parseBibleReference } from '../src/dalet/core/bibleReference';

let passed = 0;
function check(name: string, condition: boolean) {
  if (!condition) throw new Error(`FALHOU: ${name}`);
  passed += 1;
  console.log(`ok - ${name}`);
}

const catalogo = new Map(BIBLICAL_BOOKS.map((b) => [b.id, b]));
check('catálogo tem 66 livros', catalogo.size === 66);

// O caso relatado: Juízes gravado como jdg abre Juízes, não Gênesis.
const juizes = abrirVersiculo('jdg', 5, 11);
check(
  'Juízes (jdg) resolve para jui 5:11',
  juizes.tipo === 'versiculo' &&
    juizes.bookId === 'jui' &&
    juizes.chapter === 5 &&
    juizes.verse === 11,
);
check(
  'destino salvo antigo ref:jdg:18:29 abre Juízes',
  decodeDestinoLegado('ref:jdg:18:29')?.tipo === 'versiculo' &&
    (decodeDestinoLegado('ref:jdg:18:29') as { bookId: string }).bookId ===
      'jui',
);
check(
  'sem edição, destino preserva a tradução do Leitor',
  juizes.tipo === 'versiculo' && juizes.edition === undefined,
);
check(
  'referência em texto Juízes 13:1 resolve exata',
  parseBibleReference('Juízes 13:1')?.bookId === 'jui',
);

function arquivos(dir: string): string[] {
  return readdirSync(dir).flatMap((nome) => {
    const caminho = join(dir, nome);
    return statSync(caminho).isDirectory()
      ? arquivos(caminho)
      : /\.(ts|tsx)$/.test(nome)
        ? [caminho]
        : [];
  });
}

// Varredura: todo bookId literal registrado resolve para livro real,
// e capítulo literal ao lado dele cabe no livro.
const padraoRef =
  /bookId:\s*'([a-z0-9]+)'\s*,\s*(?:bookName:\s*'[^']*'\s*,\s*)?chapter:\s*(\d+)(?:\s*,\s*verse:\s*(\d+))?/g;
const padraoSolto = /bookId:\s*'([a-z0-9]+)'/g;
let referencias = 0;
let codigosAntigos = 0;
const problemas: string[] = [];
for (const arquivo of arquivos('src')) {
  const texto = readFileSync(arquivo, 'utf8');
  for (const m of texto.matchAll(padraoRef)) {
    referencias += 1;
    const canonico = normalizarBookIdCanonico(m[1]);
    if (canonico !== m[1]) codigosAntigos += 1;
    const livro = catalogo.get(canonico);
    if (!livro) {
      problemas.push(`${arquivo}: bookId '${m[1]}' sem livro no catálogo`);
    } else if (Number(m[2]) < 1 || Number(m[2]) > livro.chapters) {
      problemas.push(
        `${arquivo}: ${livro.name} capítulo ${m[2]} fora de 1–${livro.chapters}`,
      );
    } else if (m[3] !== undefined && Number(m[3]) < 1) {
      problemas.push(`${arquivo}: ${livro.name} versículo ${m[3]} inválido`);
    }
  }
  for (const m of texto.matchAll(padraoSolto)) {
    if (m[1] !== 'all' && !catalogo.has(normalizarBookIdCanonico(m[1]))) {
      problemas.push(`${arquivo}: bookId solto '${m[1]}' sem livro`);
    }
  }
}
check(
  `${referencias} referências registradas conferidas (${codigosAntigos} com código antigo traduzido)`,
  referencias > 1000,
);
if (problemas.length > 0) {
  throw new Error(`FALHOU: referências quebradas:\n${problemas.join('\n')}`);
}
check('nenhuma referência registrada quebrada', true);

// Adaptadores: openVerseInReader nunca navega ao Leitor sem destino.
let adaptadores = 0;
for (const arquivo of arquivos('src/dalet/modules')) {
  const texto = readFileSync(arquivo, 'utf8');
  const idx = texto.indexOf('openVerseInReader');
  if (idx < 0) continue;
  adaptadores += 1;
  const trecho = texto.slice(idx, idx + 1600);
  const semDestino = /onNavigateModule\('leitura-biblica'\);/.test(trecho);
  check(
    `${arquivo.split('/').pop()}: referência abre com destino exato`,
    !semDestino,
  );
}
check(`${adaptadores} adaptadores com openVerseInReader conferidos`, adaptadores >= 15);

console.log(`\nLinks bíblicos: ${passed} verificações aprovadas.`);
