import { readFileSync } from 'node:fs';
import { BIBLICAL_BOOKS } from '../src/dalet/core/biblicalBooks';
import { parseBibleReference } from '../src/dalet/services/bibleReference';

let ok = 0;
function afirmar(cond: boolean, msg: string) {
  if (!cond) throw new Error(`livros-contexto: ${msg}`);
  ok++;
}

const env = JSON.parse(
  readFileSync(
    new URL('../public/dados/livros-contexto-v1.json', import.meta.url),
    'utf8',
  ),
);
afirmar(env.versao === 1, 'envelope v1');
afirmar(
  typeof env.fonte === 'string' &&
    env.fonte.includes('gerado por IA') &&
    env.fonte.includes('não revisado'),
  'selo de IA não revisada na fonte',
);

// Gênesis, João e Romanos já têm o Resumo completo: não duplicar.
const COM_RESUMO = ['gen', 'joa', 'rom'];
const esperados = BIBLICAL_BOOKS.filter((l) => !COM_RESUMO.includes(l.id));
const base = env.dados;
afirmar(Array.isArray(base), 'dados é lista');
afirmar(base.length === 63, `63 livros com contexto (veio ${base.length})`);
afirmar(
  JSON.stringify(base.map((c: any) => c.id)) ===
    JSON.stringify(esperados.map((l) => l.id)),
  'cobertura na ordem canônica, sem duplicar os três do Resumo',
);

const palavras = (c: any) =>
  JSON.stringify(c).split(/\s+/).filter(Boolean).length;

for (const livro of esperados) {
  const c = base.find((item: any) => item.id === livro.id);
  afirmar(Boolean(c), `${livro.id} presente`);
  afirmar(typeof c.abertura === 'string' && c.abertura.length > 40, `${livro.id} abertura`);
  afirmar(
    Array.isArray(c.contexto) && c.contexto.length >= 2 &&
      c.contexto.every((p: any) => typeof p === 'string' && p.length > 80),
    `${livro.id} contexto em 2+ parágrafos`,
  );
  // Estrutura cobre todos os capítulos, em faixas sem buraco.
  afirmar(Array.isArray(c.estrutura) && c.estrutura.length >= 2, `${livro.id} estrutura`);
  const cobertos = new Set<number>();
  let ultimoInicio = 0;
  for (const parte of c.estrutura) {
    const faixa =
      /^caps?\. (\d+)(?:–(\d+)|, vv\. (\d+)–(\d+))?$/.exec(parte.faixa);
    afirmar(Boolean(faixa), `${livro.id} faixa legível "${parte.faixa}"`);
    const de = Number(faixa![1]);
    const ate = faixa![2] ? Number(faixa![2]) : de;
    afirmar(de >= ultimoInicio, `${livro.id} faixas em ordem`);
    afirmar(ate >= de && ate <= livro.chapters, `${livro.id} faixa dentro do livro`);
    if (faixa![3]) {
      afirmar(
        Number(faixa![4]) > Number(faixa![3]),
        `${livro.id} faixa de versículos crescente`,
      );
    }
    for (let cap = de; cap <= ate; cap++) cobertos.add(cap);
    ultimoInicio = de;
    afirmar(typeof parte.titulo === 'string' && parte.titulo.length > 3, `${livro.id} título da parte`);
    afirmar(typeof parte.texto === 'string' && parte.texto.length > 60, `${livro.id} texto da parte`);
  }
  afirmar(
    cobertos.size === livro.chapters &&
      Math.min(...cobertos) === 1 &&
      Math.max(...cobertos) === livro.chapters,
    `${livro.id} estrutura cobre 1–${livro.chapters} sem buraco`,
  );
  afirmar(
    Array.isArray(c.temas) && c.temas.length >= 3 &&
      c.temas.every((t: any) => t.titulo?.length > 3 && t.texto?.length > 60),
    `${livro.id} três temas centrais`,
  );
  afirmar(typeof c.pessoasLugares === 'string' && c.pessoasLugares.length > 80, `${livro.id} pessoas e lugares`);
  afirmar(typeof c.ligacao === 'string' && c.ligacao.length > 80, `${livro.id} ligação`);
  afirmar(palavras(c) >= 450, `${livro.id} contexto amplo (${palavras(c)} palavras)`);
  // Referências clicáveis: existem, são deste livro ou de outro
  // livro real, e o capítulo cabe no livro citado.
  afirmar(Array.isArray(c.referencias) && c.referencias.length >= 5, `${livro.id} referências`);
  for (const rotulo of c.referencias) {
    const ref = parseBibleReference(rotulo);
    afirmar(Boolean(ref), `${livro.id} referência legível "${rotulo}"`);
    const alvo = BIBLICAL_BOOKS.find((l) => l.id === ref!.bookId);
    afirmar(Boolean(alvo), `${livro.id} referência em livro real "${rotulo}"`);
    afirmar(
      (ref!.chapter ?? 1) >= 1 && (ref!.chapter ?? 1) <= alvo!.chapters,
      `${livro.id} capítulo da referência existe "${rotulo}"`,
    );
    afirmar((ref!.verse ?? 1) >= 1, `${livro.id} versículo da referência "${rotulo}"`);
  }
}

// Ligação com a tela: adaptador carrega do servidor, selo na
// leitura e no cartão, sem duplicar o Resumo completo.
const adaptadores = readFileSync(
  new URL('../src/dalet/biblioteca/bibliotecaAdaptadores.ts', import.meta.url),
  'utf8',
);
for (const trecho of [
  'carregarContextoLivro',
  'SELO_CONTEXTO_LIVRO',
  'O contexto do livro',
  'Temas centrais',
  'Pessoas e lugares',
  'Como este livro se liga ao restante da Bíblia',
  'referenciasDe(contexto.referencias)',
]) {
  afirmar(adaptadores.includes(trecho), `adaptador contém "${trecho}"`);
}
const loader = readFileSync(
  new URL('../src/dalet/biblioteca/livrosContexto.ts', import.meta.url),
  'utf8',
);
afirmar(loader.includes('livros-contexto-v1.json'), 'loader aponta o arquivo do servidor');
afirmar(loader.includes('carregarDadosServidor'), 'loader usa dados do servidor');
afirmar(
  loader.includes('Estudo gerado por IA a partir das Escrituras · não revisado'),
  'selo do contexto',
);
const catalogo = readFileSync(
  new URL('../src/dalet/biblioteca/bibliotecaCatalogo.ts', import.meta.url),
  'utf8',
);
afirmar(
  catalogo.includes('Introdução ampla · estudo gerado por IA, não revisado'),
  'selo no cartão do livro',
);
afirmar(
  !catalogo.includes('Leitura curta · introdução editorial'),
  'selo antigo de leitura curta saiu',
);

console.log(`livros-contexto: ${ok} verificações verdes`);
