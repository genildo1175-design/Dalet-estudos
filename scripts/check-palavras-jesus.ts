/** Prova: palavras de Jesus em cor (base + limites + Aa). */
import { readFileSync } from 'node:fs';
import { indicesPalavrasJesus } from '../src/dalet/services/palavrasJesus';
import {
  DEFAULT_READER_DISPLAY_PREFS,
  sanitizeReaderDisplayPrefs,
} from '../src/dalet/services/readerDisplayPrefs';

let ok = 0;
const check = (nome: string, cond: boolean) => {
  if (!cond) throw new Error(`FALHOU: ${nome}`);
  ok += 1;
  console.log(`ok - ${nome}`);
};
const base = JSON.parse(
  readFileSync('public/dados/palavras-jesus-v1.json', 'utf8'),
);
const total = Object.values(base).reduce(
  (n: number, livro: any) =>
    n +
    Object.values(livro).reduce(
      (m: number, cap: any) => m + Object.keys(cap).length,
      0,
    ),
  0,
);
check('base NT com mais de 2.000 versículos', total > 2000);
check('Atos presente', Object.keys(base.ato).length > 0);
check('Apocalipse presente', Object.keys(base.apo).length > 0);
check('citação 1Co 11:24-25', !!base['1co']['11']['24'] && !!base['1co']['11']['25']);
check('citação At 20:35', !!base.ato['20']['35']);
check('João 3:16 marcado (segue a fonte)', !!base.joa['3']['16']);

const pintado = (texto: string, trechos: any) => {
  const idx = indicesPalavrasJesus(texto, trechos);
  return texto
    .split(/(\s+)/)
    .filter((_, i) => idx.has(i))
    .join(' ');
};
// Mt 3:15 misto: só a fala, sem introdução nem fecho do narrador
const mt315 = pintado(
  'Jesus, porém, respondendo, disse-lhe: Deixa por agora, porque assim nos convém cumprir toda a justiça. Então ele o deixou.',
  base.mat['3']['15'],
);
check('Mt 3:15 começa na fala', mt315.startsWith('Deixa'));
check('Mt 3:15 sem fecho do narrador', !mt315.includes('Então'));
// Jo 3:3 misto
const jo33 = pintado(
  'Jesus respondeu, e disse-lhe: Na verdade, na verdade te digo que aquele que não nascer de novo, não pode ver o reino de Deus.',
  base.joa['3']['3'],
);
check('Jo 3:3 só a fala', jo33.startsWith('Na verdade'));
// versículo inteiro de fala
const mt53 = pintado(
  'Bem-aventurados os pobres de espírito, porque deles é o reino dos céus;',
  base.mat['5']['3'],
);
check('Mt 5:3 inteiro', mt53.startsWith('Bem-aventurados') && mt53.includes('céus'));
// sem trecho = nada pintado
check('sem trecho, sem cor', indicesPalavrasJesus('texto', undefined).size === 0);
// prefs: nasce ligado vermelho, escolha salva respeitada
check('nasce ligado', DEFAULT_READER_DISPLAY_PREFS.jesusWords === true);
check(
  'desligado salvo continua desligado',
  sanitizeReaderDisplayPrefs({ jesusWords: false }).jesusWords === false,
);
check(
  'cor salva respeitada',
  sanitizeReaderDisplayPrefs({ jesusWordsColor: 'azul' }).jesusWordsColor ===
    'azul',
);
// Aa nos dois modos (seção fora do guarda do Estudo)
const aa = readFileSync(
  'src/dalet/components/reader/ReaderReadingSettings.tsx',
  'utf8',
);
check('Aa tem a opção', aa.includes('Palavras de Jesus em cor'));
check(
  'Aa fora do guarda modoSimples',
  aa.indexOf('Palavras de Jesus em cor') <
    aa.indexOf('Número Strong acima da palavra, tamanho e cor'),
);
console.log(`check-palavras-jesus: ${ok} verificações verdes (${total} versículos).`);
