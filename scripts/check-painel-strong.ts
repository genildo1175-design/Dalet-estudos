import { readFileSync } from 'node:fs';
const host = readFileSync('src/dalet/workspace/WorkspaceHost.tsx', 'utf8');
const sheets = readFileSync('src/dalet/components/reader/ReaderSheets.tsx', 'utf8');
const checks: Array<[string, boolean]> = [
  ['ficha nunca ocupa lugar da Bíblia', host.includes('slot !== primarySlot')],
  ['tela única abre divisão dupla', host.includes("layout: 'dupla-vertical'") && host.includes('abreDivisao')],
  ['painel alvo reabre se fechado', host.includes('closedSlots: (config.closedSlots ?? []).filter')],
  ['fora do Workspace abre gaveta direita', sheets.includes('webInitialMode="drawer"')],
  ['gaveta Strong 460px', sheets.includes('webDrawerWidth={460}')],
];
let fail = 0;
for (const [name, ok] of checks) { console.log(`${ok ? '✓' : '✗'} ${name}`); if (!ok) fail++; }
if (fail) process.exit(1);
console.log(`check-painel-strong: ${checks.length} verificações verdes.`);
