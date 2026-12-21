/**
 * Minha Biblioteca profissional — níveis unificados (lote 6,
 * 20 dez 2026): fonte única da verdade do nível
 * Básico/Estudante/Professor para os quatro submódulos
 * (Favoritos, Anotações, Minha leitura e Histórico).
 *
 * Antes (lotes 2 a 5) cada tela guardava o próprio nível na sua
 * chave de preferência. Agora a escolha é uma só, guardada neste
 * aparelho em `dalet-minha-biblioteca-nivel-v1`, sem tocar o modo
 * global Simples/Estudo (`core/modoApp.ts`) nem o core: o modo só
 * entra como padrão quando ainda não há escolha salva — Simples
 * tende a Básico, Estudo tende a Estudante, a mesma convenção que
 * as quatro telas já usavam.
 *
 * Migração sem perda e reversível:
 * - a chave unificada válida manda;
 * - sem ela, os níveis salvos por tela nos lotes 2 a 5 são lidos
 *   e vale o MAIS ALTO entre eles, para não rebaixar a pessoa nem
 *   esconder função que ela já usava numa das telas;
 * - a migração grava só a chave unificada, com o registro do que
 *   cada tela tinha (`migradoDe`) e se havia divergência; as
 *   chaves antigas ficam intactas, então apagar a chave
 *   unificada volta exatamente ao comportamento anterior;
 * - ordenação (Favoritos/Anotações) e retenção (Histórico)
 *   continuam morando nas chaves das telas, sem perda;
 * - quando a pessoa troca o nível no seletor unificado, a escolha
 *   também é espelhada no campo `nivel` das chaves antigas
 *   (preservando os outros campos), para um eventual retorno à
 *   versão anterior continuar com o nível que ela deixou. Chave
 *   antiga corrompida nunca é sobrescrita.
 *
 * Tudo só neste aparelho, sem conta e sem sincronização. Nível
 * avançado não prejudica o básico: cada tela continua mostrando
 * só o que já funciona de verdade no nível escolhido.
 */

import type { ModoApp } from '../core/modoApp';

export type NivelMinhaBiblioteca = 'basico' | 'estudante' | 'professor';

export const NIVEIS_MINHA_BIBLIOTECA: readonly NivelMinhaBiblioteca[] = [
  'basico',
  'estudante',
  'professor',
];

const ORDEM_NIVEL: Record<NivelMinhaBiblioteca, number> = {
  basico: 0,
  estudante: 1,
  professor: 2,
};

export function ehNivelMinhaBiblioteca(
  valor: unknown,
): valor is NivelMinhaBiblioteca {
  return (
    valor === 'basico' || valor === 'estudante' || valor === 'professor'
  );
}

/** Padrão sem escolha salva: Simples → Básico, Estudo → Estudante. */
export function nivelPadraoDoModo(modo: ModoApp): NivelMinhaBiblioteca {
  return modo === 'estudo' ? 'estudante' : 'basico';
}

/* ---------- chaves neste aparelho ---------- */

/** Chave única do nível da Minha Biblioteca (lote 6). */
export const NIVEL_MINHA_BIBLIOTECA_STORAGE_KEY =
  'dalet-minha-biblioteca-nivel-v1';

export type TelaMinhaBiblioteca =
  | 'favoritos'
  | 'anotacoes'
  | 'minha-leitura'
  | 'historico';

/**
 * Chaves de preferência por tela dos lotes 2 a 5 (mesmos literais
 * das constantes de cada módulo; a prova do lote 6 confere a
 * igualdade). Elas continuam existindo: guardam ordenação e
 * retenção, recebem o espelho da escolha unificada e sustentam a
 * reversão da migração.
 */
export const CHAVES_PREFS_POR_TELA: readonly {
  tela: TelaMinhaBiblioteca;
  rotulo: string;
  chave: string;
}[] = [
  { tela: 'favoritos', rotulo: 'Favoritos', chave: 'dalet-favoritos-prefs-v1' },
  { tela: 'anotacoes', rotulo: 'Anotações', chave: 'dalet-anotacoes-prefs-v1' },
  {
    tela: 'minha-leitura',
    rotulo: 'Minha leitura',
    chave: 'dalet-minha-leitura-prefs-v1',
  },
  { tela: 'historico', rotulo: 'Histórico', chave: 'dalet-historico-prefs-v1' },
];

export interface NivelStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function armazenamentoNivelDoAparelho(): NivelStorage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/* ---------- leitura e resolução ---------- */

export type FonteNivelMinhaBiblioteca =
  | 'escolha'
  | 'migracao'
  | 'padrao-modo';

export interface EstadoNivelMinhaBiblioteca {
  nivel: NivelMinhaBiblioteca;
  fonte: FonteNivelMinhaBiblioteca;
  /** Havia níveis diferentes por tela na migração. */
  divergentes: boolean;
  /** Nível que cada tela tinha salvo, quando havia. */
  legados: Partial<Record<TelaMinhaBiblioteca, NivelMinhaBiblioteca>>;
}

interface RegistroNivelSalvo {
  nivel: NivelMinhaBiblioteca;
  origem: 'escolha' | 'migracao';
  migradoDe?: Partial<Record<TelaMinhaBiblioteca, NivelMinhaBiblioteca>>;
  divergentes?: boolean;
}

function lerObjetoJSON(bruto: string | null): Record<string, unknown> | null {
  if (!bruto) return null;
  try {
    const parsed = JSON.parse(bruto) as unknown;
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

/** Nível válido dentro de uma preferência salva (unificada ou antiga). */
export function extrairNivelSalvo(
  bruto: string | null,
): NivelMinhaBiblioteca | null {
  const objeto = lerObjetoJSON(bruto);
  return objeto && ehNivelMinhaBiblioteca(objeto.nivel) ? objeto.nivel : null;
}

function lerRegistroUnificado(
  bruto: string | null,
): RegistroNivelSalvo | null {
  const objeto = lerObjetoJSON(bruto);
  if (!objeto || !ehNivelMinhaBiblioteca(objeto.nivel)) return null;
  const migradoDeBruto = objeto.migradoDe;
  const migradoDe: Partial<
    Record<TelaMinhaBiblioteca, NivelMinhaBiblioteca>
  > = {};
  if (migradoDeBruto && typeof migradoDeBruto === 'object') {
    for (const { tela } of CHAVES_PREFS_POR_TELA) {
      const valor = (migradoDeBruto as Record<string, unknown>)[tela];
      if (ehNivelMinhaBiblioteca(valor)) migradoDe[tela] = valor;
    }
  }
  return {
    nivel: objeto.nivel,
    origem: objeto.origem === 'migracao' ? 'migracao' : 'escolha',
    migradoDe,
    divergentes: objeto.divergentes === true,
  };
}

/**
 * Resolve o nível a partir do que está salvo, sem gravar nada:
 * unificado válido manda; senão o mais alto dos níveis por tela;
 * senão o padrão derivado do modo atual.
 */
export function resolverNivelMinhaBiblioteca(entrada: {
  unificadoBruto: string | null;
  legadosBrutos: Partial<Record<TelaMinhaBiblioteca, string | null>>;
  modo: ModoApp;
}): EstadoNivelMinhaBiblioteca {
  const legados: Partial<
    Record<TelaMinhaBiblioteca, NivelMinhaBiblioteca>
  > = {};
  for (const { tela } of CHAVES_PREFS_POR_TELA) {
    const nivel = extrairNivelSalvo(entrada.legadosBrutos[tela] ?? null);
    if (nivel) legados[tela] = nivel;
  }
  const valoresLegados = Object.values(legados);
  const divergentes = new Set(valoresLegados).size > 1;

  const registro = lerRegistroUnificado(entrada.unificadoBruto);
  if (registro) {
    return {
      nivel: registro.nivel,
      fonte: registro.origem === 'migracao' ? 'migracao' : 'escolha',
      divergentes: registro.divergentes ?? divergentes,
      legados: { ...legados, ...(registro.migradoDe ?? {}) },
    };
  }

  if (valoresLegados.length > 0) {
    const maisAlto = valoresLegados.reduce((atual, candidato) =>
      ORDEM_NIVEL[candidato] > ORDEM_NIVEL[atual] ? candidato : atual,
    );
    return { nivel: maisAlto, fonte: 'migracao', divergentes, legados };
  }

  return {
    nivel: nivelPadraoDoModo(entrada.modo),
    fonte: 'padrao-modo',
    divergentes: false,
    legados,
  };
}

function gravarRegistro(
  storage: NivelStorage,
  registro: RegistroNivelSalvo,
): void {
  try {
    storage.setItem(
      NIVEL_MINHA_BIBLIOTECA_STORAGE_KEY,
      JSON.stringify(registro),
    );
  } catch {
    // Armazenamento privado/restrito: o nível vale em memória.
  }
}

/**
 * Lê o nível unificado deste aparelho, migrando os níveis por tela
 * dos lotes 2 a 5 quando a chave unificada ainda não existe. A
 * migração grava só a chave unificada (com o registro reversível)
 * e não toca nas chaves antigas. Sem escolha nenhuma, nada é
 * gravado: o padrão segue o modo até a pessoa escolher.
 */
export function lerNivelMinhaBiblioteca(
  storage: NivelStorage | null,
  modo: ModoApp,
): EstadoNivelMinhaBiblioteca {
  if (!storage) {
    return {
      nivel: nivelPadraoDoModo(modo),
      fonte: 'padrao-modo',
      divergentes: false,
      legados: {},
    };
  }
  let unificadoBruto: string | null = null;
  const legadosBrutos: Partial<
    Record<TelaMinhaBiblioteca, string | null>
  > = {};
  try {
    unificadoBruto = storage.getItem(NIVEL_MINHA_BIBLIOTECA_STORAGE_KEY);
    for (const { tela, chave } of CHAVES_PREFS_POR_TELA) {
      legadosBrutos[tela] = storage.getItem(chave);
    }
  } catch {
    return {
      nivel: nivelPadraoDoModo(modo),
      fonte: 'padrao-modo',
      divergentes: false,
      legados: {},
    };
  }
  const estado = resolverNivelMinhaBiblioteca({
    unificadoBruto,
    legadosBrutos,
    modo,
  });
  if (estado.fonte === 'migracao' && !lerRegistroUnificado(unificadoBruto)) {
    gravarRegistro(storage, {
      nivel: estado.nivel,
      origem: 'migracao',
      migradoDe: estado.legados,
      divergentes: estado.divergentes,
    });
  }
  return estado;
}

/* ---------- escrita da escolha ---------- */

/**
 * Mescla campos numa preferência salva da tela, preservando os
 * outros campos (ordenação, retenção, nível espelhado). Devolve
 * `null` quando já existe algo salvo que não é um objeto JSON —
 * nesse caso nada é sobrescrito, para não apagar dado da pessoa.
 */
export function mesclarPreferenciaSalva(
  bruto: string | null,
  campos: Record<string, unknown>,
): string | null {
  if (bruto === null) return JSON.stringify(campos);
  const objeto = lerObjetoJSON(bruto);
  if (!objeto) return null;
  return JSON.stringify({ ...objeto, ...campos });
}

function espelharNasChavesAntigas(
  storage: NivelStorage,
  nivel: NivelMinhaBiblioteca,
): void {
  for (const { chave } of CHAVES_PREFS_POR_TELA) {
    try {
      const mesclado = mesclarPreferenciaSalva(storage.getItem(chave), {
        nivel,
      });
      if (mesclado !== null) storage.setItem(chave, mesclado);
    } catch {
      // Espelho é reversão, não pode travar a escolha unificada.
    }
  }
}

/**
 * Grava a escolha da pessoa na chave unificada (preservando o
 * registro da migração) e espelha o nível nas chaves antigas,
 * sem apagar ordenação nem retenção. A escolha persiste ao
 * fechar e reabrir, como ela deixou.
 */
export function salvarNivelMinhaBiblioteca(
  storage: NivelStorage | null,
  nivel: NivelMinhaBiblioteca,
): EstadoNivelMinhaBiblioteca {
  if (!storage) {
    return { nivel, fonte: 'escolha', divergentes: false, legados: {} };
  }
  let anterior: RegistroNivelSalvo | null = null;
  try {
    anterior = lerRegistroUnificado(
      storage.getItem(NIVEL_MINHA_BIBLIOTECA_STORAGE_KEY),
    );
  } catch {
    anterior = null;
  }
  gravarRegistro(storage, {
    nivel,
    origem: 'escolha',
    migradoDe: anterior?.migradoDe,
    divergentes: anterior?.divergentes,
  });
  espelharNasChavesAntigas(storage, nivel);
  return {
    nivel,
    fonte: 'escolha',
    divergentes: anterior?.divergentes ?? false,
    legados: anterior?.migradoDe ?? {},
  };
}
