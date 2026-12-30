/**
 * Número Strong sobre a palavra dos originais (tela dividida,
 * 30 dez 2026): casa as palavras do texto original exibido
 * (hebraico WLC, grego SBLGNT) com os tokens do interlinear do
 * mesmo versículo, na ordem. Só entra número onde a palavra
 * exibida e o token são a MESMA palavra depois de tirar vogais,
 * acentos, cantilação e pontuação — correspondência confirmada,
 * nunca por posição sozinha. Palavra sem par fica sem número.
 *
 * O aramaico (Peshitta) não passa por aqui: o interlinear do NT
 * é grego, e pôr o Strong grego sobre a palavra aramaica seria
 * inventar correspondência.
 */

export interface TokenOriginalStrong {
  originalWord: string;
  code: string;
  transliteration?: string;
  pronunciation?: string;
  lexicalMeaning?: string;
}

/** Tira marcas combinantes (vogais/acentos/cantilação), pontuação
 *  e espaços; grego em minúsculas e sigma final unificado. */
export function normalizarPalavraOriginal(palavra: string): string {
  return palavra
    .normalize('NFD')
    .replace(/[\u0300-\u036f\u0591-\u05bd\u05bf\u05c1\u05c2\u05c4-\u05c7]/g, '')
    .replace(/[^\p{L}]/gu, '')
    .toLowerCase()
    .replace(/ς/g, 'σ');
}

/**
 * Códigos por palavra exibida do versículo (mesma ordem de
 * `palavras`), `null` onde não há correspondência confirmada.
 * Avança nos tokens em ordem, tolerando token sem par no meio
 * (procura até 3 à frente) e palavra exibida que junta dois
 * tokens seguidos (prefixo colado, ex.: בְּ + רֵאשִׁית): nesse
 * caso o número é o do último token, o da palavra principal.
 */
export function casarTokensOriginal(
  palavras: string[],
  tokens: TokenOriginalStrong[],
): (TokenOriginalStrong | null)[] {
  const limpos = tokens
    .map((t) => ({
      forma: normalizarPalavraOriginal(t.originalWord),
      token: { ...t, code: t.code.trim().toUpperCase() },
    }))
    .filter((t) => t.forma && t.token.code);
  let pos = 0;
  return palavras.map((palavra) => {
    const forma = normalizarPalavraOriginal(palavra);
    if (!forma) return null;
    for (let salto = 0; salto <= 3 && pos + salto < limpos.length; salto += 1) {
      const i = pos + salto;
      if (limpos[i].forma === forma) {
        pos = i + 1;
        return limpos[i].token;
      }
      if (
        i + 1 < limpos.length &&
        limpos[i].forma + limpos[i + 1].forma === forma
      ) {
        const token = limpos[i + 1].token;
        pos = i + 2;
        return token;
      }
    }
    return null;
  });
}

export function casarStrongOriginal(
  palavras: string[],
  tokens: TokenOriginalStrong[],
): (string | null)[] {
  return casarTokensOriginal(palavras, tokens).map((t) => t?.code ?? null);
}
