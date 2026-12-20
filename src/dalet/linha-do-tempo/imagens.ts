/**
 * Capas cinematográficas dos cards da Linha do Tempo.
 *
 * Pedido de Genildo (18 dez 2026): nenhum card repetido e nenhuma
 * imagem de capa repetida — cada um dos 93 eventos tem imagem
 * própria, diferente, combinando com o título/assunto do card,
 * no mesmo gráfico das imagens que ele mandou e das já criadas:
 * pintura digital escura e dourada, sem texto dentro da imagem.
 * As capas de era que já combinavam com um evento ficaram só
 * naquele evento (Abraão, Moisés com as tábuas no Sinai, Gideão
 * com as tochas, Davi, Paulo etc.); as demais foram criadas uma
 * a uma para o assunto do card. A origem das ilustrações fica
 * registrada no CONTINUIDADE.md — na tela, só a imagem e o texto
 * do aplicativo, sem bastidores sobre a imagem.
 *
 * Cada capa tem ponto focal (object-position): rosto de
 * personagem aparece inteiro no card, no celular e na web —
 * diminui a imagem em vez de cortar o rosto.
 *
 * Correção de 19 dez 2026: três capas antigas (patriarcas,
 * monarquia e atos) traziam laterais desfocadas embutidas no
 * arquivo, com a cena nítida em faixa estreita no centro;
 * foram trocadas por imagens deitadas novas (arquivos -v2),
 * com a cena inteira de margem a margem. Os arquivos antigos
 * ficam órfãos no GitHub, remover só se Genildo pedir.
 */
import capaModulo from '../../assets/images/linha-do-tempo/era-capa.webp';
import fundoTempo from '../../assets/images/linha-do-tempo/fundo-tempo.webp';
import img_criacao from '../../assets/images/linha-do-tempo/era-criacao.webp';
import img_queda from '../../assets/images/linha-do-tempo/era-eden.webp';
import img_diluvio from '../../assets/images/linha-do-tempo/evento-diluvio.webp';
import img_babel from '../../assets/images/linha-do-tempo/evento-babel.webp';
import img_chamado_abraao from '../../assets/images/linha-do-tempo/era-patriarcas-v2.webp';
import img_isaque_alianca from '../../assets/images/linha-do-tempo/evento-isaque-alianca.webp';
import img_jaco_israel from '../../assets/images/linha-do-tempo/evento-jaco-israel.webp';
import img_jose_egito from '../../assets/images/linha-do-tempo/evento-jose-egito.webp';
import img_opressao_moises from '../../assets/images/linha-do-tempo/evento-opressao-moises.webp';
import img_pragas_pascoa from '../../assets/images/linha-do-tempo/evento-pragas-pascoa.webp';
import img_mar_vermelho from '../../assets/images/linha-do-tempo/evento-mar-vermelho.webp';
import img_sinai_lei from '../../assets/images/linha-do-tempo/era-exodo.webp';
import img_tabernaculo from '../../assets/images/linha-do-tempo/evento-tabernaculo.webp';
import img_espias_deserto from '../../assets/images/linha-do-tempo/evento-espias-deserto.webp';
import img_morte_moises from '../../assets/images/linha-do-tempo/evento-morte-moises.webp';
import img_jordao_jerico from '../../assets/images/linha-do-tempo/evento-jordao-jerico.webp';
import img_campanhas_josue from '../../assets/images/linha-do-tempo/era-conquista.webp';
import img_divisao_terra from '../../assets/images/linha-do-tempo/evento-divisao-terra.webp';
import img_juiz_otniel from '../../assets/images/linha-do-tempo/evento-juiz-otniel.webp';
import img_juiz_eude from '../../assets/images/linha-do-tempo/evento-juiz-eude.webp';
import img_juiz_debora from '../../assets/images/linha-do-tempo/evento-juiz-debora.webp';
import img_juiz_gideao from '../../assets/images/linha-do-tempo/era-juizes.webp';
import img_juiz_abimeleque from '../../assets/images/linha-do-tempo/evento-juiz-abimeleque.webp';
import img_juizes_menores from '../../assets/images/linha-do-tempo/evento-juizes-menores.webp';
import img_juiz_jefte from '../../assets/images/linha-do-tempo/evento-juiz-jefte.webp';
import img_juiz_sansao from '../../assets/images/linha-do-tempo/evento-sansao.webp';
import img_eli_samuel from '../../assets/images/linha-do-tempo/evento-eli-samuel.webp';
import img_saul_rei from '../../assets/images/linha-do-tempo/evento-saul-rei.webp';
import img_davi_rei from '../../assets/images/linha-do-tempo/era-monarquia-v2.webp';
import img_salomao_templo from '../../assets/images/linha-do-tempo/evento-salomao-templo.webp';
import img_salomao_queda from '../../assets/images/linha-do-tempo/evento-salomao-queda.webp';
import img_divisao_reinos from '../../assets/images/linha-do-tempo/era-reinos.webp';
import img_sisaque_invade from '../../assets/images/linha-do-tempo/evento-sisaque-invade.webp';
import img_acabe_elias from '../../assets/images/linha-do-tempo/evento-acabe-elias.webp';
import img_jehu_revolta from '../../assets/images/linha-do-tempo/evento-jehu-revolta.webp';
import img_queda_samaria from '../../assets/images/linha-do-tempo/evento-queda-samaria.webp';
import img_ezequias_senaqueribe from '../../assets/images/linha-do-tempo/evento-ezequias-senaqueribe.webp';
import img_josias_reforma from '../../assets/images/linha-do-tempo/evento-josias-reforma.webp';
import img_profeta_isaias from '../../assets/images/linha-do-tempo/era-profetas.webp';
import img_profeta_jeremias from '../../assets/images/linha-do-tempo/evento-profeta-jeremias.webp';
import img_profeta_ezequiel from '../../assets/images/linha-do-tempo/evento-profeta-ezequiel.webp';
import img_profeta_daniel from '../../assets/images/linha-do-tempo/evento-profeta-daniel.webp';
import img_profetas_menores_1 from '../../assets/images/linha-do-tempo/evento-profetas-menores-1.webp';
import img_profetas_menores_2 from '../../assets/images/linha-do-tempo/evento-profetas-menores-2.webp';
import img_profetas_menores_3 from '../../assets/images/linha-do-tempo/evento-profetas-menores-3.webp';
import img_deportacao_605 from '../../assets/images/linha-do-tempo/evento-deportacao-605.webp';
import img_deportacao_597 from '../../assets/images/linha-do-tempo/evento-deportacao-597.webp';
import img_queda_jerusalem_586 from '../../assets/images/linha-do-tempo/evento-queda-jerusalem-586.webp';
import img_gedalias_egito from '../../assets/images/linha-do-tempo/evento-gedalias-egito.webp';
import img_vida_exilio from '../../assets/images/linha-do-tempo/era-exilio.webp';
import img_edito_ciro from '../../assets/images/linha-do-tempo/era-retorno.webp';
import img_segundo_templo from '../../assets/images/linha-do-tempo/evento-segundo-templo.webp';
import img_ester_persia from '../../assets/images/linha-do-tempo/evento-ester-persia.webp';
import img_esdras_lei from '../../assets/images/linha-do-tempo/evento-esdras-lei.webp';
import img_neemias_muros from '../../assets/images/linha-do-tempo/evento-neemias-muros.webp';
import img_alexandre from '../../assets/images/linha-do-tempo/era-intertestamentario.webp';
import img_macabeus from '../../assets/images/linha-do-tempo/evento-macabeus.webp';
import img_asmoneus_roma from '../../assets/images/linha-do-tempo/evento-asmoneus-roma.webp';
import img_septuaginta_sinagoga from '../../assets/images/linha-do-tempo/evento-septuaginta-sinagoga.webp';
import img_nascimento_jesus from '../../assets/images/linha-do-tempo/evento-nascimento-jesus.webp';
import img_batismo_jesus from '../../assets/images/linha-do-tempo/evento-batismo-jesus.webp';
import img_ministerio_galileia from '../../assets/images/linha-do-tempo/era-jesus.webp';
import img_confissao_transfiguracao from '../../assets/images/linha-do-tempo/evento-confissao-transfiguracao.webp';
import img_ultima_semana from '../../assets/images/linha-do-tempo/evento-ultima-semana.webp';
import img_ressurreicao from '../../assets/images/linha-do-tempo/evento-ressurreicao.webp';
import img_pentecostes from '../../assets/images/linha-do-tempo/evento-pentecostes.webp';
import img_estevao_saulo from '../../assets/images/linha-do-tempo/evento-estevao-saulo.webp';
import img_cornelio_antioquia from '../../assets/images/linha-do-tempo/evento-cornelio-antioquia.webp';
import img_concilio_jerusalem from '../../assets/images/linha-do-tempo/evento-concilio-jerusalem.webp';
import img_viagens_paulo from '../../assets/images/linha-do-tempo/era-atos-v2.webp';
import img_paulo_roma_70 from '../../assets/images/linha-do-tempo/evento-paulo-roma-70.webp';
import img_pais_perseguicoes from '../../assets/images/linha-do-tempo/era-igreja-antiga.webp';
import img_constantino_niceia from '../../assets/images/linha-do-tempo/evento-constantino-niceia.webp';
import img_queda_roma from '../../assets/images/linha-do-tempo/evento-queda-roma.webp';
import img_expansao_cisma from '../../assets/images/linha-do-tempo/evento-expansao-cisma.webp';
import img_cruzadas_escolastica from '../../assets/images/linha-do-tempo/era-idade-media.webp';
import img_pre_reformadores from '../../assets/images/linha-do-tempo/evento-pre-reformadores.webp';
import img_lutero_1517 from '../../assets/images/linha-do-tempo/era-reforma.webp';
import img_calvino_genebra from '../../assets/images/linha-do-tempo/evento-calvino-genebra.webp';
import img_reforma_inglaterra_anabatistas from '../../assets/images/linha-do-tempo/evento-reforma-inglaterra-anabatistas.webp';
import img_avivamentos from '../../assets/images/linha-do-tempo/evento-avivamentos.webp';
import img_missoes_modernas from '../../assets/images/linha-do-tempo/evento-missoes-modernas.webp';
import img_evangelho_brasil from '../../assets/images/linha-do-tempo/evento-evangelho-brasil.webp';
import img_pentecostal_hoje from '../../assets/images/linha-do-tempo/era-igreja-hoje.webp';
import img_catolicismo_colonial_brasil from '../../assets/images/linha-do-tempo/evento-catolicismo-colonial-brasil.webp';
import img_protestantes_historicos_brasil from '../../assets/images/linha-do-tempo/evento-protestantes-historicos-brasil.webp';
import img_congregacao_crista_brasil from '../../assets/images/linha-do-tempo/evento-congregacao-crista-brasil.webp';
import img_assembleia_deus_belem from '../../assets/images/linha-do-tempo/evento-assembleia-deus-belem.webp';
import img_expansao_pentecostal_brasil from '../../assets/images/linha-do-tempo/evento-expansao-pentecostal-brasil.webp';
import img_segunda_onda_pentecostal from '../../assets/images/linha-do-tempo/evento-segunda-onda-pentecostal.webp';
import img_neopentecostalismo_surge from '../../assets/images/linha-do-tempo/evento-neopentecostalismo-surge.webp';
import img_neopentecostais_midia_expansao from '../../assets/images/linha-do-tempo/evento-neopentecostais-midia-expansao.webp';
import img_pentecostalismo_brasil_hoje from '../../assets/images/linha-do-tempo/evento-pentecostalismo-brasil-hoje.webp';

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

/**
 * Capa de cada era, para referência da era em si. Nenhum card usa
 * a capa da era como reserva: cada evento tem a sua imagem em
 * IMAGEM_POR_EVENTO, sem repetição entre cards.
 */
export const IMAGEM_POR_ERA: Record<string, string> = {
  criacao: img_criacao,
  patriarcas: img_chamado_abraao,
  exodo: img_sinai_lei,
  conquista: img_campanhas_josue,
  juizes: img_juiz_gideao,
  monarquia: img_davi_rei,
  reinos: img_divisao_reinos,
  profetas: img_profeta_isaias,
  exilio: img_vida_exilio,
  retorno: img_edito_ciro,
  intertestamentario: img_alexandre,
  jesus: img_ministerio_galileia,
  atos: img_viagens_paulo,
  'igreja-antiga': img_pais_perseguicoes,
  'idade-media': img_cruzadas_escolastica,
  reforma: img_lutero_1517,
  'igreja-hoje': img_pentecostal_hoje,
};

/** Imagem própria de cada um dos 93 eventos, sem repetição. */
export const IMAGEM_POR_EVENTO: Record<string, string> = {
  criacao: img_criacao,
  queda: img_queda,
  diluvio: img_diluvio,
  babel: img_babel,
  'chamado-abraao': img_chamado_abraao,
  'isaque-alianca': img_isaque_alianca,
  'jaco-israel': img_jaco_israel,
  'jose-egito': img_jose_egito,
  'opressao-moises': img_opressao_moises,
  'pragas-pascoa': img_pragas_pascoa,
  'mar-vermelho': img_mar_vermelho,
  'sinai-lei': img_sinai_lei,
  tabernaculo: img_tabernaculo,
  'espias-deserto': img_espias_deserto,
  'morte-moises': img_morte_moises,
  'jordao-jerico': img_jordao_jerico,
  'campanhas-josue': img_campanhas_josue,
  'divisao-terra': img_divisao_terra,
  'juiz-otniel': img_juiz_otniel,
  'juiz-eude': img_juiz_eude,
  'juiz-debora': img_juiz_debora,
  'juiz-gideao': img_juiz_gideao,
  'juiz-abimeleque': img_juiz_abimeleque,
  'juizes-menores': img_juizes_menores,
  'juiz-jefte': img_juiz_jefte,
  'juiz-sansao': img_juiz_sansao,
  'eli-samuel': img_eli_samuel,
  'saul-rei': img_saul_rei,
  'davi-rei': img_davi_rei,
  'salomao-templo': img_salomao_templo,
  'salomao-queda': img_salomao_queda,
  'divisao-reinos': img_divisao_reinos,
  'sisaque-invade': img_sisaque_invade,
  'acabe-elias': img_acabe_elias,
  'jehu-revolta': img_jehu_revolta,
  'queda-samaria': img_queda_samaria,
  'ezequias-senaqueribe': img_ezequias_senaqueribe,
  'josias-reforma': img_josias_reforma,
  'profeta-isaias': img_profeta_isaias,
  'profeta-jeremias': img_profeta_jeremias,
  'profeta-ezequiel': img_profeta_ezequiel,
  'profeta-daniel': img_profeta_daniel,
  'profetas-menores-1': img_profetas_menores_1,
  'profetas-menores-2': img_profetas_menores_2,
  'profetas-menores-3': img_profetas_menores_3,
  'deportacao-605': img_deportacao_605,
  'deportacao-597': img_deportacao_597,
  'queda-jerusalem-586': img_queda_jerusalem_586,
  'gedalias-egito': img_gedalias_egito,
  'vida-exilio': img_vida_exilio,
  'edito-ciro': img_edito_ciro,
  'segundo-templo': img_segundo_templo,
  'ester-persia': img_ester_persia,
  'esdras-lei': img_esdras_lei,
  'neemias-muros': img_neemias_muros,
  alexandre: img_alexandre,
  macabeus: img_macabeus,
  'asmoneus-roma': img_asmoneus_roma,
  'septuaginta-sinagoga': img_septuaginta_sinagoga,
  'nascimento-jesus': img_nascimento_jesus,
  'batismo-jesus': img_batismo_jesus,
  'ministerio-galileia': img_ministerio_galileia,
  'confissao-transfiguracao': img_confissao_transfiguracao,
  'ultima-semana': img_ultima_semana,
  ressurreicao: img_ressurreicao,
  pentecostes: img_pentecostes,
  'estevao-saulo': img_estevao_saulo,
  'cornelio-antioquia': img_cornelio_antioquia,
  'concilio-jerusalem': img_concilio_jerusalem,
  'viagens-paulo': img_viagens_paulo,
  'paulo-roma-70': img_paulo_roma_70,
  'pais-perseguicoes': img_pais_perseguicoes,
  'constantino-niceia': img_constantino_niceia,
  'queda-roma': img_queda_roma,
  'expansao-cisma': img_expansao_cisma,
  'cruzadas-escolastica': img_cruzadas_escolastica,
  'pre-reformadores': img_pre_reformadores,
  'lutero-1517': img_lutero_1517,
  'calvino-genebra': img_calvino_genebra,
  'reforma-inglaterra-anabatistas': img_reforma_inglaterra_anabatistas,
  avivamentos: img_avivamentos,
  'missoes-modernas': img_missoes_modernas,
  'evangelho-brasil': img_evangelho_brasil,
  'catolicismo-colonial-brasil': img_catolicismo_colonial_brasil,
  'protestantes-historicos-brasil': img_protestantes_historicos_brasil,
  'congregacao-crista-brasil': img_congregacao_crista_brasil,
  'assembleia-deus-belem': img_assembleia_deus_belem,
  'expansao-pentecostal-brasil': img_expansao_pentecostal_brasil,
  'segunda-onda-pentecostal': img_segunda_onda_pentecostal,
  'neopentecostalismo-surge': img_neopentecostalismo_surge,
  'neopentecostais-midia-expansao': img_neopentecostais_midia_expansao,
  'pentecostalismo-brasil-hoje': img_pentecostalismo_brasil_hoje,
  'pentecostal-hoje': img_pentecostal_hoje,
};

/**
 * Ponto focal de cada capa (object-position). Rosto de personagem
 * fica no terço superior: o enquadramento ancora ali e nunca corta
 * olhos/testa, em qualquer largura de card. Capas novas em 16:9
 * usam o centro, com folga acima da cabeça já na composição.
 */
export const FOCO_POR_ERA: Record<string, string> = {
  criacao: '50% 38%',
  patriarcas: '18% 30%',
  exodo: '50% 12%',
  conquista: '42% 42%',
  juizes: '30% 30%',
  monarquia: '18% 30%',
  reinos: '50% 45%',
  profetas: '38% 38%',
  exilio: '50% 42%',
  retorno: '50% 45%',
  intertestamentario: '50% 40%',
  jesus: '72% 42%',
  atos: '18% 30%',
  'igreja-antiga': '50% 35%',
  'idade-media': '50% 40%',
  reforma: '35% 40%',
  'igreja-hoje': '50% 42%',
};

export const FOCO_POR_EVENTO: Record<string, string> = {
  criacao: '50% 38%',
  queda: '50% 35%',
  diluvio: '50% 45%',
  babel: '50% 40%',
  'chamado-abraao': '18% 30%',
  'mar-vermelho': '50% 42%',
  'sinai-lei': '50% 12%',
  'jordao-jerico': '50% 45%',
  'campanhas-josue': '42% 42%',
  'juiz-gideao': '30% 30%',
  'juiz-sansao': '50% 22%',
  'davi-rei': '18% 30%',
  'divisao-reinos': '50% 45%',
  'profeta-isaias': '38% 38%',
  'vida-exilio': '50% 42%',
  'edito-ciro': '50% 45%',
  alexandre: '50% 40%',
  'nascimento-jesus': '50% 42%',
  'ministerio-galileia': '72% 42%',
  'ultima-semana': '50% 40%',
  pentecostes: '50% 38%',
  'viagens-paulo': '18% 30%',
  'pais-perseguicoes': '50% 35%',
  'cruzadas-escolastica': '50% 40%',
  'lutero-1517': '35% 40%',
  'pentecostal-hoje': '50% 42%',
};

export function imagemDoEvento(evento: { id: string; eraId: string }): string {
  return IMAGEM_POR_EVENTO[evento.id] ?? CAPA_MODULO;
}

export function focoDoEvento(evento: { id: string; eraId: string }): string {
  return FOCO_POR_EVENTO[evento.id] ?? '50% 40%';
}
