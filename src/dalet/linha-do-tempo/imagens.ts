/**
 * Capas cinematográficas das eras e dos eventos principais.
 *
 * Estilo pedido por Genildo a partir das imagens dele: pintura
 * digital escura e dourada, grandiosa. Patriarcas, Êxodo, Monarquia
 * e Atos são recortes das imagens dele enquadrados no rosto, sem
 * texto embutido; o Éden é recorte do jardim sem o casal. As demais
 * foram geradas no mesmo estilo, sem texto dentro da imagem. A
 * origem das ilustrações fica registrada no CONTINUIDADE.md — na
 * tela, só a imagem e o texto do aplicativo (pedido de Genildo,
 * 18 dez 2026: sem bastidores sobre a imagem).
 *
 * Cada capa tem ponto focal (object-position): se a imagem tem
 * rosto, o rosto aparece inteiro no card, no celular e na web —
 * diminui a imagem em vez de cortar o rosto. Abraão, Davi e Paulo
 * (de costas) são recortes largos com fundo desfocado da própria
 * cena: o rosto inteiro, com folga acima da cabeça, cabe na capa
 * larga do card sem a testa encostar na margem (18 dez 2026).
 */
import capaModulo from '../../assets/images/linha-do-tempo/era-capa.webp';
import fundoTempo from '../../assets/images/linha-do-tempo/fundo-tempo.webp';
import criacao from '../../assets/images/linha-do-tempo/era-criacao.webp';
import eden from '../../assets/images/linha-do-tempo/era-eden.webp';
import patriarcas from '../../assets/images/linha-do-tempo/era-patriarcas.webp';
import exodo from '../../assets/images/linha-do-tempo/era-exodo.webp';
import conquista from '../../assets/images/linha-do-tempo/era-conquista.webp';
import juizes from '../../assets/images/linha-do-tempo/era-juizes.webp';
import monarquia from '../../assets/images/linha-do-tempo/era-monarquia.webp';
import reinos from '../../assets/images/linha-do-tempo/era-reinos.webp';
import profetas from '../../assets/images/linha-do-tempo/era-profetas.webp';
import exilio from '../../assets/images/linha-do-tempo/era-exilio.webp';
import retorno from '../../assets/images/linha-do-tempo/era-retorno.webp';
import intertestamentario from '../../assets/images/linha-do-tempo/era-intertestamentario.webp';
import jesus from '../../assets/images/linha-do-tempo/era-jesus.webp';
import atos from '../../assets/images/linha-do-tempo/era-atos.webp';
import igrejaAntiga from '../../assets/images/linha-do-tempo/era-igreja-antiga.webp';
import idadeMedia from '../../assets/images/linha-do-tempo/era-idade-media.webp';
import reforma from '../../assets/images/linha-do-tempo/era-reforma.webp';
import igrejaHoje from '../../assets/images/linha-do-tempo/era-igreja-hoje.webp';
import eventoDiluvio from '../../assets/images/linha-do-tempo/evento-diluvio.webp';
import eventoBabel from '../../assets/images/linha-do-tempo/evento-babel.webp';
import eventoMarVermelho from '../../assets/images/linha-do-tempo/evento-mar-vermelho.webp';
import eventoJordaoJerico from '../../assets/images/linha-do-tempo/evento-jordao-jerico.webp';
import eventoNascimentoJesus from '../../assets/images/linha-do-tempo/evento-nascimento-jesus.webp';
import eventoUltimaSemana from '../../assets/images/linha-do-tempo/evento-ultima-semana.webp';
import eventoPentecostes from '../../assets/images/linha-do-tempo/evento-pentecostes.webp';
import eventoSansao from '../../assets/images/linha-do-tempo/evento-sansao.webp';

export const CAPA_MODULO: string = capaModulo;

/**
 * Fundo da tela da Linha do Tempo: painéis das eras enviados por
 * Genildo em 18 dez 2026, com os dizeres do topo, a linha, os
 * ícones e apenas os títulos de cada era abaixo da linha — os
 * detalhes e as referências abaixo dos títulos foram removidos,
 * e a citação do rodapé permaneceu. Origem registrada no
 * CONTINUIDADE.md, sem selo sobre a imagem. WebP leve de
 * 1600×900, carrega uma vez.
 */
export const FUNDO_TEMPO: string = fundoTempo;

export const IMAGEM_POR_ERA: Record<string, string> = {
  criacao,
  patriarcas,
  exodo,
  conquista,
  juizes,
  monarquia,
  reinos,
  profetas,
  exilio,
  retorno,
  intertestamentario,
  jesus,
  atos,
  'igreja-antiga': igrejaAntiga,
  'idade-media': idadeMedia,
  reforma,
  'igreja-hoje': igrejaHoje,
};

/** Capas próprias dos eventos principais. */
export const IMAGEM_POR_EVENTO: Record<string, string> = {
  queda: eden,
  diluvio: eventoDiluvio,
  babel: eventoBabel,
  'mar-vermelho': eventoMarVermelho,
  'jordao-jerico': eventoJordaoJerico,
  'nascimento-jesus': eventoNascimentoJesus,
  'ultima-semana': eventoUltimaSemana,
  pentecostes: eventoPentecostes,
  'juiz-sansao': eventoSansao,
};

/**
 * Ponto focal de cada capa (object-position). Rosto de personagem
 * fica no terço superior: o enquadramento ancora ali e nunca corta
 * olhos/testa, em qualquer largura de card.
 */
export const FOCO_POR_ERA: Record<string, string> = {
  criacao: '50% 38%',
  patriarcas: '50% 42%',
  exodo: '50% 12%',
  conquista: '42% 42%',
  juizes: '30% 30%',
  monarquia: '50% 42%',
  reinos: '50% 45%',
  profetas: '38% 38%',
  exilio: '50% 42%',
  retorno: '50% 45%',
  intertestamentario: '50% 40%',
  jesus: '72% 42%',
  atos: '50% 40%',
  'igreja-antiga': '50% 35%',
  'idade-media': '50% 40%',
  reforma: '35% 40%',
  'igreja-hoje': '50% 42%',
};

export const FOCO_POR_EVENTO: Record<string, string> = {
  queda: '50% 35%',
  diluvio: '50% 45%',
  babel: '50% 40%',
  'mar-vermelho': '50% 42%',
  'jordao-jerico': '50% 45%',
  'nascimento-jesus': '50% 42%',
  'ultima-semana': '50% 40%',
  pentecostes: '50% 38%',
  'juiz-sansao': '50% 22%',
};

export function imagemDoEvento(evento: { id: string; eraId: string }): string {
  return IMAGEM_POR_EVENTO[evento.id] ?? IMAGEM_POR_ERA[evento.eraId] ?? CAPA_MODULO;
}

export function focoDoEvento(evento: { id: string; eraId: string }): string {
  return FOCO_POR_EVENTO[evento.id] ?? FOCO_POR_ERA[evento.eraId] ?? '50% 40%';
}
