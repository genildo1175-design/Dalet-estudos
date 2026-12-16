/**
 * Prova da Biblioteca: toda leitura do catálogo tem fonte real e
 * os textos preguiçosos (Mackintosh Gênesis 1–50 e Spurgeon)
 * montam com partes e palavras. Nasceu do erro relatado em
 * 16 dez 2026 (“não foi possível montar esta leitura” no
 * Mackintosh): o texto existia, mas nada provava a ligação
 * catálogo → carregador → texto.
 */
import {
  NOTAS_MACKINTOSH,
  carregarTextoMackintosh,
} from '../src/dalet/biblioteca/notasMackintosh.ts';
import {
  SERMOES_SPURGEON,
  carregarTextoSermao,
} from '../src/dalet/biblioteca/sermoesSpurgeon.ts';
import { readFileSync } from 'node:fs';
import {
  BIBLIOTECA_ARTES,
  arteDaChave,
  creditoCompleto,
} from '../src/dalet/biblioteca/bibliotecaCapas.ts';
import {
  arteIdLeituraMackintosh,
  chaveArteLivro,
} from '../src/dalet/biblioteca/bibliotecaCatalogo.ts';
import {
  titulosIndiceLeitura,
  usaCapitularLeitura,
} from '../src/dalet/biblioteca/bibliotecaTipos.ts';

let verificacoes = 0;
function afirmar(condicao: boolean, rotulo: string) {
  verificacoes += 1;
  if (!condicao) throw new Error(`FALHOU: ${rotulo}`);
}


// Mackintosh: 30 leituras cobrindo Gênesis 1–50 (livro inteiro), texto completo.
afirmar(NOTAS_MACKINTOSH.length === 30, 'Mackintosh tem 30 leituras');
afirmar(
  NOTAS_MACKINTOSH.every((nota) => nota.textoCompleto),
  'Mackintosh Gênesis 1–50 em texto completo',
);
const capitulos = NOTAS_MACKINTOSH.map((nota) => nota.referencia).join(' ');
for (const esperado of ['Gênesis 1', 'Gênesis 2', 'Gênesis 3', 'Gênesis 4–5', 'Gênesis 6–9', 'Gênesis 10', 'Gênesis 11', 'Gênesis 12', 'Gênesis 13', 'Gênesis 14', 'Gênesis 15', 'Gênesis 16', 'Gênesis 17', 'Gênesis 18', 'Gênesis 19', 'Gênesis 20', 'Gênesis 21', 'Gênesis 22', 'Gênesis 23', 'Gênesis 24', 'Gênesis 25', 'Gênesis 26', 'Gênesis 27', 'Gênesis 28', 'Gênesis 29–31', 'Gênesis 32–34', 'Gênesis 35', 'Gênesis 36–38', 'Gênesis 39–45', 'Gênesis 46–50']) {
  afirmar(capitulos.includes(esperado), `Mackintosh cobre ${esperado}`);
}
for (const nota of NOTAS_MACKINTOSH) {
  const texto = await carregarTextoMackintosh(nota.id);
  afirmar(Boolean(texto), `texto monta: ${nota.id}`);
  afirmar((texto?.partes.length ?? 0) >= 3, `partes de ${nota.id}`);
  const palavras = [
    texto?.abertura ?? '',
    ...(texto?.partes.flatMap((parte) => parte.paragrafos) ?? []),
    texto?.conclusao ?? '',
  ]
    .join(' ')
    .split(/\s+/).filter(Boolean).length;
  afirmar(palavras > 800, `palavras de ${nota.id}: ${palavras}`);
}

// Spurgeon: vizinha com o mesmo desenho preguiçoso.
afirmar(SERMOES_SPURGEON.length === 6, 'Spurgeon tem 6 sermões');
for (const sermao of SERMOES_SPURGEON) {
  const texto = await carregarTextoSermao(sermao.id);
  afirmar(Boolean(texto) && (texto?.partes.length ?? 0) >= 3, `texto monta: ${sermao.id}`);
}

// Capas: nenhuma ficha Mackintosh de Gênesis (nem o banner da
// coleção) com a legenda do Sinai, tema de Êxodo. A arte do Sinai
// fica só onde o tema é a Lei: a ficha de Êxodo.
for (const nota of NOTAS_MACKINTOSH) {
  const arte = arteDaChave(arteIdLeituraMackintosh(nota.id));
  afirmar(Boolean(arte), `capa existe: ${nota.id}`);
  afirmar(
    !arte!.tituloObra.includes('Sinai') && !arte!.credito.includes('Sinai'),
    `sem legenda do Sinai: ${nota.id}`,
  );
}
for (const chave of ['colecao:mackintosh', 'autor:C. H. Mackintosh']) {
  const arte = arteDaChave(chave);
  afirmar(
    Boolean(arte) && !arte!.credito.includes('Sinai'),
    `sem legenda do Sinai: ${chave}`,
  );
}
for (const livroId of ['gen', 'lev', 'num', 'deu']) {
  const arte = arteDaChave(chaveArteLivro('pentateuco', livroId));
  afirmar(
    Boolean(arte) && !arte!.credito.includes('Sinai'),
    `ficha ${livroId} sem legenda do Sinai`,
  );
}
afirmar(
  arteDaChave(chaveArteLivro('pentateuco', 'exo'))?.tituloObra.includes('Sinai') ===
    true,
  'ficha de Êxodo mantém a arte do Sinai (tema do livro)',
);

// Rodapé de capa sem licença duplicada: o crédito exibido traz a
// licença uma vez só, em todas as artes do acervo, e nenhuma tela
// da Biblioteca acrescenta `licenca` por cima do crédito.
for (const arte of Object.values(BIBLIOTECA_ARTES)) {
  const exibido = creditoCompleto(arte);
  afirmar(
    exibido.split(arte.licenca).length - 1 === 1,
    `licença uma vez só no crédito: ${arte.id}`,
  );
}
for (const tela of [
  'BibliotecaLeituraView.tsx',
  'BibliotecaColecaoView.tsx',
  'BibliotecaLerView.tsx',
]) {
  const fonte = readFileSync(
    new URL(`../src/dalet/biblioteca/${tela}`, import.meta.url),
    'utf8',
  );
  afirmar(
    !fonte.includes('.licenca'),
    `${tela} não acrescenta licença ao crédito`,
  );
}

// Índice "Nesta leitura" inclui a Conclusão quando ela existe.
const indice = titulosIndiceLeitura({
  partes: [
    { titulo: 'Parte um', paragrafos: [] },
    { titulo: 'Parte dois', paragrafos: [] },
  ],
  conclusao: 'Fecho da leitura.',
});
afirmar(
  indice.join('|') === 'Parte um|Parte dois|Conclusão',
  'índice com Conclusão no fim',
);
afirmar(
  titulosIndiceLeitura({ partes: [{ titulo: 'Só parte', paragrafos: [] }] })
    .length === 1,
  'índice sem conclusão inventada',
);

// Capitular não cola palavra de uma letra na seguinte ("EDeus").
afirmar(!usaCapitularLeitura('“E Deus disse a Jacó'), 'sem capitular: “E Deus');
afirmar(!usaCapitularLeitura('O livro de Gênesis'), 'sem capitular: O livro');
afirmar(usaCapitularLeitura('Este capítulo apresenta'), 'com capitular: Este');
afirmar(usaCapitularLeitura('“Depois destas coisas'), 'com capitular: “Depois');

console.log(`check-biblioteca: ${verificacoes} verificações OK`);
