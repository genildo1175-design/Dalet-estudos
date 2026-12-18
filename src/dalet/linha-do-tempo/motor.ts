/**
 * Motor puro da Linha do Tempo: filtro, busca sem acento, ordenação
 * e rótulo de data sem duplicação. Sem React, sem rede, sem import
 * de fora da pasta — rápido e testável isolado. O mapa e a animação
 * da rota moram no Atlas (um mapa só); aqui não há motor de mapa.
 */
import { ROTULO_CERTEZA, type EventoTempo } from './contracts';

export function semAcento(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

export function ordenarEventos(eventos: EventoTempo[]): EventoTempo[] {
  return [...eventos].sort(
    (a, b) => a.anoOrdem - b.anoOrdem || a.titulo.localeCompare(b.titulo, 'pt-BR'),
  );
}

export interface FiltroTempo {
  eraId: string; // 'todas' ou id da era
  busca: string;
}

export function filtrarEventos(
  eventos: EventoTempo[],
  filtro: FiltroTempo,
): EventoTempo[] {
  const termo = semAcento(filtro.busca);
  return ordenarEventos(
    eventos.filter((evento) => {
      if (filtro.eraId !== 'todas' && evento.eraId !== filtro.eraId) return false;
      if (!termo) return true;
      const palheiro = semAcento(
        [
          evento.titulo,
          evento.data,
          evento.resumo,
          evento.detalhe,
          evento.curiosidades ?? '',
          evento.pessoas.join(' '),
          evento.lugares.map((l) => l.nome).join(' '),
          evento.simultaneo ?? '',
          evento.guerra ?? '',
          evento.profecia ?? '',
          evento.referencias.map((r) => r.rotulo).join(' '),
        ].join(' '),
      );
      return termo.split(/\s+/).every((parte) => palheiro.includes(parte));
    }),
  );
}

/** Resolve id novo ou antigo (busca universal) para o evento atual. */
export function resolverEvento(
  eventos: EventoTempo[],
  mapaIdsAntigos: Record<string, string>,
  id: string | null | undefined,
): EventoTempo | null {
  if (!id) return null;
  const direto = eventos.find((e) => e.id === id);
  if (direto) return direto;
  const mapeado = mapaIdsAntigos[id];
  return mapeado ? eventos.find((e) => e.id === mapeado) ?? null : null;
}

/** Rótulo de data com selo de certeza, sem repetir o selo. */
export function rotuloDataEvento(evento: EventoTempo): string {
  const selo = ROTULO_CERTEZA[evento.certeza];
  const data = semAcento(evento.data);
  const seloNorm = semAcento(selo);
  if (data === seloNorm || data.includes(seloNorm) || seloNorm.includes(data)) {
    return selo;
  }
  return `${evento.data} · ${selo}`;
}

/** Orçamento de largura: células da faixa de eras em tela estreita. */
export function celulaFaixa(larguraTela: number, itensVisiveis: number): number {
  const conteudo = larguraTela - 32; // px-4 dos dois lados
  return conteudo / Math.max(itensVisiveis, 1);
}
