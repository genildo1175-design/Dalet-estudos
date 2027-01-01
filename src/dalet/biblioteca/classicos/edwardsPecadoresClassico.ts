/**
 * Jonathan Edwards, "Pecadores nas mãos de um Deus irado"
 * (1741) nos Clássicos da fé — mesmo texto completo já
 * publicado na seção Pregação, sem duplicar o conteúdo:
 * este adaptador só importa as partes de
 * ../../data/pregacao/edwardsPecadores e monta o formato da
 * leitura da Biblioteca. Um texto só, dois lugares.
 */
import type { ClassicoTextoCompleto } from '../classicosTextoCompleto';
import { EDWARDS_PECADORES_PARTES } from '../../data/pregacao/edwardsPecadores';

const texto: ClassicoTextoCompleto = {
  abertura: '',
  partes: EDWARDS_PECADORES_PARTES,
  conclusao: '',
};

export default texto;
