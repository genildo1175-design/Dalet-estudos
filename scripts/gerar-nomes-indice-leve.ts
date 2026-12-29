/**
 * Gera o índice leve de reconhecimento de nomes
 * (`src/dalet/nomes/nomesIndiceLeve.ts`) a partir da base completa.
 *
 * Rodar com `npx tsx scripts/gerar-nomes-indice-leve.ts` sempre que
 * a base de Nomes mudar. A prova `check-nomes` confere a
 * equivalência verbete a verbete, então índice velho reprova.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { normalizarNome, type VerbeteNome } from '../src/dalet/nomes/nomesData';

const NOMES_AMOSTRA = (
  JSON.parse(readFileSync('public/dados/nomes-v1.json', 'utf8')) as {
    dados: VerbeteNome[];
  }
).dados;

const entradas = NOMES_AMOSTRA.map((verbete) => {
  const chave = normalizarNome(verbete.nomePt).replace(/ /g, '_');
  return chave === verbete.id ? chave : `${chave}:${verbete.id}`;
});

// Quebra em linhas curtas para o arquivo continuar legível no diff.
const linhas: string[] = [];
let atual = '';
for (const entrada of entradas) {
  if (atual && atual.length + 1 + entrada.length > 100) {
    linhas.push(atual);
    atual = entrada;
  } else {
    atual = atual ? `${atual} ${entrada}` : entrada;
  }
}
if (atual) linhas.push(atual);

const conteudo = `/**
 * Índice leve de reconhecimento de nomes no texto bíblico
 * (desempenho, 24 dez 2026 — arquivo gerado, não editar à mão;
 * regenerar com \`npx tsx scripts/gerar-nomes-indice-leve.ts\`).
 *
 * Só nome normalizado -> id do verbete (${NOMES_AMOSTRA.length} verbetes, cerca de
 * 17 KB; a base completa mora no servidor, fora do JS). O Leitor
 * reconhece o toque com este índice, sem baixar a base inteira em
 * tempo ocioso; o verbete completo só baixa ao tocar num nome.
 * Entrada sem ':' tem id igual ao nome normalizado; '_' vale por
 * espaço no nome normalizado.
 */

const INDICE =
${linhas.map((linha) => `  '${linha} ' +`).join('\n').replace(/ \+$/, ';')}

let mapa: Map<string, string> | null = null;

function mapaIndice(): Map<string, string> {
  if (mapa) return mapa;
  mapa = new Map();
  for (const entrada of INDICE.split(' ')) {
    if (!entrada) continue;
    const separador = entrada.indexOf(':');
    if (separador === -1) {
      mapa.set(entrada.replace(/_/g, ' '), entrada);
    } else {
      mapa.set(
        entrada.slice(0, separador).replace(/_/g, ' '),
        entrada.slice(separador + 1),
      );
    }
  }
  return mapa;
}

/** Sem acento e minúsculo, igual ao \`normalizarNome\` da base. */
function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\\u0300-\\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * Id do verbete do nome tocado, ou null. Mesma regra de sempre:
 * forma portuguesa do verbete, com inicial maiúscula — palavra
 * comum minúscula ("lo", "lia", "sara") não é nome.
 */
export function reconhecerIdNomeNoTexto(palavra: string): string | null {
  const limpa = palavra.trim();
  if (!limpa) return null;
  const inicial = limpa.charAt(0);
  if (inicial !== inicial.toUpperCase() || inicial === inicial.toLowerCase()) {
    return null;
  }
  return mapaIndice().get(normalizar(limpa)) ?? null;
}
`;

writeFileSync('src/dalet/nomes/nomesIndiceLeve.ts', conteudo);
console.log(
  `Índice leve gerado: ${entradas.length} verbetes, ${conteudo.length} caracteres.`,
);
