/**
 * Artes das capas da Biblioteca: 33 obras em domínio público ou
 * licença aberta, conferidas uma a uma na fonte (Wikimedia Commons),
 * com crédito registrado aqui e exibido na página de cada item.
 *
 * Os arquivos são miniaturas leves em public/biblioteca/capas/,
 * servidas como arquivo estático. A capa é composta: arte + título
 * e autor em tipografia do Dalet por cima, via CSS.
 */

export interface BibliotecaArte {
  id: string;
  /** Caminho público da miniatura. */
  arquivo: string;
  tituloObra: string;
  artista: string;
  licenca: string;
  /** Crédito curto exibido no app. */
  credito: string;
  /** Página da fonte onde a licença foi conferida. */
  fonteUrl: string;
}

export const BIBLIOTECA_ARTES: Record<string, BibliotecaArte> = {
  "classicos-da-fe": { id: "classicos-da-fe", arquivo: "/biblioteca/capas/classicos-da-fe.jpg", tituloObra: "O Sermão do Monte", artista: "Gustave Doré", licenca: "Domínio público", credito: "O Sermão do Monte — Gustave Doré (1866). Domínio público, via Wikimedia Commons.", fonteUrl: "https://commons.wikimedia.org/wiki/File%3ADore_Bible_Sermon_on_the_Mount.jpg" },
  "personagens": { id: "personagens", arquivo: "/biblioteca/capas/personagens.jpg", tituloObra: "A prova da fé de Abraão", artista: "Gustave Doré", licenca: "Domínio público", credito: "A prova da fé de Abraão — Gustave Doré (1866). Domínio público, via Wikimedia Commons.", fonteUrl: "https://commons.wikimedia.org/wiki/File%3A016.The_Testing_of_Abraham%27s_Faith.jpg" },
  "povos-e-mundos": { id: "povos-e-mundos", arquivo: "/biblioteca/capas/povos-e-mundos.jpg", tituloObra: "A Torre de Babel", artista: "Pieter Bruegel, o Velho", licenca: "Domínio público", credito: "A Torre de Babel — Pieter Bruegel, o Velho (1563). Domínio público, via Wikimedia Commons.", fonteUrl: "https://commons.wikimedia.org/wiki/File%3ABruegel%2C_Tower_of_Babel_%28Kunsthistorisches_Museum%2C_Vienna%29.jpg" },
  "conheca-cada-livro": { id: "conheca-cada-livro", arquivo: "/biblioteca/capas/conheca-cada-livro.jpg", tituloObra: "Natureza-morta com Bíblia", artista: "Vincent van Gogh", licenca: "Domínio público", credito: "Natureza-morta com Bíblia — Vincent van Gogh (1885). Domínio público, via Wikimedia Commons.", fonteUrl: "https://commons.wikimedia.org/wiki/File%3AStill_Life_with_Bible_-_Stilleven_met_bijbel_-_Vincent_van_Gogh.png" },
  "autor-john-wesley": { id: "autor-john-wesley", arquivo: "/biblioteca/capas/autor-john-wesley.jpg", tituloObra: "Retrato de John Wesley", artista: "George Romney", licenca: "Domínio público", credito: "Retrato de John Wesley — George Romney (c. 1789). Domínio público, via Wikimedia Commons.", fonteUrl: "https://commons.wikimedia.org/wiki/File%3APortrait_of_John_Wesley_%28by_George_Romney%29.jpg" },
  "autor-charles-spurgeon": { id: "autor-charles-spurgeon", arquivo: "/biblioteca/capas/autor-charles-spurgeon.jpg", tituloObra: "Retrato de C. H. Spurgeon", artista: "John Cochran", licenca: "Domínio público", credito: "Retrato de C. H. Spurgeon — John Cochran (c. 1865). Domínio público, via Wikimedia Commons.", fonteUrl: "https://commons.wikimedia.org/wiki/File%3APortrait_of_C._H._Spurgeon_%284673853%29.jpg" },
  "autor-d-l-moody": { id: "autor-d-l-moody", arquivo: "/biblioteca/capas/autor-d-l-moody.jpg", tituloObra: "Retrato de Dwight L. Moody", artista: "J. Sunderland", licenca: "Domínio público", credito: "Retrato de Dwight L. Moody — J. Sunderland (c. 1870). Domínio público, via Wikimedia Commons.", fonteUrl: "https://commons.wikimedia.org/wiki/File%3APortrait_of_Dwight_Lyman_Moody_%284669848%29.jpg" },
  "autor-charles-finney": { id: "autor-charles-finney", arquivo: "/biblioteca/capas/autor-charles-finney.jpg", tituloObra: "Retrato de Charles G. Finney", artista: "H. B. Hall and Sons", licenca: "Domínio público", credito: "Retrato de Charles G. Finney — H. B. Hall and Sons (1876). Domínio público, via Wikimedia Commons.", fonteUrl: "https://commons.wikimedia.org/wiki/File%3ACharles_Grandison_Finney%2C_Father_of_American_Revivalism.jpg" },
  "autor-r-a-torrey": { id: "autor-r-a-torrey", arquivo: "/biblioteca/capas/autor-r-a-torrey.jpg", tituloObra: "R. A. Torrey", artista: "Autor desconhecido (foto antiga)", licenca: "Domínio público", credito: "R. A. Torrey — Autor desconhecido (foto antiga) (início do séc. XX). Domínio público, via Wikimedia Commons.", fonteUrl: "https://commons.wikimedia.org/wiki/File%3ALife_of_R_A_Torrey_%28standing%29.jpg" },
  "autor-andrew-murray": { id: "autor-andrew-murray", arquivo: "/biblioteca/capas/autor-andrew-murray.jpg", tituloObra: "Retrato de Andrew Murray", artista: "Autor desconhecido (foto antiga)", licenca: "Domínio público", credito: "Retrato de Andrew Murray — Autor desconhecido (foto antiga) (c. 1900). Domínio público, via Wikimedia Commons.", fonteUrl: "https://commons.wikimedia.org/wiki/File%3AAndrew_Murray.JPG" },
  "autor-orville-nave": { id: "autor-orville-nave", arquivo: "/biblioteca/capas/autor-orville-nave.jpg", tituloObra: "Capa de Nave's Topical Bible", artista: "Orville J. Nave (obra)", licenca: "Domínio público", credito: "Capa de Nave's Topical Bible — Orville J. Nave (obra) (1905). Domínio público, via Wikimedia Commons.", fonteUrl: "https://commons.wikimedia.org/wiki/File%3ANave%27s_Topical_Bible_1905.jpg" },
  "autor-m-g-easton": { id: "autor-m-g-easton", arquivo: "/biblioteca/capas/autor-m-g-easton.jpg", tituloObra: "Easton's Bible Dictionary", artista: "M. G. Easton (obra)", licenca: "Domínio público", credito: "Easton's Bible Dictionary — M. G. Easton (obra) (1894). Domínio público, via Wikimedia Commons.", fonteUrl: "https://commons.wikimedia.org/wiki/File%3AEaston%27s_Bible_Dictionary_1894.jpg" },
  "personagens-patriarcas": { id: "personagens-patriarcas", arquivo: "/biblioteca/capas/personagens-patriarcas.jpg", tituloObra: "O sonho de Jacó", artista: "Gustave Doré", licenca: "Domínio público", credito: "O sonho de Jacó — Gustave Doré (1866). Domínio público, via Wikimedia Commons.", fonteUrl: "https://commons.wikimedia.org/wiki/File%3A021.Jacob%27s_Dream.jpg" },
  "personagens-profetas": { id: "personagens-profetas", arquivo: "/biblioteca/capas/personagens-profetas.jpg", tituloObra: "O profeta Isaías", artista: "Gustave Doré", licenca: "Domínio público", credito: "O profeta Isaías — Gustave Doré (1866). Domínio público, via Wikimedia Commons.", fonteUrl: "https://commons.wikimedia.org/wiki/File%3A120.The_Prophet_Isaiah.jpg" },
  "personagens-reis": { id: "personagens-reis", arquivo: "/biblioteca/capas/personagens-reis.jpg", tituloObra: "O julgamento de Salomão", artista: "Gustave Doré", licenca: "Domínio público", credito: "O julgamento de Salomão — Gustave Doré (1866). Domínio público, via Wikimedia Commons.", fonteUrl: "https://commons.wikimedia.org/wiki/File%3A084.The_Judgment_of_Solomon.jpg" },
  "personagens-sacerdotes": { id: "personagens-sacerdotes", arquivo: "/biblioteca/capas/personagens-sacerdotes.jpg", tituloObra: "Esdras lê a Lei ao povo", artista: "Gustave Doré", licenca: "Domínio público", credito: "Esdras lê a Lei ao povo — Gustave Doré (1866). Domínio público, via Wikimedia Commons.", fonteUrl: "https://commons.wikimedia.org/wiki/File%3A109.Ezra_Reads_the_Law_to_the_People.jpg" },
  "personagens-juizes": { id: "personagens-juizes", arquivo: "/biblioteca/capas/personagens-juizes.jpg", tituloObra: "Sansão mata o leão", artista: "Gustave Doré", licenca: "Domínio público", credito: "Sansão mata o leão — Gustave Doré (1866). Domínio público, via Wikimedia Commons.", fonteUrl: "https://commons.wikimedia.org/wiki/File%3A060.Samson_Slays_a_Lion.jpg" },
  "personagens-apostolos": { id: "personagens-apostolos", arquivo: "/biblioteca/capas/personagens-apostolos.jpg", tituloObra: "São Paulo", artista: "El Greco", licenca: "Domínio público", credito: "São Paulo — El Greco (c. 1610–1614). Domínio público, via Wikimedia Commons.", fonteUrl: "https://commons.wikimedia.org/wiki/File%3AEl_Greco_-_St._Paul_-_Google_Art_Project.jpg" },
  "personagens-discipulos": { id: "personagens-discipulos", arquivo: "/biblioteca/capas/personagens-discipulos.jpg", tituloObra: "O chamado de Pedro e André", artista: "James Tissot", licenca: "Domínio público", credito: "O chamado de Pedro e André — James Tissot (c. 1886–1894). Domínio público, via Wikimedia Commons.", fonteUrl: "https://commons.wikimedia.org/wiki/File%3ABrooklyn_Museum_-_The_Calling_of_Saint_Peter_and_Saint_Andrew_%28Vocation_de_Saint_Pierre_et_Saint_Andr%C3%A9%29_-_James_Tissot_-_overall.jpg" },
  "personagens-mulheres": { id: "personagens-mulheres", arquivo: "/biblioteca/capas/personagens-mulheres.jpg", tituloObra: "Ester diante do rei", artista: "Gustave Doré", licenca: "Domínio público", credito: "Ester diante do rei — Gustave Doré (1866). Domínio público, via Wikimedia Commons.", fonteUrl: "https://commons.wikimedia.org/wiki/File%3A115.Esther_Before_the_King.jpg" },
  "personagens-governantes-estrangeiros": { id: "personagens-governantes-estrangeiros", arquivo: "/biblioteca/capas/personagens-governantes-estrangeiros.jpg", tituloObra: "Daniel interpreta a escrita na parede (Belsazar)", artista: "Gustave Doré", licenca: "Domínio público", credito: "Daniel interpreta a escrita na parede (Belsazar) — Gustave Doré (1866). Domínio público, via Wikimedia Commons.", fonteUrl: "https://commons.wikimedia.org/wiki/File%3A130.Daniel_Interprets_the_Writing_on_the_Wall.jpg" },
  "personagens-historicos": { id: "personagens-historicos", arquivo: "/biblioteca/capas/personagens-historicos.jpg", tituloObra: "Ciro devolve os utensílios do Templo", artista: "Gustave Doré", licenca: "Domínio público", credito: "Ciro devolve os utensílios do Templo — Gustave Doré (1866). Domínio público, via Wikimedia Commons.", fonteUrl: "https://commons.wikimedia.org/wiki/File%3A104.Cyrus_Restores_the_Vessels_of_the_Temple.jpg" },
  "povos-mesopotamia": { id: "povos-mesopotamia", arquivo: "/biblioteca/capas/povos-mesopotamia.jpg", tituloObra: "Porta de Ishtar (Babilônia), detalhe", artista: "José Luiz (fotografia); Porta de Ishtar, Babilônia", licenca: "CC BY-SA 4.0", credito: "Porta de Ishtar (Babilônia), detalhe — José Luiz (fotografia); Porta de Ishtar, Babilônia (Porta c. 575 a.C.; foto 2017). CC BY-SA 4.0, via Wikimedia Commons.", fonteUrl: "https://commons.wikimedia.org/wiki/File%3ADetail_-_Ishtar_Gate_-_Pergamonmuseum_-_Berlin_-_Germany_2017.jpg" },
  "povos-assirios": { id: "povos-assirios", arquivo: "/biblioteca/capas/povos-assirios.jpg", tituloObra: "Lamassu de Khorsabad (Dur-Sharrukin)", artista: "Luidger (fotografia); palácio de Sargão II", licenca: "CC BY-SA 3.0", credito: "Lamassu do palácio de Sargão II em Khorsabad (Dur-Sharrukin), hoje no Louvre — foto de Luidger (2005), recortada e reduzida para a capa. CC BY-SA 3.0, via Wikimedia Commons.", fonteUrl: "https://commons.wikimedia.org/wiki/File:Human-headed_winged_bull_Khorsabad_facing_-_Louvre_01a.jpg" },
  "povos-egito-nilo": { id: "povos-egito-nilo", arquivo: "/biblioteca/capas/povos-egito-nilo.jpg", tituloObra: "A Grande Esfinge e as pirâmides de Gizé", artista: "David Roberts", licenca: "Domínio público", credito: "A Grande Esfinge e as pirâmides de Gizé — David Roberts (1838). Domínio público, via Wikimedia Commons.", fonteUrl: "https://commons.wikimedia.org/wiki/File%3AThe_Great_Sphinx%2C_Pyramids_of_Gizeh-1839%29_by_David_Roberts%2C_RA.jpg" },
  "povos-levante-canaa": { id: "povos-levante-canaa", arquivo: "/biblioteca/capas/povos-levante-canaa.jpg", tituloObra: "Jerusalém", artista: "David Roberts", licenca: "Domínio público", credito: "Jerusalém — David Roberts (1839). Domínio público, via Wikimedia Commons.", fonteUrl: "https://commons.wikimedia.org/wiki/File%3ADavid_Roberts_%28British%2C_1796-1864%29_-_Jerusalem_-_1927.142_-_Cleveland_Museum_of_Art.jpg" },
  "povos-imperios": { id: "povos-imperios", arquivo: "/biblioteca/capas/povos-imperios.jpg", tituloObra: "O Coliseu de Roma", artista: "Hubert Robert", licenca: "Domínio público", credito: "O Coliseu de Roma — Hubert Robert (1770). Domínio público, via Wikimedia Commons.", fonteUrl: "https://commons.wikimedia.org/wiki/File%3AHubert_Robert-Colis%C3%A9e.jpg" },
  "livros-pentateuco": { id: "livros-pentateuco", arquivo: "/biblioteca/capas/livros-pentateuco.jpg", tituloObra: "A entrega da Lei no monte Sinai", artista: "Gustave Doré", licenca: "Domínio público", credito: "A entrega da Lei no monte Sinai — Gustave Doré (1866). Domínio público, via Wikimedia Commons.", fonteUrl: "https://commons.wikimedia.org/wiki/File%3A038.The_Giving_of_the_Law_on_Mount_Sinai.jpg" },
  "livros-historicos": { id: "livros-historicos", arquivo: "/biblioteca/capas/livros-historicos.jpg", tituloObra: "A queda das muralhas de Jericó", artista: "Gustave Doré", licenca: "Domínio público", credito: "A queda das muralhas de Jericó — Gustave Doré (1866). Domínio público, via Wikimedia Commons.", fonteUrl: "https://commons.wikimedia.org/wiki/File%3A046.The_Walls_of_Jericho_Fall_Down.jpg" },
  "livros-poeticos": { id: "livros-poeticos", arquivo: "/biblioteca/capas/livros-poeticos.jpg", tituloObra: "Saul e Davi (Davi toca harpa)", artista: "Rembrandt van Rijn", licenca: "Domínio público", credito: "Saul e Davi (Davi toca harpa) — Rembrandt van Rijn (c. 1650). Domínio público, via Wikimedia Commons.", fonteUrl: "https://commons.wikimedia.org/wiki/File%3ASaul_and_David_rembrandt.jpg" },
  "livros-profetas": { id: "livros-profetas", arquivo: "/biblioteca/capas/livros-profetas.jpg", tituloObra: "O profeta Ezequiel", artista: "Gustave Doré", licenca: "Domínio público", credito: "O profeta Ezequiel — Gustave Doré (1866). Domínio público, via Wikimedia Commons.", fonteUrl: "https://commons.wikimedia.org/wiki/File%3A126.The_Prophet_Ezekiel.jpg" },
  "livros-evangelhos-atos": { id: "livros-evangelhos-atos", arquivo: "/biblioteca/capas/livros-evangelhos-atos.jpg", tituloObra: "A entrada em Jerusalém (detalhe)", artista: "Giotto di Bondone", licenca: "Domínio público", credito: "A entrada em Jerusalém (detalhe) — Giotto di Bondone (c. 1304–1306). Domínio público, via Wikimedia Commons.", fonteUrl: "https://commons.wikimedia.org/wiki/File%3AGiotto_di_Bondone_-_No._26_Scenes_from_the_Life_of_Christ_-_10._Entry_into_Jerusalem_%28detail%29_-_WGA09207.jpg" },
  "livros-cartas-apocalipse": { id: "livros-cartas-apocalipse", arquivo: "/biblioteca/capas/livros-cartas-apocalipse.jpg", tituloObra: "Os Quatro Cavaleiros do Apocalipse", artista: "Albrecht Dürer", licenca: "Domínio público", credito: "Os Quatro Cavaleiros do Apocalipse — Albrecht Dürer (1497–1498). Domínio público, via Wikimedia Commons.", fonteUrl: "https://commons.wikimedia.org/wiki/File%3ADurer_Revelation_Four_Riders.jpg" },
};

/** Chave do catálogo → id da arte. */
export const ARTE_POR_CHAVE: Record<string, string> = {
  "autor:Andrew Murray": "autor-andrew-murray",
  "autor:Charles G. Finney": "autor-charles-finney",
  "autor:Charles H. Spurgeon": "autor-charles-spurgeon",
  "autor:D. L. Moody": "autor-d-l-moody",
  "autor:John Wesley": "autor-john-wesley",
  "autor:M. G. Easton": "autor-m-g-easton",
  "autor:Orville J. Nave": "autor-orville-nave",
  "autor:R. A. Torrey": "autor-r-a-torrey",
  "colecao:classicos": "classicos-da-fe",
  "colecao:livros": "conheca-cada-livro",
  "colecao:personagens": "personagens",
  "colecao:povos": "povos-e-mundos",
  "colecao:sermoes": "autor-charles-spurgeon",
  // Mackintosh hoje é Gênesis 1–50: a arte do Sinai (tema de
  // Êxodo) não serve de banner nem de capa dessas leituras.
  // Fica a arte genérica de livro, com legenda verdadeira.
  "colecao:mackintosh": "conheca-cada-livro",
  "autor:C. H. Mackintosh": "conheca-cada-livro",
  "livros:cartas-apocalipse": "livros-cartas-apocalipse",
  "livros:evangelhos-atos": "livros-evangelhos-atos",
  "livros:historicos": "livros-historicos",
  "livros:pentateuco": "livros-pentateuco",
  "livros:poeticos": "livros-poeticos",
  "livros:profetas": "livros-profetas",
  "personagens:apostolos": "personagens-apostolos",
  "personagens:discipulos": "personagens-discipulos",
  "personagens:governantes_estrangeiros": "personagens-governantes-estrangeiros",
  "personagens:juizes": "personagens-juizes",
  "personagens:mulheres": "personagens-mulheres",
  "personagens:patriarcas": "personagens-patriarcas",
  "personagens:personagens_historicos": "personagens-historicos",
  "personagens:profetas": "personagens-profetas",
  "personagens:reis": "personagens-reis",
  "personagens:sacerdotes": "personagens-sacerdotes",
  "povos:egito_norte_africa": "povos-egito-nilo",
  "povos:levante_anatolia": "povos-levante-canaa",
  "povos:mediterraneo_greco_romano": "povos-imperios",
  "povos:mesopotamia_iran": "povos-mesopotamia",
  // Assírios têm arte própria: a Porta de Ishtar é babilônica
  // (Nabucodonosor II) e fica com Babilônios; o lamassu é do
  // palácio de Sargão II em Khorsabad (Dur-Sharrukin).
  "povos:assirios": "povos-assirios",
};

export function arteDaChave(chave: string): BibliotecaArte | null {
  const id = ARTE_POR_CHAVE[chave];
  if (id && BIBLIOTECA_ARTES[id]) return BIBLIOTECA_ARTES[id];
  return null;
}

/**
 * Crédito pronto para exibir, com a licença uma vez só: o
 * `credito` registrado já traz a licença ("... Domínio público,
 * via Wikimedia Commons."), então quem exibe não deve acrescentar
 * `licenca` de novo — era a origem do rodapé duplicado
 * ("... (Domínio público)"). Se um crédito futuro não trouxer a
 * licença, ela entra aqui, sem apagar crédito devido.
 */
export function creditoCompleto(arte: BibliotecaArte): string {
  return arte.credito.includes(arte.licenca)
    ? arte.credito
    : `${arte.credito} (${arte.licenca})`;
}
