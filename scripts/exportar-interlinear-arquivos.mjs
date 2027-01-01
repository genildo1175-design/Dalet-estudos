/**
 * Exporta public.interlinear_words (Supabase, só leitura pública) para
 * arquivos estáticos por livro em public/dados/interlinear/, para o
 * Dalet servir o interlinear pela Vercel e, depois de provado no ar,
 * liberar os ~291 MB da tabela no Supabase (exclusão é etapa separada,
 * com aprovação própria — este script NÃO apaga nada).
 *
 * Uso:
 *   VITE_SUPABASE_URL=... VITE_SUPABASE_ANON_KEY=... \
 *     node scripts/exportar-interlinear-arquivos.mjs
 *
 * Formato v1 de cada livro (<book_id>-v1.json), compacto:
 *   { livro, versao: 1, total, fontes: [...],
 *     vocab: { translit, pronuncia, lexico, classe, morfologia,
 *              morfologiaCodigo, raiz, semPontos },
 *     capitulos: { "<cap>": { "<vers>": [token, ...] } } }
 *   token = [ordem, original, translitIdx, pronunciaIdx, strong,
 *            lexicoIdx, classeIdx, morfologiaIdx, morfologiaCodigoIdx,
 *            raizIdx, semPontosIdx, textoPt, ordemPt]
 *   Índice -1 = campo vazio/null. textoPt/ordemPt null quando ausentes.
 *
 * Também gera:
 *   ocorrencias-<H|G><faixa de 500>-v1.json — índice por Strong
 *     (ficha do verbete sem baixar a Bíblia toda):
 *     { vocab: { translit, lexico, classe, morfologia,
 *                morfologiaCodigo },
 *       codigos: { "H7225": [[livroIdx, cap, vers, ordem, original,
 *         translitIdx, lexicoIdx, classeIdx, morfologiaIdx,
 *         morfologiaCodigoIdx], ...] } }
 *     livroIdx = posição (0-65) na ordem canônica de BIBLICAL_BOOKS.
 *   manifesto-v1.json — total geral, total por livro, bytes e sha256
 *     de cada arquivo, para conferência antes de publicar/apagar.
 */
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const OUT = path.join(ROOT, 'public', 'dados', 'interlinear');

const BOOKS = [
  'gen','exo','lev','num','deu','jos','jui','rut','1sa','2sa','1re','2re',
  '1cr','2cr','esd','nee','est','jo','sal','pro','ecl','can','isa','jer',
  'lam','eze','dan','ose','joe','amo','oba','jon','miq','nau','hab','sof',
  'age','zac','mal','mat','mar','luc','joa','ato','rom','1co','2co','gal',
  'efe','fil','col','1te','2te','1ti','2ti','tit','flm','heb','tia','1pe',
  '2pe','1jo','2jo','3jo','jud','apo',
];

const COLUMNS = [
  'book_id','chapter','verse','token_order','original_word',
  'original_unpointed','transliteration','pronunciation','strong_number',
  'lexical_meaning','part_of_speech','morphology','morphology_code',
  'root_word','portuguese_text','portuguese_order','source',
].join(',');

const url = (process.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
const anonKey = process.env.VITE_SUPABASE_ANON_KEY || '';
if (!url || !anonKey) {
  console.error('Defina VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY (chave anon pública).');
  process.exit(1);
}

async function fetchPage(bookId, offset) {
  const params = new URLSearchParams({
    select: COLUMNS,
    book_id: `eq.${bookId}`,
    order: 'chapter.asc,verse.asc,token_order.asc',
    limit: '1000',
    offset: String(offset),
  });
  const res = await fetch(`${url}/rest/v1/interlinear_words?${params}`, {
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${anonKey}`,
      Prefer: 'count=exact',
    },
  });
  if (!res.ok) throw new Error(`${bookId} offset ${offset}: HTTP ${res.status}`);
  const range = res.headers.get('content-range') || '';
  const total = Number(range.split('/')[1]);
  return { rows: await res.json(), total };
}

async function fetchBook(bookId) {
  const rows = [];
  let total = null;
  for (let offset = 0; ; offset += 1000) {
    const page = await fetchPage(bookId, offset);
    if (total === null) total = page.total;
    rows.push(...page.rows);
    if (page.rows.length < 1000) break;
  }
  if (rows.length !== total) {
    throw new Error(`${bookId}: exportadas ${rows.length} de ${total} linhas`);
  }
  return rows;
}

function vocabBuilder() {
  const list = [];
  const index = new Map();
  return {
    list,
    idx(value) {
      if (value === null || value === undefined || value === '') return -1;
      let i = index.get(value);
      if (i === undefined) {
        i = list.length;
        list.push(value);
        index.set(value, i);
      }
      return i;
    },
  };
}

const ocorrencias = new Map(); // shard -> { vocab..., codigos: Map }

function shardFor(code) {
  const m = /^([HG])(\d{1,4})$/.exec(code || '');
  if (!m) return null;
  return `${m[1]}${String(Math.floor(Number(m[2]) / 500) * 500).padStart(4, '0')}`;
}

function registrarOcorrencia(row) {
  const code = (row.strong_number || '').trim().toUpperCase();
  const shard = shardFor(code);
  if (!shard) return;
  let entry = ocorrencias.get(shard);
  if (!entry) {
    entry = {
      translit: vocabBuilder(),
      lexico: vocabBuilder(),
      classe: vocabBuilder(),
      morfologia: vocabBuilder(),
      morfologiaCodigo: vocabBuilder(),
      codigos: new Map(),
    };
    ocorrencias.set(shard, entry);
  }
  const list = entry.codigos.get(code) ?? [];
  list.push([
    BOOKS.indexOf(row.book_id),
    row.chapter,
    row.verse,
    row.token_order,
    row.original_word,
    entry.translit.idx(row.transliteration),
    entry.lexico.idx(row.lexical_meaning),
    entry.classe.idx(row.part_of_speech),
    entry.morfologia.idx(row.morphology),
    entry.morfologiaCodigo.idx(row.morphology_code),
  ]);
  entry.codigos.set(code, list);
}

async function writeJson(name, data) {
  const text = JSON.stringify(data);
  await writeFile(path.join(OUT, name), text);
  return {
    arquivo: name,
    bytes: Buffer.byteLength(text),
    sha256: createHash('sha256').update(text).digest('hex'),
  };
}

await mkdir(OUT, { recursive: true });
const manifesto = { versao: 1, totalTokens: 0, livros: {}, ocorrencias: {} };

// 4 livros por vez: rápido sem martelar o plano gratuito.
let cursor = 0;
async function worker() {
  while (cursor < BOOKS.length) {
    const bookId = BOOKS[cursor++];
    const rows = await fetchBook(bookId);
    const vocab = {
      translit: vocabBuilder(),
      pronuncia: vocabBuilder(),
      lexico: vocabBuilder(),
      classe: vocabBuilder(),
      morfologia: vocabBuilder(),
      morfologiaCodigo: vocabBuilder(),
      raiz: vocabBuilder(),
      semPontos: vocabBuilder(),
    };
    const capitulos = {};
    const fontes = new Set();
    for (const row of rows) {
      if (row.source) fontes.add(row.source);
      registrarOcorrencia(row);
      const cap = (capitulos[row.chapter] ??= {});
      const vers = (cap[row.verse] ??= []);
      vers.push([
        row.token_order,
        row.original_word,
        vocab.translit.idx(row.transliteration),
        vocab.pronuncia.idx(row.pronunciation),
        row.strong_number || '',
        vocab.lexico.idx(row.lexical_meaning),
        vocab.classe.idx(row.part_of_speech),
        vocab.morfologia.idx(row.morphology),
        vocab.morfologiaCodigo.idx(row.morphology_code),
        vocab.raiz.idx(row.root_word),
        vocab.semPontos.idx(row.original_unpointed),
        row.portuguese_text ?? null,
        row.portuguese_order ?? null,
      ]);
    }
    const info = await writeJson(`${bookId}-v1.json`, {
      versao: 1,
      dados: {
      livro: bookId,
      total: rows.length,
      fontes: [...fontes],
      vocab: Object.fromEntries(
        Object.entries(vocab).map(([k, v]) => [k, v.list]),
      ),
      capitulos,
      },
    });
    manifesto.livros[bookId] = { tokens: rows.length, ...info };
    manifesto.totalTokens += rows.length;
    console.log(`${bookId}: ${rows.length} tokens, ${info.bytes} bytes`);
  }
}
await Promise.all([worker(), worker(), worker(), worker()]);

for (const [shard, entry] of [...ocorrencias.entries()].sort()) {
  const codigos = {};
  let total = 0;
  for (const [code, list] of [...entry.codigos.entries()].sort()) {
    // Ordem canônica (livro, capítulo, versículo, ordem), como a ficha
    // ordenava no banco — mas por ordem de livro, não alfabética.
    list.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2] || a[3] - b[3]);
    codigos[code] = list;
    total += list.length;
  }
  const info = await writeJson(`ocorrencias-${shard}-v1.json`, {
    versao: 1,
    dados: {
    vocab: {
      translit: entry.translit.list,
      lexico: entry.lexico.list,
      classe: entry.classe.list,
      morfologia: entry.morfologia.list,
      morfologiaCodigo: entry.morfologiaCodigo.list,
    },
    codigos,
    },
  });
  manifesto.ocorrencias[shard] = { ocorrencias: total, ...info };
  console.log(`ocorrencias-${shard}: ${total} ocorrências, ${info.bytes} bytes`);
}

await writeJson('manifesto-v1.json', manifesto);
console.log(`TOTAL: ${manifesto.totalTokens} tokens em ${BOOKS.length} livros`);
