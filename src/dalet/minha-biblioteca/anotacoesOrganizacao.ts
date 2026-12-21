/**
 * Minha Biblioteca profissional — Anotações nos três níveis
 * (lote 3, 20 dez 2026): lógica pura sobre o Caderno existente.
 *
 * Nada aqui cria base nem editor novos: tudo mora na base única
 * `dalet_caderno_v1` (`core/cadernoBase.ts`) — projeto é entrada
 * `projeto` + `projetoId`, relação é `ligacoes` (ida; a volta é
 * calculada), referência vinculada é `referencia`/`bookId`/
 * `chapter`/`verse`, fonte bibliográfica é entrada
 * `bibliografia`/`citacao` ou `extra.fonte` registrado pelo
 * usuário, modelo do usuário é entrada `modelo` com
 * `extra.modeloUsuario`. Histórico de versões é o `versoes` real
 * da base (até 20, gravado ao editar título/corpo) — nenhum
 * histórico fingido.
 *
 * Níveis progressivos, sem função fictícia:
 * - `basico`: tipos do essencial, busca, filtro por tipo,
 *   ordenação, fixar, lixeira, editor enxuto, cópia de segurança;
 * - `estudante`: + todos os tipos, pastas, etiquetas, coleções
 *   inteligentes, estatísticas, modelos do sistema, seleção
 *   múltipla com organização em lote e editor completo;
 * - `professor`: + projetos, relações entre anotações,
 *   referências vinculadas, fontes bibliográficas, modelos do
 *   usuário e exportações de conjunto (projeto, selecionadas,
 *   bibliografia) em Markdown/JSON reais.
 * O nível é o unificado da Minha Biblioteca (lote 6,
 * `nivelMinhaBiblioteca.ts`); a ordenação continua nesta chave
 * de preferência da tela, sem dado do usuário nela.
 * Tudo continua só neste aparelho, sem conta e sem sincronização.
 */

import {
  CADERNO_TIPOS,
  CADERNO_TIPOS_SIMPLES,
  criarEntrada,
  entradaParaMarkdown,
  gravarEntradaNaBase,
  type CadernoBase,
  type CadernoEntrada,
  type CadernoTipo,
} from '../core/cadernoBase';

import type { NivelMinhaBiblioteca } from './nivelMinhaBiblioteca';

/** Nível unificado da Minha Biblioteca (lote 6). */
export type NivelAnotacoes = NivelMinhaBiblioteca;

export const NIVEIS_ANOTACOES: readonly {
  id: NivelAnotacoes;
  rotulo: string;
  descricao: string;
}[] = [
  {
    id: 'basico',
    rotulo: 'Básico',
    descricao: 'Anotar, buscar, fixar e abrir — o essencial, sem excesso.',
  },
  {
    id: 'estudante',
    rotulo: 'Estudante',
    descricao:
      'Pastas, etiquetas, coleções, seleção múltipla e editor completo.',
  },
  {
    id: 'professor',
    rotulo: 'Professor',
    descricao:
      'Projetos, relações, referências, fontes, modelos e exportações.',
  },
];

/** Tipos criáveis/visíveis em cada nível (mesma base, sem duplicar). */
export function tiposDoNivel(nivel: NivelAnotacoes): readonly CadernoTipo[] {
  return nivel === 'basico' ? CADERNO_TIPOS_SIMPLES : CADERNO_TIPOS;
}

/* ---------- preferências que persistem neste aparelho ---------- */

export const ANOTACOES_PREFS_STORAGE_KEY = 'dalet-anotacoes-prefs-v1';

export type OrdenacaoAnotacoes = 'recentes' | 'antigos' | 'titulo';

export interface AnotacoesPrefs {
  nivel: NivelAnotacoes;
  ordenacao: OrdenacaoAnotacoes;
}

export function parseAnotacoesPrefs(
  bruto: string | null,
  padrao: AnotacoesPrefs,
): AnotacoesPrefs {
  try {
    const parsed = bruto ? (JSON.parse(bruto) as unknown) : null;
    if (!parsed || typeof parsed !== 'object') return padrao;
    const p = parsed as Partial<AnotacoesPrefs>;
    return {
      nivel: NIVEIS_ANOTACOES.some((n) => n.id === p.nivel)
        ? (p.nivel as NivelAnotacoes)
        : padrao.nivel,
      ordenacao:
        p.ordenacao === 'recentes' ||
        p.ordenacao === 'antigos' ||
        p.ordenacao === 'titulo'
          ? p.ordenacao
          : padrao.ordenacao,
    };
  } catch {
    return padrao;
  }
}

/* ---------- seleção múltipla (Estudante em diante) ---------- */

export function alternarSelecaoAnotacoes(
  selecionados: ReadonlySet<string>,
  id: string,
): Set<string> {
  const nova = new Set(selecionados);
  if (nova.has(id)) nova.delete(id);
  else nova.add(id);
  return nova;
}

export function alternarSelecaoVisiveisAnotacoes(
  selecionados: ReadonlySet<string>,
  visiveis: readonly CadernoEntrada[],
): Set<string> {
  const todosSelecionados =
    visiveis.length > 0 && visiveis.every((e) => selecionados.has(e.id));
  const nova = new Set(selecionados);
  for (const e of visiveis) {
    if (todosSelecionados) nova.delete(e.id);
    else nova.add(e.id);
  }
  return nova;
}

export interface OrganizacaoLoteAnotacoes {
  /** `undefined` = não mexer; `''` = tirar da pasta. */
  pasta?: string;
  /** Etiqueta a acrescentar (sem duplicar). */
  etiqueta?: string;
  /** `undefined` = não mexer; `null` = tirar do projeto. */
  projetoId?: string | null;
  fixado?: boolean;
  /** Manda para a lixeira (restaurável), nunca apaga de vez. */
  lixeira?: boolean;
}

/**
 * Organização em lote sobre a base única: devolve a base nova sem
 * apagar chave nem dado. Pasta/etiqueta novas entram nas listas
 * guardadas, como no caminho único de salvar.
 */
export function organizarAnotacoesEmLote(
  base: CadernoBase,
  ids: ReadonlySet<string>,
  mudanca: OrganizacaoLoteAnotacoes,
): CadernoBase {
  if (ids.size === 0) return base;
  const agora = new Date().toISOString();
  const entradas = base.entradas.map((e) => {
    if (!ids.has(e.id) || e.excluidoEm) return e;
    return {
      ...e,
      pasta: mudanca.pasta !== undefined ? mudanca.pasta : e.pasta,
      tags:
        mudanca.etiqueta && !e.tags.includes(mudanca.etiqueta)
          ? [...e.tags, mudanca.etiqueta]
          : e.tags,
      projetoId:
        mudanca.projetoId !== undefined ? mudanca.projetoId : e.projetoId,
      fixado: mudanca.fixado !== undefined ? mudanca.fixado : e.fixado,
      excluidoEm: mudanca.lixeira ? agora : e.excluidoEm,
      atualizadoEm: agora,
    };
  });
  return {
    ...base,
    entradas,
    pastas:
      mudanca.pasta && !base.pastas.includes(mudanca.pasta)
        ? [...base.pastas, mudanca.pasta]
        : base.pastas,
    etiquetas:
      mudanca.etiqueta && !base.etiquetas.includes(mudanca.etiqueta)
        ? [...base.etiquetas, mudanca.etiqueta]
        : base.etiquetas,
  };
}

/* ---------- Professor: projetos ---------- */

export interface ProjetoResumo {
  projeto: CadernoEntrada;
  membros: CadernoEntrada[];
  /** Referências vinculadas dos membros, sem repetir. */
  referencias: string[];
  /** Fontes registradas nos membros e ligadas ao projeto. */
  fontes: string[];
}

function vivas(base: CadernoBase): CadernoEntrada[] {
  return base.entradas.filter((e) => !e.excluidoEm);
}

export function projetosResumo(base: CadernoBase): ProjetoResumo[] {
  const todas = vivas(base);
  return todas
    .filter((e) => e.tipo === 'projeto')
    .map((projeto) => {
      const membros = todas.filter((e) => e.projetoId === projeto.id);
      return {
        projeto,
        membros,
        referencias: [
          ...new Set(membros.map((m) => m.referencia).filter(Boolean)),
        ],
        fontes: [
          ...new Set(
            membros.map((m) => m.extra.fonte ?? '').filter(Boolean),
          ),
        ],
      };
    })
    .sort((a, b) => a.projeto.titulo.localeCompare(b.projeto.titulo, 'pt-BR'));
}

export function criarProjetoAnotacoes(
  base: CadernoBase,
  titulo: string,
): { base: CadernoBase; projeto: CadernoEntrada } | null {
  const nome = titulo.trim();
  if (!nome) return null;
  const projeto = criarEntrada({ tipo: 'projeto', titulo: nome });
  return { base: gravarEntradaNaBase(base, projeto), projeto };
}

/* ---------- Professor: relações entre anotações ---------- */

export interface RelacaoAnotacao {
  entrada: CadernoEntrada;
  /** Para quem esta entrada aponta (`ligacoes`). */
  ligadas: CadernoEntrada[];
  /** Quem aponta para esta entrada (volta calculada). */
  ligadasDeVolta: CadernoEntrada[];
}

export function relacoesAnotacoes(base: CadernoBase): RelacaoAnotacao[] {
  const todas = vivas(base);
  const porId = new Map(todas.map((e) => [e.id, e]));
  return todas
    .map((entrada) => ({
      entrada,
      ligadas: entrada.ligacoes
        .map((id) => porId.get(id))
        .filter((e): e is CadernoEntrada => Boolean(e)),
      ligadasDeVolta: todas.filter(
        (e) => e.id !== entrada.id && e.ligacoes.includes(entrada.id),
      ),
    }))
    .filter((r) => r.ligadas.length > 0 || r.ligadasDeVolta.length > 0)
    .sort((a, b) =>
      a.entrada.titulo.localeCompare(b.entrada.titulo, 'pt-BR'),
    );
}

/** Liga/desliga a relação de ida; a volta é sempre calculada. */
export function alternarRelacaoAnotacoes(
  base: CadernoBase,
  origemId: string,
  destinoId: string,
): CadernoBase {
  if (origemId === destinoId) return base;
  const origem = base.entradas.find((e) => e.id === origemId && !e.excluidoEm);
  const destino = base.entradas.find(
    (e) => e.id === destinoId && !e.excluidoEm,
  );
  if (!origem || !destino) return base;
  const ligada = origem.ligacoes.includes(destinoId);
  return {
    ...base,
    entradas: base.entradas.map((e) =>
      e.id === origemId
        ? {
            ...e,
            ligacoes: ligada
              ? e.ligacoes.filter((l) => l !== destinoId)
              : [...e.ligacoes, destinoId],
            atualizadoEm: new Date().toISOString(),
          }
        : e,
    ),
  };
}

/* ---------- Professor: referências vinculadas ---------- */

export interface ReferenciaVinculada {
  referencia: string;
  bookId: string | null;
  chapter: number | null;
  verse: number | null;
  entradas: CadernoEntrada[];
}

export function referenciasVinculadas(
  base: CadernoBase,
): ReferenciaVinculada[] {
  const grupos = new Map<string, ReferenciaVinculada>();
  for (const e of vivas(base)) {
    if (!e.referencia && !e.bookId) continue;
    const chave =
      e.bookId && e.chapter
        ? `${e.bookId}:${e.chapter}:${e.verse ?? ''}`
        : `texto:${e.referencia}`;
    const grupo = grupos.get(chave) ?? {
      referencia: e.referencia || `${e.bookId} ${e.chapter}`,
      bookId: e.bookId,
      chapter: e.chapter,
      verse: e.verse,
      entradas: [],
    };
    grupo.entradas.push(e);
    grupos.set(chave, grupo);
  }
  return [...grupos.values()].sort((a, b) =>
    a.referencia.localeCompare(b.referencia, 'pt-BR'),
  );
}

/* ---------- Professor: fontes bibliográficas do usuário ---------- */

export interface FonteBibliografica {
  /** Entrada bibliografia/citação, quando a fonte é uma entrada. */
  entrada: CadernoEntrada | null;
  /** Texto da fonte como o usuário registrou (autor, obra, página). */
  fonte: string;
  /** Anotações que citam esta fonte (`extra.fonte` ou ligação). */
  citantes: CadernoEntrada[];
}

/**
 * Fontes que o usuário registrou: entradas de bibliografia e
 * citação, mais o `extra.fonte` de qualquer anotação. Nada é
 * inventado nem buscado fora: fonte sem registro não aparece.
 */
export function fontesBibliograficas(
  base: CadernoBase,
): FonteBibliografica[] {
  const todas = vivas(base);
  const porFonte = new Map<string, FonteBibliografica>();
  for (const e of todas) {
    if (e.tipo === 'bibliografia' || e.tipo === 'citacao') {
      const fonte = (e.extra.fonte || e.titulo).trim();
      if (!fonte) continue;
      const atual = porFonte.get(fonte) ?? {
        entrada: e,
        fonte,
        citantes: [],
      };
      atual.entrada = e;
      porFonte.set(fonte, atual);
    }
  }
  for (const e of todas) {
    const fonte = (e.extra.fonte ?? '').trim();
    if (fonte && e.tipo !== 'bibliografia' && e.tipo !== 'citacao') {
      const atual = porFonte.get(fonte) ?? {
        entrada: null,
        fonte,
        citantes: [],
      };
      if (!atual.citantes.some((c) => c.id === e.id)) atual.citantes.push(e);
      porFonte.set(fonte, atual);
    }
    // Ligação para uma entrada de bibliografia/citação também cita.
    for (const id of e.ligacoes) {
      const alvo = todas.find((x) => x.id === id);
      if (
        alvo &&
        (alvo.tipo === 'bibliografia' || alvo.tipo === 'citacao') &&
        e.id !== alvo.id
      ) {
        const fonte = (alvo.extra.fonte || alvo.titulo).trim();
        const atual = porFonte.get(fonte);
        if (atual && !atual.citantes.some((c) => c.id === e.id)) {
          atual.citantes.push(e);
        }
      }
    }
  }
  return [...porFonte.values()].sort((a, b) =>
    a.fonte.localeCompare(b.fonte, 'pt-BR'),
  );
}

export interface NovaFonte {
  autor: string;
  obra: string;
  pagina?: string;
  observacao?: string;
}

/** Registra fonte nova como entrada `bibliografia` da base única. */
export function registrarFonteBibliografica(
  base: CadernoBase,
  nova: NovaFonte,
): { base: CadernoBase; entrada: CadernoEntrada } | null {
  const autor = nova.autor.trim();
  const obra = nova.obra.trim();
  if (!autor && !obra) return null;
  const pagina = (nova.pagina ?? '').trim();
  const fonte = [autor, obra, pagina ? `p. ${pagina}` : '']
    .filter(Boolean)
    .join(', ');
  const entrada = criarEntrada({
    tipo: 'bibliografia',
    titulo: obra || autor,
    corpo: (nova.observacao ?? '').trim(),
    extra: { fonte },
  });
  return { base: gravarEntradaNaBase(base, entrada), entrada };
}

/**
 * Vincula uma fonte registrada a uma anotação: grava `extra.fonte`
 * e a ligação para a entrada da fonte (quando ela existe).
 */
export function vincularFonteAnotacao(
  base: CadernoBase,
  anotacaoId: string,
  fonte: FonteBibliografica,
): CadernoBase {
  const anotacao = base.entradas.find(
    (e) => e.id === anotacaoId && !e.excluidoEm,
  );
  if (!anotacao) return base;
  return {
    ...base,
    entradas: base.entradas.map((e) =>
      e.id === anotacaoId
        ? {
            ...e,
            extra: { ...e.extra, fonte: fonte.fonte },
            ligacoes:
              fonte.entrada && !e.ligacoes.includes(fonte.entrada.id)
                ? [...e.ligacoes, fonte.entrada.id]
                : e.ligacoes,
            atualizadoEm: new Date().toISOString(),
          }
        : e,
    ),
  };
}

/* ---------- Professor: modelos de anotação do usuário ---------- */

export function modelosDoUsuario(base: CadernoBase): CadernoEntrada[] {
  return vivas(base)
    .filter((e) => e.tipo === 'modelo' && e.extra.modeloUsuario === '1')
    .sort((a, b) => a.titulo.localeCompare(b.titulo, 'pt-BR'));
}

/**
 * Salva uma anotação como modelo reutilizável (entrada `modelo`
 * nova; a anotação original fica intacta, sem duplicar a base).
 */
export function salvarComoModelo(
  base: CadernoBase,
  entradaId: string,
  nome?: string,
): { base: CadernoBase; modelo: CadernoEntrada } | null {
  const origem = base.entradas.find((e) => e.id === entradaId && !e.excluidoEm);
  if (!origem) return null;
  const modelo = criarEntrada({
    tipo: 'modelo',
    titulo: (nome ?? '').trim() || `Modelo: ${origem.titulo}`,
    corpo: origem.corpo,
    corpoFormatado: origem.corpoFormatado,
    tags: origem.tags,
    extra: { modeloUsuario: '1', modeloDe: origem.id },
    tarefas: origem.tarefas.map((t) => ({ texto: t.texto, feita: false })),
    tabelas: origem.tabelas,
    nos: origem.nos,
  });
  return { base: gravarEntradaNaBase(base, modelo), modelo };
}

/** Cria anotação nova a partir de um modelo (cópia editável). */
export function criarDeModelo(modelo: CadernoEntrada): CadernoEntrada {
  return criarEntrada({
    tipo: 'anotacao',
    titulo: modelo.titulo.replace(/^Modelo:\s*/i, ''),
    corpo: modelo.corpo,
    corpoFormatado: modelo.corpoFormatado,
    tags: modelo.tags,
    extra: { modeloUsuario: '', modeloDe: modelo.id },
    tarefas: modelo.tarefas.map((t) => ({ texto: t.texto, feita: false })),
    tabelas: modelo.tabelas,
    nos: modelo.nos,
  });
}

/* ---------- Professor: exportações reais de conjunto ---------- */

function cabecalhoExportacao(titulo: string, total: number): string[] {
  return [
    `# ${titulo}`,
    '',
    `Exportado do Dalet Estudos em ${new Date().toLocaleDateString('pt-BR')} · ${total} item(ns) · guardado neste aparelho.`,
    '',
  ];
}

export function exportarAnotacoesMarkdown(
  entradas: readonly CadernoEntrada[],
  titulo = 'Anotações do Dalet Estudos',
): string {
  const linhas = cabecalhoExportacao(titulo, entradas.length);
  for (const e of entradas) {
    linhas.push(entradaParaMarkdown(e), '', '---', '');
  }
  return linhas.join('\n');
}

export function exportarAnotacoesJSON(
  entradas: readonly CadernoEntrada[],
): string {
  return JSON.stringify(
    {
      aplicativo: 'Dalet Estudos',
      exportadoEm: new Date().toISOString(),
      armazenamento: 'neste-aparelho',
      anotacoes: entradas,
    },
    null,
    2,
  );
}

export function exportarProjetoMarkdown(resumo: ProjetoResumo): string {
  const linhas = cabecalhoExportacao(
    `Projeto: ${resumo.projeto.titulo}`,
    resumo.membros.length,
  );
  if (resumo.projeto.corpo) linhas.push(resumo.projeto.corpo, '');
  if (resumo.referencias.length) {
    linhas.push('## Referências vinculadas', '');
    linhas.push(...resumo.referencias.map((r) => `- ${r}`), '');
  }
  if (resumo.fontes.length) {
    linhas.push('## Fontes registradas', '');
    linhas.push(...resumo.fontes.map((f) => `- ${f}`), '');
  }
  linhas.push('## Anotações do projeto', '');
  for (const membro of resumo.membros) {
    linhas.push(entradaParaMarkdown(membro), '', '---', '');
  }
  return linhas.join('\n');
}

export function exportarBibliografiaMarkdown(
  fontes: readonly FonteBibliografica[],
): string {
  const linhas = cabecalhoExportacao('Bibliografia registrada', fontes.length);
  if (fontes.length === 0) {
    linhas.push('Nenhuma fonte registrada ainda.', '');
  }
  for (const f of fontes) {
    linhas.push(`- ${f.fonte}`);
    if (f.citantes.length) {
      linhas.push(
        `  - Citada em: ${f.citantes.map((c) => c.titulo).join('; ')}`,
      );
    }
  }
  linhas.push('');
  return linhas.join('\n');
}
