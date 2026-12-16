/**
 * Prova do detector de referências no texto dos comentários
 * (pedido de Genildo, 15 dez 2026). Roda com
 * `npx tsx scripts/check-referencias.ts`.
 *
 * Casos controlados + contagem real sobre os comentários clássicos
 * e as leituras de Mackintosh/Spurgeon da Biblioteca.
 */
import {
  referenciasNoTexto,
  segmentarReferencias,
} from '../src/dalet/core/referenciasNoTexto';
import {
  CLASSIC_COMMENTARY_AUTHORS,
  CLASSIC_COMMENTARY_SECTIONS,
} from '../src/dalet/data/classicCommentary';
import {
  NOTAS_MACKINTOSH,
  carregarTextoMackintosh,
} from '../src/dalet/biblioteca/notasMackintosh';
import {
  SERMOES_SPURGEON,
  carregarTextoSermao,
} from '../src/dalet/biblioteca/sermoesSpurgeon';

let passed = 0;
function check(name: string, condition: boolean) {
  if (!condition) throw new Error(`FALHOU: ${name}`);
  passed += 1;
  console.log(`ok - ${name}`);
}
const refs = (texto: string) => referenciasNoTexto(texto).map((r) => r.canonical);

// --- Reconhece ---------------------------------------------------
check('nome completo', refs('como diz Gênesis 1:1, no princípio')[0] === 'Gênesis 1:1');
check('sem acento', refs('Genesis 1:1 abre a Bíblia')[0] === 'Gênesis 1:1');
check('abreviação', refs('(Gn 1:1)')[0] === 'Gênesis 1:1');
check('abreviação com ponto', refs('Gn. 1:1')[0] === 'Gênesis 1:1');
check('livro numerado', refs('1 Coríntios 13:4-7 fala do amor')[0] === '1 Coríntios 13:4–7');
check('abreviação numerada', refs('1Co 13:4')[0] === '1 Coríntios 13:4');
check('Salmo no singular', refs('Salmo 23:1 é o mais lido')[0] === 'Salmos 23:1');
check('faixa com travessão', refs('João 1:1–5')[0] === 'João 1:1–5');
check('lista de versículos', refs('João 1:1, 14')[0] === 'João 1:1–14');
check('lista com "e"', refs('João 1:1 e 14')[0] === 'João 1:1–14');
check(
  'continuação no mesmo livro',
  JSON.stringify(refs('João 1:1; 3:16')) === JSON.stringify(['João 1:1', 'João 3:16']),
);
check('capítulo sozinho', refs('em Gênesis 1 vemos a criação')[0] === 'Gênesis 1');
check('Jó com acento é Jó', referenciasNoTexto('Jó 38:7')[0]?.bookId === 'jo');
check('Jo sem acento é João', referenciasNoTexto('Jo 5:43')[0]?.bookId === 'joa');
check(
  'duas referências na frase',
  refs('de Gênesis 1:1 a Apocalipse 22:21').length === 2,
);
check(
  'texto preservado caractere a caractere',
  segmentarReferencias('antes (Tiago 2:10) depois; fim.')
    .map((s) => (s.type === 'text' ? s.text : s.reference.label))
    .join('') === 'antes (Tiago 2:10) depois; fim.',
);

// --- Não linka (falsos positivos evitados) -----------------------
check('número comum', refs('publicado em 1863, com 48 seções').length === 0);
check('capítulo genérico', refs('no capítulo 3, versículo 16').length === 0);
check('livro sem número', refs('o evangelho de João e Pedro disse').length === 0);
check('capítulo fora do livro', refs('João 99:1 não existe').length === 0);
check('Judas só tem 1 capítulo', refs('Judas 2:1 não existe').length === 0);
check('versículo absurdo', refs('Salmos 23:999').length === 0);
check('minúscula não linka', refs('joão 3:16 digitado assim').length === 0);
check('Pedro ambíguo sem 1/2', refs('Pedro 3:10').length === 0);
check('unidade comum', refs('João 3 vezes negou').length === 0);
check('abreviação sem versículo', refs('Gn 1 é o começo').length === 0);
check('hora não é referência', refs('às 3:16 da tarde').length === 0);

// --- Contagem real: comentários clássicos ------------------------
console.log('\nReferências detectadas nos comentários clássicos, por autor:');
let totalClassicos = 0;
for (const author of CLASSIC_COMMENTARY_AUTHORS) {
  const secoes = CLASSIC_COMMENTARY_SECTIONS.filter((s) => s.authorId === author.id);
  const total = secoes.reduce((soma, s) => soma + referenciasNoTexto(s.textPt).length, 0);
  totalClassicos += total;
  console.log(`  ${author.name}: ${total} em ${secoes.length} seções`);
}
console.log(`  TOTAL: ${totalClassicos} em ${CLASSIC_COMMENTARY_SECTIONS.length} seções`);

const amostra = CLASSIC_COMMENTARY_SECTIONS.flatMap((s) =>
  referenciasNoTexto(s.textPt).map((r) => `${s.authorId} ${s.bookId} ${s.chapter} -> ${r.canonical}`),
).slice(0, 8);
console.log('Amostra:', amostra.join(' | '));

// --- Contagem real: Biblioteca (Mackintosh e Spurgeon) -----------
async function contarBiblioteca() {
  let totalMackintosh = 0;
  for (const meta of NOTAS_MACKINTOSH) {
    const texto = await carregarTextoMackintosh(meta.id);
    if (!texto) continue;
    const partes = texto.partes ?? [];
    for (const parte of partes) {
      for (const paragrafo of parte.paragrafos ?? []) {
        totalMackintosh += referenciasNoTexto(paragrafo).length;
      }
    }
  }
  let totalSpurgeon = 0;
  for (const meta of SERMOES_SPURGEON) {
    const texto = await carregarTextoSermao(meta.id);
    if (!texto) continue;
    const partes = texto.partes ?? [];
    for (const parte of partes) {
      for (const paragrafo of parte.paragrafos ?? []) {
        totalSpurgeon += referenciasNoTexto(paragrafo).length;
      }
    }
  }
  console.log(`\nBiblioteca: Mackintosh ${totalMackintosh} referências; Spurgeon ${totalSpurgeon}.`);
  check('há referências reais para linkar', totalClassicos + totalMackintosh + totalSpurgeon > 0);
  console.log(`\n${passed} verificações aprovadas.`);
}

contarBiblioteca();
