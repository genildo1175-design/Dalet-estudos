// Prova da troca dos áudios para o Backblaze B2 sem quebrar: caminhos
// pelo /api/audio, volta ao arquivo local sem a variável de ligação,
// assinatura só com a troca ligada e service worker reconhecendo o
// novo caminho. Nenhum segredo aqui.
import { readFileSync } from 'node:fs';
import { caminhoAudioValido, enderecoAssinadoB2 } from '../api/audio.ts';

let falhas = 0;
function confere(nome: string, ok: boolean) {
  if (!ok) {
    falhas += 1;
    console.error(`FALHA ${nome}`);
  }
}
const ler = (p: string) => readFileSync(p, 'utf8');

const radio = ler('src/dalet/player/radioDalet.ts');
const podcast = ler('src/dalet/modules/PodcastDaletModule.tsx');
const pregacao = ler('src/dalet/modules/PregacaoDaletModule.tsx');
const leitor = ler('src/dalet/services/readerMusicService.ts');
const fundo = ler('src/dalet/player/FundoMusical.tsx');
const player = ler('src/dalet/player/PlayerDalet.tsx');
const sw = ler('public/sw.js');
const historia = ler('src/dalet/services/historiaMusicService.ts');
const aulas = ler('src/dalet/idiomas/AulasProfessorSection.tsx');
const manifesto = ler('api/_lib/audioB2Manifesto.ts');
const api = ler('api/audio.ts');

confere('radio 32 pelo api', (radio.match(/audioSrc: '\/api\/audio\?f=radio\//g) ?? []).length === 32);
confere('podcast 2 pelo api', (podcast.match(/audioSrc: '\/api\/audio\?f=podcast\//g) ?? []).length === 2);
confere('pregacao 2 pelo api', (pregacao.match(/audioSrc: '\/api\/audio\?f=pregacao\//g) ?? []).length === 2);
confere('musicas do leitor pelo api', leitor.includes('api/audio?f=${track.pasta ?? \'musicas\'}/${track.file}'));
confere('fundo musical pelo api', fundo.includes('api/audio?f=${faixa.pasta ?? \'musicas\'}/${faixa.file}'));
confere(
  'nenhum caminho local direto restando',
  !/audioSrc: '\/(radio|podcast|pregacao)\//.test(radio + podcast + pregacao),
);
confere('crossOrigin radio', radio.includes("atual.crossOrigin = 'anonymous'"));
confere('crossOrigin leitor', leitor.includes("element.crossOrigin = 'anonymous'"));
confere('crossOrigin player', (player.match(/crossOrigin="anonymous"/g) ?? []).length === 2);
confere('crossOrigin fundo', fundo.includes('crossOrigin="anonymous"'));
confere('sw reconhece api audio', sw.includes("url.pathname !== '/api/audio'"));
confere('troca só com variavel ligada', api.includes("process.env.B2_AUDIO_ATIVO === '1'"));
confere('hebraico serve do B2 sem a variavel dos 37', api.includes("f.startsWith('hebraico/')"));
confere('caminho hebraico valido', caminhoAudioValido('hebraico/gen-001.mp3'));
confere('caminho hebraico invalido', !caminhoAudioValido('hebraico/gen-1.mp3.exe'));
confere('historia 3 pelo api', (historia.match(/url: '\/api\/audio\?f=historia\//g) ?? []).length === 3);
confere('historia com reserva na fonte', (historia.match(/reservaUrl: 'https:\/\/upload\.wikimedia\.org/g) ?? []).length === 3);
confere('cursos pelo api com reserva', aulas.includes('api/audio?f=cursos/professor/') && aulas.includes('fetch(cena.audio)'));
confere('manifesto 621 itens', (manifesto.match(/\{ origem: '/g) ?? []).length === 621);
confere('caminho historia valido', caminhoAudioValido('historia/tchaikovsky-1812-overture.ogg'));
confere('caminho curso valido', caminhoAudioValido('cursos/professor/hebraico-1-cena1.mp3'));
confere('caminho curso invalido', !caminhoAudioValido('cursos/outra/hebraico-1-cena1.mp3'));
confere('volta ao local sem ligar', api.includes(': `/${f}`'));
confere('sem segredo no codigo', !/K00[0-9A-Za-z]/.test(api));

confere('caminho valido', caminhoAudioValido('radio/scott-buckley-hymn.mp3'));
confere('caminho invalido pasta', !caminhoAudioValido('outra/x.mp3'));
confere('caminho invalido subida', !caminhoAudioValido('radio/../x.mp3'));
const assinado = enderecoAssinadoB2({
  endpoint: 's3.us-east-005.backblazeb2.com',
  bucket: 'dalet-estudos-audio-genildo1175',
  chaveObjeto: 'audio/radio/scott-buckley-hymn.mp3',
  keyId: 'id-de-prova',
  appKey: 'chave-de-prova',
  agora: new Date('2026-12-30T00:00:00Z'),
});
confere(
  'endereco assinado',
  assinado.startsWith(
    'https://s3.us-east-005.backblazeb2.com/dalet-estudos-audio-genildo1175/audio/radio/scott-buckley-hymn.mp3?',
  ) && assinado.includes('X-Amz-Signature='),
);

if (falhas) {
  console.error(`check-audio-backblaze: ${falhas} falha(s)`);
  process.exit(1);
}
console.log('check-audio-backblaze: 42 + 576 cursos + 3 história + hebraico pelo /api/audio, volta local e assinatura conferidos.');
