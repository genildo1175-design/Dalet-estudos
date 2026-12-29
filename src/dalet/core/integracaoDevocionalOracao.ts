/**
 * Contratos puros da integração Devocional + Central de Oração +
 * Leitor Bíblico (lote 1 da Central de Oração, 28 dez 2026).
 *
 * Princípio: referência por id, nunca cópia de conteúdo. O
 * Devocional continua dono das reflexões e planos; o Caderno
 * continua dono do que a pessoa escreve (pedidos, diário,
 * testemunhos); o Leitor continua dono do texto bíblico. Esta
 * camada só conhece ids — nenhum texto privado de pedido ou
 * diário passa por aqui, e nada disto sai do aparelho.
 *
 * Puro de propósito: sem React, sem importar módulo, feature ou
 * outra zona; só tipos e funções de codificar/decodificar, para
 * não pesar o pacote inicial nem criar dependência circular.
 */

/** Referência a um conteúdo do Devocional, sem copiar o texto. */
export type RefDevocional =
  | { tipo: 'dia'; id: string }
  | { tipo: 'guiada'; id: string }
  | { tipo: 'plano'; id: string; passo?: number };

/** Naturezas de registro pessoal da Central de Oração. */
export type NaturezaOracao =
  | 'pedido'
  | 'intercessao'
  | 'testemunho'
  | 'diario'
  | 'gratidao';

/** Referência a um registro pessoal (mora no Caderno). */
export interface RefOracao {
  entradaId: string;
  natureza: NaturezaOracao;
}

/** Abas da Central de Oração (destino tipado abre na aba certa). */
export type AbaCentralOracao =
  | 'orar-agora'
  | 'pedidos'
  | 'intercessao'
  | 'diario'
  | 'testemunhos'
  | 'gratidao';

export const ABAS_CENTRAL_ORACAO: readonly AbaCentralOracao[] = [
  'orar-agora', 'pedidos', 'intercessao', 'diario', 'testemunhos', 'gratidao',
];

export function abaCentralOracaoValida(
  valor: string | null | undefined,
): AbaCentralOracao | null {
  return valor && (ABAS_CENTRAL_ORACAO as readonly string[]).includes(valor)
    ? (valor as AbaCentralOracao)
    : null;
}

/**
 * Chave guardada NA entrada do Caderno (`extra.origemDevocional`),
 * nunca numa base nova. Forma: `dia:dev-dia-3`,
 * `guiada:dev-oracao-ana`, `plano:dev-plano-oracao:12`.
 */
export const EXTRA_ORIGEM_DEVOCIONAL = 'origemDevocional';
/** Nome de quem se ora por (intercessão sobre o tipo `oracao`). */
export const EXTRA_INTERCESSAO_POR = 'intercessaoPor';
/** Natureza do registro quando o tipo do Caderno não basta. */
export const EXTRA_NATUREZA_ORACAO = 'naturezaOracao';

const ID_DEVOCIONAL = /^dev-[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function codificarRefDevocional(ref: RefDevocional): string {
  if (ref.tipo === 'plano') {
    return ref.passo && Number.isInteger(ref.passo) && ref.passo >= 1
      ? `plano:${ref.id}:${ref.passo}`
      : `plano:${ref.id}`;
  }
  return `${ref.tipo}:${ref.id}`;
}

/**
 * Lê a referência guardada. Forma inválida devolve null — nunca
 * inventa destino nem adivinha id.
 */
export function decodificarRefDevocional(
  valor: string | null | undefined,
): RefDevocional | null {
  if (!valor) return null;
  const partes = valor.trim().split(':');
  const [tipo, id, passoBruto] = partes;
  if (!id || !ID_DEVOCIONAL.test(id)) return null;
  if (tipo === 'dia' && partes.length === 2) return { tipo: 'dia', id };
  if (tipo === 'guiada' && partes.length === 2) return { tipo: 'guiada', id };
  if (tipo === 'plano' && (partes.length === 2 || partes.length === 3)) {
    if (partes.length === 2) return { tipo: 'plano', id };
    const passo = Number(passoBruto);
    if (!Number.isInteger(passo) || passo < 1 || passo > 366) return null;
    return { tipo: 'plano', id, passo };
  }
  return null;
}

/** Rótulo curto e honesto da origem, sem copiar conteúdo. */
export function rotuloRefDevocional(ref: RefDevocional): string {
  if (ref.tipo === 'dia') return 'Devocional do dia';
  if (ref.tipo === 'guiada') return 'Leitura guiada do Devocional';
  return ref.passo
    ? `Plano do Devocional · passo ${ref.passo}`
    : 'Plano do Devocional';
}
