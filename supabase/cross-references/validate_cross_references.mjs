// Validador local da 008 + lotes de referências cruzadas (PGlite,
// sem tocar no Supabase real).
// Uso: copiar para onde o pglite esta instalado e
//   XREF_DIR=~/workspace/dalet-estudos/supabase/cross-references/ \
//     node validate_cross_references.mjs
// Semeia dalet_books (insert real da migration 001) + verses de
// amostra, aplica a 008 e os 18 lotes conferindo a contagem acumulada
// após cada um (20.000 → 344.799), idempotência, e as duas RPCs
// (Gn 1:1 → Jo 1:1–3 no topo, Hb 11:3, Cl 1:16–17; filtro de
// natureza sem classificação devolve 0 honesto).
import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";

const BASE =
  process.env.XREF_DIR || new URL(".", import.meta.url).pathname;
const DALET = `${BASE}../../`;
const db = new PGlite();
let pass = 0, fail = 0;
function check(name, cond, extra = "") {
  if (cond) { pass++; console.log("PASS", name); }
  else { fail++; console.log("FAIL", name, extra); }
}
const q = (sql, params) => db.query(sql, params);

// dalet_books: estrutura + insert reais da migration 001
const sql001 = fs.readFileSync(
  `${DALET}supabase/migrations/001_strong_base.sql`, "utf-8");
const booksCreate = sql001.match(
  /create table if not exists public\.dalet_books \([\s\S]*?\n\);/)[0];
const booksInsert = sql001.match(
  /insert into public\.dalet_books[\s\S]*?cvc_book_name = excluded\.cvc_book_name;/)[0];
await db.exec(booksCreate);
await db.exec(booksInsert);
await db.exec(`
create table public.verses (
  id bigint, book_id int, book text, book_abbrev text,
  chapter int, verse int, text text, language text, version text);
insert into public.verses (book, chapter, verse, version, text) values
 ('João', 1, 1, 'ARC', 'No princípio era o Verbo, e o Verbo estava com Deus, e o Verbo era Deus.'),
 ('Hebreus', 11, 3, 'ARC', 'Pela fé entendemos que os mundos foram criados pela palavra de Deus.'),
 ('Colossenses', 1, 16, 'ARC', 'Porque nele foram criadas todas as coisas.'),
 ('Gênesis', 1, 1, 'ARC', 'No princípio criou Deus os céus e a terra.'),
 ('Romanos', 8, 28, 'ARC', 'E sabemos que todas as coisas contribuem juntamente para o bem.');
create role anon; create role authenticated;`);

const sql008 = fs.readFileSync(
  `${BASE}migrations/008_referencias_cruzadas.sql`, "utf-8");
await db.exec(sql008);
console.log("008 aplicada");

const EXPECTED = [
  20000, 40000, 60000, 80000, 100000, 120000, 140000, 160000, 180000,
  200000, 220000, 240000, 260000, 280000, 300000, 320000, 340000, 344799,
];
for (let i = 1; i <= 18; i++) {
  const lote = fs.readFileSync(
    `${BASE}data/xref_lote_${String(i).padStart(2, "0")}.sql`, "utf-8");
  await db.exec(lote);
  const { rows } = await q(
    "select count(*)::int as n from public.dalet_cross_references");
  check(`lote ${i} acumulado = ${EXPECTED[i - 1]}`,
        rows[0].n === EXPECTED[i - 1], `veio ${rows[0].n}`);
}

// Idempotência: re-rodar lote 01 e 18 não muda nada
for (const i of [1, 18]) {
  await db.exec(fs.readFileSync(
    `${BASE}data/xref_lote_${String(i).padStart(2, "0")}.sql`, "utf-8"));
}
{
  const { rows } = await q(
    "select count(*)::int as n from public.dalet_cross_references");
  check("idempotência (lotes 01+18 de novo)", rows[0].n === 344799,
        `veio ${rows[0].n}`);
}

// RPC do versículo: Gn 1:1
{
  const { rows } = await q(
    `select public.dalet_cross_references_for_verse(
       'gen', 1, 1, 10, 0, 0) as r`);
  const r = rows[0].r;
  check("Gn 1:1 total (votos>=0) = 61", r.total_count === 61,
        `veio ${r.total_count}`);
  check("Gn 1:1 topo = Jo 1:1–3 (390 votos)",
        r.items[0].reference === "Jo 1:1–3" && r.items[0].votes === 390
        && r.items[0].bookId === "joa",
        JSON.stringify(r.items[0]));
  check("Gn 1:1 texto ARC do destino",
        r.items[0].text.startsWith("No princípio era o Verbo"));
  const refs = r.items.map((i) => i.reference);
  check("Gn 1:1 inclui Hb 11:3 e Cl 1:16–17",
        refs.includes("Hb 11:3") && refs.includes("Cl 1:16–17"),
        refs.join(", "));
  check("ordenado por votos desc",
        r.items.every((it, idx) =>
          idx === 0 || r.items[idx - 1].votes >= it.votes));
}
// Paginação
{
  const { rows } = await q(
    `select public.dalet_cross_references_for_verse(
       'gen', 1, 1, 10, 60, 0) as r`);
  check("Gn 1:1 página final tem 1 item",
        rows[0].r.items.length === 1,
        `veio ${rows[0].r.items.length}`);
}
// Versículo sem referência / livro inválido: 0 honesto
{
  const { rows } = await q(
    `select public.dalet_cross_references_for_verse(
       'gen', 1, 1, 10, 0, 100000) as r`);
  check("min_votes alto devolve 0", rows[0].r.total_count === 0);
  const { rows: rows2 } = await q(
    `select public.dalet_cross_references_for_verse(
       'xxx', 1, 1, 10, 0, 0) as r`);
  check("livro inválido devolve 0", rows2[0].r.total_count === 0);
}
// RPC do módulo (assinatura antiga do crossRefProvider)
{
  const { rows } = await q(
    `select public.dalet_cross_references_search(
       'versiculo', 'gen', 1, 1, '', 'all', 'all', 1, 5) as r`);
  const r = rows[0].r;
  check("search versiculo Gn 1:1 totalItems = 61",
        r.totalItems === 61, `veio ${r.totalItems}`);
  check("search item no formato do contrato",
        r.items[0].targetBookId === "joa"
        && r.items[0].targetVerseLabel === "João 1:1–3"
        && r.items[0].nature === "relacao_tematica"
        && r.items[0].isDemonstrative === false
        && r.items[0].sourceCitation.includes("CC BY"),
        JSON.stringify(r.items[0]).slice(0, 300));
  const { rows: rowsNat } = await q(
    `select public.dalet_cross_references_search(
       'versiculo', 'gen', 1, 1, '', 'citacao_direta', 'all', 1, 5) as r`);
  check("natureza sem classificação devolve 0 honesto",
        rowsNat[0].r.totalItems === 0);
  const { rows: rowsBridge } = await q(
    `select public.dalet_cross_references_search(
       'versiculo', 'gen', 1, 1, '', 'all', 'at_nt', 1, 100) as r`);
  check("ponte AT→NT filtra de verdade",
        rowsBridge[0].r.totalItems > 0
        && rowsBridge[0].r.items.every(
             (i) => i.sourceTestament !== i.targetTestament),
        `veio ${rowsBridge[0].r.totalItems}`);
  const { rows: rowsKw } = await q(
    `select public.dalet_cross_references_search(
       'palavra', 'gen', 1, 1, 'Verbo', 'all', 'all', 1, 5) as r`);
  check("modo palavra busca no texto ARC do destino",
        rowsKw[0].r.totalItems >= 1, `veio ${rowsKw[0].r.totalItems}`);
}
// 008 de novo (idempotente)
await db.exec(sql008);
{
  const { rows } = await q(
    "select count(*)::int as n from public.dalet_cross_references");
  check("008 idempotente, dados intactos", rows[0].n === 344799);
}

console.log(`\n${pass} PASS, ${fail} FAIL`);
process.exit(fail === 0 ? 0 : 1);
