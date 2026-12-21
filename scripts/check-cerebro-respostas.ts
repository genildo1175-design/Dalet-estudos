/**
 * Prova do cérebro de respostas (21 dez 2026), sem rede real.
 *
 * Pergunta que motivou: "quantos versículos tem na Bíblia que
 * ocupam apenas uma linha?" — antes caía na concordância pelas
 * palavras soltas e a IA não tinha como contar. Agora:
 * - a intenção é entendida (informal e erro de ditado inclusive);
 * - contagem/lista é medida na base ARC (aqui, base simulada com
 *   versículos reais curtos), com critério declarado;
 * - pergunta só de número responde sem chamar a IA (sem chave);
 * - tema/comentários busca nos comentários que já existem no Dalet.
 */
import { readFileSync } from 'node:fs';
import { understandQuestion, questionTerms } from '../api/_lib/questionBrain';
import { buildGroundedContext } from '../api/_lib/grounding';
import { handleAiRoute } from '../api/_lib/aiHandlers';

let passed = 0;
function check(name: string, condition: boolean) {
  if (!condition) throw new Error(`FALHOU: ${name}`);
  passed += 1;
  console.log(`ok - ${name}`);
}

// --- Base simulada: versículos reais, curtos e longos ---------------
const FIXTURE = [
  { book: 'João', chapter: 11, verse: 35, text: 'Jesus chorou.' },
  { book: '1 Tessalonicenses', chapter: 5, verse: 16, text: 'Regozijai-vos sempre.' },
  { book: '1 Tessalonicenses', chapter: 5, verse: 17, text: 'Orai sem cessar.' },
  { book: '1 Tessalonicenses', chapter: 5, verse: 19, text: 'Não extingais o Espírito.' },
  { book: 'Jó', chapter: 3, verse: 2, text: 'E Jó, falando, disse:' },
  { book: 'Gênesis', chapter: 1, verse: 1, text: 'No princípio criou Deus os céus e a terra.' },
  {
    book: 'Romanos',
    chapter: 8,
    verse: 28,
    text: 'E sabemos que todas as coisas contribuem juntamente para o bem daqueles que amam a Deus, daqueles que são chamados segundo o seu propósito.',
  },
  { book: 'Salmos', chapter: 117, verse: 2, text: 'Porque a sua benignidade é grande para conosco, e a verdade do Senhor dura para sempre. Louvai ao Senhor.' },
];

process.env.SUPABASE_URL = 'https://exemplo.supabase.co';
process.env.SUPABASE_ANON_KEY = 'anon-teste';
delete process.env.GEMINI_API_KEY;

const realFetch = globalThis.fetch;
globalThis.fetch = (async (input: unknown, init?: { headers?: Record<string, string>; body?: string }) => {
  const url = new URL(String(input));
  const json = (data: unknown, headers: Record<string, string> = {}) =>
    new Response(JSON.stringify(data), {
      status: 200,
      headers: { 'Content-Type': 'application/json', ...headers },
    });
  if (url.pathname.endsWith('/rest/v1/verses')) {
    const params = url.searchParams;
    let rows = [...FIXTURE];
    const book = params.get('book');
    if (book?.startsWith('eq.')) rows = rows.filter((r) => r.book === book.slice(3));
    const chapter = params.get('chapter');
    if (chapter?.startsWith('eq.')) rows = rows.filter((r) => r.chapter === Number(chapter.slice(3)));
    if (init?.headers?.Prefer === 'count=exact') {
      return json(rows.slice(0, 1), { 'content-range': `0-0/${rows.length}` });
    }
    const textFilter = params.get('text') ?? '';
    if (textFilter.startsWith('not.ilike.')) {
      const cap = textFilter.slice('not.ilike.'.length).length - 1;
      rows = rows.filter((r) => r.text.length <= cap);
    }
    const verseFilter = params.get('and');
    if (verseFilter) rows = rows.filter((r) => r.chapter === 8);
    const offset = Number(params.get('offset') ?? 0);
    const limit = Number(params.get('limit') ?? 1000);
    return json(rows.slice(offset, offset + limit));
  }
  if (url.pathname.includes('/rpc/dalet_concordance_search')) {
    const body = JSON.parse(init?.body ?? '{}') as { p_term?: string };
    const term = (body.p_term ?? '').toLowerCase();
    const hits = FIXTURE.filter((r) =>
      new RegExp(`\\b${term}\\b`, 'i').test(r.text),
    );
    return json(
      hits.map((r) => ({
        book_id: r.book === 'João' ? 'joa' : r.book === 'Romanos' ? 'rom' : 'gen',
        book_name: r.book,
        chapter: r.chapter,
        verse: r.verse,
        verse_text: r.text,
        total_count: hits.length,
      })),
    );
  }
  if (url.pathname.includes('/rpc/dalet_full_commentary_search')) {
    return json({
      items: [
        {
          book_id: 'gen',
          chapter: 1,
          verse_start: 1,
          verse_end: 2,
          excerpt: 'Trecho do Henry completo sobre a graça de Deus na criação.',
          attributed_author: 'Matthew Henry',
        },
      ],
      total_count: 1,
    });
  }
  if (url.pathname.includes('/rpc/')) return json({ items: [] });
  return json([]);
}) as typeof fetch;

// --- Intenção: informal, ditado e variações --------------------------
const casos: [string, string][] = [
  ['quantos versículos tem na Bíblia que ocupam apenas uma linha?', 'contagem_versiculos_curtos'],
  ['quantos versiculo curtinho tem na biblia', 'contagem_versiculos_curtos'],
  ['quantos versos de uma linhazinha tem aí?', 'contagem_versiculos_curtos'],
  ['me lista os versículos mais curtos da Bíblia', 'lista_versiculos_curtos'],
  ['quantos versículos tem até cinco palavras?', 'contagem_versiculos_curtos'],
  ['quantos versículos tem o livro de Salmos?', 'contagem_total_versiculos'],
  ['quantos capítulos tem a Bíblia?', 'contagem_estrutura'],
  ['quantos livros tem o Novo Testamento?', 'contagem_estrutura'],
  ['quantas vezes a palavra graça aparece na Bíblia?', 'contagem_palavra'],
  ['a palavra amor aparece quantas vezes?', 'contagem_palavra'],
  ['o que os comentários dizem sobre a graça?', 'comentarios'],
  ['me esplica o que siguinifica Romanos 8:28', 'explicacao'],
  ['quero entender sobre o Espírito Santo', 'tema'],
];
for (const [pergunta, esperado] of casos) {
  const intent = understandQuestion(pergunta);
  check(`intenção "${pergunta}" -> ${esperado}`, intent.kind === esperado);
}
check(
  'critério explícito de cinco palavras é respeitado',
  understandQuestion('quantos versículos tem até cinco palavras?').maxWords === 5,
);
check(
  '"uma linha" sem critério marca critério assumido declarado',
  understandQuestion('quantos versículos ocupam uma linha?').criterionAssumed,
);
check(
  'termos do tema não incluem as palavras da pergunta',
  !questionTerms('quantos versículos de uma linha falam de graça?').some((t) =>
    ['quantos', 'versiculos', 'linha'].includes(t),
  ) && questionTerms('o que os comentários dizem sobre graça?').includes('graca'),
);

// --- Contagem medida na base simulada --------------------------------
const curta = await buildGroundedContext({
  query: 'quantos versículos tem na Bíblia que ocupam apenas uma linha?',
  reference: '',
  strongCode: '',
});
check('contagem medida existe', curta.measured !== null);
// Fixture: até 6 palavras = Jo 11:35, 1Ts 5:16, 5:17, 5:19, Jó 3:2 (5).
check(
  'contagem exata até 6 palavras na fixture (5)',
  curta.measured?.synthesis.startsWith('5 versículo(s)') ?? false,
);
check(
  'critério de "uma linha" declarado por palavras na ARC',
  (curta.measured?.criterion.includes('até 6 palavras') ?? false) &&
    (curta.measured?.criterion.includes('tela') ?? false),
);
check(
  'faixas vizinhas acompanham a contagem',
  curta.measured?.facts.some((f) => f.startsWith('Até 3 palavras: 3')) ?? false,
);
check(
  'exemplos clicáveis com referência real da fixture',
  (curta.measured?.references.length ?? 0) >= 3 &&
    curta.measured!.references.some((r) => r.label === 'João 11:35'),
);

const total = await buildGroundedContext({
  query: 'quantos versículos tem a Bíblia?',
  reference: '',
  strongCode: '',
});
check(
  'total de versículos contado pela base',
  total.measured?.synthesis.includes(`${FIXTURE.length} versículo(s)`) ?? false,
);

const palavra = await buildGroundedContext({
  query: 'quantas vezes a palavra sempre aparece?',
  reference: '',
  strongCode: '',
});
check(
  'palavra contada em versículos que a contêm',
  palavra.measured?.synthesis.includes('2 versículo(s)') ?? false,
);

// --- Rota: número puro responde sem IA (sem chave) -------------------
const resposta = await handleAiRoute('assistant', {
  method: 'POST',
  headers: {},
  ip: 'prova-cerebro',
  body: {
    mode: 'passagens',
    modeLabel: 'Passagens',
    query: 'quantos versículos tem na Bíblia que ocupam apenas uma linha?',
    reference: '',
    strongCode: '',
    verifiedContext: '',
    researcherNotes: '',
  },
});
if (resposta.status !== 200) console.log('resposta da rota:', resposta.status, resposta.body);
check('rota responde 200 sem chave de IA', resposta.status === 200);
check(
  'selo honesto de contagem na base, sem fingir IA',
  String(resposta.body.seal).includes('Contagem feita na base'),
);
check(
  'critério vai para a tela',
  String(resposta.body.measuredCriterion).includes('até 6 palavras'),
);
check(
  'referências clicáveis na resposta medida',
  Array.isArray(resposta.body.biblicalReferences) &&
    (resposta.body.biblicalReferences as unknown[]).length >= 3,
);

// --- Tema/comentários: comentários existentes entram ------------------
const tema = await buildGroundedContext({
  query: 'o que os comentários dizem sobre a graça de Deus?',
  reference: '',
  strongCode: '',
});
check(
  'comentários existentes ligados ao tema entram com crédito',
  tema.commentaries.length > 0 &&
    tema.commentaries.every((c) => c.credit.length > 0 && c.seal.length > 0),
);
check(
  'Henry completo já traduzido é buscado pelo tema',
  tema.commentaries.some((c) => c.seal.includes('Tradução por IA')),
);

const explicacao = await buildGroundedContext({
  query: 'me explica Romanos 8:28',
  reference: '',
  strongCode: '',
});
check(
  'explicação com referência traz comentário clássico existente',
  explicacao.commentaries.length > 0,
);

// --- Tela e chave -----------------------------------------------------
const dossier = readFileSync(
  'src/dalet/assistant/InvestigationDossierView.tsx',
  'utf8',
);
check(
  'critério medido aparece na tela sem rolagem horizontal',
  dossier.includes('measuredCriterion') &&
    dossier.includes('[overflow-wrap:anywhere]'),
);
const cliente = [
  'src/dalet/assistant/assistantAiService.ts',
  'src/dalet/assistant/AssistantWorkspaceView.tsx',
  'src/dalet/assistant/InvestigationDossierView.tsx',
]
  .map((file) => readFileSync(file, 'utf8'))
  .join('\n');
check(
  'nenhuma chave de IA no cliente',
  !/GEMINI_API_KEY|apiKey|service_role/.test(cliente),
);

globalThis.fetch = realFetch;
console.log(`\nCérebro de respostas: ${passed} verificações ok.`);
