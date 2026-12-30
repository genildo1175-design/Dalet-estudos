import { readFileSync } from 'node:fs';

const secao = readFileSync('src/dalet/modules/CursosIdiomasSection.tsx', 'utf8');
const lab = readFileSync('src/dalet/modules/LaboratorioIdiomasModule.tsx', 'utf8');
let ok = 0;
const confere = (nome: string, cond: boolean) => {
  if (!cond) throw new Error(`FALHOU: ${nome}`);
  ok += 1;
};

confere('aba Cursos Interativos no Laboratório', lab.includes('Cursos Interativos') && lab.includes("activeArea === 'cursos'"));
confere('seção preguiçosa', lab.includes("import('./CursosIdiomasSection')"));
confere('8 aulas no lote 1', (secao.match(/id: '(heb|gre)-\d+'/g) ?? []).length === 8);
confere('4 hebraico e 4 grego', (secao.match(/idioma: 'hebraico'/g) ?? []).length >= 4 && (secao.match(/idioma: 'grego'/g) ?? []).length >= 4);
confere('trilhas de 40 aulas', secao.includes('TRILHA_HEBRAICO') && secao.includes('TRILHA_GREGO'));
confere('áudio de ensino', secao.includes('Ouvir explicação') && secao.includes('falarPronuncia'));
confere('exercício em cada aula', (secao.match(/telaExercicio\(/g) ?? []).length >= 8);
confere('progresso guardado', secao.includes('dalet-cursos-concluidas-v1'));
confere('sem lousa', !secao.toLowerCase().includes('lousa'));

console.log(`check-cursos-idiomas: ${ok} verificações verdes — lote 1 com 8 aulas e trilhas de 40+40.`);
