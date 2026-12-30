import { readFileSync } from 'node:fs';
let ok = 0; const falhas: string[] = [];
const afirmar = (c: boolean, m: string) => { if (c) ok++; else falhas.push(m); };
const esperado: Record<string, [number, number]> = {
  hebraico: [39, 23213], grego: [27, 7927], aramaico: [27, 7957],
};
for (const [nome, [livros, versos]] of Object.entries(esperado)) {
  const arquivos = nome === 'hebraico' ? [1, 2, 3].map((n) => `public/dados/original-hebraico-${n}-v1.json`) : [`public/dados/original-${nome}-v1.json`];
  const dados: Record<string, Record<string, string[]>> = {};
  for (const arquivo of arquivos) {
    const env = JSON.parse(readFileSync(arquivo, 'utf8'));
    afirmar(env.versao === 1 && !!env.fonte, `${nome}: envelope/fonte`);
    Object.assign(dados, env.dados.livros);
  }
  afirmar(Object.keys(dados).length === livros, `${nome}: livros`);
  let total = 0; let vazios = 0;
  for (const caps of Object.values(dados) as Record<string, string[]>[])
    for (const vs of Object.values(caps)) { total += vs.length; vazios += vs.filter((v) => !v?.trim()).length; }
  afirmar(total === versos, `${nome}: versículos ${total}`);
  afirmar(vazios === 0, `${nome}: sem vazios`);
}
const leitor = readFileSync('src/dalet/modules/LeituraBiblicaModule.tsx', 'utf8');
afirmar(leitor.includes('Dividir') && leitor.includes('TelaDivididaOriginal'), 'leitor: botão Dividir');
const comp = readFileSync('src/dalet/components/reader/TelaDivididaOriginal.tsx', 'utf8');
afirmar(comp.includes("dir={rtl ? 'rtl' : 'ltr'}"), 'RTL hebraico/aramaico');
afirmar(comp.includes('modoSimples'), 'Simples só ARC x CVC');
afirmar(comp.includes('CC BY 4.0'), 'créditos na tela');
afirmar(leitor.includes('order-first') && leitor.includes('flex-col'), 'celular: segundo texto logo abaixo do botão');
afirmar(comp.includes('max-h-[55dvh]') && comp.includes('overflow-y-auto'), 'celular: painel visível com rolagem própria');
if (falhas.length) { console.error('FALHAS:', falhas); process.exit(1); }
console.log(`originais: ${ok} verificações verdes`);
