import { readFileSync } from 'node:fs';

let ok = 0;
function afirmar(cond: boolean, msg: string) {
  if (!cond) throw new Error(`textos-antigos: ${msg}`);
  ok++;
}
for (const [arquivo, caps, vers] of [
  ['enoque-v1.json', 108, 920],
  ['jasar-v1.json', 91, 3910],
] as const) {
  const env = JSON.parse(readFileSync(new URL(`../public/dados/${arquivo}`, import.meta.url), 'utf8'));
  afirmar(env.versao === 1, `${arquivo} envelope v1`);
  afirmar(typeof env.fonte === 'string' && env.fonte.includes('domínio público'), `${arquivo} fonte`);
  const capitulos = env.dados.capitulos;
  afirmar(capitulos.length === caps, `${arquivo} ${caps} capítulos`);
  afirmar(capitulos.every((c: any, i: number) => c.capitulo === i + 1), `${arquivo} ordem`);
  afirmar(capitulos.reduce((s: number, c: any) => s + c.versiculos.length, 0) === vers, `${arquivo} ${vers} versículos`);
  afirmar(capitulos.every((c: any) => c.versiculos.every((v: any) => v.n >= 1 && typeof v.t === 'string' && v.t.length > 0)), `${arquivo} versículos íntegros`);
}
const view = readFileSync(new URL('../src/dalet/biblioteca/TextosAntigosView.tsx', import.meta.url), 'utf8');
for (const trecho of ['Fora do cânon', 'texto em inglês', 'obra medieval, Veneza 1625', 'carregarDadosServidor', 'enoque-v1.json', 'jasar-v1.json']) {
  afirmar(view.includes(trecho), `selo/ligação: ${trecho}`);
}
const modulo = readFileSync(new URL('../src/dalet/modules/BibliotecaBiblicaModule.tsx', import.meta.url), 'utf8');
afirmar(modulo.includes("a.id !== 'textos-antigos' || modo === 'estudo'"), 'aba só no Estudo');
afirmar(modulo.includes("aba === 'textos-antigos' && modo === 'estudo'"), 'vista só no Estudo');
console.log(`textos-antigos: ${ok} verificações verdes (Enoque 108/920, Jasar 91/3910)`);
