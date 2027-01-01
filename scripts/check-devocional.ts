import { existsSync, readFileSync } from 'node:fs';
let n = 0;
const check = (nome: string, ok: boolean) => { n++; if (!ok) { console.error('FALHOU:', nome); process.exit(1); } };
const mod = readFileSync('src/dalet/modules/DevocionalModule.tsx', 'utf8') + readFileSync('src/dalet/devocional/devocionalGuiadasPlanos.ts', 'utf8');
const menu = readFileSync('src/dalet/core/navigationMenuData.ts', 'utf8');
const registro = readFileSync('src/dalet/core/modulesRegistry.ts', 'utf8');
const navegacao = readFileSync('src/dalet/core/navigation.ts', 'utf8');
const retorno = readFileSync('src/dalet/components/retornoRevista.ts', 'utf8');
const inicio = readFileSync('src/dalet/modules/InicioModule.tsx', 'utf8');

check('revista com título', mod.includes('DALET | DEVOCIONAL'));
check('capa do dia', mod.includes('dev-capa') && mod.includes('diaDeHoje') && mod.includes('O DEVOCIONAL DE HOJE'));
check('método cinco movimentos', mod.includes('dev-metodo') && mod.includes('cinco movimentos'));
for (const id of ['dev-dia-1', 'dev-dia-2', 'dev-dia-3', 'dev-dia-4', 'dev-dia-5', 'dev-dia-6', 'dev-dia-7', 'dev-dia-8', 'dev-dia-9', 'dev-dia-10', 'dev-dia-11', 'dev-dia-12', 'dev-dia-13', 'dev-dia-14'])
  check('dia ' + id, mod.includes(`id: '${id}'`));
for (const tema of ['Presença', 'Confiança', 'Ansiedade', 'Força', 'Perdão', 'Gratidão', 'Descanso', 'Fé', 'Família', 'Trabalho', 'Luto', 'Esperança', 'Sabedoria', 'Coragem'])
  check('tema ' + tema, mod.includes(`tema: '${tema}'`));
check('estrutura de cada dia', mod.includes('VersiculoChave') && mod.includes('Leitura do dia') && mod.includes('ORAÇÃO') && mod.includes('Aplicação de hoje'));
check('reflexão profunda nos catorze dias', (mod.match(/reflexao: \[/g) || []).length === 14);
check('planos por tema', mod.includes('dev-planos') && mod.includes('Quando a ansiedade aperta') && mod.includes('Recomeço e coração limpo') && mod.includes('Força para continuar') && mod.includes('Duas semanas com Deus') && mod.includes('Fé e coragem') && mod.includes('Família e trabalho') && mod.includes('Luto e esperança') && mod.includes('Sabedoria para decidir'));
check('progresso salvo no aparelho', mod.includes('dalet-devocional-progresso-v1') && mod.includes('localStorage.setItem(CHAVE_PROGRESSO') && mod.includes('Marcar devocional como feito'));
check('simples direto estudo aprofundamento', mod.includes("modo === 'estudo'") && mod.includes('APROFUNDAMENTO · MODO ESTUDO') && mod.includes('No original:') && mod.includes('Perguntas para aprofundar'));
check('original dos catorze dias', mod.includes('pānîm') && mod.includes('bāṭaḥ') && mod.includes('merimnáō') && mod.includes('qāwāh') && mod.includes('bārāʾ') && mod.includes('eucharistéō') && mod.includes('anapaúō') && mod.includes('pístis') && mod.includes('bayit') && mod.includes('ergázomai') && mod.includes('anástasis') && mod.includes('elpís') && mod.includes('sophía') && mod.includes('ḥāzaq'));
check('prévia ARC mouse e foco', mod.includes('onMouseEnter={mostrar}') && mod.includes('onFocus={mostrar}') && mod.includes("getPassage(livro, capitulo, inicial, final, 'ARC')"));
check('clique direto e retorno exato', mod.includes('abrirVersiculo(referencia.bookId, referencia.chapter, referencia.verse)') && mod.includes("guardarRetornoRevista('devocional'") && mod.includes("consumirRetornoRevista('devocional')"));
check('retorno registrado', retorno.includes("'devocional'"));
check('banner margem a margem fundo claro', mod.includes('aspect-video w-full') && mod.includes('bg-[var(--dalet-ivory)]') && mod.includes('text-justify') && !mod.includes('bg-black') && !mod.includes('object-contain'));
check('legendas com natureza', (mod.match(/Representação artística/g) || []).length >= 28);
for (const img of ['dev-capa-amanhecer-v1', 'dev-dia1-presenca-v1', 'dev-dia2-confianca-v1', 'dev-dia3-ansiedade-v1', 'dev-dia4-forca-v1', 'dev-dia5-perdao-v1', 'dev-dia6-gratidao-v1', 'dev-dia7-descanso-v1', 'dev-dia8-fe-v1', 'dev-dia9-familia-v1', 'dev-dia10-trabalho-v1', 'dev-dia11-luto-v1', 'dev-dia12-esperanca-v1', 'dev-dia13-sabedoria-v1', 'dev-dia14-coragem-v1', 'dev-manha-spurgeon-v1', 'dev-noite-spurgeon-v1', 'dev-oracao-moises-v1', 'dev-oracao-ana-v1', 'dev-oracao-salomao-v1', 'dev-oracao-daniel-v1', 'dev-oracao-neemias-v1', 'dev-oracao-jesus-v1', 'dev-oracao-paulo-v1', 'dev-plano-salmos-v1', 'dev-plano-jesus-v1', 'dev-plano-oracao-v1', 'dev-plano-perseveranca-v1']) {
  check('imagem ligada ' + img, mod.includes(`devocional/${img}.webp`));
  check('imagem existe ' + img, existsSync(`src/assets/images/devocional/${img}.webp`));
}
check('vinte e oito imagens distintas sem repetição', new Set([...mod.matchAll(/devocional\/(dev-[a-z0-9-]+)\.webp/g)].map((m) => m[1])).size === 28);
check('menu categoria própria um toque', menu.includes("id: 'cat-devocional'") && (menu.match(/nav-devocional/g) || []).length === 1);
check('registro nos dois modos', registro.includes("id: 'devocional'") && registro.includes("modos: ['simples', 'estudo']") && registro.includes("import('../modules/DevocionalModule')"));
check('id de módulo declarado', navegacao.includes("| 'devocional'"));
for (const id of ['dev-manha-spurgeon', 'dev-noite-spurgeon', 'dev-oracao-moises', 'dev-oracao-ana', 'dev-oracao-salomao', 'dev-oracao-daniel', 'dev-oracao-neemias', 'dev-oracao-jesus', 'dev-oracao-paulo'])
  check('guiada ' + id, mod.includes(`id: '${id}'`));
check('manhã e noite Spurgeon domínio público selo', mod.includes('Morning and Evening') && mod.includes('domínio público') && mod.includes('tradução gerada por IA · não revisada') && mod.includes('Colossenses 4:2') && mod.includes('Isaías 41:1'));
check('orações da Bíblia', mod.includes('Moisés: interceder pelo povo') && mod.includes('Ana: a oração') && mod.includes('Salomão: ouve do céu') && mod.includes('Daniel: confissão') && mod.includes('Neemias: oração antes') && mod.includes('Jesus: assim orareis') && mod.includes('Paulo: de joelhos'));
check('original das guiadas', mod.includes('proskarteréō') && mod.includes('ḥālal') && mod.includes('šāʾal') && mod.includes('šāmaʿ') && mod.includes('taḥănûnîm') && mod.includes('zākar') && mod.includes('patḗr') && mod.includes('plḗrōma'));
check('sem bastidores na tela', !mod.includes('em breve') && !mod.includes('lote 1') && !mod.includes('lote 2') && !mod.includes('lote 3') && !mod.includes('lote 4') && !mod.includes('piloto'));
for (const id of ['dev-plano-salmos', 'dev-plano-jesus', 'dev-plano-oracao', 'dev-plano-perseveranca'])
  check('plano longo ' + id, mod.includes(`id: '${id}'`));
check('quatro planos de trinta dias', ['30 dias nos Salmos', '30 dias com Jesus', '30 dias de oração', '30 dias de perseverança'].every((nome) => mod.includes(nome)) && (mod.match(/passos: '[^']*'/g) || []).reduce((t, p) => t + p.split(';').length, 0) === 120);
check('planos ligam aos dias existentes sem duplicar', mod.includes('ANCORAS_PLANOS') && mod.includes('Ligado:'));
check('progresso dos planos salvo no aparelho', mod.includes('planos: Record<string, string>') && mod.includes('alternarPasso') && mod.includes('de 30 dias feitos aqui'));
check('original dos planos longos', mod.includes('tehillîm') && mod.includes('akoloúthei') && mod.includes('adialeíptōs') && mod.includes('hypomonḗ'));
check('selo honesto', mod.includes('Estudo gerado por IA · não revisado'));
check('banner devocional na inicial nos dois modos', inicio.includes('id="inicio-devocional"') && inicio.includes("onNavigateModule('devocional')") && inicio.includes('dev-capa-amanhecer-v1.webp') && inicio.includes('Devocional de hoje') && !inicio.includes("{!simples && (\n        <section id=\"inicio-devocional\""));
check('banner no sumário dos dois modos', (inicio.match(/alvo: 'inicio-devocional'/g) || []).length === 2);
check('banner sem duplicar menu', (menu.match(/nav-devocional/g) || []).length === 1 && (inicio.match(/onNavigateModule\('devocional'\)/g) || []).length === 1);
console.log(`check-devocional: ${n} verificações verdes`);
