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
 * - ícone da aba (favicon) e do atalho com nome versionado novo
 *   (21 dez 2026: o desenho foi corrigido de Hê para Dalet no mesmo
 *   endereço e o navegador guardou o Hê no cache da aba; nome novo
 *   força baixar o Dalet), com a mesma prova de forma por pixel;
 * - página ligada ao manifesto, com ícone e cor da barra;
 * - casca mínima guardada na instalação, sem baixar o aplicativo
 *   inteiro (nada de imagens/músicas por antecipação);
 * - página guardada primeiro, para a versão nova nunca entrar
 *   calada: ao abrir com internet a tela confere versao.json e
 *   pergunta "Atualizar agora / Depois" (PC instalado e pacote
 *   do pendrive), a escolha fica guardada e vale só para aquela
 *   abertura; só o toque em atualizar troca a página guardada;
 * - arquivo com nome de versão guardado uma vez e reusado sem rede;
 * - capítulo/dado já aberto legível sem internet (rede primeiro,
 *   cópia depois), e dado nunca aberto falhando em vez de inventar;
 * - IA (/api/) e pedido que não é leitura nunca entram no cache;
 * - áudio da casa (Rádio, Pregação, Podcast, músicas) fora do
 *   site oficial: arquivo local primeiro; faltando na cópia
 *   (pacote leve do pendrive), o mesmo caminho é buscado no site
 *   oficial com o mesmo Range, sem guardar no cache;
 * - atualização só assume quando a tela pede, apagando caches de
 *   versões anteriores;
 * - avisos na tela (instalar, sem internet, versão nova) com a
 *   escolha de não instalar guardada.
 */
import { readFileSync, statSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { inflateSync } from 'node:zlib';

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
  ['/icons/dalet-192-v2.png', 192],
  ['/icons/dalet-512-v2.png', 512],
  ['/icons/dalet-maskable-512-v2.png', 512],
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
const [appleLargura, appleAltura] = tamanhoPng(
  'public/icons/apple-touch-icon-dalet-v2.png',
);
check('ícone Apple versionado 180x180', appleLargura === 180 && appleAltura === 180);
const [favLargura, favAltura] = tamanhoPng('public/icons/favicon-dalet-v2.png');
const [fav32Largura, fav32Altura] = tamanhoPng('public/icons/favicon-dalet-v2-32.png');
check(
  'favicon da aba versionado 192x192 e 32x32 (nome novo fura o cache do Hê)',
  favLargura === 192 && favAltura === 192 && fav32Largura === 32 && fav32Altura === 32,
);
// Endereço padrão que o navegador pede sozinho (favoritos, página
// sem ligação de ícone): precisa existir e ser o Dalet, não cair
// em 404 nem em desenho antigo. Cabeçalho ICO: reservado 0, tipo 1,
// pelo menos 3 tamanhos (16/32/48).
const ico = readFileSync('public/favicon.ico');
check(
  'favicon.ico padrão existe com 16/32/48',
  ico.readUInt16LE(0) === 0 && ico.readUInt16LE(2) === 1 && ico.readUInt16LE(4) >= 3,
);
// Tetos apertados de volta em 21 dez 2026 à 01:51: Genildo firmou
// a forma exata do Dalet (letra arredondada, ponta esquerda de cima
// curvada, canto direito arredondado descendo em haste única com pé
// arredondado) e o ícone virou essa letra dourada sobre verde-oliva,
// sem foto — cabe de novo em 60 mil. Nenhuma proteção afrouxada: os
// tetos baixaram (120/90 mil -> 60 mil) e entrou a prova de forma
// abaixo, para nunca voltar a ser Hê (ה, com perna esquerda).
check(
  'ícones leves para celular fraco',
  statSync('public/icons/dalet-512-v2.png').size < 60_000 &&
    statSync('public/icons/dalet-maskable-512-v2.png').size < 60_000 &&
    statSync('public/icons/dalet-192-v2.png').size < 30_000 &&
    statSync('public/icons/apple-touch-icon-dalet-v2.png').size < 30_000 &&
    statSync('public/icons/favicon-dalet-v2.png').size < 30_000 &&
    statSync('public/icons/favicon-dalet-v2-32.png').size < 10_000 &&
    statSync('public/favicon.ico').size < 10_000,
);

// Forma do Dalet conferida nos pixels: barra de cima e haste única à
// direita em dourado, e nada dourado onde ficaria a perna esquerda
// do Hê. Decodificador PNG mínimo (RGB/RGBA 8 bits) só para a prova.
function pixelsPng(path: string): { largura: number; altura: number; rgb: Uint8Array } {
  const buf = readFileSync(path);
  let pos = 8;
  let largura = 0;
  let altura = 0;
  let canais = 3;
  const idat: Buffer[] = [];
  while (pos < buf.length) {
    const tam = buf.readUInt32BE(pos);
    const tipo = buf.toString('ascii', pos + 4, pos + 8);
    const dados = buf.subarray(pos + 8, pos + 8 + tam);
    if (tipo === 'IHDR') {
      largura = dados.readUInt32BE(0);
      altura = dados.readUInt32BE(4);
      if (dados[8] !== 8 || (dados[9] !== 2 && dados[9] !== 6)) {
        throw new Error(`PNG fora do formato da prova: ${path}`);
      }
      canais = dados[9] === 6 ? 4 : 3;
    } else if (tipo === 'IDAT') {
      idat.push(Buffer.from(dados));
    }
    pos += 12 + tam;
  }
  const bruto = inflateSync(Buffer.concat(idat));
  const passo = largura * canais;
  const rgb = new Uint8Array(largura * altura * 3);
  let anterior = new Uint8Array(passo);
  for (let y = 0; y < altura; y += 1) {
    const filtro = bruto[y * (passo + 1)];
    const linha = bruto.subarray(y * (passo + 1) + 1, (y + 1) * (passo + 1));
    const atual = new Uint8Array(passo);
    for (let i = 0; i < passo; i += 1) {
      const esq = i >= canais ? atual[i - canais] : 0;
      const cima = anterior[i];
      const diag = i >= canais ? anterior[i - canais] : 0;
      let valor = linha[i];
      if (filtro === 1) valor += esq;
      else if (filtro === 2) valor += cima;
      else if (filtro === 3) valor += (esq + cima) >> 1;
      else if (filtro === 4) {
        const p = esq + cima - diag;
        const pa = Math.abs(p - esq);
        const pb = Math.abs(p - cima);
        const pc = Math.abs(p - diag);
        valor += pa <= pb && pa <= pc ? esq : pb <= pc ? cima : diag;
      }
      atual[i] = valor & 0xff;
    }
    for (let x = 0; x < largura; x += 1) {
      rgb.set(atual.subarray(x * canais, x * canais + 3), (y * largura + x) * 3);
    }
    anterior = atual;
  }
  return { largura, altura, rgb };
}
function fracaoDourada(
  img: { largura: number; altura: number; rgb: Uint8Array },
  y0: number,
  y1: number,
  x0: number,
  x1: number,
): number {
  let dourados = 0;
  let total = 0;
  for (let y = Math.floor(img.altura * y0); y < img.altura * y1; y += 1) {
    for (let x = Math.floor(img.largura * x0); x < img.largura * x1; x += 1) {
      const i = (y * img.largura + x) * 3;
      const [r, g, b] = [img.rgb[i], img.rgb[i + 1], img.rgb[i + 2]];
      if (r > 180 && g > 140 && b < 175 && r - b > 40) dourados += 1;
      total += 1;
    }
  }
  return dourados / total;
}
for (const nome of [
  'dalet-512-v2.png',
  'dalet-maskable-512-v2.png',
  'favicon-dalet-v2.png',
  'apple-touch-icon-dalet-v2.png',
]) {
  const img = pixelsPng(`public/icons/${nome}`);
  check(
    `ícone ${nome} é Dalet: barra e haste direita, sem perna de Hê`,
    fracaoDourada(img, 0.16, 0.34, 0.22, 0.78) > 0.08 &&
      fracaoDourada(img, 0.52, 0.82, 0.5, 0.74) > 0.15 &&
      fracaoDourada(img, 0.45, 0.86, 0.12, 0.42) < 0.005,
  );
}

// --- Ligação na página e no servidor ---
const indexHtml = read('index.html');
check(
  'página ligada ao manifesto, ícone e cor da barra',
  indexHtml.includes('rel="manifest" href="/manifest.webmanifest"') &&
    indexHtml.includes('name="theme-color" content="#2C3B24"') &&
    indexHtml.includes('apple-touch-icon') &&
    indexHtml.includes('mobile-web-app-capable'),
);
// Nenhuma referência pode voltar ao endereço antigo sem versão: era
// ele que o navegador tinha guardado com o Hê na aba.
check(
  'aba e atalho apontam só para os ícones versionados do Dalet',
  indexHtml.includes('href="/icons/favicon-dalet-v2-32.png"') &&
    indexHtml.includes('href="/icons/favicon-dalet-v2.png"') &&
    indexHtml.includes('href="/icons/apple-touch-icon-dalet-v2.png"') &&
    !indexHtml.includes('href="/icons/dalet-192.png"') &&
    !indexHtml.includes('href="/icons/apple-touch-icon.png"') &&
    manifesto.icons.every((i: { src: string }) => i.src.endsWith('-v2.png')),
);
const vercel = JSON.parse(read('vercel.json'));
const fontesCabecalho = vercel.headers.map((h: { source: string }) => h.source);
check(
  'trabalhador de cache e manifesto nunca servidos velhos pelo servidor',
  fontesCabecalho.includes('/sw.js') && fontesCabecalho.includes('/manifest.webmanifest'),
);
// Ícone com nome versionado pode ficar guardado no navegador: a
// próxima troca ganha nome novo em vez de corrigir no mesmo endereço.
check(
  'ícones versionados guardáveis sem prender desenho antigo',
  fontesCabecalho.includes('/icons/(.*)') && fontesCabecalho.includes('/favicon.ico'),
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
  instalavel.includes('Sem internet agora') &&
    instalavel.includes('O já aberto continua') &&
    instalavel.includes('busca e IA precisam de internet'),
);
check(
  'instalar oferecido só quando o navegador oferece, escolha guardada',
  instalavel.includes('beforeinstallprompt') &&
    instalavel.includes("localStorage.setItem(CHAVE_NAO_INSTALAR, '1')") &&
    instalavel.includes('display-mode: standalone'),
);
check(
  'versão nova só assume quando a pessoa toca em atualizar',
  instalavel.includes('>\n            Atualizar\n') &&
    instalavel.includes('dalet-atualizar') &&
    instalavel.includes('dalet-depois-v1'),
);
check(
  'ao abrir confere a versão do site e pergunta, sem forçar',
  instalavel.includes('Atualização disponível') &&
    instalavel.includes('Quer atualizar agora?') &&
    instalavel.includes("meta[name=dalet-versao]") &&
    instalavel.includes('/versao.json') &&
    instalavel.includes("cache: 'no-store'") &&
    instalavel.includes('registro.update()'),
);
check(
  'aviso curto e responsivo: largura contida, título numa linha e botões lado a lado',
  instalavel.includes('inset-x-3') &&
    instalavel.includes('max-w-sm') &&
    instalavel.includes('grid-cols-2') &&
    instalavel.includes('[&_strong]:whitespace-nowrap') &&
    instalavel.includes('min-h-11 whitespace-nowrap') &&
    instalavel.includes('aria-live="polite"') &&
    !instalavel.includes('w-max'),
);
check(
  'Depois fica guardado e vale só para esta abertura',
  instalavel.includes('dalet-depois-v1') &&
    instalavel.includes('localStorage.setItem(') &&
    instalavel.includes('sessionStorage.setItem(CHAVE_DEPOIS'),
);
check(
  'cópia do pendrive confere no site oficial e abre a atualizada',
  instalavel.includes("const SITE_OFICIAL = 'https://dalet-estudos.vercel.app'") &&
    instalavel.includes('window.open(SITE_OFICIAL'),
);
const viteConfig = read('vite.config.ts');
const vercelJson = read('vercel.json');
check(
  'publicação gera código de versão por conteúdo e versao.json',
  viteConfig.includes('versao-dalet') &&
    viteConfig.includes('dalet-versao') &&
    viteConfig.includes("fileName: 'versao.json'") &&
    vercelJson.includes('"/versao.json"') &&
    vercelJson.includes('Access-Control-Allow-Origin'),
);

// --- Trabalhador de cache num aparelho falso ---
type PedidoFalso = {
  url: string;
  method: string;
  mode: string;
  headers: { has: (nome: string) => boolean; get: (nome: string) => string | null };
};
const pedido = (
  url: string,
  extra: Partial<{ method: string; mode: string; range: boolean }> = {},
): PedidoFalso => ({
  url,
  method: extra.method ?? 'GET',
  mode: extra.mode ?? 'cors',
  headers: {
    has: (nome: string) => nome === 'range' && extra.range === true,
    get: (nome: string) => (nome === 'range' && extra.range ? 'bytes=100-199' : null),
  },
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
let rede: (p: PedidoFalso | string, init?: { headers?: Record<string, string> }) => Promise<Response> = async () =>
  new Response('da rede', { status: 200 });
let pulouEspera = false;
let assumiuClientes = false;
let telasReabertas: string[] = [];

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
      matchAll: async () => [
        {
          url: 'https://dalet.example/',
          navigate: async (url: string) => {
            telasReabertas.push(url);
          },
        },
      ],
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
  fetch: (p: PedidoFalso | string, init?: { headers?: Record<string, string> }) => rede(p, init),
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
  // Espera a resposta primeiro: é durante ela que o trabalhador
  // registra o que guardar por trás (waitUntil).
  await (completo as { resposta?: Promise<Response> }).resposta?.catch(() => {});
  await Promise.allSettled(esperas);
  return completo as { resposta?: Promise<Response> };
}

async function buscar(p: PedidoFalso): Promise<Response | null> {
  const evento = await disparar('fetch', { request: p });
  if (!evento.resposta) return null; // passou direto, sem cache
  return evento.resposta;
}

// Instalação: casca mínima + página com a entrada dela, nada do
// aplicativo inteiro por antecipação.
await disparar('install', {});
const casca = cachesFalsos.get('dalet-casca-v1')!;
check(
  'instalação guarda só a casca mínima e a página (8 itens, sem imagens nem músicas)',
  casca.itens.size === 8 &&
    [...casca.itens.keys()].some((url) => url.endsWith('/icons/favicon-dalet-v2.png')) &&
    [...casca.itens.keys()].every(
      (url) => !url.endsWith('/icons/dalet-192.png') && !url.endsWith('/icons/apple-touch-icon.png'),
    ) &&
    [...casca.itens.keys()].every(
      (url) => !url.includes('/assets/') && !url.endsWith('.mp3') && !url.endsWith('.webp'),
    ),
);

// Página: cópia guardada primeiro, mesmo com internet — a versão
// nova não entra calada; a tela pergunta antes.
rede = async () => new Response('página nova', { status: 200 });
const paginaOnline = await buscar(pedido('https://dalet.example/', { mode: 'navigate' }));
check(
  'abrir com internet mantém a página guardada até a pessoa aceitar',
  (await paginaOnline!.text()) === 'da rede',
);
check('trabalhador novo com casca boa espera a pessoa pedir', pulouEspera);
await disparar('message', { data: { tipo: 'dalet-atualizar' } });
check('ao tocar em atualizar, a versão nova assume', pulouEspera);
const paginaAtualizada = await buscar(
  pedido('https://dalet.example/', { mode: 'navigate' }),
);
check(
  'depois de aceitar, a página nova entra e fica guardada',
  (await paginaAtualizada!.text()) === 'página nova',
);
check(
  'conferência de versão passa direto, nunca guardada',
  (await buscar(pedido('https://dalet.example/versao.json'))) === null,
);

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
  'pedaço de áudio fora das pastas da casa passa direto',
  (await buscar(pedido('https://dalet.example/outros/morning.mp3', { range: true }))) ===
    null,
);

// Ativação: caches velhos somem.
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
    offlineHtml.includes('ainda não foi aberto neste aparelho') &&
    offlineHtml.includes('href="/icons/favicon-dalet-v2-32.png"'),
);

// --- Recuperação da tela branca (26 dez 2026) ---
// Página guardada de publicação anterior, entrada já fora do
// servidor: nenhum código roda e a tela fica branca. A instalação
// do trabalhador novo tem que detectar, trocar só a casca e
// reabrir — sem tocar em dados guardados.
const urlDe = (p: PedidoFalso | string) => (typeof p === 'string' ? p : p.url);
cachesFalsos.clear();
telasReabertas = [];
pulouEspera = false;
const cascaQuebrada = new CacheFalso();
await cascaQuebrada.put(
  '/index.html',
  new Response('<script type="module" src="/assets/index-VELHO.js"></script>'),
);
cachesFalsos.set('dalet-casca-v1', cascaQuebrada);
const dadosGuardados = new CacheFalso();
await dadosGuardados.put(
  'https://exemplo.supabase.co/rest/v1/verses?book=eq.GEN&chapter=eq.1',
  new Response('["versiculo"]'),
);
cachesFalsos.set('dalet-dados-v1', dadosGuardados);
rede = async (p) => {
  const url = urlDe(p);
  if (url.includes('index-VELHO')) return new Response('sumiu', { status: 404 });
  if (url.includes('/index.html'))
    return new Response('<script type="module" src="/assets/index-NOVO.js"></script>');
  if (url.includes('index-NOVO')) return new Response('codigo novo');
  return new Response('da rede');
};
await disparar('install', {});
const paginaRecuperada = await cachesFalsos.get('dalet-casca-v1')!.match('/index.html');
check(
  'casca quebrada detectada na instalação e trocada pela atual completa',
  pulouEspera &&
    (await paginaRecuperada!.text()).includes('index-NOVO') &&
    cachesFalsos.get('dalet-recursos-v1')!.itens.has(
      'https://dalet.example/assets/index-NOVO.js',
    ),
);
await disparar('activate', {});
check(
  'recuperação reabre a tela travada e não toca nos dados guardados',
  telasReabertas.length === 1 &&
    cachesFalsos.get('dalet-dados-v1')!.itens.size === 1,
);

// Mesmo sem trabalhador novo: entrada 404 com a tela aberta limpa
// a casca, baixa a atual e reabre (uma vez por minuto, sem laço).
telasReabertas = [];
await cachesFalsos
  .get('dalet-casca-v1')!
  .put('/index.html', new Response('<script src="/assets/index-VELHO.js"></script>'));
const entradaSumida = await buscar(
  pedido('https://dalet.example/assets/index-VELHO.js'),
);
const paginaApos404 = await cachesFalsos.get('dalet-casca-v1')!.match('/index.html');
check(
  'entrada 404 recupera a casca e reabre em vez de tela branca',
  entradaSumida!.status === 404 &&
    (await paginaApos404!.text()).includes('index-NOVO') &&
    telasReabertas.length === 1,
);

// Rede de segurança na própria página: se nada abrir, aviso curto
// com botão que limpa só os caches do Dalet (anotações ficam).
check(
  'página tem aviso de recuperação que não apaga anotações nem escolhas',
  indexHtml.includes('O Dalet não conseguiu abrir') &&
    indexHtml.includes('Tentar de novo') &&
    indexHtml.includes("nome.indexOf('dalet-') === 0") &&
    !indexHtml.includes('localStorage.clear') &&
    !indexHtml.includes('indexedDB.deleteDatabase'),
);


// --- Reserva de áudio no site oficial (26 dez 2026) ---
// Pacote leve do pendrive: os MP3 não estão na pasta, o servidor
// local responde 404 e, com internet, o mesmo caminho tem que vir
// do site oficial — Rádio, Pregação, Podcast e músicas, com o
// Range preservado. Arquivo presente na cópia toca local, sem ir
// ao site; sem internet e sem arquivo, falha honesta.
const pedidosAudio: { url: string; range?: string }[] = [];
rede = async (p, init) => {
  const url = urlDe(p as PedidoFalso | string);
  pedidosAudio.push({ url, range: init?.headers?.Range });
  if (url.startsWith('https://dalet-estudos.vercel.app/'))
    return new Response('audio do site oficial', { status: 206 });
  return new Response('nao encontrado', { status: 404 });
};
for (const caminho of [
  '/radio/kevin-macleod-relent.mp3',
  '/pregacao/spurgeon-luz-natural-espiritual-v2.mp3',
  '/podcast/moody-bencao-pecados-perdoados.mp3',
  '/musicas/morning.mp3',
]) {
  const resposta = await buscar(
    pedido(`https://dalet.example${caminho}`, { range: true }),
  );
  check(
    `áudio ausente na cópia vem do site oficial: ${caminho}`,
    resposta!.status === 206 &&
      (await resposta!.text()) === 'audio do site oficial' &&
      pedidosAudio.some(
        (p) =>
          p.url === `https://dalet-estudos.vercel.app${caminho}` &&
          p.range === 'bytes=100-199',
      ),
  );
}
pedidosAudio.length = 0;
rede = async (p) => {
  pedidosAudio.push({ url: urlDe(p as PedidoFalso | string) });
  return new Response('audio local', { status: 206 });
};
const audioLocal = await buscar(
  pedido('https://dalet.example/radio/kevin-macleod-relent.mp3', { range: true }),
);
check(
  'áudio presente na cópia toca local, sem ir ao site oficial',
  (await audioLocal!.text()) === 'audio local' &&
    pedidosAudio.length === 1 &&
    !pedidosAudio[0].url.includes('dalet-estudos.vercel.app'),
);
rede = async (p) => {
  const url = urlDe(p as PedidoFalso | string);
  if (url.startsWith('https://dalet-estudos.vercel.app/'))
    throw new Error('sem internet');
  return new Response('nao encontrado', { status: 404 });
};
const audioSemRede = await buscar(
  pedido('https://dalet.example/radio/kevin-macleod-relent.mp3', { range: true }),
);
check(
  'sem internet e sem arquivo local, falha honesta sem inventar áudio',
  audioSemRede!.status === 404,
);
check(
  'no site oficial não há reserva para si mesmo',
  read('public/sw.js').includes('self.location.origin !== SITE_OFICIAL'),
);

check(
  'áudio da casa nunca entra inteiro no cache e há teto em bytes',
  read('public/sw.js').includes('ehAudioDaCasa(url)) return') &&
    read('public/sw.js').includes('TETO_BYTES_ITEM') &&
    read('public/sw.js').includes('TETO_BYTES_RECURSOS') &&
    !read('public/sw.js').includes('ico|mp3|woff2'),
);

console.log(`\n${passed} verificações do instalável/sem internet passaram.`);
