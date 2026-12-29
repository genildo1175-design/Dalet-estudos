/**
 * Minha Biblioteca profissional — cópia de segurança local
 * (lote 7, 20 dez 2026): exportar e importar a Minha Biblioteca
 * inteira num arquivo único, escolhido pela pessoa.
 *
 * O arquivo leva SÓ o que pertence aos quatro submódulos
 * (Favoritos, Anotações, Minha leitura e Histórico), mais o nível
 * unificado e as preferências relacionadas (ordenação das telas e
 * retenção do Histórico) — lista fechada de chaves que já existem
 * neste aparelho, conferida no código dos lotes 1 a 6. Nenhuma
 * base nova é criada e nada de fora da Minha Biblioteca entra:
 * tema, modo global, posição de outras telas e qualquer chave
 * fora da lista ficam de fora, na exportação e na importação.
 *
 * Fontes reais (donos atuais, sem duplicar):
 * - Anotações/Favoritos: base única do Caderno
 *   (`dalet_caderno_v1`, com pastas, etiquetas, coleções e
 *   lixeira) e os legados que ela ainda migra (notas antigas,
 *   anotações/destaques/palavras do Leitor, notas de comentários,
 *   exegese e hermenêutica por prefixo, estudos salvos).
 * - Favoritos: versículos do Leitor, leituras da Biblioteca
 *   (`dalet_biblioteca_leitura_v1`, favorito + progresso +
 *   recente, compartilhada com Minha leitura e Histórico),
 *   comentários e ferramentas da casca.
 * - Minha leitura: capítulos marcados, planos e metas
 *   (`dalet-minha-leitura-v1`), posição do Leitor e o progresso
 *   das leituras acima.
 * - Histórico: passagens do Leitor, buscas recentes, módulos
 *   recentes da casca e as leituras recentes acima.
 * - Nível e preferências: `dalet-minha-biblioteca-nivel-v1` e as
 *   quatro chaves de preferência por tela dos lotes 2 a 5.
 *
 * Espelhos antigos do Leitor (chaves sem `_v1` e o monolito) só
 * entram quando a chave atual não existe — a mesma regra de
 * leitura dos adaptadores — e saem gravados na chave atual, sem
 * arrastar o resto do monolito. Na substituição, os espelhos
 * antigos são apagados junto, para dado velho não ressuscitar.
 *
 * Importar confere o arquivo ANTES de gravar: formato, versão e
 * forma de cada parte. Arquivo inválido, corrompido ou de outra
 * versão não grava nada. Juntar mescla sem duplicar (conflito do
 * mesmo registro fica com o mais recente; sem data para decidir,
 * fica o deste aparelho) e não apaga nada. Substituir troca os
 * quatro submódulos pelo arquivo e apaga o que não estiver nele
 * — só com a confirmação expressa da tela. A gravação é tudo ou
 * nada: se o aparelho recusar no meio, volta o que estava.
 *
 * Isto NÃO é sincronização nem nuvem: é um arquivo que a pessoa
 * guarda onde quiser e traz de volta quando quiser. Tudo continua
 * só neste aparelho, sem conta e sem isolamento por usuário.
 * O armazenamento entra por parâmetro (prova fora do navegador).
 */

import { CADERNO_STORAGE_KEY, sanearBase } from '../core/cadernoBase';
import {
  lerAnotacoesMinhaBiblioteca,
  lerFavoritosMinhaBiblioteca,
  lerHistoricoMinhaBiblioteca,
} from './minhaBibliotecaAdaptadores';
import {
  MINHA_LEITURA_STORAGE_KEY,
  parseMinhaLeituraEstado,
} from './minhaLeituraPlanos';
import {
  ehNivelMinhaBiblioteca,
  NIVEL_MINHA_BIBLIOTECA_STORAGE_KEY,
  type NivelMinhaBiblioteca,
} from './nivelMinhaBiblioteca';
import { EVENTO_COPIA_IMPORTADA } from './eventoCopiaImportada';

/** Aviso interno: as quatro telas relêem sem recarregar na mão. */
export { EVENTO_COPIA_IMPORTADA };

export function avisarCopiaImportada(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event(EVENTO_COPIA_IMPORTADA));
}

export interface CopiaArmazenamento {
  getItem(chave: string): string | null;
  setItem(chave: string, valor: string): void;
  removeItem(chave: string): void;
  keys(): string[];
}

export function armazenamentoCopiaDoAparelho(): CopiaArmazenamento | null {
  if (typeof window === 'undefined') return null;
  try {
    const ls = window.localStorage;
    return {
      getItem: (chave) => ls.getItem(chave),
      setItem: (chave, valor) => ls.setItem(chave, valor),
      removeItem: (chave) => ls.removeItem(chave),
      keys: () =>
        Array.from({ length: ls.length }, (_, i) => ls.key(i) ?? '').filter(
          Boolean,
        ),
    };
  } catch {
    return null;
  }
}

/* ---------- lista fechada do que pertence à Minha Biblioteca ---------- */

type FormaChave = 'objeto' | 'lista' | 'objeto-ou-lista';

interface ChaveCopia {
  chave: string;
  forma: FormaChave;
}

/** Chaves atuais dos quatro submódulos + nível e preferências. */
export const CHAVES_COPIA_SEGURANCA: readonly ChaveCopia[] = [
  // Anotações (base única) e legados que ela migra.
  { chave: CADERNO_STORAGE_KEY, forma: 'objeto' },
  { chave: 'dalet_study_notes_v1', forma: 'lista' },
  { chave: 'dalet_assistant_saved_studies_v1', forma: 'lista' },
  // Leitor: favoritos, anotações, destaques, histórico e posição.
  { chave: 'dalet_reader_favorites_v1', forma: 'objeto' },
  { chave: 'dalet_reader_notes_v1', forma: 'objeto' },
  { chave: 'dalet_reader_highlights_v1', forma: 'objeto' },
  { chave: 'dalet_reader_word_highlights_v1', forma: 'objeto' },
  { chave: 'dalet_reader_history_v1', forma: 'objeto-ou-lista' },
  { chave: 'dalet_reader_position_v1', forma: 'objeto' },
  // Biblioteca: favorito, progresso e recente das leituras.
  { chave: 'dalet_biblioteca_leitura_v1', forma: 'objeto' },
  // Comentários e casca.
  { chave: 'dalet_commentary_favorites_v1', forma: 'lista' },
  { chave: 'dalet-shell-favoritos-v1', forma: 'lista' },
  { chave: 'dalet-shell-recentes-v1', forma: 'lista' },
  { chave: 'dalet_busca_recentes_v1', forma: 'lista' },
  // Minha leitura: capítulos, planos e metas.
  { chave: MINHA_LEITURA_STORAGE_KEY, forma: 'objeto' },
  // Nível unificado e preferências por tela.
  { chave: NIVEL_MINHA_BIBLIOTECA_STORAGE_KEY, forma: 'objeto' },
  { chave: 'dalet-favoritos-prefs-v1', forma: 'objeto' },
  { chave: 'dalet-anotacoes-prefs-v1', forma: 'objeto' },
  { chave: 'dalet-minha-leitura-prefs-v1', forma: 'objeto' },
  { chave: 'dalet-historico-prefs-v1', forma: 'objeto' },
];

/** Prefixos de notas por verbete/passagem que o Caderno migra. */
export const PREFIXOS_COPIA_SEGURANCA: readonly string[] = [
  'dalet_commentary_notes:',
  'dalet_exegesis_notes:',
  'dalet_hermeneutics_notes:',
  'dalet_hermeneutics_board:',
];

/**
 * Espelhos antigos do Leitor: nunca vão no arquivo com o nome
 * antigo; sem a chave atual, o conteúdo deles sai na chave atual.
 * Na substituição eles são apagados junto com o resto.
 */
const ESPELHOS_LEITOR: readonly {
  atual: string;
  antigas: readonly string[];
  campoMonolito: string;
}[] = [
  {
    atual: 'dalet_reader_favorites_v1',
    antigas: ['dalet_reader_favorites', 'dalet-reader-favorites'],
    campoMonolito: 'favorites',
  },
  {
    atual: 'dalet_reader_notes_v1',
    antigas: ['dalet_reader_notes', 'dalet-reader-notes'],
    campoMonolito: 'notes',
  },
  {
    atual: 'dalet_reader_highlights_v1',
    antigas: ['dalet_reader_highlights', 'dalet-reader-highlights'],
    campoMonolito: 'highlights',
  },
  {
    atual: 'dalet_reader_history_v1',
    antigas: ['dalet_reader_history', 'dalet-reader-history'],
    campoMonolito: 'history',
  },
  {
    atual: 'dalet_reader_position_v1',
    antigas: ['dalet_reader_position', 'dalet-reader-position'],
    campoMonolito: 'position',
  },
];

const CHAVES_ESPELHO_ANTIGAS: readonly string[] = ESPELHOS_LEITOR.flatMap(
  (e) => [...e.antigas],
);

function chavePermitida(chave: string): ChaveCopia | null {
  const exata = CHAVES_COPIA_SEGURANCA.find((c) => c.chave === chave);
  if (exata) return exata;
  if (PREFIXOS_COPIA_SEGURANCA.some((p) => chave.startsWith(p) && chave.length > p.length)) {
    return { chave, forma: 'objeto-ou-lista' };
  }
  return null;
}

/* ---------- formato do arquivo ---------- */

export const COPIA_SEGURANCA_FORMATO = 'dalet-minha-biblioteca';
export const COPIA_SEGURANCA_VERSAO = 1;
/** Teto declarado do arquivo aceito na importação. */
export const COPIA_SEGURANCA_MAX_BYTES = 25 * 1024 * 1024;

export interface ArquivoCopiaSeguranca {
  formato: typeof COPIA_SEGURANCA_FORMATO;
  versao: typeof COPIA_SEGURANCA_VERSAO;
  aplicativo: 'Dalet Estudos';
  exportadoEm: string;
  /** Só chaves da lista fechada, com o valor guardado neste aparelho. */
  dados: Record<string, unknown>;
}

export interface ResumoCopiaSeguranca {
  exportadoEm: string;
  favoritos: number;
  anotacoes: number;
  capitulosMarcados: number;
  planos: number;
  metas: number;
  leiturasBiblioteca: number;
  temPosicaoLeitura: boolean;
  historico: number;
  nivel: NivelMinhaBiblioteca | null;
  temPreferencias: boolean;
}

type Objeto = Record<string, unknown>;

function objeto(v: unknown): v is Objeto {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function textoData(v: unknown): string {
  return typeof v === 'string' ? v : '';
}

/** Envelope versionado do Leitor ({version, data, updatedAt}). */
function ehEnvelope(v: unknown): v is Objeto & { data: unknown } {
  return objeto(v) && 'version' in v && 'data' in v;
}
function desembrulhar(v: unknown): unknown {
  return ehEnvelope(v) ? v.data : v;
}

/* ---------- leitura do aparelho (exportar / retrato atual) ---------- */

export interface LeituraCopia {
  dados: Record<string, unknown>;
  /** Chaves da lista com conteúdo ilegível neste aparelho. */
  corrompidas: string[];
}

function lerValor(
  storage: CopiaArmazenamento,
  chave: string,
): { presente: boolean; valor: unknown; corrompido: boolean } {
  let bruto: string | null;
  try {
    bruto = storage.getItem(chave);
  } catch {
    return { presente: false, valor: null, corrompido: false };
  }
  if (bruto === null) return { presente: false, valor: null, corrompido: false };
  try {
    return { presente: true, valor: JSON.parse(bruto) as unknown, corrompido: false };
  } catch {
    return { presente: true, valor: null, corrompido: true };
  }
}

function formaConfere(forma: FormaChave, valor: unknown): boolean {
  if (forma === 'objeto') return objeto(valor);
  if (forma === 'lista') return Array.isArray(valor);
  return objeto(valor) || Array.isArray(valor);
}

/**
 * Retrato do que pertence à Minha Biblioteca neste aparelho, já
 * normalizado: espelho antigo do Leitor só entra sem a chave
 * atual, gravado com o nome atual. Conteúdo ilegível fica fora e
 * é declarado, nunca exportado pela metade sem aviso.
 */
export function lerDadosCopiaSeguranca(
  storage: CopiaArmazenamento,
): LeituraCopia {
  const dados: Record<string, unknown> = {};
  const corrompidas: string[] = [];

  for (const { chave, forma } of CHAVES_COPIA_SEGURANCA) {
    const lido = lerValor(storage, chave);
    if (!lido.presente) continue;
    if (lido.corrompido || !formaConfere(forma, lido.valor)) {
      corrompidas.push(chave);
      continue;
    }
    dados[chave] = lido.valor;
  }

  for (const chave of storage.keys()) {
    const permitida = chavePermitida(chave);
    if (!permitida || chave in dados) continue;
    if (!PREFIXOS_COPIA_SEGURANCA.some((p) => chave.startsWith(p))) continue;
    const lido = lerValor(storage, chave);
    if (!lido.presente) continue;
    if (lido.corrompido || !formaConfere(permitida.forma, lido.valor)) {
      corrompidas.push(chave);
      continue;
    }
    dados[chave] = lido.valor;
  }

  // Espelhos antigos do Leitor, só sem a chave atual (regra dos
  // adaptadores): chave antiga primeiro, monolito por último, e
  // do monolito só o campo da Minha Biblioteca — o resto não entra.
  for (const espelho of ESPELHOS_LEITOR) {
    if (espelho.atual in dados) continue;
    let achou = false;
    for (const antiga of espelho.antigas) {
      const lido = lerValor(storage, antiga);
      if (!lido.presente) continue;
      if (lido.corrompido) {
        corrompidas.push(antiga);
        continue;
      }
      dados[espelho.atual] = lido.valor;
      achou = true;
      break;
    }
    if (achou) continue;
    for (const monolitoChave of [
      'dalet_biblical_reader_v1',
      'dalet_biblical_reader_state',
    ]) {
      const lido = lerValor(storage, monolitoChave);
      if (!lido.presente || lido.corrompido) continue;
      const monolito = desembrulhar(lido.valor);
      if (objeto(monolito) && espelho.campoMonolito in monolito) {
        dados[espelho.atual] = monolito[espelho.campoMonolito];
        break;
      }
    }
  }

  return { dados, corrompidas };
}

/** Monta o arquivo único de cópia de segurança deste aparelho. */
export function montarArquivoCopiaSeguranca(
  storage: CopiaArmazenamento,
  agora: Date = new Date(),
): { arquivo: ArquivoCopiaSeguranca; corrompidas: string[] } {
  const { dados, corrompidas } = lerDadosCopiaSeguranca(storage);
  return {
    arquivo: {
      formato: COPIA_SEGURANCA_FORMATO,
      versao: COPIA_SEGURANCA_VERSAO,
      aplicativo: 'Dalet Estudos',
      exportadoEm: agora.toISOString(),
      dados,
    },
    corrompidas,
  };
}

export function nomeArquivoCopiaSeguranca(agora: Date = new Date()): string {
  const ano = agora.getFullYear();
  const mes = String(agora.getMonth() + 1).padStart(2, '0');
  const dia = String(agora.getDate()).padStart(2, '0');
  return `dalet-minha-biblioteca-${ano}-${mes}-${dia}.json`;
}

/* ---------- resumo claro por submódulo ---------- */

function armazenamentoDeDados(dados: Record<string, unknown>) {
  return {
    getItem: (chave: string) =>
      chave in dados ? JSON.stringify(dados[chave]) : null,
    keys: () => Object.keys(dados),
  };
}

/**
 * Contagens como as telas mostram (adaptadores do lote 1, sem
 * duplicar espelho): é o resumo que a pessoa confere antes de
 * importar e o que a exportação declara ao baixar.
 */
export function resumirDadosCopiaSeguranca(
  dados: Record<string, unknown>,
  exportadoEm: string,
): ResumoCopiaSeguranca {
  const leitura = armazenamentoDeDados(dados);
  const estadoLeitura = parseMinhaLeituraEstado(
    MINHA_LEITURA_STORAGE_KEY in dados
      ? JSON.stringify(dados[MINHA_LEITURA_STORAGE_KEY])
      : null,
  );
  const progresso = dados['dalet_biblioteca_leitura_v1'];
  const nivelBruto = dados[NIVEL_MINHA_BIBLIOTECA_STORAGE_KEY];
  const nivel =
    objeto(nivelBruto) && ehNivelMinhaBiblioteca(nivelBruto.nivel)
      ? nivelBruto.nivel
      : null;
  return {
    exportadoEm,
    favoritos: lerFavoritosMinhaBiblioteca(leitura).length,
    anotacoes: lerAnotacoesMinhaBiblioteca(leitura).length,
    capitulosMarcados: Object.keys(estadoLeitura.capitulosLidos).length,
    planos: estadoLeitura.planos.length,
    metas:
      estadoLeitura.metasPeriodo.length +
      (estadoLeitura.metaDiaria === null ? 0 : 1),
    leiturasBiblioteca: objeto(progresso) ? Object.keys(progresso).length : 0,
    temPosicaoLeitura: 'dalet_reader_position_v1' in dados,
    historico: lerHistoricoMinhaBiblioteca(leitura).length,
    nivel,
    temPreferencias: [
      'dalet-favoritos-prefs-v1',
      'dalet-anotacoes-prefs-v1',
      'dalet-minha-leitura-prefs-v1',
      'dalet-historico-prefs-v1',
    ].some((chave) => chave in dados),
  };
}

/* ---------- conferência do arquivo, antes de gravar ---------- */

export type ConferenciaCopia =
  | { ok: true; arquivo: ArquivoCopiaSeguranca; resumo: ResumoCopiaSeguranca }
  | { ok: false; erro: string };

/**
 * Confere texto, formato, versão e a forma de cada parte. Qualquer
 * problema devolve erro claro e NADA é gravado — arquivo de outra
 * versão, corrompido ou com dado de fora da Minha Biblioteca não
 * entra pela metade.
 */
export function conferirArquivoCopiaSeguranca(
  textoArquivo: string,
): ConferenciaCopia {
  if (textoArquivo.length > COPIA_SEGURANCA_MAX_BYTES) {
    return {
      ok: false,
      erro: 'Este arquivo é grande demais para ser uma cópia da Minha Biblioteca. Nada foi gravado.',
    };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(textoArquivo) as unknown;
  } catch {
    return {
      ok: false,
      erro: 'Não consegui ler este arquivo: ele não é uma cópia válida da Minha Biblioteca (pode estar corrompido). Nada foi gravado.',
    };
  }
  if (!objeto(parsed) || parsed.formato !== COPIA_SEGURANCA_FORMATO) {
    return {
      ok: false,
      erro: 'Este arquivo não é uma cópia de segurança da Minha Biblioteca do Dalet Estudos. Nada foi gravado.',
    };
  }
  if (parsed.versao !== COPIA_SEGURANCA_VERSAO) {
    return {
      ok: false,
      erro: `Esta cópia é de outra versão (versão ${String(parsed.versao ?? 'desconhecida')}) e este Dalet lê a versão ${COPIA_SEGURANCA_VERSAO}. Nada foi gravado.`,
    };
  }
  if (!objeto(parsed.dados)) {
    return {
      ok: false,
      erro: 'Esta cópia está incompleta: faltam os dados da Minha Biblioteca. Nada foi gravado.',
    };
  }
  const dados: Record<string, unknown> = {};
  for (const [chave, valor] of Object.entries(parsed.dados)) {
    const permitida = chavePermitida(chave);
    if (!permitida) {
      return {
        ok: false,
        erro: 'Esta cópia traz dado que não pertence à Minha Biblioteca, então não importei nada. Nada foi gravado.',
      };
    }
    if (!formaConfere(permitida.forma, valor)) {
      return {
        ok: false,
        erro: 'Esta cópia está corrompida numa das partes da Minha Biblioteca. Nada foi gravado.',
      };
    }
    dados[chave] = valor;
  }
  // O Caderno é a base única: forma quebrada aqui não entra
  // saneada em silêncio, porque isso perderia anotação sem aviso.
  const caderno = dados[CADERNO_STORAGE_KEY];
  if (caderno !== undefined) {
    if (
      !objeto(caderno) ||
      caderno.versao !== 1 ||
      !Array.isArray(caderno.entradas) ||
      caderno.entradas.some(
        (e) => !objeto(e) || typeof e.id !== 'string' || !e.id,
      )
    ) {
      return {
        ok: false,
        erro: 'Esta cópia está corrompida na parte das Anotações. Nada foi gravado.',
      };
    }
  }
  const exportadoEm = textoData(parsed.exportadoEm);
  const arquivo: ArquivoCopiaSeguranca = {
    formato: COPIA_SEGURANCA_FORMATO,
    versao: COPIA_SEGURANCA_VERSAO,
    aplicativo: 'Dalet Estudos',
    exportadoEm,
    dados,
  };
  return {
    ok: true,
    arquivo,
    resumo: resumirDadosCopiaSeguranca(dados, exportadoEm),
  };
}

/* ---------- mescla sem duplicar (juntar) ---------- */

/** Mais recente vence; empate ou sem data fica o deste aparelho. */
function maisRecente(atual: unknown, vindo: unknown, campo: string): unknown {
  const dataAtual = objeto(atual) ? textoData(atual[campo]) : '';
  const dataVindo = objeto(vindo) ? textoData(vindo[campo]) : '';
  return dataVindo > dataAtual ? vindo : atual;
}

function mesclarMapaLeitor(
  atual: unknown,
  vindo: unknown,
  campoData: string | null,
): unknown {
  const mapaAtual = desembrulhar(atual);
  const mapaVindo = desembrulhar(vindo);
  if (!objeto(mapaAtual)) return vindo;
  if (!objeto(mapaVindo)) return atual;
  const mesclado: Objeto = { ...mapaAtual };
  for (const [chave, valor] of Object.entries(mapaVindo)) {
    if (!(chave in mesclado)) {
      mesclado[chave] = valor;
    } else if (campoData) {
      mesclado[chave] = maisRecente(mesclado[chave], valor, campoData);
    }
    // Sem data para decidir (destaque/cor), fica o deste aparelho.
  }
  if (ehEnvelope(atual) || ehEnvelope(vindo)) {
    const datas = [atual, vindo]
      .map((v) => (objeto(v) ? textoData(v.updatedAt) : ''))
      .filter(Boolean)
      .sort();
    return {
      version: 1,
      data: mesclado,
      ...(datas.length ? { updatedAt: datas[datas.length - 1] } : {}),
    };
  }
  return mesclado;
}

function mesclarHistoricoLeitor(atual: unknown, vindo: unknown): unknown {
  const listaAtual = desembrulhar(atual);
  const listaVindo = desembrulhar(vindo);
  if (!Array.isArray(listaAtual)) return vindo;
  if (!Array.isArray(listaVindo)) return atual;
  const porCapitulo = new Map<string, unknown>();
  for (const item of [...listaAtual, ...listaVindo]) {
    if (!objeto(item)) continue;
    const chave = `${textoData(item.bookId)}:${String(item.chapter ?? '')}`;
    const existente = porCapitulo.get(chave);
    porCapitulo.set(
      chave,
      existente === undefined
        ? item
        : maisRecente(existente, item, 'visitedAt'),
    );
  }
  const mesclado = [...porCapitulo.values()]
    .sort((a, b) => {
      const da = objeto(a) ? textoData(a.visitedAt) : '';
      const db = objeto(b) ? textoData(b.visitedAt) : '';
      return da < db ? 1 : da > db ? -1 : 0;
    })
    .slice(0, 30); // teto que o Histórico já guarda hoje
  if (ehEnvelope(atual) || ehEnvelope(vindo)) {
    const datas = [atual, vindo]
      .map((v) => (objeto(v) ? textoData(v.updatedAt) : ''))
      .filter(Boolean)
      .sort();
    return {
      version: 1,
      data: mesclado,
      ...(datas.length ? { updatedAt: datas[datas.length - 1] } : {}),
    };
  }
  return mesclado;
}

function mesclarPosicao(atual: unknown, vindo: unknown): unknown {
  const dataAtual = objeto(atual) ? textoData(atual.updatedAt) : '';
  const dataVindo = objeto(vindo) ? textoData(vindo.updatedAt) : '';
  return dataVindo > dataAtual ? vindo : atual;
}

function mesclarProgressoBiblioteca(atual: unknown, vindo: unknown): unknown {
  if (!objeto(atual)) return vindo;
  if (!objeto(vindo)) return atual;
  const mesclado: Objeto = { ...atual };
  for (const [itemId, valor] of Object.entries(vindo)) {
    const existente = mesclado[itemId];
    if (!objeto(existente) || !objeto(valor)) {
      if (!(itemId in mesclado)) mesclado[itemId] = valor;
      continue;
    }
    const numero = (v: unknown) =>
      typeof v === 'number' && Number.isFinite(v) ? v : 0;
    mesclado[itemId] = {
      ...existente,
      ...valor,
      // Sem perda: maior progresso, favorito de qualquer lado e
      // a data mais recente mandam.
      progresso: Math.max(numero(existente.progresso), numero(valor.progresso)),
      favorito: existente.favorito === true || valor.favorito === true,
      atualizadoEm: Math.max(
        numero(existente.atualizadoEm),
        numero(valor.atualizadoEm),
      ),
    };
  }
  return mesclado;
}

function mesclarCaderno(atual: unknown, vindo: unknown): unknown {
  const baseAtual = sanearBase(atual);
  const baseVindo = sanearBase(vindo);
  const porId = new Map(baseAtual.entradas.map((e) => [e.id, e]));
  for (const entrada of baseVindo.entradas) {
    const existente = porId.get(entrada.id);
    if (!existente || entrada.atualizadoEm > existente.atualizadoEm) {
      porId.set(entrada.id, entrada);
    }
  }
  const colecoes = [...baseAtual.colecoes];
  for (const colecao of baseVindo.colecoes) {
    if (!colecoes.some((c) => c.id === colecao.id)) colecoes.push(colecao);
  }
  return sanearBase({
    versao: 1,
    entradas: [...porId.values()],
    pastas: [...new Set([...baseAtual.pastas, ...baseVindo.pastas])],
    etiquetas: [...new Set([...baseAtual.etiquetas, ...baseVindo.etiquetas])],
    colecoes,
    tumulosLegado: [
      ...new Set([...baseAtual.tumulosLegado, ...baseVindo.tumulosLegado]),
    ],
    migradoEm:
      [baseAtual.migradoEm ?? '', baseVindo.migradoEm ?? '']
        .filter(Boolean)
        .sort()
        .pop() ?? null,
  });
}

function mesclarListaPorId(
  atual: unknown,
  vindo: unknown,
  campoData: string,
): unknown {
  if (!Array.isArray(atual)) return vindo;
  if (!Array.isArray(vindo)) return atual;
  const porId = new Map<string, unknown>();
  const semId: unknown[] = [];
  for (const item of [...atual, ...vindo]) {
    const id = objeto(item) ? textoData(item.id) : '';
    if (!id) {
      semId.push(item);
      continue;
    }
    const existente = porId.get(id);
    porId.set(
      id,
      existente === undefined ? item : maisRecente(existente, item, campoData),
    );
  }
  return [...porId.values(), ...semId];
}

function mesclarListaTextos(
  atual: unknown,
  vindo: unknown,
  teto: number | null,
): unknown {
  if (!Array.isArray(atual)) return vindo;
  if (!Array.isArray(vindo)) return atual;
  const vistos = new Set<string>();
  const mesclado: unknown[] = [];
  for (const item of [...atual, ...vindo]) {
    if (typeof item !== 'string') continue;
    const chave = item.trim().toLowerCase();
    if (!chave || vistos.has(chave)) continue;
    vistos.add(chave);
    mesclado.push(item);
  }
  return teto === null ? mesclado : mesclado.slice(0, teto);
}

function mesclarRecentesCasca(atual: unknown, vindo: unknown): unknown {
  if (!Array.isArray(atual)) return vindo;
  if (!Array.isArray(vindo)) return atual;
  const vistos = new Set<string>();
  const mesclado: unknown[] = [];
  for (const item of [...atual, ...vindo]) {
    const id = objeto(item) ? textoData(item.id) : '';
    if (!id || vistos.has(id)) continue;
    vistos.add(id);
    mesclado.push(item);
  }
  return mesclado.slice(0, 4); // teto que a casca já guarda hoje
}

function mesclarMinhaLeitura(atual: unknown, vindo: unknown): unknown {
  const estadoAtual = parseMinhaLeituraEstado(
    atual === undefined ? null : JSON.stringify(atual),
  );
  const estadoVindo = parseMinhaLeituraEstado(
    vindo === undefined ? null : JSON.stringify(vindo),
  );
  const capitulosLidos = { ...estadoAtual.capitulosLidos };
  for (const [chave, data] of Object.entries(estadoVindo.capitulosLidos)) {
    // Capítulo lido dos dois lados: fica a marcação mais antiga,
    // que é quando a leitura aconteceu primeiro.
    if (!(chave in capitulosLidos) || data < capitulosLidos[chave]) {
      capitulosLidos[chave] = data;
    }
  }
  const planos = [...estadoAtual.planos];
  for (const plano of estadoVindo.planos) {
    if (!planos.some((p) => p.id === plano.id)) planos.push(plano);
  }
  const metasPeriodo = [...estadoAtual.metasPeriodo];
  for (const meta of estadoVindo.metasPeriodo) {
    if (!metasPeriodo.some((m) => m.id === meta.id)) metasPeriodo.push(meta);
  }
  return {
    versao: 1,
    capitulosLidos,
    planos,
    metaDiaria: estadoAtual.metaDiaria ?? estadoVindo.metaDiaria,
    metasPeriodo,
  };
}

function mesclarNotaPrefixo(atual: unknown, vindo: unknown): unknown {
  if (objeto(atual) && objeto(vindo)) {
    if ('noteText' in atual || 'noteText' in vindo) {
      return maisRecente(atual, vindo, 'updatedAt');
    }
    // Nota de exegese/hermenêutica por campo: o arquivo completa
    // o que falta; campo dos dois lados fica o deste aparelho.
    return { ...vindo, ...atual };
  }
  return atual;
}

const CHAVES_PREFERENCIA: ReadonlySet<string> = new Set([
  NIVEL_MINHA_BIBLIOTECA_STORAGE_KEY,
  'dalet-favoritos-prefs-v1',
  'dalet-anotacoes-prefs-v1',
  'dalet-minha-leitura-prefs-v1',
  'dalet-historico-prefs-v1',
]);

/**
 * Juntar: mescla o arquivo com o que já está neste aparelho, sem
 * duplicar e sem apagar. Nível e preferências deste aparelho
 * mandam quando já existem (juntar não troca o jeito da pessoa);
 * o arquivo completa o que falta, como num aparelho novo.
 */
export function mesclarDadosCopiaSeguranca(
  atuais: Record<string, unknown>,
  vindos: Record<string, unknown>,
): Record<string, unknown> {
  const mesclado: Record<string, unknown> = { ...atuais };
  for (const [chave, vindo] of Object.entries(vindos)) {
    if (!(chave in mesclado)) {
      mesclado[chave] = vindo;
      continue;
    }
    const atual = mesclado[chave];
    if (CHAVES_PREFERENCIA.has(chave)) continue;
    switch (chave) {
      case CADERNO_STORAGE_KEY:
        mesclado[chave] = mesclarCaderno(atual, vindo);
        break;
      case 'dalet_reader_favorites_v1':
        mesclado[chave] = mesclarMapaLeitor(atual, vindo, 'createdAt');
        break;
      case 'dalet_reader_notes_v1':
        mesclado[chave] = mesclarMapaLeitor(atual, vindo, 'updatedAt');
        break;
      case 'dalet_reader_highlights_v1':
      case 'dalet_reader_word_highlights_v1':
        mesclado[chave] = mesclarMapaLeitor(atual, vindo, null);
        break;
      case 'dalet_reader_history_v1':
        mesclado[chave] = mesclarHistoricoLeitor(atual, vindo);
        break;
      case 'dalet_reader_position_v1':
        mesclado[chave] = mesclarPosicao(atual, vindo);
        break;
      case 'dalet_biblioteca_leitura_v1':
        mesclado[chave] = mesclarProgressoBiblioteca(atual, vindo);
        break;
      case 'dalet_commentary_favorites_v1':
      case 'dalet-shell-favoritos-v1':
        mesclado[chave] = mesclarListaTextos(atual, vindo, null);
        break;
      case 'dalet_busca_recentes_v1':
        mesclado[chave] = mesclarListaTextos(atual, vindo, 8);
        break;
      case 'dalet-shell-recentes-v1':
        mesclado[chave] = mesclarRecentesCasca(atual, vindo);
        break;
      case 'dalet_study_notes_v1':
      case 'dalet_assistant_saved_studies_v1':
        mesclado[chave] = mesclarListaPorId(atual, vindo, 'updatedAt');
        break;
      case MINHA_LEITURA_STORAGE_KEY:
        mesclado[chave] = mesclarMinhaLeitura(atual, vindo);
        break;
      default:
        mesclado[chave] = mesclarNotaPrefixo(atual, vindo);
        break;
    }
  }
  return mesclado;
}

/* ---------- gravação tudo ou nada ---------- */

export type ModoImportacaoCopia = 'juntar' | 'substituir';

export interface ResultadoImportacaoCopia {
  ok: boolean;
  erro?: string;
  resumo?: ResumoCopiaSeguranca;
}

/**
 * Grava a importação já conferida. Juntar mescla com o retrato
 * atual; substituir grava só o arquivo e apaga as chaves da
 * Minha Biblioteca que não estiverem nele (inclusive espelhos
 * antigos do Leitor). Chave fora da lista nunca é tocada. Se o
 * aparelho recusar no meio, o que estava volta e nada é dado
 * como importado.
 */
export function importarCopiaSeguranca(
  storage: CopiaArmazenamento,
  arquivo: ArquivoCopiaSeguranca,
  modo: ModoImportacaoCopia,
): ResultadoImportacaoCopia {
  const atuais = lerDadosCopiaSeguranca(storage).dados;
  const destino =
    modo === 'juntar'
      ? mesclarDadosCopiaSeguranca(atuais, arquivo.dados)
      : { ...arquivo.dados };

  // Tudo que pode mudar: lista fechada, prefixos presentes e
  // espelhos antigos. Fora disso, nada é tocado.
  const chavesAfetadas = new Set<string>([
    ...CHAVES_COPIA_SEGURANCA.map((c) => c.chave),
    ...CHAVES_ESPELHO_ANTIGAS,
    ...storage
      .keys()
      .filter((chave) =>
        PREFIXOS_COPIA_SEGURANCA.some((p) => chave.startsWith(p)),
      ),
    ...Object.keys(destino),
  ]);

  // Substituir também tira os campos da Minha Biblioteca de
  // dentro do monolito antigo do Leitor, para dado velho não
  // ressuscitar pela leitura de reserva. O resto do monolito
  // (que não é da Minha Biblioteca) fica intacto.
  const monolitosLimpos = new Map<string, string>();
  if (modo === 'substituir') {
    for (const chaveMonolito of [
      'dalet_biblical_reader_v1',
      'dalet_biblical_reader_state',
    ]) {
      const lido = lerValor(storage, chaveMonolito);
      if (!lido.presente || lido.corrompido || !objeto(lido.valor)) continue;
      const campos = ESPELHOS_LEITOR.map((e) => e.campoMonolito);
      const alvo = ehEnvelope(lido.valor) ? lido.valor.data : lido.valor;
      if (!objeto(alvo) || !campos.some((campo) => campo in alvo)) continue;
      const limpo: Objeto = { ...alvo };
      for (const campo of campos) delete limpo[campo];
      monolitosLimpos.set(
        chaveMonolito,
        JSON.stringify(
          ehEnvelope(lido.valor) ? { ...lido.valor, data: limpo } : limpo,
        ),
      );
      chavesAfetadas.add(chaveMonolito);
    }
  }

  const antes = new Map<string, string | null>();
  for (const chave of chavesAfetadas) {
    try {
      antes.set(chave, storage.getItem(chave));
    } catch {
      antes.set(chave, null);
    }
  }

  try {
    for (const chave of chavesAfetadas) {
      if (monolitosLimpos.has(chave)) {
        storage.setItem(chave, monolitosLimpos.get(chave) as string);
      } else if (chave in destino) {
        storage.setItem(chave, JSON.stringify(destino[chave]));
      } else if (modo === 'substituir') {
        storage.removeItem(chave);
      }
      // Juntar nunca apaga: chave fora do destino fica como está.
    }
  } catch {
    // Volta o que estava, chave por chave, sem prometer o que o
    // aparelho recusou.
    for (const [chave, valor] of antes) {
      try {
        if (valor === null) storage.removeItem(chave);
        else storage.setItem(chave, valor);
      } catch {
        // Melhor esforço declarado no erro abaixo.
      }
    }
    return {
      ok: false,
      erro: 'O aparelho recusou a gravação (armazenamento cheio ou indisponível). Voltei o que estava e nada foi dado como importado.',
    };
  }

  return {
    ok: true,
    resumo: resumirDadosCopiaSeguranca(destino, arquivo.exportadoEm),
  };
}
