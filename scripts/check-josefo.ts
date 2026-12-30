/**
 * Prova do Josefo (30 dez 2026): História dos Hebreus na
 * Biblioteca → Textos antigos e fonte Josefo no painel
 * Comentários do Leitor.
 *
 * Garante: dados PT/EN do Livro I completo (22 capítulos, 81
 * seções) no servidor (public/dados/josefo/), fonte Whiston
 * domínio público, sem CPAD, selo de IA não revisada e de
 * fonte histórica fora do cânon, seções correspondendo PT×EN
 * capítulo a capítulo, índice leve de ligações espelhando as
 * referências dos dados (Gênesis 1–35), vista e painel
 * ligados, e o catálogo dos comentaristas clássicos intacto
 * (9 autores/604 seções — Josefo não entra nele).
 */
import { readFileSync } from 'node:fs';
import {
  JOSEFO_ARQUIVO_EN,
  JOSEFO_ARQUIVO_PT,
  JOSEFO_LIGACOES,
  josefoParaPassagem,
  validarJosefo,
} from '../src/dalet/core/josefoDados';
import {
  CLASSIC_COMMENTARY_AUTHORS,
  CLASSIC_COMMENTARY_SECTIONS,
} from '../src/dalet/data/classicCommentary';

let ok = 0;
function afirmar(cond: boolean, msg: string) {
  if (!cond) throw new Error(`josefo: ${msg}`);
  ok++;
}
const ler = (arquivo: string) =>
  JSON.parse(
    readFileSync(new URL(`../public/dados/${arquivo}`, import.meta.url), 'utf8'),
  );

afirmar(JOSEFO_ARQUIVO_PT === 'josefo/antiguidades-livro01-pt-v1.json', 'arquivo PT em public/dados/josefo');
afirmar(JOSEFO_ARQUIVO_EN === 'josefo/antiguidades-livro01-en-v1.json', 'arquivo EN em public/dados/josefo');

const TODOS = Array.from({ length: 22 }, (_, i) => i + 1);
// Seções (§) por capítulo do Livro I, Whiston/Gutenberg 2848.
const SECOES = [4, 3, 9, 3, 1, 5, 2, 3, 1, 5, 5, 4, 4, 1, 1, 3, 1, 8, 11, 3, 3, 1];

const envPt = ler(JOSEFO_ARQUIVO_PT);
const envEn = ler(JOSEFO_ARQUIVO_EN);
for (const [env, idioma] of [[envPt, 'pt'], [envEn, 'en']] as const) {
  afirmar(env.versao === 1, `${idioma} envelope v1`);
  afirmar(env.fonte.includes('Whiston') && env.fonte.includes('domínio público'), `${idioma} fonte Whiston domínio público`);
  afirmar(!JSON.stringify(env).includes('CPAD') && !JSON.stringify(env).includes('Pedroso'), `${idioma} sem CPAD/Pedroso`);
  afirmar(validarJosefo(env.dados), `${idioma} valida no contrato`);
  afirmar(env.dados.idioma === idioma, `${idioma} idioma declarado`);
  afirmar(env.dados.livroNumero === 1 && env.dados.capitulosTotal === 22, `${idioma} Livro I de 22 capítulos`);
  afirmar(JSON.stringify(env.dados.capitulosDisponiveis) === JSON.stringify(TODOS), `${idioma} Livro I completo disponível`);
  afirmar(
    JSON.stringify(env.dados.capitulos.map((c: any) => c.capitulo)) === JSON.stringify(TODOS),
    `${idioma} capítulos 1–22 na ordem, sem buraco`,
  );
  env.dados.capitulos.forEach((cap: any, i: number) => {
    afirmar(cap.subtitulo?.length > 3, `${idioma} cap. ${cap.capitulo} com subtítulo`);
    afirmar(
      cap.versiculos.length === SECOES[i] &&
        cap.versiculos.every((s: any, j: number) => s.n === j + 1 && s.t.length > 150),
      `${idioma} cap. ${cap.capitulo} §§1–${SECOES[i]} íntegras`,
    );
    afirmar(cap.referenciasBiblicas.length > 0, `${idioma} cap. ${cap.capitulo} ligado ao texto bíblico`);
  });
}
afirmar(envPt.fonte.includes('tradução gerada por IA') && envPt.fonte.includes('não revisada'), 'PT selo IA não revisada');
afirmar(JSON.stringify(envPt.dados.capitulosTraduzidos) === JSON.stringify(TODOS), 'PT Livro I inteiro traduzido');
afirmar(JSON.stringify(envEn.dados.capitulosTraduzidos) === '[]', 'EN é o original Whiston, sem tradução declarada');

// PT × EN: mesmas seções, mesmas referências, capítulo a capítulo.
envPt.dados.capitulos.forEach((capPt: any, i: number) => {
  const capEn = envEn.dados.capitulos[i];
  afirmar(
    JSON.stringify(capPt.versiculos.map((s: any) => [s.n, s.referencias])) ===
      JSON.stringify(capEn.versiculos.map((s: any) => [s.n, s.referencias])),
    `cap. ${capPt.capitulo} PT e EN com as mesmas seções e referências`,
  );
  afirmar(
    JSON.stringify(capPt.referenciasBiblicas) === JSON.stringify(capEn.referenciasBiblicas),
    `cap. ${capPt.capitulo} mesmas referências bíblicas PT×EN`,
  );
});

// Índice leve espelha as referências dos dados, uma a uma.
const refsDados = envPt.dados.capitulos.flatMap((cap: any) =>
  cap.versiculos.flatMap((s: any) =>
    s.referencias.map((r: any) => `${r.bookId}:${r.chapter}:${r.verseStart}-${r.verseEnd}->1.${cap.capitulo}§${s.n}`),
  ),
).sort();
const refsIndice = JOSEFO_LIGACOES.map(
  (l) => `${l.bookId}:${l.chapter}:${l.verseStart}-${l.verseEnd}->${l.livroNumero}.${l.capitulo}§${l.secao}`,
).sort();
afirmar(refsDados.length === 103, '103 ligações nos dados');
afirmar(JSON.stringify(refsDados) === JSON.stringify(refsIndice), 'índice de ligações espelha os dados');

// Ligação por passagem: capítulo e versículo, do começo ao fim
// do Livro I (Gênesis 1–35), fora dele estado honesto.
afirmar(josefoParaPassagem('gen', 1, null, 'chapter').map((l) => `${l.capitulo}§${l.secao}`).join() === '1§1', 'Gênesis 1 capítulo → I.1 §1');
afirmar(josefoParaPassagem('gen', 3, 15, 'verse').map((l) => `${l.capitulo}§${l.secao}`).join() === '1§4', 'Gênesis 3:15 → I.1 §4');
afirmar(josefoParaPassagem('gen', 4, null, 'chapter').map((l) => `${l.capitulo}§${l.secao}`).join() === '2§1,2§2,2§3', 'Gênesis 4 capítulo → I.2 §§1–3');
afirmar(josefoParaPassagem('gen', 22, 9, 'verse').map((l) => `${l.capitulo}§${l.secao}`).join() === '13§3', 'Gênesis 22:9 → I.13 §3');
afirmar(josefoParaPassagem('gen', 35, 29, 'verse').map((l) => `${l.capitulo}§${l.secao}`).join() === '22§1', 'Gênesis 35:29 → I.22 §1 (fim do Livro I)');
afirmar(josefoParaPassagem('gen', 36, null, 'chapter').length === 0, 'Gênesis 36 sem Josefo ainda (estado honesto)');
afirmar(josefoParaPassagem('exo', 1, null, 'chapter').length === 0, 'Êxodo sem Josefo por enquanto');

// Catálogo clássico intacto: Josefo não vira 10º comentarista.
afirmar(CLASSIC_COMMENTARY_AUTHORS.length === 9, '9 comentaristas clássicos intactos');
afirmar(CLASSIC_COMMENTARY_SECTIONS.length === 604, '604 seções clássicas intactas');
afirmar(!CLASSIC_COMMENTARY_AUTHORS.some((a) => a.id.includes('josefo')), 'Josefo fora do catálogo clássico');

// Vista da Biblioteca e painel do Leitor ligados, cobertura
// declarada na tela (Livro I completo, demais livros ainda não).
const view = readFileSync(new URL('../src/dalet/biblioteca/TextosAntigosView.tsx', import.meta.url), 'utf8');
for (const trecho of [
  "'História dos Hebreus'", 'JOSEFO_ARQUIVO_PT', 'JOSEFO_ARQUIVO_EN',
  'Fonte histórica · não faz parte do cânon', 'Livro I completo',
  'os demais livros ainda não estão aqui',
  'marcadorSecao: true', 'consumirPedidoJosefo', 'textos-antigos-secao-',
  'Texto bíblico:',
]) afirmar(view.includes(trecho), `vista: ${trecho}`);

const painel = readFileSync(new URL('../src/dalet/components/reader/JosefoPanel.tsx', import.meta.url), 'utf8');
for (const trecho of [
  'Flávio Josefo', 'História dos Hebreus', 'JOSEFO_SELO', 'Ler em Josefo',
  'pedirAbrirJosefo', 'carregarJosefo', 'josefoParaPassagem',
]) afirmar(painel.includes(trecho), `painel: ${trecho}`);

const study = readFileSync(new URL('../src/dalet/components/reader/ReaderStudyPanel.tsx', import.meta.url), 'utf8');
afirmar(study.includes('<JosefoComentariosCard'), 'Comentários do Leitor mostra a fonte Josefo');
afirmar(study.includes('onOpenJosefo'), 'painel recebe a abertura na Biblioteca');

const leitor = readFileSync(new URL('../src/dalet/modules/LeituraBiblicaModule.tsx', import.meta.url), 'utf8');
afirmar(leitor.includes("abrirLeitura('textos-antigos')"), 'Leitor abre Biblioteca → Textos antigos');

const palavras = (env: any) =>
  env.dados.capitulos.reduce(
    (a: number, c: any) => a + c.versiculos.reduce((b: number, s: any) => b + s.t.split(/\s+/).length, 0),
    0,
  );
console.log(
  `josefo: ${ok} verificações verdes (Livro I completo, 22 capítulos, 81 seções, ` +
    `${palavras(envPt)} palavras em PT, ${palavras(envEn)} em EN, Gênesis 1–35, 103 ligações)`,
);
