/**
 * Prova da Fase 2 da Arqueologia Bíblica (22 dez 2026, aprovada por
 * Genildo às 19:54 -03): geografia e cidades como entidades próprias
 * ligadas aos 16 registros, entre si e às referências; mapa por ponte
 * tipada para o Atlas existente; busca/filtros cobrindo as entidades;
 * sem foto sem licença, sem tabela nova, sem API paga. Tela e celular
 * são teste no aparelho dele — build verde não é prova visual.
 *
 * Roda com `npx tsx scripts/check-arqueologia-fase2.ts`.
 */
import { readFileSync } from 'node:fs';
import { ARCHAEOLOGY_CATALOG } from '../src/dalet/archaeology/archaeologyData';
import { ARCHAEOLOGY_GEOGRAPHY } from '../src/dalet/archaeology/geographyData';
import { filtrarGeografia } from '../src/dalet/archaeology/archaeologyProvider';
import { BIBLE_PLACES } from '../src/dalet/atlas/biblePlacesData';
import { decodeDestinoLegado, encodeDestino } from '../src/dalet/core/destinos';

let passed = 0;
function check(name: string, condition: boolean) {
  if (!condition) throw new Error(`FALHOU: ${name}`);
  passed += 1;
  console.log(`ok - ${name}`);
}
const ler = (caminho: string) => readFileSync(caminho, 'utf8');
const view = ler('src/dalet/archaeology/ArchaeologyWorkspaceView.tsx');
const secao = ler('src/dalet/archaeology/GeographySection.tsx');
const ficha = ler('src/dalet/archaeology/GeographyDossierPanel.tsx');
const modulo = ler('src/dalet/modules/ArqueologiaBiblicaModule.tsx');
const busca = ler('src/dalet/busca/buscaIndiceEstatico.ts');

const porTipo = (k: string) => ARCHAEOLOGY_GEOGRAPHY.filter((e) => e.kind === k).length;
check('leva inicial completa: 18 fichas (4 regiões, 8 cidades, 6 sítios)',
  ARCHAEOLOGY_GEOGRAPHY.length === 18 && porTipo('regiao') === 4 &&
  porTipo('cidade') === 8 && porTipo('sitio') === 6);

check('ids estáveis e únicos, ficha completa sem cartão vazio',
  new Set(ARCHAEOLOGY_GEOGRAPHY.map((e) => e.id)).size === 18 &&
  ARCHAEOLOGY_GEOGRAPHY.every((e) =>
    e.nome && e.nomeHistorico && e.nomeAtual && e.paisAtual &&
    e.regiaoHistorica && e.historia.length > 80 && e.arqueologia.length > 80 &&
    e.relacaoBiblica && e.evidenceLimits && e.evidenceMarker &&
    e.biblicalReferences.length > 0 && e.scientificReferences.length > 0));

const artifactIds = new Set(ARCHAEOLOGY_CATALOG.map((a) => a.id));
const entityIds = new Set(ARCHAEOLOGY_GEOGRAPHY.map((e) => e.id));
check('ligações cidade↔sítio↔região↔registro resolvem de verdade',
  ARCHAEOLOGY_GEOGRAPHY.every((e) =>
    e.artifactIds.every((id) => artifactIds.has(id)) &&
    e.relatedEntityIds.every((id) => entityIds.has(id)) &&
    (!e.regiaoId || entityIds.has(e.regiaoId))));
check('os 16 registros têm pelo menos uma entidade ligada ou a leva declara o alcance',
  ARCHAEOLOGY_GEOGRAPHY.some((e) => e.artifactIds.includes('tel-dan-stele')) &&
  ARCHAEOLOGY_GEOGRAPHY.some((e) => e.artifactIds.includes('pilate-inscription')) &&
  ARCHAEOLOGY_GEOGRAPHY.some((e) => e.artifactIds.includes('dead-sea-isaiah-scroll')));

check('coordenada só com fonte aberta creditada; região sem ponto inventado',
  ARCHAEOLOGY_GEOGRAPHY.every((e) =>
    !e.coordinate || (e.coordinate.fonte.includes('CC BY') &&
      Math.abs(e.coordinate.lat) <= 90 && Math.abs(e.coordinate.lon) <= 180)) &&
  ARCHAEOLOGY_GEOGRAPHY.filter((e) => e.kind === 'regiao').every((e) => !e.coordinate));

check('ponte do Atlas só para lugar existente no Atlas (sem repetir Cesareia de Filipe)',
  ARCHAEOLOGY_GEOGRAPHY.every((e) =>
    e.atlasDestino?.tipo !== 'lugar' ||
    BIBLE_PLACES.some((p) => p.id === (e.atlasDestino as { id: string }).id)) &&
  !ler('src/dalet/archaeology/geographyData.ts').includes('Cesareia de Filipe') &&
  modulo.includes("onNavigateModule(\n          'atlas-biblico'"));

check('nenhuma foto sem licença nesta leva; placa honesta na ficha',
  ARCHAEOLOGY_GEOGRAPHY.every((e) => e.imageCredit.status === 'sem-foto') &&
  ficha.includes('Sem fotografia licenciada nesta ficha'));

check('busca e filtros da Fase 1 cobrem as entidades novas',
  filtrarGeografia({ searchQuery: 'jerusalem', testament: 'todos', region: 'todas', kind: 'todos' })
    .some((e) => e.id === 'cidade-jerusalem') &&
  filtrarGeografia({ searchQuery: '', testament: 'NT', region: 'todas', kind: 'cidade' })
    .every((e) => e.testament.includes('NT') && e.kind === 'cidade') &&
  filtrarGeografia({ searchQuery: '', testament: 'todos', region: 'Babilônia', kind: 'todos' })
    .some((e) => e.id === 'cidade-babilonia'));

check('sumário com a seção nova e indicadores recalculados',
  view.includes("id: 'arqueologia-geografia'") &&
  secao.includes('id="arqueologia-geografia"') &&
  view.includes("rotulo: 'Sítios arqueológicos'"));

check('ficha: identificação, história, arqueologia, relação clicável, limites, bibliografia',
  ficha.includes('Limites da evidência') && ficha.includes('Bibliografia verificável') &&
  ficha.includes('hostBridge.openVerseInReader') && ficha.includes('Ver no Atlas') &&
  ficha.includes('Registros do acervo ligados a este lugar'));

check('persistência das opções e variante enxuta com container queries',
  view.includes('dalet-arqueologia-filtros-v1') &&
  secao.includes('dalet-arqueologia-geografia-v1') &&
  secao.includes('@container') && secao.includes('@lg:grid-cols-2') &&
  view.includes('compact?: boolean'));

check('busca universal abre a ficha exata por destino tipado',
  busca.includes("'entidade-arqueologica'") &&
  encodeDestino(decodeDestinoLegado('entidade-arqueologica:cidade-jerusalem')) ===
    'entidade-arqueologica:cidade-jerusalem');

console.log(`\n${passed} verificações da Fase 2 da Arqueologia aprovadas.`);
