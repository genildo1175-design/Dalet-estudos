/**
 * Serviço da busca universal: junta índice estático do acervo,
 * índice do aparelho e fontes remotas (ARC/CVC + Strong) em
 * resultados agrupados com caminho visível.
 *
 * Progressivo: o que já existe no aparelho/acervo aparece primeiro;
 * Bíblia e original chegam quando a rede responde. Cancelamento por
 * AbortSignal; cache por consulta na sessão; recentes só no aparelho.
 */

import { abrirStrong, abrirVersiculo } from '../core/destinos';
import { BIBLICAL_BOOKS } from '../data/biblicalBooks';
import { parseBibleReference } from '../services/advancedSearchService';
import { parseStrongCode } from '../core/strongService';
import { carregarIndiceComplementar, carregarIndiceEstatico } from './buscaIndiceEstatico';
import { carregarIndiceLocal } from './buscaLocal';
import { buscarStrong, buscarVersiculos } from './buscaRemota';
import {
  normalizarBusca,
  palavrasConsulta,
  palavrasDe,
  pontuarItem,
} from './buscaTexto';
import {
  BUSCA_GRUPOS,
  BUSCA_GRUPO_POR_ID,
  type BuscaEstadoFonte,
  type BuscaGrupoId,
  type BuscaGrupoResultados,
  type BuscaItemIndice,
  type BuscaResposta,
  type BuscaResultado,
} from './buscaTipos';

export type BuscaChip = 'tudo' | BuscaGrupoId;

const LIMITE_POR_GRUPO = 8;
const RECENTES_KEY = 'dalet_busca_recentes_v1';
const MAX_RECENTES = 8;

let indiceCache: BuscaItemIndice[] | null = null;
let indicePromessa: Promise<BuscaItemIndice[]> | null = null;

function prepararItem(item: BuscaItemIndice): BuscaItemIndice {
  if (!item.palavrasPreCalculadas) {
    item.palavrasPreCalculadas = {
      titulo: new Set(palavrasDe(item.tituloNorm)),
      apelidos: new Set(palavrasDe(item.apelidosNorm)),
      corpo: new Set(palavrasDe(item.corpoNorm)),
    };
  }
  return item;
}

async function carregarIndice(): Promise<BuscaItemIndice[]> {
  if (indiceCache) return indiceCache;
  if (!indicePromessa) {
    indicePromessa = carregarIndiceEstatico().then(({ itens }) => {
      indiceCache = itens.map(prepararItem);
      return indiceCache;
    });
  }
  return indicePromessa;
}

/** Referência ou código Strong reconhecido direto, sem rede. */
export function resultadoDireto(consulta: string): BuscaResultado | null {
  const limpa = consulta.trim();
  if (/^[HG]\d{1,4}$/i.test(limpa)) {
    const parsed = parseStrongCode(limpa);
    if (parsed) {
      const idioma = parsed.area === 'hebraico' ? 'Hebraico' : 'Grego';
      return {
        id: `original:${parsed.code}`,
        grupo: 'original',
        titulo: parsed.code,
        subtitulo: `Verbete ${idioma.toLowerCase()} no Dicionário Strong`,
        caminho: ['Dicionário Strong', idioma, parsed.code],
        destino: {
          moduleId: 'dicionario-strong',
          destino: abrirStrong(parsed.code),
        },
        pontuacao: 2000,
      };
    }
  }
  const referencia = parseBibleReference(limpa);
  if (referencia && referencia.chapter) {
    const book = BIBLICAL_BOOKS.find((b) => b.id === referencia.bookId);
    if (!book) return null;
    const chapter = Math.min(Math.max(1, referencia.chapter), book.chapters);
    const rotulo = referencia.verse
      ? `${book.name} ${chapter}:${referencia.verse}`
      : `${book.name} ${chapter}`;
    return {
      id: `biblia:ref:${book.id}:${chapter}:${referencia.verse ?? 0}`,
      grupo: 'biblia',
      titulo: rotulo,
      subtitulo: 'Abrir no Leitor',
      caminho: ['Leitor', rotulo],
      destino: {
        moduleId: 'leitura-biblica',
        destino: abrirVersiculo(book.id, chapter, referencia.verse ?? undefined),
      },
      pontuacao: 2000,
    };
  }
  return null;
}

function agrupar(
  resultados: BuscaResultado[],
  temMaisPorGrupo: Partial<Record<BuscaGrupoId, boolean>>,
  chip: BuscaChip,
): BuscaGrupoResultados[] {
  const porGrupo = new Map<BuscaGrupoId, BuscaResultado[]>();
  const vistos = new Set<string>();
  for (const resultado of resultados) {
    if (chip !== 'tudo' && resultado.grupo !== chip) continue;
    if (vistos.has(resultado.id)) continue;
    vistos.add(resultado.id);
    const lista = porGrupo.get(resultado.grupo) ?? [];
    lista.push(resultado);
    porGrupo.set(resultado.grupo, lista);
  }
  return BUSCA_GRUPOS.filter((grupo) => porGrupo.has(grupo.id)).map((grupo) => {
    const lista = (porGrupo.get(grupo.id) ?? []).sort(
      (a, b) =>
        b.pontuacao - a.pontuacao || a.titulo.localeCompare(b.titulo, 'pt-BR'),
    );
    return {
      grupo,
      // Lista completa do que já chegou; a tela mostra poucos e
      // expande no "ver todos" sem nova consulta.
      resultados: lista,
      total: lista.length,
      temMais: Boolean(temMaisPorGrupo[grupo.id]) || lista.length > LIMITE_POR_GRUPO,
    };
  });
}

function buscarNoIndice(
  itens: BuscaItemIndice[],
  consultaNorm: string,
  palavras: string[],
  chip: BuscaChip,
): BuscaResultado[] {
  const resultados: BuscaResultado[] = [];
  for (const item of itens) {
    if (chip !== 'tudo' && item.resultado.grupo !== chip) continue;
    let pontuacao = pontuarItem(item, consultaNorm, palavras);
    // Ficha de personagem/povo é a resposta principal da pessoa;
    // genealogia com o mesmo nome vem logo depois.
    if (
      pontuacao > 0 &&
      (item.resultado.id.startsWith('pessoas:personagem:') ||
        item.resultado.id.startsWith('pessoas:povo:'))
    ) {
      pontuacao += 150;
    }
    if (pontuacao > 0) resultados.push({ ...item.resultado, pontuacao });
  }
  return resultados;
}

const cacheRespostas = new Map<string, BuscaResposta>();

export interface BuscaUniversalOpcoes {
  chip?: BuscaChip;
  signal?: AbortSignal;
  /** Recebe a resposta parcial (acervo/aparelho) antes da rede. */
  onProgresso?: (parcial: BuscaResposta) => void;
}

/**
 * Busca completa. Consulta curta demais devolve resposta vazia;
 * referência/código devolve o direto no topo do grupo dele.
 */
export async function buscarUniversal(
  consultaBruta: string,
  opcoes: BuscaUniversalOpcoes = {},
): Promise<BuscaResposta> {
  const consulta = consultaBruta.trim().replace(/\s+/g, ' ');
  const chip = opcoes.chip ?? 'tudo';
  const signal = opcoes.signal ?? new AbortController().signal;
  const direto = resultadoDireto(consulta);
  const palavras = palavrasConsulta(consulta);
  const consultaNorm = normalizarBusca(palavras.join(' '));

  const vazia: BuscaResposta = {
    consulta,
    grupos: [],
    totalResultados: 0,
    fontes: { biblia: 'ok', original: 'ok', indice: 'ok' },
    direto,
  };
  if (consulta.length < 2 && !direto) return vazia;

  const chaveCache = `${chip}:${normalizarBusca(consulta)}`;
  const emCache = cacheRespostas.get(chaveCache);
  if (emCache) return emCache;

  const fontes: BuscaResposta['fontes'] = {
    biblia: 'ok',
    original: 'ok',
    indice: 'ok',
  };
  const temMaisPorGrupo: Partial<Record<BuscaGrupoId, boolean>> = {};
  let resultados: BuscaResultado[] = direto ? [direto] : [];

  const montar = (): BuscaResposta => {
    const grupos = agrupar(resultados, temMaisPorGrupo, chip);
    return {
      consulta,
      grupos,
      totalResultados: grupos.reduce((soma, g) => soma + g.total, 0),
      fontes: { ...fontes },
      direto,
    };
  };

  // 1) Aparelho + acervo estático (sem rede depois da 1ª carga).
  const querIndice = chip !== 'biblia' && chip !== 'original';
  if (querIndice && palavras.length > 0 && !/^[HG]\d{1,4}$/i.test(consulta)) {
    try {
      const [indice] = await Promise.all([carregarIndice()]);
      if (signal.aborted) return montar();
      resultados = [
        ...resultados,
        ...buscarNoIndice(indice, consultaNorm, palavras, chip),
        ...buscarNoIndice(
          carregarIndiceLocal().map(prepararItem),
          consultaNorm,
          palavras,
          chip,
        ),
      ];
      opcoes.onProgresso?.(montar());
      // Complemento pesado (subtítulos + nomes) entra depois, sem
      // travar a abertura nem a primeira resposta. Resultado final igual.
      try {
        const { itens: complementares } = await carregarIndiceComplementar();
        if (!signal.aborted) {
          resultados = [
            ...resultados,
            ...buscarNoIndice(complementares.map(prepararItem), consultaNorm, palavras, chip),
          ];
        }
      } catch {
        fontes.indice = 'erro';
      }
    } catch {
      fontes.indice = 'erro';
    }
    opcoes.onProgresso?.(montar());
  }

  // 2) Rede: Bíblia ARC/CVC e Strong, em paralelo e cancelável.
  const termoRemoto = palavras.join(' ') || consulta;
  const tarefas: Array<Promise<void>> = [];

  // Referência com resto ("Salmos 23 pastor"): o direto abre o
  // capítulo e o resto ainda procura versículos com a palavra.
  const restoReferencia = direto ? parseBibleReference(consulta)?.rest : '';
  if ((chip === 'tudo' || chip === 'biblia') && (!direto || restoReferencia)) {
    tarefas.push(
      buscarVersiculos(restoReferencia || termoRemoto, signal)
        .then((pagina) => {
          resultados = [...resultados, ...pagina.resultados];
          temMaisPorGrupo.biblia = pagina.temMais;
        })
        .catch((erro: unknown) => {
          if (!signal.aborted) {
            fontes.biblia =
              erro instanceof Error && /não configurado|configurado/i.test(erro.message)
                ? 'indisponivel'
                : 'erro';
          }
        }),
    );
  }

  if (chip === 'tudo' || chip === 'original') {
    tarefas.push(
      buscarStrong(consulta, signal)
        .then((pagina) => {
          resultados = [...resultados, ...pagina.resultados];
          temMaisPorGrupo.original = pagina.temMais;
        })
        .catch(() => {
          if (!signal.aborted) fontes.original = 'erro';
        }),
    );
  }

  await Promise.allSettled(tarefas);
  const resposta = montar();
  if (!signal.aborted && fontes.biblia !== 'erro' && fontes.original !== 'erro') {
    if (cacheRespostas.size >= 30) {
      const primeira = cacheRespostas.keys().next().value;
      if (primeira) cacheRespostas.delete(primeira);
    }
    cacheRespostas.set(chaveCache, resposta);
  }
  return resposta;
}

/** Próxima página de versículos para o "ver todos" do grupo Bíblia. */
export async function maisVersiculos(
  consulta: string,
  jaCarregadosPorTraducao: number,
  signal: AbortSignal,
): Promise<{ resultados: BuscaResultado[]; temMais: boolean }> {
  const palavras = palavrasConsulta(consulta);
  return buscarVersiculos(
    palavras.join(' ') || consulta,
    signal,
    jaCarregadosPorTraducao,
    12,
  );
}

/**
 * Sugestões rápidas enquanto digita: títulos do acervo que começam
 * com o texto, livros e recentes. Só depois do índice carregado —
 * nunca dispara a carga pesada só para sugerir.
 */
export function sugerirBusca(parcial: string, limite = 8): string[] {
  const alvo = normalizarBusca(parcial);
  if (alvo.length < 2) return [];
  const sugestoes: string[] = [];
  const vistos = new Set<string>();
  const adicionar = (texto: string) => {
    const chave = normalizarBusca(texto);
    if (!vistos.has(chave) && sugestoes.length < limite) {
      vistos.add(chave);
      sugestoes.push(texto);
    }
  };

  for (const recente of carregarRecentes()) {
    if (normalizarBusca(recente).startsWith(alvo)) adicionar(recente);
  }
  for (const book of BIBLICAL_BOOKS) {
    if (
      normalizarBusca(book.name).startsWith(alvo) ||
      normalizarBusca(book.abbr) === alvo
    ) {
      adicionar(book.name);
    }
  }
  if (indiceCache) {
    const candidatos = indiceCache
      .filter(
        (item) =>
          item.tituloNorm.startsWith(alvo) ||
          item.tituloNorm.split(' ').some((palavra) => palavra.startsWith(alvo)),
      )
      .sort((a, b) => a.resultado.titulo.length - b.resultado.titulo.length);
    for (const item of candidatos) adicionar(item.resultado.titulo);
  }
  return sugestoes;
}

/** Recentes guardados só neste aparelho. */
export function carregarRecentes(): string[] {
  try {
    const bruto = window.localStorage.getItem(RECENTES_KEY);
    const parsed: unknown = bruto ? JSON.parse(bruto) : [];
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
}

export function registrarRecente(consulta: string): string[] {
  const limpa = consulta.trim().replace(/\s+/g, ' ');
  if (limpa.length < 2) return carregarRecentes();
  const recentes = [
    limpa,
    ...carregarRecentes().filter(
      (item) => normalizarBusca(item) !== normalizarBusca(limpa),
    ),
  ].slice(0, MAX_RECENTES);
  try {
    window.localStorage.setItem(RECENTES_KEY, JSON.stringify(recentes));
  } catch {
    // Sem armazenamento, a busca continua sem recentes.
  }
  return recentes;
}

export function limparRecentes(): void {
  try {
    window.localStorage.removeItem(RECENTES_KEY);
  } catch {
    // idem
  }
}

export { BUSCA_GRUPO_POR_ID };
export type { BuscaEstadoFonte };
