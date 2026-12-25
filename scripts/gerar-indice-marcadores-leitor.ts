/**
 * Gera o índice leve de marcadores do Leitor
 * (`src/dalet/data/marcadoresLeitorIndice.ts`).
 *
 * Rodar com `npx tsx scripts/gerar-indice-marcadores-leitor.ts`
 * sempre que comentários clássicos, esboços/estudos ou pilotos de
 * escopo mudarem. A prova de velocidade confere a equivalência.
 */
import { writeFileSync } from 'node:fs';
import { normalizarBookIdCanonico } from '../src/dalet/core/destinos';
import { CLASSIC_COMMENTARY_SECTIONS } from '../src/dalet/data/classicCommentary';
import {
  CLASSIC_SERMON_OUTLINES,
  CLASSIC_STUDIES,
} from '../src/dalet/data/classicSermonsStudies';
import { VERSE_SCOPE_PILOTS } from '../src/dalet/data/verseScopePilots';

type Conjuntos = {
  extra: Set<number>;
  vivo: Set<number>;
  escopo: Set<number>;
};

const capitulos = new Map<string, Conjuntos>();
const obter = (bookId: string, chapter: number) => {
  const chave = `${normalizarBookIdCanonico(bookId)}:${chapter}`;
  let atual = capitulos.get(chave);
  if (!atual) {
    atual = { extra: new Set(), vivo: new Set(), escopo: new Set() };
    capitulos.set(chave, atual);
  }
  return atual;
};

for (const secao of CLASSIC_COMMENTARY_SECTIONS) {
  const atual = obter(secao.bookId, secao.chapter);
  for (let verso = secao.verseStart; verso <= secao.verseEnd; verso += 1) {
    atual.extra.add(verso);
  }
}
for (const item of [...CLASSIC_SERMON_OUTLINES, ...CLASSIC_STUDIES]) {
  const atual = obter(item.bookId, item.chapter);
  atual.extra.add(item.verse);
  atual.vivo.add(item.verse);
}
for (const chave of Object.keys(VERSE_SCOPE_PILOTS)) {
  const [bookId, chapter, verse] = chave.split(':');
  const atual = obter(bookId, Number(chapter));
  atual.extra.add(Number(verse));
  atual.escopo.add(Number(verse));
}

const faixas = (versos: Set<number>) => {
  const ordenados = [...versos].sort((a, b) => a - b);
  const partes: string[] = [];
  for (const verso of ordenados) {
    const ultima = partes[partes.length - 1];
    const [inicio, fim] = ultima?.split('-').map(Number) ?? [];
    if (ultima && verso === (fim ?? inicio) + 1) {
      partes[partes.length - 1] = `${inicio}-${verso}`;
    } else {
      partes.push(String(verso));
    }
  }
  return partes.join(',');
};

const entradas = [...capitulos.entries()]
  .sort(([a], [b]) => a.localeCompare(b))
  .map(
    ([chave, conjuntos]) =>
      `  '${chave}': ['${faixas(conjuntos.extra)}', '${faixas(conjuntos.vivo)}', '${faixas(conjuntos.escopo)}'],`,
  );

const conteudo = `/**
 * Índice leve dos marcadores do Leitor (desempenho, 24 dez 2026 —
 * arquivo gerado, não editar à mão; regenerar com
 * \`npx tsx scripts/gerar-indice-marcadores-leitor.ts\`).
 *
 * Só capítulo -> versículos com conteúdo extra, Versículo Vivo e
 * piloto de escopo. Abrir o Leitor no Estudo não baixa mais os
 * comentários clássicos inteiros (cerca de 345 KB no build) só
 * para pintar marcadores: a base completa só baixa ao abrir o
 * painel/ferramenta que mostra o texto.
 */

const INDICE: Record<string, readonly [string, string, string]> = {
${entradas.join('\n')}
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
  const entrada = INDICE[\`\${bookId}:\${chapter}\`];
  if (!entrada) {
    return { extra: new Set(), vivo: new Set(), escopo: new Set() };
  }
  return {
    extra: expandir(entrada[0]),
    vivo: expandir(entrada[1]),
    escopo: expandir(entrada[2]),
  };
}
`;

writeFileSync('src/dalet/data/marcadoresLeitorIndice.ts', conteudo);
console.log(
  `Índice de marcadores gerado: ${capitulos.size} capítulos, ${conteudo.length} caracteres.`,
);
