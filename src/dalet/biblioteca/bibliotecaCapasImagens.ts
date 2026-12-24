/**
 * Endereços das artes geradas das capas da Biblioteca.
 *
 * Nenhum binário novo: cada arquivo já existe na casa e já entra
 * no aplicativo por outra tela (cards de autores, Genealogias,
 * Linha do Tempo, Tempos de Deus, tela inicial) — aqui só se
 * reaproveita a mesma arte onde o assunto bate com a capa, e o
 * navegador reaproveita o cache. O metadado e o crédito de cada
 * arte ficam em bibliotecaCapas.ts; este módulo só resolve o
 * endereço, para aquele continuar importável pela prova.
 */
import imgClassicos from '../../assets/images/inicio-descobrir-sermao-v4.webp';
import imgPersonagens from '../../assets/images/genealogias/abraao-sara-tendas.webp';
import imgPovos from '../../assets/images/genealogias/babel-dispersao.webp';
import imgLivros from '../../assets/images/inicio-hoje-biblia-v4.webp';
import imgWesley from '../../assets/images/autores-biblioteca/autor-john-wesley.webp';
import imgSpurgeon from '../../assets/images/autores-biblioteca/autor-charles-spurgeon.webp';
import imgMoody from '../../assets/images/autores-biblioteca/autor-d-l-moody.webp';
import imgFinney from '../../assets/images/autores-biblioteca/autor-charles-finney.webp';
import imgTorrey from '../../assets/images/autores-biblioteca/autor-r-a-torrey.webp';
import imgMurray from '../../assets/images/autores-biblioteca/autor-andrew-murray.webp';
import imgMackintosh from '../../assets/images/autores-biblioteca/autor-c-h-mackintosh.webp';
import imgNave from '../../assets/images/autores-biblioteca/autor-orville-nave.webp';
import imgEaston from '../../assets/images/autores-biblioteca/autor-m-g-easton.webp';
import imgEdwards from '../../assets/images/autores-biblioteca/autor-jonathan-edwards.webp';
import imgPatriarcas from '../../assets/images/genealogias/capa-abraao-patriarcas.webp';
import imgProfetas from '../../assets/images/linha-do-tempo/era-profetas.webp';
import imgReis from '../../assets/images/genealogias/capa-reis-israel-juda.webp';
import imgSacerdotes from '../../assets/images/genealogias/sacerdotes-levitas-retorno.webp';
import imgJuizes from '../../assets/images/linha-do-tempo/era-juizes.webp';
import imgApostolos from '../../assets/images/linha-do-tempo/evento-pentecostes.webp';
import imgDiscipulos from '../../assets/images/linha-do-tempo/era-jesus.webp';
import imgMulheres from '../../assets/images/genealogias/mulheres-genealogia-jesus.webp';
import imgGovernantes from '../../assets/images/linha-do-tempo/evento-ester-persia.webp';
import imgHistoricos from '../../assets/images/genealogias/registro-das-familias.webp';
import imgEgito from '../../assets/images/linha-do-tempo/evento-opressao-moises.webp';
import imgLevante from '../../assets/images/linha-do-tempo/era-conquista.webp';
import imgImperios from '../../assets/images/linha-do-tempo/evento-paulo-roma-70.webp';
import imgPentateuco from '../../assets/images/linha-do-tempo/evento-mar-vermelho.webp';
import imgLivrosHistoricos from '../../assets/images/linha-do-tempo/evento-jordao-jerico.webp';
import imgPoeticos from '../../assets/images/genealogias/rebento-jesse-belem.webp';
import imgLivrosProfetas from '../../assets/images/linha-do-tempo/evento-profeta-ezequiel.webp';
import imgEvangelhosAtos from '../../assets/images/genealogias/batismo-jordao-lucas.webp';
import imgCartasApocalipse from '../../assets/images/tempos-de-deus/capa-festas-apocalipse.webp';
import type { BibliotecaArte } from './bibliotecaCapas';

/** Id da arte gerada (bibliotecaCapas.ts) → arquivo da casa. */
const IMAGEM_GERADA_POR_ID: Record<string, string> = {
  'classicos-da-fe': imgClassicos,
  personagens: imgPersonagens,
  'povos-e-mundos': imgPovos,
  'conheca-cada-livro': imgLivros,
  'autor-john-wesley': imgWesley,
  'autor-charles-spurgeon': imgSpurgeon,
  'autor-d-l-moody': imgMoody,
  'autor-charles-finney': imgFinney,
  'autor-r-a-torrey': imgTorrey,
  'autor-andrew-murray': imgMurray,
  'autor-c-h-mackintosh': imgMackintosh,
  'autor-orville-nave': imgNave,
  'autor-m-g-easton': imgEaston,
  'autor-jonathan-edwards': imgEdwards,
  'personagens-patriarcas': imgPatriarcas,
  'personagens-profetas': imgProfetas,
  'personagens-reis': imgReis,
  'personagens-sacerdotes': imgSacerdotes,
  'personagens-juizes': imgJuizes,
  'personagens-apostolos': imgApostolos,
  'personagens-discipulos': imgDiscipulos,
  'personagens-mulheres': imgMulheres,
  'personagens-governantes-estrangeiros': imgGovernantes,
  'personagens-historicos': imgHistoricos,
  'povos-egito-nilo': imgEgito,
  'povos-levante-canaa': imgLevante,
  'povos-imperios': imgImperios,
  'livros-pentateuco': imgPentateuco,
  'livros-historicos': imgLivrosHistoricos,
  'livros-poeticos': imgPoeticos,
  'livros-profetas': imgLivrosProfetas,
  'livros-evangelhos-atos': imgEvangelhosAtos,
  'livros-cartas-apocalipse': imgCartasApocalipse,
};

/**
 * Endereço exibível da arte: gerada resolve pelo mapa acima;
 * pública é a miniatura estática registrada. Vazio só se o mapa
 * e o registro divergirem — a prova de biblioteca confere que
 * toda arte gerada tem arquivo aqui.
 */
export function srcDaArte(arte: BibliotecaArte): string {
  return arte.origem === 'gerada'
    ? (IMAGEM_GERADA_POR_ID[arte.id] ?? '')
    : arte.arquivo;
}
