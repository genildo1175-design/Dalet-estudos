/**
 * Prova das respostas diretas de perguntas frequentes (29 dez 2026):
 * "qual o menor versículo da Bíblia?" não respondia na lupa.
 * Sem rede: só a lógica pura e os números medidos na base ARC.
 */
import { readFileSync } from 'node:fs';
import {
  respostaPerguntaFrequente,
  TOTAL_CAPITULOS,
  TOTAL_VERSICULOS_ARC,
  VERSICULOS_POR_LIVRO,
} from '../src/dalet/busca/perguntasFrequentes';
import { BIBLICAL_BOOKS } from '../src/dalet/core/biblicalBooks';

let passed = 0;
function check(name: string, condition: boolean) {
  if (!condition) throw new Error(`FALHOU: ${name}`);
  passed += 1;
  console.log(`ok - ${name}`);
}

const casos: Array<[string, string]> = [
  ['qual o menor versículo da Bíblia?', 'menor-versiculo'],
  ['qual é o menor versiculo da biblia', 'menor-versiculo'],
  ['cadê o menor versículo da Bíblia', 'menor-versiculo'],
  ['qual o maior versículo da Bíblia?', 'maior-versiculo'],
  ['qual o menor capítulo da Bíblia?', 'menor-capitulo'],
  ['qual é o maior capítulo da Bíblia?', 'maior-capitulo'],
  ['qual o maior livro da Bíblia?', 'maior-livro'],
  ['qual o menor livro da Bíblia?', 'menor-livro'],
  ['quantos livros tem a Bíblia?', 'livros-total'],
  ['quantos livros tem o Novo Testamento?', 'livros-nt'],
  ['quantos livros tem o Antigo Testamento?', 'livros-at'],
  ['quantos capítulos tem a Bíblia?', 'capitulos-total'],
  ['quantos capítulos tem Salmos?', 'capitulos-sal'],
  ['quantos versículos tem a Bíblia?', 'versiculos-total'],
  ['quantos versículos tem Salmos?', 'versiculos-sal'],
  ['quantos versículos tem o livro de Gênesis?', 'versiculos-gen'],
  ['quantos salmos tem a Bíblia?', 'quantos-salmos'],
  ['qual o primeiro livro da Bíblia?', 'primeiro-livro'],
  ['qual o último livro da Bíblia?', 'ultimo-livro'],
  ['qual o primeiro versículo da Bíblia?', 'primeiro-versiculo'],
  ['qual o último versículo da Bíblia?', 'ultimo-versiculo'],
  ['qual o versículo do meio da Bíblia?', 'versiculo-do-meio'],
  ['quem escreveu a Bíblia?', 'autor-biblia'],
  ['quem escreveu Gênesis?', 'autor-gen'],
  ['quem é o autor de Hebreus?', 'autor-heb'],
  ['quantos autores escreveram a Bíblia?', 'quantos-autores'],
  ['em que línguas a Bíblia foi escrita?', 'linguas-originais'],
  ['onde está escrito Jesus chorou?', 'onde-esta-escrito'],
  ['onde está escrito o Senhor é meu pastor?', 'onde-esta-escrito'],
  ['me diz qual o menor versículo da Bíblia', 'menor-versiculo'],
];
for (const [pergunta, id] of casos) {
  const r = respostaPerguntaFrequente(pergunta);
  check(`"${pergunta}" -> ${id}`, r?.id === id && r.referencias.length > 0);
}

const menor = respostaPerguntaFrequente('qual o menor versículo da Bíblia?');
check(
  'menor versículo declara empate e tradução',
  Boolean(
    menor?.resposta.includes('Não matarás') &&
      menor.resposta.includes('Jesus chorou') &&
      menor.detalhe?.includes('tradução'),
  ),
);

// Não rouba busca comum nem pergunta fora da base.
for (const consulta of [
  'graça',
  'Jesus',
  'Romanos 8:1',
  'quem foi Davi?',
  'o que é a graça?',
  'H7225',
  'menor',
]) {
  check(
    `sem resposta curada: "${consulta}"`,
    respostaPerguntaFrequente(consulta) === null,
  );
}

// Números fecham com o catálogo.
check('66 livros no catálogo', BIBLICAL_BOOKS.length === 66);
check(
  'capítulos somam 1.189',
  BIBLICAL_BOOKS.reduce((s, b) => s + b.chapters, 0) === TOTAL_CAPITULOS,
);
check(
  'versículos por livro somam o total ARC',
  Object.values(VERSICULOS_POR_LIVRO).reduce((s, n) => s + n, 0) ===
    TOTAL_VERSICULOS_ARC,
);
check(
  'todo livro tem contagem',
  BIBLICAL_BOOKS.every((b) => VERSICULOS_POR_LIVRO[b.id] > 0),
);

// Ligação nas duas lupas, sem botão de IA para a pergunta coberta.
const universal = readFileSync('src/dalet/busca/BuscaUniversalView.tsx', 'utf8');
const palavra = readFileSync('src/dalet/busca/PalavraNaBibliaSheet.tsx', 'utf8');
check(
  'busca universal mostra a resposta direta e não exige o painel de IA',
  universal.includes('RespostaDiretaPergunta') &&
    universal.includes('!respostaFrequente'),
);
check(
  'lupa do Leitor mostra a resposta e busca o termo, não a frase',
  palavra.includes('RespostaDiretaPergunta') &&
    palavra.includes('respostaFrequente?.termoBusca'),
);

console.log(`\n${passed} verificações verdes.`);
