import IMG_DIVISAO from '../../assets/images/genealogias/divisao-do-reino.webp';
import IMG_REIS from '../../assets/images/genealogias/capa-reis-israel-juda.webp';
import IMG_BABEL from '../../assets/images/genealogias/babel-dispersao.webp';
import IMG_RETORNO from '../../assets/images/genealogias/retorno-familias-jerusalem.webp';
import IMG_DAVI from '../../assets/images/genealogias/jesse-davi-samuel.webp';
import IMG_JORDAO from '../../assets/images/genealogias/batismo-jordao-lucas.webp';

/**
 * Imagens padrão da aplicação para a Fase 4: pinturas da casa já
 * publicadas, reaproveitadas por coerência de assunto e declaradas
 * como ilustração — nunca fotografia de achado.
 */
export const CONTEXT_IMAGES: Record<string, { src: string; alt: string }> = {
  'divisao-reino': { src: IMG_DIVISAO, alt: 'Ilustração padrão da aplicação: a divisão do reino' },
  'reis-israel-juda': { src: IMG_REIS, alt: 'Ilustração padrão da aplicação: reis de Israel e Judá' },
  babel: { src: IMG_BABEL, alt: 'Ilustração padrão da aplicação: Babel e a dispersão' },
  'retorno-jerusalem': { src: IMG_RETORNO, alt: 'Ilustração padrão da aplicação: retorno das famílias a Jerusalém' },
  'davi-samuel': { src: IMG_DAVI, alt: 'Ilustração padrão da aplicação: Jessé, Davi e Samuel' },
  'batismo-jordao': { src: IMG_JORDAO, alt: 'Ilustração padrão da aplicação: o Jordão no tempo de Jesus' },
};
