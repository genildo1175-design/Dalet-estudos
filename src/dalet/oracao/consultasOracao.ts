/**
 * Consultas puras da Central de Oração sobre o Caderno existente
 * (lote 1, 28 dez 2026). Nenhuma base nova: pedidos são o tipo
 * `oracao`, intercessão é `oracao` com `extra.intercessaoPor`,
 * diário é `devocional` com `extra.naturezaOracao = 'diario'`,
 * testemunho é o tipo próprio `testemunho` e gratidão é o tipo
 * `gratidao` — tudo na base única `dalet_caderno_v1`, neste
 * aparelho. Texto privado nunca sai daqui para IA, busca ou
 * servidor; esta feature só lê e monta entradas do Caderno.
 *
 * Feature isolada: fala só com o core, nunca com outro módulo
 * ou feature (cerca de fronteiras).
 */
import {
  atualizarEntrada,
  criarEntrada,
  type CadernoBase,
  type CadernoEntrada,
} from '../core/cadernoBase';
import {
  EXTRA_INTERCESSAO_POR,
  EXTRA_NATUREZA_ORACAO,
  EXTRA_ORIGEM_DEVOCIONAL,
  codificarRefDevocional,
  decodificarRefDevocional,
  type NaturezaOracao,
  type RefDevocional,
} from '../core/integracaoDevocionalOracao';

export type { NaturezaOracao };

function vivas(base: CadernoBase): CadernoEntrada[] {
  return base.entradas.filter((e) => !e.excluidoEm);
}

function recentes(entradas: CadernoEntrada[]): CadernoEntrada[] {
  return [...entradas].sort((a, b) =>
    a.atualizadoEm < b.atualizadoEm ? 1 : -1,
  );
}

/** Natureza de oração de uma entrada, ou null se não é da Central. */
export function naturezaDaEntrada(
  entrada: CadernoEntrada,
): NaturezaOracao | null {
  if (entrada.tipo === 'testemunho') return 'testemunho';
  if (entrada.tipo === 'gratidao') return 'gratidao';
  if (entrada.tipo === 'oracao') {
    return entrada.extra[EXTRA_INTERCESSAO_POR]?.trim()
      ? 'intercessao'
      : 'pedido';
  }
  if (
    entrada.tipo === 'devocional' &&
    entrada.extra[EXTRA_NATUREZA_ORACAO] === 'diario'
  ) {
    return 'diario';
  }
  return null;
}

export function pedidosAbertos(base: CadernoBase): CadernoEntrada[] {
  return recentes(
    vivas(base).filter(
      (e) => naturezaDaEntrada(e) === 'pedido' && !e.extra.respondidoEm,
    ),
  );
}

export function pedidosRespondidos(base: CadernoBase): CadernoEntrada[] {
  return recentes(
    vivas(base).filter(
      (e) => e.tipo === 'oracao' && Boolean(e.extra.respondidoEm),
    ),
  );
}

export function intercessoesAbertas(base: CadernoBase): CadernoEntrada[] {
  return recentes(
    vivas(base).filter(
      (e) => naturezaDaEntrada(e) === 'intercessao' && !e.extra.respondidoEm,
    ),
  );
}

export function diarioDeOracao(base: CadernoBase): CadernoEntrada[] {
  return recentes(vivas(base).filter((e) => naturezaDaEntrada(e) === 'diario'));
}

export function testemunhos(base: CadernoBase): CadernoEntrada[] {
  return recentes(
    vivas(base).filter((e) => naturezaDaEntrada(e) === 'testemunho'),
  );
}

export function gratidoes(base: CadernoBase): CadernoEntrada[] {
  return recentes(
    vivas(base).filter((e) => naturezaDaEntrada(e) === 'gratidao'),
  );
}

/** Gratidão registrada hoje (data local AAAA-MM-DD), se houver. */
export function gratidaoDeHoje(
  base: CadernoBase,
  hojeLocal: string,
): CadernoEntrada | null {
  return (
    gratidoes(base).find((e) => {
      const d = new Date(e.criadoEm);
      const local = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      return local === hojeLocal;
    }) ?? null
  );
}

/** Registros ligados a um conteúdo do Devocional, por referência. */
export function entradasLigadasAoDevocional(
  base: CadernoBase,
  ref: RefDevocional,
): CadernoEntrada[] {
  const codigo = codificarRefDevocional(ref);
  return recentes(
    vivas(base).filter((e) => e.extra[EXTRA_ORIGEM_DEVOCIONAL] === codigo),
  );
}

export function origemDevocionalDaEntrada(
  entrada: CadernoEntrada,
): RefDevocional | null {
  return decodificarRefDevocional(entrada.extra[EXTRA_ORIGEM_DEVOCIONAL]);
}

export interface ResumoOracao {
  pedidosAbertos: number;
  intercessoesAbertas: number;
  respondidos: number;
  testemunhos: number;
  diario: number;
  gratidoes: number;
}

export function resumoOracao(base: CadernoBase): ResumoOracao {
  return {
    pedidosAbertos: pedidosAbertos(base).length,
    intercessoesAbertas: intercessoesAbertas(base).length,
    respondidos: pedidosRespondidos(base).length,
    testemunhos: testemunhos(base).length,
    diario: diarioDeOracao(base).length,
    gratidoes: gratidoes(base).length,
  };
}

/**
 * Nova entrada da Central já no tipo certo do Caderno, com a
 * origem devocional guardada por referência quando houver.
 * Quem grava é o caminho único do Caderno
 * (`gravarEntradaNaBase` + `salvarCaderno`).
 */
export function novaEntradaOracao(
  natureza: NaturezaOracao,
  opcoes: {
    intercessaoPor?: string;
    origemDevocional?: RefDevocional;
    titulo?: string;
  } = {},
): CadernoEntrada {
  const extra: Record<string, string> = {};
  if (opcoes.origemDevocional) {
    extra[EXTRA_ORIGEM_DEVOCIONAL] = codificarRefDevocional(
      opcoes.origemDevocional,
    );
  }
  if (natureza === 'intercessao' && opcoes.intercessaoPor?.trim()) {
    extra[EXTRA_INTERCESSAO_POR] = opcoes.intercessaoPor.trim();
  }
  if (natureza === 'diario') extra[EXTRA_NATUREZA_ORACAO] = 'diario';
  const tipo =
    natureza === 'pedido' || natureza === 'intercessao'
      ? 'oracao'
      : natureza === 'testemunho'
        ? 'testemunho'
        : natureza === 'gratidao'
          ? 'gratidao'
          : 'devocional';
  return criarEntrada({ tipo, titulo: opcoes.titulo ?? '', extra });
}

/** Marca o pedido como respondido na data dada (ISO). */
export function marcarPedidoRespondido(
  entrada: CadernoEntrada,
  respondidoEm: string,
): CadernoEntrada {
  return atualizarEntrada(entrada, {
    extra: { ...entrada.extra, respondidoEm },
  });
}

/**
 * Testemunho a partir de um pedido respondido: entrada nova do
 * tipo próprio, ligada ao pedido por id (`ligacoes`), com a
 * referência bíblica do pedido — sem copiar o texto do pedido.
 */
export function testemunhoDePedido(
  pedido: CadernoEntrada,
): CadernoEntrada {
  const entrada = novaEntradaOracao('testemunho', {
    titulo: pedido.titulo
      ? `Testemunho: ${pedido.titulo}`
      : 'Testemunho de oração respondida',
  });
  return {
    ...entrada,
    referencia: pedido.referencia,
    bookId: pedido.bookId,
    chapter: pedido.chapter,
    verse: pedido.verse,
    ligacoes: [pedido.id],
    extra: {
      ...entrada.extra,
      pedidoId: pedido.id,
      respondidoEm: pedido.extra.respondidoEm ?? new Date().toISOString(),
      ...(pedido.extra[EXTRA_ORIGEM_DEVOCIONAL]
        ? { [EXTRA_ORIGEM_DEVOCIONAL]: pedido.extra[EXTRA_ORIGEM_DEVOCIONAL] }
        : {}),
    },
  };
}
