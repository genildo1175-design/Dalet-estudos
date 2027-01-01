import { existsSync, readFileSync } from 'node:fs';

let ok = 0;
function afirmar(cond: boolean, msg: string) {
  if (!cond) throw new Error(`textos-antigos: ${msg}`);
  ok++;
}
const lerDados = (arquivo: string) =>
  JSON.parse(readFileSync(new URL(`../public/dados/${arquivo}`, import.meta.url), 'utf8'));

for (const [arquivo, caps, vers] of [
  ['enoque-v1.json', 108, 920],
  ['jasar-v1.json', 91, 3910],
] as const) {
  const env = lerDados(arquivo);
  afirmar(env.versao === 1, `${arquivo} envelope v1`);
  afirmar(typeof env.fonte === 'string' && env.fonte.includes('domínio público'), `${arquivo} fonte`);
  const capitulos = env.dados.capitulos;
  afirmar(capitulos.length === caps, `${arquivo} ${caps} capítulos`);
  afirmar(capitulos.every((c: any, i: number) => c.capitulo === i + 1), `${arquivo} ordem`);
  afirmar(capitulos.reduce((s: number, c: any) => s + c.versiculos.length, 0) === vers, `${arquivo} ${vers} versículos`);
  afirmar(capitulos.every((c: any) => c.versiculos.every((v: any) => v.n >= 1 && typeof v.t === 'string' && v.t.length > 0)), `${arquivo} versículos íntegros`);
}
const view = readFileSync(new URL('../src/dalet/biblioteca/TextosAntigosView.tsx', import.meta.url), 'utf8');

// Português genérico dos dois livros: arquivo PT por livro, selo
// de IA não revisada, capítulos declarados e versículo a
// versículo contra o inglês integral. O Enoque PT já existe
// (completo, 108 capítulos); o Jasar PT é validado do mesmo jeito quando
// o arquivo entrar — a vista já o carrega e, sem ele, declara o
// inglês na tela, sem prometer tradução que não está lá.
function conferirPt(livro: string, arquivoPt: string, arquivoEn: string) {
  const envPt = lerDados(arquivoPt);
  afirmar(envPt.versao === 1, `${arquivoPt} envelope v1`);
  afirmar(envPt.fonte.includes('tradução gerada por IA') && envPt.fonte.includes('não revisada'), `${arquivoPt} selo`);
  afirmar(envPt.dados.livro === livro, `${arquivoPt} livro`);
  afirmar(envPt.dados.idioma === 'pt', `${arquivoPt} idioma`);
  const capsPt = envPt.dados.capitulos;
  afirmar(capsPt.length > 0, `${arquivoPt} tem capítulos`);
  afirmar(
    JSON.stringify(envPt.dados.capitulosTraduzidos) ===
      JSON.stringify(capsPt.map((c: any) => c.capitulo)),
    `${arquivoPt} cobertura declarada`,
  );
  afirmar(
    capsPt.every((c: any, i: number) => i === 0 || c.capitulo > capsPt[i - 1].capitulo),
    `${arquivoPt} ordem`,
  );
  const envEn = lerDados(arquivoEn);
  afirmar(capsPt.every((c: any) => {
    const capEn = envEn.dados.capitulos.find((e: any) => e.capitulo === c.capitulo);
    return capEn && JSON.stringify(c.versiculos.map((v: any) => v.n)) ===
      JSON.stringify(capEn.versiculos.map((v: any) => v.n));
  }), `${arquivoPt} versículos correspondem ao inglês`);
  afirmar(capsPt.every((c: any) => c.versiculos.every((v: any) => typeof v.t === 'string' && v.t.length > 0)), `${arquivoPt} textos íntegros`);
  return capsPt;
}
const capsPtEnoque = conferirPt('enoque', 'enoque-pt-v1.json', 'enoque-v1.json');
afirmar(capsPtEnoque.length === 108 && capsPtEnoque.every((c: any, i: number) => c.capitulo === i + 1), 'enoque-pt capítulos 1–108');
afirmar(capsPtEnoque.reduce((s: number, c: any) => s + c.versiculos.length, 0) === 920, 'enoque-pt 920 versículos');
const jasarPtExiste = existsSync(new URL('../public/dados/jasar-pt-v1.json', import.meta.url));
afirmar(jasarPtExiste, 'jasar-pt-v1.json existe');
const capsPtJasar = conferirPt('jasar', 'jasar-pt-v1.json', 'jasar-v1.json');
afirmar(capsPtJasar.length === 91 && capsPtJasar.every((c: any, i: number) => c.capitulo === i + 1), 'jasar-pt capítulos 1–91');
afirmar(capsPtJasar.reduce((s: number, c: any) => s + c.versiculos.length, 0) === 3910, 'jasar-pt 3910 versículos');

// Pember (1 jan 2027): lotes 1–9, capítulos 1–16 e apêndices
// A–C (17–19 nos dados) em PT e EN,
// tradução nossa do original de 1889 em domínio público.
const capsPtPember = conferirPt('pember', 'pember-pt-v1.json', 'pember-v1.json');
afirmar(JSON.stringify(capsPtPember.map((c: any) => c.capitulo)) === '[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19]', 'pember-pt capítulos 1–16 e apêndices A–C');
afirmar(capsPtPember.reduce((s: number, c: any) => s + c.versiculos.length, 0) === 1578, 'pember-pt 1578 parágrafos');
afirmar(JSON.stringify(capsPtPember.slice(16).map((c: any) => [c.capitulo, c.subtitulo, c.versiculos.length])) === JSON.stringify([[17, 'Apêndice A', 12], [18, 'Apêndice B', 21], [19, 'Apêndice C', 2]]), 'pember apêndices A–C');
for (const trecho of [
  "id: 'pember'", "titulo: 'As Eras Mais Primitivas da Terra'",
  'pember-v1.json', 'pember-pt-v1.json', 'textos-antigos-pember-v3.svg',
  // Capa do Pember no mesmo tamanho/modelo 16/9 dos demais
  // cards: uma só imagem larga, paisagem ocupando toda a
  // área, sem divisão nem borrão, no card e na abertura.
  'CapaPemberCard', "l.id === 'pember'", "meta.id === 'pember'",
  'relative block aspect-[16/9]', 'absolute inset-0 h-full w-full object-cover',
  '<CapaPemberCard arredondada />',
  'Estudo clássico · interpretação do autor', 'capitulosDisponiveis: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19]',
  '16 capítulos e apêndices A–C', 'Capítulos 1 a 16 e apêndices A–C aqui',
  'Toque no capítulo (1–16) ou no apêndice (A–C) para abrir',
  // Selos honestos e ligação com os dados do servidor.
  'Fora do cânon', 'obra medieval, Veneza 1625', 'carregarDadosServidor',
  'enoque-v1.json', 'jasar-v1.json', 'enoque-pt-v1.json', 'jasar-pt-v1.json',
  // Josefo na mesma vista (30 dez 2026): dados em public/dados/josefo/.
  'História dos Hebreus', 'JOSEFO_ARQUIVO_PT', 'JOSEFO_ARQUIVO_EN',
  'Fonte histórica · não faz parte do cânon', 'Antiguidades Judaicas completas, Livros I a XX',
  // Guerra Judaica em cartão separado (31 dez 2026).
  "id: 'guerra'", "titulo: 'Guerra Judaica'", 'Guerra Judaica I a VII · 110 capítulos', 'Guerra Judaica completa, Livros I a VII',
  'arquivoPt', 'Tradução gerada por IA · não revisada',
  'Este capítulo ainda está em inglês',
  // Tradutor por ícone (tipo Chrome) na lista e nas leituras:
  // sem rótulo visível, hover "Tradutor", clique abre PT/EN.
  'Português', 'English', 'dalet-textos-antigos-idioma-v1', 'Tradutor',
  'title="Tradutor"', 'Capítulos {seletorAberto',
  // Cabeçalho padrão Biblioteca/Wesley: sem barra de sumário
  // própria; manchete DALET | BIBLIOTECA vem do módulo, barra
  // voltar/Ouvir/favorito/PDF com linha de progresso meio
  // transparente logo abaixo dela.
  'Progresso no livro', 'barraLeituraRef', 'alturaBarraLeitura',
  'Escritos antigos e estudos clássicos fora do cânon', '{meta.chamada}',
  // Celular sem rolar de lado.
  'overflow-x-clip', 'grid-cols-1', 'min-w-0',
  // Seletor de capítulos como no texto bíblico: botão Capítulo
  // abre grade embutida, tocar vai ao capítulo e fecha.
  'seletorAberto', 'aria-expanded', 'textos-antigos-grade-capitulos',
  'Toque no capítulo', 'grid-cols-5', 'sm:grid-cols-6',
  'setSeletorAberto(null); irCapitulo(n)',
  // Subtítulo do capítulo aparece quando a base o traz.
  'cap?.subtitulo',
  // Clicar no capítulo vai ao começo do texto dele, não ao
  // topo da tela/sumário (relato Jasar 1 → 2, 29 dez 2026).
  'textos-antigos-inicio-capitulo', 'rolarAoInicioDoCapitulo',
  'inicioCapituloRef', 'preventScroll',
]) {
  afirmar(view.includes(trecho), `selo/ligação: ${trecho}`);
}
// A vista não duplica a casca (topbar do sol / barra verde) nem o
// contêiner padrão da Biblioteca que a hospeda.
afirmar(!view.includes('max-w-[1440px]'), 'sem contêiner duplicado');
// Capa do Pember sem divisão: nada da capa vertical à esquerda
// sobre a paisagem repetida (print de Genildo, 1 jan 2027).
afirmar(!view.includes('aspect-[2/3]'), 'capa Pember sem divisão vertical');
afirmar(!view.includes('object-[center_68%]'), 'capa Pember sem paisagem repetida atrás');
afirmar(!view.includes('textos-antigos-pember-v2.webp'), 'capa Pember larga v3');
// Sem duplicação relatada por Genildo: nada de "Idioma do texto",
// sumário sem idioma/capítulo repetidos e capítulo só no botão.
afirmar(!view.includes('Idioma do texto'), 'sem rótulo Idioma do texto');
afirmar(!view.includes('BotoesIdioma'), 'sem botões PT/EN sempre visíveis');
afirmar(!view.includes('Capítulo {capitulo}'), 'capítulo só no botão Capítulos');
afirmar(!view.includes("scrollTo({ top: 0 })"), 'capítulo não volta ao topo da tela');
const modulo = readFileSync(new URL('../src/dalet/modules/BibliotecaBiblicaModule.tsx', import.meta.url), 'utf8');
afirmar(modulo.includes("a.id !== 'textos-antigos' || modo === 'estudo'"), 'aba só no Estudo');
afirmar(modulo.includes("aba === 'textos-antigos' && modo === 'estudo'"), 'vista só no Estudo');
for (const trecho of ['max-w-[760px]','bg-[var(--dalet-ivory)]','fontSizePx','lineHeight: 1.75','TextoComReferencias','onAbrirReferencia','Ouvir','Imprimir / salvar em PDF','dalet-textos-antigos-favoritos-v1','dalet-biblioteca-imprimivel','text-justify']) afirmar(view.includes(trecho), `leitura classicos: ${trecho}`);
afirmar(!view.includes('max-w-3xl space-y-4 rounded-2xl bg-[var(--dalet-surface)]'), 'sem card branco grande');
afirmar(modulo.includes('<TextosAntigosView onAbrirReferencia={abrirReferencia} />'), 'referencias ligadas ao Leitor');
afirmar(!view.includes('SumarioRevista'), 'sem barra de sumário em Textos antigos');
afirmar(!modulo.includes("aba === 'textos-antigos' ? null"), 'manchete Biblioteca aparece em Textos antigos');
afirmar(modulo.includes("aba === 'ler' || aba === 'textos-antigos'"), 'subtítulo Biblioteca em Textos antigos');
console.log(`textos-antigos: ${ok} verificações verdes (Enoque 108/920, Jasar 91/3910, Enoque PT capítulos 1–108/920, Jasar PT ${jasarPtExiste ? `${capsPtJasar.length} capítulos` : 'ainda sem arquivo, inglês declarado'})`);
