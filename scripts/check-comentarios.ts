/**
 * Prova do painel de Comentários do Leitor/Workspace (16 dez 2026).
 * Roda com `npx tsx scripts/check-comentarios.ts`, sem rede.
 *
 * Defeito corrigido: ao trocar de capítulo com o painel de
 * comentários aberto, seções do capítulo anterior apareciam no topo
 * do painel do novo (reproduzido ao vivo em Gn 37→41, 41→48 e
 * 48→37). Causa: a chave React de cada seção era só a faixa de
 * versículos (`verseStart-verseEnd`), mas faixas iguais se repetem
 * no mesmo capítulo e autor (Mackintosh em Gn 37 tem duas seções
 * 18–20; em Gn 41, três 45–45 — são seções distintas e legítimas,
 * o dado está certo). Chave repetida faz a reconciliação do React
 * reaproveitar/órfão nós da lista anterior. A correção é a chave
 * única por seção, com autor, livro, capítulo, faixa e índice —
 * sem tocar nos dados nem no mapeamento de seções.
 *
 * Também garante o estado honesto sem cobertura: Gn 43, 47 e 49 não
 * têm comentário de nenhum autor da base (Mackintosh não comenta
 * esses capítulos), e o painel não pode prometer tradução a caminho
 * onde não há cobertura nem registro de cobertura planejada.
 */
import { readFileSync } from 'node:fs';
import {
  CLASSIC_COMMENTARY_SECTIONS,
  classicCommentariesFor,
  classicCommentariesForChapter,
  type ClassicCommentarySection,
} from '../src/dalet/data/classicCommentary';

let passed = 0;
function check(name: string, condition: boolean) {
  if (!condition) throw new Error(`FALHOU: ${name}`);
  passed += 1;
  console.log(`ok - ${name}`);
}

/** Chave antiga (defeituosa): só a faixa de versículos. */
function chaveAntiga(section: ClassicCommentarySection): string {
  return `${section.verseStart}-${section.verseEnd}`;
}

/** Chave atual do painel: única por seção, com capítulo. */
function chaveSecao(
  section: ClassicCommentarySection,
  sectionIndex: number,
): string {
  return `${section.authorId}:${section.bookId}:${section.chapter}:${section.verseStart}-${section.verseEnd}:${sectionIndex}`;
}

function chavesDoCapitulo(bookId: string, chapter: number): string[] {
  return classicCommentariesForChapter(bookId, chapter).flatMap(
    ({ sections }) => sections.map((section, i) => chaveSecao(section, i)),
  );
}

// --- A causa, nos dados reais -----------------------------------------
const gn37 = classicCommentariesForChapter('gen', 37);
const gn41 = classicCommentariesForChapter('gen', 41);
const gn48 = classicCommentariesForChapter('gen', 48);

check(
  'Gn 37, 41 e 48 têm Mackintosh no painel de comentários',
  [gn37, gn41, gn48].every((groups) =>
    groups.some((group) => group.author.id === 'c-h-mackintosh'),
  ),
);
check(
  'toda seção devolvida é do capítulo pedido (sem vazamento nos dados)',
  [
    [gn37, 37],
    [gn41, 41],
    [gn48, 48],
  ].every(([groups, chapter]) =>
    (groups as typeof gn37).every(({ sections }) =>
      sections.every((section) => section.chapter === chapter),
    ),
  ),
);
check(
  'causa confirmada: Gn 37 repete a faixa 18–20 (chave antiga duplicada)',
  gn37[0].sections.filter((s) => chaveAntiga(s) === '18-20').length === 2,
);
check(
  'causa confirmada: Gn 41 repete a faixa 45–45 três vezes',
  gn41[0].sections.filter((s) => chaveAntiga(s) === '45-45').length === 3,
);

// --- A chave corrigida, na base inteira --------------------------------
const grupos = new Map<string, ClassicCommentarySection[]>();
for (const section of CLASSIC_COMMENTARY_SECTIONS) {
  const grupo = `${section.bookId}:${section.chapter}:${section.authorId}`;
  grupos.set(grupo, [...(grupos.get(grupo) ?? []), section]);
}
check(
  `chave nova é única em todos os ${grupos.size} grupos livro/capítulo/autor da base`,
  [...grupos.values()].every((sections) => {
    const chaves = sections.map((section, i) => chaveSecao(section, i));
    return new Set(chaves).size === chaves.length;
  }),
);
check(
  'nenhuma seção some: nº de chaves = nº de seções em cada capítulo',
  [37, 41, 48].every((chapter) => {
    const total = classicCommentariesForChapter('gen', chapter).reduce(
      (soma, group) => soma + group.sections.length,
      0,
    );
    return chavesDoCapitulo('gen', chapter).length === total;
  }),
);

// --- Troca de capítulo com o painel aberto -----------------------------
// Com chaves únicas e com o capítulo embutido, os conjuntos de
// chaves de capítulos diferentes são disjuntos: nenhum nó da lista
// anterior pode ser reaproveitado nem ficar órfão no painel novo.
for (const [antes, depois] of [
  [37, 41],
  [41, 48],
  [48, 37],
] as const) {
  const chavesAntes = new Set(chavesDoCapitulo('gen', antes));
  const chavesDepois = chavesDoCapitulo('gen', depois);
  check(
    `troca Gn ${antes}→${depois}: nenhuma chave do capítulo anterior persiste`,
    chavesDepois.every((chave) => !chavesAntes.has(chave)),
  );
}

// --- Escopo de versículo continua íntegro ------------------------------
check(
  'escopo de versículo: Gn 37:18 devolve seção de Mackintosh do cap. 37',
  classicCommentariesFor('gen', 37, 18).some(
    ({ author, section }) =>
      author.id === 'c-h-mackintosh' && section.chapter === 37,
  ),
);

// --- Sem cobertura: Gn 43, 47 e 49 --------------------------------------
for (const chapter of [43, 47, 49]) {
  check(
    `Gn ${chapter} sem comentário de nenhum autor (capítulo e versículo)`,
    classicCommentariesForChapter('gen', chapter).length === 0 &&
      classicCommentariesFor('gen', chapter, 1).length === 0,
  );
}

// --- O painel usa a chave corrigida e o texto honesto -------------------
const painelFonte = readFileSync(
  new URL(
    '../src/dalet/components/reader/ReaderStudyPanel.tsx',
    import.meta.url,
  ),
  'utf8',
);
const descobrirFonte = readFileSync(
  new URL('../src/dalet/components/PassageDiscoverSheet.tsx', import.meta.url),
  'utf8',
);

check(
  'painel Comentários usa chave única com autor, livro, capítulo, faixa e índice',
  painelFonte.includes(
    '`${author.id}:${section.bookId}:${section.chapter}:${section.verseStart}-${section.verseEnd}:${sectionIndex}`',
  ) && !painelFonte.includes('key={`${section.verseStart}-${section.verseEnd}`}'),
);
check(
  'painel sem cobertura não promete tradução a caminho',
  painelFonte.includes('Ainda não há comentário clássico traduzido para') &&
    !painelFonte.includes('Estamos traduzindo'),
);
check(
  'Descobrir sem cobertura não promete tradução a caminho',
  descobrirFonte.includes(
    'Ainda não há comentário clássico traduzido para esta passagem',
  ) && !descobrirFonte.includes('Estamos traduzindo'),
);
check(
  'Raio-X do livro também não promete comentário em preparação',
  !painelFonte.includes(
    'Comentário clássico deste capítulo ainda em preparação',
  ),
);

console.log(`\ncomentarios: ${passed} verificações aprovadas`);
