import { readFileSync } from 'node:fs';

const secao = readFileSync('src/dalet/idiomas/CursosIdiomasSection.tsx', 'utf8');
const lab = readFileSync('src/dalet/modules/LaboratorioIdiomasModule.tsx', 'utf8');
let ok = 0;
const confere = (nome: string, cond: boolean) => {
  if (!cond) throw new Error(`FALHOU: ${nome}`);
  ok += 1;
};

confere('aba Cursos Interativos no Laboratório', lab.includes('Cursos Interativos') && lab.includes("activeArea === 'cursos'"));
confere('seção preguiçosa', lab.includes("import('../idiomas/CursosIdiomasSection')"));
confere('dados só ao abrir o idioma', secao.includes('/dados/cursos/') && secao.includes('carregarCurso'));
confere('Momento Conversação', secao.includes('Momento Conversação') && secao.includes('Sua vez de responder'));
confere('áudio de ensino', secao.includes('Ouvir explicação') && secao.includes('falarPronuncia'));
confere('progresso guardado', secao.includes('dalet-cursos-concluidas-v1'));
confere('sem lousa', !secao.toLowerCase().includes('lousa'));

interface Questao { pergunta: string; opcoes: string[]; certa: number; explicacao: string }
interface Aula {
  n: number; titulo: string; nivel: string; objetivo: string; destaque: string; translit: string;
  conceitos: [string, string][]; exemplos: [string, string, string][];
  leitura: [string, string, string, string, string];
  dialogo: [string, string, string, string][];
  resposta: Questao; exercicio: Questao; revisao: string;
}

for (const idioma of ['hebraico', 'grego'] as const) {
  const aulas: Aula[] = [
    ...JSON.parse(readFileSync(`public/dados/cursos/${idioma}-1-24-v1.json`, 'utf8')),
    ...JSON.parse(readFileSync(`public/dados/cursos/${idioma}-25-48-v1.json`, 'utf8')),
  ];
  confere(`${idioma}: 48 aulas`, aulas.length === 48);
  confere(`${idioma}: numeradas 1-48`, aulas.every((a, i) => a.n === i + 1));
  confere(
    `${idioma}: toda aula completa com conversação`,
    aulas.every(
      (a) =>
        a.titulo && a.objetivo && a.destaque && a.translit &&
        a.conceitos.length >= 2 && a.conceitos.every((c) => c[0] && c[1].length > 40) &&
        a.exemplos.length === 4 && a.exemplos.every((e) => e[0] && e[1] && e[2]) &&
        a.leitura.length === 5 && a.leitura.every(Boolean) &&
        a.dialogo.length === 4 && a.dialogo.every((d) => d[0] && d[1] && d[2] && d[3]) &&
        a.resposta.opcoes.length === 3 && a.resposta.certa >= 0 && a.resposta.certa < 3 &&
        a.exercicio.opcoes.length === 3 && a.exercicio.certa >= 0 && a.exercicio.certa < 3 &&
        a.revisao.length > 30,
    ),
  );
}

console.log(`check-cursos-idiomas: ${ok} verificações verdes — 48 aulas de hebraico e 48 de grego, com Momento Conversação em cada uma.`);
