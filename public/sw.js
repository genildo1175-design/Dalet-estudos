/*
 * Trabalhador de cache do Dalet Estudos (etapa 1 das plataformas,
 * 21 dez 2026): instalável e funcionando sem internet para o que já
 * foi aberto neste aparelho.
 *
 * Estratégias, pensando em celular fraco e em nunca prender a
 * pessoa numa versão velha:
 * - Página (navegação): a cópia guardada abre o aplicativo, para
 *   a versão nova nunca entrar calada. Ao abrir com internet, a
 *   tela confere a versão do site (versao.json) e pergunta se
 *   quer atualizar; só com o toque em "Atualizar agora" a cópia
 *   guardada sai e a página nova entra. Sem cópia guardada
 *   (primeira abertura), a página vem da rede e fica guardada.
 * - Arquivos com nome de versão (/assets/...): guardados na
 *   primeira vez que são abertos e reusados sem baixar de novo.
 *   Nada é baixado por antecipação além da casca mínima: imagem,
 *   música e tela só entram no aparelho quando a pessoa abre.
 * - Demais arquivos do próprio site (capas, músicas, ícones) e
 *   fontes: mostra o guardado e atualiza por trás.
 * - Texto bíblico já aberto (tabelas de versículos): cópia
 *   guardada na hora, atualizada por trás — retomar a leitura
 *   não espera a rede. Demais dados de leitura: rede primeiro;
 *   sem rede, vale a última cópia do que já foi aberto.
 * - IA e serviços do servidor (/api/): só com internet, nunca
 *   guardados. Pedido que não é leitura (POST etc.) e pedido de
 *   pedaço de áudio (Range) passam direto, sem cache.
 * - Atualização: trabalhador novo espera; a tela oferece
 *   "Atualizar agora" e só então ele assume, apagando os caches
 *   de versões anteriores. Para forçar a limpeza numa publicação,
 *   mudar VERSAO abaixo.
 */
const VERSAO = 'v1';
const CACHE_CASCA = `dalet-casca-${VERSAO}`;
const CACHE_RECURSOS = `dalet-recursos-${VERSAO}`;
const CACHE_DADOS = `dalet-dados-${VERSAO}`;
const CACHES_ATUAIS = [CACHE_CASCA, CACHE_RECURSOS, CACHE_DADOS];

// Casca mínima: só o necessário para abrir sem internet. O resto
// entra sob demanda, quando a pessoa abre cada tela.
const CASCA_MINIMA = [
  '/',
  '/index.html',
  '/offline.html',
  '/manifest.webmanifest',
  '/icons/dalet-192-v2.png',
  '/icons/dalet-512-v2.png',
  '/icons/dalet-maskable-512-v2.png',
  '/icons/apple-touch-icon-dalet-v2.png',
  '/icons/favicon-dalet-v2.png',
];

// Teto de itens por cache: celular fraco não vira depósito. Ao
// passar do teto, os itens mais antigos saem primeiro.
const TETO_RECURSOS = 400;
const TETO_DADOS = 300;

self.addEventListener('install', (evento) => {
  evento.waitUntil(
    caches.open(CACHE_CASCA).then(async (cache) => {
      // Um por um: se um item falhar, os outros ainda entram.
      await Promise.allSettled(CASCA_MINIMA.map((url) => cache.add(url)));
    }),
  );
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    (async () => {
      const nomes = await caches.keys();
      await Promise.all(
        nomes
          .filter((nome) => nome.startsWith('dalet-') && !CACHES_ATUAIS.includes(nome))
          .map((nome) => caches.delete(nome)),
      );
      await self.clients.claim();
    })(),
  );
});

// A tela pede a atualização quando a pessoa toca em "Atualizar
// agora": a cópia guardada da página sai (o resto — telas já
// abertas, capítulos, músicas — fica) e a próxima abertura busca
// a página nova na rede.
self.addEventListener('message', (evento) => {
  if (evento.data && evento.data.tipo === 'dalet-atualizar') {
    evento.waitUntil(
      (async () => {
        const cache = await caches.open(CACHE_CASCA);
        await cache.delete('/');
        await cache.delete('/index.html');
        await self.skipWaiting();
      })(),
    );
  }
});

async function guardar(cacheNome, pedido, resposta, teto) {
  if (!resposta || (resposta.status !== 200 && resposta.type !== 'opaque')) return;
  // Clonar já, antes de qualquer espera: depois que a tela lê a
  // resposta, clonar não é mais possível e a cópia se perderia.
  const copia = resposta.clone();
  const cache = await caches.open(cacheNome);
  // Apagar antes de gravar move o item para o fim da fila: o que é
  // usado de novo não é o primeiro a sair quando o teto aperta.
  await cache.delete(pedido);
  await cache.put(pedido, copia);
  const chaves = await cache.keys();
  const excesso = chaves.length - teto;
  if (excesso > 0) {
    await Promise.all(chaves.slice(0, excesso).map((chave) => cache.delete(chave)));
  }
}

async function pagina(evento) {
  // Cópia guardada primeiro: abrir nunca troca a versão sem a
  // pessoa tocar em "Atualizar agora" (a tela pergunta ao abrir
  // com internet, conferindo versao.json).
  const casca = await caches.match('/index.html');
  if (casca) return casca;
  try {
    const resposta = await fetch(evento.request);
    if (resposta.ok) {
      evento.waitUntil(guardar(CACHE_CASCA, '/index.html', resposta, 20));
    }
    return resposta;
  } catch {
    const aviso = await caches.match('/offline.html');
    if (aviso) return aviso;
    return new Response('Sem internet e nada guardado neste aparelho ainda.', {
      status: 503,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }
}

async function redePrimeiro(evento, cacheNome, teto) {
  try {
    const resposta = await fetch(evento.request);
    if (resposta.ok) {
      evento.waitUntil(guardar(cacheNome, evento.request, resposta, teto));
    }
    return resposta;
  } catch (erro) {
    const guardado = await caches.match(evento.request, { ignoreVary: true });
    if (guardado) return guardado;
    throw erro;
  }
}

async function guardadoPrimeiro(evento, atualizarPorTras, cacheNome = CACHE_RECURSOS, teto = TETO_RECURSOS, falharSemCopia = false) {
  const guardado = await caches.match(evento.request, { ignoreVary: true });
  // Arquivo com nome de versão já guardado: nem vai à rede.
  if (guardado && !atualizarPorTras) return guardado;
  const daRede = fetch(evento.request)
    .then((resposta) => {
      if (resposta.ok || resposta.type === 'opaque') {
        evento.waitUntil(guardar(cacheNome, evento.request, resposta, teto));
      }
      return resposta;
    })
    .catch(() => null);
  if (guardado) {
    // Com cópia em mãos, a rede só atualiza por trás (ou nem vai,
    // nos arquivos com nome de versão, que nunca mudam).
    if (!atualizarPorTras) return guardado;
    evento.waitUntil(daRede);
    return guardado;
  }
  const resposta = await daRede;
  if (resposta) return resposta;
  // Dado nunca aberto sem internet: falha honesta, nada inventado.
  if (falharSemCopia) throw new Error('sem internet e sem cópia guardada');
  return new Response('', { status: 504 });
}

self.addEventListener('fetch', (evento) => {
  const pedido = evento.request;
  if (pedido.method !== 'GET') return;
  if (pedido.headers.has('range')) return;

  const url = new URL(pedido.url);
  const mesmoSite = url.origin === self.location.origin;

  if (pedido.mode === 'navigate') {
    evento.respondWith(pagina(evento));
    return;
  }

  // IA e serviços do servidor: só com internet, nunca guardados.
  if (mesmoSite && url.pathname.startsWith('/api/')) return;

  // Conferência de versão: sempre da rede, nunca guardada, para
  // a pergunta de atualização ser sobre a versão de verdade.
  if (mesmoSite && url.pathname === '/versao.json') return;

  // Texto bíblico já aberto: guardado na hora, rede só atualiza
  // por trás. Demais dados: rede primeiro, cópia sem internet.
  if (url.pathname.includes('/rest/v1/')) {
    if (/\/rest\/v1\/verses(?:_cvc)?$/.test(url.pathname)) {
      evento.respondWith(guardadoPrimeiro(evento, true, CACHE_DADOS, TETO_DADOS, true));
    } else {
      evento.respondWith(redePrimeiro(evento, CACHE_DADOS, TETO_DADOS));
    }
    return;
  }

  // Fontes do Google: guardadas depois da primeira abertura.
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    evento.respondWith(guardadoPrimeiro(evento, true));
    return;
  }

  if (!mesmoSite) return;

  // Arquivos com nome de versão: uma vez guardados, não baixam de novo.
  if (url.pathname.startsWith('/assets/')) {
    evento.respondWith(guardadoPrimeiro(evento, false));
    return;
  }

  // Capas, músicas, ícones e demais arquivos do site: guardado na
  // hora, atualizado por trás.
  if (/\.(?:png|jpe?g|webp|svg|ico|mp3|woff2?|css|js|webmanifest)$/.test(url.pathname)) {
    evento.respondWith(guardadoPrimeiro(evento, true));
  }
});
