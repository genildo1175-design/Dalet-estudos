/**
 * Prova da exclusão dos Mapas Bíblicos e do print do Atlas
 * (pedido de Genildo, 23 dez 2026): módulo fora do registro,
 * do menu e dos arquivos; tela salva antiga cai no Atlas;
 * botão de print na posição/zoom atuais oferecendo copiar
 * para as Anotações com informações detalhadas da posição;
 * correção Cesareia de Filipe/Banias preservada.
 */
import { existsSync, readFileSync } from 'node:fs';
import { DALET_MODULES } from '../src/dalet/core/modulesRegistry.ts';
import { sanearUltimaTela } from '../src/dalet/core/ultimaTela.ts';

let falhas = 0;
function check(nome: string, condicao: boolean) {
  if (!condicao) {
    falhas += 1;
    console.error(`FALHA: ${nome}`);
  }
}

check(
  'Mapas Bíblicos fora do registro',
  !DALET_MODULES.some((m) => (m.id as string) === 'mapas-biblicos'),
);
check(
  'arquivos dos Mapas Bíblicos apagados',
  !existsSync('src/dalet/modules/MapasBiblicosModule.tsx') &&
    !existsSync('src/dalet/atlas/mapasTematicos.ts') &&
    !existsSync('scripts/check-mapas-biblicos.ts'),
);
const menu = readFileSync('src/dalet/core/navigationMenuData.ts', 'utf8');
check('Mapas Bíblicos fora do menu', !menu.includes('nav-mapas-biblicos'));
const navegacao = readFileSync('src/dalet/core/navigation.ts', 'utf8');
check('Mapas Bíblicos fora dos ids de módulo', !navegacao.includes('mapas-biblicos'));

const ids = new Set(DALET_MODULES.map((m) => m.id as string));
const telaAntiga = sanearUltimaTela(
  { moduleId: 'mapas-biblicos', navItemId: 'nav-mapas-biblicos', scrollTop: 120 },
  ids,
);
check(
  'tela salva antiga dos Mapas abre no Atlas, sem quebrar',
  telaAntiga?.moduleId === 'atlas-biblico' &&
    telaAntiga?.navItemId === 'nav-atlas-biblico' &&
    telaAntiga?.destino === null,
);

const atlas = readFileSync('src/dalet/atlas/SatelliteAtlasView.tsx', 'utf8');
check(
  'botão de print no canto do Atlas',
  atlas.includes('Print do mapa nesta posição, para copiar nas Anotações') &&
    atlas.includes('onCapturarPrint'),
);
check(
  'print captura posição e zoom atuais',
  atlas.includes('map.getCenter()') &&
    atlas.includes('map.getZoom()') &&
    atlas.includes('map.getBounds()'),
);
check(
  'print leva era, lugares visíveis, referências e créditos',
  atlas.includes('Paradas visíveis') &&
    atlas.includes('Lugares visíveis') &&
    atlas.includes('referencias:') &&
    atlas.includes('OpenBible.info (CC BY 4.0)'),
);

const moduloAtlas = readFileSync('src/dalet/modules/AtlasBiblicoModule.tsx', 'utf8');
check(
  'ao fazer o print, oferece copiar para as Anotações',
  moduloAtlas.includes('Copiar para as Anotações') &&
    moduloAtlas.includes('registrarCapturaMapa={registrarCapturaMapa}'),
);
check(
  'nota guarda imagem, detalhe, referência exata e lugares na base única',
  moduloAtlas.includes('criarEntrada') &&
    moduloAtlas.includes('anexos:') &&
    moduloAtlas.includes('lugares: print.lugares') &&
    moduloAtlas.includes("origem: 'atlas'") &&
    moduloAtlas.includes('salvarCaderno'),
);
check(
  'Atlas continua só no Modo Estudo',
  JSON.stringify(
    DALET_MODULES.find((m) => m.id === 'atlas-biblico')?.modos,
  ) === '["estudo"]',
);

const journey = readFileSync('src/dalet/atlas/journeyMaps.ts', 'utf8');
check(
  'Cesareia de Filipe continua em Banias (correção preservada)',
  journey.includes("name: 'Cesareia de Filipe', lat: 33.2486, lon: 35.6944"),
);

if (falhas > 0) {
  console.error(`check-atlas-print: ${falhas} falha(s)`);
  process.exit(1);
}
console.log('check-atlas-print: exclusão e print conferidos.');
