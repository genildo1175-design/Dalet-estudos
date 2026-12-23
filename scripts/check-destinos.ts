/**
 * Prova dos destinos tipados (Lote 5 do isolamento do core): casos
 * reais das convenções antigas, ida e volta, e destino inválido
 * recusado. Roda com `npm run destinos` (incluído no `npm run check`).
 */
import {
  abrirBusca,
  abrirLeitura,
  abrirNota,
  abrirPorId,
  abrirStrong,
  abrirVersiculo,
  decodeDestinoLegado,
  encodeDestino,
  lerDestinoSalvo,
} from '../src/dalet/core/destinos';

let passed = 0;
function check(name: string, condition: boolean) {
  if (!condition) throw new Error(`FALHOU: ${name}`);
  passed += 1;
  console.log(`ok - ${name}`);
}
const igual = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

// Casos reais do texto antigo viram intenção tipada.
check('ref vira versículo', igual(decodeDestinoLegado('ref:gen:1:1:ARC'), abrirVersiculo('gen', 1, 1, 'ARC')));
check('ref CVC preserva edição', igual(decodeDestinoLegado('ref:jhn:3:16:CVC'), abrirVersiculo('jhn', 3, 16, 'CVC')));
check('ref versículo 0 é capítulo', igual(decodeDestinoLegado('ref:gen:1:0:ARC'), abrirVersiculo('gen', 1, undefined, 'ARC')));
check('comentário tipado', decodeDestinoLegado('comentario:mackintosh:gen:1:1')?.tipo === 'comentario');
check('strong tipado', igual(decodeDestinoLegado('strong:H7225'), abrirStrong('H7225')));
check('q com codificação', igual(decodeDestinoLegado('q:cora%C3%A7%C3%A3o'), abrirBusca('coração')));
check('q sem codificação', igual(decodeDestinoLegado('q:coração'), abrirBusca('coração')));
check('nota tipada', igual(decodeDestinoLegado('nota:123'), abrirNota('123')));
check('ler coleção', igual(decodeDestinoLegado('ler:classicos'), abrirLeitura('classicos')));
check('ler sozinho', igual(decodeDestinoLegado('ler'), abrirLeitura()));
check('livros', decodeDestinoLegado('livros')?.tipo === 'livros');
check('quiz', decodeDestinoLegado('quiz')?.tipo === 'quiz');
check('item com dois-pontos no id', igual(decodeDestinoLegado('item:personagens:abraao'), { tipo: 'item-biblioteca', id: 'personagens:abraao' }));
check('personagem por id', igual(decodeDestinoLegado('personagem:abraao'), abrirPorId('personagem', 'abraao')));
check('cidade codificada', igual(decodeDestinoLegado('cidade:Bel%C3%A9m'), { tipo: 'cidade', nome: 'Belém' }));
check('mês numérico', igual(decodeDestinoLegado('mes:1'), { tipo: 'mes', valor: '1' }));

// Ida e volta estável.
for (const texto of ['ref:gen:1:1:ARC', 'nota:123', 'ler:classicos', 'strong:H7225', 'personagem:abraao']) {
  check(`ida e volta ${texto}`, encodeDestino(decodeDestinoLegado(texto)) === texto);
}

// Destino inválido é recusado, nunca inventado.
check('prefixo desconhecido recusado', decodeDestinoLegado('xyz:123') === null);
check('capítulo inválido recusado', decodeDestinoLegado('ref:gen:0:1:ARC') === null);
check('capítulo texto recusado', decodeDestinoLegado('ref:gen:um:1:ARC') === null);
check('strong inválido recusado', decodeDestinoLegado('strong:XYZ') === null);
check('id vazio recusado', decodeDestinoLegado('nota:') === null);
check('vazio recusado', decodeDestinoLegado('') === null && decodeDestinoLegado(null) === null);
check('texto solto recusado', decodeDestinoLegado('classicos') === null);

// Salvo novo e antigo leem igual; objeto malformado não passa.
check('salvo tipado lê', igual(lerDestinoSalvo(abrirVersiculo('gen', 1, 1)), abrirVersiculo('gen', 1, 1)));
check('salvo antigo lê', igual(lerDestinoSalvo('ref:gen:1:1:ARC'), abrirVersiculo('gen', 1, 1, 'ARC')));
check('salvo malformado recusado', lerDestinoSalvo({ tipo: 'versiculo', bookId: 'gen', chapter: 0 }) === null);
check('salvo lixo recusado', lerDestinoSalvo(42) === null && lerDestinoSalvo({}) === null);

console.log(`\nDestinos tipados: ${passed} verificações aprovadas.`);
