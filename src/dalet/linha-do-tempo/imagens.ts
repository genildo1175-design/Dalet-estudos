/**
 * Capas cinematográficas das 17 eras (18 dez 2026).
 *
 * Estilo pedido por Genildo a partir das imagens dele: pintura
 * digital escura e dourada, grandiosa. Criação (cosmos), Patriarcas,
 * Êxodo, Monarquia e Atos são recortes das imagens dele, fugindo de
 * todo texto embutido e dos erros de grafia/geografia dos pôsteres;
 * o Éden é recorte do jardim sem o casal. As demais eras foram
 * geradas no mesmo estilo, sem nenhum texto dentro da imagem.
 * Todas levam na tela o selo "Ilustração gerada por IA" e o texto é
 * sempre texto real do aplicativo. WebP leve (≤150 KB), importado
 * de src/assets; a tela carrega o card atual e pré-carrega o próximo.
 */
import capaModulo from '../../assets/images/linha-do-tempo/era-capa.webp';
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

export const CAPA_MODULO: string = capaModulo;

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

/** Capas próprias de eventos específicos, quando houver. */
export const IMAGEM_POR_EVENTO: Record<string, string> = {
  queda: eden,
};

export function imagemDoEvento(evento: { id: string; eraId: string }): string {
  return IMAGEM_POR_EVENTO[evento.id] ?? IMAGEM_POR_ERA[evento.eraId] ?? CAPA_MODULO;
}

export const SELO_ILUSTRACAO_IA = 'Ilustração gerada por IA';
