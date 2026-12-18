/**
 * Motor puro da Linha do Tempo: filtro, busca sem acento, ordenação,
 * projeção de coordenadas e progresso de rota. Sem React, sem rede,
 * sem import de fora da pasta — rápido e testável isolado.
 */
import type { EventoTempo, ParadaRota } from './contracts';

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

export interface PontoProjetado {
  x: number;
  y: number;
}

/**
 * Projeção equirretangular simples com ajuste aos limites das paradas.
 * Suficiente para o mapa esquemático leve; não é carta náutica.
 */
export function projetarParadas(
  paradas: ParadaRota[],
  largura: number,
  altura: number,
  margem = 56,
): PontoProjetado[] {
  if (paradas.length === 0) return [];
  const lons = paradas.map((p) => p.lon);
  const lats = paradas.map((p) => p.lat);
  const minLon = Math.min(...lons);
  const maxLon = Math.max(...lons);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const faixaLon = Math.max(maxLon - minLon, 0.6);
  const faixaLat = Math.max(maxLat - minLat, 0.6);
  // Corrige o estreitamento dos meridianos na latitude média.
  const latMedia = (minLat + maxLat) / 2;
  const correcao = Math.max(Math.cos((latMedia * Math.PI) / 180), 0.35);
  const escala = Math.min(
    (largura - margem * 2) / (faixaLon * correcao),
    (altura - margem * 2) / faixaLat,
  );
  const larguraUtil = faixaLon * correcao * escala;
  const alturaUtil = faixaLat * escala;
  const deslocX = (largura - larguraUtil) / 2;
  const deslocY = (altura - alturaUtil) / 2;
  return paradas.map((p) => ({
    x: deslocX + (p.lon - minLon) * correcao * escala,
    y: deslocY + (maxLat - p.lat) * escala,
  }));
}

function distancia(a: PontoProjetado, b: PontoProjetado): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

/** Comprimentos acumulados da polilinha projetada (para dashoffset). */
export function comprimentosRota(pontos: PontoProjetado[]): {
  segmentos: number[];
  total: number;
} {
  const segmentos: number[] = [];
  let total = 0;
  for (let i = 1; i < pontos.length; i += 1) {
    const d = distancia(pontos[i - 1], pontos[i]);
    segmentos.push(d);
    total += d;
  }
  return { segmentos, total };
}

/** Fração (0–1) do percurso em que fica cada parada. */
export function fracoesParadas(pontos: PontoProjetado[]): number[] {
  const { segmentos, total } = comprimentosRota(pontos);
  if (total === 0) return pontos.map(() => 0);
  const fracoes = [0];
  let acumulado = 0;
  for (const d of segmentos) {
    acumulado += d;
    fracoes.push(acumulado / total);
  }
  return fracoes;
}

/** Ponto do marcador e índice da parada atual para um progresso 0–1. */
export function pontoNaRota(
  pontos: PontoProjetado[],
  progresso: number,
): { ponto: PontoProjetado; paradaAtual: number } {
  if (pontos.length === 0) return { ponto: { x: 0, y: 0 }, paradaAtual: 0 };
  const fracoes = fracoesParadas(pontos);
  const alvo = Math.min(Math.max(progresso, 0), 1);
  let paradaAtual = 0;
  for (let i = 0; i < fracoes.length; i += 1) {
    if (fracoes[i] <= alvo + 1e-9) paradaAtual = i;
  }
  if (paradaAtual >= pontos.length - 1) {
    return { ponto: pontos[pontos.length - 1], paradaAtual: pontos.length - 1 };
  }
  const inicio = fracoes[paradaAtual];
  const fim = fracoes[paradaAtual + 1];
  const t = fim > inicio ? (alvo - inicio) / (fim - inicio) : 0;
  const a = pontos[paradaAtual];
  const b = pontos[paradaAtual + 1];
  return {
    ponto: { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t },
    paradaAtual,
  };
}

/** Orçamento de largura: células da faixa de eras em tela estreita. */
export function celulaFaixa(larguraTela: number, itensVisiveis: number): number {
  const conteudo = larguraTela - 32; // px-4 dos dois lados
  return conteudo / Math.max(itensVisiveis, 1);
}
