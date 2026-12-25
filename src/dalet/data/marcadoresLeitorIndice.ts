/**
 * Índice leve dos marcadores do Leitor (desempenho, 24 dez 2026 —
 * arquivo gerado, não editar à mão; regenerar com
 * `npx tsx scripts/gerar-indice-marcadores-leitor.ts`).
 *
 * Só capítulo -> versículos com conteúdo extra, Versículo Vivo e
 * piloto de escopo. Abrir o Leitor no Estudo não baixa mais os
 * comentários clássicos inteiros (cerca de 345 KB no build) só
 * para pintar marcadores: a base completa só baixa ao abrir o
 * painel/ferramenta que mostra o texto.
 */

const INDICE: Record<string, readonly [string, string, string]> = {
  '1sa:17': ['40-47', '', ''],
  '2pe:3': ['18', '18', ''],
  '2ti:1': ['9', '9', ''],
  'ato:16': ['31', '31', ''],
  'ato:26': ['28', '28', ''],
  'deu:32': ['35', '35', ''],
  'efe:2': ['8', '8', '8'],
  'efe:4': ['1', '1', ''],
  'exo:20': ['1-11', '', ''],
  'fil:4': ['6', '6', ''],
  'gen:1': ['1-31', '', '1'],
  'gen:10': ['1-10', '', ''],
  'gen:11': ['1-9', '', ''],
  'gen:12': ['1-20', '', ''],
  'gen:13': ['1-18', '', ''],
  'gen:14': ['1-24', '', ''],
  'gen:15': ['1-21', '', ''],
  'gen:16': ['1-6', '', ''],
  'gen:17': ['1-14', '', ''],
  'gen:18': ['1-33', '', ''],
  'gen:19': ['1-38', '', ''],
  'gen:2': ['1-25', '', ''],
  'gen:20': ['1-7,9-13,17-18', '', ''],
  'gen:21': ['1-11', '', ''],
  'gen:22': ['1-3,5-12,14-19', '', ''],
  'gen:23': ['1-20', '', ''],
  'gen:24': ['1-9,34-36,55-58', '', ''],
  'gen:25': ['1-34', '', ''],
  'gen:26': ['1-14,23-33', '', ''],
  'gen:27': ['1-46', '', ''],
  'gen:28': ['10-17,20-22', '', ''],
  'gen:29': ['1-30', '', ''],
  'gen:3': ['1-24', '', ''],
  'gen:30': ['25-43', '', ''],
  'gen:31': ['1-55', '', ''],
  'gen:32': ['1-29', '', ''],
  'gen:33': ['1-4,17-20', '', ''],
  'gen:34': ['1-31', '', ''],
  'gen:35': ['1-7,9-18', '', ''],
  'gen:36': ['1-43', '', ''],
  'gen:37': ['1-36', '', ''],
  'gen:38': ['1-30', '', ''],
  'gen:39': ['1-23', '', ''],
  'gen:4': ['1-26', '', ''],
  'gen:40': ['20-23', '', ''],
  'gen:41': ['39-52', '', ''],
  'gen:42': ['21-22', '', ''],
  'gen:44': ['16', '', ''],
  'gen:45': ['1-8', '', ''],
  'gen:46': ['1-34', '', ''],
  'gen:48': ['1-3,8-20', '', ''],
  'gen:5': ['1-32', '', ''],
  'gen:50': ['1-26', '', ''],
  'gen:6': ['1-5,7-22', '', ''],
  'gen:7': ['1-24', '', ''],
  'gen:8': ['1-12,15-22', '', ''],
  'gen:9': ['1-27', '', ''],
  'heb:11': ['1', '1', ''],
  'heb:13': ['8', '8', ''],
  'joa:1': ['1-51', '12', '1'],
  'joa:11': ['39', '39', ''],
  'joa:15': ['4,7', '4,7', ''],
  'joa:2': ['1-25', '', ''],
  'joa:3': ['1-36', '3,7', ''],
  'joa:4': ['1-54', '24', ''],
  'joa:5': ['1-47', '', ''],
  'joa:6': ['1-71', '', ''],
  'joa:7': ['1-53', '', ''],
  'jos:5': ['12', '12', ''],
  'luc:15': ['11-32', '', ''],
  'luc:18': ['1', '1', ''],
  'mal:3': ['7', '7', ''],
  'mar:4': ['35-41', '', ''],
  'mat:5': ['3-12', '', ''],
  'mat:9': ['9', '', ''],
  'pro:11': ['30', '30', ''],
  'rom:5': ['1', '1', ''],
  'rom:8': ['1-39', '', ''],
  'sal:23': ['1-6', '', ''],
  'sal:32': ['1', '1', ''],
  'sal:85': ['6', '6', ''],
  'tia:5': ['16', '16', ''],
};

function expandir(faixas: string): Set<number> {
  const versos = new Set<number>();
  if (!faixas) return versos;
  for (const parte of faixas.split(',')) {
    const [inicio, fim] = parte.split('-').map(Number);
    for (let verso = inicio; verso <= (fim ?? inicio); verso += 1) {
      versos.add(verso);
    }
  }
  return versos;
}

export interface MarcadoresCapituloLeitor {
  extra: Set<number>;
  vivo: Set<number>;
  escopo: Set<number>;
}

export function marcadoresCapituloLeitor(
  bookId: string,
  chapter: number,
): MarcadoresCapituloLeitor {
  const entrada = INDICE[`${bookId}:${chapter}`];
  if (!entrada) {
    return { extra: new Set(), vivo: new Set(), escopo: new Set() };
  }
  return {
    extra: expandir(entrada[0]),
    vivo: expandir(entrada[1]),
    escopo: expandir(entrada[2]),
  };
}
