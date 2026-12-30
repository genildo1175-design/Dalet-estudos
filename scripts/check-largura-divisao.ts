import { readFileSync } from 'node:fs';
// Largura da tela dividida (print de Genildo, 30 dez 2026): os dois
// textos lado a lado (português × hebraico) ficavam estreitos,
// presos na coluna de 800px, enquanto o texto em duas colunas usa
// 1080px. A divisão tem de usar a mesma largura das duas colunas,
// com ou sem duas colunas ligadas no Aa.
const leitor = readFileSync('src/dalet/modules/LeituraBiblicaModule.tsx', 'utf8');
const checks: Array<[string, boolean]> = [
  ['divisão usa a largura das duas colunas (1080px)',
    leitor.includes('telaDividida || displayPrefs.twoColumns') &&
    leitor.includes("'mx-auto max-w-[1080px] px-4 sm:px-6 lg:px-4'")],
  ['divisão não cai na coluna estreita de 800px',
    leitor.indexOf('telaDividida || displayPrefs.twoColumns') <
    leitor.indexOf("max-w-[800px]")],
  ['texto largo do Aa continua mandando (largura cheia)',
    leitor.indexOf('displayPrefs.textWide') <
    leitor.indexOf('telaDividida || displayPrefs.twoColumns')],
  ['português não se parte em duas colunas dentro da divisão',
    leitor.includes('twoColumns={displayPrefs.twoColumns && !telaDividida}')],
  ['divisão lado a lado no computador, empilhada no celular',
    leitor.includes('flex-col gap-2 lg:grid') &&
    leitor.includes('lg:grid-cols-2')],
];
let fail = 0;
for (const [name, ok] of checks) { console.log(`${ok ? '✓' : '✗'} ${name}`); if (!ok) fail++; }
if (fail) process.exit(1);
console.log(`check-largura-divisao: ${checks.length} verificações verdes.`);
