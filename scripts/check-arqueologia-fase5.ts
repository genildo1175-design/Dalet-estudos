/**
 * Prova da Fase 5 da Arqueologia Bíblica (22 dez 2026): laboratório
 * de pesquisa sobre as fichas existentes — busca nas quatro
 * coleções, comparador só com dados reais, galeria com fotografia
 * licenciada creditada e ilustração declarada, biblioteca só com a
 * bibliografia já registrada e painel enxuto no Workspace. Sem
 * conteúdo inventado, sem tabela nova, sem API paga, sem binário
 * novo. Tela e celular são teste no aparelho.
 *
 * Roda com `npx tsx scripts/check-arqueologia-fase5.ts`.
 */
import { readFileSync } from 'node:fs';
import { ARCHAEOLOGY_CATALOG } from '../src/dalet/archaeology/archaeologyData';
import {
  BIBLIOTECA_LABORATORIO,
  GALERIA_LABORATORIO,
  ITENS_LABORATORIO,
  buscarBibliotecaLaboratorio,
  buscarLaboratorio,
  compararLaboratorio,
  itemLaboratorioPorChave,
  itensLaboratorioDoCapitulo,
} from '../src/dalet/archaeology/laboratorio';

let passed = 0;
function check(name: string, condition: boolean) {
  if (!condition) throw new Error(`FALHOU: ${name}`);
  passed += 1;
  console.log(`ok - ${name}`);
}
const ler = (caminho: string) => readFileSync(caminho, 'utf8');
const view = ler('src/dalet/archaeology/ArchaeologyWorkspaceView.tsx');
const secao = ler('src/dalet/archaeology/LaboratorioSection.tsx');
const registro = ler('src/dalet/workspace/workspaceRegistro.ts');
const catalogoPainel = ler('src/dalet/workspace/WorkspaceCatalogPanel.tsx');
const painel = ler('src/dalet/workspace/panels/ArqueologiaPanel.tsx');

const porColecao = (c: string) =>
  ITENS_LABORATORIO.filter((i) => i.colecao === c).length;
check('busca cobre as quatro coleções: 70 fichas (16 achados, 18 lugares, 18 cultura material, 18 contexto)',
  ITENS_LABORATORIO.length === 70 &&
  porColecao('achados') === 16 && porColecao('geografia') === 18 &&
  porColecao('material') === 18 && porColecao('contexto') === 18 &&
  new Set(ITENS_LABORATORIO.map((i) => i.chave)).size === 70);

check('busca sem acento, vários termos e filtro por coleção',
  buscarLaboratorio('jerusalem', 'geografia')
    .some((i) => i.chave === 'geografia:cidade-jerusalem') &&
  buscarLaboratorio('estela davi', 'todas')
    .some((i) => i.chave === 'achados:tel-dan-stele') &&
  buscarLaboratorio('ezequias', 'contexto')
    .every((i) => i.colecao === 'contexto') &&
  buscarLaboratorio('ezequias', 'contexto')
    .some((i) => i.chave === 'contexto:ctx-ezequias') &&
  buscarLaboratorio('termo-que-nao-existe', 'todas').length === 0);

check('toda ficha do laboratório tem resumo, evidência, limites e passagens',
  ITENS_LABORATORIO.every((i) =>
    i.titulo && i.resumo && i.evidencia && i.limites && i.marcadorLabel &&
    i.referenciasBiblicas.length > 0 &&
    i.referenciasBiblicas.every((r) => r.bookId && r.chapter > 0 && r.verse > 0)));

const telDan = itemLaboratorioPorChave('achados:tel-dan-stele')!;
const mesha = itemLaboratorioPorChave('achados:mesha-stele')!;
const comparacao = compararLaboratorio(telDan, mesha);
check('comparador lado a lado só com dados reais das fichas',
  comparacao.linhas.length === 10 &&
  comparacao.linhas.every((l) => l.rotulo && l.a && l.b) &&
  comparacao.regioesComuns.includes('Israel') &&
  comparacao.livrosComuns.includes('2 Reis') &&
  comparacao.diferencaAnos === 15 &&
  secao.includes('Comparador') &&
  secao.includes('openVerseInReader'));

check('galeria só com imagem existente: 3 fotografias licenciadas creditadas e 6 ilustrações declaradas',
  GALERIA_LABORATORIO.length === 9 &&
  GALERIA_LABORATORIO.filter((g) => g.tipo === 'fotografia').length === 3 &&
  GALERIA_LABORATORIO.filter((g) => g.tipo === 'ilustracao').length === 6 &&
  GALERIA_LABORATORIO.filter((g) => g.tipo === 'fotografia').every((g) =>
    g.imagemUrl && g.creditoLabel && g.licenca && g.fonteUrl && g.fichas.length > 0) &&
  GALERIA_LABORATORIO.filter((g) => g.tipo === 'ilustracao').every((g) =>
    g.chaveIlustracao && g.legenda.includes('não é fotografia') && g.fichas.length > 0) &&
  secao.includes('Ilustração — não é fotografia de achado') &&
  secao.includes('CONTEXT_IMAGES'));

check('nenhuma fotografia da galeria fora do crédito registrado na ficha',
  GALERIA_LABORATORIO.filter((g) => g.tipo === 'fotografia').every((g) =>
    ARCHAEOLOGY_CATALOG.some((a) =>
      a.imageCredit.status === 'licenciada' && a.imageUrl === g.imagemUrl &&
      a.imageCredit.fonteUrl === g.fonteUrl)));

check('biblioteca acadêmica só com a bibliografia já registrada, sem repetir',
  BIBLIOTECA_LABORATORIO.length === 134 &&
  BIBLIOTECA_LABORATORIO.every((e) => e.citacao && e.fichas.length > 0) &&
  new Set(BIBLIOTECA_LABORATORIO.map((e) => e.citacao.toLowerCase())).size === 134 &&
  buscarBibliotecaLaboratorio('biran').length > 0 &&
  buscarBibliotecaLaboratorio('biran').every((e) =>
    e.citacao.toLowerCase().includes('biran') ||
    e.fichas.some((f) => f.titulo.toLowerCase().includes('biran'))));

check('painel do Workspace acompanha o capítulo em leitura',
  itensLaboratorioDoCapitulo('2re', 18).length === 6 &&
  itensLaboratorioDoCapitulo('2ki', 18).length === 6 &&
  painel.includes('contextoCapitulo') &&
  painel.includes('compact') &&
  painel.includes('normalizarBookIdCanonico'));

check('sumário e seção com o mesmo título, uma entrada no catálogo de painéis',
  view.includes("{ id: 'arqueologia-laboratorio', rotulo: 'Laboratório de pesquisa' }") &&
  secao.includes('id="arqueologia-laboratorio"') &&
  secao.includes('Laboratório de pesquisa') &&
  registro.includes("id: 'catalogo:arqueologia', label: 'Arqueologia Bíblica'") &&
  catalogoPainel.includes("'catalogo:arqueologia': lazy(() => import('./panels/ArqueologiaPanel'))"));

check('opções do laboratório salvas no aparelho como a pessoa deixou',
  secao.includes('dalet-arqueologia-laboratorio-v1'));

console.log(`\nArqueologia Fase 5: ${passed} verificações aprovadas.`);
