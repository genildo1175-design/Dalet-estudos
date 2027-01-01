import { readFileSync } from 'node:fs';
import { limparParaVoz, pedacosParaVoz } from '../src/dalet/components/pronuncia';
// Áudio hebraico/grego em toda a aplicação (pedido de Genildo,
// 30 dez 2026): texto bíblico original, palavra/ficha e cursos
// audíveis pela voz do aparelho, sem leitura errada quando o
// aparelho não tem voz do idioma.
const pronuncia = readFileSync('src/dalet/components/pronuncia.ts', 'utf8');
const tela = readFileSync('src/dalet/components/reader/TelaDivididaOriginal.tsx', 'utf8');
const palavra = readFileSync('src/dalet/components/WordStudySheet.tsx', 'utf8');
const ficha = readFileSync('src/dalet/components/StrongEntryDetailView.tsx', 'utf8');
const curso = readFileSync('src/dalet/idiomas/CursosIdiomasSection.tsx', 'utf8');

const gen11 = limparParaVoz('בְּרֵאשִׁ֖ית בָּרָ֣א אֱלֹהִ֑ים אֵ֥ת הַשָּׁמַ֖יִם', 'he-IL');
const pedacos = pedacosParaVoz('Ἐν ἀρχῇ ἦν ὁ λόγος. '.repeat(30));

const checks: Array<[string, boolean]> = [
  ['cantilação sai, vogais ficam para a voz ler',
    !/[֑-֯]/.test(gen11) && gen11.includes('בְּרֵאשִׁית')],
  ['texto longo quebra em pedaços curtos',
    pedacos.length > 1 && pedacos.every((p) => p.length <= 180)],
  ['espera a lista de vozes do aparelho (voiceschanged)',
    pronuncia.includes('voiceschanged')],
  ['sem voz do idioma não lê o original com voz portuguesa',
    pronuncia.includes("'sem-voz'") && pronuncia.includes('reservaPt')],
  ['texto bíblico: ouvir capítulo e versículo no original',
    tela.includes('Ouvir capítulo em') && tela.includes('Ouvir o versículo')],
  ['aramaico sem botão, com aviso honesto',
    tela.includes('escrita siríaca') && tela.includes("idiomaVoz = ladoEfetivo === 'hebraico'")],
  ['palavra clicada ouve com reserva declarada',
    palavra.includes('falarTexto') && palavra.includes('semVozOriginal')],
  ['ficha Strong ganha botão de ouvir',
    ficha.includes('Ouvir em {lingua}') && ficha.includes('falarTexto')],
  ['curso ouve original com reserva e parar',
    curso.includes('ouvirOriginal') && curso.includes('Parar áudio')],
  ['pronúncia moderna do grego declarada',
    tela.includes('pronúncia moderna do grego') && curso.includes('pronúncia moderna do grego')],
  ['hebraico toca audio gravado do B2 com tempos por versiculo',
    tela.includes('api/audio?f=hebraico/') && tela.includes('hebraico-tempos-v1.json')
      && tela.includes('ouvirHebraico')],
  ['credito da voz hebraica visivel',
    tela.includes('tiny-voca-he, CC BY 4.0') && tela.includes('voz sintética')],
  ['velocidade do hebraico sem mudar o tom',
    tela.includes('audio.playbackRate = velocidadeHebraico')
      && tela.includes('audio.preservesPitch = true')
      && tela.includes('a.playbackRate = velocidadeHebraico')],
  ['velocidade do hebraico persiste no aparelho',
    tela.includes("localStorage.getItem('dalet-audio-hebraico-velocidade-v1')")
      && tela.includes("localStorage.setItem('dalet-audio-hebraico-velocidade-v1'")],
  ['controle de velocidade 0,60x a 1,60x na barra e na tela inteira',
    tela.includes('Math.max(0.6') && tela.includes('Math.min(1.6')
      && (tela.match(/\{controleVelocidadeHebraico\}/g) ?? []).length === 2
      && tela.includes('Diminuir a velocidade do áudio em hebraico')
      && tela.includes('Aumentar a velocidade do áudio em hebraico')],
  ['rolagem acompanha a marcacao do audio hebraico',
    tela.includes('versosPainelRef') && tela.includes('versosTelaInteiraRef')
      && tela.includes("behavior: comportamento")
      && tela.includes('caixa.height * 0.35')],
  ['rolar na mao pausa o acompanhamento, ouvir religa',
    tela.includes('seguirMarcacaoRef.current = false')
      && tela.includes('seguirMarcacaoRef.current = true')],
];

let falhas = 0;
for (const [nome, ok] of checks) {
  console.log(`${ok ? '✓' : '✗'} ${nome}`);
  if (!ok) falhas++;
}
if (falhas) { console.error(`check-audio-originais: ${falhas} falha(s)`); process.exit(1); }
console.log(`check-audio-originais: ${checks.length} verificações verdes.`);
