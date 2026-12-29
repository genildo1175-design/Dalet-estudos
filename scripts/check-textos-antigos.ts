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
// Tradução do Enoque (lotes 1–10, 11–20 e 21–30): capítulos 1–30, versículo a
// versículo contra o inglês integral, selo de IA não revisada.
const envPt = JSON.parse(readFileSync(new URL('../public/dados/enoque-pt-v1.json', import.meta.url), 'utf8'));
afirmar(envPt.versao === 1, 'enoque-pt envelope v1');
afirmar(envPt.fonte.includes('tradução gerada por IA') && envPt.fonte.includes('não revisada'), 'enoque-pt selo');
afirmar(envPt.dados.idioma === 'pt', 'enoque-pt idioma');
const capsPt = envPt.dados.capitulos;
afirmar(capsPt.length === 30 && capsPt.every((c: any, i: number) => c.capitulo === i + 1), 'enoque-pt capítulos 1–30');
afirmar(JSON.stringify(envPt.dados.capitulosTraduzidos) === JSON.stringify(Array.from({ length: 30 }, (_, i) => i + 1)), 'enoque-pt cobertura declarada');
const envEn = JSON.parse(readFileSync(new URL('../public/dados/enoque-v1.json', import.meta.url), 'utf8'));
afirmar(capsPt.every((c: any, i: number) =>
  JSON.stringify(c.versiculos.map((v: any) => v.n)) ===
  JSON.stringify(envEn.dados.capitulos[i].versiculos.map((v: any) => v.n))), 'enoque-pt versículos correspondem ao inglês');
afirmar(capsPt.reduce((s: number, c: any) => s + c.versiculos.length, 0) === 190, 'enoque-pt 190 versículos');
afirmar(capsPt.every((c: any) => c.versiculos.every((v: any) => typeof v.t === 'string' && v.t.length > 0)), 'enoque-pt textos íntegros');

for (const trecho of ['Fora do cânon', 'texto em inglês', 'obra medieval, Veneza 1625', 'carregarDadosServidor', 'enoque-v1.json', 'jasar-v1.json', 'enoque-pt-v1.json', 'Português', 'English', 'dalet-textos-antigos-idioma-v1', 'Tradução gerada por IA · não revisada', 'CAPITULOS_PT_ENOQUE = 30']) {
  afirmar(view.includes(trecho), `selo/ligação: ${trecho}`);
}
const modulo = readFileSync(new URL('../src/dalet/modules/BibliotecaBiblicaModule.tsx', import.meta.url), 'utf8');
afirmar(modulo.includes("a.id !== 'textos-antigos' || modo === 'estudo'"), 'aba só no Estudo');
afirmar(modulo.includes("aba === 'textos-antigos' && modo === 'estudo'"), 'vista só no Estudo');
console.log(`textos-antigos: ${ok} verificações verdes (Enoque 108/920, Jasar 91/3910, Enoque PT capítulos 1–30/190)`);
