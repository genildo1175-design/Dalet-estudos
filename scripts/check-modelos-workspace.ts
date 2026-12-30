import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { WORKSPACE_LAYOUT_MODELS, workspaceVisibleSlots } from '../src/dalet/workspace/workspaceLayouts.ts';
const esperado: Record<string, number> = {'tela-unica':1,'dupla-vertical':2,'dupla-horizontal':2,'tres-principal-esquerda':3,'tres-principal-direita':3,'quatro':4,'avancado-quatro-esquerda':5,'avancado-quatro-direita':5,'avancado-central':5};
for (const modelo of WORKSPACE_LAYOUT_MODELS) for (const v of modelo.variantes) assert.equal(workspaceVisibleSlots(v.id).length, esperado[v.id], v.id);
const menu = readFileSync(new URL('../src/dalet/workspace/WorkspaceLayoutMenu.tsx', import.meta.url), 'utf8');
assert.match(menu, /closedSlots: \[\]/);
console.log('check-modelos-workspace: 9 variantes, 1 a 5 painéis, lugares reabrem ao trocar modelo.');
