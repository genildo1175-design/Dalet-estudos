#!/usr/bin/env node
/**
 * Cerca de fronteiras do Dalet Estudos (Lote 1 do isolamento do core, 15 dez 2026).
 *
 * Sem dependência nova: só Node. Mapa completo em CORE-FRONTIERAS.md.
 *
 * Zonas de src/dalet/:
 * - core (núcleo): a pasta core/ (contratos, desde o Lote 2) mais o núcleo
 *   antigo ainda espalhado em components, navigation, registry, services,
 *   types, ui, interfaces, data. O core NÃO importa módulo nem ferramenta
 *   (feature). Exceção de desenho: core/modulesRegistry.ts é a raiz de
 *   composição e pode importar os módulos de entrada somente com import()
 *   preguiçoso (React.lazy); import estático de entrada ali é proibido.
 * - core/ é mais duro que o núcleo antigo: não importa ferramenta, entrada
 *   nem as pastas do núcleo antigo (components, navigation, registry,
 *   services, types, ui, interfaces, data). A ponte temporária para data/
 *   foi resolvida no Lote 3 (catálogo dos 66 livros mora em core/).
 * - entrada (modules/): um arquivo por módulo; entrada NÃO importa outra entrada.
 * - feature (ferramentas/domínios): archaeology, atlas, biblioteca,
 *   calendar, characters, chronology, civilizations, linha-do-tempo,
 *   minha-biblioteca (contrato e adaptadores somente leitura da Minha Biblioteca),
 *   concordance, cross-references, exegesis, genealogies, greek-lexicon,
 *   hebrew-lexicon, hermeneutics, interlinear, morphology, notes, symbolism,
 *   semantica, syntax, tabernacle, translation-comparator.
 *   Feature NÃO importa outra feature nem entrada; fala com o core.
 * - composicao: centro/ (bancadas do Centro de Estudos), workspace/
 *   (ambiente multijanelas — arquitetura lote 4, 1 jan 2027), busca/
 *   (busca universal: o índice agrega o acervo de todas as ferramentas)
 *   e assistant/ (assistente: a recuperação agrega as fontes verificáveis
 *   de todas as ferramentas — arquitetura lote 6, 1 jan 2027).
 *   Agregador não é ferramenta: ele compõe as outras, sem base própria
 *   de conteúdo. Composição pode
 *   importar ferramenta e core; NÃO importa entrada, e ferramenta
 *   nem core importam composição. As dívidas dessa fronteira foram
 *   zeradas no lote 7 (1 jan 2027): painéis compõem o módulo pelo
 *   registro central e o menu do Workspace chega ao cabeçalho do
 *   Leitor por encaixe montado na entrada.
 * - api/ (servidor): só importa de src/ a zona data (acervo compartilhado)
 *   e o catálogo dos 66 livros do core (core/biblicalBooks.ts, contrato
 *   compartilhado — correção da IA de 15 dez 2026: o servidor apontava
 *   para a reexportação em data/, que importava o core sem extensão).
 *
 * Grafo do servidor (correção da IA, 15 dez 2026): todo import relativo
 * de valor alcançável de api/ precisa de extensão explícita (.ts) — o
 * Node ESM da Vercel não resolve import sem extensão e a Function morre
 * ao carregar (HTTP 500 em todas as rotas). A varredura é a de
 * scripts/check-servidor.mjs (coletarGrafoServidor), que também importa
 * as rotas com Node puro em `npm run servidor`.
 *
 * Supabase/REST: só o portal de dados do core (core/dataPortal.ts, lugar
 * designado desde o Lote 3) e os arquivos da lista permitida na baseline
 * podem conter '/rest/v1'. A biblioteca cliente do Supabase não entra
 * no cliente (velocidade da abertura, 15 dez 2026): nenhum arquivo de
 * src/ pode conter '@supabase/supabase-js'; ela fica só no servidor
 * (api/). Lugar novo chamando o banco fora do portal = falha.
 *
 * Strong (Lote 4): no cliente, só o dono único (core/strongService.ts)
 * pode conter a consulta à tabela 'strong_entries' ou às RPCs de léxico
 * ('dalet_hebrew_lexicon_search'/'dalet_greek_lexicon_search') como
 * literal de código. Menção em comentário (crase) não é consulta. O
 * servidor (api/) é fronteira separada e fica fora desta regra.
 *
 * Baseline (scripts/fronteiras-baseline.json, datada): dívida atual explícita,
 * aresta por aresta. A cerca nasce verde sem esconder dívida:
 * - aresta nova fora da baseline -> FALHA;
 * - aresta da baseline que sumiu -> FALHA pedindo remover da baseline
 *   (exceções só podem diminuir);
 * - --write-baseline só grava se o resultado for subconjunto da baseline atual
 *   (ou na primeira criação). Aumentar exceção exige editar o JSON à mão,
 *   em revisão, com justificativa no commit.
 */
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, normalize, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { coletarGrafoServidor } from './check-servidor.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BASELINE_PATH = join(ROOT, 'scripts', 'fronteiras-baseline.json');

// player/ é infraestrutura compartilhada do núcleo (rádio que persiste
// ao navegar, miniplayer, fundo musical): casca, Leitor e serviços
// falam com ele; registrado na zona core no lote 1 da arquitetura
// (1 jan 2027), quando as pastas sem zona entraram na cerca.
const CORE = new Set(['core', 'components', 'navigation', 'registry', 'services', 'types', 'ui', 'interfaces', 'data', 'player']);
// Pastas do núcleo antigo que core/ não pode importar (data/ é a ponte
// temporária até o lote do portal de dados).
const CORE_ANTIGO = new Set(['components', 'navigation', 'registry', 'services', 'types', 'ui', 'interfaces', 'data']);
// Lugar designado do Supabase/REST no cliente (Lote 3): o portal de dados.
const PORTAL_DADOS = 'src/dalet/core/dataPortal.ts';
// Dono único do Strong no cliente (Lote 4).
const DONO_STRONG = 'src/dalet/core/strongService.ts';
// Único arquivo do core que o servidor pode importar: o catálogo dos
// 66 livros, contrato compartilhado entre tela e api/ (15 dez 2026).
const CATALOGO_SERVIDOR = 'src/dalet/core/biblicalBooks.ts';
const FEATURE = new Set([
  'archaeology', 'atlas', 'biblioteca', 'calendar', 'characters',
  'chronology', 'civilizations', 'linha-do-tempo', 'concordance', 'cross-references',
  'exegesis', 'genealogies', 'greek-lexicon', 'hebrew-lexicon', 'hermeneutics', 'interlinear',
  'minha-biblioteca', 'nomes',
  'morphology', 'notes', 'symbolism', 'semantica', 'syntax', 'tabernacle', 'translation-comparator',
  // Registradas no lote 1 da arquitetura (1 jan 2027): seções do
  // Laboratório de Idiomas e planos do Devocional saíram de modules/
  // (entrada não importa entrada); oração e sincronização já eram
  // ferramentas sem zona na cerca.
  'idiomas', 'devocional', 'oracao', 'sincronizacao',
  // Telão Fase 1 (1 jan 2027): tela da TV e QR na pasta própria;
  // o serviço dono único mora no core (telaoService), como Strong.
  'telao',
]);
// centro/, workspace/, busca/ e assistant/ são composição: compõem
// ferramentas como uma entrada, sem ser módulo da tela. Podem importar
// ferramenta e core; não importam entrada, e ferramenta nem core
// importam composição. centro registrado no lote 1 da arquitetura
// (1 jan 2027); workspace no lote 4 (1 jan 2027): o ambiente
// multijanelas não é uma ferramenta — o hospedeiro e os adaptadores em
// panels/ só compõem as vistas que cada ferramenta já expõe. busca/ e
// assistant/ no lote 6 (1 jan 2027): busca universal e assistente são
// agregadores por desenho — o índice estático/local da busca e a
// recuperação de fontes do assistente leem o acervo/provedores de
// todas as ferramentas; nenhuma ferramenta importa busca/assistant
// (conferido: só entradas e o painel do Workspace os compõem).
const COMPOSICAO = new Set(['centro', 'workspace', 'busca', 'assistant']);

function zoneOf(path) {
  const parts = path.split('/');
  if (parts[0] === 'api') return 'api';
  if (parts.length >= 3 && parts[1] === 'dalet') return parts[2];
  return 'app';
}
function kindOf(zone) {
  if (CORE.has(zone)) return 'core';
  if (FEATURE.has(zone)) return 'feature';
  if (COMPOSICAO.has(zone)) return 'composicao';
  if (zone === 'modules') return 'entry';
  return zone;
}

function listFiles(dir) {
  const out = [];
  for (const name of readdirSync(join(ROOT, dir))) {
    const rel = `${dir}/${name}`;
    if (statSync(join(ROOT, rel)).isDirectory()) out.push(...listFiles(rel));
    else if (/\.tsx?$/.test(name)) out.push(rel);
  }
  return out;
}

const IMPORT_RE = /(import\s*\(\s*|from\s+|import\s+)['"]([^'"]+)['"]/g;
const REST_RE = /\/rest\/v1/;
const SUPABASE_LIB_RE = /@supabase\/supabase-js/;
const STRONG_RE = /['"]strong_entries['"]|['"]dalet_(?:hebrew|greek)_lexicon_search['"]/;

function collect() {
  const files = [...listFiles('src'), ...listFiles('api'), 'server.ts'];
  const edges = new Set(); // violações de fronteira (arestas)
  const restFiles = new Set(); // arquivos que chamam Supabase/REST
  const strongFiles = new Set(); // cliente consultando Strong fora do dono
  const supabaseLibFiles = new Set(); // biblioteca cliente do Supabase em src/
  for (const file of files) {
    const text = readFileSync(join(ROOT, file), 'utf8');
    if (REST_RE.test(text) && file !== PORTAL_DADOS) restFiles.add(file);
    if (file.startsWith('src/') && SUPABASE_LIB_RE.test(text)) {
      supabaseLibFiles.add(file);
    }
    if (
      file.startsWith('src/') &&
      file !== DONO_STRONG &&
      STRONG_RE.test(text)
    ) {
      strongFiles.add(file);
    }
    for (const match of text.matchAll(IMPORT_RE)) {
      const [, prefix, spec] = match;
      let target;
      if (spec.startsWith('.')) target = normalize(join(dirname(file), spec)).replaceAll('\\', '/');
      else if (spec.startsWith('@/')) target = spec.slice(2);
      else continue;
      if (!target.startsWith('src/') && !target.startsWith('api/')) continue;
      if (/\.(css|jpg|jpeg|png|svg|webp|mp3|json)$/.test(target)) continue;
      const fromZone = zoneOf(file);
      const toZone = zoneOf(target);
      const fromKind = kindOf(fromZone);
      const toKind = kindOf(toZone);
      const dynamic = prefix.startsWith('import(');
      let rule = null;
      if (fromKind === 'entry' && toKind === 'entry' && file !== target) rule = 'entrada->entrada';
      else if (
        (file === 'src/dalet/core/modulesRegistry.ts' ||
          file === 'src/dalet/core/precargaModulo.ts') &&
        toKind === 'entry'
      ) {
        // Raiz de composição e pré-carga do destino: só import()
        // preguiçoso do mesmo chunk do registro; estático é proibido.
        if (!dynamic) rule = 'core-registry->entrada-estatico';
      } else if (fromKind === 'composicao' && toKind === 'entry') rule = 'composicao->entrada';
      else if (fromKind === 'feature' && toKind === 'composicao') rule = 'feature->composicao';
      else if (fromKind === 'core' && toKind === 'composicao') rule = 'core->composicao';
      else if (fromZone === 'core' && CORE_ANTIGO.has(toZone)) rule = 'core->core-antigo';
      else if (fromKind === 'core' && (toKind === 'feature' || toKind === 'entry')) rule = 'core->feature';
      else if (fromKind === 'feature' && toKind === 'feature' && fromZone !== toZone) rule = 'feature->feature';
      else if (fromKind === 'feature' && toKind === 'entry') rule = 'feature->entrada';
      else if (
        fromKind === 'api' &&
        target.startsWith('src/') &&
        toZone !== 'data' &&
        target !== CATALOGO_SERVIDOR
      ) rule = 'api->src';
      if (rule) edges.add(`${rule}: ${file} -> ${target}`);
    }
  }
  return { edges: [...edges].sort(), restFiles: [...restFiles].sort(), strongFiles: [...strongFiles].sort(), supabaseLibFiles: [...supabaseLibFiles].sort() };
}

const current = collect();
// Grafo do servidor: import relativo de valor sem extensão alcançável
// de api/ derruba todas as rotas na Vercel (15 dez 2026). Sem baseline:
// é erro, não dívida.
const servidorProblemas = coletarGrafoServidor(ROOT).problemas;
const writeBaseline = process.argv.includes('--write-baseline');

if (writeBaseline) {
  if (existsSync(BASELINE_PATH)) {
    const old = JSON.parse(readFileSync(BASELINE_PATH, 'utf8'));
    const oldEdges = new Set(old.arestasExcecao ?? []);
    const oldRest = new Set(old.supabasePermitido ?? []);
    const grown = [
      ...current.edges.filter((e) => !oldEdges.has(e)),
      ...current.restFiles.filter((f) => !oldRest.has(f)),
      ...servidorProblemas,
    ];
    if (grown.length > 0) {
      console.error('RECUSADO: --write-baseline só diminui exceções. Novas violações encontradas:');
      for (const g of grown) console.error(`  + ${g}`);
      process.exit(1);
    }
  }
  const baseline = {
    geradoEm: '2026-12-15',
    nota: 'Dívida de fronteira conhecida do isolamento do core (Lote 1, reduzida nos lotes seguintes). Exceções só podem diminuir; aumentar exige edição manual revisada deste arquivo.',
    arestasExcecao: current.edges,
    supabasePermitido: current.restFiles,
  };
  writeFileSync(BASELINE_PATH, `${JSON.stringify(baseline, null, 2)}\n`);
  console.log(`Baseline gravada: ${current.edges.length} arestas de exceção, ${current.restFiles.length} arquivos com Supabase/REST permitido.`);
  process.exit(0);
}

if (!existsSync(BASELINE_PATH)) {
  console.error('Baseline ausente: rode `npm run fronteiras:baseline` uma vez para criá-la.');
  process.exit(1);
}
const baseline = JSON.parse(readFileSync(BASELINE_PATH, 'utf8'));
const baseEdges = new Set(baseline.arestasExcecao ?? []);
const baseRest = new Set(baseline.supabasePermitido ?? []);
const problems = [];

for (const edge of current.edges) {
  if (!baseEdges.has(edge)) problems.push(`NOVA violação de fronteira: ${edge}`);
}
for (const edge of baseEdges) {
  if (!current.edges.includes(edge)) {
    problems.push(`Exceção resolvida, remova da baseline (rode npm run fronteiras:baseline): ${edge}`);
  }
}
for (const file of current.restFiles) {
  if (!baseRest.has(file)) problems.push(`NOVO lugar chamando Supabase/REST fora da lista permitida: ${file}`);
}
for (const file of baseRest) {
  if (!current.restFiles.includes(file)) {
    problems.push(`Arquivo não chama mais Supabase/REST, remova da baseline (rode npm run fronteiras:baseline): ${file}`);
  }
}

for (const file of current.supabaseLibFiles) {
  problems.push(
    `Biblioteca cliente do Supabase no cliente (portal fala REST direto): ${file}`,
  );
}

for (const file of current.strongFiles) {
  problems.push(
    `Consulta Strong fora do dono único (core/strongService.ts): ${file}`,
  );
}

for (const problema of servidorProblemas) {
  problems.push(problema);
}

if (problems.length > 0) {
  console.error(`Cerca de fronteiras: ${problems.length} problema(s). Mapa e regras em CORE-FRONTIERAS.md.`);
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log(
  `Cerca de fronteiras OK: nenhuma violação nova. Dívida conhecida na baseline de ${baseline.geradoEm}: ` +
    `${baseEdges.size} arestas de exceção, ${baseRest.size} arquivos com Supabase/REST permitido.`,
);
