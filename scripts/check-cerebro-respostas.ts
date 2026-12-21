/**
 * Prova do cérebro de respostas, sem rede real.
 *
 * Perguntas que motivaram: "quantos versículos tem na Bíblia que
 * ocupam apenas uma linha?" (21 dez 2026, manhã) e "liste para mim
 * os 10 menores versículos da bíblia" (21 dez 2026, 15:12) — a
 * segunda não listava: caía na contagem de curtos, com 8 exemplos,
 * e a leitura antiga ainda truncava a base (358 em vez de 418).
 *
 * Agora: intenção entendida (informal, ditado e seguimento),
 * lista ordenada/contagem/comparação medidas sobre TODOS os
 * versículos do escopo com total conferido, critério e tempo/cache
 * declarados, número puro sem chamar a IA, e tema/comentários
 * buscando nos comentários que já existem no Dalet.
 */
import { readFileSync } from 'node:fs';
import {
  intentToContext,
  understandQuestion,
  questionTerms,
} from '../api/_lib/questionBrain';
import { buildGroundedContext } from '../api/_lib/grounding';
import { handleAiRoute } from '../api/_lib/aiHandlers';

let passed = 0;
function check(name: string, condition: boolean) {
  if (!condition) throw new Error(`FALHOU: ${name}`);
  passed += 1;
  console.log(`ok - ${name}`);
}

// --- Base simulada: versículos reais, curtos, longos e com tema ----
const FIXTURE = [
  { book: 'Gênesis', chapter: 1, verse: 1, text: 'No princípio criou Deus os céus e a terra.' },
  { book: 'Gênesis', chapter: 1, verse: 2, text: 'E a terra era sem forma e vazia; e havia trevas sobre a face do abismo; e o Espírito de Deus se movia sobre a face das águas.' },
  { book: 'Êxodo', chapter: 20, verse: 13, text: 'Não matarás.' },
  { book: 'Êxodo', chapter: 20, verse: 15, text: 'Não furtarás.' },
  { book: 'Salmos', chapter: 117, verse: 1, text: 'Louvai ao Senhor todas as nações, louvai-o todos os povos.' },
  { book: 'Salmos', chapter: 117, verse: 2, text: 'Porque a sua benignidade é grande para conosco, e a verdade do Senhor dura para sempre. Louvai ao Senhor.' },
  { book: 'Ester', chapter: 8, verse: 9, text: 'Então foram chamados os secretários do rei naquele mesmo tempo, no terceiro mês, que é o mês de sivã, no vigésimo terceiro dia; e se escreveu conforme tudo quanto Mordecai ordenou aos judeus, e aos sátrapas, e aos governadores e príncipes das províncias.' },
  { book: 'João', chapter: 11, verse: 35, text: 'Jesus chorou.' },
  { book: 'João', chapter: 3, verse: 16, text: 'Porque Deus amou o mundo de tal maneira que deu o seu Filho unigênito, para que todo aquele que nele crê não pereça, mas tenha a vida eterna.' },
  { book: 'Romanos', chapter: 8, verse: 28, text: 'E sabemos que todas as coisas contribuem juntamente para o bem daqueles que amam a Deus, daqueles que são chamados segundo o seu propósito.' },
  { book: '1 Coríntios', chapter: 13, verse: 4, text: 'O amor é sofredor, é benigno; o amor não é invejoso; o amor não trata com leviandade, não se ensoberbece.' },
  { book: '1 Tessalonicenses', chapter: 5, verse: 16, text: 'Regozijai-vos sempre.' },
  { book: '1 Tessalonicenses', chapter: 5, verse: 17, text: 'Orai sem cessar.' },
  { book: '1 Tessalonicenses', chapter: 5, verse: 19, text: 'Não extingais o Espírito.' },
  { book: 'Jó', chapter: 3, verse: 2, text: 'E Jó, falando, disse:' },
  { book: 'Apocalipse', chapter: 22, verse: 21, text: 'A graça de nosso Senhor Jesus Cristo seja com todos vós. Amém.' },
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
    if (book?.startsWith('in.(')) {
      const names = [...book.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
      rows = rows.filter((r) => names.includes(r.book));
    }
    const chapter = params.get('chapter');
    if (chapter?.startsWith('eq.')) rows = rows.filter((r) => r.chapter === Number(chapter.slice(3)));
    const verse = params.get('verse');
    if (verse?.startsWith('eq.')) rows = rows.filter((r) => r.verse === Number(verse.slice(3)));
    if (init?.headers?.Prefer === 'count=exact') {
      return json(rows.slice(0, 1), { 'content-range': `0-0/${rows.length}` });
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

const grounded = (query: string, extra: Record<string, unknown> = {}) =>
  buildGroundedContext({ query, reference: '', strongCode: '', ...extra });

// --- Intenção: a pergunta exata dele e as variações ------------------
const casos: [string, string][] = [
  ['liste para mim os 10 menores versículos da bíblia', 'lista_versiculos_ordenados'],
  ['quantos versículos tem na Bíblia que ocupam apenas uma linha?', 'contagem_versiculos_curtos'],
  ['quantos versiculo curtinho tem na biblia', 'contagem_versiculos_curtos'],
  ['quantos versos de uma linhazinha tem aí?', 'contagem_versiculos_curtos'],
  ['me lista os versículos mais curtos da Bíblia', 'lista_versiculos_ordenados'],
  ['quais são os 5 maiores versículos por caracteres?', 'lista_versiculos_ordenados'],
  ['qual é o menor versículo da Bíblia?', 'lista_versiculos_ordenados'],
  ['primeiros 3 versículos de Salmos', 'lista_versiculos_ordenados'],
  ['último versículo do Novo Testamento', 'lista_versiculos_ordenados'],
  ['quantos versículos tem até cinco palavras?', 'contagem_versiculos_curtos'],
  ['quantos versículos tem o livro de Salmos?', 'contagem_total_versiculos'],
  ['quantos versículos tem Salmos 117?', 'contagem_total_versiculos'],
  ['quantas palavras tem João 11:35?', 'medida_texto'],
  ['quantos capítulos tem a Bíblia?', 'contagem_estrutura'],
  ['quantos livros tem o Novo Testamento?', 'contagem_estrutura'],
  ['qual livro tem mais capítulos?', 'lista_estrutura'],
  ['os 5 livros com mais versículos', 'lista_estrutura'],
  ['qual é o maior capítulo da Bíblia?', 'lista_estrutura'],
  ['liste os primeiros 5 livros da Bíblia', 'lista_estrutura'],
  ['o Antigo Testamento ou o Novo Testamento tem mais versículos?', 'comparacao'],
  ['Salmos tem mais versículos que Provérbios?', 'comparacao'],
  ['João 11:35 ou 1 Tessalonicenses 5:17, qual é menor?', 'comparacao'],
  ['liste os 10 menores versículos que falam de amor', 'lista_versiculos_ordenados'],
  ['quantos versículos falam de fé no Novo Testamento?', 'contagem_tema'],
  ['quantas vezes a palavra graça aparece na Bíblia?', 'contagem_palavra'],
  ['a palavra amor aparece quantas vezes?', 'contagem_palavra'],
  ['o que os comentários dizem sobre a graça?', 'comentarios'],
  ['me esplica o que siguinifica Romanos 8:28', 'explicacao'],
  ['quero entender sobre o Espírito Santo', 'tema'],
  ['me fala aí os dez menorez versicolos', 'lista_versiculos_ordenados'],
];
for (const [pergunta, esperado] of casos) {
  const intent = understandQuestion(pergunta);
  check(`intenção "${pergunta}" -> ${esperado}`, intent.kind === esperado);
}
const exata = understandQuestion('liste para mim os 10 menores versículos da bíblia');
check(
  'pergunta exata: 10, menores, por palavras, Bíblia inteira',
  exata.listCount === 10 && exata.order === 'menores' &&
    exata.metric === 'palavras' && exata.scope.book === null &&
    exata.scope.testament === null,
);
check(
  'critério explícito de cinco palavras é respeitado',
  understandQuestion('quantos versículos tem até cinco palavras?').maxWords === 5,
);
check(
  '"uma linha" sem critério marca critério assumido declarado',
  understandQuestion('quantos versículos ocupam uma linha?').criterionAssumed,
);
check(
  'quantidade acima do teto é limitada e declarada',
  understandQuestion('liste os 100 menores versículos').listCount === 50 &&
    understandQuestion('liste os 100 menores versículos').listCountClamped,
);
check(
  'termos do tema não incluem as palavras da pergunta',
  !questionTerms('liste os 10 menores versículos que falam de graça').some((t) =>
    ['menores', 'versiculos', 'liste'].includes(t),
  ) && questionTerms('o que os comentários dizem sobre graça?').includes('graca'),
);

// --- Seguimento da conversa ------------------------------------------
const anterior = intentToContext(exata, 'liste para mim os 10 menores versículos da bíblia');
const seguimentos: [string, (i: ReturnType<typeof understandQuestion>) => boolean][] = [
  ['e no Novo Testamento?', (i) => i.kind === 'lista_versiculos_ordenados' && i.scope.testament === 'NT' && i.listCount === 10],
  ['e os maiores?', (i) => i.order === 'maiores' && i.listCount === 10],
  ['mostra mais 10', (i) => i.listOffset === 10 && i.listCount === 10],
  ['e por caracteres?', (i) => i.metric === 'caracteres'],
  ['e só em Salmos?', (i) => i.scope.book?.name === 'Salmos'],
  ['e quantos são?', (i) => i.kind === 'contagem_total_versiculos'],
];
for (const [pergunta, confere] of seguimentos) {
  const intent = understandQuestion(pergunta, '', anterior);
  check(`seguimento "${pergunta}"`, intent.isFollowUp && confere(intent));
}
check(
  'pergunta completa nova não herda a anterior',
  !understandQuestion('quantos capítulos tem a Bíblia?', '', anterior).isFollowUp,
);

// --- Lista ordenada medida (a pergunta dele, na fixture) -------------
const lista = await grounded('liste para mim os 10 menores versículos da bíblia');
check('lista medida existe', lista.measured !== null);
check(
  'lista traz 10 itens numerados na síntese',
  (lista.measured?.synthesis.match(/^\d+\. /gm) ?? []).length === 10,
);
check(
  'lista ordenada: Êxodo 20:13 primeiro, João 11:35 na lista',
  lista.measured!.references[0].label === 'Êxodo 20:13' &&
    lista.measured!.references.some((r) => r.label === 'João 11:35'),
);
check(
  'referências clicáveis são os mesmos 10 da lista',
  lista.measured!.references.length === 10,
);
check(
  'critério declara palavras, desempate e total conferido',
  lista.measured!.criterion.includes('por palavras') &&
    lista.measured!.criterion.includes('total conferido'),
);
check(
  'tempo/cache declarado na resposta medida',
  lista.measured!.timing.includes('cache') &&
    lista.measured!.timing.includes('Nenhuma chamada de IA'),
);
const listaCache = await grounded('liste para mim os 10 menores versículos da bíblia');
check(
  'repetir a pergunta reaproveita o cache declarado',
  listaCache.measured!.fromCache &&
    listaCache.measured!.timing.includes('reaproveitada do cache'),
);

const maiores = await grounded('quais são os 3 maiores versículos?');
check(
  'maiores por palavras: Ester 8:9 primeiro na fixture',
  maiores.measured!.references[0].label === 'Ester 8:9' &&
    maiores.measured!.references.length === 3,
);
const porCaracteres = await grounded('liste os 5 menores versículos por caracteres');
check(
  'menores por caracteres declara o critério',
  porCaracteres.measured!.criterion.includes('por caracteres') &&
    porCaracteres.measured!.references[0].label === 'Êxodo 20:13',
);
const primeiros = await grounded('primeiros 2 versículos da Bíblia');
check(
  'primeiros na ordem da Bíblia',
  primeiros.measured!.references.map((r) => r.label).join('|') ===
    'Gênesis 1:1|Gênesis 1:2',
);
const ultimoNT = await grounded('último versículo do Novo Testamento');
check(
  'último do Novo Testamento na fixture',
  ultimoNT.measured!.references[0].label === 'Apocalipse 22:21',
);
const soSalmos = await grounded('liste os 2 menores versículos de Salmos');
check(
  'filtro por livro',
  soSalmos.measured!.references.every((r) => r.bookName === 'Salmos') &&
    soSalmos.measured!.references.length === 2,
);
const temaAmor = await grounded('liste os menores versículos que falam de amor');
check(
  'filtro por palavra do tema, declarado',
  temaAmor.measured!.references.length > 0 &&
    // Filtro pela palavra "amor" no texto (não pega "amou"/"amam",
    // e isso é declarado): só 1 Coríntios 13:4 na fixture.
    temaAmor.measured!.references.every(
      (r) => r.bookName === '1 Coríntios',
    ) &&
    temaAmor.measured!.criterion.includes('Filtro pela palavra'),
);

// --- Contagens medidas ------------------------------------------------
const curta = await grounded('quantos versículos tem na Bíblia que ocupam apenas uma linha?');
// Fixture: até 6 palavras = Êx 20:13, 20:15, Sl 117:1? (10) não;
// Jo 11:35, 1Ts 5:16, 5:17, 5:19, Jó 3:2, Gn 1:1? (8) não = 7.
check(
  'contagem exata até 6 palavras na fixture (7)',
  curta.measured?.synthesis.startsWith('7 versículo(s)') ?? false,
);
check(
  'critério de "uma linha" declarado por palavras na ARC',
  (curta.measured?.criterion.includes('até 6 palavras') ?? false) &&
    (curta.measured?.criterion.includes('tela') ?? false),
);
check(
  'faixas vizinhas acompanham a contagem',
  curta.measured?.facts.some((f) => f.startsWith('Até 3 palavras: 5')) ?? false,
);

const total = await grounded('quantos versículos tem a Bíblia?');
check(
  'total de versículos contado pela base',
  total.measured?.synthesis.includes(`${FIXTURE.length} versículo(s)`) ?? false,
);
const totalCapitulo = await grounded('quantos versículos tem Salmos 117?');
check(
  'total do capítulo',
  totalCapitulo.measured?.synthesis.includes('2 versículo(s)') ?? false,
);
const palavra = await grounded('quantas vezes a palavra sempre aparece?');
check(
  'palavra contada em versículos e ocorrências',
  (palavra.measured?.synthesis.includes('2 versículo(s)') ?? false) &&
    (palavra.measured?.synthesis.includes('2 ocorrência(s)') ?? false),
);
const tema = await grounded('quantos versículos falam de amor?');
check(
  'tema contado pela palavra no texto',
  tema.measured?.synthesis.includes('1 versículo(s)') ?? false,
);
const medida = await grounded('quantas palavras tem João 11:35?');
check(
  'tamanho do versículo medido',
  medida.measured?.synthesis.includes('2 palavras') ?? false,
);

// --- Ranking e comparação ---------------------------------------------
const rankingLivros = await grounded('os 3 livros com mais versículos');
check(
  'ranking de livros por versículos',
  rankingLivros.measured!.references.length === 3 &&
    rankingLivros.measured!.synthesis.includes('1 Tessalonicenses'),
);
const maiorCapitulo = await grounded('qual é o maior capítulo da Bíblia?');
check(
  'maior capítulo medido',
  maiorCapitulo.measured!.references.length === 1 &&
    maiorCapitulo.measured!.synthesis.includes('versículos'),
);
const primeirosLivros = await grounded('liste os primeiros 3 livros da Bíblia');
check(
  'primeiros livros pelo catálogo',
  primeirosLivros.measured!.synthesis.includes('1. Gênesis') &&
    primeirosLivros.measured!.synthesis.includes('3. Levítico'),
);
const comparacao = await grounded(
  'o Antigo Testamento ou o Novo Testamento tem mais versículos?',
);
check(
  'comparação entre testamentos medida',
  comparacao.measured!.synthesis.includes('Antigo Testamento') &&
    comparacao.measured!.synthesis.includes('Novo Testamento') &&
    comparacao.measured!.references.length === 2,
);
const comparacaoVersos = await grounded(
  'João 11:35 ou 1 Tessalonicenses 5:17, qual é menor?',
);
check(
  'comparação entre versículos por palavras',
  comparacaoVersos.measured!.synthesis.includes('2 palavras') &&
    comparacaoVersos.measured!.synthesis.includes('3 palavras'),
);

// --- Seguimento medido -------------------------------------------------
const seguimento = await grounded('e no Novo Testamento?', {
  previousContext: anterior,
  previousQuery: 'liste para mim os 10 menores versículos da bíblia',
});
check(
  'seguimento medido no Novo Testamento',
  seguimento.intent.isFollowUp &&
    seguimento.measured!.references.every((r) =>
      ['João', 'Romanos', '1 Coríntios', '1 Tessalonicenses', 'Apocalipse'].includes(r.bookName),
    ),
);
const maisDez = await grounded('mostra mais 10', {
  previousContext: anterior,
  previousQuery: 'liste para mim os 10 menores versículos da bíblia',
});
check(
  '"mostra mais 10" continua a lista do 11º',
  maisDez.measured!.synthesis.includes('11. '),
);

// --- Rota: lista/número puro responde sem IA (sem chave) ---------------
const resposta = await handleAiRoute('assistant', {
  method: 'POST',
  headers: {},
  ip: 'prova-cerebro',
  body: {
    mode: 'passagens',
    modeLabel: 'Passagens',
    query: 'liste para mim os 10 menores versículos da bíblia',
    reference: '',
    strongCode: '',
    verifiedContext: '',
    researcherNotes: '',
    previousQuery: '',
    previousContext: '',
  },
});
if (resposta.status !== 200) console.log('resposta da rota:', resposta.status, resposta.body);
check('rota responde 200 sem chave de IA', resposta.status === 200);
check(
  'selo honesto de contagem/lista na base, sem fingir IA',
  String(resposta.body.seal).includes('feita na base'),
);
check(
  'síntese da rota é a lista numerada de 10',
  (String(resposta.body.directSynthesis).match(/^\d+\. /gm) ?? []).length === 10,
);
check(
  'critério e tempo vão para a tela',
  String(resposta.body.measuredCriterion).includes('por palavras') &&
    String(resposta.body.measuredTiming).includes('cache'),
);
check(
  'referências clicáveis na resposta medida (10)',
  Array.isArray(resposta.body.biblicalReferences) &&
    (resposta.body.biblicalReferences as unknown[]).length === 10,
);
check(
  'contexto da conversa volta para o seguimento',
  Boolean(resposta.body.questionContext) &&
    String(resposta.body.understoodAs).includes('10 menores'),
);

// Seguimento pela rota, com o contexto devolvido.
const respostaSeguimento = await handleAiRoute('assistant', {
  method: 'POST',
  headers: {},
  ip: 'prova-cerebro-2',
  body: {
    mode: 'passagens',
    modeLabel: 'Passagens',
    query: 'e os maiores?',
    reference: '',
    strongCode: '',
    verifiedContext: '',
    researcherNotes: '',
    previousQuery: 'liste para mim os 10 menores versículos da bíblia',
    previousContext: JSON.stringify(resposta.body.questionContext),
  },
});
check(
  'seguimento pela rota lista os maiores',
  respostaSeguimento.status === 200 &&
    String(respostaSeguimento.body.directSynthesis).includes('maiores versículos'),
);

// --- Tema/comentários: comentários existentes entram ------------------
const temaComentarios = await grounded('o que os comentários dizem sobre a graça de Deus?');
check(
  'comentários existentes ligados ao tema entram com crédito',
  temaComentarios.commentaries.length > 0 &&
    temaComentarios.commentaries.every((c) => c.credit.length > 0 && c.seal.length > 0),
);
check(
  'Henry completo já traduzido é buscado pelo tema',
  temaComentarios.commentaries.some((c) => c.seal.includes('Tradução por IA')),
);
const explicacao = await grounded('me explica Romanos 8:28');
check(
  'explicação com referência traz comentário clássico existente',
  explicacao.commentaries.length > 0,
);
const listaComExplicacao = await grounded(
  'liste os 3 menores versículos e me explica cada um',
);
check(
  'lista com explicação: medição e fontes coexistem',
  listaComExplicacao.measured !== null &&
    listaComExplicacao.intent.wantsExplanation &&
    listaComExplicacao.measured.references.length === 3,
);

// --- Tela e chave -----------------------------------------------------
const dossier = readFileSync(
  'src/dalet/assistant/InvestigationDossierView.tsx',
  'utf8',
);
check(
  'lista numerada quebra linha na tela, sem rolagem horizontal',
  dossier.includes('whitespace-pre-line') &&
    dossier.includes('measuredCriterion') &&
    dossier.includes('measuredTiming') &&
    dossier.includes('[overflow-wrap:anywhere]'),
);
const workspace = readFileSync(
  'src/dalet/assistant/AssistantWorkspaceView.tsx',
  'utf8',
);
check(
  'conversa com seguimento e nova conversa na tela',
  workspace.includes('Continuando a conversa') &&
    workspace.includes('Nova conversa') &&
    workspace.includes('previousContext'),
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

// --- Provedor sobrecarregado (diagnóstico 21 dez 2026) ---------------
// Ao vivo, o provedor devolveu 503/504 em todos os modelos: a IA
// falhava rápido ou só respondia no reserva depois de 50s+, porque
// cada modelo esperava até 45s um depois do outro, sem orçamento
// total. Prova com cliente falso, sem rede e sem chave real.
{
  const { GeminiProvider, AiProviderError } = await import(
    '../api/_lib/aiProvider'
  );
  const erroStatus = (status: number, tag: string) => {
    const erro = new Error(`${status} ${tag}`) as Error & { status: number };
    erro.status = status;
    return erro;
  };
  // Todos falham rápido na 1ª rodada; a 2ª rodada responde.
  let chamadas503 = 0;
  const provedor503 = new GeminiProvider('chave-de-prova', {
    models: {
      generateContent: async () => {
        chamadas503 += 1;
        if (chamadas503 <= 3) throw erroStatus(503, 'UNAVAILABLE');
        return { text: JSON.stringify({ ok: true }) };
      },
    },
  });
  const resultado503 = await provedor503.generateStructured({
    systemInstruction: 'prova',
    prompt: 'prova',
    responseSchema: { type: 'OBJECT' },
    timeoutMs: 1_000,
    totalTimeoutMs: 10_000,
  });
  check(
    'provedor 503 em todos: segunda rodada curta responde',
    chamadas503 === 4 && resultado503.data.ok === true,
  );
  // Modelo pendurado não estoura o orçamento total nem a função.
  let chamadasPendurado = 0;
  const provedorPendurado = new GeminiProvider('chave-de-prova', {
    models: {
      generateContent: (params: Record<string, unknown>) =>
        new Promise((_resolve, reject) => {
          chamadasPendurado += 1;
          const config = params.config as { abortSignal: AbortSignal };
          config.abortSignal.addEventListener('abort', () =>
            reject(Object.assign(new Error('timed out'), { name: 'AbortError' })),
          );
        }),
    },
  });
  const inicioPendurado = Date.now();
  // Mantém o processo vivo até o AbortSignal disparar (no servidor,
  // quem mantém é a própria requisição da função).
  const manterVivo = setInterval(() => {}, 100);
  let erroPendurado: unknown = null;
  try {
    await provedorPendurado.generateStructured({
      systemInstruction: 'prova',
      prompt: 'prova',
      responseSchema: { type: 'OBJECT' },
      timeoutMs: 400,
      totalTimeoutMs: 1_200,
    });
  } catch (err) {
    erroPendurado = err;
  } finally {
    clearInterval(manterVivo);
  }
  check(
    'modelo pendurado: para no orçamento e declara provedor sobrecarregado',
    erroPendurado instanceof AiProviderError &&
      erroPendurado.code === 'provider_error' &&
      erroPendurado.message.includes('sobrecarregado') &&
      Date.now() - inicioPendurado < 3_000 &&
      chamadasPendurado >= 2,
  );
  // Modelo indisponível (404) não repete rodada: 3 chamadas e para.
  let chamadas404 = 0;
  const provedor404 = new GeminiProvider('chave-de-prova', {
    models: {
      generateContent: async () => {
        chamadas404 += 1;
        throw erroStatus(404, 'NOT_FOUND');
      },
    },
  });
  let erro404: unknown = null;
  try {
    await provedor404.generateStructured({
      systemInstruction: 'prova',
      prompt: 'prova',
      responseSchema: { type: 'OBJECT' },
      timeoutMs: 1_000,
      totalTimeoutMs: 10_000,
    });
  } catch (err) {
    erro404 = err;
  }
  check(
    'modelo indisponível: sem segunda rodada, erro de configuração',
    chamadas404 === 3 &&
      erro404 instanceof AiProviderError &&
      erro404.code === 'model_unavailable',
  );
}

globalThis.fetch = realFetch;
console.log(`\nCérebro de respostas: ${passed} verificações ok.`);
