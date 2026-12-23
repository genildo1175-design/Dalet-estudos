/**
 * Laboratório de pesquisa da Arqueologia (22 dez 2026): lógica pura
 * sobre as fichas já existentes — achados, geografia, cultura
 * material e contexto histórico. Nenhum conteúdo novo é inventado:
 * busca, comparador, galeria e biblioteca só reorganizam dados,
 * imagens creditadas e referências já registrados nas fichas.
 */
import { normalizarBookIdCanonico } from '../core/destinos';
import { ARCHAEOLOGY_CATALOG } from './archaeologyData';
import { ARCHAEOLOGY_GEOGRAPHY } from './geographyData';
import { ARCHAEOLOGY_MATERIAL } from './materialData';
import { ARCHAEOLOGY_CONTEXT } from './contextData';
import type {
  ArchaeologyBiblicalRef,
  ArchaeologyEvidenceMarker,
} from './contracts';

export type ColecaoArqueologia = 'achados' | 'geografia' | 'material' | 'contexto';

export const COLECOES_LABORATORIO: Array<{ id: ColecaoArqueologia | 'todas'; label: string }> = [
  { id: 'todas', label: 'Tudo' },
  { id: 'achados', label: 'Achados' },
  { id: 'geografia', label: 'Geografia e cidades' },
  { id: 'material', label: 'Cultura material' },
  { id: 'contexto', label: 'Contexto histórico' },
];

const MARCADOR_LABELS: Record<ArchaeologyEvidenceMarker, string> = {
  'bem-documentado': 'Bem documentado',
  'identificacao-provavel': 'Identificação provável',
  'interpretacao-debatida': 'Interpretação debatida',
  hipotese: 'Hipótese',
  'evidencia-indireta': 'Evidência indireta',
  'relacao-contextual': 'Relação contextual',
};

export interface ItemLaboratorio {
  /** Chave única entre coleções: `colecao:id`. */
  chave: string;
  id: string;
  colecao: ColecaoArqueologia;
  colecaoLabel: string;
  titulo: string;
  tipoLabel: string;
  testamentoLabel: string;
  periodoLabel: string;
  datacaoLabel: string;
  /** Ano para diferença cronológica; null quando a ficha não tem ano único. */
  anoOrdenacao: number | null;
  localLabel: string;
  regioes: string[];
  marcadorLabel: string;
  resumo: string;
  evidencia: string;
  limites: string;
  referenciasBiblicas: ArchaeologyBiblicalRef[];
  referenciasCientificas: string[];
  buscaTexto: string;
}

function normalizar(valor: string): string {
  return valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function testamentoLabel(testamentos: string[]): string {
  if (testamentos.includes('AT') && testamentos.includes('NT')) {
    return 'Antigo e Novo Testamento';
  }
  return testamentos.includes('NT') ? 'Novo Testamento' : 'Antigo Testamento';
}

function montarBusca(partes: Array<string | undefined>): string {
  return normalizar(partes.filter(Boolean).join(' '));
}

function refsTexto(refs: ArchaeologyBiblicalRef[]): string {
  return refs.map((r) => `${r.bookName} ${r.chapter}:${r.verse} ${r.note}`).join(' ');
}

const itensAchados: ItemLaboratorio[] = ARCHAEOLOGY_CATALOG.map((a) => ({
  chave: `achados:${a.id}`,
  id: a.id,
  colecao: 'achados',
  colecaoLabel: 'Achados',
  titulo: a.title,
  tipoLabel: a.categoryLabel,
  testamentoLabel: testamentoLabel([a.testament]),
  periodoLabel: a.periodLabel,
  datacaoLabel: a.datingLabel,
  anoOrdenacao: a.datingYearSort,
  localLabel: `${a.discoveryLocation} · ${a.museumOrInstitution}`,
  regioes: [...a.regions],
  marcadorLabel: MARCADOR_LABELS[a.evidenceMarker],
  resumo: a.description,
  evidencia: a.archaeologicalEvidence,
  limites: a.evidenceLimits,
  referenciasBiblicas: a.biblicalReferences,
  referenciasCientificas: a.scientificReferences,
  buscaTexto: montarBusca([
    a.title, a.originalOrTechnicalName, a.categoryLabel, a.periodLabel,
    a.datingLabel, a.discoveryLocation, a.museumOrInstitution,
    a.materialAndDimensions, a.description, a.archaeologicalEvidence,
    a.academicHypothesis, a.regions.join(' '), refsTexto(a.biblicalReferences),
    a.scientificReferences.join(' '),
  ]),
}));

const itensGeografia: ItemLaboratorio[] = ARCHAEOLOGY_GEOGRAPHY.map((e) => ({
  chave: `geografia:${e.id}`,
  id: e.id,
  colecao: 'geografia',
  colecaoLabel: 'Geografia e cidades',
  titulo: e.nome,
  tipoLabel: e.kindLabel,
  testamentoLabel: testamentoLabel(e.testament),
  periodoLabel: e.periodoLabel,
  datacaoLabel: 'Sem datação única — ver período',
  anoOrdenacao: null,
  localLabel: `${e.nomeAtual} · ${e.paisAtual}`,
  regioes: [...e.filterRegions],
  marcadorLabel: MARCADOR_LABELS[e.evidenceMarker],
  resumo: e.resumo,
  evidencia: e.arqueologia,
  limites: e.evidenceLimits,
  referenciasBiblicas: e.biblicalReferences,
  referenciasCientificas: e.scientificReferences,
  buscaTexto: montarBusca([
    e.nome, e.nomeHistorico, e.nomeAtual, e.paisAtual, e.regiaoHistorica,
    e.kindLabel, e.periodoLabel, e.resumo, e.historia, e.arqueologia,
    e.relacaoBiblica, refsTexto(e.biblicalReferences),
    e.scientificReferences.join(' '),
  ]),
}));

const itensMaterial: ItemLaboratorio[] = ARCHAEOLOGY_MATERIAL.map((e) => ({
  chave: `material:${e.id}`,
  id: e.id,
  colecao: 'material',
  colecaoLabel: 'Cultura material',
  titulo: e.nome,
  tipoLabel: e.kindLabel,
  testamentoLabel: testamentoLabel(e.testament),
  periodoLabel: e.periodoLabel,
  datacaoLabel: e.datacaoLabel,
  anoOrdenacao: null,
  localLabel: `${e.localDescoberta} · ${e.conservacao}`,
  regioes: [...e.filterRegions],
  marcadorLabel: MARCADOR_LABELS[e.evidenceMarker],
  resumo: e.resumo,
  evidencia: e.evidencia,
  limites: e.evidenceLimits,
  referenciasBiblicas: e.biblicalReferences,
  referenciasCientificas: e.scientificReferences,
  buscaTexto: montarBusca([
    e.nome, e.nomeTecnico, e.kindLabel, e.periodoLabel, e.datacaoLabel,
    e.localDescoberta, e.conservacao, e.material, e.resumo, e.evidencia,
    e.historia, e.relacaoBiblica, e.interpretacao,
    refsTexto(e.biblicalReferences), e.scientificReferences.join(' '),
  ]),
}));

const itensContexto: ItemLaboratorio[] = ARCHAEOLOGY_CONTEXT.map((e) => ({
  chave: `contexto:${e.id}`,
  id: e.id,
  colecao: 'contexto',
  colecaoLabel: 'Contexto histórico',
  titulo: e.nome,
  tipoLabel: e.kindLabel,
  testamentoLabel: testamentoLabel(e.testament),
  periodoLabel: e.periodoLabel,
  datacaoLabel: e.datacaoLabel,
  anoOrdenacao: e.anoOrdenacao,
  localLabel: e.territorio,
  regioes: [...e.filterRegions],
  marcadorLabel: MARCADOR_LABELS[e.evidenceMarker],
  resumo: e.resumo,
  evidencia: e.evidencia,
  limites: e.evidenceLimits,
  referenciasBiblicas: e.biblicalReferences,
  referenciasCientificas: e.scientificReferences,
  buscaTexto: montarBusca([
    e.nome, e.nomeHistorico, e.kindLabel, e.periodoLabel, e.datacaoLabel,
    e.territorio, e.resumo, e.evidencia, e.historia, e.relacaoBiblica,
    e.interpretacao, refsTexto(e.biblicalReferences),
    e.scientificReferences.join(' '),
  ]),
}));

/** Todas as fichas das quatro coleções, na ordem das seções da página. */
export const ITENS_LABORATORIO: ItemLaboratorio[] = [
  ...itensAchados,
  ...itensGeografia,
  ...itensMaterial,
  ...itensContexto,
];

export function itemLaboratorioPorChave(chave: string): ItemLaboratorio | null {
  return ITENS_LABORATORIO.find((item) => item.chave === chave) ?? null;
}

/**
 * Busca dentro da Arqueologia, cobrindo as quatro coleções: sem
 * acento nem caixa, todos os termos precisam aparecer; título que
 * casa vem primeiro. Não duplica a busca universal do aplicativo.
 */
export function buscarLaboratorio(
  termo: string,
  colecao: ColecaoArqueologia | 'todas',
): ItemLaboratorio[] {
  const termos = normalizar(termo).split(/\s+/).filter(Boolean);
  const base = ITENS_LABORATORIO.filter(
    (item) => colecao === 'todas' || item.colecao === colecao,
  );
  if (termos.length === 0) return base;
  return base
    .filter((item) => termos.every((t) => item.buscaTexto.includes(t)))
    .sort((a, b) => {
      const tituloA = termos.every((t) => normalizar(a.titulo).includes(t)) ? 0 : 1;
      const tituloB = termos.every((t) => normalizar(b.titulo).includes(t)) ? 0 : 1;
      return tituloA - tituloB || a.titulo.localeCompare(b.titulo, 'pt-BR');
    });
}

/** Fichas ligadas a um capítulo, para o painel do Workspace acompanhar a leitura. */
export function itensLaboratorioDoCapitulo(
  bookId: string,
  chapter: number,
): ItemLaboratorio[] {
  const canonico = normalizarBookIdCanonico(bookId);
  return ITENS_LABORATORIO.filter((item) =>
    item.referenciasBiblicas.some(
      (ref) =>
        normalizarBookIdCanonico(ref.bookId) === canonico &&
        ref.chapter === chapter,
    ),
  );
}

export interface ComparacaoLaboratorio {
  linhas: Array<{ rotulo: string; a: string; b: string }>;
  regioesComuns: string[];
  livrosComuns: string[];
  /** Diferença em anos quando as duas fichas têm ano de ordenação. */
  diferencaAnos: number | null;
}

/** Comparador só com dados reais das fichas, lado a lado. */
export function compararLaboratorio(
  a: ItemLaboratorio,
  b: ItemLaboratorio,
): ComparacaoLaboratorio {
  const livros = (item: ItemLaboratorio) =>
    new Set(item.referenciasBiblicas.map((r) => r.bookName));
  const livrosA = livros(a);
  return {
    linhas: [
      { rotulo: 'Coleção e tipo', a: `${a.colecaoLabel} · ${a.tipoLabel}`, b: `${b.colecaoLabel} · ${b.tipoLabel}` },
      { rotulo: 'Testamento', a: a.testamentoLabel, b: b.testamentoLabel },
      { rotulo: 'Período', a: a.periodoLabel, b: b.periodoLabel },
      { rotulo: 'Datação', a: a.datacaoLabel, b: b.datacaoLabel },
      { rotulo: 'Local', a: a.localLabel, b: b.localLabel },
      { rotulo: 'Regiões', a: a.regioes.join(' · ') || '—', b: b.regioes.join(' · ') || '—' },
      { rotulo: 'Marcador de evidência', a: a.marcadorLabel, b: b.marcadorLabel },
      { rotulo: 'Resumo', a: a.resumo, b: b.resumo },
      { rotulo: 'Evidência', a: a.evidencia, b: b.evidencia },
      { rotulo: 'Limites da evidência', a: a.limites, b: b.limites },
    ],
    regioesComuns: a.regioes.filter((r) => b.regioes.includes(r)),
    livrosComuns: [...livros(b)].filter((livro) => livrosA.has(livro)),
    diferencaAnos:
      a.anoOrdenacao !== null && b.anoOrdenacao !== null
        ? Math.abs(a.anoOrdenacao - b.anoOrdenacao)
        : null,
  };
}

export interface ImagemGaleria {
  id: string;
  tipo: 'fotografia' | 'ilustracao';
  titulo: string;
  legenda: string;
  /** Fotografia licenciada: endereço já registrado na ficha. */
  imagemUrl?: string;
  /** Ilustração da casa: chave resolvida pela tela em CONTEXT_IMAGES. */
  chaveIlustracao?: string;
  creditoLabel: string;
  licenca?: string;
  fonteUrl?: string;
  /** Fichas relacionadas que a imagem abre. */
  fichas: ItemLaboratorio[];
}

const TITULOS_ILUSTRACAO: Record<string, string> = {
  'divisao-reino': 'A divisão do reino',
  'reis-israel-juda': 'Reis de Israel e Judá',
  babel: 'Babel e a dispersão',
  'retorno-jerusalem': 'Retorno das famílias a Jerusalém',
  'davi-samuel': 'Jessé, Davi e Samuel',
  'batismo-jordao': 'O Jordão no tempo de Jesus',
};

/**
 * Galeria só com imagem já existente: fotografia licenciada com
 * crédito registrado na ficha e ilustração padrão da aplicação
 * declarada como ilustração — nunca imagem gerada como foto.
 */
export const GALERIA_LABORATORIO: ImagemGaleria[] = [
  ...ARCHAEOLOGY_CATALOG.filter(
    (a) => a.imageCredit.status === 'licenciada' && a.imageUrl,
  ).map((a): ImagemGaleria => ({
    id: `foto:${a.id}`,
    tipo: 'fotografia',
    titulo: a.title,
    legenda: a.imageCaption,
    imagemUrl: a.imageUrl,
    creditoLabel: [a.imageCredit.autor, a.imageCredit.instituicao]
      .filter(Boolean)
      .join(' · '),
    licenca: a.imageCredit.licenca,
    fonteUrl: a.imageCredit.fonteUrl,
    fichas: [itemLaboratorioPorChave(`achados:${a.id}`)!].filter(Boolean),
  })),
  ...[...new Set(ARCHAEOLOGY_CONTEXT.map((e) => e.imagemPadrao))].map(
    (chave): ImagemGaleria => ({
      id: `ilustracao:${chave}`,
      tipo: 'ilustracao',
      titulo: TITULOS_ILUSTRACAO[chave] ?? chave,
      legenda: 'Ilustração padrão da aplicação — não é fotografia de achado arqueológico.',
      chaveIlustracao: chave,
      creditoLabel: 'Ilustração da casa, reaproveitada das páginas da aplicação',
      fichas: ARCHAEOLOGY_CONTEXT.filter((e) => e.imagemPadrao === chave)
        .map((e) => itemLaboratorioPorChave(`contexto:${e.id}`)!)
        .filter(Boolean),
    }),
  ),
];

export interface EntradaBiblioteca {
  citacao: string;
  fichas: ItemLaboratorio[];
}

/**
 * Biblioteca acadêmica: só a bibliografia já registrada nas fichas,
 * sem repetir a mesma referência e com as fichas que a citam.
 */
export const BIBLIOTECA_LABORATORIO: EntradaBiblioteca[] = (() => {
  const porCitacao = new Map<string, EntradaBiblioteca>();
  for (const item of ITENS_LABORATORIO) {
    for (const citacaoBruta of item.referenciasCientificas) {
      const citacao = citacaoBruta.trim();
      if (!citacao) continue;
      const chave = normalizar(citacao);
      const entrada = porCitacao.get(chave) ?? { citacao, fichas: [] };
      if (!entrada.fichas.some((f) => f.chave === item.chave)) {
        entrada.fichas.push(item);
      }
      porCitacao.set(chave, entrada);
    }
  }
  return [...porCitacao.values()].sort((a, b) =>
    a.citacao.localeCompare(b.citacao, 'pt-BR'),
  );
})();

export function buscarBibliotecaLaboratorio(termo: string): EntradaBiblioteca[] {
  const termos = normalizar(termo).split(/\s+/).filter(Boolean);
  if (termos.length === 0) return BIBLIOTECA_LABORATORIO;
  return BIBLIOTECA_LABORATORIO.filter((entrada) => {
    const texto = normalizar(
      `${entrada.citacao} ${entrada.fichas.map((f) => f.titulo).join(' ')}`,
    );
    return termos.every((t) => texto.includes(t));
  });
}
