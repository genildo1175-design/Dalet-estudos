/**
 * Prova da fidelidade à pergunta na busca universal/Descobrir.
 *
 * Defeito (print de Genildo, 21 dez 2026 às 15:37): no Descobrir,
 * "quem foi Jesus?" devolveu 408 resultados de busca, sem resposta.
 * Causa: a busca apagava "quem/foi" (palavras vazias) e procurava
 * só "Jesus"; a IA só existia num botão depois dos resultados. E no
 * cérebro, "quem foi Jesus?" caía em tema genérico com termos de
 * fonte vazios (Jesus era palavra vazia), sem concordância nem
 * comentários consultados.
 *
 * Agora: pergunta identificada responde primeiro pelo cérebro
 * existente do Assistente; resultados viram exploração depois.
 * Busca comum por termo/referência/código continua sendo busca.
 * Sem rede real: fixture com versículos reais e fetch simulado.
 *
 * 21 dez 2026, etapa visual: Genildo aprovou publicar a fidelidade
 * no modelo de página da imagem dele (DALET | GENEALOGIAS, revista
 * eletrônica) — esta bateria também prova o modelo na página da
 * pergunta, sem tocar na lógica nem na busca comum.
 */
import { readFileSync } from 'node:fs';
import { classificarConsultaBusca } from '../src/dalet/busca/perguntaBusca';
import {
  questionTerms,
  understandQuestion,
} from '../api/_lib/questionBrain';
import { buildGroundedContext } from '../api/_lib/grounding';

let passed = 0;
function check(name: string, condition: boolean) {
  if (!condition) throw new Error(`FALHOU: ${name}`);
  passed += 1;
  console.log(`ok - ${name}`);
}

// --- Pergunta × busca comum -------------------------------------------
const perguntas = [
  'quem foi Jesus?',
  'quem foi Jesus',
  'quem é Jesus Cristo?',
  'quem q foi jesus',
  'o que é a graça?',
  'o q é graça',
  'o que significa arrependimento?',
  'por que Jesus morreu na cruz?',
  'pq Jesus morreu',
  'como era o templo de Salomão?',
  'como orar?',
  'onde nasceu Jesus?',
  'onde fica Belém?',
  'quando Jesus morreu?',
  'quantos versículos tem a Bíblia?',
  'quantu versiculo tem na bibia',
  'quantas vezes a palavra graça aparece?',
  'liste para mim os 10 menores versículos da bíblia',
  'me lista os versículos mais curtos',
  'mostri os dez menorez versicolos',
  'quais são os frutos do Espírito?',
  'qual livro tem mais capítulos?',
  'compare Davi e Salomão',
  'qual a diferença entre graça e misericórdia?',
  'me explica Romanos 8:28',
  'me esplica o que siguinifica Romanos 8:28',
  'explique a parábola do semeador',
  'o que os comentários dizem sobre a graça?',
  'comentários sobre Romanos 8',
  'me fala aí quem foi Moisés',
  'cadê o menor versículo da Bíblia',
  'oi, quem foi Jesus?',
  'Salmos tem mais versículos que Provérbios?',
  'o Antigo Testamento ou o Novo Testamento tem mais versículos?',
];
for (const pergunta of perguntas) {
  check(
    `pergunta: "${pergunta}"`,
    classificarConsultaBusca(pergunta).tipo === 'pergunta',
  );
}

const buscas: [string, boolean][] = [
  // [consulta, é referência/código direto]
  ['Jesus', false],
  ['Jesus Cristo', false],
  ['graça', false],
  ['graça de Deus', false],
  ['amor de Deus', false],
  ['fruto do Espírito', false],
  ['parábola do semeador', false],
  ['versículos sobre amor', false],
  ['Romanos 8:1', true],
  ['Salmos 23', true],
  ['Jo 3:16', true],
  ['H7225', true],
  ['G3056', true],
  ['Moisés', false],
  ['templo de Salomão', false],
];
for (const [consulta, direto] of buscas) {
  check(
    `busca comum: "${consulta}"`,
    classificarConsultaBusca(consulta, { direto }).tipo === 'busca',
  );
}

// Seguimento da conversa na busca.
for (const seguimento of [
  'e no Novo Testamento?',
  'e os maiores?',
  'mostra mais 10',
  'e por caracteres?',
  'e quantos são?',
]) {
  const resultado = classificarConsultaBusca(seguimento, {
    temConversa: true,
  });
  check(
    `seguimento: "${seguimento}"`,
    resultado.tipo === 'pergunta' && resultado.seguimento,
  );
}
check(
  'conversa/saudação responde, não busca',
  classificarConsultaBusca('oi').tipo === 'pergunta' &&
    classificarConsultaBusca('bom dia').tipo === 'pergunta',
);
check(
  'referência dentro de pergunta continua pergunta',
  classificarConsultaBusca('o que significa Romanos 8:28?', {
    direto: true,
  }).tipo === 'pergunta',
);

// --- Cérebro: identidade vira explicação com fonte --------------------
const quemFoiJesus = understandQuestion('quem foi Jesus?');
check(
  '"quem foi Jesus?" é explicação, não tema genérico',
  quemFoiJesus.kind === 'explicacao' && quemFoiJesus.wantsExplanation,
);
check(
  'assunto central volta como termo de fonte ("jesus")',
  questionTerms('quem foi Jesus?').join(',') === 'jesus',
);
check(
  '"quem é Deus?" também tem termo de fonte',
  questionTerms('quem é Deus?').join(',') === 'deus' &&
    understandQuestion('quem é Deus?').kind === 'explicacao',
);
check(
  'onde/quando/como era viram explicação',
  understandQuestion('onde nasceu Jesus?').kind === 'explicacao' &&
    understandQuestion('quando Jesus morreu?').kind === 'explicacao' &&
    understandQuestion('como era o templo de Salomão?').kind ===
      'explicacao',
);
check(
  'tema com outro assunto não ganha "jesus" de volta',
  !questionTerms('liste os menores versículos que falam de graça').includes(
    'jesus',
  ),
);

// --- Fontes reais consultadas para a pergunta exata (fixture) ---------
const FIXTURE = [
  { book_id: 'joa', book_name: 'João', chapter: 1, verse: 1, text: 'No princípio era o Verbo, e o Verbo estava com Deus, e o Verbo era Deus.' },
  { book_id: 'joa', book_name: 'João', chapter: 11, verse: 35, text: 'Jesus chorou.' },
  { book_id: 'joa', book_name: 'João', chapter: 3, verse: 16, text: 'Porque Deus amou o mundo de tal maneira que deu o seu Filho unigênito, para que todo aquele que nele crê não pereça, mas tenha a vida eterna.' },
];
process.env.SUPABASE_URL = 'https://exemplo.supabase.co';
process.env.SUPABASE_ANON_KEY = 'anon-teste';
delete process.env.GEMINI_API_KEY;
const realFetch = globalThis.fetch;
globalThis.fetch = (async (input: unknown, init?: { body?: string }) => {
  const url = new URL(String(input));
  const json = (data: unknown) =>
    new Response(JSON.stringify(data), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  if (url.pathname.includes('/rpc/dalet_concordance_search')) {
    const body = JSON.parse(init?.body ?? '{}') as { p_term?: string };
    const term = (body.p_term ?? '').toLowerCase();
    const hits = FIXTURE.filter((row) =>
      new RegExp(`\\b${term}\\b`, 'i').test(row.text),
    );
    return json(
      hits.map((row) => ({
        book_id: row.book_id,
        book_name: row.book_name,
        chapter: row.chapter,
        verse: row.verse,
        verse_text: row.text,
        total_count: hits.length,
      })),
    );
  }
  if (url.pathname.includes('/rpc/dalet_full_commentary_search')) {
    return json({ items: [], total_count: 0 });
  }
  if (url.pathname.includes('/rpc/')) return json({ items: [] });
  return json([]);
}) as typeof fetch;

const grounded = await buildGroundedContext({
  query: 'quem foi Jesus?',
  reference: '',
  strongCode: '',
});
check(
  'concordância real pelo assunto entra no contexto da resposta',
  grounded.text.includes('Concordância real da palavra "jesus"') &&
    grounded.text.includes('Jesus chorou'),
);
check(
  'referências da concordância acompanham a resposta',
  grounded.references.some(
    (ref) => ref.bookName === 'João' && ref.chapter === 11 && ref.verse === 35,
  ),
);
check(
  'fonte declarada é a concordância ARC, sem inventar base',
  grounded.sources.some((source) => source.sourceName === 'Concordância ARC'),
);
globalThis.fetch = realFetch;

// --- Tela: resposta primeiro, exploração depois, sem duplicar ---------
const view = readFileSync('src/dalet/busca/BuscaUniversalView.tsx', 'utf8');
check(
  'busca classifica a consulta antes de mostrar resultado',
  view.includes('classificarConsultaBusca') && view.includes('ehPergunta'),
);
check(
  'Enter numa pergunta responde, não abre o primeiro resultado',
  view.includes('setResponderAgora') &&
    view.indexOf('if (ehPergunta)') < view.indexOf('const primeiro'),
);
check(
  'resultados viram exploração depois da resposta',
  view.includes('Explorar no Dalet') &&
    view.includes('a resposta vem primeiro'),
);
check(
  'cartão antigo de IA não duplica quando já respondeu acima',
  view.includes('!buscando && !ehPergunta'),
);
check(
  'painel fica montado oculto para o seguimento não perder a conversa',
  view.includes('conversaIniciada') && view.includes("'hidden'"),
);

const painel = readFileSync(
  'src/dalet/assistant/RespostaPerguntaBusca.tsx',
  'utf8',
);
check(
  'painel reaproveita o serviço/cérebro do Assistente, sem outro',
  painel.includes('createAssistantAiService') &&
    painel.includes('runInvestigation') &&
    !painel.includes('fetch('),
);
check(
  'resposta só no toque ou no Enter, nunca digitando',
  painel.includes('Responder à pergunta') &&
    painel.includes('responderAgora') &&
    !painel.includes('onChange'),
);
check(
  'selo, limite honesto, referências e comentários com crédito na tela',
  painel.includes('resultado.seal') &&
    painel.includes('insufficientDataNotice') &&
    painel.includes('biblicalReferences') &&
    painel.includes('classicCommentaries') &&
    painel.includes('item.credit') &&
    painel.includes('item.seal'),
);
check(
  'modo escolhido no Assistente continua valendo (só lê, não grava)',
  painel.includes('dalet-assistente-modo-v1') &&
    painel.includes('loadPersistedValue') &&
    !painel.includes('persistValue'),
);
check(
  'seguimento herda a pergunta anterior pelo contexto do Assistente',
  painel.includes('previousQuery') && painel.includes('previousContext'),
);

const descobrir = readFileSync(
  'src/dalet/modules/BuscaDescobrirModule.tsx',
  'utf8',
);
const folha = readFileSync('src/dalet/busca/BuscaUniversalSheet.tsx', 'utf8');
const leitor = readFileSync(
  'src/dalet/modules/LeituraBiblicaModule.tsx',
  'utf8',
);
check(
  'Descobrir e lupa do Leitor compõem o mesmo painel de resposta',
  descobrir.includes('RespostaPerguntaBusca') &&
    descobrir.includes('renderRespostaPergunta') &&
    folha.includes('renderRespostaPergunta') &&
    leitor.includes('RespostaPerguntaBusca') &&
    leitor.includes('renderRespostaPergunta'),
);
check(
  'nenhuma chave de IA no cliente novo',
  !/GEMINI_API_KEY|apiKey|service_role/.test(painel + view),
);

// --- Página da pergunta em revista eletrônica (21 dez 2026) --------
// Modelo da imagem de Genildo (DALET | GENEALOGIAS): cabeçalho
// serifado central, barra escura de sumário, subtítulo honesto e
// cartões largos com imagem e texto. Só na pergunta; busca comum,
// casca e lógica aprovada intactas.
check(
  'cabeçalho de revista só quando é pergunta',
  view.includes('Revista eletrônica de estudos bíblicos') &&
    view.includes('DALET') &&
    view.includes('PERGUNTAS') &&
    view.indexOf('{ehPergunta && (') <
      view.indexOf('Revista eletrônica de estudos bíblicos'),
);
check(
  'barra escura de sumário com a pergunta como manchete',
  view.includes('Nesta página · sumário') &&
    view.includes('bg-[#14100A]') &&
    view.includes('text-[#F5EBD0]') &&
    view.includes('capitulosExplorar'),
);
check(
  'sumário leva aos trechos reais da página, sem âncora inventada',
  view.includes('data-pergunta-ancora') &&
    view.includes("irParaCapitulo('resposta')") &&
    view.includes('grupo-${capitulo.grupo.id}') &&
    painel.includes('data-pergunta-ancora="resposta"'),
);
check(
  'capítulo de exploração é cartão largo com capa própria por área',
  view.includes('CAPAS_GRUPO') &&
    view.includes('capa.descricao') &&
    view.includes('loading="lazy"') &&
    [
      'inicio-hoje-biblia-v4.webp',
      'inicio-descobrir-sinai-v4.webp',
      'inicio-comunidade-v4.webp',
      'inicio-original-01-v4.webp',
      'inicio-hoje-biblioteca-v4.webp',
      'inicio-cursos-v4.webp',
      'inicio-descobrir-criacao-v4.webp',
      'inicio-hoje-caderno-v4.webp',
      'inicio-hoje-pesquisa-v4.webp',
    ].every((imagem) => view.includes(imagem)),
);
check(
  'nenhuma capa repetida entre os capítulos',
  new Set(
    [...view.matchAll(/inicio-[a-z0-9-]+\.webp/g)].map((m) => m[0]),
  ).size ===
    [...view.matchAll(/inicio-[a-z0-9-]+\.webp/g)].length,
);
check(
  'resposta é artigo largo com capa e legenda honesta',
  painel.includes('inicio-hoje-assistente-v4.webp') &&
    painel.includes('não retrata a') &&
    painel.includes('01 · Artigo principal') &&
    painel.includes('font-serif'),
);
check(
  'largura estreita: nada estoura no celular',
  view.includes('grid-cols-[40px_1fr_auto]') &&
    view.includes('min-w-0') &&
    view.includes('[overflow-wrap:anywhere]') &&
    painel.includes('h-32 w-full object-cover sm:h-56') &&
    !view.includes('w-[4') &&
    !painel.includes('w-[4'),
);
check(
  'sem bastidores na tela da pergunta',
  !/piloto|lote a lote|em breve/i.test(
    view.slice(view.indexOf('Revista eletrônica')) + painel,
  ),
);

console.log(`\nFidelidade às perguntas: ${passed} verificações ok.`);
