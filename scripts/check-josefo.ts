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
 * referências dos dados (Gênesis 1–50, Êxodo 1–15), vista e painel
 * ligados, e o catálogo dos comentaristas clássicos intacto
 * (9 autores/604 seções — Josefo não entra nele).
 */
import { readFileSync } from 'node:fs';
import {
  JOSEFO_ARQUIVO_EN,
  JOSEFO_ARQUIVO_GUERRA01_EN,
  JOSEFO_ARQUIVO_GUERRA01_PT,
  JOSEFO_ARQUIVO_GUERRA02_EN,
  JOSEFO_ARQUIVO_GUERRA02_PT,
  JOSEFO_ARQUIVO_GUERRA03_EN,
  JOSEFO_ARQUIVO_GUERRA03_PT,
  JOSEFO_ARQUIVO_GUERRA04_EN,
  JOSEFO_ARQUIVO_GUERRA04_PT,
  JOSEFO_ARQUIVO_GUERRA05_EN,
  JOSEFO_ARQUIVO_GUERRA05_PT,
  JOSEFO_ARQUIVO_GUERRA06_EN,
  JOSEFO_ARQUIVO_GUERRA06_PT,
  JOSEFO_ARQUIVO_GUERRA07_EN,
  JOSEFO_ARQUIVO_GUERRA07_PT,
  JOSEFO_ARQUIVO_LIVRO02_EN,
  JOSEFO_ARQUIVO_LIVRO02_PT,
  JOSEFO_ARQUIVO_LIVRO03_EN,
  JOSEFO_ARQUIVO_LIVRO03_PT,
  JOSEFO_ARQUIVO_LIVRO04_EN,
  JOSEFO_ARQUIVO_LIVRO04_PT,
  JOSEFO_ARQUIVO_LIVRO05_EN,
  JOSEFO_ARQUIVO_LIVRO05_PT,
  JOSEFO_ARQUIVO_LIVRO06_EN,
  JOSEFO_ARQUIVO_LIVRO06_PT,
  JOSEFO_ARQUIVO_LIVRO07_EN,
  JOSEFO_ARQUIVO_LIVRO07_PT,
  JOSEFO_ARQUIVO_LIVRO08_EN,
  JOSEFO_ARQUIVO_LIVRO08_PT,
  JOSEFO_ARQUIVO_LIVRO09_EN,
  JOSEFO_ARQUIVO_LIVRO09_PT,
  JOSEFO_ARQUIVO_LIVRO10_EN,
  JOSEFO_ARQUIVO_LIVRO10_PT,
  JOSEFO_ARQUIVO_LIVRO11_EN,
  JOSEFO_ARQUIVO_LIVRO11_PT,
  JOSEFO_ARQUIVO_LIVRO12_EN,
  JOSEFO_ARQUIVO_LIVRO12_PT,
  JOSEFO_ARQUIVO_LIVRO13_EN,
  JOSEFO_ARQUIVO_LIVRO13_PT,
  JOSEFO_ARQUIVO_LIVRO14_EN,
  JOSEFO_ARQUIVO_LIVRO14_PT,
  JOSEFO_ARQUIVO_LIVRO15_EN,
  JOSEFO_ARQUIVO_LIVRO15_PT,
  JOSEFO_ARQUIVO_LIVRO16_EN,
  JOSEFO_ARQUIVO_LIVRO16_PT,
  JOSEFO_ARQUIVO_LIVRO17_EN,
  JOSEFO_ARQUIVO_LIVRO17_PT,
  JOSEFO_ARQUIVO_LIVRO18_EN,
  JOSEFO_ARQUIVO_LIVRO18_PT,
  JOSEFO_ARQUIVO_LIVRO19_EN,
  JOSEFO_ARQUIVO_LIVRO19_PT,
  JOSEFO_ARQUIVO_LIVRO20_EN,
  JOSEFO_ARQUIVO_LIVRO20_PT,
  JOSEFO_ARQUIVO_PT,
  JOSEFO_LIGACOES,
  JOSEFO_LIVROS,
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
afirmar(JOSEFO_ARQUIVO_LIVRO02_PT === 'josefo/antiguidades-livro02-pt-v1.json', 'arquivo PT Livro II no servidor');
afirmar(JOSEFO_ARQUIVO_LIVRO02_EN === 'josefo/antiguidades-livro02-en-v1.json', 'arquivo EN Livro II no servidor');
afirmar(JOSEFO_ARQUIVO_LIVRO03_PT === 'josefo/antiguidades-livro03-pt-v1.json', 'arquivo PT Livro III no servidor');
afirmar(JOSEFO_ARQUIVO_LIVRO03_EN === 'josefo/antiguidades-livro03-en-v1.json', 'arquivo EN Livro III no servidor');
afirmar(JOSEFO_ARQUIVO_LIVRO04_PT === 'josefo/antiguidades-livro04-pt-v1.json', 'arquivo PT Livro IV no servidor');
afirmar(JOSEFO_ARQUIVO_LIVRO04_EN === 'josefo/antiguidades-livro04-en-v1.json', 'arquivo EN Livro IV no servidor');
afirmar(JOSEFO_ARQUIVO_LIVRO05_PT === 'josefo/antiguidades-livro05-pt-v1.json', 'arquivo PT Livro V no servidor');
afirmar(JOSEFO_ARQUIVO_LIVRO05_EN === 'josefo/antiguidades-livro05-en-v1.json', 'arquivo EN Livro V no servidor');
afirmar(JOSEFO_ARQUIVO_LIVRO06_PT === 'josefo/antiguidades-livro06-pt-v1.json', 'arquivo PT Livro VI no servidor');
afirmar(JOSEFO_ARQUIVO_LIVRO06_EN === 'josefo/antiguidades-livro06-en-v1.json', 'arquivo EN Livro VI no servidor');
afirmar(JOSEFO_ARQUIVO_LIVRO07_PT === 'josefo/antiguidades-livro07-pt-v1.json', 'arquivo PT Livro VII no servidor');
afirmar(JOSEFO_ARQUIVO_LIVRO07_EN === 'josefo/antiguidades-livro07-en-v1.json', 'arquivo EN Livro VII no servidor');
afirmar(JOSEFO_ARQUIVO_LIVRO08_PT === 'josefo/antiguidades-livro08-pt-v1.json', 'arquivo PT Livro VIII no servidor');
afirmar(JOSEFO_ARQUIVO_LIVRO08_EN === 'josefo/antiguidades-livro08-en-v1.json', 'arquivo EN Livro VIII no servidor');
afirmar(JOSEFO_ARQUIVO_LIVRO09_PT === 'josefo/antiguidades-livro09-pt-v1.json', 'arquivo PT Livro IX no servidor');
afirmar(JOSEFO_ARQUIVO_LIVRO09_EN === 'josefo/antiguidades-livro09-en-v1.json', 'arquivo EN Livro IX no servidor');
afirmar(JOSEFO_ARQUIVO_LIVRO10_PT === 'josefo/antiguidades-livro10-pt-v1.json', 'arquivo PT Livro X no servidor');
afirmar(JOSEFO_ARQUIVO_LIVRO10_EN === 'josefo/antiguidades-livro10-en-v1.json', 'arquivo EN Livro X no servidor');
afirmar(JOSEFO_ARQUIVO_LIVRO11_PT === 'josefo/antiguidades-livro11-pt-v1.json', 'arquivo PT Livro XI');
afirmar(JOSEFO_ARQUIVO_LIVRO12_PT === 'josefo/antiguidades-livro12-pt-v1.json', 'arquivo PT Livro XII');
afirmar(JOSEFO_ARQUIVO_LIVRO13_PT === 'josefo/antiguidades-livro13-pt-v1.json', 'arquivo PT Livro XIII');
afirmar(JOSEFO_ARQUIVO_LIVRO14_PT === 'josefo/antiguidades-livro14-pt-v1.json', 'arquivo PT Livro XIV');
afirmar(JOSEFO_ARQUIVO_LIVRO15_PT === 'josefo/antiguidades-livro15-pt-v1.json', 'arquivo PT Livro XV');
afirmar(JOSEFO_ARQUIVO_LIVRO16_PT === 'josefo/antiguidades-livro16-pt-v1.json', 'arquivo PT Livro XVI');
afirmar(JOSEFO_ARQUIVO_LIVRO17_PT === 'josefo/antiguidades-livro17-pt-v1.json', 'arquivo PT Livro XVII');
afirmar(JOSEFO_ARQUIVO_LIVRO18_PT === 'josefo/antiguidades-livro18-pt-v1.json', 'arquivo PT Livro XVIII');
afirmar(JOSEFO_ARQUIVO_LIVRO19_PT === 'josefo/antiguidades-livro19-pt-v1.json', 'arquivo PT Livro XIX');
afirmar(JOSEFO_ARQUIVO_LIVRO20_PT === 'josefo/antiguidades-livro20-pt-v1.json', 'arquivo PT Livro XX');
afirmar(JOSEFO_ARQUIVO_GUERRA01_PT === 'josefo/guerra-livro01-pt-v1.json', 'arquivo PT Guerra I');
afirmar(JOSEFO_ARQUIVO_GUERRA01_EN === 'josefo/guerra-livro01-en-v1.json', 'arquivo EN Guerra I');
afirmar(JOSEFO_ARQUIVO_GUERRA02_PT === 'josefo/guerra-livro02-pt-v1.json', 'arquivo PT Guerra II');
afirmar(JOSEFO_ARQUIVO_GUERRA02_EN === 'josefo/guerra-livro02-en-v1.json', 'arquivo EN Guerra II');
afirmar(JOSEFO_ARQUIVO_GUERRA03_PT === 'josefo/guerra-livro03-pt-v1.json', 'arquivo PT Guerra III');
afirmar(JOSEFO_ARQUIVO_GUERRA03_EN === 'josefo/guerra-livro03-en-v1.json', 'arquivo EN Guerra III');
afirmar(JOSEFO_ARQUIVO_GUERRA04_PT === 'josefo/guerra-livro04-pt-v1.json', 'arquivo PT Guerra IV');
afirmar(JOSEFO_ARQUIVO_GUERRA04_EN === 'josefo/guerra-livro04-en-v1.json', 'arquivo EN Guerra IV');
afirmar(JOSEFO_ARQUIVO_GUERRA05_PT === 'josefo/guerra-livro05-pt-v1.json', 'arquivo PT Guerra V');
afirmar(JOSEFO_ARQUIVO_GUERRA05_EN === 'josefo/guerra-livro05-en-v1.json', 'arquivo EN Guerra V');
afirmar(JOSEFO_ARQUIVO_GUERRA06_PT === 'josefo/guerra-livro06-pt-v1.json', 'arquivo PT Guerra VI');
afirmar(JOSEFO_ARQUIVO_GUERRA06_EN === 'josefo/guerra-livro06-en-v1.json', 'arquivo EN Guerra VI');
afirmar(JOSEFO_ARQUIVO_GUERRA07_PT === 'josefo/guerra-livro07-pt-v1.json', 'arquivo PT Guerra VII');
afirmar(JOSEFO_ARQUIVO_GUERRA07_EN === 'josefo/guerra-livro07-en-v1.json', 'arquivo EN Guerra VII');
afirmar(JOSEFO_LIVROS.length === 27 && JOSEFO_LIVROS[18].capitulos === 9 && JOSEFO_LIVROS[19].capitulos === 11 && JOSEFO_LIVROS[20].capitulos === 33 && JOSEFO_LIVROS[21].capitulos === 22 && JOSEFO_LIVROS[22].capitulos === 10 && JOSEFO_LIVROS[23].capitulos === 11 && JOSEFO_LIVROS[24].capitulos === 13 && JOSEFO_LIVROS[25].capitulos === 10 && JOSEFO_LIVROS[26].capitulos === 11, 'Antiguidades I a XX e Guerra I a VII no contrato');
afirmar(JOSEFO_LIVROS[20].obra === 'guerra' && JOSEFO_LIVROS[20].livroNumero === 1 && JOSEFO_LIVROS[20].rotulo === 'Guerra I' && JOSEFO_LIVROS[21].obra === 'guerra' && JOSEFO_LIVROS[21].livroNumero === 2 && JOSEFO_LIVROS[21].rotulo === 'Guerra II' && JOSEFO_LIVROS[22].obra === 'guerra' && JOSEFO_LIVROS[22].livroNumero === 3 && JOSEFO_LIVROS[22].rotulo === 'Guerra III' && JOSEFO_LIVROS[23].obra === 'guerra' && JOSEFO_LIVROS[23].livroNumero === 4 && JOSEFO_LIVROS[23].rotulo === 'Guerra IV' && JOSEFO_LIVROS[24].obra === 'guerra' && JOSEFO_LIVROS[24].livroNumero === 5 && JOSEFO_LIVROS[24].rotulo === 'Guerra V' && JOSEFO_LIVROS[25].obra === 'guerra' && JOSEFO_LIVROS[25].livroNumero === 6 && JOSEFO_LIVROS[25].rotulo === 'Guerra VI' && JOSEFO_LIVROS[26].obra === 'guerra' && JOSEFO_LIVROS[26].livroNumero === 7 && JOSEFO_LIVROS[26].rotulo === 'Guerra VII', 'Guerra com chave interna 21 a 27');

const LIVROS_DADOS = [
  { numero: 1, capitulosTotal: 22, secoes: [4, 3, 9, 3, 1, 5, 2, 3, 1, 5, 5, 4, 4, 1, 1, 3, 1, 8, 11, 3, 3, 1], pt: JOSEFO_ARQUIVO_PT, en: JOSEFO_ARQUIVO_EN },
  { numero: 2, capitulosTotal: 16, secoes: [2, 4, 4, 5, 7, 9, 7, 2, 7, 2, 2, 4, 4, 6, 5, 6], pt: JOSEFO_ARQUIVO_LIVRO02_PT, en: JOSEFO_ARQUIVO_LIVRO02_EN },
  { numero: 3, capitulosTotal: 15, secoes: [7, 5, 1, 2, 8, 8, 7, 10, 4, 7, 6, 6, 1, 4, 3], pt: JOSEFO_ARQUIVO_LIVRO03_PT, en: JOSEFO_ARQUIVO_LIVRO03_EN },
  { numero: 4, capitulosTotal: 8, secoes: [3, 4, 4, 7, 3, 13, 5, 48], pt: JOSEFO_ARQUIVO_LIVRO04_PT, en: JOSEFO_ARQUIVO_LIVRO04_EN },
  { numero: 5, capitulosTotal: 11, secoes: [29, 12, 3, 3, 4, 7, 15, 12, 4, 4, 5], pt: JOSEFO_ARQUIVO_LIVRO05_PT, en: JOSEFO_ARQUIVO_LIVRO05_EN },
  { numero: 6, capitulosTotal: 14, secoes: [4, 3, 6, 6, 6, 6, 5, 2, 5, 3, 10, 8, 10, 9], pt: JOSEFO_ARQUIVO_LIVRO06_PT, en: JOSEFO_ARQUIVO_LIVRO06_EN },
  { numero: 7, capitulosTotal: 15, secoes: [6, 2, 3, 4, 5, 3, 5, 5, 8, 5, 8, 4, 4, 10, 3], pt: JOSEFO_ARQUIVO_LIVRO07_PT, en: JOSEFO_ARQUIVO_LIVRO07_EN },
  { numero: 8, capitulosTotal: 15, secoes: [5, 9, 9, 6, 3, 6, 8, 5, 1, 4, 4, 6, 8, 5, 6], pt: JOSEFO_ARQUIVO_LIVRO08_PT, en: JOSEFO_ARQUIVO_LIVRO08_EN },
  { numero: 9, capitulosTotal: 14, secoes: [4, 2, 2, 6, 3, 6, 5, 7, 3, 4, 3, 3, 3, 3], pt: JOSEFO_ARQUIVO_LIVRO09_PT, en: JOSEFO_ARQUIVO_LIVRO09_EN },
  { numero: 10, capitulosTotal: 11, secoes: [5, 2, 2, 5, 2, 3, 6, 7, 7, 6, 7], pt: JOSEFO_ARQUIVO_LIVRO10_PT, en: JOSEFO_ARQUIVO_LIVRO10_EN },
  { numero: 11, capitulosTotal: 8, secoes: [3, 2, 10, 9, 7, 13, 2, 7], pt: JOSEFO_ARQUIVO_LIVRO11_PT, en: JOSEFO_ARQUIVO_LIVRO11_EN },
  { numero: 12, capitulosTotal: 11, secoes: [1, 15, 4, 11, 5, 4, 7, 6, 7, 6, 2], pt: JOSEFO_ARQUIVO_LIVRO12_PT, en: JOSEFO_ARQUIVO_LIVRO12_EN },
  { numero: 13, capitulosTotal: 16, secoes: [6, 4, 4, 9, 11, 7, 4, 4, 3, 7, 3, 6, 5, 3, 5, 6], pt: JOSEFO_ARQUIVO_LIVRO13_PT, en: JOSEFO_ARQUIVO_LIVRO13_EN },
  { numero: 14, capitulosTotal: 16, secoes: [4, 3, 4, 5, 4, 4, 4, 5, 5, 26, 7, 6, 10, 6, 14, 4], pt: JOSEFO_ARQUIVO_LIVRO14_PT, en: JOSEFO_ARQUIVO_LIVRO14_EN },
  { numero: 15, capitulosTotal: 11, secoes: [2, 7, 9, 4, 5, 7, 10, 5, 6, 5, 7], pt: JOSEFO_ARQUIVO_LIVRO15_PT, en: JOSEFO_ARQUIVO_LIVRO15_EN },
  { numero: 16, capitulosTotal: 11, secoes: [2, 4, 3, 6, 4, 8, 6, 6, 4, 9, 8], pt: JOSEFO_ARQUIVO_LIVRO16_PT, en: JOSEFO_ARQUIVO_LIVRO16_EN },
  { numero: 17, capitulosTotal: 13, secoes: [3, 4, 3, 3, 8, 6, 1, 4, 7, 10, 5, 2, 5], pt: JOSEFO_ARQUIVO_LIVRO17_PT, en: JOSEFO_ARQUIVO_LIVRO17_EN },
  { numero: 18, capitulosTotal: 9, secoes: [6, 5, 5, 6, 4, 11, 2, 9, 9], pt: JOSEFO_ARQUIVO_LIVRO18_PT, en: JOSEFO_ARQUIVO_LIVRO18_EN },
  { numero: 19, capitulosTotal: 9, secoes: [20, 5, 4, 6, 3, 4, 5, 3, 2], pt: JOSEFO_ARQUIVO_LIVRO19_PT, en: JOSEFO_ARQUIVO_LIVRO19_EN },
  { numero: 20, capitulosTotal: 11, secoes: [3, 5, 4, 3, 4, 3, 3, 11, 7, 1, 3], pt: JOSEFO_ARQUIVO_LIVRO20_PT, en: JOSEFO_ARQUIVO_LIVRO20_EN },
  { numero: 21, livroNumeroDados: 1, obra: 'guerra', capitulosTotal: 33, secoes: [6, 8, 6, 8, 4, 6, 7, 9, 5, 10, 8, 7, 11, 4, 6, 7, 9, 5, 6, 4, 13, 5, 5, 8, 6, 5, 6, 6, 4, 7, 5, 7, 9], pt: JOSEFO_ARQUIVO_GUERRA01_PT, en: JOSEFO_ARQUIVO_GUERRA01_EN },
  { numero: 22, livroNumeroDados: 2, obra: 'guerra', capitulosTotal: 22, secoes: [3, 7, 4, 3, 3, 3, 4, 14, 6, 5, 6, 8, 7, 9, 6, 5, 10, 11, 9, 8, 10, 2], pt: JOSEFO_ARQUIVO_GUERRA02_PT, en: JOSEFO_ARQUIVO_GUERRA02_EN },
  { numero: 23, livroNumeroDados: 3, obra: 'guerra', capitulosTotal: 10, secoes: [3, 4, 5, 2, 8, 3, 36, 9, 8, 10], pt: JOSEFO_ARQUIVO_GUERRA03_PT, en: JOSEFO_ARQUIVO_GUERRA03_EN },
  { numero: 24, livroNumeroDados: 4, obra: 'guerra', capitulosTotal: 11, secoes: [10, 5, 14, 7, 5, 3, 6, 4, 12, 7, 5], pt: JOSEFO_ARQUIVO_GUERRA04_PT, en: JOSEFO_ARQUIVO_GUERRA04_EN },
  { numero: 25, livroNumeroDados: 5, obra: 'guerra', capitulosTotal: 13, secoes: [6, 5, 5, 4, 8, 5, 4, 2, 4, 5, 6, 4, 7], pt: JOSEFO_ARQUIVO_GUERRA05_PT, en: JOSEFO_ARQUIVO_GUERRA05_EN },
  { numero: 26, livroNumeroDados: 6, obra: 'guerra', capitulosTotal: 10, secoes: [8, 10, 5, 8, 4, 4, 3, 5, 4, 1], pt: JOSEFO_ARQUIVO_GUERRA06_PT, en: JOSEFO_ARQUIVO_GUERRA06_EN },
  { numero: 27, livroNumeroDados: 7, obra: 'guerra', capitulosTotal: 11, secoes: [3, 1, 4, 3, 7, 6, 4, 7, 2, 4, 5], pt: JOSEFO_ARQUIVO_GUERRA07_PT, en: JOSEFO_ARQUIVO_GUERRA07_EN },
];
const envsPt: any[] = [];
for (const livroDados of LIVROS_DADOS) {
  const TODOS = Array.from({ length: livroDados.capitulosTotal }, (_, i) => i + 1);
  const SECOES = livroDados.secoes;
  const envPt = ler(livroDados.pt);
  const envEn = ler(livroDados.en);
  envsPt.push(envPt);
  for (const [env, idioma] of [[envPt, 'pt'], [envEn, 'en']] as const) {
    afirmar(env.versao === 1, `${idioma} envelope v1`);
    afirmar(env.fonte.includes('Whiston') && env.fonte.includes('domínio público'), `${idioma} fonte Whiston domínio público`);
    afirmar(!JSON.stringify(env).includes('CPAD') && !JSON.stringify(env).includes('Pedroso'), `${idioma} sem CPAD/Pedroso`);
    afirmar(validarJosefo(env.dados), `${idioma} valida no contrato`);
    afirmar(env.dados.idioma === idioma, `${idioma} idioma declarado`);
    afirmar(env.dados.livroNumero === ((livroDados as any).livroNumeroDados ?? livroDados.numero) && env.dados.capitulosTotal === livroDados.capitulosTotal, `${idioma} Livro ${livroDados.numero} de ${livroDados.capitulosTotal} capítulos`);
    afirmar(((livroDados as any).obra ?? 'antiguidades') === (env.dados.obra ?? 'antiguidades'), `${idioma} obra do Livro ${livroDados.numero}`);
    afirmar(JSON.stringify(env.dados.capitulosDisponiveis) === JSON.stringify(TODOS), `${idioma} Livro ${livroDados.numero} completo disponível`);
    afirmar(
      JSON.stringify(env.dados.capitulos.map((c: any) => c.capitulo)) === JSON.stringify(TODOS),
      `${idioma} capítulos na ordem, sem buraco`,
    );
    env.dados.capitulos.forEach((cap: any, i: number) => {
      afirmar(cap.subtitulo?.length > 3, `${idioma} cap. ${cap.capitulo} com subtítulo`);
      afirmar(
        cap.versiculos.length === SECOES[i] &&
          cap.versiculos.every((sec: any, j: number) => sec.n === j + 1 && sec.t.length > 40),
        `${idioma} Livro ${livroDados.numero} cap. ${cap.capitulo} §§1–${SECOES[i]} íntegras`,
      );
      afirmar(Array.isArray(cap.referenciasBiblicas), `${idioma} cap. ${cap.capitulo} ligado ao texto bíblico`);
    });
  }
  afirmar(envPt.fonte.includes('tradução gerada por IA') && envPt.fonte.includes('não revisada'), 'PT selo IA não revisada');
  afirmar(JSON.stringify(envPt.dados.capitulosTraduzidos) === JSON.stringify(TODOS), `PT Livro ${livroDados.numero} inteiro traduzido`);
  afirmar(JSON.stringify(envEn.dados.capitulosTraduzidos) === '[]', 'EN é o original Whiston, sem tradução declarada');
  envPt.dados.capitulos.forEach((capPt: any, i: number) => {
    const capEn = envEn.dados.capitulos[i];
    afirmar(
      JSON.stringify(capPt.versiculos.map((sec: any) => [sec.n, sec.referencias])) ===
        JSON.stringify(capEn.versiculos.map((sec: any) => [sec.n, sec.referencias])),
      `Livro ${livroDados.numero} cap. ${capPt.capitulo} PT e EN com as mesmas seções e referências`,
    );
    afirmar(
      JSON.stringify(capPt.referenciasBiblicas) === JSON.stringify(capEn.referenciasBiblicas),
      `Livro ${livroDados.numero} cap. ${capPt.capitulo} mesmas referências bíblicas PT×EN`,
    );
  });
}

// Índice leve espelha as referências dos dados, uma a uma.
const refsDados = envsPt.flatMap((envPt, i) =>
  envPt.dados.capitulos.flatMap((cap: any) =>
    cap.versiculos.flatMap((sec: any) =>
      sec.referencias.map((r: any) => `${r.bookId}:${r.chapter}:${r.verseStart}-${r.verseEnd}->${LIVROS_DADOS[i].numero}.${cap.capitulo}§${sec.n}`),
    ),
  ),
).sort();
const refsIndice = JOSEFO_LIGACOES.map(
  (l) => `${l.bookId}:${l.chapter}:${l.verseStart}-${l.verseEnd}->${l.livroNumero}.${l.capitulo}§${l.secao}`,
).sort();
afirmar(refsDados.length === 1534, '1534 ligações nos dados (8 novas na Guerra VII)');
afirmar(JSON.stringify(refsDados) === JSON.stringify(refsIndice), 'índice de ligações espelha os dados');

// Ligação por passagem: capítulo e versículo, do começo ao fim
// do Livro I (Gênesis 1–35), fora dele estado honesto.
afirmar(josefoParaPassagem('gen', 1, null, 'chapter').map((l) => `${l.capitulo}§${l.secao}`).join() === '1§1', 'Gênesis 1 capítulo → I.1 §1');
afirmar(josefoParaPassagem('gen', 3, 15, 'verse').map((l) => `${l.capitulo}§${l.secao}`).join() === '1§4', 'Gênesis 3:15 → I.1 §4');
afirmar(josefoParaPassagem('gen', 4, null, 'chapter').map((l) => `${l.capitulo}§${l.secao}`).join() === '2§1,2§2,2§3', 'Gênesis 4 capítulo → I.2 §§1–3');
afirmar(josefoParaPassagem('gen', 22, 9, 'verse').map((l) => `${l.capitulo}§${l.secao}`).join() === '13§3', 'Gênesis 22:9 → I.13 §3');
afirmar(josefoParaPassagem('gen', 35, 29, 'verse').map((l) => `${l.livroNumero}.${l.capitulo}§${l.secao}`).join() === '1.22§1,2.1§1', 'Gênesis 35:29 → I.22 §1 e II.1 §1');
afirmar(josefoParaPassagem('gen', 36, null, 'chapter').length > 0, 'Gênesis 36 → Livro II');
afirmar(josefoParaPassagem('exo', 1, null, 'chapter').length > 0, 'Êxodo 1 → Livro II');
afirmar(josefoParaPassagem('exo', 14, null, 'chapter').some((l) => l.livroNumero === 2), 'Êxodo 14 → Livro II');
afirmar(josefoParaPassagem('exo', 16, null, 'chapter').some((l) => l.livroNumero === 3), 'Êxodo 16 → Livro III');
afirmar(josefoParaPassagem('num', 22, null, 'chapter').some((l) => l.livroNumero === 4 && l.capitulo === 6), 'Números 22 → IV.6 Balaão');
afirmar(josefoParaPassagem('deu', 34, null, 'chapter').some((l) => l.livroNumero === 4 && l.capitulo === 8), 'Deuteronômio 34 → IV.8 morte de Moisés');
afirmar(josefoParaPassagem('jos', 1, null, 'chapter').some((l) => l.livroNumero === 5 && l.capitulo === 1), 'Josué 1 → V.1');
afirmar(josefoParaPassagem('jui', 13, null, 'chapter').some((l) => l.livroNumero === 5 && l.capitulo === 8), 'Juízes 13 → V.8 Sansão');
afirmar(josefoParaPassagem('rut', 1, null, 'chapter').some((l) => l.livroNumero === 5 && l.capitulo === 9), 'Rute 1 → V.9');
afirmar(josefoParaPassagem('1sa', 17, null, 'chapter').some((l) => l.livroNumero === 6 && l.capitulo === 9), '1 Samuel 17 → VI.9 Golias');
afirmar(josefoParaPassagem('1sa', 31, null, 'chapter').some((l) => l.livroNumero === 6 && l.capitulo === 14), '1 Samuel 31 → VI.14 morte de Saul');
afirmar(josefoParaPassagem('2sa', 11, null, 'chapter').some((l) => l.livroNumero === 7 && l.capitulo === 7), '2 Samuel 11 → VII.7 Bate-Seba');
afirmar(josefoParaPassagem('1re', 8, null, 'chapter').some((l) => l.livroNumero === 8 && l.capitulo === 4), '1 Reis 8 → VIII.4 dedicação do templo');
afirmar(josefoParaPassagem('1re', 22, null, 'chapter').some((l) => l.livroNumero === 8 && l.capitulo === 15), '1 Reis 22 → VIII.15 morte de Acabe');
afirmar(josefoParaPassagem('2re', 2, null, 'chapter').some((l) => l.livroNumero === 9), '2 Reis 2 → Livro IX');
afirmar(josefoParaPassagem('2re', 17, null, 'chapter').some((l) => l.livroNumero === 9 && l.capitulo === 14), '2 Reis 17 → IX.14 queda de Samaria');
afirmar(josefoParaPassagem('2re', 25, null, 'chapter').some((l) => l.livroNumero === 10), '2 Reis 25 → Livro X');
afirmar(josefoParaPassagem('dan', 6, null, 'chapter').some((l) => l.livroNumero === 10 && l.capitulo === 11), 'Daniel 6 → X.11 cova dos leões');

afirmar(josefoParaPassagem('dan', 11, 31, 'verse').some((l) => l.livroNumero === 21 && l.capitulo === 1), 'Daniel 11:31 → Guerra I.1');
afirmar(josefoParaPassagem('ato', 21, 38, 'verse').some((l) => l.livroNumero === 22 && l.capitulo === 13), 'Atos 21:38 → Guerra II.13 egípcio');
afirmar(josefoParaPassagem('ato', 24, 27, 'verse').some((l) => l.livroNumero === 22 && l.capitulo === 14), 'Atos 24:27 → Guerra II.14 Festo');
afirmar(josefoParaPassagem('jos', 6, null, 'chapter').some((l) => l.livroNumero === 24 && l.capitulo === 8), 'Josué 6 → Guerra IV.8 Jericó');
afirmar(josefoParaPassagem('gen', 19, 24, 'verse').some((l) => l.livroNumero === 24 && l.capitulo === 8), 'Gênesis 19:24 → Guerra IV.8 Sodoma');
afirmar(josefoParaPassagem('luc', 19, 43, 'verse').some((l) => l.livroNumero === 25 && l.capitulo === 12), 'Lucas 19:43 → Guerra V.12 muro do cerco');
afirmar(josefoParaPassagem('deu', 28, 53, 'verse').some((l) => l.livroNumero === 26 && l.capitulo === 3), 'Deuteronômio 28:53 → Guerra VI.3 fome');
afirmar(josefoParaPassagem('mat', 24, 2, 'verse').some((l) => l.livroNumero === 26 && l.capitulo === 4), 'Mateus 24:2 → Guerra VI.4 incêndio do templo');
afirmar(josefoParaPassagem('luc', 21, 20, 'verse').some((l) => l.livroNumero === 26 && l.capitulo === 10), 'Lucas 21:20 → Guerra VI.10 desolação');
afirmar(josefoParaPassagem('exo', 25, 31, 'verse').some((l) => l.livroNumero === 27 && l.capitulo === 5), 'Êxodo 25:31 → Guerra VII.5 candelabro no triunfo');
afirmar(josefoParaPassagem('ato', 5, 37, 'verse').some((l) => l.livroNumero === 27 && l.capitulo === 8), 'Atos 5:37 → Guerra VII.8 Judas e o recenseamento');
afirmar(josefoParaPassagem('isa', 19, 19, 'verse').some((l) => l.livroNumero === 27 && l.capitulo === 10), 'Isaías 19:19 → Guerra VII.10 templo de Onias');

// Catálogo clássico intacto: Josefo não vira 10º comentarista.
afirmar(CLASSIC_COMMENTARY_AUTHORS.length === 9, '9 comentaristas clássicos intactos');
afirmar(CLASSIC_COMMENTARY_SECTIONS.length === 604, '604 seções clássicas intactas');
afirmar(!CLASSIC_COMMENTARY_AUTHORS.some((a) => a.id.includes('josefo')), 'Josefo fora do catálogo clássico');

// Vista da Biblioteca e painel do Leitor ligados, cobertura
// declarada na tela (Livros I e II completos, demais ainda não).
const view = readFileSync(new URL('../src/dalet/biblioteca/TextosAntigosView.tsx', import.meta.url), 'utf8');
for (const trecho of [
  "'História dos Hebreus'", 'JOSEFO_ARQUIVO_PT', 'JOSEFO_ARQUIVO_EN',
  'Fonte histórica · não faz parte do cânon', 'Antiguidades Judaicas completas, Livros I a XX', 'JOSEFO_LIVROS',
  'Guerra Judaica completa, Livros I a VII', 'História dos Hebreus I a XX · 256 capítulos', 'Guerra Judaica I a VII · 110 capítulos',
  'marcadorSecao: true', 'consumirPedidoJosefo', 'textos-antigos-secao-',
  'Texto bíblico:',
]) afirmar(view.includes(trecho), `vista: ${trecho}`);

const painel = readFileSync(new URL('../src/dalet/components/reader/JosefoPanel.tsx', import.meta.url), 'utf8');
for (const trecho of [
  'Flávio Josefo', 'História dos Hebreus', 'JOSEFO_SELO', 'Ler em Josefo',
  'pedirAbrirJosefo', 'carregarJosefo', 'josefoParaPassagem', 'ligacao.livroNumero',
]) afirmar(painel.includes(trecho), `painel: ${trecho}`);

const study = readFileSync(new URL('../src/dalet/components/reader/ReaderStudyPanel.tsx', import.meta.url), 'utf8');
afirmar(study.includes('<JosefoComentariosCard'), 'Comentários do Leitor mostra a fonte Josefo');
afirmar(study.includes('onOpenJosefo'), 'painel recebe a abertura na Biblioteca');

const leitor = readFileSync(new URL('../src/dalet/modules/LeituraBiblicaModule.tsx', import.meta.url), 'utf8');
afirmar(leitor.includes("abrirLeitura('textos-antigos')"), 'Leitor abre Biblioteca → Textos antigos');


// Botões Livros × Capítulos e banner próprio (30 dez 2026):
// Livros abre todos os livros; Capítulos abre os capítulos do
// livro aberto; capa do Josefo no cartão e no banner.
const vista = readFileSync(new URL('../src/dalet/biblioteca/TextosAntigosView.tsx', import.meta.url), 'utf8');
afirmar(vista.includes("textos-antigos-josefo-v1.webp"), 'capa própria do Josefo importada');
afirmar(vista.includes('capa: capaJosefo'), 'História dos Hebreus com capa no cartão e no banner');
afirmar(vista.includes('textos-antigos-guerra-judaica-v1.svg'), 'banner próprio da Guerra Judaica importado');
afirmar(vista.includes("capa: livro.obra === 'guerra' ? capaGuerra : metaBase.capa"), 'leitura da Guerra usa o banner da Guerra');
afirmar(!vista.includes('capa: undefined'), 'sem painel tipográfico no lugar da imagem');
afirmar(vista.includes('Livros {seletorAberto'), 'botão Livros no lugar do Capítulo verde');
afirmar(vista.includes('Capítulos {seletorAberto'), 'botão Capítulos onde ficavam Livro I/II');
afirmar(vista.includes('textos-antigos-grade-livros'), 'Livros abre a grade de todos os livros');
afirmar(vista.includes('textos-antigos-grade-capitulos'), 'Capítulos abre a grade de capítulos do livro');
afirmar(vista.includes("setSeletorAberto((v) => (v === 'livros' ? null : 'livros'))"), 'Livros abre e fecha a grade de livros');
afirmar(vista.includes("setSeletorAberto((v) => (v === 'capitulos' ? null : 'capitulos'))"), 'Capítulos abre e fecha a grade de capítulos');
afirmar(!vista.includes('Capítulo {capitulo}'), 'botão Capítulo antigo saiu');
// Guerra Judaica é outro livro, cartão separado (31 dez 2026):
// entrada própria ao lado da História, seletor Livros de cada
// cartão só com os livros da obra, sem acesso duplicado.
afirmar(vista.includes("id: 'guerra'"), 'cartão próprio da Guerra Judaica');
afirmar(vista.includes("titulo: 'Guerra Judaica'"), 'título Guerra Judaica no cartão');
afirmar(vista.includes('capa: capaGuerra'), 'cartão da Guerra com o banner próprio');
afirmar(!vista.includes('Antiguidades I a XX · Guerra I a IV'), 'Guerra fora do cartão da História');
afirmar(!vista.includes('o Livro VII ainda não está aqui') && !vista.includes('Livros I a VI,') && !vista.includes('99 capítulos'), 'Guerra VII completa, sem bastidor de falta');
// Nome visível no índice Livros (31 dez 2026): História dos
// Hebreus I a XX, não Antiguidades; nome acadêmico só na
// descrição/crédito da fonte.
afirmar(vista.includes('rotuloLivroVisivel(l)'), 'índice Livros com nome visível da obra');
afirmar(vista.includes("livro.rotulo.replace('Antiguidades', 'História dos Hebreus')"), 'História dos Hebreus I a XX no índice');
afirmar(!vista.includes('{l.rotulo}'), 'índice Livros sem Antiguidades no nome do livro');
afirmar(vista.includes("livro.rotulo.replace('Guerra ', 'Guerra Judaica ')"), 'Guerra Judaica I a VII por extenso no índice');
afirmar(vista.includes('Guerra Judaica I a VII · 110 capítulos'), 'cartão da Guerra com nome por extenso');
afirmar(vista.includes('max-h-[42dvh] min-h-0 grid-cols-2 gap-1.5 overflow-y-auto overscroll-contain'), 'grade de Livros rola dentro do painel');
afirmar(vista.includes('max-h-[42dvh] min-h-0 grid-cols-5 gap-1.5 overflow-y-auto overscroll-contain'), 'grade de Capítulos rola dentro do painel');
afirmar((vista.match(/max-h-\[calc\(100dvh-10rem\)\]/g) ?? []).length === 2, 'painéis Livros e Capítulos cabem na altura da tela');
afirmar(vista.includes('JOSEFO_LIVROS.filter((l) => l.obra === meta.obra)'), 'seletor Livros só com os livros da obra aberta');
afirmar(vista.includes("obraPedido === 'guerra' ? 'guerra' : 'josefo'"), 'Ler em Josefo cai no cartão da obra pedida');
afirmar(vista.includes('ultimoLivroPorObra'), 'cada obra retoma o seu último livro');

const palavras = (env: any) =>
  env.dados.capitulos.reduce(
    (a: number, c: any) => a + c.versiculos.reduce((b: number, sec: any) => b + sec.t.split(/\s+/).length, 0),
    0,
  );
console.log(
  `josefo: ${ok} verificações verdes (Antiguidades completas I a XX e Guerra completa I a VII, 366 capítulos, 2127 seções, ` +
    `${envsPt.reduce((a, e) => a + palavras(e), 0)} palavras em PT, Gênesis a Ester, Daniel e Novo Testamento, 1534 ligações)`,
);
