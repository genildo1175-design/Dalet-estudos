import { readFileSync } from 'node:fs';
// Original independente do português (pedido de Genildo, 30 dez
// 2026): ouvir, marcação, compartilhar e copiar próprios do lado
// dos originais + tela inteira com tradução embaixo de cada linha.
const tela = readFileSync('src/dalet/components/reader/TelaDivididaOriginal.tsx', 'utf8');
const modulo = readFileSync('src/dalet/modules/LeituraBiblicaModule.tsx', 'utf8');
const aa = readFileSync('src/dalet/components/reader/ReaderReadingSettings.tsx', 'utf8');
const prefs = readFileSync('src/dalet/services/readerDisplayPrefs.ts', 'utf8');
const checks: Array<[string, boolean]> = [
  ['seleção própria do original, sem dirigir o português',
    tela.includes('versoSel') && !tela.includes('onNumeroVersiculo?.(')],
  ['marcação própria salva por lado/livro/capítulo',
    tela.includes('dalet-original-marcas-v1') && tela.includes('VERSE_HIGHLIGHT_OPTIONS.map')],
  ['copiar leva original + referência + tradução',
    tela.includes('navigator.clipboard.writeText(textoParaLevar')],
  ['compartilhar com reserva de copiar',
    tela.includes('navigator.share') && tela.includes('copiado para compartilhar')],
  ['ouvir na barra do versículo do original',
    tela.includes('barraVerso') && tela.includes('Ouvir daqui')],
  ['botão de tela inteira do hebraico/grego',
    tela.includes('Tela inteira do') && tela.includes('role="dialog"')],
  ['tradução embaixo de cada linha, ligável/desligável',
    tela.includes('em baixo:') === false && tela.includes('versosTraducao[i]')],
  ['fechar por botão e Esc, retorno ao ponto de leitura',
    tela.includes('✕ Fechar') && tela.includes("e.key === 'Escape'")],
  ['módulo passa nome do livro e versos em português',
    modulo.includes('bookName={currentBook.name}') && modulo.includes('versosPortugues={')],
  ['Aa escolhe a tradução embaixo do original (só Estudo)',
    aa.includes('Tradução embaixo do original') && aa.includes('originalTranslation: option.id')],
  ['opções: a da leitura, ARC, CVC, sem tradução; nasce na da leitura',
    prefs.includes("originalTranslation: 'atual'") && prefs.includes("'Sem tradução'")],
  ['escolha salva e saneada ao reiniciar',
    prefs.includes('READER_ORIGINAL_TRANSLATION_OPTIONS.some')],
  ['tela inteira usa a tradução escolhida, buscando a outra só se fixada',
    tela.includes('traducaoEscolhida') && tela.includes('versosOutraTraducao')],
  ['sem tradução não mostra nem busca; copiar nomeia a tradução',
    tela.includes("traducaoEscolhida === 'nenhuma' ? []") && tela.includes('(${traducaoEscolhida})')],
  ['módulo passa a escolha do Aa ao lado dos originais',
    modulo.includes('traducaoOriginal={displayPrefs.originalTranslation}')],
  ['barrinha do original igual à do português: bolinhas e ícones',
    tela.includes('data-dalet-verse-bar="original"') && tela.includes('opt.swatchClass') &&
    tela.includes('name="share"') && tela.includes('name="copy"') && tela.includes('name="star"')],
  ['Anotar, Ouvir daqui e Estudo & Exegese na barrinha do original',
    tela.includes('onAnotarVersiculo') && tela.includes('Estudo &amp; Exegese') &&
    modulo.includes('onAnotarVersiculo={abrirAnotacaoVersiculo}')],
  ['bolinha marca na cor tocada e mesma cor apaga; favorito próprio',
    tela.includes("proxima[verso] === tom") && tela.includes('dalet-original-favoritos-v1')],
  ['palavra continua abrindo a ficha Strong',
    tela.includes('onPalavra?.(parte, verso, texto, meuIndice')],
];
let falhas = 0;
for (const [nome, ok] of checks) {
  console.log(`${ok ? '✓' : '✗'} ${nome}`);
  if (!ok) falhas += 1;
}
if (falhas) { console.error(`check-original-independente: ${falhas} falha(s)`); process.exit(1); }
console.log('check-original-independente: original independente conferido.');
