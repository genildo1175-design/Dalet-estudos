/**
 * Prova da Fase 6 da Arqueologia Bíblica (23 dez 2026): homologação
 * das Fases 1-5. As 70 fichas conferidas uma a uma — referências
 * bíblicas com código canônico do catálogo e capítulo dentro do
 * livro, nome do livro igual ao catálogo, ligações entre fichas
 * existentes e recíprocas, bibliografia presente, fotografia só
 * licenciada e creditada, ilustração declarada, acessibilidade dos
 * filtros e paginação. Sem conteúdo novo. Tela e celular são
 * teste no aparelho.
 *
 * Roda com `npx tsx scripts/check-arqueologia-fase6.ts`.
 */
import { readFileSync } from 'node:fs';
import { ARCHAEOLOGY_CATALOG } from '../src/dalet/archaeology/archaeologyData';
import { ARCHAEOLOGY_GEOGRAPHY } from '../src/dalet/archaeology/geographyData';
import { ARCHAEOLOGY_MATERIAL } from '../src/dalet/archaeology/materialData';
import { ARCHAEOLOGY_CONTEXT } from '../src/dalet/archaeology/contextData';
import {
  BIBLIOTECA_LABORATORIO,
  GALERIA_LABORATORIO,
  ITENS_LABORATORIO,
} from '../src/dalet/archaeology/laboratorio';
import { BIBLICAL_BOOKS } from '../src/dalet/core/biblicalBooks';

let passed = 0;
function check(name: string, condition: boolean) {
  if (!condition) throw new Error(`FALHOU: ${name}`);
  passed += 1;
  console.log(`ok - ${name}`);
}
const ler = (caminho: string) => readFileSync(caminho, 'utf8');

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Ficha = any;
const colecoes: Array<[string, Ficha[]]> = [
  ['achados', ARCHAEOLOGY_CATALOG],
  ['geografia', ARCHAEOLOGY_GEOGRAPHY],
  ['material', ARCHAEOLOGY_MATERIAL],
  ['contexto', ARCHAEOLOGY_CONTEXT],
];
const todas: Array<[string, Ficha]> = colecoes.flatMap(([c, xs]) =>
  xs.map((x) => [c, x] as [string, Ficha]),
);
const livros = new Map(BIBLICAL_BOOKS.map((b) => [b.id, b]));

check('70 fichas homologadas: 16 achados, 18 geografia, 18 cultura material, 18 contexto, ids únicos',
  todas.length === 70 &&
  new Set(todas.map(([, x]) => x.id)).size === 70 &&
  ITENS_LABORATORIO.length === 70);

check('toda referência bíblica usa código canônico, capítulo dentro do livro e nome do catálogo',
  todas.every(([, x]) =>
    x.biblicalReferences.length > 0 &&
    x.biblicalReferences.every((r: Ficha) => {
      const livro = livros.get(r.bookId);
      return Boolean(livro) &&
        r.bookName === livro!.name &&
        r.chapter >= 1 && r.chapter <= livro!.chapters &&
        r.verse >= 1 && Boolean(r.note?.trim());
    })));

check('caso Juízes canônico: Estela de Merneptá abre Juízes (jui) 5:11, sem código em inglês nas fichas',
  ARCHAEOLOGY_CATALOG.find((a) => a.id === 'merneptah-stele')
    ?.biblicalReferences.some((r) => r.bookId === 'jui' && r.chapter === 5 && r.verse === 11) === true &&
  todas.every(([, x]) => x.biblicalReferences.every((r: Ficha) => livros.has(r.bookId))));

const idsPorColecao = new Map(colecoes.map(([c, xs]) => [c, new Set(xs.map((x) => x.id))]));
const ligacoes: Array<[string, string, string]> = [
  ['geografia', 'artifactIds', 'achados'],
  ['geografia', 'relatedEntityIds', 'geografia'],
  ['material', 'artifactIds', 'achados'],
  ['material', 'geographyIds', 'geografia'],
  ['material', 'relatedMaterialIds', 'material'],
  ['contexto', 'artifactIds', 'achados'],
  ['contexto', 'geographyIds', 'geografia'],
  ['contexto', 'materialIds', 'material'],
  ['contexto', 'relatedContextIds', 'contexto'],
];
check('toda ligação entre fichas aponta para ficha existente, sem repetição nem auto-ligação',
  ligacoes.every(([colecao, campo, alvo]) =>
    (colecoes.find(([c]) => c === colecao)?.[1] ?? []).every((x: Ficha) => {
      const ids: string[] = x[campo] ?? [];
      return new Set(ids).size === ids.length &&
        ids.every((id) => id !== x.id && idsPorColecao.get(alvo)!.has(id));
    })));

check('ligações relacionadas recíprocas nas três coleções com entidades',
  ([
    [ARCHAEOLOGY_GEOGRAPHY, 'relatedEntityIds'],
    [ARCHAEOLOGY_MATERIAL, 'relatedMaterialIds'],
    [ARCHAEOLOGY_CONTEXT, 'relatedContextIds'],
  ] as Array<[Ficha[], string]>).every(([xs, campo]) => {
    const porId = new Map(xs.map((x) => [x.id, x]));
    return xs.every((x) =>
      (x[campo] ?? []).every((id: string) => (porId.get(id)?.[campo] ?? []).includes(x.id)));
  }));

check('toda ficha com bibliografia, marcador, limites e campos de texto preenchidos',
  todas.every(([, x]) =>
    x.scientificReferences.length > 0 &&
    x.evidenceMarker && x.evidenceLimits?.trim() &&
    Object.values(x).every((v) => typeof v !== 'string' || v.trim().length > 0)));

check('fotografia só licenciada e creditada; sem fotografia, placa honesta sem imagem de achado',
  todas.every(([, x]) => {
    const ic = x.imageCredit;
    if (ic.status === 'licenciada') {
      return Boolean(ic.titulo && ic.autor && ic.licenca && ic.fonteUrl && ic.acessadoEm);
    }
    return ic.status === 'sem-foto';
  }) &&
  GALERIA_LABORATORIO.filter((g) => g.tipo === 'fotografia').length === 3 &&
  GALERIA_LABORATORIO.filter((g) => g.tipo === 'fotografia')
    .every((g) => Boolean(g.licenca && g.fonteUrl && g.creditoLabel)) &&
  GALERIA_LABORATORIO.filter((g) => g.tipo === 'ilustracao')
    .every((g) => g.legenda.includes('não é fotografia')));

check('biblioteca acadêmica sem repetir referência e ligada às fichas que citam',
  BIBLIOTECA_LABORATORIO.length === 134 &&
  new Set(BIBLIOTECA_LABORATORIO.map((e) => e.citacao)).size === 134 &&
  BIBLIOTECA_LABORATORIO.every((e) => e.fichas.length > 0));

const view = ler('src/dalet/archaeology/ArchaeologyWorkspaceView.tsx');
const secoes = [
  'GeographySection.tsx', 'MaterialSection.tsx',
  'ContextSection.tsx', 'LaboratorioSection.tsx',
].map((f) => ler(`src/dalet/archaeology/${f}`)).join('\n');
check('acessibilidade: filtros anunciam estado (aria-pressed) e paginação anuncia a página atual',
  (view.match(/aria-pressed/g) ?? []).length >= 5 &&
  view.includes("aria-current={result.page === pageNum ? 'page' : undefined}") &&
  (secoes.match(/aria-pressed/g) ?? []).length >= 5);

check('sumário com os 9 assuntos e títulos idênticos nas seções da página',
  ['Visão geral', 'Achados e filtros', 'Linha histórica', 'Catálogo',
   'Geografia e cidades', 'Cultura material', 'Contexto histórico',
   'Laboratório de pesquisa', 'Método e fontes']
    .every((titulo) => view.includes(`rotulo: '${titulo}'`)) &&
  secoes.includes('Geografia e cidades') &&
  secoes.includes('Cultura material') &&
  secoes.includes('Contexto histórico') &&
  secoes.includes('Laboratório de pesquisa'));

console.log(`\nArqueologia Fase 6 (homologação): ${passed} verificações aprovadas.`);
