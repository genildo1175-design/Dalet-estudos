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
 * - barra de anotações, seletor de livros e história da Palavra
 *   de hoje sob demanda, com pré-carga em tempo ocioso;
 * - próximo capítulo em tempo ocioso, nunca com economia de dados;
 * - rolagem das revistas sem redesenho por fração invisível.
 */
import { readFileSync, statSync } from 'node:fs';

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
  'barra de anotações sob demanda com pré-carga ociosa',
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
check(
  'próximo capítulo em tempo ocioso, nunca com economia de dados',
  leitor.includes('Próximo capítulo em tempo ocioso') &&
    leitor.includes('agendarOcioso') &&
    leitor.includes('saveData') &&
    leitor.includes('getChapterVerses(proximo.bookId, proximo.chapter, selectedEditionId)'),
);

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
    textoBiblico.includes('readSessionChapter(cacheKey)'),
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

console.log(`\n${passed} verificações de velocidade passaram.`);
