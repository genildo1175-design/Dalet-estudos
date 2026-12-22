/**
 * Prova da Fase 1 da Arqueologia Bíblica (22 dez 2026, prompt
 * master de Genildo, auditoria Fase 0 aprovada): estrutura
 * editorial em revista, visão geral com indicadores do acervo
 * real, busca/filtros, ficha completa dos 16 registros com
 * separação evidência/informação/relação/interpretação/hipótese/
 * limites, marcador de segurança e licença/crédito de imagem
 * conferidos um a um. Ilustração gerada nunca como foto do
 * achado. Sem tabela nova, sem API paga. Tela e celular são
 * teste no aparelho dele — build verde não é prova visual.
 *
 * Roda com `npx tsx scripts/check-arqueologia-fase1.ts`.
 */
import { readFileSync } from 'node:fs';
import { ARCHAEOLOGY_CATALOG } from '../src/dalet/archaeology/archaeologyData';

let passed = 0;
function check(name: string, condition: boolean) {
  if (!condition) throw new Error(`FALHOU: ${name}`);
  passed += 1;
  console.log(`ok - ${name}`);
}
const ler = (caminho: string) => readFileSync(caminho, 'utf8');

const view = ler('src/dalet/archaeology/ArchaeologyWorkspaceView.tsx');
const ficha = ler('src/dalet/archaeology/ArchaeologyDossierPanel.tsx');
const provider = ler('src/dalet/archaeology/archaeologyProvider.ts');
const contratos = ler('src/dalet/archaeology/contracts.ts');
const dados = ler('src/dalet/archaeology/archaeologyData.ts');

check('acervo real com 16 registros completos',
  ARCHAEOLOGY_CATALOG.length === 16 &&
  ARCHAEOLOGY_CATALOG.every((i) =>
    i.archaeologicalEvidence && i.academicHypothesis &&
    i.religiousInterpretation && i.evidenceLimits &&
    i.evidenceMarker && i.scientificReferences.length > 0 &&
    i.biblicalReferences.length > 0));

check('nenhuma ilustração gerada como foto do achado',
  !dados.includes('artifact_') &&
  ARCHAEOLOGY_CATALOG.every((i) =>
    i.imageCredit.status === 'licenciada' ? Boolean(i.imageUrl) : !i.imageUrl));

const licenciadas = ARCHAEOLOGY_CATALOG.filter((i) => i.imageCredit.status === 'licenciada');
check('fotografias licenciadas com crédito completo conferido',
  licenciadas.length === 3 &&
  licenciadas.every((i) =>
    i.imageCredit.autor && i.imageCredit.licenca &&
    i.imageCredit.fonteUrl?.startsWith('https://commons.wikimedia.org/') &&
    i.imageCredit.acessadoEm));

check('contrato de imagem, marcador e limites obrigatórios',
  contratos.includes('ArchaeologyImageCredit') &&
  contratos.includes('ArchaeologyEvidenceMarker') &&
  contratos.includes('evidenceLimits: string'));

check('visão geral com indicadores calculados do acervo real',
  view.includes('indicadoresDoAcervo') &&
  view.includes('catalogo.length') &&
  view.includes('id="arqueologia-visao"') &&
  view.includes('Destaques do acervo'));

check('sumário só com seções existentes',
  ['arqueologia-visao', 'arqueologia-acervo', 'arqueologia-linha',
   'arqueologia-catalogo', 'arqueologia-metodo']
    .every((id) => view.includes(`id="${id}"`) && view.includes(`id: '${id}'`)));

check('busca e filtros por relação e ordenação',
  view.includes('RELATION_OPTIONS') &&
  provider.includes('params.relation') &&
  provider.includes("params.sort === 'nome'") &&
  provider.includes('normalizeText'));

check('ficha separa evidência, informação, relação, hipótese e limites',
  ficha.includes('Evidência arqueológica material') &&
  ficha.includes('Informação histórica') &&
  ficha.includes('Relação bíblica — passagens relacionadas') &&
  ficha.includes('Hipótese acadêmica e debate') &&
  ficha.includes('Limites da evidência') &&
  ficha.includes('MARKER_LABELS[artifact.evidenceMarker]'));

check('crédito e licença visíveis na ficha, ausência declarada',
  ficha.includes('Fotografia: {artifact.imageCredit.autor}') &&
  ficha.includes('fonte e licença') &&
  ficha.includes('Sem fotografia licenciada neste registro'));

check('referências clicáveis e destino da busca universal intactos',
  ficha.includes('hostBridge.openVerseInReader') &&
  view.includes("initialDestino?.tipo !== 'artefato'"));

console.log(`\n${passed} verificações da Fase 1 da Arqueologia aprovadas.`);
