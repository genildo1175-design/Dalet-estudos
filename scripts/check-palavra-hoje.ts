/**
 * Prova da Palavra de hoje / story do dia (regra de Genildo,
 * 26 dez 2026): a imagem do dia é produzida por IA no padrão
 * visual do Dalet, conforme o tema do dia; não puxar imagem de
 * domínio público desalinhada com as imagens da aplicação.
 * Tema ainda sem imagem própria mostra só o gradiente da casa.
 */
import { existsSync, readFileSync, statSync } from 'node:fs';

let passed = 0;
function check(name: string, condition: boolean) {
  if (!condition) throw new Error(`FALHOU: ${name}`);
  passed += 1;
}

const dados = readFileSync('src/dalet/data/dailyWord.ts', 'utf8');
const story = readFileSync('src/dalet/components/DailyWordStory.tsx', 'utf8');
const inicio = readFileSync('src/dalet/modules/InicioModule.tsx', 'utf8');

check('sem fonte externa de imagem no story', !/wikimedia|Wikimedia/.test(dados));
check('sem arte de domínio público no story', !dados.includes('domínio público ·') && !/ART\./.test(dados));
check('regra registrada no arquivo de dados', dados.includes('Não puxar imagem de domínio público'));
check('31 temas no ciclo', (dados.match(/\{ theme:/g) ?? []).length === 31);
check('imagem própria do Perdão ligada', dados.includes('palavra-perdao-prodigo-v1.webp'));
check('frase do dia do Perdão intacta', dados.includes('O Pai corre ao encontro de quem volta.'));
check('arte opcional no tipo', dados.includes('art?:'));
check('story só mostra imagem quando há arte própria', story.includes('{entry.art && ('));
check('story compartilhado usa a arte própria', story.includes('entry.art?.src'));
check('inicial só mostra imagem quando há arte própria', inicio.includes('{daily.art && <img'));
check('crédito só com arte própria', inicio.includes('{daily.art && <span'));

const img = 'src/assets/images/palavra-hoje/palavra-perdao-prodigo-v1.webp';
check('arquivo da imagem existe', existsSync(img));
const bytes = statSync(img).size;
check('imagem leve para celular (até 200 KB)', bytes > 0 && bytes <= 200_000);

console.log(`check-palavra-hoje: ${passed} verificações verdes`);
