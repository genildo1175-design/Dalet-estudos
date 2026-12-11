// Validação local da Fase 2 — interlinear completo (PGlite, Postgres em WASM).
// Uso: copie este arquivo para uma pasta com @electric-sql/pglite instalado
// (ex.: /tmp/phase2-validate, com `npm install @electric-sql/pglite`) e rode:
//   node validate_phase2.mjs
// O script aponta para /home/hatch/workspace/dalet-estudos/supabase
// (ajuste ROOT se necessário). Não toca no Supabase real: usa um banco
// PGlite efêmero em memória. Aplica 001, 002 e 003 (2x, idempotência),
// carrega os 45 lotes + as 2 amostras e roda as checagens. A tabela
// `verses` aqui é um STUB DE TESTE (poucas linhas ARC) só para exercitar
// a concordância por Strong — ela NÃO faz parte das migrations.
// Os números esperados vêm de data/interlinear_import_report.json
// (gerado por import_interlinear.py); qualquer divergência é falha.
import { PGlite } from '@electric-sql/pglite';
import { readFileSync, readdirSync } from 'node:fs';

const ROOT = '/home/hatch/workspace/dalet-estudos/supabase';
const P2 = `${ROOT}/phase2-interlinear`;
const report = JSON.parse(readFileSync(`${P2}/data/interlinear_import_report.json`, 'utf8'));
const EXP = report.totals;
const EXP_STRONG = report.strong_resolution;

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

// 0. Papéis que o Supabase tem e o PGlite não (só para a validação).
await db.exec(`CREATE ROLE anon NOLOGIN; CREATE ROLE authenticated NOLOGIN; CREATE ROLE service_role NOLOGIN;`);

// Stub de teste: verses (ARC) mínimo.
await db.exec(`
  create table public.verses (
    id integer primary key, book text, chapter integer, verse integer,
    text text, version text
  );
  insert into public.verses values
    (1, 'Gênesis', 1, 1, 'No princípio criou Deus os céus e a terra.', 'ARC'),
    (2, 'Gênesis', 1, 2, 'E a terra era sem forma e vazia.', 'ARC'),
    (3, 'João', 1, 1, 'No princípio era o Verbo, e o Verbo estava com Deus, e o Verbo era Deus.', 'ARC'),
    (4, 'João', 1, 2, 'Ele estava no princípio com Deus.', 'ARC'),
    (5, '1 Coríntios', 13, 4, 'O amor é sofredor, é benigno; o amor não é invejoso.', 'ARC'),
    (6, 'Salmos', 23, 1, 'O Senhor é o meu pastor, nada me faltará.', 'ARC'),
    (7, 'Salmos', 3, 1, 'Senhor, como se têm multiplicado os meus adversários! Muitos são os que se levantam contra mim.', 'ARC');
`);

// 1. Migrations (rodar 001, 002 e 003 DUAS vezes para provar idempotência).
for (let i = 0; i < 2; i++) {
  await db.exec(sql(`${ROOT}/migrations/001_strong_base.sql`));
  await db.exec(sql(`${ROOT}/migrations/002_strong_rpcs.sql`));
  await db.exec(sql(`${P2}/migrations/003_interlinear.sql`));
}
check('001+002+003 aplicados 2x sem erro (idempotentes)', true);

// Colunas novas de 003 existem.
const cols = (await q(`select column_name from information_schema.columns where table_schema='public' and table_name='interlinear_words' and column_name in ('qere_word','is_ketiv','strong_status')`)).rows.map((r) => r.column_name);
check('003: colunas qere_word/is_ketiv/strong_status existem', cols.length === 3, cols.join(','));

// 2. Base Strong (Fase 1) precisa estar presente para a FK de strong_number.
// Carrega os 15 lotes da Fase 1 (o validator da Fase 2 inclui esse passo
// para que o banco de teste seja autocontido).
const strongParts = readdirSync(`${ROOT}/data`).filter((f) => f.startsWith('strong_import_part_')).sort();
for (const p of strongParts) await db.exec(sql(`${ROOT}/data/${p}`));
const strongTotal = (await q(`select count(*)::int as n from public.strong_entries`)).rows[0].n;
check('Base Strong Fase 1 carregada (14197 verbetes)', strongTotal === 14197, `n=${strongTotal}`);

// 3. Lotes do interlinear (45 arquivos).
const parts = readdirSync(`${P2}/data`).filter((f) => f.startsWith('interlinear_part_')).sort();
check('45 lotes presentes', parts.length === 45, `${parts.length} arquivos`);
for (const p of parts) await db.exec(sql(`${P2}/data/${p}`));
console.log('  (45 lotes carregados)');

// Reaplicar o lote 1 + as amostras (idempotência do ON CONFLICT DO NOTHING).
await db.exec(sql(`${P2}/data/interlinear_part_01.sql`));
await db.exec(sql(`${P2}/data/sample_genesis_1.sql`));
await db.exec(sql(`${P2}/data/sample_john_1.sql`));

// 4. Contagens (esperado = relatório do gerador).
const total = (await q(`select count(*)::int as n from public.interlinear_words`)).rows[0].n;
check(`total de tokens = ${EXP.tokens_total}`, total === EXP.tokens_total, `n=${total}`);
const at = (await q(`select count(*)::int as n from public.interlinear_words where testament='AT'`)).rows[0].n;
check(`tokens AT = ${EXP.tokens_at}`, at === EXP.tokens_at, `n=${at}`);
const nt = (await q(`select count(*)::int as n from public.interlinear_words where testament='NT'`)).rows[0].n;
check(`tokens NT = ${EXP.tokens_nt}`, nt === EXP.tokens_nt, `n=${nt}`);
const verses = (await q(`select count(*)::int as n from (select distinct book_id, chapter, verse from public.interlinear_words) v`)).rows[0].n;
check(`versículos com tokens = ${EXP.verses_with_tokens}`, verses === EXP.verses_with_tokens, `n=${verses}`);
const books = (await q(`select count(distinct book_id)::int as n from public.interlinear_words`)).rows[0].n;
check('66 livros com tokens', books === 66, `n=${books}`);

// 5. Strong: distribuição por status + integridade.
const byStatus = Object.fromEntries(
  (await q(`select strong_status, count(*)::int as n from public.interlinear_words group by 1`)).rows.map((r) => [r.strong_status, r.n])
);
for (const [k, v] of Object.entries(EXP_STRONG)) {
  const got = byStatus[k === 'resolved' ? 'resolved' : k === 'alias' ? 'alias' : k === 'ambiguous_null' ? 'ambiguous' : k === 'unresolved_null' ? 'unresolved' : 'no_lexeme'] ?? 0;
  check(`strong_status ${k} = ${v}`, got === v, `n=${got}`);
}
const invalidStrong = (await q(`select count(*)::int as n from public.interlinear_words iw where iw.strong_number is not null and not exists (select 1 from public.strong_entries e where e.strong_number = iw.strong_number)`)).rows[0].n;
check('Strong inválidos = 0', invalidStrong === 0, `n=${invalidStrong}`);
const nullStrongMismatch = (await q(`select count(*)::int as n from public.interlinear_words where (strong_number is null) <> (strong_status in ('ambiguous','unresolved','no_lexeme'))`)).rows[0].n;
check('strong_number NULL <=> status ambiguous/unresolved/no_lexeme', nullStrongMismatch === 0, `n=${nullStrongMismatch}`);

// 6. Referências dentro do cânone + token_order contínuo.
const outCanon = (await q(`select count(*)::int as n from public.interlinear_words iw join public.dalet_books b on b.id = iw.book_id where iw.chapter > b.chapters or iw.verse < 1 or iw.chapter < 1`)).rows[0].n;
check('referências fora do cânone = 0', outCanon === 0, `n=${outCanon}`);
const gaps = (await q(`select count(*)::int as n from (select book_id, chapter, verse, count(*) as c, max(token_order) as m from public.interlinear_words group by 1,2,3 having count(*) <> max(token_order)) g`)).rows[0].n;
check('token_order contínuo em todos os versículos (sem buracos)', gaps === 0, `n=${gaps}`);
const dupes = (await q(`select count(*)::int as n from (select book_id, chapter, verse, token_order, count(*) as c from public.interlinear_words group by 1,2,3,4 having count(*) > 1) d`)).rows[0].n;
check('sem tokens duplicados (book,cap,vers,ordem)', dupes === 0, `n=${dupes}`);

// 7. Campos honestos: nada inventado.
const pt = (await q(`select count(*)::int as n from public.interlinear_words where portuguese_text is not null or portuguese_order is not null`)).rows[0].n;
check('portuguese_text/portuguese_order NULL em todos (Fase 2b)', pt === 0, `n=${pt}`);
const noTranslit = (await q(`select count(*)::int as n from public.interlinear_words where transliteration is null or transliteration = ''`)).rows[0].n;
check('transliteração presente em todos os tokens', noTranslit === 0, `n=${noTranslit}`);
const noUnpointed = (await q(`select count(*)::int as n from public.interlinear_words where original_unpointed is null`)).rows[0].n;
check('original_unpointed presente em todos', noUnpointed === 0, `n=${noUnpointed}`);
const greekPron = (await q(`select count(*)::int as n from public.interlinear_words where testament='NT' and pronunciation is not null`)).rows[0].n;
check('pronúncia grega NULL (Strong grego não traz)', greekPron === 0, `n=${greekPron}`);

// 8. Ketiv/Qere.
const ketiv = (await q(`select count(*)::int as n from public.interlinear_words where is_ketiv`)).rows[0].n;
check('tokens ketiv = 1268', ketiv === 1268, `n=${ketiv}`);
const qere = (await q(`select count(*)::int as n from public.interlinear_words where qere_word is not null`)).rows[0].n;
check('tokens com qere_word = 1253', qere === 1253, `n=${qere}`);
const ketivNoQere = (await q(`select count(*)::int as n from public.interlinear_words where is_ketiv and qere_word is null`)).rows[0].n;
check('ketiv sem qere = 15 (9 segundos de frase + 6 qere vazio/omissão)', ketivNoQere === 15, `n=${ketivNoQere}`);

// 9. Gn 1:1 token a token (7 tokens; formas com acentos massoréticos como no WLC).
const gn11 = (await q(`select token_order, original_word, transliteration, strong_number, part_of_speech, morphology_code, root_word from public.interlinear_words where book_id='gen' and chapter=1 and verse=1 order by token_order`)).rows;
const expGn11 = [
  ['בְּרֵאשִׁית', 'bərēʼšīt', 'H7225', 'Preposição + Substantivo', 'HR/Ncfsa', 'רֵאשִׁית'],
  ['בָּרָא', 'bārāʼ', 'H1254', 'Verbo', 'HVqp3ms', 'בָּרָא'],
  ['אֱלֹהִים', 'ʼĕlōhīm', 'H0430', 'Substantivo', 'HNcmpa', 'אֱלֹהִים'],
  ['אֵת', 'ʼēt', 'H0853', 'Partícula', 'HTo', 'אֵת'],
  ['הַשָּׁמַיִם', 'haššāmayīm', 'H8064', 'Artigo + Substantivo', 'HTd/Ncmpa', 'שָׁמַיִם'],
  ['וְאֵת', 'wəʼēt', 'H0853', 'Conjunção + Partícula', 'HC/To', 'אֵת'],
  ['הָאָרֶץ', 'hāʼāreṣ', 'H0776', 'Artigo + Substantivo', 'HTd/Ncbsa', 'אֶרֶץ'],
];
check('Gn 1:1 tem 7 tokens', gn11.length === 7, `n=${gn11.length}`);
// Compara sem os acentos massoréticos (a forma pontuada exata varia com
// os acentos; o que importa é a palavra, o Strong e a morfologia).
const stripAcc = (s) => s.replace(/[\u0591-\u05C7]/g, '');
let gnOk = gn11.length === expGn11.length;
for (let i = 0; i < expGn11.length && i < gn11.length; i++) {
  const [w, tr, st, pos, mc, root] = expGn11[i];
  const g = gn11[i];
  const ok = stripAcc(g.original_word) === stripAcc(w)
    && g.transliteration === tr && g.strong_number === st
    && g.part_of_speech === pos && g.morphology_code === mc
    && stripAcc(g.root_word) === stripAcc(root);
  if (!ok) {
    gnOk = false;
    console.log(`  Gn 1:1 token ${i + 1} divergente:`, JSON.stringify(g), 'esperado:', JSON.stringify(expGn11[i]));
  }
}
check('Gn 1:1 token a token (palavra/Strong/transliteração/POS/morfologia/raiz)', gnOk);

// 10. Jo 1:1 token a token (17 tokens).
const jo11 = (await q(`select token_order, original_word, strong_number, part_of_speech, morphology_code, root_word from public.interlinear_words where book_id='joa' and chapter=1 and verse=1 order by token_order`)).rows;
const expJo11 = [
  ['Ἐν', 'G1722', 'Preposição', 'PREP', 'ἐν'],
  ['ἀρχῇ', 'G0746', 'Substantivo', 'N-DSF', 'ἀρχή'],
  ['ἦν', 'G1510', 'Verbo', 'V-IAI-3S', 'εἰμί'],
  ['ὁ', 'G3588', 'Artigo definido', 'T-NSM', 'ὁ'],
  ['λόγος', 'G3056', 'Substantivo', 'N-NSM', 'λόγος'],
  ['καὶ', 'G2532', 'Conjunção', 'CONJ', 'καί'],
  ['ὁ', 'G3588', 'Artigo definido', 'T-NSM', 'ὁ'],
  ['λόγος', 'G3056', 'Substantivo', 'N-NSM', 'λόγος'],
  ['ἦν', 'G1510', 'Verbo', 'V-IAI-3S', 'εἰμί'],
  ['πρὸς', 'G4314', 'Preposição', 'PREP', 'πρός'],
  ['τὸν', 'G3588', 'Artigo definido', 'T-ASM', 'ὁ'],
  ['θεόν', 'G2316', 'Substantivo', 'N-ASM', 'θεός'],
  ['καὶ', 'G2532', 'Conjunção', 'CONJ', 'καί'],
  ['θεὸς', 'G2316', 'Substantivo', 'N-NSM', 'θεός'],
  ['ἦν', 'G1510', 'Verbo', 'V-IAI-3S', 'εἰμί'],
  ['ὁ', 'G3588', 'Artigo definido', 'T-NSM', 'ὁ'],
  ['λόγος', 'G3056', 'Substantivo', 'N-NSM', 'λόγος'],
];
check('Jo 1:1 tem 17 tokens', jo11.length === 17, `n=${jo11.length}`);
let joOk = jo11.length === expJo11.length;
for (let i = 0; i < expJo11.length && i < jo11.length; i++) {
  const [w, st, pos, mc, root] = expJo11[i];
  const g = jo11[i];
  const ok = g.original_word === w && g.strong_number === st
    && g.part_of_speech === pos && g.morphology_code === mc && g.root_word === root;
  if (!ok) {
    joOk = false;
    console.log(`  Jo 1:1 token ${i + 1} divergente:`, JSON.stringify(g), 'esperado:', JSON.stringify(expJo11[i]));
  }
}
check('Jo 1:1 token a token (palavra/Strong/POS/Robinson/raiz)', joOk);

// 11. Versículo fundido: Sl 3:1 = título (6 tokens, WLC 3:1) + versículo 1 (7 tokens, WLC 3:2).
const ps31 = (await q(`select count(*)::int as n from public.interlinear_words where book_id='sal' and chapter=3 and verse=1`)).rows[0].n;
check('Sl 3:1 fundido tem 13 tokens (6 título + 7 versículo)', ps31 === 13, `n=${ps31}`);

// 12. occurrences_count (003).
let r = (await q(`select dalet_refresh_strong_occurrences() as j`)).rows[0].j;
check('refresh occurrences: tokens = total', r.tokens_interlineares === EXP.tokens_total, `n=${r.tokens_interlineares}`);
const distinctStrong = (await q(`select count(distinct strong_number)::int as n from public.interlinear_words where strong_number is not null`)).rows[0].n;
check('refresh occurrences: verbetes com ocorrências = Strong distintos no interlinear', r.verbetes_com_ocorrencias === distinctStrong, `n=${r.verbetes_com_ocorrencias} (distintos=${distinctStrong})`);
const h1254 = (await q(`select occurrences_count as n from public.strong_entries where strong_number='H1254'`)).rows[0].n;
check('H1254 (בָּרָא) occurrences_count = 54', h1254 === 54, `n=${h1254}`);
const g3588 = (await q(`select occurrences_count as n from public.strong_entries where strong_number='G3588'`)).rows[0].n;
check('G3588 (ὁ) occurrences_count = 19769', g3588 === 19769, `n=${g3588}`);
const noNullOcc = (await q(`select count(*)::int as n from public.strong_entries where occurrences_count is null`)).rows[0].n;
check('occurrences_count sem NULL após refresh', noNullOcc === 0, `n=${noNullOcc}`);

// 13. RPC de morfologia (003).
r = (await q(`select dalet_morphology_search('logos', 'grego', null, 5, 0) as j`)).rows[0].j;
check('RPC morfologia "logos" (grego) retorna G3056', r.total_count > 0 && r.items.some((i) => i.strongCode === 'G3056'), `total=${r.total_count}`);
check('RPC morfologia item não é demo', r.items[0]?.isDemonstrativeSpecimen === false);
r = (await q(`select dalet_morphology_search('H1254', 'hebraico', null, 5, 0) as j`)).rows[0].j;
check('RPC morfologia H1254 (hebraico) total=54', r.total_count === 54, `total=${r.total_count}`);
r = (await q(`select dalet_morphology_search('', 'ALL', 'Verbo', 5, 0) as j`)).rows[0].j;
check('RPC morfologia filtro Verbo total>0', r.total_count > 0, `total=${r.total_count}`);
const allVerbs = r.items.every((i) => {
  const posPart = (i.grammaticalIdentification || '').split(' · ')[0];
  return posPart.split(' + ').includes('Verbo');
});
check('RPC morfologia filtro Verbo só devolve verbos (amostra)', allVerbs);

// 14. Concordância por Strong agora funciona (002 + interlinear cheio).
// O stub de verses tem poucas linhas, então o total da concordância é
// limitado aos versículos do stub: H1254 aparece em 54 versículos no
// interlinear, mas só Gn 1:1 existe no stub (total=1). A contagem real
// (54) já foi provada pela RPC de morfologia e pelo refresh.
let rows = (await q(`select * from dalet_concordance_search('', 'phrase', null, null, null, null, null, 'H1254', 'book_order', 5, 0)`)).rows;
check('Concordância por Strong H1254 retorna Gn 1:1 (stub: total=1)', rows.length === 1 && rows[0].total_count === 1, `total=${rows[0]?.total_count}`);
check('Concordância H1254 1ª ocorrência é Gn 1:1', rows[0]?.book_id === 'gen' && rows[0]?.chapter === 1 && rows[0]?.verse === 1, JSON.stringify(rows[0] || {}).slice(0, 160));
const h1254Verses = (await q(`select count(distinct (book_id, chapter, verse))::int as n from public.interlinear_words where strong_number='H1254'`)).rows[0].n;
check('H1254 ocorre em 46 versículos distintos (54 tokens no total)', h1254Verses === 46, `n=${h1254Verses}`);
rows = (await q(`select * from dalet_concordance_search('', 'phrase', null, null, null, null, null, 'G3056', 'book_order', 5, 0)`)).rows;
check('Concordância por Strong G3056 retorna ocorrências (Jo 1:1 entre elas)', rows.length > 0 && rows.some((x) => x.book_id === 'joa' && x.chapter === 1 && x.verse === 1), `total=${rows[0]?.total_count}`);

// 15. Léxicos passam a mostrar ocorrências (002, sem mudança de código).
r = (await q(`select dalet_hebrew_lexicon_search('H1254', 'strong', null, 10, 0) as j`)).rows[0].j;
check('RPC hebraico H1254 otOccurrencesCount = 54', r.items[0]?.otOccurrencesCount === 54, `n=${r.items[0]?.otOccurrencesCount}`);
r = (await q(`select dalet_greek_lexicon_search('G3056', 'strong', null, 10, 0) as j`)).rows[0].j;
check('RPC grego G3056 ntOccurrencesCount > 0', (r.items[0]?.ntOccurrencesCount ?? 0) > 0, `n=${r.items[0]?.ntOccurrencesCount}`);

console.log(`\n${checks} checagens, ${failures} falha(s).`);
console.log(failures === 0 ? 'TODAS AS CHECAGENS PASSARAM.' : 'HÁ FALHAS — ver acima.');
await db.close();
process.exit(failures === 0 ? 0 : 1);
