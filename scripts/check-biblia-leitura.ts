// Bíblia de leitura na barra do Modo Estudo (30 dez 2026):
// português, hebraico, grego e aramaico como leitura principal,
// sem duplicar a tela; escolha salva; testamento respeitado.
import { readFileSync } from 'node:fs';

const leitor = readFileSync('src/dalet/modules/LeituraBiblicaModule.tsx', 'utf8');
const original = readFileSync('src/dalet/components/reader/TelaDivididaOriginal.tsx', 'utf8');
const area = readFileSync('src/dalet/workspace/WorkspaceArea.tsx', 'utf8');
const host = readFileSync('src/dalet/workspace/WorkspaceHost.tsx', 'utf8');
let ok = 0;
const conferir = (nome: string, cond: boolean) => {
  if (!cond) throw new Error(`FALHOU: ${nome}`);
  ok += 1; console.log(`ok ${ok} - ${nome}`);
};

conferir('barra com as quatro opções', ['Português', 'Hebraico', 'Grego', 'Aramaico']
  .every((r) => leitor.includes(`rotulo: '${r}'`)) && leitor.includes('Bíblia:'));
conferir('só no Modo Estudo', leitor.includes("{!modoSimples && (") &&
  leitor.includes("modoSimples || bibliaLeitura === 'portugues'"));
conferir('escolha salva no aparelho', leitor.includes("'dalet-biblia-leitura-v1'"));
conferir('hebraico só AT, grego/aramaico só NT',
  leitor.includes("id: 'hebraico', rotulo: 'Hebraico', disponivel: currentBook.testament === 'AT'") &&
  leitor.includes("id: 'grego', rotulo: 'Grego', disponivel: currentBook.testament === 'NT'") &&
  leitor.includes("id: 'aramaico', rotulo: 'Aramaico', disponivel: currentBook.testament === 'NT'"));
conferir('cruzar o testamento entra o original dele, com aviso',
  leitor.includes("currentBook.testament === 'AT' ? 'hebraico'") &&
  leitor.includes('neste livro, grego') && leitor.includes('neste livro, hebraico'));
conferir('original vira leitura principal sem duplicar a tela',
  leitor.includes("bibliaEfetiva !== 'portugues' ? elementoOriginal(true)") &&
  leitor.includes('{elementoOriginal(false)}'));
conferir('mesmo elemento na divisão e na leitura principal',
  (leitor.match(/<TelaDivididaOriginal/g) ?? []).length === 1);
conferir('Dividir continua só no português',
  leitor.includes("{bibliaEfetiva === 'portugues' && (") && leitor.includes("'Fechar divisão' : 'Dividir'"));
conferir('lado forçado some com o seletor interno',
  original.includes('ladoForcado?: LadoDividido') && original.includes('{!ladoForcado && opcoes.map'));
conferir('principal sem botão de tela inteira redundante',
  original.includes('{!principal && (') && original.includes('principal?: boolean'));
conferir('tradução embaixo de cada linha na leitura principal (Aa)',
  original.includes('{principal && versosTraducao[i] && ('));
conferir('áudio, barrinha e balão seguem no principal',
  original.includes('Ouvir capítulo em') && original.includes('barraVerso(i + 1)') &&
  original.includes('StrongPreviewBalloon'));

conferir('controles na barra do painel, ao lado do seletor Bíblia',
  leitor.includes('primaryHeaderExtra={controlesBibliaLeitura(true)}') &&
  area.includes('primaryHeaderExtra={props.primaryHeaderExtra}') &&
  host.includes('{isPrimary && props.primaryHeaderExtra}'));
conferir('faixa acima do texto some com o Workspace ligado',
  leitor.includes('{!bibliaNoPainel && controlesBibliaLeitura(telaLimpa)}') &&
  area.includes('props.primary(false)') && area.includes('props.primary(true)'));
conferir('um grupo só de controles, compacto no painel',
  (leitor.match(/aria-label="Bíblia de leitura"/g) ?? []).length === 1 &&
  leitor.includes("compacto ? 'min-h-[40px] px-3 text-xs'"));
conferir('barra do painel quebra sem rolar de lado',
  host.includes("isPrimary && props.primaryHeaderExtra ? 'flex-wrap'") &&
  host.includes('min-w-[130px] flex-[0_1_180px]'));

console.log(`\ncheck-biblia-leitura: ${ok} verificações verdes`);
