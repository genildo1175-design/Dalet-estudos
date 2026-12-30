import { readFileSync } from 'node:fs';
import { casarStrongOriginal, casarTokensOriginal } from '../src/dalet/components/reader/strongOriginal';
// Número Strong também nos originais (pedido de Genildo, 30 dez
// 2026): opção própria no Aa, número sobre a palavra em hebraico
// e grego só onde o interlinear confirma a mesma palavra, clique
// no número/palavra abre a ficha daquele Strong. Aramaico sem
// base confirmada: sem número, com aviso honesto.
const gen11 = casarStrongOriginal(
  'בְּרֵאשִׁ֖ית בָּרָ֣א אֱלֹהִ֑ים אֵ֥ת הַשָּׁמַ֖יִם וְאֵ֥ת הָאָֽרֶץ'.split(' '),
  [
    { originalWord: 'בְּרֵאשִׁית', code: 'H7225' },
    { originalWord: 'בָּרָא', code: 'H1254' },
    { originalWord: 'אֱלֹהִים', code: 'H0430' },
    { originalWord: 'אֵת', code: 'H0853' },
    { originalWord: 'הַשָּׁמַיִם', code: 'H8064' },
    { originalWord: 'וְאֵת', code: 'H0853' },
    { originalWord: 'הָאָרֶץ', code: 'H0776' },
  ],
);
const prefixoColado = casarStrongOriginal(['בְּרֵאשִׁית'], [
  { originalWord: 'בְּ', code: 'H9003' },
  { originalWord: 'רֵאשִׁית', code: 'H7225' },
]);
const grego = casarStrongOriginal(
  'Ἐν ἀρχῇ ἦν ὁ λόγος,'.split(' '),
  [
    { originalWord: 'ἐν', code: 'G1722' },
    { originalWord: 'ἀρχή', code: 'G0746' },
    { originalWord: 'ἦν', code: 'G1510' },
    { originalWord: 'ὁ', code: 'G3588' },
    { originalWord: 'λόγος', code: 'G3056' },
  ],
);
const semPar = casarStrongOriginal(['מִלָּה', 'אֱלֹהִים'], [
  { originalWord: 'אֱלֹהִים', code: 'H0430' },
]);
const prefs = readFileSync('src/dalet/services/readerDisplayPrefs.ts', 'utf8');
const aa = readFileSync('src/dalet/components/reader/ReaderReadingSettings.tsx', 'utf8');
const tela = readFileSync('src/dalet/components/reader/TelaDivididaOriginal.tsx', 'utf8');
const leitor = readFileSync('src/dalet/modules/LeituraBiblicaModule.tsx', 'utf8');
const servico = readFileSync('src/dalet/services/wordStudyService.ts', 'utf8');
const checks: Array<[string, boolean]> = [
  ['Gênesis 1:1 hebraico casa os 7 códigos na ordem',
    JSON.stringify(gen11) === JSON.stringify(['H7225', 'H1254', 'H0430', 'H0853', 'H8064', 'H0853', 'H0776'])],
  ['prefixo colado usa o Strong da palavra principal',
    prefixoColado[0] === 'H7225'],
  ['grego casa sem acento/pontuação e com sigma final',
    JSON.stringify(grego) === JSON.stringify(['G1722', 'G0746', 'G1510', 'G3588', 'G3056'])],
  ['palavra sem par confirmado fica sem número',
    semPar[0] === null && semPar[1] === 'H0430'],
  ['opção nasce desligada e persiste no aparelho',
    prefs.includes('strongAboveOriginal: false') &&
    prefs.includes('strongAboveOriginal: value.strongAboveOriginal === true')],
  ['Aa tem o interruptor próprio, só no Estudo',
    aa.includes('Número Strong também nos originais') &&
    aa.includes('prefs.strongAboveOriginal')],
  ['tokens só com lado hebraico/grego aberto (número gated pelo Aa)',
    tela.includes("ladoEfetivo === 'hebraico' || ladoEfetivo === 'grego'") &&
    tela.includes('fetchChapterOriginalStrongTokens')],
  ['aramaico sem número, com aviso honesto',
    tela.includes("ladoEfetivo === 'aramaico'") &&
    tela.includes('ainda não tem correspondência confirmada')],
  ['número sobre a palavra, clique abre a ficha do Strong',
    tela.includes('dalet-strong-ruby') &&
    tela.includes('codigo ?? token?.code') &&
    leitor.includes('codigoConfirmado')],
  ['Leitor passa a opção e o tamanho do Aa, fora do Simples',
    leitor.includes('strongOriginal={!modoSimples && displayPrefs.strongAboveOriginal}') &&
    leitor.includes('strongSizePercent={displayPrefs.strongAboveWordSizePercent}')],
  ['tela inteira usa as mesmas palavras clicáveis (Strong não some lá)',
    (tela.match(/palavrasDoVerso\(texto, i \+ 1\)/g) ?? []).length === 2],
  ['cabeçalho da tela inteira grudado no topo, acima da casca (fechar visível)',
    tela.includes('z-[200]') && tela.includes('sticky top-0') && tela.includes('createPortal(') && tela.includes('document.body')],
  ['balão ao passar o mouse: mesmo cartão da prévia do português',
    tela.includes('onMouseEnter') && tela.includes('<StrongPreviewBalloon') &&
    tela.includes('fetchStrongEntryResult(token.code)')],
  ['token casado traz transliteração/pronúncia/significado do interlinear',
    casarTokensOriginal(['אֱלֹהִים'], [{ originalWord: 'אֱלֹהִים', code: 'H0430', transliteration: 'elohim', pronunciation: 'el-o-heem', lexicalMeaning: 'Deus' }])[0]?.transliteration === 'elohim' &&
    servico.includes('pronunciation: t.pronunciation')],
  ['Strong ligado sem resposta da base avisa na tela, sem sumir calado',
    tela.includes('não respondeu para este capítulo')],
  ['tokens vêm do interlinear do capítulo, uma consulta',
    servico.includes('fetchChapterOriginalStrongTokens') &&
    servico.includes('provider.getChapter(bookId, chapter)')],
];
let fail = 0;
for (const [name, ok] of checks) { console.log(`${ok ? '✓' : '✗'} ${name}`); if (!ok) fail++; }
if (fail) process.exit(1);
console.log(`check-strong-originais: ${checks.length} verificações verdes.`);
