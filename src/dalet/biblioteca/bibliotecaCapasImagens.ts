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
import imgCoroaEspinhos from '../../assets/images/sermoes/coroa-espinhos-v1.webp';
import imgMoody from '../../assets/images/autores-biblioteca/autor-d-l-moody.webp';
import imgFinney from '../../assets/images/autores-biblioteca/autor-charles-finney.webp';
import imgTorrey from '../../assets/images/autores-biblioteca/autor-r-a-torrey.webp';
import imgMurray from '../../assets/images/autores-biblioteca/autor-andrew-murray.webp';
import imgMackintosh from '../../assets/images/autores-biblioteca/autor-c-h-mackintosh.webp';
import imgNave from '../../assets/images/autores-biblioteca/autor-orville-nave.webp';
import imgEaston from '../../assets/images/autores-biblioteca/autor-m-g-easton.webp';
import imgEdwards from '../../assets/images/autores-biblioteca/autor-jonathan-edwards.webp';
import imgEgito from '../../assets/images/linha-do-tempo/evento-opressao-moises.webp';
import imgImperios from '../../assets/images/linha-do-tempo/evento-paulo-roma-70.webp';
import imgPentateuco from '../../assets/images/linha-do-tempo/evento-mar-vermelho.webp';
import imgLivrosHistoricos from '../../assets/images/linha-do-tempo/evento-jordao-jerico.webp';
import imgPoeticos from '../../assets/images/genealogias/rebento-jesse-belem.webp';
import imgLivrosProfetas from '../../assets/images/linha-do-tempo/evento-profeta-ezequiel.webp';
import imgEvangelhosAtos from '../../assets/images/genealogias/batismo-jordao-lucas.webp';
import imgCartasApocalipse from '../../assets/images/tempos-de-deus/capa-festas-apocalipse.webp';
import imgPersonagemAbraao from '../../assets/images/genealogias/capa-abraao-patriarcas.webp';
import imgPersonagemJaco from '../../assets/images/linha-do-tempo/evento-jaco-israel.webp';
import imgPersonagemJoseEgito from '../../assets/images/linha-do-tempo/evento-jose-egito.webp';
import imgPersonagemElias from '../../assets/images/linha-do-tempo/evento-acabe-elias.webp';
import imgPersonagemIsaias from '../../assets/images/linha-do-tempo/era-profetas.webp';
import imgPersonagemJeremias from '../../assets/images/linha-do-tempo/evento-profeta-jeremias.webp';
import imgPersonagemDaniel from '../../assets/images/linha-do-tempo/evento-profeta-daniel.webp';
import imgPersonagemSaul from '../../assets/images/linha-do-tempo/evento-saul-rei.webp';
import imgPersonagemDavi from '../../assets/images/genealogias/jesse-davi-samuel.webp';
import imgPersonagemSalomao from '../../assets/images/linha-do-tempo/evento-salomao-templo.webp';
import imgPersonagemEzequias from '../../assets/images/linha-do-tempo/evento-ezequias-senaqueribe.webp';
import imgPersonagemJosias from '../../assets/images/genealogias/josias-livro-da-lei.webp';
import imgPersonagemArao from '../../assets/images/tabernaculo/consagracao-arao.webp';
import imgPersonagemEsdras from '../../assets/images/linha-do-tempo/evento-esdras-lei.webp';
import imgPersonagemCaifas from '../../assets/images/tabernaculo/jesus-no-templo.webp';
import imgPersonagemZacariasSacerdote from '../../assets/images/tabernaculo/altar-incenso-veu.webp';
import imgPersonagemDebora from '../../assets/images/linha-do-tempo/evento-juiz-debora.webp';
import imgPersonagemGideao from '../../assets/images/linha-do-tempo/era-juizes.webp';
import imgPersonagemSansao from '../../assets/images/linha-do-tempo/evento-sansao.webp';
import imgPersonagemSamuel from '../../assets/images/linha-do-tempo/evento-eli-samuel.webp';
import imgPersonagemPedro from '../../assets/images/linha-do-tempo/evento-pentecostes.webp';
import imgPersonagemJoaoApostolo from '../../assets/images/linha-do-tempo/era-jesus.webp';
import imgPersonagemTiagoZebedeu from '../../assets/images/linha-do-tempo/evento-concilio-jerusalem.webp';
import imgPersonagemEstevao from '../../assets/images/linha-do-tempo/evento-estevao-saulo.webp';
import imgPersonagemBarnabe from '../../assets/images/linha-do-tempo/era-atos-v2.webp';
import imgPersonagemTimoteo from '../../assets/images/inicio-descobrir-pergaminhos-azul-v2.webp';
import imgPersonagemSara from '../../assets/images/genealogias/promessa-descendencia-abraao.webp';
import imgPersonagemRute from '../../assets/images/genealogias/mulheres-genealogia-jesus.webp';
import imgPersonagemEster from '../../assets/images/linha-do-tempo/evento-ester-persia.webp';
import imgPersonagemMariaNazare from '../../assets/images/genealogias/jose-maria-belem.webp';
import imgPersonagemMariaMadalena from '../../assets/images/tempos-de-deus/ministerio-ressurreicao-amanhecer.webp';
import imgPersonagemPriscila from '../../assets/images/inicio-comunidade-v4.webp';
import imgPersonagemNabucodonosor from '../../assets/images/linha-do-tempo/evento-deportacao-605.webp';
import imgPersonagemCiro from '../../assets/images/genealogias/retorno-familias-jerusalem.webp';
import imgPersonagemPilatos from '../../assets/images/linha-do-tempo/evento-ultima-semana.webp';
import imgPersonagemHerodesAntipas from '../../assets/images/tabernaculo/capa-templo-herodes.webp';
import imgPersonagemNeemias from '../../assets/images/linha-do-tempo/evento-neemias-muros.webp';
import imgPersonagemGamaliel from '../../assets/images/linha-do-tempo/evento-septuaginta-sinagoga.webp';
import imgPersonagemHerodesGrande from '../../assets/images/tabernaculo/herodes-complexo-aereo.webp';
import imgLivroGen from '../../assets/images/livros/livro-gen-v1.webp';
import imgLivroExo from '../../assets/images/livros/livro-exo-v1.webp';
import imgLivroLev from '../../assets/images/livros/livro-lev-v1.webp';
import imgLivroNum from '../../assets/images/livros/livro-num-v1.webp';
import imgLivroDeu from '../../assets/images/livros/livro-deu-v1.webp';
import imgLivroJos from '../../assets/images/livros/livro-jos-v1.webp';
import imgLivroJui from '../../assets/images/livros/livro-jui-v1.webp';
import imgLivroRut from '../../assets/images/livros/livro-rut-v1.webp';
import imgLivro1sa from '../../assets/images/livros/livro-1sa-v1.webp';
import imgLivro2sa from '../../assets/images/livros/livro-2sa-v1.webp';
import imgLivro1re from '../../assets/images/livros/livro-1re-v1.webp';
import imgLivro2re from '../../assets/images/livros/livro-2re-v1.webp';
import imgLivro1cr from '../../assets/images/livros/livro-1cr-v1.webp';
import imgLivro2cr from '../../assets/images/livros/livro-2cr-v1.webp';
import imgLivroEsd from '../../assets/images/livros/livro-esd-v1.webp';
import imgLivroNee from '../../assets/images/livros/livro-nee-v1.webp';
import imgLivroEst from '../../assets/images/livros/livro-est-v1.webp';
import imgLivroJo from '../../assets/images/livros/livro-jo-v1.webp';
import imgLivroSal from '../../assets/images/livros/livro-sal-v1.webp';
import imgLivroPro from '../../assets/images/livros/livro-pro-v1.webp';
import imgLivroEcl from '../../assets/images/livros/livro-ecl-v1.webp';
import imgLivroCan from '../../assets/images/livros/livro-can-v1.webp';
import imgLivroIsa from '../../assets/images/livros/livro-isa-v1.webp';
import imgLivroJer from '../../assets/images/livros/livro-jer-v1.webp';
import imgLivroLam from '../../assets/images/livros/livro-lam-v1.webp';
import imgLivroEze from '../../assets/images/livros/livro-eze-v1.webp';
import imgLivroDan from '../../assets/images/livros/livro-dan-v1.webp';
import imgLivroOse from '../../assets/images/livros/livro-ose-v1.webp';
import imgLivroJoe from '../../assets/images/livros/livro-joe-v1.webp';
import imgLivroAmo from '../../assets/images/livros/livro-amo-v1.webp';
import imgLivroOba from '../../assets/images/livros/livro-oba-v1.webp';
import imgLivroJon from '../../assets/images/livros/livro-jon-v1.webp';
import imgLivroMiq from '../../assets/images/livros/livro-miq-v1.webp';
import imgLivroNau from '../../assets/images/livros/livro-nau-v1.webp';
import imgLivroHab from '../../assets/images/livros/livro-hab-v1.webp';
import imgLivroSof from '../../assets/images/livros/livro-sof-v1.webp';
import imgLivroAge from '../../assets/images/livros/livro-age-v1.webp';
import imgLivroZac from '../../assets/images/livros/livro-zac-v1.webp';
import imgLivroMal from '../../assets/images/livros/livro-mal-v1.webp';
import imgLivroMat from '../../assets/images/livros/livro-mat-v1.webp';
import imgLivroMar from '../../assets/images/livros/livro-mar-v1.webp';
import imgLivroLuc from '../../assets/images/livros/livro-luc-v1.webp';
import imgLivroJoa from '../../assets/images/livros/livro-joa-v1.webp';
import imgLivroAto from '../../assets/images/livros/livro-ato-v1.webp';
import imgLivroRom from '../../assets/images/livros/livro-rom-v1.webp';
import imgLivro1co from '../../assets/images/livros/livro-1co-v1.webp';
import imgLivro2co from '../../assets/images/livros/livro-2co-v1.webp';
import imgLivroGal from '../../assets/images/livros/livro-gal-v1.webp';
import imgLivroEfe from '../../assets/images/livros/livro-efe-v1.webp';
import imgLivroFil from '../../assets/images/livros/livro-fil-v1.webp';
import imgLivroCol from '../../assets/images/livros/livro-col-v1.webp';
import imgLivro1te from '../../assets/images/livros/livro-1te-v1.webp';
import imgLivro2te from '../../assets/images/livros/livro-2te-v1.webp';
import imgLivro1ti from '../../assets/images/livros/livro-1ti-v1.webp';
import imgLivro2ti from '../../assets/images/livros/livro-2ti-v1.webp';
import imgLivroTit from '../../assets/images/livros/livro-tit-v1.webp';
import imgLivroFlm from '../../assets/images/livros/livro-flm-v1.webp';
import imgLivroHeb from '../../assets/images/livros/livro-heb-v1.webp';
import imgLivroTia from '../../assets/images/livros/livro-tia-v1.webp';
import imgLivro1pe from '../../assets/images/livros/livro-1pe-v1.webp';
import imgLivro2pe from '../../assets/images/livros/livro-2pe-v1.webp';
import imgLivro1jo from '../../assets/images/livros/livro-1jo-v1.webp';
import imgLivro2jo from '../../assets/images/livros/livro-2jo-v1.webp';
import imgLivro3jo from '../../assets/images/livros/livro-3jo-v1.webp';
import imgLivroJud from '../../assets/images/livros/livro-jud-v1.webp';
import imgLivroApo from '../../assets/images/livros/livro-apo-v1.webp';
import imgPovoEgipcios from '../../assets/images/povos/povo-egipcios-v1.webp';
import imgPovoAssirios from '../../assets/images/povos/povo-assirios-v1.webp';
import imgPovoBabilonios from '../../assets/images/povos/povo-babilonios-v1.webp';
import imgPovoPersas from '../../assets/images/povos/povo-persas-v1.webp';
import imgPovoGregos from '../../assets/images/povos/povo-gregos-v1.webp';
import imgPovoRomanos from '../../assets/images/povos/povo-romanos-v1.webp';
import imgPovoCananeus from '../../assets/images/povos/povo-cananeus-v1.webp';
import imgPovoFilisteus from '../../assets/images/povos/povo-filisteus-v1.webp';
import imgPovoAmorreus from '../../assets/images/povos/povo-amorreus-v1.webp';
import imgPovoHititas from '../../assets/images/povos/povo-hititas-v1.webp';
import imgPovoMoabitas from '../../assets/images/povos/povo-moabitas-v1.webp';
import imgPovoAmonitas from '../../assets/images/povos/povo-amonitas-v1.webp';
import imgPovoEdomitas from '../../assets/images/povos/povo-edomitas-v1.webp';
import imgPovoMidianitas from '../../assets/images/povos/povo-midianitas-v1.webp';
import imgPovoFenicios from '../../assets/images/povos/povo-fenicios-v1.webp';
import type { BibliotecaArte } from './bibliotecaCapas';

/** Id da arte gerada (bibliotecaCapas.ts) → arquivo da casa. */
const IMAGEM_GERADA_POR_ID: Record<string, string> = {
  'classicos-da-fe': imgClassicos,
  personagens: imgPersonagens,
  'povos-e-mundos': imgPovos,
  'conheca-cada-livro': imgLivros,
  'autor-john-wesley': imgWesley,
  'autor-charles-spurgeon': imgSpurgeon,
  'sermao-coroa-de-espinhos': imgCoroaEspinhos,
  'autor-d-l-moody': imgMoody,
  'autor-charles-finney': imgFinney,
  'autor-r-a-torrey': imgTorrey,
  'autor-andrew-murray': imgMurray,
  'autor-c-h-mackintosh': imgMackintosh,
  'autor-orville-nave': imgNave,
  'autor-m-g-easton': imgEaston,
  'autor-jonathan-edwards': imgEdwards,
  'personagem-abraao': imgPersonagemAbraao,
  'personagem-jaco': imgPersonagemJaco,
  'personagem-jose-egito': imgPersonagemJoseEgito,
  'personagem-moises': imgPentateuco,
  'personagem-elias': imgPersonagemElias,
  'personagem-isaias': imgPersonagemIsaias,
  'personagem-jeremias': imgPersonagemJeremias,
  'personagem-daniel': imgPersonagemDaniel,
  'personagem-saul': imgPersonagemSaul,
  'personagem-davi': imgPersonagemDavi,
  'personagem-salomao': imgPersonagemSalomao,
  'personagem-ezequias': imgPersonagemEzequias,
  'personagem-josias': imgPersonagemJosias,
  'personagem-arao': imgPersonagemArao,
  'personagem-esdras': imgPersonagemEsdras,
  'personagem-caifas': imgPersonagemCaifas,
  'personagem-zacarias-sacerdote': imgPersonagemZacariasSacerdote,
  'personagem-debora': imgPersonagemDebora,
  'personagem-gideao': imgPersonagemGideao,
  'personagem-sansao': imgPersonagemSansao,
  'personagem-samuel': imgPersonagemSamuel,
  'personagem-pedro': imgPersonagemPedro,
  'personagem-joao-apostolo': imgPersonagemJoaoApostolo,
  'personagem-tiago-zebedeu': imgPersonagemTiagoZebedeu,
  'personagem-paulo': imgImperios,
  'personagem-estevao': imgPersonagemEstevao,
  'personagem-barnabe': imgPersonagemBarnabe,
  'personagem-timoteo': imgPersonagemTimoteo,
  'personagem-sara': imgPersonagemSara,
  'personagem-rute': imgPersonagemRute,
  'personagem-ester': imgPersonagemEster,
  'personagem-maria-nazare': imgPersonagemMariaNazare,
  'personagem-maria-madalena': imgPersonagemMariaMadalena,
  'personagem-priscila': imgPersonagemPriscila,
  'personagem-farao-exodo': imgEgito,
  'personagem-nabucodonosor': imgPersonagemNabucodonosor,
  'personagem-ciro': imgPersonagemCiro,
  'personagem-pilatos': imgPersonagemPilatos,
  'personagem-herodes-antipas': imgPersonagemHerodesAntipas,
  'personagem-neemias': imgPersonagemNeemias,
  'personagem-joao-batista': imgEvangelhosAtos,
  'personagem-gamaliel': imgPersonagemGamaliel,
  'personagem-herodes-grande': imgPersonagemHerodesGrande,
  'povo-egipcios': imgPovoEgipcios,
  'povo-assirios': imgPovoAssirios,
  'povo-babilonios': imgPovoBabilonios,
  'povo-persas': imgPovoPersas,
  'povo-gregos': imgPovoGregos,
  'povo-romanos': imgPovoRomanos,
  'povo-cananeus': imgPovoCananeus,
  'povo-filisteus': imgPovoFilisteus,
  'povo-amorreus': imgPovoAmorreus,
  'povo-hititas': imgPovoHititas,
  'povo-moabitas': imgPovoMoabitas,
  'povo-amonitas': imgPovoAmonitas,
  'povo-edomitas': imgPovoEdomitas,
  'povo-midianitas': imgPovoMidianitas,
  'povo-fenicios': imgPovoFenicios,
  'livro-gen': imgLivroGen,
  'livro-exo': imgLivroExo,
  'livro-lev': imgLivroLev,
  'livro-num': imgLivroNum,
  'livro-deu': imgLivroDeu,
  'livro-jos': imgLivroJos,
  'livro-jui': imgLivroJui,
  'livro-rut': imgLivroRut,
  'livro-1sa': imgLivro1sa,
  'livro-2sa': imgLivro2sa,
  'livro-1re': imgLivro1re,
  'livro-2re': imgLivro2re,
  'livro-1cr': imgLivro1cr,
  'livro-2cr': imgLivro2cr,
  'livro-esd': imgLivroEsd,
  'livro-nee': imgLivroNee,
  'livro-est': imgLivroEst,
  'livro-jo': imgLivroJo,
  'livro-sal': imgLivroSal,
  'livro-pro': imgLivroPro,
  'livro-ecl': imgLivroEcl,
  'livro-can': imgLivroCan,
  'livro-isa': imgLivroIsa,
  'livro-jer': imgLivroJer,
  'livro-lam': imgLivroLam,
  'livro-eze': imgLivroEze,
  'livro-dan': imgLivroDan,
  'livro-ose': imgLivroOse,
  'livro-joe': imgLivroJoe,
  'livro-amo': imgLivroAmo,
  'livro-oba': imgLivroOba,
  'livro-jon': imgLivroJon,
  'livro-miq': imgLivroMiq,
  'livro-nau': imgLivroNau,
  'livro-hab': imgLivroHab,
  'livro-sof': imgLivroSof,
  'livro-age': imgLivroAge,
  'livro-zac': imgLivroZac,
  'livro-mal': imgLivroMal,
  'livro-mat': imgLivroMat,
  'livro-mar': imgLivroMar,
  'livro-luc': imgLivroLuc,
  'livro-joa': imgLivroJoa,
  'livro-ato': imgLivroAto,
  'livro-rom': imgLivroRom,
  'livro-1co': imgLivro1co,
  'livro-2co': imgLivro2co,
  'livro-gal': imgLivroGal,
  'livro-efe': imgLivroEfe,
  'livro-fil': imgLivroFil,
  'livro-col': imgLivroCol,
  'livro-1te': imgLivro1te,
  'livro-2te': imgLivro2te,
  'livro-1ti': imgLivro1ti,
  'livro-2ti': imgLivro2ti,
  'livro-tit': imgLivroTit,
  'livro-flm': imgLivroFlm,
  'livro-heb': imgLivroHeb,
  'livro-tia': imgLivroTia,
  'livro-1pe': imgLivro1pe,
  'livro-2pe': imgLivro2pe,
  'livro-1jo': imgLivro1jo,
  'livro-2jo': imgLivro2jo,
  'livro-3jo': imgLivro3jo,
  'livro-jud': imgLivroJud,
  'livro-apo': imgLivroApo,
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
