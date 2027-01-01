/**
 * Prova da Pesquisa Avançada no servidor (1 jan 2027): o índice de
 * busca confere com os arquivos por livro (443.061 tokens), as
 * buscas de raiz/morfologia batem com os números conhecidos da RPC
 * antiga (004_morphology_fix.sql / PESQUISA-AVANCADA.md) e nenhum
 * chamador passa filtro Strong à RPC de concordância nem chama a
 * RPC de morfologia — a tabela interlinear_words pode sair na
 * etapa seguinte. Só leitura local, sem rede.
 */
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { buscarNosIndices } from '../api/_lib/buscaInterlinear.ts';

const ROOT = process.cwd();
const DIR = path.join(ROOT, 'public', 'dados', 'interlinear');
let falhas = 0;
function ok(cond: boolean, nome: string) {
  if (!cond) {
    falhas += 1;
    console.error(`FALHA: ${nome}`);
  }
}

const indices = ['at', 'nt'].map(
  (nome) =>
    JSON.parse(readFileSync(path.join(DIR, `busca-${nome}-v1.json`), 'utf8'))
      .dados,
);
ok(indices[0].total === 305507, `AT 305507 tokens (veio ${indices[0].total})`);
ok(indices[1].total === 137554, `NT 137554 tokens (veio ${indices[1].total})`);
ok(
  indices[0].tokens.length + indices[1].tokens.length === 443061,
  'índice soma 443061 tokens',
);

function buscar(
  termo: string,
  idioma: 'hebraico' | 'grego' | null,
  classe: string | null = null,
  limite = 5,
  deslocamento = 0,
) {
  return buscarNosIndices(indices, {
    termo,
    idioma,
    classe,
    limite,
    deslocamento,
  });
}

// Números conhecidos da RPC antiga (verificação da 004).
const h1254 = buscar('H1254', 'hebraico');
ok(h1254.total_count === 54, `H1254 total 54 (veio ${h1254.total_count})`);
ok(
  h1254.items[0]?.reference === 'Gênesis 1:1',
  `H1254 primeira em Gênesis 1:1 (veio ${h1254.items[0]?.reference})`,
);
const g3056 = buscar('G3056', 'grego');
ok(g3056.total_count === 330, `G3056 total 330 (veio ${g3056.total_count})`);
ok(
  g3056.items[0]?.reference === 'Mateus 5:32',
  `G3056 primeira em Mateus 5:32 (veio ${g3056.items[0]?.reference})`,
);
const logos = buscar('logos', 'grego');
ok(logos.total_count === 69, `logos total 69 (veio ${logos.total_count})`);
ok(
  logos.items[0]?.reference === 'Mateus 5:37',
  `logos primeira em Mateus 5:37 (veio ${logos.items[0]?.reference})`,
);
// Raiz pela transliteração (PESQUISA-AVANCADA.md: "bara" = 301).
const bara = buscar('bara', 'hebraico');
ok(bara.total_count === 301, `bara total 301 (veio ${bara.total_count})`);
ok(
  bara.items[0]?.reference === 'Gênesis 1:1' &&
    bara.items[0]?.strongCode === 'H1254',
  'bara primeira em Gênesis 1:1 H1254',
);
// Raiz na escrita original e código só com dígitos.
const baraOriginal = buscar('ברא', 'hebraico');
ok(baraOriginal.total_count > 0, 'ברא encontra ocorrências');
const digitos = buscar('1254', 'hebraico');
ok(digitos.total_count === 54, `1254 no hebraico = H1254 (${digitos.total_count})`);
// Classe gramatical e termo vazio paginado.
const verbos = buscar('', null, 'Verbo');
ok(verbos.total_count > 0, `verbos listados (${verbos.total_count})`);
ok(
  verbos.items.every((item) =>
    // Categoria principal (última parte, sem "+ Sufixo") é Verbo,
    // como no dalet_main_pos da RPC: "Conjunção + Verbo" entra.
    /(^|\+ )Verbo( \+ Sufixo)?( ·|$)/.test(item.grammaticalIdentification),
  ),
  'filtro Verbo só traz verbos',
);
// Paginação não repete nem perde: página 2 de H1254.
const pagina2 = buscar('H1254', 'hebraico', null, 5, 5);
ok(
  pagina2.total_count === 54 &&
    pagina2.items[0]?.id !== h1254.items[0]?.id,
  'paginação avança sem repetir a primeira',
);
// Termo sem ocorrência: zero honesto.
ok(buscar('zzzzzz', 'grego').total_count === 0, 'termo ausente = 0');

// Nenhum chamador depende mais das RPCs sobre a tabela: filtro
// Strong sempre null na concordância textual e RPC de morfologia
// sem chamada (comentários históricos podem citar o nome).
function varrer(dir: string): string[] {
  const achados: string[] = [];
  for (const nome of readdirSync(dir, { withFileTypes: true })) {
    const caminho = path.join(dir, nome.name);
    if (nome.isDirectory()) achados.push(...varrer(caminho));
    else if (/\.(ts|tsx)$/.test(nome.name)) {
      const texto = readFileSync(caminho, 'utf8');
      for (const linha of texto.split('\n')) {
        const limpa = linha.trim();
        if (limpa.startsWith('*') || limpa.startsWith('//')) continue;
        if (
          limpa.includes("'dalet_morphology_search'") ||
          (/p_strong_filter:/.test(limpa) && !limpa.includes('null'))
        ) {
          achados.push(`${path.relative(ROOT, caminho)}: ${limpa}`);
        }
      }
    }
  }
  return achados;
}
const restantes = [
  ...varrer(path.join(ROOT, 'src')),
  ...varrer(path.join(ROOT, 'api')),
];
ok(
  restantes.length === 0,
  `sem chamada às RPCs da tabela (restou: ${restantes.join(' | ')})`,
);

if (falhas > 0) {
  console.error(`check-pesquisa-servidor: ${falhas} falha(s)`);
  process.exit(1);
}
console.log(
  'check-pesquisa-servidor: OK — índice 443.061 tokens, H1254=54, ' +
    'G3056=330, logos=69, bara=301, sem RPC sobre a tabela',
);
