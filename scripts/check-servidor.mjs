#!/usr/bin/env node
/**
 * Prova do grafo do servidor (correção da IA, 15 dez 2026).
 *
 * As rotas de `api/` rodam como Vercel Functions: o TypeScript vira
 * JavaScript e o Node ESM NÃO resolve import relativo sem extensão.
 * Um único `export * from '../core/biblicalBooks'` (sem `.ts`) numa
 * reexportação alcançável de `api/` fez TODAS as rotas responderem
 * HTTP 500 FUNCTION_INVOCATION_FAILED — a IA parou, o resto do app
 * seguiu — e nem `tsc` nem o build do Vite pegaram, porque no cliente
 * import sem extensão é resolvido pelo bundler.
 *
 * Esta prova fecha o buraco em duas camadas, sem dependência nova:
 * 1. Varre o grafo alcançável de `api/` seguindo imports de VALOR
 *    (estático, reexportação e dinâmico; `import type` é apagado na
 *    compilação e fica fora) e falha se algum import relativo não
 *    tiver extensão explícita ou apontar para arquivo inexistente.
 * 2. Importa cada rota de `api/` com o Node puro (sem tsx/Vite) e
 *    confere que o handler padrão carrega como função — o mesmo
 *    carregamento que a Vercel faz, sem chamar rede nem chave.
 *
 * Roda em `npm run servidor`, dentro do `npm run check`; a camada 1
 * também entra na cerca de fronteiras (`npm run fronteiras`, que o
 * CI executa), via `coletarGrafoServidor` importado daqui.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT_PADRAO = join(dirname(fileURLToPath(import.meta.url)), '..');
const EXTENSAO_RE = /\.(ts|tsx|js|mjs|cjs|json)$/;

/** Remove comentários preservando strings (os especificadores importam). */
function semComentarios(texto) {
  let saida = '';
  let estado = 'codigo'; // codigo | linha | bloco | aspas
  let aspa = '';
  for (let i = 0; i < texto.length; i += 1) {
    const c = texto[i];
    const proximo = texto[i + 1] ?? '';
    if (estado === 'codigo') {
      if (c === '/' && proximo === '/') { estado = 'linha'; i += 1; }
      else if (c === '/' && proximo === '*') { estado = 'bloco'; i += 1; }
      else if (c === "'" || c === '"' || c === '`') { estado = 'aspas'; aspa = c; saida += c; }
      else saida += c;
    } else if (estado === 'linha') {
      if (c === '\n') { estado = 'codigo'; saida += c; }
    } else if (estado === 'bloco') {
      if (c === '*' && proximo === '/') { estado = 'codigo'; i += 1; }
      else if (c === '\n') saida += c;
    } else if (estado === 'aspas') {
      saida += c;
      if (c === '\\') { saida += proximo; i += 1; }
      else if (c === aspa) estado = 'codigo';
    }
  }
  return saida;
}

/** true se a cláusula importa só tipos (apagada na compilação). */
function soTipos(clausula) {
  const texto = clausula.trim();
  if (!texto.startsWith('{') || !texto.endsWith('}')) return false;
  const nomes = texto.slice(1, -1).split(',').map((n) => n.trim()).filter(Boolean);
  return nomes.length > 0 && nomes.every((n) => n.startsWith('type '));
}

/** Imports relativos de valor de um arquivo: [{ spec }]. */
function importsDeValor(textoBruto) {
  const texto = semComentarios(textoBruto);
  const achados = [];
  const declaracaoRe =
    /(?:^|[\n;])\s*(import|export)\s+(type\s+)?([\s\S]*?)\sfrom\s*['"]([^'"]+)['"]/g;
  for (const match of texto.matchAll(declaracaoRe)) {
    const [, , tipo, clausula, spec] = match;
    if (tipo || soTipos(clausula)) continue;
    achados.push(spec);
  }
  for (const match of texto.matchAll(/(?:^|[\n;])\s*import\s*['"]([^'"]+)['"]/g)) {
    achados.push(match[1]);
  }
  for (const match of texto.matchAll(/\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g)) {
    achados.push(match[1]);
  }
  return achados.filter((spec) => spec.startsWith('.'));
}

function listarTs(raiz, dir) {
  const saida = [];
  for (const nome of readdirSync(join(raiz, dir))) {
    const rel = `${dir}/${nome}`;
    if (statSync(join(raiz, rel)).isDirectory()) saida.push(...listarTs(raiz, rel));
    else if (/\.tsx?$/.test(nome)) saida.push(rel);
  }
  return saida;
}

/**
 * Varre o grafo alcançável de api/ (imports de valor).
 * Retorna { arquivos, rotas, problemas } com caminhos relativos à raiz.
 */
export function coletarGrafoServidor(raiz = ROOT_PADRAO) {
  const arquivosApi = listarTs(raiz, 'api').sort();
  const rotas = arquivosApi.filter((f) => !f.startsWith('api/_lib/'));
  const visitados = new Set();
  const problemas = [];
  const fila = [...arquivosApi];

  while (fila.length > 0) {
    const arquivo = fila.shift();
    if (visitados.has(arquivo)) continue;
    visitados.add(arquivo);
    const texto = readFileSync(join(raiz, arquivo), 'utf8');
    for (const spec of importsDeValor(texto)) {
      const alvoBase = normalize(join(dirname(arquivo), spec)).replaceAll('\\', '/');
      if (!EXTENSAO_RE.test(spec)) {
        problemas.push(
          `Import sem extensão no grafo do servidor: ${arquivo} -> '${spec}' ` +
            '(o Node ESM da Vercel não resolve; use a extensão .ts explícita)',
        );
      }
      // Resolve mesmo sem extensão, para a varredura continuar e
      // mostrar todos os problemas de uma vez.
      const candidatos = EXTENSAO_RE.test(spec)
        ? [alvoBase]
        : [`${alvoBase}.ts`, `${alvoBase}.tsx`, `${alvoBase}/index.ts`];
      const alvo = candidatos.find((c) => existsSync(join(raiz, c)));
      if (!alvo) {
        problemas.push(
          `Import do servidor aponta para arquivo inexistente: ${arquivo} -> '${spec}'`,
        );
      } else if (/\.tsx?$/.test(alvo) && !visitados.has(alvo)) {
        fila.push(alvo);
      }
    }
  }

  return { arquivos: [...visitados].sort(), rotas, problemas };
}

async function principal() {
  const { arquivos, rotas, problemas } = coletarGrafoServidor();
  if (problemas.length > 0) {
    console.error(`Grafo do servidor: ${problemas.length} problema(s).`);
    for (const p of problemas) console.error(`  - ${p}`);
    process.exit(1);
  }

  // Carregamento de verdade, como a Vercel faz: Node puro importando
  // cada rota. Nenhum handler é chamado — sem rede, sem chave.
  const falhas = [];
  for (const rota of rotas) {
    try {
      const modulo = await import(pathToFileURL(join(ROOT_PADRAO, rota)).href);
      if (typeof modulo.default !== 'function') {
        falhas.push(`${rota}: export padrão não é função (handler não carregou)`);
      }
    } catch (erro) {
      const codigo = erro?.code ? `${erro.code}: ` : '';
      falhas.push(`${rota}: ${codigo}${String(erro?.message ?? erro).split('\n')[0]}`);
    }
  }
  if (falhas.length > 0) {
    console.error(`Rotas do servidor não carregam no Node puro: ${falhas.length} falha(s).`);
    for (const f of falhas) console.error(`  - ${f}`);
    process.exit(1);
  }

  console.log(
    `Servidor OK: grafo de api/ com ${arquivos.length} arquivos, nenhum import ` +
      `relativo sem extensão; ${rotas.length} rotas importadas com Node puro ` +
      `(${rotas.join(', ')}).`,
  );
}

const executadoDireto =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (executadoDireto) await principal();
