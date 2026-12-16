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

console.log(`check-biblioteca: ${verificacoes} verificações OK`);
