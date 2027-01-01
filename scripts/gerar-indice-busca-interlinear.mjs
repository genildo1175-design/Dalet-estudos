#!/usr/bin/env node
/**
 * Gera o índice de busca do interlinear (1 jan 2027) a partir dos
 * arquivos por livro já exportados (public/dados/interlinear/<livro>-v1.json).
 *
 * Por quê: a Pesquisa Avançada (raiz hebraica/grega) e a Análise
 * Morfológica buscavam por trecho em qualquer token via RPC do
 * Supabase sobre interlinear_words (291 MB). Com os tokens em
 * arquivos, a busca por trecho roda na função do servidor
 * (api/busca-interlinear.ts) sobre este índice compacto, um arquivo
 * por testamento — o celular só recebe a página de resultados.
 *
 * Token do índice:
 * [livroIdx, capítulo, versículo, ordem, originalIdx, semPontosIdx,
 *  translitIdx, raizIdx, strong, códigoMorfIdx, morfologiaIdx,
 *  classeIdx] — índice -1 = campo vazio; livroIdx é a posição
 * canônica (0 = Gênesis … 65 = Apocalipse), igual às ocorrências.
 *
 * Só leitura dos arquivos locais; não consulta nem apaga nada no
 * Supabase. Rodar de novo regenera os dois arquivos iguais.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const DIR = path.join(process.cwd(), 'public', 'dados', 'interlinear');

// Ordem canônica dos 66 livros (mesma de core/biblicalBooks.ts).
const LIVROS = [
  'gen', 'exo', 'lev', 'num', 'deu', 'jos', 'jui', 'rut', '1sa', '2sa',
  '1re', '2re', '1cr', '2cr', 'esd', 'nee', 'est', 'jo', 'sal', 'pro',
  'ecl', 'can', 'isa', 'jer', 'lam', 'eze', 'dan', 'ose', 'joe', 'amo',
  'oba', 'jon', 'miq', 'nau', 'hab', 'sof', 'age', 'zac', 'mal',
  'mat', 'mar', 'luc', 'joa', 'ato', 'rom', '1co', '2co', 'gal', 'efe',
  'fil', 'col', '1te', '2te', '1ti', '2ti', 'tit', 'flm', 'heb', 'tia',
  '1pe', '2pe', '1jo', '2jo', '3jo', 'jud', 'apo',
];

function novoVocab() {
  return {
    original: [], semPontos: [], translit: [], raiz: [],
    codigo: [], morfologia: [], classe: [],
    mapas: {
      original: new Map(), semPontos: new Map(), translit: new Map(),
      raiz: new Map(), codigo: new Map(), morfologia: new Map(),
      classe: new Map(),
    },
  };
}

function indice(vocab, campo, valor) {
  if (valor == null || valor === '') return -1;
  const mapa = vocab.mapas[campo];
  let idx = mapa.get(valor);
  if (idx === undefined) {
    idx = vocab[campo].length;
    vocab[campo].push(valor);
    mapa.set(valor, idx);
  }
  return idx;
}

const testamentos = {
  at: { vocab: novoVocab(), tokens: [] },
  nt: { vocab: novoVocab(), tokens: [] },
};

LIVROS.forEach((livroId, livroIdx) => {
  const dados = JSON.parse(
    readFileSync(path.join(DIR, `${livroId}-v1.json`), 'utf8'),
  ).dados;
  const alvo = livroIdx < 39 ? testamentos.at : testamentos.nt;
  const v = dados.vocab;
  const campoLivro = (lista, idx) => (idx >= 0 ? lista[idx] : null);
  const capitulos = Object.keys(dados.capitulos)
    .map(Number)
    .sort((a, b) => a - b);
  for (const capitulo of capitulos) {
    const versiculos = Object.keys(dados.capitulos[String(capitulo)])
      .map(Number)
      .sort((a, b) => a - b);
    for (const versiculo of versiculos) {
      const tokens =
        dados.capitulos[String(capitulo)][String(versiculo)];
      for (const t of tokens) {
        alvo.tokens.push([
          livroIdx,
          capitulo,
          versiculo,
          t[0],
          indice(alvo.vocab, 'original', t[1]),
          indice(alvo.vocab, 'semPontos', campoLivro(v.semPontos, t[10])),
          indice(alvo.vocab, 'translit', campoLivro(v.translit, t[2])),
          indice(alvo.vocab, 'raiz', campoLivro(v.raiz, t[9])),
          t[4] || '',
          indice(alvo.vocab, 'codigo', campoLivro(v.morfologiaCodigo, t[8])),
          indice(alvo.vocab, 'morfologia', campoLivro(v.morfologia, t[7])),
          indice(alvo.vocab, 'classe', campoLivro(v.classe, t[6])),
        ]);
      }
    }
  }
});

let total = 0;
for (const [nome, dados] of Object.entries(testamentos)) {
  const { mapas, ...vocab } = dados.vocab;
  const envelope = {
    versao: 1,
    fonte:
      'Índice de busca gerado dos arquivos por livro do interlinear ' +
      '(exportados de interlinear_words em 1 jan 2027).',
    dados: { testamento: nome.toUpperCase(), total: dados.tokens.length, vocab, tokens: dados.tokens },
  };
  const arquivo = path.join(DIR, `busca-${nome}-v1.json`);
  writeFileSync(arquivo, JSON.stringify(envelope));
  total += dados.tokens.length;
  console.log(
    `busca-${nome}-v1.json: ${dados.tokens.length} tokens, ` +
      `${JSON.stringify(envelope).length} bytes`,
  );
}
console.log(`total: ${total} tokens (esperado 443061)`);
if (total !== 443061) process.exit(1);
