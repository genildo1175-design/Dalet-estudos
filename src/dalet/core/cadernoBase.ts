/**
 * Caderno de Anotações reformulado — base única (17 dez 2026).
 *
 * Antes, o que o usuário escrevia e marcava morava espalhado:
 * notas do caderno (`dalet_study_notes_v1`), anotações/destaques/
 * favoritos do Leitor (`dalet_reader_*_v1`), anotações e favoritos
 * de comentários (`dalet_commentary_*`), notas de exegese e
 * hermenêutica (`dalet_exegesis_notes:*`, `dalet_hermeneutics_*:*`),
 * estudos salvos do Assistente (`dalet_assistant_saved_studies_v1`)
 * e favoritos da Biblioteca (`dalet_biblioteca_leitura_v1`).
 *
 * Agora existe UMA base, `dalet_caderno_v1`, neste aparelho, que
 * alimenta o Modo Simples (o essencial), o Modo Estudo (o avançado
 * sobre a mesma base), a faixa de anotações do capítulo no Leitor
 * e o painel do Workspace. A migração é idempotente: copia o que
 * já existia com identificador determinístico, NUNCA apaga nem
 * altera as chaves antigas (dado antigo preservado) e rodar de
 * novo não duplica. Excluir de vez um item migrado grava um
 * "túmulo" para a migração não ressuscitá-lo.
 *
 * Puro de propósito (sem React, sem importar outras zonas): o
 * armazenamento entra por parâmetro, o que permite a prova em
 * `scripts/check-caderno.ts` rodar fora do navegador.
 */

export const CADERNO_STORAGE_KEY = 'dalet_caderno_v1';

export type CadernoTipo =
  | 'anotacao'
  | 'destaque'
  | 'favorito'
  | 'devocional'
  | 'oracao'
  | 'culto'
  | 'gratidao'
  | 'memorizacao'
  | 'projeto'
  | 'esboco'
  | 'modelo'
  | 'palavra'
  | 'citacao'
  | 'bibliografia'
  | 'evento'
  | 'quadro';

export const CADERNO_TIPOS: readonly CadernoTipo[] = [
  'anotacao', 'destaque', 'favorito', 'devocional', 'oracao', 'culto',
  'gratidao', 'memorizacao', 'projeto', 'esboco', 'modelo', 'palavra',
  'citacao', 'bibliografia', 'evento', 'quadro',
];

export const CADERNO_TIPO_LABELS: Record<CadernoTipo, string> = {
  anotacao: 'Anotação',
  destaque: 'Destaque',
  favorito: 'Favorito',
  devocional: 'Devocional',
  oracao: 'Pedido de oração',
  culto: 'Anotação do culto',
  gratidao: 'Gratidão',
  memorizacao: 'Memorização',
  projeto: 'Projeto',
  esboco: 'Esboço exegético',
  modelo: 'Modelo',
  palavra: 'Ficha de palavra',
  citacao: 'Citação',
  bibliografia: 'Bibliografia',
  evento: 'Linha do tempo',
  quadro: 'Quadro / mapa mental',
};

/** Rótulo visível do modelo (a chave interna não tem acento). */
export const CADERNO_MODELO_LABELS: Record<string, string> = {
  devocional: 'devocional',
  esboco: 'esboço exegético',
  sermao: 'sermão',
  aula: 'aula',
  celula: 'célula',
  artigo: 'artigo',
};

export function rotuloModelo(nome: string): string {
  return CADERNO_MODELO_LABELS[nome] ?? nome;
}

/** Tipos do essencial (Modo Simples); o Estudo abre todos. */
export const CADERNO_TIPOS_SIMPLES: readonly CadernoTipo[] = [
  'anotacao', 'destaque', 'favorito', 'devocional', 'oracao', 'culto',
  'gratidao', 'memorizacao',
];

export interface CadernoTarefa { texto: string; feita: boolean }
/** Tabela dentro da anotação (Modo Estudo): linhas de células de texto. */
export interface CadernoTabela { id: string; titulo: string; linhas: string[][] }
/** Desenho livre guardado leve (imagem embutida, com limite declarado). */
export interface CadernoDesenho { id: string; dados: string; criadoEm: string }

/** Limites declarados do desenho: até 3 por anotação, cada imagem
 *  embutida até ~260 KB; acima disso a tela recusa avisando. */
export const CADERNO_DESENHOS_MAX = 3;
export const CADERNO_DESENHO_MAX_CHARS = 350_000;
export const CADERNO_TABELAS_MAX = 10;
export const CADERNO_TABELA_LINHAS_MAX = 30;
export const CADERNO_TABELA_COLUNAS_MAX = 8;
export interface CadernoAnexo { nome: string; tipo: string; tamanho: number; dados: string }
export interface CadernoVersao { em: string; titulo: string; corpo: string }
export interface CadernoNo { id: string; texto: string; paiId: string | null }

export interface CadernoEntrada {
  id: string;
  tipo: CadernoTipo;
  titulo: string;
  corpo: string;
  /** Referência legível, ex.: "Romanos 8:28". */
  referencia: string;
  bookId: string | null;
  chapter: number | null;
  verse: number | null;
  /** Etiquetas, com árvore por barra: "fé/promessas". */
  tags: string[];
  pasta: string;
  projetoId: string | null;
  fixado: boolean;
  criadoEm: string;
  atualizadoEm: string;
  /** Lixeira: preenchido = excluído, restaurável. */
  excluidoEm: string | null;
  /** De onde veio: 'caderno' ou a chave antiga migrada. */
  origem: string;
  /** Campos do tipo: fonte, strong, modelo, dataEvento,
   *  respondidoEm, lembreteEm, frente, verso, cor, palavra… */
  extra: Record<string, string>;
  tarefas: CadernoTarefa[];
  /** Ligações para outras entradas (ida); a volta é calculada. */
  ligacoes: string[];
  anexos: CadernoAnexo[];
  versoes: CadernoVersao[];
  nos: CadernoNo[];
  tabelas: CadernoTabela[];
  desenhos: CadernoDesenho[];
}

export interface CadernoColecao {
  id: string;
  nome: string;
  tipo: CadernoTipo | '';
  etiqueta: string;
  termo: string;
}

export interface CadernoBase {
  versao: 1;
  entradas: CadernoEntrada[];
  pastas: string[];
  /** Etiquetas criadas mesmo sem anotação ainda (Simples e Estudo). */
  etiquetas: string[];
  colecoes: CadernoColecao[];
  /** Ids migrados apagados de vez: a migração não os recria. */
  tumulosLegado: string[];
  migradoEm: string | null;
}

export interface CadernoStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  keys(): string[];
}

export function cadernoStorageDoAparelho(): CadernoStorage | null {
  if (typeof window === 'undefined') return null;
  try {
    const ls = window.localStorage;
    return {
      getItem: (k) => ls.getItem(k),
      setItem: (k, v) => ls.setItem(k, v),
      keys: () => Array.from({ length: ls.length }, (_, i) => ls.key(i) ?? '').filter(Boolean),
    };
  } catch {
    return null;
  }
}

const MAX_ENTRADAS = 5000;
const MAX_VERSOES = 20;

function objeto(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}
function texto(v: unknown, max = 20000): string {
  return typeof v === 'string' ? v.slice(0, max) : '';
}
function inteiroPositivo(v: unknown): number | null {
  return typeof v === 'number' && Number.isInteger(v) && v >= 1 ? v : null;
}

export function sanearEntrada(raw: unknown): CadernoEntrada | null {
  if (!objeto(raw)) return null;
  const id = texto(raw.id, 200).trim();
  if (!id) return null;
  const tipo = CADERNO_TIPOS.includes(raw.tipo as CadernoTipo)
    ? (raw.tipo as CadernoTipo)
    : 'anotacao';
  const agora = new Date().toISOString();
  const extra: Record<string, string> = {};
  if (objeto(raw.extra)) {
    for (const [k, v] of Object.entries(raw.extra)) {
      if (typeof v === 'string') extra[k.slice(0, 60)] = v.slice(0, 2000);
    }
  }
  const tags = Array.isArray(raw.tags)
    ? [...new Set(raw.tags.filter((t): t is string => typeof t === 'string')
        .map((t) => t.trim()).filter(Boolean))].slice(0, 30)
    : [];
  return {
    id,
    tipo,
    titulo: texto(raw.titulo, 300).trim() || CADERNO_TIPO_LABELS[tipo],
    corpo: texto(raw.corpo),
    referencia: texto(raw.referencia, 200).trim(),
    bookId: texto(raw.bookId, 20).trim() || null,
    chapter: inteiroPositivo(raw.chapter),
    verse: inteiroPositivo(raw.verse),
    tags,
    pasta: texto(raw.pasta, 120).trim(),
    projetoId: texto(raw.projetoId, 200).trim() || null,
    fixado: raw.fixado === true,
    criadoEm: texto(raw.criadoEm, 40) || agora,
    atualizadoEm: texto(raw.atualizadoEm, 40) || texto(raw.criadoEm, 40) || agora,
    excluidoEm: texto(raw.excluidoEm, 40) || null,
    origem: texto(raw.origem, 120) || 'caderno',
    extra,
    tarefas: Array.isArray(raw.tarefas)
      ? raw.tarefas.filter(objeto).map((t) => ({
          texto: texto(t.texto, 500), feita: t.feita === true,
        })).filter((t) => t.texto).slice(0, 200)
      : [],
    ligacoes: Array.isArray(raw.ligacoes)
      ? [...new Set(raw.ligacoes.filter((l): l is string => typeof l === 'string'))].slice(0, 100)
      : [],
    anexos: Array.isArray(raw.anexos)
      ? raw.anexos.filter(objeto).map((a) => ({
          nome: texto(a.nome, 200), tipo: texto(a.tipo, 100),
          tamanho: typeof a.tamanho === 'number' ? a.tamanho : 0,
          dados: texto(a.dados, 1500000),
        })).filter((a) => a.nome && a.dados.startsWith('data:')).slice(0, 10)
      : [],
    versoes: Array.isArray(raw.versoes)
      ? raw.versoes.filter(objeto).map((v) => ({
          em: texto(v.em, 40), titulo: texto(v.titulo, 300), corpo: texto(v.corpo),
        })).slice(0, MAX_VERSOES)
      : [],
    nos: Array.isArray(raw.nos)
      ? raw.nos.filter(objeto).map((n) => ({
          id: texto(n.id, 100), texto: texto(n.texto, 500),
          paiId: texto(n.paiId, 100) || null,
        })).filter((n) => n.id && n.texto).slice(0, 300)
      : [],
    tabelas: Array.isArray(raw.tabelas)
      ? raw.tabelas.filter(objeto).map((t) => {
          const linhasBrutas = Array.isArray(t.linhas) ? t.linhas : [];
          const linhas = linhasBrutas
            .filter((l): l is unknown[] => Array.isArray(l))
            .map((l) => l.map((c) => texto(c, 500)).slice(0, CADERNO_TABELA_COLUNAS_MAX))
            .slice(0, CADERNO_TABELA_LINHAS_MAX);
          const colunas = Math.max(1, ...linhas.map((l) => l.length));
          return {
            id: texto(t.id, 100),
            titulo: texto(t.titulo, 200).trim(),
            linhas: (linhas.length ? linhas : [['']]).map((l) =>
              [...l, ...Array(Math.max(0, colunas - l.length)).fill('')]),
          };
        }).filter((t) => t.id).slice(0, CADERNO_TABELAS_MAX)
      : [],
    desenhos: Array.isArray(raw.desenhos)
      ? raw.desenhos.filter(objeto).map((d) => ({
          id: texto(d.id, 100),
          dados: texto(d.dados, CADERNO_DESENHO_MAX_CHARS),
          criadoEm: texto(d.criadoEm, 40),
        })).filter((d) => d.id && d.dados.startsWith('data:image/') &&
          d.dados.length <= CADERNO_DESENHO_MAX_CHARS)
        .slice(0, CADERNO_DESENHOS_MAX)
      : [],
  };
}

export function baseVazia(): CadernoBase {
  return {
    versao: 1, entradas: [], pastas: [], etiquetas: [], colecoes: [],
    tumulosLegado: [], migradoEm: null,
  };
}

export function sanearBase(raw: unknown): CadernoBase {
  if (!objeto(raw)) return baseVazia();
  const entradas = Array.isArray(raw.entradas)
    ? raw.entradas.map(sanearEntrada).filter((e): e is CadernoEntrada => e !== null)
    : [];
  const vistos = new Set<string>();
  return {
    versao: 1,
    entradas: entradas.filter((e) => !vistos.has(e.id) && vistos.add(e.id)).slice(0, MAX_ENTRADAS),
    pastas: Array.isArray(raw.pastas)
      ? [...new Set(raw.pastas.filter((p): p is string => typeof p === 'string')
          .map((p) => p.trim()).filter(Boolean))].slice(0, 100)
      : [],
    etiquetas: Array.isArray(raw.etiquetas)
      ? [...new Set(raw.etiquetas.filter((t): t is string => typeof t === 'string')
          .map((t) => t.trim()).filter(Boolean))].slice(0, 200)
      : [],
    colecoes: Array.isArray(raw.colecoes)
      ? raw.colecoes.filter(objeto).map((c) => ({
          id: texto(c.id, 100), nome: texto(c.nome, 120).trim(),
          tipo: CADERNO_TIPOS.includes(c.tipo as CadernoTipo) ? (c.tipo as CadernoTipo) : '' as const,
          etiqueta: texto(c.etiqueta, 120).trim(), termo: texto(c.termo, 200).trim(),
        })).filter((c) => c.id && c.nome).slice(0, 50)
      : [],
    tumulosLegado: Array.isArray(raw.tumulosLegado)
      ? [...new Set(raw.tumulosLegado.filter((t): t is string => typeof t === 'string'))].slice(0, 5000)
      : [],
    migradoEm: texto(raw.migradoEm, 40) || null,
  };
}

function lerJSON(storage: CadernoStorage, key: string): unknown {
  try {
    const raw = storage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/** Desembrulha o envelope versionado do Leitor ({version, data}). */
function desembrulhar(raw: unknown): unknown {
  return objeto(raw) && 'version' in raw && 'data' in raw ? raw.data : raw;
}

function entradaMigrada(parcial: Partial<CadernoEntrada> & { id: string; tipo: CadernoTipo; origem: string }): CadernoEntrada {
  const agora = new Date().toISOString();
  return sanearEntrada({
    titulo: '', corpo: '', referencia: '', bookId: null, chapter: null,
    verse: null, tags: [], pasta: '', projetoId: null, fixado: false,
    criadoEm: agora, atualizadoEm: agora, excluidoEm: null, extra: {},
    tarefas: [], ligacoes: [], anexos: [], versoes: [], nos: [], tabelas: [], desenhos: [],
    ...parcial,
  })!;
}

function chaveVersiculo(key: string): { bookId: string; chapter: number; verse: number } | null {
  const p = key.split(':');
  if (p.length !== 3) return null;
  const chapter = Number(p[1]);
  const verse = Number(p[2]);
  if (!p[0] || !Number.isInteger(chapter) || chapter < 1 || !Number.isInteger(verse) || verse < 1) return null;
  return { bookId: p[0], chapter, verse };
}

/**
 * Migração idempotente das bases antigas para a base única.
 * Só lê as chaves antigas — nunca escreve nelas. Item já migrado
 * e não editado no Caderno acompanha edição feita na tela antiga
 * (ex.: anotação de versículo editada no Leitor); item editado no
 * Caderno não é sobrescrito. Devolve quantos entraram/atualizaram.
 */
export function migrarLegado(
  base: CadernoBase,
  storage: CadernoStorage,
): { base: CadernoBase; novos: number; atualizados: number } {
  const porId = new Map(base.entradas.map((e) => [e.id, e]));
  const tumulos = new Set(base.tumulosLegado);
  let novos = 0;
  let atualizados = 0;

  const oferecer = (candidata: CadernoEntrada, legadoAtualizadoEm: string) => {
    if (tumulos.has(candidata.id)) return;
    const existente = porId.get(candidata.id);
    if (!existente) {
      candidata.extra.legadoAtualizadoEm = legadoAtualizadoEm;
      porId.set(candidata.id, candidata);
      novos += 1;
      return;
    }
    const naoEditada = existente.atualizadoEm === (existente.extra.legadoAtualizadoEm ?? existente.atualizadoEm);
    if (naoEditada && legadoAtualizadoEm > (existente.extra.legadoAtualizadoEm ?? '')) {
      porId.set(candidata.id, {
        ...existente,
        titulo: candidata.titulo,
        corpo: candidata.corpo,
        referencia: candidata.referencia || existente.referencia,
        atualizadoEm: legadoAtualizadoEm,
        extra: { ...existente.extra, ...candidata.extra, legadoAtualizadoEm },
      });
      atualizados += 1;
    }
  };

  // 1) Notas do caderno antigo.
  const notasAntigas = lerJSON(storage, 'dalet_study_notes_v1');
  if (Array.isArray(notasAntigas)) {
    for (const n of notasAntigas.filter(objeto)) {
      const id = texto(n.id, 200).trim();
      if (!id) continue;
      oferecer(entradaMigrada({
        id: `legado:nota:${id}`, tipo: 'anotacao', origem: 'dalet_study_notes_v1',
        titulo: texto(n.title, 300), corpo: texto(n.body),
        referencia: texto(n.reference, 200),
        bookId: texto(n.bookId, 20).trim() || null,
        chapter: inteiroPositivo(n.chapter), verse: inteiroPositivo(n.verse),
        tags: Array.isArray(n.tags) ? n.tags.filter((t): t is string => typeof t === 'string') : [],
        criadoEm: texto(n.createdAt, 40), atualizadoEm: texto(n.updatedAt, 40),
      }), texto(n.updatedAt, 40));
    }
  }

  // 2) Anotações em versículos do Leitor.
  const notasLeitor = desembrulhar(lerJSON(storage, 'dalet_reader_notes_v1'));
  if (objeto(notasLeitor)) {
    for (const [key, valor] of Object.entries(notasLeitor)) {
      const alvo = chaveVersiculo(key);
      if (!alvo || !objeto(valor)) continue;
      oferecer(entradaMigrada({
        id: `legado:versiculo:${key}`, tipo: 'anotacao', origem: 'dalet_reader_notes_v1',
        titulo: texto(valor.reference, 200) || key, corpo: texto(valor.text),
        referencia: texto(valor.reference, 200), ...alvo,
        criadoEm: texto(valor.updatedAt, 40), atualizadoEm: texto(valor.updatedAt, 40),
      }), texto(valor.updatedAt, 40));
    }
  }

  // 3) Destaques e favoritos do Leitor (versículo e palavra).
  const destaques = desembrulhar(lerJSON(storage, 'dalet_reader_highlights_v1'));
  if (objeto(destaques)) {
    for (const [key, cor] of Object.entries(destaques)) {
      const alvo = chaveVersiculo(key);
      if (!alvo || typeof cor !== 'string' || cor === 'none') continue;
      oferecer(entradaMigrada({
        id: `legado:destaque:${key}`, tipo: 'destaque', origem: 'dalet_reader_highlights_v1',
        titulo: key, extra: { cor }, ...alvo,
      }), '');
    }
  }
  const palavras = lerJSON(storage, 'dalet_reader_word_highlights_v1');
  const palavrasDados = desembrulhar(palavras);
  if (objeto(palavrasDados)) {
    for (const [key, cor] of Object.entries(palavrasDados)) {
      if (typeof cor !== 'string' || cor === 'none') continue;
      const partes = key.split(':');
      const alvo = partes.length >= 3 ? chaveVersiculo(partes.slice(0, 3).join(':')) : null;
      oferecer(entradaMigrada({
        id: `legado:destaque-palavra:${key}`, tipo: 'destaque',
        origem: 'dalet_reader_word_highlights_v1', titulo: key,
        extra: { cor, palavra: key },
        bookId: alvo?.bookId ?? null, chapter: alvo?.chapter ?? null, verse: alvo?.verse ?? null,
      }), '');
    }
  }
  const favoritos = desembrulhar(lerJSON(storage, 'dalet_reader_favorites_v1'));
  if (objeto(favoritos)) {
    for (const [key, valor] of Object.entries(favoritos)) {
      const alvo = chaveVersiculo(key);
      if (!alvo) continue;
      const v = objeto(valor) ? valor : {};
      oferecer(entradaMigrada({
        id: `legado:favorito:${key}`, tipo: 'favorito', origem: 'dalet_reader_favorites_v1',
        titulo: texto(v.reference, 200) || key, referencia: texto(v.reference, 200),
        criadoEm: texto(v.createdAt, 40), atualizadoEm: texto(v.createdAt, 40), ...alvo,
      }), texto(v.createdAt, 40));
    }
  }

  // 4) Comentários: favoritos e anotações por verbete.
  const favComentarios = lerJSON(storage, 'dalet_commentary_favorites_v1');
  if (Array.isArray(favComentarios)) {
    for (const entryId of favComentarios.filter((f): f is string => typeof f === 'string')) {
      oferecer(entradaMigrada({
        id: `legado:comentario-favorito:${entryId}`, tipo: 'favorito',
        origem: 'dalet_commentary_favorites_v1', titulo: entryId,
        extra: { fonte: entryId },
      }), '');
    }
  }

  // 5) Chaves por passagem/verbete (varredura de prefixos).
  for (const key of storage.keys()) {
    if (key.startsWith('dalet_commentary_notes:')) {
      const entryId = key.slice('dalet_commentary_notes:'.length);
      const v = lerJSON(storage, key);
      if (!objeto(v) || !texto(v.noteText).trim()) continue;
      oferecer(entradaMigrada({
        id: `legado:comentario-nota:${entryId}`, tipo: 'anotacao',
        origem: 'dalet_commentary_notes', titulo: entryId, corpo: texto(v.noteText),
        extra: { fonte: entryId, pagina: texto(v.customPageRef, 200) },
        criadoEm: texto(v.updatedAt, 40), atualizadoEm: texto(v.updatedAt, 40),
      }), texto(v.updatedAt, 40));
    } else if (
      key.startsWith('dalet_exegesis_notes:') ||
      key.startsWith('dalet_hermeneutics_notes:') ||
      key.startsWith('dalet_hermeneutics_board:')
    ) {
      const prefixo = key.split(':').slice(0, 1)[0];
      const resto = key.slice(prefixo.length + 1);
      const alvo = chaveVersiculo(resto);
      const v = lerJSON(storage, key);
      const corpo = objeto(v)
        ? Object.entries(v).filter(([, x]) => typeof x === 'string' && x.trim())
            .map(([k, x]) => `${k}: ${x}`).join('\n')
        : Array.isArray(v) ? JSON.stringify(v) : '';
      if (!corpo.trim()) continue;
      oferecer(entradaMigrada({
        id: `legado:${prefixo}:${resto}`, tipo: 'esboco', origem: prefixo,
        titulo: resto, corpo,
        bookId: alvo?.bookId ?? null, chapter: alvo?.chapter ?? null, verse: alvo?.verse ?? null,
      }), '');
    }
  }

  // 6) Estudos salvos do Assistente viram projetos (sem perder o texto).
  const estudos = lerJSON(storage, 'dalet_assistant_saved_studies_v1');
  if (Array.isArray(estudos)) {
    for (const s of estudos.filter(objeto)) {
      const id = texto(s.id, 200).trim();
      if (!id) continue;
      const resultado = objeto(s.result) ? s.result : {};
      oferecer(entradaMigrada({
        id: `legado:estudo:${id}`, tipo: 'projeto',
        origem: 'dalet_assistant_saved_studies_v1',
        titulo: texto(s.title, 300), referencia: texto(s.reference, 200),
        corpo: [texto(s.researcherNotes), texto(s.query), texto(resultado.directSynthesis)]
          .filter((p) => p.trim()).join('\n\n'),
        extra: { strong: texto(s.strongCode, 40), modo: texto(s.modeLabel, 120) },
        criadoEm: texto(s.createdAt, 40), atualizadoEm: texto(s.updatedAt, 40),
      }), texto(s.updatedAt, 40));
    }
  }

  // 7) Favoritos da Biblioteca (só o favorito; progresso fica lá).
  const biblioteca = lerJSON(storage, 'dalet_biblioteca_leitura_v1');
  if (objeto(biblioteca)) {
    for (const [itemId, valor] of Object.entries(biblioteca)) {
      if (!objeto(valor) || valor.favorito !== true) continue;
      oferecer(entradaMigrada({
        id: `legado:biblioteca-favorito:${itemId}`, tipo: 'favorito',
        origem: 'dalet_biblioteca_leitura_v1', titulo: itemId,
        extra: { fonte: 'Biblioteca', itemBiblioteca: itemId },
      }), '');
    }
  }

  return {
    base: {
      ...base,
      entradas: [...porId.values()].slice(0, MAX_ENTRADAS),
      migradoEm: new Date().toISOString(),
    },
    novos,
    atualizados,
  };
}

export function carregarCaderno(
  storage: CadernoStorage | null = cadernoStorageDoAparelho(),
): CadernoBase {
  if (!storage) return baseVazia();
  const base = sanearBase(lerJSON(storage, CADERNO_STORAGE_KEY));
  const { base: migrada, novos, atualizados } = migrarLegado(base, storage);
  if (novos > 0 || atualizados > 0 || !base.migradoEm) {
    salvarCaderno(migrada, storage);
  }
  return migrada;
}

/** Devolve false quando não gravou (cheio/indisponível). */
export function salvarCaderno(
  base: CadernoBase,
  storage: CadernoStorage | null = cadernoStorageDoAparelho(),
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(CADERNO_STORAGE_KEY, JSON.stringify(sanearBase(base)));
    return true;
  } catch {
    return false;
  }
}

export function novoId(prefixo = 'caderno'): string {
  return `${prefixo}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function criarEntrada(
  parcial: Partial<CadernoEntrada> & { tipo: CadernoTipo },
): CadernoEntrada {
  const agora = new Date().toISOString();
  return entradaMigrada({
    id: novoId(), origem: 'caderno', criadoEm: agora, atualizadoEm: agora,
    ...parcial,
  });
}

/** Atualiza guardando a versão anterior (histórico, E12). */
export function atualizarEntrada(
  entrada: CadernoEntrada,
  mudancas: Partial<CadernoEntrada>,
): CadernoEntrada {
  const agora = new Date().toISOString();
  const mudouTexto =
    (mudancas.titulo !== undefined && mudancas.titulo !== entrada.titulo) ||
    (mudancas.corpo !== undefined && mudancas.corpo !== entrada.corpo);
  return sanearEntrada({
    ...entrada,
    ...mudancas,
    id: entrada.id,
    criadoEm: entrada.criadoEm,
    atualizadoEm: agora,
    versoes: mudouTexto
      ? [{ em: entrada.atualizadoEm, titulo: entrada.titulo, corpo: entrada.corpo },
         ...entrada.versoes].slice(0, MAX_VERSOES)
      : entrada.versoes,
  })!;
}

export interface FiltroCaderno {
  termo?: string;
  tipo?: CadernoTipo | '';
  etiqueta?: string;
  pasta?: string;
  projetoId?: string;
  bookId?: string;
  chapter?: number | null;
  somenteFixados?: boolean;
  somenteLixeira?: boolean;
  /** 'recentes' | 'antigos' | 'titulo' */
  ordem?: string;
  de?: string;
  ate?: string;
}

function normalizar(s: string): string {
  return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

/** Busca simples e avançada (S9/E13) sobre a base única. */
export function buscarEntradas(base: CadernoBase, filtro: FiltroCaderno = {}): CadernoEntrada[] {
  const termos = normalizar(filtro.termo ?? '').split(/\s+/).filter(Boolean);
  const etiqueta = normalizar(filtro.etiqueta ?? '');
  const resultado = base.entradas.filter((e) => {
    if (filtro.somenteLixeira ? !e.excluidoEm : e.excluidoEm) return false;
    if (filtro.tipo && e.tipo !== filtro.tipo) return false;
    if (filtro.pasta && e.pasta !== filtro.pasta) return false;
    if (filtro.projetoId && e.projetoId !== filtro.projetoId) return false;
    if (filtro.bookId && e.bookId !== filtro.bookId) return false;
    if (filtro.chapter && e.chapter !== filtro.chapter) return false;
    if (filtro.somenteFixados && !e.fixado) return false;
    if (filtro.de && e.atualizadoEm < filtro.de) return false;
    if (filtro.ate && e.atualizadoEm > filtro.ate) return false;
    if (etiqueta && !e.tags.some((t) => {
      const nt = normalizar(t);
      return nt === etiqueta || nt.startsWith(`${etiqueta}/`);
    })) return false;
    if (termos.length > 0) {
      const feno = normalizar([
        e.titulo, e.corpo, e.referencia, e.pasta, ...e.tags,
        ...Object.values(e.extra),
        ...e.tarefas.map((t) => t.texto),
        ...e.nos.map((n) => n.texto),
        ...e.tabelas.flatMap((t) => [t.titulo, ...t.linhas.flat()]),
      ].join('\n'));
      if (!termos.every((t) => feno.includes(t))) return false;
    }
    return true;
  });
  const ordem = filtro.ordem ?? 'recentes';
  resultado.sort((a, b) => {
    if (a.fixado !== b.fixado) return a.fixado ? -1 : 1;
    if (ordem === 'titulo') return a.titulo.localeCompare(b.titulo, 'pt-BR');
    if (ordem === 'antigos') return a.atualizadoEm < b.atualizadoEm ? -1 : 1;
    return a.atualizadoEm < b.atualizadoEm ? 1 : -1;
  });
  return resultado;
}

/** Entradas ligadas ao capítulo aberto (faixa do Leitor, E18). */
export function entradasDoCapitulo(
  base: CadernoBase, bookId: string, chapter: number,
): CadernoEntrada[] {
  return buscarEntradas(base, { bookId, chapter });
}

/** Ligações de volta: quem aponta para esta entrada (E4). */
export function retroLigacoes(base: CadernoBase, id: string): CadernoEntrada[] {
  return base.entradas.filter((e) => !e.excluidoEm && e.ligacoes.includes(id));
}

export function estatisticasCaderno(base: CadernoBase) {
  const vivas = base.entradas.filter((e) => !e.excluidoEm);
  const porTipo: Partial<Record<CadernoTipo, number>> = {};
  const porLivro: Record<string, number> = {};
  const etiquetas = new Set<string>();
  let palavras = 0;
  for (const e of vivas) {
    porTipo[e.tipo] = (porTipo[e.tipo] ?? 0) + 1;
    if (e.bookId) porLivro[e.bookId] = (porLivro[e.bookId] ?? 0) + 1;
    e.tags.forEach((t) => etiquetas.add(t));
    palavras += e.corpo.split(/\s+/).filter(Boolean).length;
  }
  return {
    total: vivas.length,
    lixeira: base.entradas.length - vivas.length,
    fixados: vivas.filter((e) => e.fixado).length,
    porTipo, porLivro,
    etiquetas: etiquetas.size,
    pastas: base.pastas.length,
    projetos: vivas.filter((e) => e.tipo === 'projeto').length,
    palavras,
    oracoesRespondidas: vivas.filter((e) => e.tipo === 'oracao' && e.extra.respondidoEm).length,
  };
}

/** Exportação completa em JSON (para não perder o dado do aparelho). */
export function exportarCadernoJSON(base: CadernoBase): string {
  return JSON.stringify(
    { aplicativo: 'Dalet Estudos', caderno: sanearBase(base), exportadoEm: new Date().toISOString() },
    null, 2,
  );
}

/**
 * Importação que mescla sem apagar: id existente fica com a versão
 * mais recente; nada do aparelho é removido pela importação.
 */
export function importarCadernoJSON(
  base: CadernoBase, textoJson: string,
): { base: CadernoBase; importadas: number } | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(textoJson);
  } catch {
    return null;
  }
  const importada = sanearBase(objeto(parsed) && 'caderno' in parsed ? parsed.caderno : parsed);
  if (importada.entradas.length === 0 && importada.pastas.length === 0 && importada.etiquetas.length === 0) return null;
  const porId = new Map(base.entradas.map((e) => [e.id, e]));
  let importadas = 0;
  for (const e of importada.entradas) {
    const existente = porId.get(e.id);
    if (!existente || e.atualizadoEm > existente.atualizadoEm) {
      porId.set(e.id, e);
      importadas += 1;
    }
  }
  return {
    base: {
      ...base,
      entradas: [...porId.values()].slice(0, MAX_ENTRADAS),
      pastas: [...new Set([...base.pastas, ...importada.pastas])],
      etiquetas: [...new Set([...base.etiquetas, ...importada.etiquetas])],
      colecoes: [...base.colecoes, ...importada.colecoes.filter(
        (c) => !base.colecoes.some((x) => x.id === c.id))],
      tumulosLegado: [...new Set([...base.tumulosLegado, ...importada.tumulosLegado])],
    },
    importadas,
  };
}

/** Tabela nova 2×2 para o editor do Modo Estudo. */
export function novaTabela(): CadernoTabela {
  return { id: novoId('tabela'), titulo: '', linhas: [['', ''], ['', '']] };
}

export function tabelaDefinirCelula(
  t: CadernoTabela, linha: number, coluna: number, valor: string,
): CadernoTabela {
  return {
    ...t,
    linhas: t.linhas.map((l, i) =>
      i === linha ? l.map((c, j) => (j === coluna ? valor : c)) : l),
  };
}

export function tabelaAdicionarLinha(t: CadernoTabela): CadernoTabela {
  if (t.linhas.length >= CADERNO_TABELA_LINHAS_MAX) return t;
  const colunas = t.linhas[0]?.length ?? 1;
  return { ...t, linhas: [...t.linhas, Array(colunas).fill('')] };
}

export function tabelaRemoverLinha(t: CadernoTabela, linha: number): CadernoTabela {
  if (t.linhas.length <= 1) return t;
  return { ...t, linhas: t.linhas.filter((_, i) => i !== linha) };
}

export function tabelaAdicionarColuna(t: CadernoTabela): CadernoTabela {
  if ((t.linhas[0]?.length ?? 0) >= CADERNO_TABELA_COLUNAS_MAX) return t;
  return { ...t, linhas: t.linhas.map((l) => [...l, '']) };
}

export function tabelaRemoverColuna(t: CadernoTabela, coluna: number): CadernoTabela {
  if ((t.linhas[0]?.length ?? 0) <= 1) return t;
  return { ...t, linhas: t.linhas.map((l) => l.filter((_, j) => j !== coluna)) };
}

export function tabelaParaMarkdown(t: CadernoTabela): string {
  const celula = (c: string) => c.replace(/\|/g, '\\|').replace(/\s*\n\s*/g, ' ').trim() || ' ';
  const [cabecalho, ...resto] = t.linhas;
  const colunas = cabecalho?.length ?? 1;
  return [
    `| ${(cabecalho ?? ['']).map(celula).join(' | ')} |`,
    `| ${Array(colunas).fill('---').join(' | ')} |`,
    ...resto.map((l) => `| ${l.map(celula).join(' | ')} |`),
  ].join('\n');
}

/** O desenho cabe no limite declarado? (recusa avisada na tela) */
export function desenhoCabe(entrada: CadernoEntrada, dados: string): boolean {
  return entrada.desenhos.length < CADERNO_DESENHOS_MAX &&
    dados.startsWith('data:image/') &&
    dados.length <= CADERNO_DESENHO_MAX_CHARS;
}

export function entradaParaMarkdown(e: CadernoEntrada): string {
  const linhas = [`# ${e.titulo}`, ''];
  linhas.push(`- **Tipo:** ${CADERNO_TIPO_LABELS[e.tipo]}`);
  if (e.referencia) linhas.push(`- **Referência:** ${e.referencia}`);
  if (e.extra.fonte) linhas.push(`- **Fonte:** ${e.extra.fonte}`);
  if (e.extra.strong) linhas.push(`- **Strong:** ${e.extra.strong}`);
  if (e.tags.length) linhas.push(`- **Etiquetas:** ${e.tags.join(', ')}`);
  linhas.push('');
  if (e.tipo === 'memorizacao') {
    linhas.push(`**Frente:** ${e.extra.frente ?? ''}`, '', `**Verso:** ${e.extra.verso ?? ''}`, '');
  }
  if (e.corpo) linhas.push(e.corpo, '');
  if (e.tarefas.length) {
    linhas.push(...e.tarefas.map((t) => `- [${t.feita ? 'x' : ' '}] ${t.texto}`), '');
  }
  for (const tabela of e.tabelas) {
    if (tabela.titulo) linhas.push(`**${tabela.titulo}**`, '');
    linhas.push(tabelaParaMarkdown(tabela), '');
  }
  e.desenhos.forEach((d, i) => {
    linhas.push(`![Desenho ${i + 1} da anotação](${d.dados})`, '');
  });
  if (e.nos.length) {
    const filhos = (paiId: string | null, nivel: number): string[] =>
      e.nos.filter((n) => n.paiId === paiId)
        .flatMap((n) => [`${'  '.repeat(nivel)}- ${n.texto}`, ...filhos(n.id, nivel + 1)]);
    linhas.push(...filhos(null, 0), '');
  }
  return linhas.join('\n');
}

/** Modelos de partida (S3 devocional guiado, E2, E9) — texto do usuário. */
export const CADERNO_MODELOS: Record<string, { titulo: string; corpo: string }> = {
  devocional: {
    titulo: 'Devocional de hoje',
    corpo: 'Texto lido:\n\nO que o texto diz:\n\nO que Deus falou comigo:\n\nComo vou obedecer hoje:\n\nOração:',
  },
  esboco: {
    titulo: 'Esboço exegético',
    corpo: 'Texto e tradução:\n\nContexto histórico e literário:\n\nEstrutura do texto:\n\nPalavras-chave (original/Strong):\n\nInterpretação:\n\nAplicação:',
  },
  sermao: {
    titulo: 'Sermão',
    corpo: 'Texto-base:\n\nTema:\n\nIntrodução:\n\n1. \n2. \n3. \n\nConclusão e apelo:',
  },
  aula: {
    titulo: 'Aula',
    corpo: 'Texto-base:\n\nObjetivo da aula:\n\nAbertura:\n\nDesenvolvimento:\n\nPerguntas para a turma:\n\nFechamento:',
  },
  celula: {
    titulo: 'Estudo de célula',
    corpo: 'Texto-base:\n\nQuebra-gelo:\n\nLeitura juntos:\n\nPerguntas de partilha:\n\nAplicação da semana:\n\nPedidos de oração:',
  },
  artigo: {
    titulo: 'Artigo',
    corpo: 'Título:\n\nResumo:\n\nIntrodução:\n\nDesenvolvimento:\n\nConclusão:\n\nReferências:',
  },
};
