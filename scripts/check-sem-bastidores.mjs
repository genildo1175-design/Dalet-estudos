#!/usr/bin/env node
/**
 * Prova contra bastidor visível (ordem de Genildo, 22 dez 2026):
 * conversa do sistema — lote, fase, leva, "em breve", cache, código
 * interno, nome de módulo — não aparece na tela do usuário.
 *
 * Varre os textos de `src/` (fora comentários de código) e falha se
 * um termo de bastidor voltar. Ficam de fora, com motivo:
 * - conteúdo bíblico/comentário em domínio público, onde "em breve"
 *   e "preparação" são palavras do texto (Mackintosh, Murray,
 *   sermões, comentários clássicos, Povos, citação em referências
 *   cruzadas);
 * - dados internos não renderizados (códigos de catálogo em
 *   structuralCatalog/archaeologyData; o painel esconde código INS-);
 * - Sistema Visual, página interna escondida do menu, da busca e de
 *   Todas as ferramentas.
 * Selos honestos NÃO são bastidor e não entram na lista: tradução
 * por IA não revisada, ilustração não é fotografia, "cerca de",
 * crédito/licença, ausência curta e onde os dados do usuário ficam.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const SRC = join(RAIZ, 'src');

const TERMOS = [
  /\bem breve\b/i,
  /\bchega(?:m)? em breve\b/i,
  /\bem preparação\b/i,
  /\bmódulo em preparação\b/i,
  /\bpróximas levas\b/i,
  /\bpróximos lotes\b/i,
  /\blote a lote\b/i,
  /\bcache local\b/i,
  /\bcache lru\b/i,
  /\bmodelo estrutural\b/i,
  /\bconexão de banco\b/i,
  /\bconsulta preparada\b/i,
  /\bmicronúcleo\b/i,
  /\bcontratos de metadados\b/i,
  /\bconteúdo do módulo\b/i,
  /\bdetalhes do módulo\b/i,
  /\bcarregar módulo\b/i,
  /\bo que você vai encontrar\b/i,
  /\bsem sair da revista\b/i,
  /\bnesta edição\b/i,
  /\bfechamento da fonte\b/i,
  /\bbase única\b/i,
  /\bbase na nuvem\b/i,
  /\bbases (?:do dalet|reais)\b/i,
  /\bamostra aberta\b/i,
  /\(amostra\)/i,
  /\(catálogo\)/i,
  /\bwgs84\b/i,
  /\bgazetteer\b/i,
  /\btoken\(s\)/i,
  /\btaguead/i,
  /443\.061/,
  /exportar \(\.(?:md|json)\)/i,
  /\bimportar json\b/i,
  /['">]\s*(?:INS|HEB|GRE|EXE)-\d{2}\b/,
];

const FORA = [
  'src/dalet/biblioteca/mackintosh/',
  'src/dalet/biblioteca/classicos/',
  'src/dalet/biblioteca/sermoes/',
  'src/dalet/biblioteca/sermoes-completos/',
  'src/dalet/data/pregacao/',
  'src/dalet/data/povos/',
  'src/dalet/data/structuralCatalog.ts',
  'src/dalet/archaeology/archaeologyData.ts',
  'src/dalet/modules/SistemaVisualModule.tsx',
  'src/dalet/cross-references/crossRefProvider.ts',
];
const FORA_PADRAO = /classicCommentary/;

function arquivos(dir) {
  const saida = [];
  for (const nome of readdirSync(dir)) {
    const caminho = join(dir, nome);
    if (statSync(caminho).isDirectory()) saida.push(...arquivos(caminho));
    else if (/\.(ts|tsx)$/.test(nome)) saida.push(caminho);
  }
  return saida;
}

/** Remove comentários de bloco e linhas de comentário. */
function semComentarios(texto) {
  return texto
    .replace(/\/\*[\s\S]*?\*\//g, (bloco) => bloco.replace(/[^\n]/g, ' '))
    .split('\n')
    .map((linha) => (/^\s*\/\//.test(linha) ? '' : linha))
    .join('\n');
}

const achados = [];
for (const caminho of arquivos(SRC)) {
  const rel = relative(RAIZ, caminho).split('\\').join('/');
  if (FORA.some((prefixo) => rel.startsWith(prefixo))) continue;
  if (FORA_PADRAO.test(rel)) continue;
  const linhas = semComentarios(readFileSync(caminho, 'utf8')).split('\n');
  linhas.forEach((linha, i) => {
    for (const termo of TERMOS) {
      if (termo.test(linha)) {
        achados.push(`${rel}:${i + 1}: ${linha.trim().slice(0, 140)}`);
        break;
      }
    }
  });
}

if (achados.length > 0) {
  console.error(`Bastidor visível encontrado (${achados.length}):`);
  for (const achado of achados) console.error(`  ${achado}`);
  process.exit(1);
}
console.log('Sem bastidores na tela: nenhum termo de conversa do sistema em src/.');
