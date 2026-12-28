/**
 * Resposta direta da busca (pedido de Genildo, 28 dez 2026):
 * "quem foi Davi?" responde do conteúdo que já existe no Dalet
 * (Personagens), sem IA. Só reconhece a forma da pergunta e casa o
 * nome; sem casamento, nada muda e o painel de IA continua depois.
 */
import { normalizarBusca } from './buscaTexto';

/** "quem foi/era/é X", com ou sem "me diz/sabe" antes e "?" depois. */
const PERGUNTA_QUEM =
  /^(?:me\s+(?:diz|diga|fala|conta)\s+|sabe\s+(?:me\s+dizer\s+)?)?quem\s+(?:foi|era|é|e)\s+(.+?)\s*\??$/i;

const ARTIGOS = /^(?:(?:o|a|os|as|um|uma)\s+)?(?:rei|rainha|profeta|profetisa|apóstolo|apostolo|patriarca|sacerdote|juiz|juíza)\s+/i;

/** Nome perguntado em "quem foi X?"; null se não for essa pergunta. */
export function nomeDaPerguntaQuem(consulta: string): string | null {
  const match = PERGUNTA_QUEM.exec(consulta.trim());
  if (!match) return null;
  const nome = match[1].replace(/^(?:o|a|os|as|um|uma)\s+/i, '').replace(ARTIGOS, '').trim();
  return nome.length >= 2 ? nome : null;
}

/** Formas do nome do personagem: completo, sem parênteses e apelido. */
function formasDoNome(nome: string): string[] {
  const semParenteses = nome.replace(/\s*\([^)]*\)\s*/g, ' ').trim();
  const dentro = /\(([^)]*)\)/.exec(nome)?.[1]?.trim();
  return [nome, semParenteses, dentro]
    .filter((forma): forma is string => Boolean(forma))
    .map((forma) => normalizarBusca(forma).trim());
}

/**
 * Casa o nome perguntado com um personagem pelo nome normalizado
 * (sem acento/caixa): "abraao" casa "Abraão (Abrão)", "abrao" também.
 * Sem casamento exato de forma, devolve null — não adivinha pessoa.
 */
export function casarPersonagem<T extends { name: string }>(
  nomePerguntado: string,
  personagens: T[],
): T | null {
  const alvo = normalizarBusca(nomePerguntado).trim();
  if (!alvo) return null;
  return (
    personagens.find((personagem) =>
      formasDoNome(personagem.name).includes(alvo),
    ) ?? null
  );
}

/**
 * Reserva da resposta direta: nome de pessoa do Dicionário de Nomes
 * (ex.: Anaque, fora dos 43 personagens). Casa só nome português
 * exato normalizado e tipo pessoa — não adivinha.
 */
export function casarNomePessoa<
  T extends { nomePt: string; tipo: string },
>(nomePerguntado: string, verbetes: T[]): T | null {
  const alvo = normalizarBusca(nomePerguntado).trim();
  if (!alvo) return null;
  return (
    verbetes.find(
      (verbete) =>
        verbete.tipo === 'pessoa' &&
        normalizarBusca(verbete.nomePt).trim() === alvo,
    ) ?? null
  );
}
