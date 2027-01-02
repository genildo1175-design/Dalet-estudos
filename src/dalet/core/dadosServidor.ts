/**
 * Dados grandes servidos como JSON estático (29 dez 2026).
 *
 * O arquivo mora em public/dados/ com nome versionado: a Vercel
 * entrega com cache imutável e o JS da aplicação não carrega o
 * texto inteiro. A primeira abertura baixa só o dado acionado;
 * a cópia fica no aparelho (Cache Storage, mesmo cache de dados
 * do trabalhador de cache) para abrir sem internet depois.
 * Falha sem cópia é honesta: lança erro para a tela declarar,
 * nunca inventa conteúdo nem devolve lista vazia fingindo sucesso.
 *
 * Fase 2 offline (1 jan 2027): antes da rede, procura também nos
 * pacotes baixados Estudo/Busca (core/downloadsOfflineLeitura) —
 * interlinear, originais, nomes e ocorrências baixados abrem sem
 * internet pelo mesmo caminho. Só pacote completo (meta presente)
 * é servido daqui.
 */
import { lerDadosDeDownloads } from './downloadsOfflineLeitura';

interface EnvelopeDados<T> {
  versao: number;
  fonte?: string;
  dados: T;
}

const CACHE_DADOS = 'dalet-dados-v1';
const promessas = new Map<string, Promise<unknown>>();

function urlDados(arquivo: string): string {
  const base =
    typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL
      ? import.meta.env.BASE_URL
      : '/';
  return `${base.replace(/\/?$/, '/')}dados/${arquivo}`;
}

async function lerCache(url: string): Promise<Response | null> {
  try {
    if (typeof caches !== 'undefined') {
      const cache = await caches.open(CACHE_DADOS);
      const guardado = await cache.match(url, { ignoreVary: true });
      if (guardado) return guardado;
    }
  } catch {
    // Segue para os pacotes baixados abaixo.
  }
  // Pacotes Estudo/Busca baixados: cópia completa no aparelho,
  // fora dos tetos da navegação, antes de qualquer rede.
  return lerDadosDeDownloads(url);
}

async function guardarCache(url: string, resposta: Response): Promise<void> {
  try {
    if (typeof caches === 'undefined') return;
    const cache = await caches.open(CACHE_DADOS);
    await cache.put(url, resposta);
  } catch {
    // Cache cheio ou indisponível não pode quebrar a leitura:
    // o dado já veio da rede e a próxima abertura tenta de novo.
  }
}

async function interpretar<T>(
  resposta: Response,
  validar: (dados: unknown) => dados is T,
): Promise<T> {
  const envelope = (await resposta.json()) as EnvelopeDados<unknown>;
  if (!envelope || envelope.versao !== 1 || !validar(envelope.dados)) {
    throw new Error('arquivo de dados em formato inesperado');
  }
  return envelope.dados;
}

export function carregarDadosServidor<T>(
  arquivo: string,
  validar: (dados: unknown) => dados is T,
): Promise<T> {
  const existente = promessas.get(arquivo) as Promise<T> | undefined;
  if (existente) return existente;

  const promessa = (async (): Promise<T> => {
    const url = urlDados(arquivo);
    const guardado = await lerCache(url);
    if (guardado) {
      try {
        return await interpretar(guardado.clone(), validar);
      } catch {
        // Cópia estragada não prende a tela: tenta a rede abaixo.
      }
    }
    let resposta: Response;
    try {
      resposta = await fetch(url, { credentials: 'same-origin' });
    } catch {
      throw new Error(
        'Não foi possível carregar estes dados agora. Confira a internet e tente de novo.',
      );
    }
    if (!resposta.ok) {
      throw new Error(
        'Não foi possível carregar estes dados agora. Confira a internet e tente de novo.',
      );
    }
    const copia = resposta.clone();
    const dados = await interpretar(resposta, validar);
    await guardarCache(url, copia);
    return dados;
  })();

  promessas.set(arquivo, promessa);
  // Falha passageira não envenena a sessão.
  promessa.catch(() => {
    if (promessas.get(arquivo) === promessa) promessas.delete(arquivo);
  });
  return promessa;
}
