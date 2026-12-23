/**
 * Prova dos Mapas Bíblicos (23 dez 2026): doze mapas próprios
 * (índice + onze temas), página no padrão Genealogias, entrada
 * única, referências com destino exato, coordenadas dentro do
 * enquadramento, rotas esquemáticas declaradas e Cesareia de
 * Filipe na coordenada corrigida de Banias, fora de Tel Dã.
 */
import { readFileSync } from 'node:fs';
import { DALET_MODULES } from '../src/dalet/core/modulesRegistry.ts';
import { BIBLICAL_BOOKS } from '../src/dalet/core/biblicalBooks.ts';
import { MAPAS_TEMATICOS } from '../src/dalet/atlas/mapasTematicos.ts';

let falhas = 0;
function check(nome: string, condicao: boolean) {
  if (!condicao) {
    falhas += 1;
    console.error(`FALHA: ${nome}`);
  }
}

const modulo = DALET_MODULES.filter((m) => m.id === 'mapas-biblicos');
check('mapas registrados uma única vez', modulo.length === 1);
check('mapas só no Modo Estudo nesta etapa, como o Atlas',
  JSON.stringify(modulo[0]?.modos) === '["estudo"]');

check('onze temas + índice = doze mapas', MAPAS_TEMATICOS.length === 11);
const titulosEsperados = [
  'O Mundo dos Patriarcas',
  'Do Êxodo até Canaã',
  'A Terra das Doze Tribos',
  'Reino de Davi e Salomão',
  'Profetas de Israel e Judá',
  'Impérios Assírio e Babilônico',
  'Jerusalém: Tempos de Jesus',
  'Ministério de Jesus',
  'Primeiras Viagens: Apóstolos',
  'Viagens de Paulo',
  'O Império Romano',
];
check('temas na ordem do índice clássico',
  JSON.stringify(MAPAS_TEMATICOS.map((m) => m.titulo)) === JSON.stringify(titulosEsperados));

for (const mapa of MAPAS_TEMATICOS) {
  const [lonMin, latMin, lonMax, latMax] = mapa.quadro;
  check(`${mapa.titulo}: lugares dentro do enquadramento`,
    mapa.lugares.every((l) => l.lon >= lonMin && l.lon <= lonMax && l.lat >= latMin && l.lat <= latMax));
  check(`${mapa.titulo}: período aproximado como "cerca de"`,
    mapa.periodo.includes('cerca de'));
  check(`${mapa.titulo}: referências com destino exato válido`,
    mapa.lugares.every((l) => {
      const livro = BIBLICAL_BOOKS.find((b) => b.id === l.bookId);
      return Boolean(livro) && l.chapter >= 1 && l.chapter <= livro!.chapters && l.verse >= 1;
    }));
  if (mapa.rota) {
    check(`${mapa.titulo}: rota esquemática declarada e índices válidos`,
      Boolean(mapa.rotaNome?.includes('esquemática')) &&
        mapa.rota.every((i) => i >= 0 && i < mapa.lugares.length));
  }
}

// Cesareia de Filipe corrigida: Banias, não Tel Dã.
const ministerio = MAPAS_TEMATICOS.find((m) => m.id === 'ministerio-de-jesus');
const cesareia = ministerio?.lugares.find((l) => l.nome === 'Cesareia de Filipe');
check('Cesareia de Filipe em Banias (33.2486, 35.6944)',
  cesareia?.lat === 33.2486 && cesareia?.lon === 35.6944);
for (const arquivo of [
  'src/dalet/atlas/journeyMaps.ts',
  'src/dalet/atlas/atlasTimeline.ts',
  'src/dalet/atlas/atlasData.ts',
  'src/dalet/linha-do-tempo/dados.ts',
]) {
  const fonte = readFileSync(arquivo, 'utf8');
  check(`${arquivo}: sem Cesareia de Filipe sobre Tel Dã`,
    !/Cesareia de Filipe[^\n]*33\.2491/.test(fonte) && fonte.includes('35.6944'));
}

const pagina = readFileSync('src/dalet/modules/MapasBiblicosModule.tsx', 'utf8');
check('página no padrão Genealogias (SumarioRevista)', pagina.includes('SumarioRevista'));
check('manchete DALET | MAPAS', pagina.includes('DALET | MAPAS'));
check('índice dos mapas como primeira seção', pagina.includes('Índice dos Mapas'));
check('fontes e limites declarados', pagina.includes('Fontes e limites'));
check('crédito OpenBible CC BY 4.0 e Pleiades CC BY 3.0',
  pagina.includes('CC BY 4.0') && pagina.includes('CC BY 3.0'));
check('links abrem o Leitor pelo destino exato',
  pagina.includes('abrirVersiculo(l.bookId, l.chapter, l.verse)'));
check('integração com o Atlas sem duplicar', pagina.includes("onNavigateModule('atlas-biblico')"));
check('sem bastidores na tela',
  !/em breve|em preparação|theword|módulo de terceiros/i.test(
    pagina.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, ''),
  ));

const menu = readFileSync('src/dalet/core/navigationMenuData.ts', 'utf8');
check('entrada única dos mapas no menu', (menu.match(/nav-mapas-biblicos/g) ?? []).length === 1);

if (falhas > 0) {
  console.error(`check-mapas-biblicos: ${falhas} falha(s)`);
  process.exit(1);
}
console.log('check-mapas-biblicos: doze mapas conferidos.');
