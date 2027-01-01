// Prova das 96 aulas, voz única da aula 1 em todas: print sem cortes, voz IA por cena, controles só
// com símbolos, barra de controles rolando para os lados no celular,
// só o índice ☰ para escolher a aula (sem balões de aulas no topo),
// retorno sobre a animação ao sair da tela inteira ou restaurar da
// direita, sem sumário duplicado, curso único substituindo o antigo.
import { existsSync, readFileSync, statSync } from 'node:fs';
const dados = JSON.parse(readFileSync('public/dados/cursos/professor-96-v2.json', 'utf8'));
const comp = readFileSync('src/dalet/idiomas/AulasProfessorSection.tsx', 'utf8');
const cursos = readFileSync('src/dalet/idiomas/CursosIdiomasSection.tsx', 'utf8');
let n = 0; const ok = (c: boolean, m: string) => { n++; if (!c) throw new Error(m); };
ok(dados.aulas.length === 96, '96 aulas');
for (const a of dados.aulas) {
  ok(a.scenes.length === 6, `${a.num} 6 cenas`);
  const palavras = a.scenes.reduce((t: number, s: { s: string }) => t + s.s.split(/\s+/).length, 0);
  ok(palavras >= 340 && palavras <= 420, `${a.lang} ${a.num} roteiro ~3min (${palavras})`);
  for (const s of a.scenes) {
    ok(typeof s.audio === 'string' && s.audio.startsWith('/audio/cursos/professor/') && s.audio.endsWith('.mp3.b64.txt'), 'áudio da cena');
    ok(a.num === 'Aula 1' ? !s.audio.includes('-v2.') : s.audio.includes('-v2.'), `voz da aula 1 em ${a.lang} ${a.num}`);
    const f = 'public' + s.audio;
    ok(existsSync(f) && statSync(f).size > 10000, `arquivo de voz ${s.audio}`);
  }
}
ok(!comp.includes('speechSynthesis'), 'sem voz do aparelho');
ok(comp.includes('preload="none"') && comp.includes('preservesPitch'), 'áudio só da cena, velocidade sem mudar o tom');
ok(comp.includes('atob') && comp.includes("type: 'audio/mpeg'"), 'voz da cena decodificada ao tocar');
ok(!comp.includes('Sumário') && !comp.includes('<dialog'), 'sem sumário duplicado');
ok(comp.includes('Índice das aulas') && comp.includes('indexbtn') && comp.includes('☰'), 'botão do índice das aulas');
ok(comp.includes('aria-expanded={indexOpen}') && comp.includes('aria-label="Índice das aulas"'), 'índice acessível');
ok(comp.includes('Buscar aula no índice') && comp.includes('buscaIndice'), 'busca dentro do índice');
ok(comp.includes('idiomas.map') && comp.includes('className="grupo"'), 'índice agrupado por idioma');
ok(comp.includes('a.objective') && comp.includes('aula atual'), 'índice com título, objetivo e aula atual marcada');
ok(comp.includes('setIndexOpen(false)') && comp.includes("e.key === 'Escape'"), 'escolher, fechar e Esc fecham o índice');
ok(comp.includes('.index .lista{flex:1;min-height:0;overflow-y:auto'), 'índice rola só dentro do painel');
ok(dados.aulas.every((a: { title: string; objective: string }) => a.title && a.objective), 'toda aula tem título e objetivo para o índice');
for (const rotulo of ['Iniciar', 'Anterior', 'Próxima', 'Automático', 'Música de fundo', 'Anotações', 'Tela inteira']) {
  ok(!comp.includes(`>${rotulo}</button>`) && !comp.includes(`${rotulo}:`), `controle só símbolo: ${rotulo}`);
}
ok(comp.includes('height:min(72dvh,740px)') && comp.includes('bottom:27%') && comp.includes('bottom:23%'), 'quadro e professor sem corte');
ok(comp.includes('.controls{display:flex;gap:5px;align-items:center;flex-wrap:nowrap;min-width:0;max-width:100%;overflow-x:auto;overflow-y:hidden'), 'barra de controles rola para os lados, sem cortar símbolo');
ok(!comp.includes('.controls{display:flex;gap:5px;align-items:center;flex-wrap:nowrap;overflow:hidden}'), 'barra de controles sem overflow escondido');
ok(comp.includes('-webkit-overflow-scrolling:touch') && comp.includes('touch-action:pan-x pan-y') && comp.includes('overscroll-behavior-x:contain'), 'arraste lateral no celular, sem arrastar a página junto');
ok(comp.includes('.progress{height:6px') && comp.includes('flex:1 0 64px;min-width:64px') && comp.includes('.meta{flex:none;'), 'progresso e textos não esmagam dentro da barra que rola');
ok(!comp.includes('drop-shadow'), 'sem sombra pesada na animação');
ok(comp.includes('prefers-reduced-motion'), 'movimento reduzido respeitado');
ok(cursos.includes('AulasProfessorSection') && !cursos.includes('carregarCurso') && !cursos.includes('hebraico-1-24'), 'curso único, antigo substituído');
ok(comp.includes('dalet-curso-anotacoes-v1'), 'anotações do curso salvas');
ok(comp.includes('professor-96-v2.json'), 'componente lê os dados das 96 aulas');
ok(!comp.includes('className="tabs"') && !comp.includes('.dalet-prof .tab{') && !comp.includes('repeat(8,minmax(0,1fr))'), 'sem balões/cards de aulas no topo');
ok((comp.match(/indexbtn/g) ?? []).length >= 2 && comp.includes('onClick={() => choose(i)}'), 'só o índice escolhe a aula, clique abre direto');
ok(comp.includes('voltarParaAnimacao') && comp.includes("scrollIntoView({ block: 'start', behavior: 'auto' })"), 'retorno rola até o começo da animação/aula');
ok(comp.includes('scroll-margin-top:6rem'), 'retorno pousa abaixo da barra fixa, sobre a aula');
ok(comp.includes('estavaEmTelaInteira') && comp.includes('if (estavaEmTelaInteira.current && !agora) voltarParaAnimacao()'), 'sair da tela inteira volta sobre a animação');
ok(comp.includes('alternarDiminuir') && comp.includes('if (restaurar) voltarParaAnimacao()') && comp.includes('onClick={alternarDiminuir}'), 'restaurar da direita volta sobre a animação');
ok(!comp.includes('onClick={() => setDocked(!docked)}'), 'diminuir/restaurar passa pela correção de retorno');
const titulos = dados.aulas.map((a: { lang: string; num: string }) => `${a.lang} ${a.num}`);
ok(new Set(titulos).size === 96, 'sem aula duplicada');
console.log(`check-aulas-professor: ${n} verificações verdes`);

ok(comp.includes('className="desk"') && comp.includes('daletDesk') && comp.includes('Professor sentado à mesa de professor'), 'professor sentado à mesa de professor');
ok(!comp.includes('M178 470') && !comp.includes('viewBox="0 0 420 640"'), 'professor não está mais em pé');
ok(comp.includes('createMediaElementSource') && comp.includes('createAnalyser') && comp.includes('getByteTimeDomainData'), 'boca mede o nível real da voz');
ok(comp.includes("setProperty('--boca'") && comp.includes('scaleY(var(--boca'), 'abertura da boca segue o áudio');
ok(!comp.includes('daletViseme'), 'sem animação labial solta, fora do áudio');
ok(comp.includes('sincronizarBoca(audio)') && comp.includes('pararBoca()'), 'sincronização liga ao tocar e fecha ao parar');
console.log(`check-aulas-professor sentado+labial: ${n} verificações verdes no total`);
