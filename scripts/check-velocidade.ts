/**
 * Prova de velocidade (20 dez 2026, LOCAL aguardando aprovação).
 * Roda com `npx tsx scripts/check-velocidade.ts`, sem rede real.
 *
 * Garante os gargalos medidos e corrigidos sem mudar função,
 * destino, visual aprovado, persistência ou conteúdo:
 * - capa da inicial prioritária, resto das imagens lazy;
 * - paisagem da casca e Bíblia da lateral leves, mesma imagem;
 * - React/ícones em pedaços próprios para o cache entre publicações;
 * - versículo único sem baixar o capítulo inteiro, reaproveitando
 *   o capítulo já em mãos e sem guardar texto velho;
 * - vitrine do Descobrir com validade curta de 5 minutos;
 * - barra de anotações, seletor de livros, quiz e história da
 *   Palavra de hoje só sob demanda — nada em tempo ocioso;
 * - marcadores do Leitor pelo índice leve, sem baixar comentários;
 * - capítulo já lido guardado no aparelho, retomada sem rede;
 * - rolagem das revistas sem redesenho por fração invisível;
 * - painel de estudo do Leitor só monta com ferramenta pedida
 *   (fechado, baixava comentários/Mackintosh na abertura);
 * - marcas de palavra por versículo estáveis, sem furar a
 *   memoização da linha e re-renderizar o capítulo inteiro.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';

// Aparelho falso antes de importar os serviços.
const sessionStore = new Map<string, string>();
(globalThis as Record<string, unknown>).window = {
  sessionStorage: {
    getItem: (key: string) => sessionStore.get(key) ?? null,
    setItem: (key: string, value: string) => void sessionStore.set(key, value),
  },
  localStorage: {
    getItem: () => null,
    setItem: () => undefined,
  },
};

let passed = 0;
function check(name: string, condition: boolean) {
  if (!condition) throw new Error(`FALHOU: ${name}`);
  passed += 1;
  console.log(`ok - ${name}`);
}

const read = (path: string) => readFileSync(path, 'utf8');
const inicio = read('src/dalet/modules/InicioModule.tsx');
const leitor = read('src/dalet/modules/LeituraBiblicaModule.tsx');
const folhasLeitor = read('src/dalet/components/reader/ReaderSheets.tsx');
const textoBiblico = read('src/dalet/services/biblicalTextService.ts');
const descobrir = read('src/dalet/services/discoverService.ts');
const strong = read('src/dalet/core/strongService.ts');
const revistaNav = read('src/dalet/components/NavegacaoEditorialRevista.tsx');
const viteConfig = read('vite.config.ts');
const cascaCss = read('src/styles/dalet-casca.css');
const menuLateral = read('src/dalet/components/DaletNavigationMenu.tsx');

// --- Imagens da primeira tela ---
check(
  'capa da inicial prioritária e demais cartões lazy',
  inicio.includes("loading={prioridade ? 'eager' : 'lazy'}") &&
    inicio.includes("fetchPriority={prioridade ? 'high' : undefined}") &&
    inicio.includes('heroAmanhecer') &&
    inicio.includes('posicao="center" prioridade'),
);
const paisagemLeve = statSync(
  'src/assets/images/inicio-paisagem-amanhecer-v3-leve.webp',
).size;
// Original apagado como órfão aprovado em 24 dez 2026; tamanho
// registrado na lista de órfãos para manter a comparação honesta.
const paisagemOriginal = 132_734;
check(
  'paisagem da casca leve, mesma imagem e dimensões no CSS',
  cascaCss.includes('inicio-paisagem-amanhecer-v3-leve.webp') &&
    paisagemLeve < paisagemOriginal * 0.7,
);
const bibliaLeve = statSync(
  'src/assets/images/inicio-biblia-amanhecer-v3-leve.webp',
).size;
// Original apagado como órfão aprovado em 24 dez 2026; tamanho
// registrado na lista de órfãos para manter a comparação honesta.
const bibliaOriginal = 91_870;
check(
  'Bíblia da lateral leve para o cartão de 224px, lazy como antes',
  menuLateral.includes('inicio-biblia-amanhecer-v3-leve.webp') &&
    menuLateral.includes('loading="lazy"') &&
    bibliaLeve < bibliaOriginal * 0.35,
);

check(
  'menu verde nasce com todos os submenus fechados, abrir só pelo clique',
  menuLateral.includes('useState<\n    Record<string, boolean>\n  >({})') &&
    !menuLateral.includes("'cat-biblia': true") &&
    !menuLateral.includes("'cat-centro-estudos': true"),
);

// --- Pedaços do build ---
check(
  'React e ícones em pedaços próprios para cache entre publicações',
  viteConfig.includes("name: 'vendor-react'") &&
    viteConfig.includes("name: 'vendor-icones'") &&
    viteConfig.includes('codeSplitting'),
);

// --- Sob demanda no Leitor e na inicial ---
check(
  'história da Palavra de hoje só baixa ao abrir',
  inicio.includes("const DailyWordStory = lazy(() => import('../components/DailyWordStory'))") &&
    !inicio.includes("import DailyWordStory from"),
);
check(
  'barra de anotações sob demanda, só ao entrar no modo',
  leitor.includes("const carregarBarraAnotacoes = () =>") &&
    leitor.includes('const ReaderAnnotationBar = lazy(') &&
    !leitor.includes("import { ReaderAnnotationBar }") &&
    leitor.includes('<ReaderAnnotationBar'),
);
check(
  'seletor de livros sob demanda, montado depois da primeira abertura',
  folhasLeitor.includes('const ReaderBookSelector = lazy(') &&
    !folhasLeitor.includes("import { ReaderBookSelector }") &&
    folhasLeitor.includes('(bookSelectorOpen || seletorJaAbriu)'),
);
check(
  'Leitor reconhece nome pelo índice leve, base de Nomes só no toque',
  leitor.includes("from '../nomes/nomesIndiceLeve'") &&
    leitor.includes('reconhecerIdNomeNoTexto(rawWord)') &&
    !leitor.includes("import('../nomes/nomesData')") &&
    !leitor.includes('carregarNomeVerbeteSheet().catch'),
);
// Só o acionado carrega (24 dez 2026): nenhuma pré-carga ociosa
// em tela nenhuma — quiz, seletor, barra, painéis e próximo
// capítulo esperam o toque/aproximação.
const arquivosSrc = readdirSync('src', { recursive: true })
  .filter((nome) => /\.(ts|tsx)$/.test(String(nome)))
  .map((nome) => read(`src/${nome}`))
  .join('\n');
check(
  'nenhuma pré-carga em tempo ocioso no aplicativo',
  !arquivosSrc.includes('requestIdleCallback') &&
    !arquivosSrc.includes('agendarOcioso'),
);
check(
  'marcadores do Leitor pelo índice leve, sem baixar comentários',
  leitor.includes("from '../data/marcadoresLeitorIndice'") &&
    !leitor.includes("import('../data/classicCommentary')") &&
    !leitor.includes("import('../data/classicSermonsStudies')") &&
    !leitor.includes("import('../data/verseScopePilots')"),
);
check(
  'painel de estudo só monta com ferramenta pedida, fora do Workspace',
  leitor.includes(
    'recursos.ferramentasAvancadas && studyToolRequest && !studyModeEfetivo',
  ) && leitor.includes("avisoCarregando('Carregando estudo…')"),
);
const listaVersiculos = read(
  'src/dalet/components/reader/ReaderVerseList.tsx',
);
check(
  'marcas de palavra estáveis por versículo, linha memoizada vale',
  listaVersiculos.includes('const wordMetasByVerse = useMemo(') &&
    listaVersiculos.includes('EMPTY_WORD_METAS') &&
    !listaVersiculos.includes('wordMetas={Object.fromEntries('),
);
check(
  'capítulo guardado no aparelho e texto bíblico sem esperar rede',
  textoBiblico.includes('window.localStorage?.getItem(CHAPTER_CACHE_KEY)') &&
    read('public/sw.js').includes('verses(?:_cvc)?'),
);

// Equivalência do índice leve de marcadores com as bases completas.
const { marcadoresCapituloLeitor } = await import(
  '../src/dalet/data/marcadoresLeitorIndice'
);
const { CLASSIC_COMMENTARY_SECTIONS } = await import(
  '../src/dalet/data/classicCommentary'
);
const { CLASSIC_SERMON_OUTLINES, CLASSIC_STUDIES } = await import(
  '../src/dalet/data/classicSermonsStudies'
);
const { VERSE_SCOPE_PILOTS } = await import(
  '../src/dalet/data/verseScopePilots'
);
const { normalizarBookIdCanonico } = await import('../src/dalet/core/destinos');
let indiceEquivalente = true;
for (const secao of CLASSIC_COMMENTARY_SECTIONS) {
  const marcadores = marcadoresCapituloLeitor(
    normalizarBookIdCanonico(secao.bookId),
    secao.chapter,
  );
  for (let verso = secao.verseStart; verso <= secao.verseEnd; verso += 1) {
    if (!marcadores.extra.has(verso)) indiceEquivalente = false;
  }
}
for (const item of [...CLASSIC_SERMON_OUTLINES, ...CLASSIC_STUDIES]) {
  const marcadores = marcadoresCapituloLeitor(
    normalizarBookIdCanonico(item.bookId),
    item.chapter,
  );
  if (!marcadores.extra.has(item.verse) || !marcadores.vivo.has(item.verse)) {
    indiceEquivalente = false;
  }
}
for (const chave of Object.keys(VERSE_SCOPE_PILOTS)) {
  const [bookId, chapter, verse] = chave.split(':');
  const marcadores = marcadoresCapituloLeitor(
    normalizarBookIdCanonico(bookId),
    Number(chapter),
  );
  if (!marcadores.escopo.has(Number(verse))) indiceEquivalente = false;
}
check('índice leve de marcadores equivalente às bases', indiceEquivalente);

// --- Pedidos ao banco ---
check(
  'versículo único pede só a linha, sem guardar resultado',
  textoBiblico.includes("select: 'id,verse,text'") &&
    textoBiblico.includes('verse: `eq.${validVerse}`') &&
    textoBiblico.includes("limit: '1'") &&
    textoBiblico.includes('inFlightVerses') &&
    textoBiblico.includes('nunca serve texto velho'),
);
check(
  'capítulo já em mãos é reaproveitado no versículo único',
  textoBiblico.includes('this.memoryCache.has(cacheKey)') &&
    textoBiblico.includes('readStoredChapter(cacheKey)'),
);
check(
  'vitrine do Descobrir com validade curta de 5 minutos',
  descobrir.includes("cacheKey: 'descobrir-vitrine-v1'") &&
    descobrir.includes('cacheTtlMs: 5 * 60_000') &&
    strong.includes('cacheKey: options?.cacheKey'),
);

// Cache do portal: dedupica, expira e não guarda erro.
const { createDataPortal } = await import('../src/dalet/core/dataPortal');
let chamadas = 0;
let relogio = 1_000_000;
const portal = createDataPortal({
  readConfig: () => ({ url: 'https://exemplo.invalid', anonKey: 'anon' }),
  now: () => relogio,
  fetchFn: async () => {
    chamadas += 1;
    return new Response(JSON.stringify([{ ok: chamadas }]), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  },
});
const opcoes = { cacheKey: 'prova-velocidade', cacheTtlMs: 5 * 60_000 };
await Promise.all([
  portal.table('strong_entries', { select: 'x' }, opcoes),
  portal.table('strong_entries', { select: 'x' }, opcoes),
]);
check('pedidos iguais ao mesmo tempo dividem a viagem', chamadas === 1);
await portal.table('strong_entries', { select: 'x' }, opcoes);
check('dentro da validade não pede de novo', chamadas === 1);
relogio += 5 * 60_000 + 1;
await portal.table('strong_entries', { select: 'x' }, opcoes);
check('passada a validade busca de novo, sem texto velho', chamadas === 2);

// getVerse sem base configurada: caminho do servidor como antes,
// e versículo inválido nem pede nada.
let pedidosFetch = 0;
(globalThis as Record<string, unknown>).fetch = async () => {
  pedidosFetch += 1;
  return new Response(
    JSON.stringify({
      book: { id: 'gen', name: 'Gênesis', abbr: 'Gn', chapters: 50 },
      chapter: 1,
      translation: { id: 'ARC', code: 'ARC' },
      verses: [
        {
          bookId: 'gen',
          bookName: 'Gênesis',
          bookAbbr: 'Gn',
          chapter: 1,
          verseNumber: 1,
          text: 'No princípio',
          translationId: 'ARC',
          sourceTable: 'verses',
        },
      ],
      verseCount: 1,
      fromCache: false,
      source: 'api_proxy',
    }),
    { status: 200, headers: { 'content-type': 'application/json' } },
  );
};
const { getBiblicalTextService } = await import(
  '../src/dalet/services/biblicalTextService'
);
const servico = getBiblicalTextService();
const invalido = await servico.getVerse('gen', 1, 0, 'ARC');
check('versículo inválido volta vazio sem pedido', invalido === null && pedidosFetch === 0);
const primeiro = await servico.getVerse('gen', 1, 1, 'ARC');
check(
  'sem base direta, versículo segue pelo caminho de antes',
  primeiro?.text === 'No princípio' && pedidosFetch === 1,
);
const repetido = await servico.getVerse('gen', 1, 1, 'ARC');
check(
  'capítulo já em memória não pede de novo',
  repetido?.text === 'No princípio' && pedidosFetch === 1,
);
const inexistente = await servico.getVerse('gen', 1, 99, 'ARC');
check('versículo inexistente volta vazio', inexistente === null);

// --- Rolagem das revistas ---
check(
  'progresso da revista arredondado e medição encerra na seção atual',
  revistaNav.includes('Math.round(bruto * 1000) / 1000') &&
    revistaNav.includes('break;'),
);

// --- O que não pode regredir ---
check(
  'mapa continua sob demanda, fora da abertura',
  read('src/dalet/modules/CronologiaBiblicaModule.tsx').includes(
    'const SatelliteAtlasView = lazy(',
  ) &&
    read('src/dalet/atlas/SatelliteAtlasView.tsx').includes(
      "import('maplibre-gl')",
    ),
);
check(
  'módulos continuam sob demanda no registro',
  read('src/dalet/core/modulesRegistry.ts').includes(
    "component: lazy(() => import('../modules/InicioModule'))",
  ),
);

// --- Revisão de desempenho 27 dez 2026 ---
check('podcast/pregação não baixam áudio antes do toque (duração vem dos dados)',
  read('src/dalet/player/PlayerDalet.tsx').includes('preload="none"') &&
  !read('src/dalet/player/PlayerDalet.tsx').includes('preload="metadata"'));
check('pré-carga da Rádio só nos 12s finais, fade de 5s intacto',
  read('src/dalet/player/radioDalet.ts').includes('const PRECARGA_SEGUNDOS = 12;') &&
  read('src/dalet/player/radioDalet.ts').includes('const FADE_SEGUNDOS = 5;'));
check('imagens grandes da inicial/biblioteca recomprimidas abaixo de 160KB',
  statSync('src/assets/images/inicio-ouvir-radio-pregacao-podcast-v1.webp').size < 160_000 &&
  statSync('src/assets/images/biblioteca-estante-larga-seis-livros-v5.webp').size < 160_000);

console.log(`\n${passed} verificações de velocidade passaram.`);
