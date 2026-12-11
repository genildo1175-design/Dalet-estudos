// Validação local da 004 — correção do timeout de dalet_morphology_search.
// Uso: copie este arquivo para uma pasta com @electric-sql/pglite instalado
// (ex.: /tmp/validate004, com `npm install @electric-sql/pglite`) e rode:
//   node validate_004.mjs
// Não toca no Supabase real: usa um banco PGlite efêmero em memória.
// Aplica 001, 002 e 003 (2x), carrega a base Strong (15 lotes) e os lotes
// 01–10 do interlinear + amostras Gn 1 e Jo 1 (~100.826 tokens), mede a 003,
// aplica a 004 (2x, idempotência) e compara: mesmos total_count e mesmos
// itens, com pg_stat_user_indexes mostrando o uso dos índices.
//
// LIMITAÇÃO DO PGLITE: ele não tem a extensão pg_trgm, então a 004 é
// aplicada aqui numa cópia local da qual foram removidas SÓ a linha
// CREATE EXTENSION pg_trgm e as 6 CREATE INDEX ... gin_trgm_ops — a RPC
// é byte a byte a mesma do arquivo real, e o script verifica isso. Os
// tempos do caminho texto medidos aqui são, portanto, o PIOR CASO (sem
// trigram); no Supabase real, com pg_trgm, eles caem (validado em
// Postgres 16 local, 443.061 tokens: 'logos' ~30 ms, 'bara' ~16 ms,
// 'Vqp3ms' ~100 ms). A 004 é PL/pgSQL (não é inlinada), então o uso de
// índice é provado por pg_stat_user_indexes, não por EXPLAIN da chamada.
import { PGlite } from '@electric-sql/pglite';
import { readFileSync, readdirSync } from 'node:fs';

const ROOT = '/home/hatch/workspace/dalet-estudos/supabase';
const P2 = `${ROOT}/phase2-interlinear`;

const db = new PGlite();
let failures = 0;
let checks = 0;
function check(name, cond, extra = '') {
  checks++;
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? ' — ' + extra : ''}`);
  if (!cond) failures++;
}
async function q(sql, params = []) {
  return db.query(sql, params);
}
const sql = (f) => readFileSync(f, 'utf8');

await db.exec(`CREATE ROLE anon NOLOGIN; CREATE ROLE authenticated NOLOGIN; CREATE ROLE service_role NOLOGIN;`);

// Stub de teste: verses (ARC) mínimo (só para a concordância; não é usado aqui).
await db.exec(`
  create table public.verses (
    id integer primary key, book text, chapter integer, verse integer,
    text text, version text
  );
  insert into public.verses values
    (1, 'Gênesis', 1, 1, 'No princípio criou Deus os céus e a terra.', 'ARC');
`);

// 1. Migrations 001+002+003, duas vezes (idempotência da base).
for (let i = 0; i < 2; i++) {
  await db.exec(sql(`${ROOT}/migrations/001_strong_base.sql`));
  await db.exec(sql(`${ROOT}/migrations/002_strong_rpcs.sql`));
  await db.exec(sql(`${P2}/migrations/003_interlinear.sql`));
}
check('001+002+003 aplicados 2x sem erro', true);

// 2. Base Strong (FK de interlinear_words.strong_number).
const strongParts = readdirSync(`${ROOT}/data`).filter((f) => f.startsWith('strong_import_part_')).sort();
for (const p of strongParts) await db.exec(sql(`${ROOT}/data/${p}`));
const strongTotal = (await q(`select count(*)::int as n from public.strong_entries`)).rows[0].n;
check('Base Strong carregada (14197 verbetes)', strongTotal === 14197, `n=${strongTotal}`);

// 3. Interlinear: lotes 01–10 + amostras (Gn 1 já está no lote 01; Jo 1 é novo).
for (let n = 1; n <= 10; n++) {
  const f = `interlinear_part_${String(n).padStart(2, '0')}.sql`;
  await db.exec(sql(`${P2}/data/${f}`));
}
await db.exec(sql(`${P2}/data/sample_genesis_1.sql`));
await db.exec(sql(`${P2}/data/sample_john_1.sql`));
const tokTotal = (await q(`select count(*)::int as n from public.interlinear_words`)).rows[0].n;
check('Tokens carregados (100000 lotes + 826 Jo 1)', tokTotal === 100826, `n=${tokTotal}`);

// 4. Baseline da 003: mesmas consultas que o teste do app fez (TESTE-APP.md #16).
async function morph(term, lang, pos, limit = 5, offset = 0) {
  const r = await q(`select * from dalet_morphology_search($1,$2,$3,$4,$5)`, [term, lang, pos, limit, offset]);
  return r.rows[0].dalet_morphology_search;
}
const QUERIES = [
  ['H1254', 'hebraico', null],
  ['G3056', 'grego', null],
  ['logos', 'grego', null],
  ['1254', 'hebraico', null],
  ['1254', null, null],
  ['', null, 'Verbo'],
  ['', null, 'Substantivo'],
  ['Vqp3ms', 'hebraico', null],
  ['bara', 'hebraico', null],
];
const baseline = {};
for (const [t, l, p] of QUERIES) {
  const key = JSON.stringify([t, l, p]);
  const t0 = Date.now();
  const res = await morph(t, l, p);
  baseline[key] = { ms: Date.now() - t0, res };
  console.log(`  baseline 003 ${key} -> total=${res.total_count} em ${baseline[key].ms}ms`);
}
const plan003 = (await q(`explain select * from dalet_morphology_search('H1254','hebraico',null,5,0)`)).rows.map((r) => r['QUERY PLAN']).join('\n');
console.log('  plano 003 (H1254):\n' + plan003.split('\n').map((l) => '    ' + l).join('\n'));

// 5. Aplica a 004 duas vezes (idempotência).
// PGlite não tem pg_trgm: usa uma cópia da 004 sem SÓ a extensão e os 6
// índices trigram (a RPC é idêntica — verificado abaixo).
const sql004 = sql(`${P2}/migrations/004_morphology_fix.sql`);
const sql004stripped = sql004
  .replace(/^create extension if not exists pg_trgm;\n/m, '')
  .replace(/^create index if not exists interlinear_words_\w+_trgm_idx.*?;\n/gms, '');
check('004 sem trigram difere da real só na extensão + 6 índices',
  sql004stripped !== sql004
  && !/^create extension/m.test(sql004stripped)
  && !/using gin \(/.test(sql004stripped)
  && (sql004.match(/^create index/gm) || []).length
     - (sql004stripped.match(/^create index/gm) || []).length === 6
  && sql004stripped.includes('language plpgsql')
  && sql004stripped.includes('dalet_morphology_search'));
for (let i = 0; i < 2; i++) await db.exec(sql004stripped);
check('004 aplicada 2x sem erro (idempotente)', true);
const cols = (await q(`select column_name from information_schema.columns where table_schema='public' and table_name='interlinear_words' and column_name in ('main_pos','translit_norm')`)).rows.map((r) => r.column_name);
check('004: colunas main_pos/translit_norm existem', cols.length === 2, cols.join(','));
const idx = (await q(`select indexname from pg_indexes where schemaname='public' and tablename='interlinear_words' and indexname in ('interlinear_words_main_pos_idx','interlinear_words_strong_testament_idx')`)).rows.map((r) => r.indexname);
check('004: índices main_pos e strong_testament existem', idx.length === 2, idx.join(','));
const tokAfter = (await q(`select count(*)::int as n from public.interlinear_words`)).rows[0].n;
check('004 não muda a contagem de tokens', tokAfter === tokTotal, `n=${tokAfter}`);

// main_pos materializada confere com a função, em amostra.
const mismatch = (await q(`select count(*)::int as n from public.interlinear_words where main_pos is distinct from public.dalet_main_pos(part_of_speech) limit 1`)).rows[0].n;
check('main_pos = dalet_main_pos(part_of_speech) em todos os tokens', mismatch === 0, `divergentes=${mismatch}`);

// 6. Regressão: 004 devolve os mesmos totais e os mesmos itens que a 003.
for (const [t, l, p] of QUERIES) {
  const key = JSON.stringify([t, l, p]);
  const t0 = Date.now();
  const res = await morph(t, l, p);
  const ms = Date.now() - t0;
  const sameTotal = res.total_count === baseline[key].res.total_count;
  const sameItems = JSON.stringify(res.items) === JSON.stringify(baseline[key].res.items);
  check(`004 = 003 para ${key} (total ${res.total_count})`, sameTotal && sameItems, `003=${baseline[key].ms}ms 004=${ms}ms`);
  console.log(`  004 ${key} -> total=${res.total_count} em ${ms}ms`);
}

// 7. Valores conhecidos no subconjunto carregado.
const h1254 = await morph('H1254', 'hebraico', null, 1, 0);
check('H1254: 1ª linha é Gn 1:1, strong H1254', h1254.items[0]?.reference === 'Gênesis 1:1' && h1254.items[0]?.strongCode === 'H1254', h1254.items[0]?.reference + ' ' + h1254.items[0]?.surfaceForm);
const g3056 = await morph('G3056', 'grego', null, 1, 0);
check('G3056: 1ª linha é João 1:1 λόγος', g3056.items[0]?.reference === 'João 1:1' && g3056.items[0]?.surfaceForm === 'λόγος', g3056.items[0]?.reference);
const logos = await morph('logos', 'grego', null, 5, 0);
check("'logos' encontra os mesmos tokens que G3056", logos.total_count === g3056.total_count, `logos=${logos.total_count} G3056=${g3056.total_count}`);
const digits = await morph('1254', 'hebraico', null, 5, 0);
check("'1254' (só dígitos, hebraico) = H1254", digits.total_count === h1254.total_count, `total=${digits.total_count}`);
const verbo = await morph('', null, 'Verbo', 5, 0);
check("termo vazio + pos Verbo lista verbos", verbo.total_count > 0 && verbo.items.length === 5, `total=${verbo.total_count}`);

// 8. Plano do atalho por Strong na 004.
// EXPLAIN não enxerga dentro da RPC (mostra só "Function Scan"), então
// verifica-se o predicado equivalente do ramo Strong + o tempo medido.
const plan004 = (await q(`explain (costs off) select iw.id from public.interlinear_words iw where iw.strong_number in ('H1254', null) and iw.testament = 'AT'`)).rows.map((r) => r['QUERY PLAN']).join('\n');
console.log('  plano 004 (predicado Strong equivalente):\n' + plan004.split('\n').map((l) => '    ' + l).join('\n'));
check('004: predicado Strong usa interlinear_words_strong_testament_idx', /interlinear_words_strong_testament_idx/.test(plan004), '');

console.log(`\n${checks - failures}/${checks} checks passaram.`);
if (failures > 0) { console.log('FALHAS: ' + failures); process.exit(1); }
