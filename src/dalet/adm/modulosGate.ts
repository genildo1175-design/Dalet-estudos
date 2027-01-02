/**
 * Portão público dos módulos do ADM (preparado 2 jan 2027, etapa
 * de escrita autorizada só para preparar e aprovar).
 *
 * Lê GET /api/adm/dashboard?so=publico (função única do ADM)
 * — { desligados: string[],
 * aviso: { texto } | null } — e entrega para o menu, a área
 * central e a faixa de aviso da casca. Regras firmes:
 * - Falha de leitura nunca esconde nada: lista vazia, sem aviso.
 * - Módulo protegido nunca entra na lista de desligados, mesmo
 *   se o servidor mandar (início, Leitor, Conta e ADM sempre
 *   ligados).
 * - Cache curto na sessão (60 s) + memória: menu, casca e área
 *   central leem uma vez só; depois de uma ação do ADM que muda
 *   módulo/aviso, invalidarModulosGate() relê na hora.
 *
 * As funções puras da tela do ADM (tema, série do gráfico,
 * percentual, saudação) moram aqui também, para a prova isolada
 * (provas-tela.mjs) testar sem montar React nem o painel.
 */
import { useEffect, useState } from 'react';

export interface AvisoAdm {
  texto: string;
}
export interface PublicoAdm {
  desligados: string[];
  aviso: AvisoAdm | null;
  /** Já houve uma leitura concluída (sucesso ou falha honesta). */
  carregado: boolean;
}

export const MODULOS_PROTEGIDOS: readonly string[] = [
  'inicio',
  'leitura-biblica',
  'conta-sincronizacao',
  'adm',
];

export function moduloProtegido(moduloId: string): boolean {
  return MODULOS_PROTEGIDOS.includes(moduloId);
}

/** Desligados de verdade: sem protegidos, sem repetidos, só texto. */
export function filtrarDesligados(brutos: unknown): string[] {
  if (!Array.isArray(brutos)) return [];
  const vistos = new Set<string>();
  for (const item of brutos) {
    if (typeof item !== 'string') continue;
    const id = item.trim();
    if (!id || moduloProtegido(id) || vistos.has(id)) continue;
    vistos.add(id);
  }
  return [...vistos];
}

/** Resposta do servidor virando estado seguro; lixo vira vazio. */
export function normalizarPublico(bruto: unknown): Omit<PublicoAdm, 'carregado'> {
  if (!bruto || typeof bruto !== 'object') {
    return { desligados: [], aviso: null };
  }
  const corpo = bruto as { desligados?: unknown; aviso?: unknown };
  const avisoBruto = corpo.aviso as { texto?: unknown } | null | undefined;
  const texto =
    avisoBruto && typeof avisoBruto.texto === 'string'
      ? avisoBruto.texto.trim()
      : '';
  return {
    desligados: filtrarDesligados(corpo.desligados),
    aviso: texto ? { texto } : null,
  };
}

/** Item do menu aparece? Dono confirmado vê tudo, sempre. */
export function itemMenuVisivel(
  targetModuleId: string,
  desligados: readonly string[],
  ehDono: boolean,
): boolean {
  if (ehDono || moduloProtegido(targetModuleId)) return true;
  return !desligados.includes(targetModuleId);
}

/**
 * Módulo ativo está cortado para esta pessoa? Só corta quem não
 * é dono confirmado; protegido nunca corta.
 */
export function moduloBloqueado(
  moduloId: string,
  desligados: readonly string[],
  ehDono: boolean,
): boolean {
  if (ehDono || moduloProtegido(moduloId)) return false;
  return desligados.includes(moduloId);
}

/* ---------- aviso dispensável só na sessão ---------- */

export const CHAVE_DISPENSA_AVISO = 'dalet-adm-aviso-dispensado-v1';

/** Identidade do aviso dispensado: o próprio texto, sem bastidor. */
export function identidadeAviso(texto: string): string {
  return texto.trim();
}

export function avisoDispensado(
  texto: string,
  dispensadoGuardado: string | null,
): boolean {
  return (
    dispensadoGuardado !== null &&
    identidadeAviso(texto) === dispensadoGuardado
  );
}

/* ---------- tema do painel (3 temas da amostra) ---------- */

export type TemaAdm = 'atual' | 'azul' | 'branco';
export const CHAVE_TEMA_ADM = 'dalet-adm-tema-v1';

export function temaValido(valor: unknown): TemaAdm | null {
  return valor === 'atual' || valor === 'azul' || valor === 'branco'
    ? valor
    : null;
}

/**
 * Ao abrir: tema do servidor, se vier válido, manda; senão o
 * guardado neste aparelho; senão o atual. Ausência do campo
 * (pré-SQL) não apaga a escolha guardada.
 */
export function temaInicial(
  temaServidor: unknown,
  temaGuardado: unknown,
): TemaAdm {
  return temaValido(temaServidor) ?? temaValido(temaGuardado) ?? 'atual';
}

interface GuardadorSimples {
  getItem(chave: string): string | null;
  setItem(chave: string, valor: string): void;
}

export function lerTemaGuardado(
  guardador: GuardadorSimples | null,
): TemaAdm | null {
  try {
    return temaValido(guardador?.getItem(CHAVE_TEMA_ADM));
  } catch {
    return null;
  }
}

export function guardarTema(
  guardador: GuardadorSimples | null,
  tema: TemaAdm,
): void {
  try {
    guardador?.setItem(CHAVE_TEMA_ADM, tema);
  } catch {
    // Guardar é conforto; o tema vale na tela mesmo sem guardar.
  }
}

/* ---------- números reais da tela ---------- */

/** Percentual inteiro do card; total zero não inventa número. */
export function percentual(parte: number, total: number): number {
  if (!Number.isFinite(parte) || !Number.isFinite(total) || total <= 0) {
    return 0;
  }
  return Math.round((parte / total) * 100);
}

export function saudacaoPorHora(hora: number): string {
  if (hora < 12) return 'Bom dia';
  if (hora < 18) return 'Boa tarde';
  return 'Boa noite';
}

export interface DiaSerie {
  /** Dia local no formato AAAA-MM-DD. */
  dia: string;
  total: number;
}

function chaveDiaLocal(data: Date): string {
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${data.getFullYear()}-${mes}-${dia}`;
}

/**
 * Série real do gráfico: contas e convites criados por dia, a
 * partir de acessos.criado_em. Não existe contagem de
 * "entradas" no servidor, então nada aqui inventa entrada.
 * Data inválida ou futura fica fora.
 */
export function serieCriadosPorDia(
  acessos: readonly { criado_em?: string | null }[],
  dias: number,
  hoje: Date = new Date(),
): DiaSerie[] {
  const quantidade = dias === 14 ? 14 : 7;
  const serie: DiaSerie[] = [];
  const indicePorDia = new Map<string, number>();
  for (let volta = quantidade - 1; volta >= 0; volta -= 1) {
    const data = new Date(
      hoje.getFullYear(),
      hoje.getMonth(),
      hoje.getDate() - volta,
    );
    const dia = chaveDiaLocal(data);
    indicePorDia.set(dia, serie.length);
    serie.push({ dia, total: 0 });
  }
  for (const acesso of acessos) {
    if (!acesso.criado_em) continue;
    const criado = new Date(acesso.criado_em);
    if (Number.isNaN(criado.getTime())) continue;
    const indice = indicePorDia.get(chaveDiaLocal(criado));
    if (indice !== undefined) serie[indice].total += 1;
  }
  return serie;
}

/** Contagem do anel "Módulos por acesso", dos dados reais. */
export function contagemAcessoModulos(
  modulos: readonly { acesso: string }[],
): { estudo: number; simplesEstudo: number; dono: number; outros: number } {
  const contagem = { estudo: 0, simplesEstudo: 0, dono: 0, outros: 0 };
  for (const modulo of modulos) {
    if (modulo.acesso === 'estudo') contagem.estudo += 1;
    else if (modulo.acesso === 'simples+estudo') contagem.simplesEstudo += 1;
    else if (modulo.acesso === 'dono') contagem.dono += 1;
    else contagem.outros += 1;
  }
  return contagem;
}

/* ---------- leitura com cache curto ---------- */

const CHAVE_CACHE_PUBLICO = 'dalet-adm-publico-v1';
export const CACHE_PUBLICO_MS = 60_000;
const PRAZO_LEITURA_MS = 4_000;
const EVENTO_PUBLICO_MUDOU = 'dalet-adm-publico-mudou';

export function cachePublicoValido(
  guardado: { quando?: number } | null,
  agora: number,
): boolean {
  return Boolean(
    guardado &&
      typeof guardado.quando === 'number' &&
      agora - guardado.quando < CACHE_PUBLICO_MS,
  );
}

const VAZIO: PublicoAdm = { desligados: [], aviso: null, carregado: false };

let memoria: (PublicoAdm & { quando: number }) | null = null;
let leituraEmAndamento: Promise<PublicoAdm> | null = null;
// Geração da leitura: invalidar durante uma leitura faz a
// resposta velha não sobrescrever a nova.
let geracaoLeitura = 0;

function lerCacheSessao(): (PublicoAdm & { quando: number }) | null {
  try {
    const bruto = sessionStorage.getItem(CHAVE_CACHE_PUBLICO);
    if (!bruto) return null;
    const guardado = JSON.parse(bruto) as {
      quando?: number;
      desligados?: unknown;
      aviso?: unknown;
    };
    if (!cachePublicoValido(guardado, Date.now())) return null;
    return {
      ...normalizarPublico(guardado),
      carregado: true,
      quando: guardado.quando as number,
    };
  } catch {
    return null;
  }
}

function guardarCacheSessao(publico: PublicoAdm): void {
  try {
    sessionStorage.setItem(
      CHAVE_CACHE_PUBLICO,
      JSON.stringify({
        quando: Date.now(),
        desligados: publico.desligados,
        aviso: publico.aviso,
      }),
    );
  } catch {
    // Cache é só economia de chamada.
  }
}

async function lerPublicoDoServidor(): Promise<PublicoAdm> {
  const geracao = geracaoLeitura;
  const controle = new AbortController();
  const prazo = setTimeout(() => controle.abort(), PRAZO_LEITURA_MS);
  try {
    const resposta = await fetch('/api/adm/dashboard?so=publico', {
      signal: controle.signal,
    });
    if (!resposta.ok) throw new Error('leitura recusada');
    const publico: PublicoAdm = {
      ...normalizarPublico(await resposta.json()),
      carregado: true,
    };
    if (geracao === geracaoLeitura) {
      memoria = { ...publico, quando: Date.now() };
      guardarCacheSessao(publico);
    }
    return publico;
  } catch {
    // Falha não esconde nada e não vira cache: próxima abertura
    // pergunta de novo.
    if (geracao === geracaoLeitura) memoria = null;
    return { desligados: [], aviso: null, carregado: true };
  } finally {
    clearTimeout(prazo);
    if (geracao === geracaoLeitura) leituraEmAndamento = null;
  }
}

function estadoInicialPublico(): PublicoAdm {
  if (memoria && cachePublicoValido(memoria, Date.now())) return memoria;
  const cache = lerCacheSessao();
  if (cache) {
    memoria = cache;
    return cache;
  }
  return VAZIO;
}

/** Depois de ligar/desligar módulo ou publicar aviso no ADM. */
export function invalidarModulosGate(): void {
  geracaoLeitura += 1;
  memoria = null;
  leituraEmAndamento = null;
  try {
    sessionStorage.removeItem(CHAVE_CACHE_PUBLICO);
  } catch {
    // Sem cache para limpar, a releitura abaixo resolve.
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(EVENTO_PUBLICO_MUDOU));
  }
}

/**
 * Estado público compartilhado: desligados + aviso ativo.
 * Nasce do cache curto da sessão quando ele ainda vale; senão
 * lê do servidor uma vez para todos os usos na tela.
 */
export function useModulosGate(): PublicoAdm {
  const [publico, setPublico] = useState<PublicoAdm>(estadoInicialPublico);

  useEffect(() => {
    let vivo = true;
    const reler = () => {
      if (!leituraEmAndamento) {
        leituraEmAndamento = lerPublicoDoServidor();
      }
      void leituraEmAndamento.then((lido) => {
        if (vivo) setPublico(lido);
      });
    };
    const inicial = estadoInicialPublico();
    if (inicial.carregado) {
      setPublico(inicial);
    } else {
      reler();
    }
    const aoMudar = () => reler();
    window.addEventListener(EVENTO_PUBLICO_MUDOU, aoMudar);
    return () => {
      vivo = false;
      window.removeEventListener(EVENTO_PUBLICO_MUDOU, aoMudar);
    };
  }, []);

  return publico;
}
