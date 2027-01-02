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
 *   A página guardada nunca fica sozinha: os arquivos de entrada
 *   dela (JS/CSS com nome de versão) são guardados junto, na
 *   mesma operação. Sem isso, uma publicação nova apagava os
 *   arquivos da página guardada no servidor e a abertura caía
 *   numa tela branca sem nenhum código para se recuperar
 *   (print de Genildo, 26 dez 2026, 22:15). Se a cópia guardada
 *   já estiver quebrada assim, a recuperação troca só a casca
 *   pela atual e reabre — atualização calada só quando abrir
 *   era impossível; anotações e escolhas não são tocadas.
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
 *   guardados. Pedido que não é leitura (POST etc.) passa direto.
 * - Áudio da casa (Rádio, Pregação, Podcast e músicas) fora do
 *   site oficial — pacote leve do pendrive, por exemplo: tenta o
 *   arquivo local primeiro (sem internet, o que está na pasta
 *   toca); se ele não estiver na cópia (404) e houver internet,
 *   busca o mesmo caminho no site oficial, com o mesmo pedaço
 *   (Range) que o player pediu. Nada é baixado por antecipação
 *   nem guardado no cache: só o áudio que a pessoa acionou, e
 *   só quando ele falta na cópia. No site oficial, o áudio segue
 *   o caminho de sempre, sem reserva para si mesmo.
 * - Atualização: trabalhador novo espera; a tela oferece
 *   "Atualizar agora" e só então ele assume, apagando os caches
 *   de versões anteriores. Para forçar a limpeza numa publicação,
 *   mudar VERSAO abaixo.
 */
const VERSAO = 'v1';
const SITE_OFICIAL = 'https://dalet-estudos.vercel.app';
const CACHE_CASCA = `dalet-casca-${VERSAO}`;
const CACHE_RECURSOS = `dalet-recursos-${VERSAO}`;
const CACHE_DADOS = `dalet-dados-${VERSAO}`;
const CACHES_ATUAIS = [CACHE_CASCA, CACHE_RECURSOS, CACHE_DADOS];

// Casca mínima: só o necessário para abrir sem internet. O resto
// entra sob demanda, quando a pessoa abre cada tela. A página
// (/index.html) entra à parte, junto com os arquivos de entrada
// dela — página guardada sem os arquivos dela é tela branca.
const CASCA_MINIMA = [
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
// Teto em bytes (corte de peso, 29 dez 2026): item maior que o
// teto por item não entra no cache (a resposta segue normal) e
// cada cache tem teto total — celular fraco não vira depósito
// de MP3 inteiro nem de imagem gigante.
const TETO_BYTES_ITEM = 2_500_000;
const TETO_BYTES_RECURSOS = 64_000_000;
const TETO_BYTES_DADOS = 32_000_000;

// Arquivos de entrada citados pela página (JS/CSS com nome de
// versão). São eles que fazem a página guardada abrir de verdade.
function arquivosDaPagina(html) {
  return [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1]);
}

// Guarda a página junto com os arquivos de entrada dela, ou não
// guarda a página: casca pela metade é o que gerava a tela branca.
async function guardarPaginaCompleta(resposta) {
  const html = await resposta.clone().text();
  const recursos = await caches.open(CACHE_RECURSOS);
  await Promise.all(
    arquivosDaPagina(html).map(async (url) => {
      if (await caches.match(url)) return;
      const arquivo = await fetch(url);
      if (!arquivo.ok) throw new Error(`entrada indisponível: ${url}`);
      await recursos.put(url, arquivo);
    }),
  );
  const casca = await caches.open(CACHE_CASCA);
  await casca.put('/index.html', resposta);
}

// Baixa a página atual do servidor e guarda a casca completa.
async function baixarCascaAtual() {
  const resposta = await fetch('/index.html', { cache: 'reload' });
  if (!resposta.ok) throw new Error('página atual indisponível');
  await guardarPaginaCompleta(resposta);
}

// A cópia guardada está quebrada? Quebrada é: algum arquivo de
// entrada dela não está guardado e já não existe no servidor
// (404 de publicação anterior). Sem internet não dá para saber —
// e sem internet a cópia guardada é o que a pessoa tem, então
// nada é declarado quebrado. Arquivo que ainda existe é guardado
// na hora, completando a casca boa.
async function cascaGuardadaQuebrada() {
  const guardada = await caches.match('/index.html');
  if (!guardada) return false;
  const html = await guardada.clone().text();
  const recursos = await caches.open(CACHE_RECURSOS);
  for (const url of arquivosDaPagina(html)) {
    if (await caches.match(url)) continue;
    let arquivo;
    try {
      arquivo = await fetch(url);
    } catch {
      return false;
    }
    if (!arquivo.ok) return true;
    await recursos.put(url, arquivo);
  }
  return false;
}

// Recuperação da instalação travada na tela branca: troca só a
// casca (página + entrada) pela atual e reabre as telas. Cache de
// dados, anotações e escolhas ficam como estão.
let recuperandoCasca = false;

async function reabrirTelas() {
  const telas = await self.clients.matchAll({
    type: 'window',
    includeUncontrolled: true,
  });
  await Promise.all(
    telas.map((tela) => tela.navigate(tela.url).catch(() => {})),
  );
}

self.addEventListener('install', (evento) => {
  evento.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_CASCA);
      // Um por um: se um item falhar, os outros ainda entram.
      await Promise.allSettled(CASCA_MINIMA.map((url) => cache.add(url)));
      const tinhaPaginaGuardada = Boolean(await caches.match('/index.html'));
      if (!tinhaPaginaGuardada) {
        // Primeira instalação: guarda a casca completa e assume.
        await baixarCascaAtual().catch(() => {});
        await self.skipWaiting();
      } else if (await cascaGuardadaQuebrada()) {
        // Instalação travada na tela branca: a página guardada
        // não abre mais. Recupera a casca e reabre, sem tocar
        // em anotações, escolhas ou dados guardados.
        recuperandoCasca = true;
        await baixarCascaAtual().catch(() => {});
        await self.skipWaiting();
      }
      // Casca boa guardada: trabalhador novo espera a pessoa
      // tocar em "Atualizar", como sempre — nada calado.
    })(),
  );
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    (async () => {
      const nomes = await caches.keys();
      await Promise.all(
        nomes
          .filter((nome) => nome.startsWith('dalet-') && !nome.startsWith('dalet-downloads-') && !CACHES_ATUAIS.includes(nome))
          .map((nome) => caches.delete(nome)),
      );
      await self.clients.claim();
      if (recuperandoCasca) {
        recuperandoCasca = false;
        await reabrirTelas();
      }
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
  const tamanho = Number(resposta.headers.get('content-length') || 0);
  if (tamanho > TETO_BYTES_ITEM) return;
  // Clonar já, antes de qualquer espera: depois que a tela lê a
  // resposta, clonar não é mais possível e a cópia se perderia.
  const copia = resposta.clone();
  const cache = await caches.open(cacheNome);
  // Apagar antes de gravar move o item para o fim da fila: o que é
  // usado de novo não é o primeiro a sair quando o teto aperta.
  await cache.delete(pedido);
  await cache.put(pedido, copia);
  let chaves = await cache.keys();
  const excesso = chaves.length - teto;
  if (excesso > 0) {
    await Promise.all(chaves.slice(0, excesso).map((chave) => cache.delete(chave)));
    chaves = chaves.slice(excesso);
  }
  // Teto total em bytes pelos tamanhos declarados: os mais
  // antigos saem primeiro até caber. Sem tamanho declarado
  // (resposta opaca), o item não entra na conta.
  const tetoBytes = cacheNome === CACHE_DADOS ? TETO_BYTES_DADOS : TETO_BYTES_RECURSOS;
  const tamanhos = await Promise.all(chaves.map(async (chave) => {
    const guardado = await cache.match(chave);
    return Number(guardado?.headers.get('content-length') || 0);
  }));
  let total = tamanhos.reduce((soma, n) => soma + n, 0);
  for (let i = 0; i < chaves.length && total > tetoBytes; i++) {
    await cache.delete(chaves[i]);
    total -= tamanhos[i];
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
      // Guarda a casca completa (página + entrada), nunca a
      // página sozinha.
      evento.waitUntil(guardarPaginaCompleta(resposta.clone()).catch(() => {}));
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

// Arquivo com nome de versão: guardado uma vez, reusado sem rede.
// Se não está guardado e o servidor responde 404, a página que
// pediu é de uma publicação anterior e não abre mais (tela
// branca): a casca guardada sai, a atual entra e as telas
// reabrem. No máximo uma recuperação por minuto, para nunca
// entrar em laço se o servidor estiver quebrado. Anotações,
// escolhas e dados guardados não são tocados.
async function arquivoComVersao(evento) {
  const guardado = await caches.match(evento.request, { ignoreVary: true });
  if (guardado) return guardado;
  let resposta;
  try {
    resposta = await fetch(evento.request);
  } catch {
    return new Response('', { status: 504 });
  }
  if (resposta.ok) {
    evento.waitUntil(guardar(CACHE_RECURSOS, evento.request, resposta, TETO_RECURSOS));
    return resposta;
  }
  if (resposta.status === 404) {
    evento.waitUntil(
      (async () => {
        const casca = await caches.open(CACHE_CASCA);
        const marca = await casca.match('/dalet-recuperacao');
        const ultima = marca ? Number(await marca.text()) : 0;
        if (Date.now() - ultima < 60_000) return;
        await casca.put('/dalet-recuperacao', new Response(String(Date.now())));
        await casca.delete('/');
        await casca.delete('/index.html');
        await baixarCascaAtual().catch(() => {});
        await reabrirTelas();
      })(),
    );
  }
  return resposta;
}


// Áudio da casa com reserva no site oficial (26 dez 2026, print de
// Genildo: pacote leve do pendrive com internet não tocava Rádio
// nem Pregação, porque os MP3 não estão na pasta e o pedido caía
// em 404 no servidor local, sem ninguém tentar o servidor de
// verdade). Local primeiro: cópia completa toca sem internet.
// Faltando na cópia, o mesmo caminho é buscado no site oficial,
// preservando o Range para o player tocar, adiantar e retomar.
// A resposta volta para o endereço local, então o equalizador
// (Web Audio) continua funcionando. Sem internet e sem arquivo
// local, falha honesta: nada inventado, nada guardado no cache.
const PASTAS_AUDIO = /^\/(?:radio|pregacao|podcast|musicas)\//;
const EXTENSOES_AUDIO = /\.(?:mp3|wav|ogg|m4a|aac|flac)$/i;

function ehAudioDaCasa(url) {
  if (PASTAS_AUDIO.test(url.pathname) && EXTENSOES_AUDIO.test(url.pathname)) return true;
  if (url.pathname !== '/api/audio') return false;
  const f = url.searchParams.get('f') ?? '';
  return /^(?:radio|pregacao|podcast|musicas)\/[a-z0-9][a-z0-9-]*\.(?:mp3|wav|ogg|m4a|aac|flac)$/i.test(f);
}

async function audioComReserva(evento, url) {
  let local = null;
  try {
    local = await fetch(evento.request);
    if (local.ok) return local;
    if (local.status !== 404 && local.status !== 410) return local;
  } catch {
    local = null;
  }
  try {
    const cabecalhos = {};
    const pedaco = evento.request.headers.get('range');
    if (pedaco) cabecalhos.Range = pedaco;
    return await fetch(`${SITE_OFICIAL}${url.pathname}${url.search}`, {
      headers: cabecalhos,
      credentials: 'omit',
    });
  } catch {
    return local ?? new Response('', { status: 504 });
  }
}

// Dados grandes em JSON versionado (/dados/*-vN.json, 29 dez
// 2026): fora do JS, só baixam ao acionar a tela e a cópia fica
// no aparelho para sem internet depois da primeira abertura.
// Nome versionado nunca muda: guardado uma vez, não baixa de
// novo. Fora do site oficial (pendrive antigo sem a pasta), a
// reserva busca o mesmo arquivo no oficial e guarda a cópia.
async function dadosComReserva(evento, url) {
  // caches.match procura em TODOS os caches: a cópia do pacote
  // baixado (Estudo/Busca, dalet-downloads-*) responde aqui também.
  const guardado = await caches.match(evento.request, { ignoreVary: true });
  // Download de pacote (Downloads Fase 2): quem guarda é o cache
  // próprio do pacote, fora dos tetos — não duplicar a cópia no
  // cache de navegação durante o download. E baixar de novo vai à
  // rede de verdade, não devolve a cópia que já está no pacote.
  const ehDownloadPacote =
    evento.request.headers.get('x-dalet-download-pacote') === '1';
  if (guardado && !ehDownloadPacote) return guardado;
  let resposta = null;
  try {
    resposta = await fetch(evento.request);
  } catch {
    resposta = null;
  }
  if (resposta?.ok) {
    if (!ehDownloadPacote) {
      evento.waitUntil(guardar(CACHE_DADOS, evento.request, resposta, TETO_DADOS));
    }
    return resposta;
  }
  if (
    self.location.origin !== SITE_OFICIAL &&
    (!resposta || resposta.status === 404 || resposta.status === 410)
  ) {
    try {
      const oficial = await fetch(`${SITE_OFICIAL}${url.pathname}${url.search}`, {
        credentials: 'omit',
      });
      if (oficial.ok || oficial.type === 'opaque') {
        if (!ehDownloadPacote) {
          evento.waitUntil(guardar(CACHE_DADOS, evento.request, oficial, TETO_DADOS));
        }
        return oficial;
      }
      return oficial;
    } catch {
      return resposta ?? new Response('', { status: 504 });
    }
  }
  return resposta ?? guardado ?? new Response('', { status: 504 });
}

// Áudio baixado um a um (Downloads, Fase 4): /api/audio?f=<caminho>
// responde da cópia do cache dalet-downloads-audio-v1 quando o item
// foi baixado (meta do item presente é conferida por quem baixa;
// aqui só arquivo guardado responde), com Range fatiado para o
// player tocar, adiantar e retomar sem internet. Sem cópia, segue
// o caminho de sempre (rede/reserva do pendrive). baixar=1 é o
// download de verdade: sempre rede, nunca a cópia.
const CAMINHO_AUDIO_BAIXADO =
  /^(?:(?:radio|podcast|pregacao|musicas|hebraico|historia)\/[a-z0-9][a-z0-9-]*|cursos\/professor\/[a-z0-9][a-z0-9-]*)\.(?:mp3|opus|ogg|m4a)$/;

async function audioBaixado(evento, url) {
  const f = url.searchParams.get('f') ?? '';
  if (!CAMINHO_AUDIO_BAIXADO.test(f)) return null;
  const cache = await caches.open('dalet-downloads-audio-v1');
  const guardado = await cache.match(`/offline-audio/${f}`);
  if (!guardado) return null;
  const pedaco = evento.request.headers.get('range');
  if (!pedaco) return guardado;
  const bytes = await guardado.arrayBuffer();
  const m = pedaco.match(/^bytes=(\d*)-(\d*)$/);
  if (!m) return guardado;
  let inicio = m[1] === '' ? Math.max(0, bytes.byteLength - Number(m[2] || 0)) : Number(m[1]);
  let fim = m[1] === '' || m[2] === '' ? bytes.byteLength - 1 : Math.min(Number(m[2]), bytes.byteLength - 1);
  if (inicio > fim || inicio >= bytes.byteLength) {
    return new Response('', {
      status: 416,
      headers: { 'Content-Range': `bytes */${bytes.byteLength}` },
    });
  }
  return new Response(bytes.slice(inicio, fim + 1), {
    status: 206,
    headers: {
      'Content-Type': guardado.headers.get('content-type') || 'audio/mpeg',
      'Content-Range': `bytes ${inicio}-${fim}/${bytes.byteLength}`,
      'Content-Length': String(fim - inicio + 1),
      'Accept-Ranges': 'bytes',
    },
  });
}

self.addEventListener('fetch', (evento) => {
  const pedido = evento.request;
  if (pedido.method !== 'GET') return;

  const url = new URL(pedido.url);
  const mesmoSite = url.origin === self.location.origin;

  // Pacote Base baixado (Downloads, Fase 1): mora no cache
  // próprio dalet-downloads-*, fora dos tetos e da faxina.
  // Só a cópia guardada responde; sem download, 404 honesto.
  if (mesmoSite && url.pathname.startsWith('/offline-base/')) {
    evento.respondWith(
      caches.open('dalet-downloads-base-v1')
        .then((cache) => cache.match(url.pathname))
        .then((guardado) => guardado ?? new Response('', { status: 404 })),
    );
    return;
  }

  // Pacotes Estudo e Busca baixados (Downloads, Fase 2): mesma
  // regra da Base — só a cópia guardada responde, sem download
  // 404 honesto, fora dos tetos e da faxina.
  if (mesmoSite && url.pathname.startsWith('/offline-estudo/')) {
    evento.respondWith(
      caches.open('dalet-downloads-estudo-v1')
        .then((cache) => cache.match(url.pathname))
        .then((guardado) => guardado ?? new Response('', { status: 404 })),
    );
    return;
  }
  if (mesmoSite && url.pathname.startsWith('/offline-busca/')) {
    evento.respondWith(
      caches.open('dalet-downloads-busca-v1')
        .then((cache) => cache.match(url.pathname))
        .then((guardado) => guardado ?? new Response('', { status: 404 })),
    );
    return;
  }

  // Pacotes Imagens e Livros/Cursos (Downloads, Fase 3): meta só
  // da cópia; os arquivos moram nas URLs públicas e caches.match
  // acha a cópia do pacote antes da rede (imagens e /dados/).
  if (mesmoSite && url.pathname.startsWith('/offline-imagens/')) {
    evento.respondWith(
      caches.open('dalet-downloads-imagens-v1')
        .then((cache) => cache.match(url.pathname))
        .then((guardado) => guardado ?? new Response('', { status: 404 })),
    );
    return;
  }
  if (mesmoSite && url.pathname.startsWith('/offline-livros/')) {
    evento.respondWith(
      caches.open('dalet-downloads-livros-v1')
        .then((cache) => cache.match(url.pathname))
        .then((guardado) => guardado ?? new Response('', { status: 404 })),
    );
    return;
  }

  // Áudio baixado (Fase 4): cópia do item responde antes da rede,
  // inclusive com Range; baixar=1 vai à rede de verdade.
  if (mesmoSite && url.pathname === '/api/audio' &&
      url.searchParams.get('baixar') !== '1') {
    evento.respondWith(
      audioBaixado(evento, url).then((guardado) => {
        if (guardado) return guardado;
        if (self.location.origin !== SITE_OFICIAL && ehAudioDaCasa(url)) {
          return audioComReserva(evento, url);
        }
        return fetch(evento.request);
      }),
    );
    return;
  }

  // Download de pacote: rede de verdade, sem duplicar no cache
  // de navegação/tetos — quem guarda é o cache do pacote.
  if (pedido.headers.get('x-dalet-download-pacote') === '1' &&
      !/^\/dados\/(?:[^/]+\/)*[^/]+-v\d+\.json$/.test(url.pathname)) {
    evento.respondWith(fetch(pedido));
    return;
  }

  // Áudio da casa fora do site oficial: local primeiro, reserva
  // no site oficial quando falta na cópia (inclusive Range).
  if (mesmoSite && self.location.origin !== SITE_OFICIAL && ehAudioDaCasa(url)) {
    evento.respondWith(audioComReserva(evento, url));
    return;
  }

  if (pedido.headers.has('range')) return;

  // Áudio da casa no site oficial (corte de peso, 29 dez 2026):
  // nunca guardar o arquivo inteiro no cache nem baixar de novo
  // por trás para atualizar. O pedido segue direto (o cache HTTP
  // do navegador cuida da repetição) e o Range continua intacto.
  // Fora do oficial, a reserva do pendrive acima já tratou.
  if (mesmoSite && ehAudioDaCasa(url)) return;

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

  // Dados grandes versionados: cópia no aparelho, reserva oficial.
  // Inclui subpasta (/dados/interlinear/<livro>-v1.json etc.):
  // sem isso o interlinear baixado não era servido da cópia.
  if (/^\/dados\/(?:[^/]+\/)*[^/]+-v\d+\.json$/.test(url.pathname)) {
    evento.respondWith(dadosComReserva(evento, url));
    return;
  }

  // Arquivos com nome de versão: uma vez guardados, não baixam de novo.
  if (url.pathname.startsWith('/assets/')) {
    evento.respondWith(arquivoComVersao(evento));
    return;
  }

  // Capas, músicas, ícones e demais arquivos do site: guardado na
  // hora, atualizado por trás.
  if (/\.(?:png|jpe?g|webp|svg|ico|woff2?|css|js|webmanifest)$/.test(url.pathname)) {
    evento.respondWith(guardadoPrimeiro(evento, true));
  }
});
