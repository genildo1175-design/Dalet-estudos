/**
 * Minha Biblioteca profissional — adaptadores somente leitura
 * (lote 1, 20 dez 2026).
 *
 * Cada adaptador lê as bases que JÁ existem neste aparelho e
 * devolve itens no contrato de `minhaBibliotecaTipos.ts`. Nenhum
 * adaptador grava: o armazenamento aceito só tem `getItem`/`keys`,
 * nenhuma chave nova é criada, nenhuma é apagada e nenhuma
 * migração roda aqui (quem migra é o Caderno ao abrir, como hoje).
 *
 * Bases lidas e donos atuais:
 * - Caderno novo `dalet_caderno_v1` (core/cadernoBase.ts) — lido
 *   cru e saneado com `sanearBase`, sem `carregarCaderno()` (que
 *   gravaria a migração). Entrada na lixeira não aparece.
 * - Leitor `dalet_reader_*_v1` (services/readerPersistenceService.ts)
 *   — favoritos, anotações, destaques, histórico e posição, com a
 *   mesma leitura de reserva das chaves antigas e do monolito,
 *   mas sem gravar o envelope novo como os carregadores atuais
 *   fazem ao encontrar dado legado.
 * - Biblioteca `dalet_biblioteca_leitura_v1`
 *   (biblioteca/bibliotecaProgresso.ts) — progresso e favorito das
 *   leituras. O título sai do identificador da leitura (o catálogo
 *   com o título bonito mora na feature Biblioteca; resolver isso
 *   é do lote de tela, sem importar feature de feature aqui).
 * - Comentários `dalet_commentary_favorites_v1` e
 *   `dalet_commentary_notes:<verbete>` (commentary-library) — o
 *   título é o identificador do verbete pelo mesmo motivo acima, e
 *   o destino abre a Biblioteca de Comentários (abrir o verbete
 *   exato não existe hoje).
 * - Casca `dalet-shell-favoritos-v1` / `dalet-shell-recentes-v1`
 *   (components/DaletShell.tsx) — ferramentas favoritadas e
 *   módulos recentes. Sem chave salva, nada é inventado: os
 *   favoritos e recentes de exemplo que a casca mostra na primeira
 *   abertura NÃO viram dado do usuário aqui, e os 3 recentes de
 *   exemplo semeados são excluídos mesmo se já tiverem sido
 *   gravados junto de um recente real.
 * - Legados que a migração do Caderno ainda não alcançou (notas
 *   antigas, estudos salvos da IA, notas de exegese/hermenêutica):
 *   aparecem em Anotações com a origem marcada e somem da lista
 *   legada quando a entrada migrada existe no Caderno — o mesmo
 *   dado nunca aparece duas vezes. Se a entrada migrada foi
 *   editada no Caderno, a versão do Caderno é a que vale.
 */

import { BIBLICAL_BOOKS } from '../core/biblicalBooks';
import {
  CADERNO_STORAGE_KEY,
  CADERNO_TIPO_LABELS,
  sanearBase,
  type CadernoColecao,
  type CadernoEntrada,
} from '../core/cadernoBase';
import {
  abrirBusca,
  abrirComentarios,
  abrirEstudoSalvo,
  abrirItemBiblioteca,
  abrirNota,
  abrirVersiculo,
} from '../core/destinos';
import type { DaletModuleId } from '../core/navigation';
import {
  DALET_HOME_INSTRUMENTS,
  INITIAL_RECENT_STUDIES,
} from '../data/structuralCatalog';
import type {
  MinhaBibliotecaArmazenamentoLeitura,
  MinhaBibliotecaItem,
  MinhaBibliotecaLeitura,
} from './minhaBibliotecaTipos';

/** Chaves existentes que os adaptadores leem (nenhuma nova). */
export const MINHA_BIBLIOTECA_CHAVES_LIDAS: readonly string[] = [
  CADERNO_STORAGE_KEY,
  'dalet_reader_favorites_v1',
  'dalet_reader_notes_v1',
  'dalet_reader_highlights_v1',
  'dalet_reader_history_v1',
  'dalet_reader_position_v1',
  'dalet_biblioteca_leitura_v1',
  'dalet_commentary_favorites_v1',
  'dalet-shell-favoritos-v1',
  'dalet-shell-recentes-v1',
  'dalet_busca_recentes_v1',
  'dalet_study_notes_v1',
  'dalet_assistant_saved_studies_v1',
];

/** Prefixos de chave existentes varridos em Anotações. */
export const MINHA_BIBLIOTECA_PREFIXOS_LIDOS: readonly string[] = [
  'dalet_commentary_notes:',
  'dalet_exegesis_notes:',
  'dalet_hermeneutics_notes:',
  'dalet_hermeneutics_board:',
];

/**
 * Vista somente leitura do armazenamento do aparelho, ou `null`
 * fora do navegador / sem acesso. Só expõe leitura de propósito.
 */
export function armazenamentoMinhaBibliotecaDoAparelho():
  | MinhaBibliotecaArmazenamentoLeitura
  | null {
  if (typeof window === 'undefined') return null;
  try {
    const ls = window.localStorage;
    return {
      getItem: (chave) => ls.getItem(chave),
      keys: () =>
        Array.from({ length: ls.length }, (_, i) => ls.key(i) ?? '').filter(
          Boolean,
        ),
    };
  } catch {
    return null;
  }
}

/* ---------- leitura crua defensiva (sem gravar nada) ---------- */

type Objeto = Record<string, unknown>;

function objeto(v: unknown): v is Objeto {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}
function texto(v: unknown, max = 2000): string {
  return typeof v === 'string' ? v.slice(0, max) : '';
}
function lerJSON(
  storage: MinhaBibliotecaArmazenamentoLeitura,
  chave: string,
): unknown {
  try {
    const bruto = storage.getItem(chave);
    return bruto ? (JSON.parse(bruto) as unknown) : null;
  } catch {
    return null;
  }
}
/** Desembrulha o envelope versionado do Leitor ({version, data}). */
function desembrulhar(bruto: unknown): unknown {
  return objeto(bruto) && 'version' in bruto && 'data' in bruto
    ? bruto.data
    : bruto;
}

interface FatiaLeitor {
  encontrada: boolean;
  dados: unknown;
  /** `updatedAt` do envelope, quando a fatia veio envelopada. */
  envelopeAtualizadoEm: string | null;
}

/**
 * Lê uma fatia do Leitor com a mesma reserva dos carregadores
 * atuais (chave atual → chaves antigas → monolito), só que sem
 * gravar envelope nenhum ao encontrar dado legado.
 */
function lerFatiaLeitor(
  storage: MinhaBibliotecaArmazenamentoLeitura,
  chaveAtual: string,
  chavesAntigas: readonly string[],
  campoMonolito: string,
): FatiaLeitor {
  for (const chave of [chaveAtual, ...chavesAntigas]) {
    const bruto = lerJSON(storage, chave);
    if (bruto !== null) {
      return {
        encontrada: true,
        dados: desembrulhar(bruto),
        envelopeAtualizadoEm:
          objeto(bruto) && typeof bruto.updatedAt === 'string'
            ? bruto.updatedAt
            : null,
      };
    }
  }
  for (const chave of ['dalet_biblical_reader_v1', 'dalet_biblical_reader_state']) {
    const monolito = desembrulhar(lerJSON(storage, chave));
    if (objeto(monolito) && campoMonolito in monolito) {
      return {
        encontrada: true,
        dados: monolito[campoMonolito],
        envelopeAtualizadoEm: null,
      };
    }
  }
  return { encontrada: false, dados: null, envelopeAtualizadoEm: null };
}

const LIVRO_POR_ID = new Map(BIBLICAL_BOOKS.map((livro) => [livro.id, livro]));

function alvoVersiculo(
  bookId: string,
  chapter: unknown,
  verse: unknown,
): { bookId: string; chapter: number; verse: number; rotulo: string } | null {
  const livro = LIVRO_POR_ID.get(bookId.trim());
  if (!livro) return null;
  if (typeof chapter !== 'number' || !Number.isInteger(chapter)) return null;
  if (chapter < 1 || chapter > livro.chapters) return null;
  if (typeof verse !== 'number' || !Number.isInteger(verse) || verse < 1) {
    return null;
  }
  return {
    bookId: livro.id,
    chapter,
    verse,
    rotulo: `${livro.name} ${chapter}:${verse}`,
  };
}
function alvoDeChave(chave: string) {
  const [bookId = '', capitulo = '', versiculo = ''] = chave.split(':');
  return alvoVersiculo(bookId, Number(capitulo), Number(versiculo));
}
function trecho(valor: string, max = 130): string {
  return valor.replace(/\s+/g, ' ').trim().slice(0, max);
}
function isoDeMs(ms: number): string | null {
  if (!Number.isFinite(ms) || ms <= 0) return null;
  const data = new Date(ms);
  return Number.isNaN(data.getTime()) ? null : data.toISOString();
}
/** Título legível a partir do identificador de uma leitura. */
function tituloDeItemBiblioteca(itemId: string): string {
  const nome = itemId.split(':').slice(1).join(' ').replace(/[-_]/g, ' ').trim();
  return nome || itemId;
}

/* ---------- retrato das bases existentes ---------- */

interface ProgressoLeitura {
  itemId: string;
  progresso: number;
  favorito: boolean;
  atualizadoEmMs: number;
}

interface Retrato {
  /** Todas as entradas, inclusive lixeira (organização preservada). */
  caderno: CadernoEntrada[];
  pastasCaderno: string[];
  etiquetasCaderno: string[];
  colecoesCaderno: CadernoColecao[];
  favoritosLeitor: Array<{
    chave: string;
    bookId: string;
    chapter: number;
    verse: number;
    referencia: string;
    criadoEm: string | null;
  }>;
  anotacoesLeitor: Array<{ chave: string; referencia: string; texto: string; atualizadoEm: string | null }>;
  destaquesLeitor: string[];
  historicoLeitor: Array<{
    bookId: string;
    chapter: number;
    verse: number | null;
    edicao: 'ARC' | 'CVC';
    referencia: string;
    visitadoEm: string | null;
  }>;
  posicaoLeitor: {
    bookId: string;
    chapter: number;
    verse: number | null;
    edicao: 'ARC' | 'CVC';
    rotulo: string;
    atualizadoEm: string | null;
  } | null;
  progressoBiblioteca: ProgressoLeitura[];
  favoritosComentarios: string[];
  favoritosCasca: string[];
  buscasRecentes: string[];
  recentesCasca: Array<{
    id: string;
    titulo: string;
    referencia: string;
    disciplina: string;
    moduleId: string;
    rotuloTempo: string;
  }>;
  notasAntigas: Array<{
    id: string;
    titulo: string;
    referencia: string;
    corpo: string;
    atualizadoEm: string | null;
  }>;
  estudosSalvos: Array<{
    id: string;
    titulo: string;
    referencia: string;
    atualizadoEm: string | null;
  }>;
  notasPorPrefixo: Array<{
    legadoId: string;
    origem: string;
    titulo: string;
    corpo: string;
    atualizadoEm: string | null;
    destinoModulo: DaletModuleId;
    alvo: ReturnType<typeof alvoDeChave>;
  }>;
}

function retrato(storage: MinhaBibliotecaArmazenamentoLeitura): Retrato {
  const baseCaderno = sanearBase(lerJSON(storage, CADERNO_STORAGE_KEY));
  const caderno = baseCaderno.entradas;

  const favoritosBrutos = desembrulhar(
    lerFatiaLeitor(storage, 'dalet_reader_favorites_v1',
      ['dalet_reader_favorites', 'dalet-reader-favorites'], 'favorites').dados,
  );
  const favoritosLeitor: Retrato['favoritosLeitor'] = [];
  if (objeto(favoritosBrutos)) {
    for (const [chave, valor] of Object.entries(favoritosBrutos)) {
      if (!objeto(valor)) continue;
      const daChave = alvoDeChave(chave);
      const alvo = alvoVersiculo(
        texto(valor.bookId, 20) || daChave?.bookId || '',
        typeof valor.chapter === 'number' ? valor.chapter : daChave?.chapter,
        typeof valor.verse === 'number' ? valor.verse : daChave?.verse,
      );
      if (!alvo) continue;
      favoritosLeitor.push({
        chave: `${alvo.bookId}:${alvo.chapter}:${alvo.verse}`,
        bookId: alvo.bookId,
        chapter: alvo.chapter,
        verse: alvo.verse,
        referencia: texto(valor.reference, 200).trim() || alvo.rotulo,
        criadoEm: texto(valor.createdAt, 40).trim() || null,
      });
    }
  }

  const anotacoesBrutas = desembrulhar(
    lerFatiaLeitor(storage, 'dalet_reader_notes_v1',
      ['dalet_reader_notes', 'dalet-reader-notes'], 'notes').dados,
  );
  const anotacoesLeitor: Retrato['anotacoesLeitor'] = [];
  if (objeto(anotacoesBrutas)) {
    for (const [chaveMapa, valor] of Object.entries(anotacoesBrutas)) {
      if (!objeto(valor)) continue;
      const corpo = texto(valor.text).trim();
      if (!corpo) continue;
      const chave = texto(valor.key, 60).trim() || chaveMapa;
      const alvo = alvoDeChave(chave);
      anotacoesLeitor.push({
        chave: alvo ? `${alvo.bookId}:${alvo.chapter}:${alvo.verse}` : chave,
        referencia: texto(valor.reference, 200).trim() || alvo?.rotulo || chave,
        texto: corpo,
        atualizadoEm: texto(valor.updatedAt, 40).trim() || null,
      });
    }
  }

  const destaquesBrutos = desembrulhar(
    lerFatiaLeitor(storage, 'dalet_reader_highlights_v1',
      ['dalet_reader_highlights', 'dalet-reader-highlights'], 'highlights').dados,
  );
  const destaquesLeitor = objeto(destaquesBrutos)
    ? Object.entries(destaquesBrutos)
        .filter(([, tom]) => typeof tom === 'string' && tom !== 'none')
        .map(([chave]) => chave)
        .filter((chave) => alvoDeChave(chave) !== null)
    : [];

  const historicoBruto = desembrulhar(
    lerFatiaLeitor(storage, 'dalet_reader_history_v1',
      ['dalet_reader_history', 'dalet-reader-history'], 'history').dados,
  );
  const historicoLeitor: Retrato['historicoLeitor'] = [];
  if (Array.isArray(historicoBruto)) {
    const vistos = new Set<string>();
    for (const valor of historicoBruto) {
      if (!objeto(valor)) continue;
      const livro = LIVRO_POR_ID.get(texto(valor.bookId, 20).trim());
      const capitulo = valor.chapter;
      if (!livro || typeof capitulo !== 'number' || !Number.isInteger(capitulo)) continue;
      if (capitulo < 1 || capitulo > livro.chapters) continue;
      const dedupe = `${livro.id}:${capitulo}`;
      if (vistos.has(dedupe)) continue;
      vistos.add(dedupe);
      const versiculo =
        typeof valor.verse === 'number' && Number.isInteger(valor.verse) && valor.verse >= 1
          ? valor.verse
          : null;
      historicoLeitor.push({
        bookId: livro.id,
        chapter: capitulo,
        verse: versiculo,
        edicao: valor.translationId === 'CVC' ? 'CVC' : 'ARC',
        referencia:
          texto(valor.reference, 200).trim() ||
          (versiculo ? `${livro.name} ${capitulo}:${versiculo}` : `${livro.name} ${capitulo}`),
        visitadoEm: texto(valor.visitedAt, 40).trim() || null,
      });
      if (historicoLeitor.length >= 30) break;
    }
  }

  const fatiaPosicao = lerFatiaLeitor(storage, 'dalet_reader_position_v1',
    ['dalet_reader_position', 'dalet-reader-position'], 'position');
  let posicaoLeitor: Retrato['posicaoLeitor'] = null;
  if (fatiaPosicao.encontrada && objeto(fatiaPosicao.dados)) {
    const dados = fatiaPosicao.dados;
    const livro = LIVRO_POR_ID.get(texto(dados.bookId, 20).trim());
    const capituloBruto = dados.chapter;
    if (livro && typeof capituloBruto === 'number' && Number.isInteger(capituloBruto)) {
      const capitulo = Math.min(Math.max(1, capituloBruto), livro.chapters);
      const versiculo =
        typeof dados.selectedVerseNumber === 'number' &&
        Number.isInteger(dados.selectedVerseNumber) &&
        dados.selectedVerseNumber >= 1
          ? dados.selectedVerseNumber
          : null;
      posicaoLeitor = {
        bookId: livro.id,
        chapter: capitulo,
        verse: versiculo,
        edicao: dados.translationId === 'CVC' ? 'CVC' : 'ARC',
        rotulo: versiculo
          ? `${livro.name} ${capitulo}:${versiculo}`
          : `${livro.name} ${capitulo}`,
        atualizadoEm: fatiaPosicao.envelopeAtualizadoEm,
      };
    }
  }

  const progressoBruto = lerJSON(storage, 'dalet_biblioteca_leitura_v1');
  const progressoBiblioteca: ProgressoLeitura[] = [];
  if (objeto(progressoBruto)) {
    for (const [itemId, valor] of Object.entries(progressoBruto)) {
      if (!objeto(valor)) continue;
      progressoBiblioteca.push({
        itemId,
        progresso:
          typeof valor.progresso === 'number' && Number.isFinite(valor.progresso)
            ? Math.min(1, Math.max(0, valor.progresso))
            : 0,
        favorito: valor.favorito === true,
        atualizadoEmMs:
          typeof valor.atualizadoEm === 'number' && Number.isFinite(valor.atualizadoEm)
            ? valor.atualizadoEm
            : 0,
      });
    }
  }

  const favComentariosBruto = lerJSON(storage, 'dalet_commentary_favorites_v1');
  const favoritosComentarios = Array.isArray(favComentariosBruto)
    ? [...new Set(favComentariosBruto.filter(
        (id): id is string => typeof id === 'string' && id.trim().length > 0,
      ))]
    : [];

  const favCascaBruto = lerJSON(storage, 'dalet-shell-favoritos-v1');
  const instrumentosValidos = new Set(DALET_HOME_INSTRUMENTS.map((i) => i.id));
  const favoritosCasca = Array.isArray(favCascaBruto)
    ? [...new Set(favCascaBruto.filter(
        (id): id is string => typeof id === 'string' && instrumentosValidos.has(id),
      ))]
    : [];

  const recentesBruto = lerJSON(storage, 'dalet-shell-recentes-v1');
  const recentesCasca: Retrato['recentesCasca'] = [];
  if (Array.isArray(recentesBruto)) {
    for (const valor of recentesBruto) {
      if (!objeto(valor)) continue;
      const item = {
        id: texto(valor.id, 200),
        titulo: texto(valor.title, 300),
        referencia: texto(valor.reference, 300),
        disciplina: texto(valor.discipline, 120),
        moduleId: texto(valor.moduleId, 60),
        rotuloTempo: texto(valor.timeLabel, 60),
      };
      if (!item.id || !item.titulo || !item.moduleId) continue;
      // Exemplo semeado não é histórico do usuário.
      const ehExemplo = INITIAL_RECENT_STUDIES.some(
        (exemplo) => exemplo.id === item.id && exemplo.title === item.titulo,
      );
      if (ehExemplo) continue;
      recentesCasca.push(item);
      if (recentesCasca.length >= 4) break;
    }
  }

  // Buscas recentes da busca universal: só o termo, sem data
  // guardada — a tela mostra "sem data registrada", nunca inventa.
  const buscasBruto = lerJSON(storage, 'dalet_busca_recentes_v1');
  const buscasRecentes: string[] = [];
  if (Array.isArray(buscasBruto)) {
    const vistosBusca = new Set<string>();
    for (const valor of buscasBruto) {
      if (typeof valor !== 'string') continue;
      const termo = valor.trim().replace(/\s+/g, ' ');
      if (termo.length < 2) continue;
      const chaveBusca = termo.toLowerCase();
      if (vistosBusca.has(chaveBusca)) continue;
      vistosBusca.add(chaveBusca);
      buscasRecentes.push(termo.slice(0, 200));
      if (buscasRecentes.length >= 8) break;
    }
  }

  const notasAntigasBruto = lerJSON(storage, 'dalet_study_notes_v1');
  const notasAntigas: Retrato['notasAntigas'] = [];
  if (Array.isArray(notasAntigasBruto)) {
    for (const valor of notasAntigasBruto) {
      if (!objeto(valor)) continue;
      const id = texto(valor.id, 200).trim();
      const titulo = texto(valor.title, 300).trim();
      const corpo = texto(valor.body).trim();
      if (!id || !titulo || !corpo) continue;
      notasAntigas.push({
        id,
        titulo,
        referencia: texto(valor.reference, 200).trim(),
        corpo,
        atualizadoEm: texto(valor.updatedAt, 40).trim() || null,
      });
    }
  }

  const estudosBruto = lerJSON(storage, 'dalet_assistant_saved_studies_v1');
  const estudosSalvos: Retrato['estudosSalvos'] = [];
  if (Array.isArray(estudosBruto)) {
    for (const valor of estudosBruto) {
      if (!objeto(valor)) continue;
      const id = texto(valor.id, 200).trim();
      const titulo = texto(valor.title, 300).trim();
      if (!id || !titulo) continue;
      estudosSalvos.push({
        id,
        titulo,
        referencia: texto(valor.reference, 200).trim(),
        atualizadoEm: texto(valor.updatedAt, 40).trim() || null,
      });
    }
  }

  const notasPorPrefixo: Retrato['notasPorPrefixo'] = [];
  for (const chave of storage.keys()) {
    if (chave.startsWith('dalet_commentary_notes:')) {
      const verbeteId = chave.slice('dalet_commentary_notes:'.length);
      const valor = lerJSON(storage, chave);
      if (!objeto(valor) || !texto(valor.noteText).trim()) continue;
      notasPorPrefixo.push({
        legadoId: `legado:comentario-nota:${verbeteId}`,
        origem: 'dalet_commentary_notes',
        titulo: verbeteId,
        corpo: texto(valor.noteText),
        atualizadoEm: texto(valor.updatedAt, 40).trim() || null,
        destinoModulo: 'biblioteca-biblica',
        alvo: null,
      });
    } else if (
      chave.startsWith('dalet_exegesis_notes:') ||
      chave.startsWith('dalet_hermeneutics_notes:') ||
      chave.startsWith('dalet_hermeneutics_board:')
    ) {
      const prefixo = chave.split(':')[0];
      const resto = chave.slice(prefixo.length + 1);
      const valor = lerJSON(storage, chave);
      const corpo = objeto(valor)
        ? Object.entries(valor)
            .filter(([, v]) => typeof v === 'string' && v.trim())
            .map(([k, v]) => `${k}: ${v as string}`)
            .join('\n')
        : Array.isArray(valor)
          ? JSON.stringify(valor)
          : '';
      if (!corpo.trim()) continue;
      notasPorPrefixo.push({
        legadoId: `legado:${prefixo}:${resto}`,
        origem: prefixo,
        titulo: resto,
        corpo,
        atualizadoEm: null,
        destinoModulo: 'notas-estudo',
        alvo: alvoDeChave(resto),
      });
    }
  }

  return {
    caderno,
    pastasCaderno: baseCaderno.pastas,
    etiquetasCaderno: baseCaderno.etiquetas,
    colecoesCaderno: baseCaderno.colecoes,
    favoritosLeitor,
    anotacoesLeitor,
    destaquesLeitor,
    historicoLeitor,
    posicaoLeitor,
    progressoBiblioteca,
    favoritosComentarios,
    favoritosCasca,
    buscasRecentes,
    recentesCasca,
    notasAntigas,
    estudosSalvos,
    notasPorPrefixo,
  };
}

/* ---------- montagem dos itens por submódulo ---------- */

function itemBase(
  parcial: Omit<
    MinhaBibliotecaItem,
    'armazenamento' | 'pasta' | 'etiquetas' | 'observacao' | 'colecoes'
  > &
    Partial<
      Pick<
        MinhaBibliotecaItem,
        'pasta' | 'etiquetas' | 'observacao' | 'colecoes'
      >
    >,
): MinhaBibliotecaItem {
  return {
    pasta: '',
    etiquetas: [],
    observacao: '',
    colecoes: [],
    ...parcial,
    armazenamento: 'neste-aparelho',
  };
}

/** Prefixo da etiqueta que liga um favorito a uma coleção temática. */
export const PREFIXO_ETIQUETA_COLECAO = 'colecao/';

/**
 * Organização guardada na entrada do Caderno: pasta, etiquetas
 * comuns, observação (o corpo da entrada `favorito`) e nomes das
 * coleções temáticas ligadas pela etiqueta `colecao/<slug>`.
 */
function organizacaoDeEntrada(
  entrada: CadernoEntrada,
  colecoes: CadernoColecao[],
): Pick<MinhaBibliotecaItem, 'pasta' | 'etiquetas' | 'observacao' | 'colecoes'> {
  const etiquetas: string[] = [];
  const nomesColecoes: string[] = [];
  for (const tag of entrada.tags) {
    if (tag.startsWith(PREFIXO_ETIQUETA_COLECAO)) {
      const registro = colecoes.find((c) => c.etiqueta === tag);
      nomesColecoes.push(
        registro?.nome ?? tag.slice(PREFIXO_ETIQUETA_COLECAO.length).replace(/-/g, ' '),
      );
    } else {
      etiquetas.push(tag);
    }
  }
  return {
    pasta: entrada.pasta,
    etiquetas,
    observacao: entrada.corpo.trim(),
    colecoes: nomesColecoes,
  };
}

/** Mais recente primeiro; sem data vai para o fim, na ordem da fonte. */
function ordenarPorData(itens: MinhaBibliotecaItem[]): MinhaBibliotecaItem[] {
  return [...itens].sort((a, b) => {
    const dataA = a.atualizadoEm ?? a.criadoEm;
    const dataB = b.atualizadoEm ?? b.criadoEm;
    if (dataA && dataB) return dataA < dataB ? 1 : dataA > dataB ? -1 : 0;
    if (dataA) return -1;
    if (dataB) return 1;
    return 0;
  });
}

/** Entrada migrada e depois editada no Caderno: a versão nova vale. */
function editadaNoCaderno(entrada: CadernoEntrada): boolean {
  return entrada.atualizadoEm !== (entrada.extra.legadoAtualizadoEm ?? entrada.atualizadoEm);
}

function destinoEntradaCaderno(
  entrada: CadernoEntrada,
): MinhaBibliotecaItem['destino'] {
  if (entrada.tipo === 'favorito') {
    const alvo =
      entrada.bookId && entrada.chapter && entrada.verse
        ? alvoVersiculo(entrada.bookId, entrada.chapter, entrada.verse)
        : null;
    if (alvo) {
      return {
        moduleId: 'leitura-biblica',
        destino: abrirVersiculo(alvo.bookId, alvo.chapter, alvo.verse),
      };
    }
    // Favorito de livro ou capítulo (Livros e capítulos): livro
    // real com capítulo válido abre o Leitor nesse capítulo
    // (versículo só quando houver); livro real sem capítulo abre
    // o capítulo 1. Capítulo fora do livro não vira navegação.
    const livroFavorito = entrada.bookId
      ? LIVRO_POR_ID.get(entrada.bookId.trim())
      : undefined;
    if (livroFavorito) {
      const capituloValido =
        entrada.chapter !== null &&
        Number.isInteger(entrada.chapter) &&
        entrada.chapter >= 1 &&
        entrada.chapter <= livroFavorito.chapters;
      if (capituloValido || entrada.chapter === null) {
        const versiculo =
          entrada.verse !== null &&
          Number.isInteger(entrada.verse) &&
          entrada.verse >= 1
            ? entrada.verse
            : undefined;
        return {
          moduleId: 'leitura-biblica',
          destino: abrirVersiculo(
            livroFavorito.id,
            capituloValido ? (entrada.chapter as number) : 1,
            versiculo,
          ),
        };
      }
    }
    if (entrada.extra.itemBiblioteca) {
      return {
        moduleId: 'biblioteca-biblica',
        destino: abrirItemBiblioteca(entrada.extra.itemBiblioteca),
      };
    }
    if (entrada.origem === 'dalet_commentary_favorites_v1') {
      return { moduleId: 'biblioteca-biblica', destino: abrirComentarios() };
    }
    if (entrada.extra.ferramenta) {
      const instrumento = DALET_HOME_INSTRUMENTS.find(
        (i) => i.id === entrada.extra.ferramenta,
      );
      if (instrumento) return { moduleId: instrumento.moduleId };
    }
  }
  return { moduleId: 'notas-estudo', destino: abrirNota(entrada.id) };
}

function itemEntradaCaderno(
  entrada: CadernoEntrada,
  submodulo: 'favoritos' | 'anotacoes',
  colecoes: CadernoColecao[] = [],
): MinhaBibliotecaItem {
  const rotuloTipo = CADERNO_TIPO_LABELS[entrada.tipo];
  const apoio = trecho(entrada.corpo);
  return itemBase({
    id: `${submodulo}:caderno:${entrada.id}`,
    submodulo,
    tipo: 'entrada-caderno',
    titulo: entrada.titulo,
    subtitulo: entrada.referencia
      ? `${entrada.referencia} · ${apoio || rotuloTipo}`
      : apoio || rotuloTipo,
    referencia: entrada.referencia || null,
    origem: entrada.origem === 'caderno' ? CADERNO_STORAGE_KEY : entrada.origem,
    favorito: entrada.tipo === 'favorito',
    fixado: entrada.fixado,
    progresso: null,
    criadoEm: entrada.criadoEm || null,
    atualizadoEm: entrada.atualizadoEm || null,
    destino: destinoEntradaCaderno(entrada),
    ...(submodulo === 'favoritos'
      ? organizacaoDeEntrada(entrada, colecoes)
      : {}),
  });
}

interface ItemLegado {
  legadoId: string;
  item: MinhaBibliotecaItem;
}

/**
 * Junta legado + Caderno sem duplicar: entrada migrada não editada
 * some em favor do item legado (destino mais exato); entrada
 * migrada editada no Caderno substitui o item legado.
 */
function juntarComCaderno(
  legados: ItemLegado[],
  entradasTodas: CadernoEntrada[],
  submodulo: 'favoritos' | 'anotacoes',
): MinhaBibliotecaItem[] {
  const entradas = entradasTodas.filter((entrada) => !entrada.excluidoEm);
  const legadoPorId = new Map(legados.map((l) => [l.legadoId, l.item]));
  const itens: MinhaBibliotecaItem[] = [];
  const legadosSubstituidos = new Set<string>();
  for (const entrada of entradas) {
    if (legadoPorId.has(entrada.id) && !editadaNoCaderno(entrada)) continue;
    if (legadoPorId.has(entrada.id)) legadosSubstituidos.add(entrada.id);
    itens.push(itemEntradaCaderno(entrada, submodulo));
  }
  for (const legado of legados) {
    if (!legadosSubstituidos.has(legado.legadoId)) itens.push(legado.item);
  }
  return itens;
}

function montarFavoritos(r: Retrato): MinhaBibliotecaItem[] {
  const legados: ItemLegado[] = [];

  for (const favorito of r.favoritosLeitor) {
    legados.push({
      legadoId: `legado:favorito:${favorito.chave}`,
      item: itemBase({
        id: `favoritos:versiculo:${favorito.chave}`,
        submodulo: 'favoritos',
        tipo: 'versiculo',
        titulo: favorito.referencia,
        subtitulo: 'Versículo favorito neste aparelho',
        referencia: favorito.referencia,
        origem: 'dalet_reader_favorites_v1',
        favorito: true,
        fixado: false,
        progresso: null,
        criadoEm: favorito.criadoEm,
        atualizadoEm: favorito.criadoEm,
        destino: {
          moduleId: 'leitura-biblica',
          destino: abrirVersiculo(favorito.bookId, favorito.chapter, favorito.verse),
        },
      }),
    });
  }

  for (const leitura of r.progressoBiblioteca.filter((p) => p.favorito)) {
    legados.push({
      legadoId: `legado:biblioteca-favorito:${leitura.itemId}`,
      item: itemBase({
        id: `favoritos:leitura:${leitura.itemId}`,
        submodulo: 'favoritos',
        tipo: 'leitura',
        titulo: tituloDeItemBiblioteca(leitura.itemId),
        subtitulo: 'Leitura favorita da Biblioteca neste aparelho',
        referencia: null,
        origem: 'dalet_biblioteca_leitura_v1',
        favorito: true,
        fixado: false,
        progresso: leitura.progresso > 0 ? leitura.progresso : null,
        criadoEm: null,
        atualizadoEm: isoDeMs(leitura.atualizadoEmMs),
        destino: {
          moduleId: 'biblioteca-biblica',
          destino: abrirItemBiblioteca(leitura.itemId),
        },
      }),
    });
  }

  for (const verbeteId of r.favoritosComentarios) {
    legados.push({
      legadoId: `legado:comentario-favorito:${verbeteId}`,
      item: itemBase({
        id: `favoritos:comentario:${verbeteId}`,
        submodulo: 'favoritos',
        tipo: 'comentario',
        titulo: verbeteId,
        subtitulo: 'Comentário favorito neste aparelho',
        referencia: null,
        origem: 'dalet_commentary_favorites_v1',
        favorito: true,
        fixado: false,
        progresso: null,
        criadoEm: null,
        atualizadoEm: null,
        destino: { moduleId: 'biblioteca-biblica', destino: abrirComentarios() },
      }),
    });
  }

  for (const instrumentoId of r.favoritosCasca) {
    const instrumento = DALET_HOME_INSTRUMENTS.find((i) => i.id === instrumentoId);
    if (!instrumento) continue;
    legados.push({
      legadoId: `legado:ferramenta:${instrumento.id}`,
      item: itemBase({
        id: `favoritos:ferramenta:${instrumento.id}`,
        submodulo: 'favoritos',
        tipo: 'ferramenta',
        titulo: instrumento.title,
        subtitulo: `${instrumento.discipline} · ferramenta favorita neste aparelho`,
        referencia: null,
        origem: 'dalet-shell-favoritos-v1',
        favorito: true,
        fixado: false,
        progresso: null,
        criadoEm: null,
        atualizadoEm: null,
        destino: { moduleId: instrumento.moduleId },
      }),
    });
  }

  // Junção do lote 2: o item da fonte real (versículo, leitura,
  // comentário, ferramenta) manda no título e no destino exato; a
  // entrada `favorito` do Caderno entra só com a organização
  // (pasta, etiquetas, observação, coleções) e o fixado — inclusive
  // se estiver na lixeira, porque remover o favorito preserva a
  // organização para quando ele voltar, sem perder dado. Entrada
  // do Caderno sem fonte correspondente (favorito criado direto no
  // Caderno) aparece como item próprio, fora da lixeira.
  const entradasFavorito = r.caderno.filter(
    (entrada) => entrada.tipo === 'favorito',
  );
  const entradaPorLegado = new Map(entradasFavorito.map((e) => [e.id, e]));
  const itens: MinhaBibliotecaItem[] = legados.map((legado) => {
    const entrada = entradaPorLegado.get(legado.legadoId);
    if (!entrada) return legado.item;
    return {
      ...legado.item,
      fixado: entrada.fixado,
      ...organizacaoDeEntrada(entrada, r.colecoesCaderno),
    };
  });
  const legadosIds = new Set(legados.map((l) => l.legadoId));
  for (const entrada of entradasFavorito) {
    if (entrada.excluidoEm || legadosIds.has(entrada.id)) continue;
    itens.push(itemEntradaCaderno(entrada, 'favoritos', r.colecoesCaderno));
  }

  return ordenarPorData(itens);
}

function montarAnotacoes(r: Retrato): MinhaBibliotecaItem[] {
  const legados: ItemLegado[] = [];

  for (const nota of r.notasAntigas) {
    legados.push({
      legadoId: `legado:nota:${nota.id}`,
      item: itemBase({
        id: `anotacoes:nota-antiga:${nota.id}`,
        submodulo: 'anotacoes',
        tipo: 'entrada-caderno',
        titulo: nota.titulo,
        subtitulo: nota.referencia
          ? `${nota.referencia} · ${trecho(nota.corpo)}`
          : trecho(nota.corpo),
        referencia: nota.referencia || null,
        origem: 'dalet_study_notes_v1',
        favorito: false,
        fixado: false,
        progresso: null,
        criadoEm: null,
        atualizadoEm: nota.atualizadoEm,
        destino: { moduleId: 'notas-estudo', destino: abrirNota(nota.id) },
      }),
    });
  }

  for (const anotacao of r.anotacoesLeitor) {
    const alvo = alvoDeChave(anotacao.chave);
    legados.push({
      legadoId: `legado:versiculo:${anotacao.chave}`,
      item: itemBase({
        id: `anotacoes:versiculo:${anotacao.chave}`,
        submodulo: 'anotacoes',
        tipo: 'versiculo',
        titulo: anotacao.referencia,
        subtitulo: trecho(anotacao.texto),
        referencia: anotacao.referencia,
        origem: 'dalet_reader_notes_v1',
        favorito: false,
        fixado: false,
        progresso: null,
        criadoEm: null,
        atualizadoEm: anotacao.atualizadoEm,
        destino: alvo
          ? {
              moduleId: 'leitura-biblica',
              destino: abrirVersiculo(alvo.bookId, alvo.chapter, alvo.verse),
            }
          : { moduleId: 'leitura-biblica' },
      }),
    });
  }

  for (const chave of r.destaquesLeitor) {
    const alvo = alvoDeChave(chave);
    if (!alvo) continue;
    legados.push({
      legadoId: `legado:destaque:${chave}`,
      item: itemBase({
        id: `anotacoes:destaque:${chave}`,
        submodulo: 'anotacoes',
        tipo: 'versiculo',
        titulo: alvo.rotulo,
        subtitulo: 'Versículo destacado neste aparelho',
        referencia: alvo.rotulo,
        origem: 'dalet_reader_highlights_v1',
        favorito: false,
        fixado: false,
        progresso: null,
        criadoEm: null,
        atualizadoEm: null,
        destino: {
          moduleId: 'leitura-biblica',
          destino: abrirVersiculo(alvo.bookId, alvo.chapter, alvo.verse),
        },
      }),
    });
  }

  for (const nota of r.notasPorPrefixo) {
    legados.push({
      legadoId: nota.legadoId,
      item: itemBase({
        id: `anotacoes:legado:${nota.legadoId}`,
        submodulo: 'anotacoes',
        tipo: nota.destinoModulo === 'biblioteca-biblica' ? 'comentario' : 'entrada-caderno',
        titulo: nota.titulo,
        subtitulo: trecho(nota.corpo),
        referencia: nota.alvo?.rotulo ?? null,
        origem: nota.origem,
        favorito: false,
        fixado: false,
        progresso: null,
        criadoEm: null,
        atualizadoEm: nota.atualizadoEm,
        destino: nota.alvo
          ? {
              moduleId: 'leitura-biblica',
              destino: abrirVersiculo(nota.alvo.bookId, nota.alvo.chapter, nota.alvo.verse),
            }
          : { moduleId: nota.destinoModulo, destino: abrirComentarios() },
      }),
    });
  }

  for (const estudo of r.estudosSalvos) {
    legados.push({
      legadoId: `legado:estudo:${estudo.id}`,
      item: itemBase({
        id: `anotacoes:estudo-salvo:${estudo.id}`,
        submodulo: 'anotacoes',
        tipo: 'entrada-caderno',
        titulo: estudo.titulo,
        subtitulo: estudo.referencia
          ? `${estudo.referencia} · estudo salvo da IA · não revisada`
          : 'Estudo salvo da IA neste aparelho · não revisada',
        referencia: estudo.referencia || null,
        origem: 'dalet_assistant_saved_studies_v1',
        favorito: false,
        fixado: false,
        progresso: null,
        criadoEm: null,
        atualizadoEm: estudo.atualizadoEm,
        destino: {
          moduleId: 'assistente-investigacao',
          destino: abrirEstudoSalvo(estudo.id),
        },
      }),
    });
  }

  const itens = juntarComCaderno(
    legados,
    r.caderno.filter((entrada) => entrada.tipo !== 'favorito'),
    'anotacoes',
  );
  return ordenarPorData(itens).sort((a, b) =>
    a.fixado === b.fixado ? 0 : a.fixado ? -1 : 1,
  );
}

function montarMinhaLeitura(r: Retrato): MinhaBibliotecaItem[] {
  const itens: MinhaBibliotecaItem[] = [];

  for (const leitura of r.progressoBiblioteca.filter((p) => p.progresso > 0)) {
    const concluida = leitura.progresso >= 0.98;
    itens.push(
      itemBase({
        id: `minha-leitura:leitura:${leitura.itemId}`,
        submodulo: 'minha-leitura',
        tipo: 'leitura',
        titulo: tituloDeItemBiblioteca(leitura.itemId),
        subtitulo: concluida
          ? 'Leitura concluída neste aparelho'
          : `${Math.round(leitura.progresso * 100)}% lido neste aparelho`,
        referencia: null,
        origem: 'dalet_biblioteca_leitura_v1',
        favorito: leitura.favorito,
        fixado: false,
        progresso: leitura.progresso,
        criadoEm: null,
        atualizadoEm: isoDeMs(leitura.atualizadoEmMs),
        destino: {
          moduleId: 'biblioteca-biblica',
          destino: abrirItemBiblioteca(leitura.itemId),
        },
      }),
    );
  }

  if (r.posicaoLeitor) {
    const posicao = r.posicaoLeitor;
    itens.push(
      itemBase({
        id: 'minha-leitura:posicao-leitor',
        submodulo: 'minha-leitura',
        tipo: 'passagem',
        titulo: posicao.rotulo,
        subtitulo: 'Onde você parou no Leitor, neste aparelho',
        referencia: posicao.rotulo,
        origem: 'dalet_reader_position_v1',
        favorito: false,
        fixado: false,
        // Sem progresso de leitura da Bíblia medido: não inventar.
        progresso: null,
        criadoEm: null,
        atualizadoEm: posicao.atualizadoEm,
        destino: {
          moduleId: 'leitura-biblica',
          destino: abrirVersiculo(
            posicao.bookId,
            posicao.chapter,
            posicao.verse ?? undefined,
            posicao.edicao,
          ),
        },
      }),
    );
  }

  return ordenarPorData(itens);
}

function montarHistorico(r: Retrato): MinhaBibliotecaItem[] {
  const itens: MinhaBibliotecaItem[] = [];

  for (const passagem of r.historicoLeitor) {
    itens.push(
      itemBase({
        id: `historico:passagem:${passagem.bookId}:${passagem.chapter}`,
        submodulo: 'historico',
        tipo: 'passagem',
        titulo: passagem.referencia,
        subtitulo: `Passagem recente · ${passagem.edicao} · neste aparelho`,
        referencia: passagem.referencia,
        origem: 'dalet_reader_history_v1',
        favorito: false,
        fixado: false,
        progresso: null,
        criadoEm: null,
        atualizadoEm: passagem.visitadoEm,
        destino: {
          moduleId: 'leitura-biblica',
          destino: abrirVersiculo(
            passagem.bookId,
            passagem.chapter,
            passagem.verse ?? undefined,
            passagem.edicao,
          ),
        },
      }),
    );
  }

  const leiturasRecentes = r.progressoBiblioteca
    .filter((p) => p.atualizadoEmMs > 0)
    .sort((a, b) => b.atualizadoEmMs - a.atualizadoEmMs)
    .slice(0, 12);
  for (const leitura of leiturasRecentes) {
    itens.push(
      itemBase({
        id: `historico:leitura:${leitura.itemId}`,
        submodulo: 'historico',
        tipo: 'leitura',
        titulo: tituloDeItemBiblioteca(leitura.itemId),
        subtitulo: `${Math.round(leitura.progresso * 100)}% lido · leitura recente neste aparelho`,
        referencia: null,
        origem: 'dalet_biblioteca_leitura_v1',
        favorito: leitura.favorito,
        fixado: false,
        progresso: leitura.progresso > 0 ? leitura.progresso : null,
        criadoEm: null,
        atualizadoEm: isoDeMs(leitura.atualizadoEmMs),
        destino: {
          moduleId: 'biblioteca-biblica',
          destino: abrirItemBiblioteca(leitura.itemId),
        },
      }),
    );
  }

  for (const recente of r.recentesCasca) {
    itens.push(
      itemBase({
        id: `historico:modulo:${recente.id}`,
        submodulo: 'historico',
        tipo: 'modulo',
        titulo: recente.titulo,
        subtitulo: [recente.referencia, recente.rotuloTempo]
          .filter(Boolean)
          .join(' · '),
        referencia: null,
        origem: 'dalet-shell-recentes-v1',
        favorito: false,
        fixado: false,
        progresso: null,
        criadoEm: null,
        atualizadoEm: null,
        destino: { moduleId: recente.moduleId as DaletModuleId },
      }),
    );
  }

  for (const termo of r.buscasRecentes) {
    itens.push(
      itemBase({
        id: `historico:busca:${termo}`,
        submodulo: 'historico',
        tipo: 'busca',
        titulo: termo,
        subtitulo: 'Busca recente · sem data registrada · neste aparelho',
        referencia: null,
        origem: 'dalet_busca_recentes_v1',
        favorito: false,
        fixado: false,
        progresso: null,
        criadoEm: null,
        atualizadoEm: null,
        destino: {
          moduleId: 'pesquisa-avancada',
          destino: abrirBusca(termo),
        },
      }),
    );
  }

  return ordenarPorData(itens);
}

/* ---------- adaptadores públicos (somente leitura) ---------- */

/** Favoritos unificados: versículos, leituras, comentários, ferramentas e Caderno. */
export function lerFavoritosMinhaBiblioteca(
  storage: MinhaBibliotecaArmazenamentoLeitura,
): MinhaBibliotecaItem[] {
  return montarFavoritos(retrato(storage));
}

/** Anotações unificadas: Caderno novo + legados ainda não migrados, sem duplicar. */
export function lerAnotacoesMinhaBiblioteca(
  storage: MinhaBibliotecaArmazenamentoLeitura,
): MinhaBibliotecaItem[] {
  return montarAnotacoes(retrato(storage));
}

/** Minha leitura: leituras da Biblioteca com progresso + posição do Leitor. */
export function lerMinhaLeituraMinhaBiblioteca(
  storage: MinhaBibliotecaArmazenamentoLeitura,
): MinhaBibliotecaItem[] {
  return montarMinhaLeitura(retrato(storage));
}

/** Histórico unificado: passagens, leituras, buscas e módulos recentes reais. */
export function lerHistoricoMinhaBiblioteca(
  storage: MinhaBibliotecaArmazenamentoLeitura,
): MinhaBibliotecaItem[] {
  return montarHistorico(retrato(storage));
}

/**
 * Leitura unificada dos quatro submódulos num retrato só das bases
 * (preferir esta quando a tela precisa de mais de um submódulo).
 */
export function lerMinhaBiblioteca(
  storage: MinhaBibliotecaArmazenamentoLeitura,
): MinhaBibliotecaLeitura {
  const r = retrato(storage);
  const favoritos = montarFavoritos(r);
  const anotacoes = montarAnotacoes(r);
  const minhaLeitura = montarMinhaLeitura(r);
  const historico = montarHistorico(r);
  return {
    favoritos,
    anotacoes,
    minhaLeitura,
    historico,
    totais: {
      favoritos: favoritos.length,
      anotacoes: anotacoes.length,
      'minha-leitura': minhaLeitura.length,
      historico: historico.length,
    },
    armazenamento: 'neste-aparelho',
  };
}

/** Organização existente no Caderno, para filtros e seletores da tela. */
export interface OrganizacaoFavoritos {
  pastas: string[];
  /** Etiquetas comuns (sem as de coleção `colecao/<slug>`). */
  etiquetas: string[];
  /** Coleções temáticas de favoritos (registros do Caderno). */
  colecoes: CadernoColecao[];
}

export function lerOrganizacaoFavoritos(
  storage: MinhaBibliotecaArmazenamentoLeitura,
): OrganizacaoFavoritos {
  const r = retrato(storage);
  const pastas = new Set(r.pastasCaderno);
  const etiquetas = new Set(
    r.etiquetasCaderno.filter((t) => !t.startsWith(PREFIXO_ETIQUETA_COLECAO)),
  );
  for (const entrada of r.caderno) {
    if (entrada.excluidoEm) continue;
    if (entrada.pasta) pastas.add(entrada.pasta);
    for (const tag of entrada.tags) {
      if (!tag.startsWith(PREFIXO_ETIQUETA_COLECAO)) etiquetas.add(tag);
    }
  }
  return {
    pastas: [...pastas].sort((a, b) => a.localeCompare(b, 'pt-BR')),
    etiquetas: [...etiquetas].sort((a, b) => a.localeCompare(b, 'pt-BR')),
    colecoes: r.colecoesCaderno.filter((c) => c.tipo === 'favorito'),
  };
}
