/**
 * Prova da etapa 1 das plataformas (21 dez 2026, LOCAL aguardando
 * aprovação): Dalet instalável e funcionando sem internet para o
 * que já foi aberto. Roda com `npx tsx scripts/check-instalavel.ts`,
 * sem rede real: o trabalhador de cache (public/sw.js) é executado
 * num aparelho falso, com caches e rede simulados.
 *
 * Garante:
 * - manifesto completo (nome, tela cheia, ícones 192/512/maskable)
 *   e ícones PNG nos tamanhos declarados;
 * - página ligada ao manifesto, com ícone e cor da barra;
 * - casca mínima guardada na instalação, sem baixar o aplicativo
 *   inteiro (nada de imagens/músicas por antecipação);
 * - página rede primeiro, com cópia guardada sem internet e aviso
 *   honesto quando nada foi aberto ainda;
 * - arquivo com nome de versão guardado uma vez e reusado sem rede;
 * - capítulo/dado já aberto legível sem internet (rede primeiro,
 *   cópia depois), e dado nunca aberto falhando em vez de inventar;
 * - IA (/api/), pedido que não é leitura e pedaço de áudio (Range)
 *   nunca entram no cache;
 * - atualização só assume quando a tela pede, apagando caches de
 *   versões anteriores;
 * - avisos na tela (instalar, sem internet, versão nova) com a
 *   escolha de não instalar guardada.
 */
import { readFileSync, statSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

let passed = 0;
function check(name: string, condition: boolean) {
  if (!condition) throw new Error(`FALHOU: ${name}`);
  passed += 1;
  console.log(`ok - ${name}`);
}

const read = (path: string) => readFileSync(path, 'utf8');

// --- Manifesto e ícones ---
const manifesto = JSON.parse(read('public/manifest.webmanifest'));
check(
  'manifesto: nome, abertura em tela cheia e endereço de início',
  manifesto.name === 'Dalet Estudos' &&
    manifesto.short_name === 'Dalet' &&
    manifesto.display === 'standalone' &&
    manifesto.start_url === '/' &&
    manifesto.scope === '/' &&
    manifesto.lang === 'pt-BR' &&
    manifesto.theme_color === '#2C3B24',
);

function tamanhoPng(path: string): [number, number] {
  const buf = readFileSync(path);
  const assinatura = buf.subarray(0, 8).toString('hex') === '89504e470d0a1a0a';
  if (!assinatura) throw new Error(`não é PNG: ${path}`);
  return [buf.readUInt32BE(16), buf.readUInt32BE(20)];
}

const icones = new Map(manifesto.icons.map((i: { src: string }) => [i.src, i]));
for (const [src, lado] of [
  ['/icons/dalet-192.png', 192],
  ['/icons/dalet-512.png', 512],
  ['/icons/dalet-maskable-512.png', 512],
] as const) {
  const [largura, altura] = tamanhoPng(`public${src}`);
  check(
    `ícone ${src} é PNG ${lado}x${lado} como declarado`,
    icones.has(src) && largura === lado && altura === lado,
  );
}
check(
  'ícone maskable declarado para recorte do aparelho',
  manifesto.icons.some((i: { purpose: string }) => i.purpose === 'maskable'),
);
const [appleLargura, appleAltura] = tamanhoPng('public/icons/apple-touch-icon.png');
check('ícone Apple 180x180', appleLargura === 180 && appleAltura === 180);
check(
  'ícones leves para celular fraco',
  statSync('public/icons/dalet-512.png').size < 60_000 &&
    statSync('public/icons/dalet-192.png').size < 30_000,
);

// --- Ligação na página e no servidor ---
const indexHtml = read('index.html');
check(
  'página ligada ao manifesto, ícone e cor da barra',
  indexHtml.includes('rel="manifest" href="/manifest.webmanifest"') &&
    indexHtml.includes('name="theme-color" content="#2C3B24"') &&
    indexHtml.includes('apple-touch-icon') &&
    indexHtml.includes('mobile-web-app-capable'),
);
const vercel = JSON.parse(read('vercel.json'));
const fontesCabecalho = vercel.headers.map((h: { source: string }) => h.source);
check(
  'trabalhador de cache e manifesto nunca servidos velhos pelo servidor',
  fontesCabecalho.includes('/sw.js') && fontesCabecalho.includes('/manifest.webmanifest'),
);

// --- Avisos na tela ---
const instalavel = read('src/instalavel.tsx');
const main = read('src/main.tsx');
check(
  'registro só na versão publicada, avisos montados junto do aplicativo',
  instalavel.includes('import.meta.env.PROD') &&
    instalavel.includes("register('/sw.js'") &&
    main.includes('<AvisosInstalavel />') &&
    main.includes('registrarInstalavel()'),
);
check(
  'aviso sem internet honesto: o aberto continua, o novo precisa de internet',
  instalavel.includes('Sem internet agora.') &&
    instalavel.includes('já abriu neste') &&
    instalavel.includes('Texto novo, busca e IA precisam de'),
);
check(
  'instalar oferecido só quando o navegador oferece, escolha guardada',
  instalavel.includes('beforeinstallprompt') &&
    instalavel.includes("localStorage.setItem(CHAVE_NAO_INSTALAR, '1')") &&
    instalavel.includes('display-mode: standalone'),
);
check(
  'versão nova só assume quando a pessoa toca em atualizar',
  instalavel.includes('Atualizar agora') &&
    instalavel.includes("postMessage({ tipo: 'dalet-atualizar' })") &&
    instalavel.includes('atualizacaoPedida'),
);

// --- Trabalhador de cache num aparelho falso ---
type PedidoFalso = {
  url: string;
  method: string;
  mode: string;
  headers: { has: (nome: string) => boolean };
};
const pedido = (
  url: string,
  extra: Partial<{ method: string; mode: string; range: boolean }> = {},
): PedidoFalso => ({
  url,
  method: extra.method ?? 'GET',
  mode: extra.mode ?? 'cors',
  headers: { has: (nome: string) => nome === 'range' && extra.range === true },
});

class CacheFalso {
  itens = new Map<string, Response>();
  chave(p: string | PedidoFalso) {
    return typeof p === 'string' ? new URL(p, 'https://dalet.example').href : p.url;
  }
  async add(url: string) {
    this.itens.set(this.chave(url), new Response(`guardado:${url}`));
  }
  async put(p: string | PedidoFalso, resposta: Response) {
    this.itens.set(this.chave(p), resposta);
  }
  async match(p: string | PedidoFalso) {
    const achado = this.itens.get(this.chave(p));
    return achado ? achado.clone() : undefined;
  }
  async delete(p: string | PedidoFalso) {
    return this.itens.delete(this.chave(p));
  }
  async keys() {
    return [...this.itens.keys()].map((url) => ({ url }));
  }
}

const cachesFalsos = new Map<string, CacheFalso>();
const ouvintes = new Map<string, (evento: never) => void>();
let rede: (p: PedidoFalso) => Promise<Response> = async () =>
  new Response('da rede', { status: 200 });
let pulouEspera = false;
let assumiuClientes = false;

const aparelhoFalso = {
  self: {
    location: { origin: 'https://dalet.example' },
    addEventListener: (nome: string, fn: (evento: never) => void) =>
      ouvintes.set(nome, fn),
    skipWaiting: () => {
      pulouEspera = true;
    },
    clients: {
      claim: async () => {
        assumiuClientes = true;
      },
    },
  },
  caches: {
    open: async (nome: string) => {
      if (!cachesFalsos.has(nome)) cachesFalsos.set(nome, new CacheFalso());
      return cachesFalsos.get(nome);
    },
    match: async (p: string | PedidoFalso) => {
      for (const cache of cachesFalsos.values()) {
        const achado = await cache.match(p);
        if (achado) return achado;
      }
      return undefined;
    },
    keys: async () => [...cachesFalsos.keys()],
    delete: async (nome: string) => cachesFalsos.delete(nome),
  },
  fetch: (p: PedidoFalso) => rede(p),
  URL,
  Response,
};
runInNewContext(read('public/sw.js'), aparelhoFalso);

async function disparar(nome: string, evento: Record<string, unknown>) {
  const esperas: Promise<unknown>[] = [];
  const completo = {
    waitUntil: (p: Promise<unknown>) => esperas.push(Promise.resolve(p)),
    respondWith: (p: Promise<Response>) => {
      (completo as { resposta?: Promise<Response> }).resposta = p;
    },
    ...evento,
  };
  ouvintes.get(nome)!(completo as never);
  await Promise.allSettled(esperas);
  return completo as { resposta?: Promise<Response> };
}

async function buscar(p: PedidoFalso): Promise<Response | null> {
  const evento = await disparar('fetch', { request: p });
  if (!evento.resposta) return null; // passou direto, sem cache
  return evento.resposta;
}

// Instalação: só a casca mínima, nada do aplicativo inteiro.
await disparar('install', {});
const casca = cachesFalsos.get('dalet-casca-v1')!;
check(
  'instalação guarda só a casca mínima (8 itens, sem imagens nem músicas)',
  casca.itens.size === 8 &&
    [...casca.itens.keys()].every(
      (url) => !url.includes('/assets/') && !url.endsWith('.mp3') && !url.endsWith('.webp'),
    ),
);

// Página: rede primeiro e cópia atualizada.
rede = async () => new Response('página nova', { status: 200 });
const paginaOnline = await buscar(pedido('https://dalet.example/', { mode: 'navigate' }));
check('página com internet vem da rede', (await paginaOnline!.text()) === 'página nova');

// Página sem internet: abre a cópia guardada.
rede = async () => {
  throw new Error('sem rede');
};
const paginaOffline = await buscar(
  pedido('https://dalet.example/leitura', { mode: 'navigate' }),
);
check(
  'página sem internet abre a cópia guardada do aplicativo',
  (await paginaOffline!.text()) === 'página nova',
);

// Arquivo com nome de versão: guarda uma vez, depois nem vai à rede.
let idasRede = 0;
rede = async () => {
  idasRede += 1;
  return new Response('codigo', { status: 200 });
};
const asset = pedido('https://dalet.example/assets/app-abc123.js');
await buscar(asset);
const assetDeNovo = await buscar(asset);
check(
  'arquivo com nome de versão baixado uma vez só',
  idasRede === 1 && (await assetDeNovo!.text()) === 'codigo',
);

// Capítulo já aberto: rede primeiro; sem rede, a cópia.
const capitulo = pedido(
  'https://exemplo.supabase.co/rest/v1/verses?book=eq.GEN&chapter=eq.1',
);
rede = async () => new Response('["versiculo"]', { status: 200 });
await buscar(capitulo);
rede = async () => {
  throw new Error('sem rede');
};
const capituloOffline = await buscar(capitulo);
check(
  'capítulo já aberto continua legível sem internet',
  (await capituloOffline!.text()) === '["versiculo"]',
);

// Capítulo nunca aberto, sem internet: falha honesta, nada inventado.
let falhouHonesto = false;
try {
  await buscar(
    pedido('https://exemplo.supabase.co/rest/v1/verses?book=eq.EXO&chapter=eq.1'),
  );
} catch {
  falhouHonesto = true;
}
check('capítulo nunca aberto não é inventado sem internet', falhouHonesto);

// IA, POST e pedaço de áudio passam direto, sem cache.
check(
  'IA (/api/) nunca entra no cache',
  (await buscar(pedido('https://dalet.example/api/assistente'))) === null,
);
check(
  'pedido que não é leitura passa direto',
  (await buscar(pedido('https://dalet.example/api/x', { method: 'POST' }))) === null,
);
check(
  'pedaço de áudio (Range) passa direto',
  (await buscar(pedido('https://dalet.example/musicas/morning.mp3', { range: true }))) ===
    null,
);

// Atualização: só assume quando a tela pede; caches velhos somem.
check('trabalhador novo espera a pessoa pedir', !pulouEspera);
await disparar('message', { data: { tipo: 'dalet-atualizar' } });
check('ao pedir, a versão nova assume', pulouEspera);
cachesFalsos.set('dalet-casca-v0', new CacheFalso());
cachesFalsos.set('outro-aplicativo', new CacheFalso());
await disparar('activate', {});
check(
  'ativação apaga caches de versões anteriores e assume as telas',
  !cachesFalsos.has('dalet-casca-v0') &&
    cachesFalsos.has('dalet-casca-v1') &&
    cachesFalsos.has('outro-aplicativo') &&
    assumiuClientes,
);

// Sem nada guardado e sem internet: aviso honesto, não tela branca.
cachesFalsos.clear();
rede = async () => {
  throw new Error('sem rede');
};
const nadaGuardado = await buscar(
  pedido('https://dalet.example/', { mode: 'navigate' }),
);
check(
  'sem nada guardado, resposta honesta em vez de tela branca',
  nadaGuardado!.status === 503,
);
const offlineHtml = read('public/offline.html');
check(
  'página sem internet explica e manda conectar uma vez',
  offlineHtml.includes('Sem internet agora') &&
    offlineHtml.includes('ainda não foi aberto neste aparelho'),
);

console.log(`\n${passed} verificações do instalável/sem internet passaram.`);
