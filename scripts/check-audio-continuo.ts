/**
 * Prova da leitura falada contínua (pedido de Genildo, 17 dez
 * 2026): ao terminar o último versículo, a narração segue sozinha
 * para o capítulo seguinte, virando de livro, até o fim de
 * Apocalipse — com interruptor "Continuar no próximo capítulo"
 * nascendo ligado e salvo no aparelho. Roda com
 * `npx tsx scripts/check-audio-continuo.ts`.
 *
 * Prova a regra pura (virada, fim da Bíblia, opção desligada),
 * a persistência da opção, o cancelamento do avanço pendente
 * (pausar/parar/trocar) e a fiação na barra e no Leitor. Som,
 * voz do aparelho e tela bloqueada são teste no celular dele.
 */
import { readFileSync } from 'node:fs';

// Armazenamento falso do aparelho, antes de importar os módulos.
const store = new Map<string, string>();
(globalThis as Record<string, unknown>).window = {
  localStorage: {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
    removeItem: (key: string) => void store.delete(key),
  },
};

let passed = 0;
function check(name: string, condition: boolean) {
  if (!condition) throw new Error(`FALHOU: ${name}`);
  passed += 1;
  console.log(`ok - ${name}`);
}

const audio = await import('../src/dalet/services/chapterAudioService');
const livros = await import('../src/dalet/data/biblicalBooks');
const books = livros.BIBLICAL_BOOKS;
const byOrder = (order: number) => books.find((b) => b.order === order)!;

/* Opção nasce ligada e persiste como voz/velocidade. */
check(
  'sem escolha salva, continuar no próximo capítulo nasce ligado',
  audio.loadChapterAudioPreferences().continueNextChapter === true,
);
store.set(
  'dalet_reader_audio_prefs_v1',
  JSON.stringify({ rate: 1.25, voiceURI: 'voz-x' }),
);
const antigas = audio.loadChapterAudioPreferences();
check(
  'preferências antigas sem a opção nascem ligadas, sem perder voz/velocidade',
  antigas.continueNextChapter === true &&
    antigas.rate === 1.25 &&
    antigas.voiceURI === 'voz-x',
);
audio.persistChapterAudioPreferences({ ...antigas, continueNextChapter: false });
check(
  'desligado pelo usuário volta desligado ao reiniciar',
  audio.loadChapterAudioPreferences().continueNextChapter === false,
);
audio.persistChapterAudioPreferences({
  ...audio.loadChapterAudioPreferences(),
  continueNextChapter: true,
});
check(
  'religado pelo usuário volta ligado ao reiniciar',
  audio.loadChapterAudioPreferences().continueNextChapter === true,
);

/* Virada de capítulo e de livro. */
const decide = (
  continueNextChapter: boolean,
  order: number,
  chapter: number,
) =>
  audio.decideAudioChapterEnd({
    continueNextChapter,
    books,
    currentBookOrder: order,
    currentChapter: chapter,
  });

const gn1 = decide(true, 1, 1);
check(
  'Gênesis 1 ligado avança para Gênesis 2',
  gn1.kind === 'advance' &&
    gn1.target.bookId === 'gen' &&
    gn1.target.chapter === 2,
);
const gn50 = decide(true, 1, byOrder(1).chapters);
check(
  'último capítulo de Gênesis vira para Êxodo 1',
  gn50.kind === 'advance' &&
    gn50.target.bookId === byOrder(2).id &&
    gn50.target.chapter === 1,
);
const obadias = books.find((b) => b.chapters === 1)!;
const aposObadias = decide(true, obadias.order, 1);
check(
  'livro de um capítulo só vira para o capítulo 1 do seguinte',
  aposObadias.kind === 'advance' &&
    aposObadias.target.bookId === byOrder(obadias.order + 1).id &&
    aposObadias.target.chapter === 1,
);

/* Bíblia inteira, capítulo após capítulo, sem voltar ao Gênesis. */
let order = 1;
let chapter = 1;
let chaptersRead = 1;
for (;;) {
  const step = decide(true, order, chapter);
  if (step.kind !== 'advance') {
    check(
      'seguindo sozinho de Gênesis 1, para no fim de Apocalipse',
      step.kind === 'finished-bible' &&
        order === 66 &&
        chapter === byOrder(66).chapters,
    );
    break;
  }
  const next = books.find((b) => b.id === step.target.bookId)!;
  order = next.order;
  chapter = step.target.chapter;
  chaptersRead += 1;
  if (chaptersRead > 2000) throw new Error('FALHOU: leitura não termina');
}
check(
  'a sequência cobre os 1.189 capítulos uma vez cada',
  chaptersRead === 1189 &&
    books.reduce((sum, b) => sum + b.chapters, 0) === 1189,
);

/* Fim da Bíblia e opção desligada. */
check(
  'Apocalipse 22 ligado para de forma honesta, sem voltar ao Gênesis',
  decide(true, 66, byOrder(66).chapters).kind === 'finished-bible' &&
    audio.nextAudioChapter(books, 66, byOrder(66).chapters) === null,
);
check(
  'opção desligada para no fim do capítulo, como antes',
  decide(false, 1, 1).kind === 'finished-chapter' &&
    decide(false, 1, byOrder(1).chapters).kind === 'finished-chapter' &&
    decide(false, 66, byOrder(66).chapters).kind === 'finished-chapter',
);

/* Avanço pendente: consome uma vez; pausar/parar cancela. */
const pending = audio.createPendingAudioAdvance();
pending.arm({ bookId: 'exo', chapter: 1, editionId: 'ARC' });
check(
  'avanço armado casa só com o livro/capítulo/tradução certos',
  pending.matches('exo', 1, 'ARC') &&
    !pending.matches('gen', 50, 'ARC') &&
    !pending.matches('exo', 2, 'ARC') &&
    !pending.matches('exo', 1, 'CVC'),
);
check(
  'troca manual para outro lugar não consome nem dispara o avanço',
  pending.takeIfMatches('gen', 1, 'ARC') === null &&
    pending.peek()?.bookId === 'exo',
);
const taken = pending.takeIfMatches('exo', 1, 'ARC');
check(
  'chegando o capítulo seguinte, o avanço é consumido uma vez só',
  taken?.bookId === 'exo' &&
    taken.chapter === 1 &&
    pending.takeIfMatches('exo', 1, 'ARC') === null,
);
pending.arm({ bookId: 'exo', chapter: 2, editionId: 'ARC' });
pending.cancel(); // pausar
check(
  'pausar cancela o avanço pendente, sem leitura fantasma',
  pending.takeIfMatches('exo', 2, 'ARC') === null && pending.peek() === null,
);
pending.arm({ bookId: 'exo', chapter: 3, editionId: 'ARC' });
pending.cancel(); // parar/fechar
check(
  'parar/fechar cancela o avanço pendente, sem leitura fantasma',
  pending.takeIfMatches('exo', 3, 'ARC') === null && pending.peek() === null,
);

/* Fiação: interruptor na barra, decisão e cancelamentos no Leitor. */
const bar = readFileSync('src/dalet/components/ChapterAudioBar.tsx', 'utf8');
check(
  'barra do áudio tem o interruptor em português, acessível',
  bar.includes('Continuar no próximo capítulo') &&
    bar.includes('role="switch"') &&
    bar.includes('aria-checked={continueNextChapter}') &&
    bar.includes('Carregando próximo capítulo…'),
);
const leitor = readFileSync(
  'src/dalet/modules/LeituraBiblicaModule.tsx',
  'utf8',
);
check(
  'Leitor decide no fim do capítulo pela fonte única do áudio',
  leitor.includes('decideAudioChapterEnd({') &&
    leitor.includes("setAudioStatus('loading')") &&
    leitor.includes('pendingAudioAdvanceRef.current.arm({') &&
    leitor.includes('pendingAudioAdvanceRef.current.takeIfMatches('),
);
check(
  'pausar, parar e trocar manualmente cancelam o avanço pendente',
  (leitor.match(/pendingAudioAdvanceRef\.current\.cancel\(\)/g) ?? [])
    .length >= 5,
);
check(
  'falha ao carregar o capítulo seguinte para com aviso honesto',
  leitor.includes(
    'Não foi possível carregar o próximo capítulo. A leitura parou aqui.',
  ) && leitor.includes('Leitura concluída · fim da Bíblia'),
);
check(
  'interruptor persiste junto das outras opções do áudio',
  leitor.includes('handleToggleContinueNextChapter') &&
    leitor.includes('continueNextChapter={audioPrefs.continueNextChapter}'),
);

/* Ouvir daqui e retomada da posição salva (24 dez 2026). */
audio.persistChapterAudioPosition({ bookId: 'joa', chapter: 3, verse: 16, editionId: 'ARC' });
const posicao = audio.loadChapterAudioPosition();
check('posição do áudio salva livro, capítulo, versículo e tradução',
  posicao?.bookId === 'joa' && posicao.chapter === 3 && posicao.verse === 16 && posicao.editionId === 'ARC' &&
  audio.audioPositionMatches(posicao, 'joa', 3, 'ARC') &&
  !audio.audioPositionMatches(posicao, 'joa', 4, 'ARC'));
check('posição inválida é recusada sem quebrar o Leitor',
  audio.sanitizeChapterAudioPosition({ bookId: 'joa', chapter: 0, verse: 1, editionId: 'ARC' }) === null &&
  audio.sanitizeChapterAudioPosition(null) === null);
audio.persistChapterAudioPosition(null);
check('apagar posição salva limpa a retomada', audio.loadChapterAudioPosition() === null);
const listaVersiculos = readFileSync('src/dalet/components/reader/ReaderVerseList.tsx', 'utf8');
check('barrinha do versículo tem Ouvir daqui nos dois modos',
  listaVersiculos.includes('Ouvir daqui') &&
  listaVersiculos.includes('handlers.startAudioFromVerse(verse.number)'));
check('Leitor salva cada versículo narrado e oferece continuar áudio',
  leitor.includes('rememberAudioPosition({') &&
  leitor.includes('Continuar áudio de') &&
  leitor.includes('handleResumeSavedAudio') &&
  leitor.includes('handleStartAudioFromVerse={handleStartAudioFromVerse}'));
check('retomada em outro capítulo arma o início no versículo salvo',
  leitor.includes('verse: saved.verse') &&
  leitor.includes('taken.verse ?? 1'));

/* Remoção das épicas/medievais rejeitadas (18 dez 2026) */
// Escolha salva numa faixa retirada, antes de importar o serviço:
// tem de voltar para uma faixa válida, sem erro e sem perder o resto.
store.set(
  'dalet_reader_music_prefs_v1',
  JSON.stringify({ trackId: 'holst-marte', volume: 0.5, repeatOne: true, crossfade: false }),
);
const musica = await import('../src/dalet/services/readerMusicService');
check('player tem as 7 faixas da leitura/fundo, com Piano emocional',
  musica.READER_MUSIC_TRACKS.length === 7 && musica.READER_MUSIC_TRACKS.some((t) => t.id === 'piano-emocional') && musica.READER_MUSIC_TRACKS.some((t) => t.id === 'hymn-scott-buckley' && t.pasta === 'radio') &&
  musica.READER_MUSIC_TRACKS.every((t) => Boolean(t.file)));
check('nenhuma faixa épica ou medieval rejeitada continua na lista',
  !musica.READER_MUSIC_TRACKS.some((t) =>
    ['holst-marte', 'wagner-valquirias', 'mussorgsky-porta-kiev', 'grieg-rei-montanha',
     'cantiga-santa-maria-100', 'breves-dies-hominis', 'hildegard-o-frondens'].includes(t.id)));
check('escolha salva em faixa retirada volta para faixa válida, sem perder volume/opções',
  musica.currentReaderMusicTrack().id === musica.READER_MUSIC_TRACKS[0].id);
const servicoMusica = readFileSync('src/dalet/services/readerMusicService.ts', 'utf8');
check('sem transmissão do Commons nem categorias no serviço',
  !servicoMusica.includes('upload.wikimedia.org') &&
  !servicoMusica.includes('ReaderMusicCategoria'));
const painelMusica = readFileSync('src/dalet/components/ReaderMusic.tsx', 'utf8');
check('painel lista só as faixas da leitura, sem grupos épico/medieval',
  !painelMusica.includes('READER_MUSIC_CATEGORIA_LABELS') &&
  !painelMusica.includes('Épicas') && !painelMusica.includes('Medievais'));
check('volume com controle fino de menos e mais, além da barra',
  painelMusica.includes('Diminuir volume') &&
  painelMusica.includes('Aumentar volume') &&
  painelMusica.includes('music.volume - 0.05') &&
  painelMusica.includes('music.volume + 0.05'));

/* Música da História: as 3 escolhidas por Genildo (18 dez 2026) */
store.set('dalet_historia_music_prefs_v1',
  JSON.stringify({ trackId: 'faixa-inexistente', volume: 0.55, paradoPeloUsuario: true }));
const historia = await import('../src/dalet/services/historiaMusicService');
check('só as 3 faixas escolhidas, na ordem da escolha',
  historia.HISTORIA_MUSIC_TRACKS.map((t) => t.id).join(',') ===
    'tchaikovsky-1812,curse-of-the-scarab,noble-race');
check('transmissão do Commons e crédito com licença em cada faixa',
  historia.HISTORIA_MUSIC_TRACKS.every((t) =>
    t.url.startsWith('https://upload.wikimedia.org/') &&
    t.fonteUrl.startsWith('https://commons.wikimedia.org/wiki/File:') &&
    /Domínio público|By Attribution 3\.0/.test(t.credito)));
check('ao terminar passa para a próxima das três e volta à primeira',
  historia.proximaFaixaHistoria('tchaikovsky-1812') === 'curse-of-the-scarab' &&
  historia.proximaFaixaHistoria('noble-race') === 'tchaikovsky-1812');
const prefsHistoria = historia.loadHistoriaMusicPrefs();
check('parada guardada persiste e faixa inválida volta para a primeira',
  prefsHistoria.paradoPeloUsuario === true &&
  prefsHistoria.trackId === 'tchaikovsky-1812' &&
  prefsHistoria.volume === 0.55);
const servicoHistoria = readFileSync('src/dalet/services/historiaMusicService.ts', 'utf8');
check('som automático recusado vira estado honesto bloqueada, sem fingir',
  servicoHistoria.includes("status: 'bloqueada'") &&
  servicoHistoria.includes('NotAllowedError'));
check('sair solta o arquivo para não tocar nem baixar por trás',
  servicoHistoria.includes("removeAttribute('src')") &&
  servicoHistoria.includes('pararMusicaHistoriaAoSair'));
check('uma pausa a outra: História pausa a leitura e vice-versa',
  servicoHistoria.includes('pausarMusicaLeituraSeTocando()') &&
  readFileSync('src/dalet/components/ReaderMusic.tsx', 'utf8')
    .includes('pararMusicaHistoriaPelaLeitura(); toggleReaderMusic'));
const cronologia = readFileSync('src/dalet/modules/CronologiaBiblicaModule.tsx', 'utf8');
check('cronologia toca ao abrir e para ao sair, pelo ciclo de vida do módulo',
  cronologia.includes('iniciarMusicaHistoria();') &&
  cronologia.includes('return () => pararMusicaHistoriaAoSair();'));
check('controle discreto com parar, escolha entre as três e volume fino',
  cronologia.includes('Parar a música da cronologia') &&
  cronologia.includes('Escolher a música da cronologia') &&
  cronologia.includes('musica.volume - 0.05') &&
  cronologia.includes('musica.volume + 0.05'));
check('música na barra de baixo dos cards e recolhida no mapa, sem barra em cima',
  !cronologia.includes('<ControleMusicaHistoria />') &&
  cronologia.includes('renderControlesMusica') &&
  cronologia.includes('function GrupoMusicaHistoria') &&
  cronologia.includes('function ControleMusicaHistoriaMapa') &&
  historia.HISTORIA_MUSIC_TRACKS.every((t) =>
    /domínio público|CC BY 3\.0/.test(t.creditoCurto)));
check('música da História não entra no player da leitura',
  !readFileSync('src/dalet/services/readerMusicService.ts', 'utf8')
    .includes('upload.wikimedia.org'));

console.log(`\nÁudio contínuo: ${passed} verificações verdes.`);
