/**
 * Prova da Fase 4 da Arqueologia Bíblica (22 dez 2026, pedida por
 * Genildo às 22:10 -03): contexto histórico como entidades próprias
 * ligadas aos 16 registros, à geografia e à cultura material, sem
 * duplicar Povos/Personagens/Linha do Tempo; busca/filtros cobrindo
 * o novo; imagem padrão da aplicação declarada como ilustração,
 * nunca foto de achado; datas aproximadas como "cerca de"; sem
 * tabela nova, sem API paga. Tela e celular são teste no aparelho.
 *
 * Roda com `npx tsx scripts/check-arqueologia-fase4.ts`.
 */
import { readFileSync } from 'node:fs';
import { ARCHAEOLOGY_CATALOG } from '../src/dalet/archaeology/archaeologyData';
import { ARCHAEOLOGY_GEOGRAPHY } from '../src/dalet/archaeology/geographyData';
import { ARCHAEOLOGY_MATERIAL } from '../src/dalet/archaeology/materialData';
import { ARCHAEOLOGY_CONTEXT } from '../src/dalet/archaeology/contextData';
import { filtrarContexto } from '../src/dalet/archaeology/archaeologyProvider';
import { decodeDestinoLegado, encodeDestino } from '../src/dalet/core/destinos';

let passed = 0;
function check(name: string, condition: boolean) {
  if (!condition) throw new Error(`FALHOU: ${name}`);
  passed += 1;
  console.log(`ok - ${name}`);
}
const ler = (caminho: string) => readFileSync(caminho, 'utf8');
const view = ler('src/dalet/archaeology/ArchaeologyWorkspaceView.tsx');
const secao = ler('src/dalet/archaeology/ContextSection.tsx');
const ficha = ler('src/dalet/archaeology/ContextDossierPanel.tsx');
const busca = ler('src/dalet/busca/buscaIndiceEstatico.ts');

const porTipo = (k: string) => ARCHAEOLOGY_CONTEXT.filter((e) => e.kind === k).length;
check('leva completa: 18 fichas (4 povos, 4 impérios, 5 personagens, 5 eventos)',
  ARCHAEOLOGY_CONTEXT.length === 18 && porTipo('povo') === 4 &&
  porTipo('imperio') === 4 && porTipo('personagem') === 5 &&
  porTipo('evento') === 5);

check('ids estáveis e únicos, ficha completa sem cartão vazio',
  new Set(ARCHAEOLOGY_CONTEXT.map((e) => e.id)).size === 18 &&
  ARCHAEOLOGY_CONTEXT.every((e) =>
    e.nome && e.nomeHistorico && e.datacaoLabel && e.territorio &&
    e.evidencia.length > 80 && e.historia.length > 80 &&
    e.relacaoBiblica && e.interpretacao && e.evidenceLimits &&
    e.evidenceMarker && e.imagemPadrao &&
    e.biblicalReferences.length > 0 && e.scientificReferences.length > 0));

const artifactIds = new Set(ARCHAEOLOGY_CATALOG.map((a) => a.id));
const geographyIds = new Set(ARCHAEOLOGY_GEOGRAPHY.map((e) => e.id));
const materialIds = new Set(ARCHAEOLOGY_MATERIAL.map((e) => e.id));
const contextIds = new Set(ARCHAEOLOGY_CONTEXT.map((e) => e.id));
check('ligações contexto↔registro↔lugar↔material↔contexto resolvem de verdade',
  ARCHAEOLOGY_CONTEXT.every((e) =>
    e.artifactIds.every((id) => artifactIds.has(id)) &&
    e.geographyIds.every((id) => geographyIds.has(id)) &&
    e.materialIds.every((id) => materialIds.has(id)) &&
    e.relatedContextIds.every((id) => contextIds.has(id) && id !== e.id)));

check('imagem padrão da aplicação declarada como ilustração, sem foto sem licença',
  ARCHAEOLOGY_CONTEXT.every((e) => e.imageCredit.status === 'sem-foto') &&
  ficha.includes('Ilustração padrão da aplicação') &&
  ficha.includes('não é fotografia') &&
  secao.includes('CONTEXT_IMAGES'));

check('busca e filtros da Fase 1 cobrem o contexto histórico',
  filtrarContexto({ searchQuery: 'ezequias', testament: 'todos', region: 'todas', kind: 'todos' })
    .some((e) => e.id === 'ctx-ezequias') &&
  filtrarContexto({ searchQuery: '', testament: 'NT', region: 'todas', kind: 'todos' })
    .every((e) => e.testament.includes('NT')) &&
  filtrarContexto({ searchQuery: '', testament: 'todos', region: 'Roma', kind: 'todos' })
    .every((e) => e.filterRegions.includes('Roma')) &&
  filtrarContexto({ searchQuery: '', testament: 'todos', region: 'todas', kind: 'evento' })
    .length === 5);

check('cronologia ordenada por ano, do mais antigo ao mais recente',
  (() => {
    const eventos = filtrarContexto({ searchQuery: '', testament: 'todos', region: 'todas', kind: 'evento' });
    return eventos.every((e, i) => i === 0 || eventos[i - 1].anoOrdenacao <= e.anoOrdenacao);
  })());

check('sumário e seção com o mesmo título, busca universal cobrindo o novo',
  view.includes("{ id: 'arqueologia-contexto', rotulo: 'Contexto histórico' }") &&
  secao.includes('id="arqueologia-contexto"') &&
  secao.includes('Contexto histórico') &&
  busca.includes("'arqueologia-contexto'"));

check('destino da busca universal abre a ficha exata',
  (() => {
    const destino = { tipo: 'entidade-arqueologica' as const, id: 'ctx-ezequias' };
    const volta = decodeDestinoLegado(encodeDestino(destino));
    return volta?.tipo === 'entidade-arqueologica' && volta.id === 'ctx-ezequias';
  })());

console.log(`\nArqueologia Fase 4: ${passed} verificações aprovadas.`);
