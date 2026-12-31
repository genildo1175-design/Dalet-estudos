// Prova da etapa: 4 aulas com professor, tela inteira, diminuir à direita e anotações do curso.
import { readFileSync } from 'node:fs';
const dados = JSON.parse(readFileSync('public/dados/cursos/professor-4-v1.json', 'utf8'));
const comp = readFileSync('src/dalet/modules/AulasProfessorSection.tsx', 'utf8');
const cursos = readFileSync('src/dalet/modules/CursosIdiomasSection.tsx', 'utf8');
let n = 0; const ok = (c: boolean, m: string) => { n++; if (!c) throw new Error(m); };
ok(dados.aulas.length === 4, '4 aulas');
for (const a of dados.aulas) {
  ok(a.scenes.length === 6, `${a.num} 6 cenas`);
  const palavras = a.scenes.reduce((t: number, s: { s: string }) => t + s.s.split(/\s+/).length, 0);
  ok(palavras >= 340 && palavras <= 420, `${a.lang} ${a.num} roteiro ~3min (${palavras})`);
  ok(a.quiz.o.length === 3 && a.quiz.a >= 0 && a.quiz.a < 3, 'verificação');
}
ok(comp.includes('requestFullscreen') && comp.includes('Tela inteira'), 'tela inteira');
ok(comp.includes('docked') && comp.includes('Diminuir à direita'), 'diminuir à direita');
ok(comp.includes('dalet-curso-anotacoes-v1') && comp.includes('Anotações do curso'), 'anotações do curso salvas');
ok(comp.includes('Automático') && comp.includes('Música') && comp.includes('Sumário'), 'controles da amostra');
ok(cursos.includes('AulasProfessorSection') && cursos.includes('Aulas com professor'), 'ligado nos cursos');
console.log(`check-aulas-professor: ${n} verificações verdes`);
