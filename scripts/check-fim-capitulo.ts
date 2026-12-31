/**
 * Fim do capítulo enxuto (ordem de Genildo, 30 dez 2026):
 * sem a faixa do Caderno no fim do texto bíblico; acabando o
 * capítulo ficam só capítulo anterior, próximo capítulo e a
 * seta de retorno ao topo do padrão das outras páginas.
 * Anotar continua no versículo clicado (barrinha/lápis).
 */
import { readFileSync } from 'node:fs';

let falhas = 0;
function check(nome: string, ok: boolean) {
  console.log(`${ok ? 'ok' : 'FALHOU'} - ${nome}`);
  if (!ok) falhas += 1;
}

const leitor = readFileSync(
  'src/dalet/modules/LeituraBiblicaModule.tsx', 'utf8');
const lista = readFileSync(
  'src/dalet/components/reader/ReaderVerseList.tsx', 'utf8');
const central = readFileSync(
  'src/dalet/components/CentralWorkspace.tsx', 'utf8');
const setas = readFileSync(
  'src/dalet/components/NavegacaoEditorialRevista.tsx', 'utf8');

check('faixa do Caderno fora do fim do capítulo (sem uso nem import)',
  !leitor.includes('ReaderCadernoCapitulo'));
check('anotar continua no versículo clicado',
  leitor.includes('ReaderCadernoVersiculo') &&
  lista.includes('handlers.openVerseNote(verse.number)'));
check('português fecha com anterior/próximo na lista de versículos',
  lista.includes('Capítulo anterior') &&
  lista.includes('Próximo capítulo') &&
  lista.includes('onClick={handlePreviousChapter}') &&
  lista.includes('onClick={handleNextChapter}'));
check('original principal fecha com o mesmo rodapé anterior/próximo',
  leitor.includes("bibliaEfetiva !== 'portugues'") &&
  leitor.includes('Capítulo anterior') &&
  leitor.includes('Próximo capítulo') &&
  leitor.includes('onClick={handlePreviousChapter}') &&
  leitor.includes('onClick={handleNextChapter}') &&
  leitor.includes('disabled={isAtBeginning}') &&
  leitor.includes('disabled={isAtEnd}'));
check('Leitor recebe só a seta de retorno ao topo do padrão',
  central.includes("activeModule.id === 'leitura-biblica'") &&
  central.includes('<SetasPadraoDalet />'));
check('seta do padrão volta ao topo da área central, aparecendo ao rolar',
  setas.includes("aria-label=\"Voltar ao topo da página\"") &&
  setas.includes('area.scrollTop > 600') &&
  setas.includes("document.getElementById('dalet-workspace')"));
check('outras páginas mantêm último passo + topo',
  central.includes('<SetasPadraoDalet onUltimoPasso={onGoBack} />'));

if (falhas > 0) {
  console.error(`${falhas} verificação(ões) falharam`);
  process.exit(1);
}
console.log('check-fim-capitulo: tudo verde');
