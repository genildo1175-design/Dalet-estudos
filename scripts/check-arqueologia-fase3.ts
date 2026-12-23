/**
 * Prova da Fase 3 da Arqueologia Bíblica (22 dez 2026, aprovada por
 * Genildo às 20:59 -03): cultura material como entidades próprias
 * ligadas aos 16 registros, às 18 entidades geográficas e às
 * referências; busca/filtros cobrindo o novo; sem foto sem licença,
 * sem transcrição fictícia, sem tabela nova, sem API paga. Tela e
 * celular são teste no aparelho dele.
 *
 * Roda com `npx tsx scripts/check-arqueologia-fase3.ts`.
 */
import { readFileSync } from 'node:fs';
import { ARCHAEOLOGY_CATALOG } from '../src/dalet/archaeology/archaeologyData';
import { ARCHAEOLOGY_GEOGRAPHY } from '../src/dalet/archaeology/geographyData';
import { ARCHAEOLOGY_MATERIAL } from '../src/dalet/archaeology/materialData';
import { filtrarMaterial } from '../src/dalet/archaeology/archaeologyProvider';
import { decodeDestinoLegado, encodeDestino } from '../src/dalet/core/destinos';

let passed = 0;
function check(name: string, condition: boolean) {
  if (!condition) throw new Error(`FALHOU: ${name}`);
  passed += 1;
  console.log(`ok - ${name}`);
}
const ler = (caminho: string) => readFileSync(caminho, 'utf8');
const view = ler('src/dalet/archaeology/ArchaeologyWorkspaceView.tsx');
const secao = ler('src/dalet/archaeology/MaterialSection.tsx');
const ficha = ler('src/dalet/archaeology/MaterialDossierPanel.tsx');
const busca = ler('src/dalet/busca/buscaIndiceEstatico.ts');

const porTipo = (k: string) => ARCHAEOLOGY_MATERIAL.filter((e) => e.kind === k).length;
check('leva completa: 18 fichas (4 inscrições, 4 manuscritos, 3 cerâmicas, 3 moedas, 2 monumentos, 2 objetos)',
  ARCHAEOLOGY_MATERIAL.length === 18 && porTipo('inscricao') === 4 &&
  porTipo('manuscrito') === 4 && porTipo('ceramica') === 3 &&
  porTipo('moeda') === 3 && porTipo('monumento') === 2 && porTipo('objeto') === 2);

check('ids estáveis e únicos, ficha completa sem cartão vazio',
  new Set(ARCHAEOLOGY_MATERIAL.map((e) => e.id)).size === 18 &&
  ARCHAEOLOGY_MATERIAL.every((e) =>
    e.nome && e.nomeTecnico && e.datacaoLabel && e.localDescoberta &&
    e.conservacao && e.material && e.evidencia.length > 80 &&
    e.historia.length > 80 && e.relacaoBiblica && e.interpretacao &&
    e.evidenceLimits && e.evidenceMarker &&
    e.biblicalReferences.length > 0 && e.scientificReferences.length > 0));

const artifactIds = new Set(ARCHAEOLOGY_CATALOG.map((a) => a.id));
const geographyIds = new Set(ARCHAEOLOGY_GEOGRAPHY.map((e) => e.id));
const materialIds = new Set(ARCHAEOLOGY_MATERIAL.map((e) => e.id));
check('ligações material↔registro↔lugar↔material resolvem de verdade',
  ARCHAEOLOGY_MATERIAL.every((e) =>
    e.artifactIds.every((id) => artifactIds.has(id)) &&
    e.geographyIds.every((id) => geographyIds.has(id)) &&
    e.relatedMaterialIds.every((id) => materialIds.has(id) && id !== e.id)));

check('nenhuma foto sem licença nesta leva; placa honesta e selo de IA na ficha',
  ARCHAEOLOGY_MATERIAL.every((e) => e.imageCredit.status === 'sem-foto') &&
  ficha.includes('Sem fotografia licenciada nesta ficha') &&
  ficha.includes('nunca como fotografia de'));

check('busca e filtros da Fase 1 cobrem a cultura material',
  filtrarMaterial({ searchQuery: 'ezequias', testament: 'todos', region: 'todas', kind: 'todos' })
    .some((e) => e.id === 'mat-bula-ezequias') &&
  filtrarMaterial({ searchQuery: '', testament: 'NT', region: 'todas', kind: 'moeda' })
    .every((e) => e.testament.includes('NT') && e.kind === 'moeda') &&
  filtrarMaterial({ searchQuery: 'qumran', testament: 'todos', region: 'Judá', kind: 'manuscrito' })
    .length >= 2);

check('sumário com a seção nova e indicador recalculado',
  view.includes("id: 'arqueologia-material'") &&
  secao.includes('id="arqueologia-material"') &&
  view.includes("rotulo: 'Cultura material'"));

check('ficha: evidência, história, relação clicável, interpretação, limites, bibliografia',
  ficha.includes('Evidência material') && ficha.includes('Informação histórica') &&
  ficha.includes('Interpretação acadêmica e hipótese') &&
  ficha.includes('Limites da evidência') && ficha.includes('Bibliografia verificável') &&
  ficha.includes('hostBridge.openVerseInReader'));

check('persistência das opções e variante enxuta com container queries',
  secao.includes('dalet-arqueologia-material-v1') &&
  secao.includes('@container') && secao.includes('@lg:grid-cols-2') &&
  view.includes('compact?: boolean'));

check('busca universal abre a ficha exata por destino tipado',
  busca.includes("'arqueologia-material'") &&
  encodeDestino(decodeDestinoLegado('entidade-arqueologica:mat-bula-ezequias')) ===
    'entidade-arqueologica:mat-bula-ezequias');

console.log(`\n${passed} verificações da Fase 3 da Arqueologia aprovadas.`);
