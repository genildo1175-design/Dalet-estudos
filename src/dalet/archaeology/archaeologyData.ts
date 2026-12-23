import type { ArchaeologyArtifactRecord } from './contracts';

/** Fase 2: entidades geográficas, reexportadas para a busca universal
 *  sem criar import novo entre features (cerca de fronteiras). */
export { ARCHAEOLOGY_GEOGRAPHY } from './geographyData';
export { ARCHAEOLOGY_MATERIAL } from './materialData';
export { ARCHAEOLOGY_CONTEXT } from './contextData';

/**
 * Catálogo verificado de descobertas arqueológicas reais ligadas ao Antigo Oriente Próximo
 * e ao mundo greco-romano do Novo Testamento.
 */
export const ARCHAEOLOGY_CATALOG: ArchaeologyArtifactRecord[] = [
  {
    id: 'merneptah-stele',
    catalogCode: 'ARQ-01',
    title: 'Estela de Merneptah (Estela de Israel)',
    originalOrTechnicalName: 'Cairo CG 34025 · Granito negro',
    category: 'monumento',
    categoryLabel: 'Monumento / Inscrição',
    testament: 'AT',
    regions: ['Egito', 'Israel'],
    datingLabel: 'c. 1208 a.C. (Ano 5 do faraó Merneptah)',
    datingYearSort: -1208,
    periodLabel: 'Idade do Bronze Tardio II / Transição Ferro I',
    discoveryLocation: 'Templo funerário de Merneptah em Tebas (Luxor, Egito)',
    museumOrInstitution: 'Museu Egípcio do Cairo, Egito',
    imageCaption:
      'Representação esquemática de estela real egípcia em granito com determinativo de povo (linha 27).',
    imageCredit: { status: 'sem-foto' },
    evidenceMarker: 'bem-documentado',
    evidenceLimits: 'A estela atesta o nome Israel no fim do século XIII a.C.; não descreve o Êxodo nem confirma a narrativa bíblica dos acontecimentos.',
    materialAndDimensions: 'Granito preto reaproveitado · 318 × 163 × 32 cm',
    description:
      'Estela comemorativa das campanhas do faraó Merneptah na Líbia e em Canaã. A antepenúltima linha contém a mais antiga menção extrabíblica conhecida ao nome "Israel" (ysrỉꜣr), grafado com o determinativo hieroglífico de grupo étnico ou povo seminômade, em contraste com cidades-Estado fortificadas.',
    relationDegree: 'contextual',
    relationDegreeSummary:
      'Contextual histórico: confirma a presença de um grupo denominado Israel em Canaã por volta do final do século XIII a.C.',
    archaeologicalEvidence:
      'Inscrição hieroglífica intacta datada do reinado de Merneptah (XIX Dinastia) mencionando "Israel está desolado; sua semente não existe mais" entre topônimos de Canaã (Ascaliom, Gezer, Jenoam).',
    academicHypothesis:
      'Pesquisadores debatem se o determinativo de "povo" indica uma sociedade tribal ainda sem centro urbano próprio ou um grupo já sedentarizado nas terras altas antes da formação da monarquia.',
    religiousInterpretation:
      'Leituras confessionais frequentemente relacionam a cronologia da estela à datação do Êxodo no século XIII a.C., embora a inscrição não mencione o Êxodo nem Moisés.',
    biblicalReferences: [
      {
        bookId: 'jos',
        bookName: 'Josué',
        chapter: 10,
        verse: 33,
        note: 'Menção a cidades cananeias como Gezer no período inicial em Canaã',
      },
      {
        bookId: 'jdg',
        bookName: 'Juízes',
        chapter: 5,
        verse: 11,
        note: 'Contexto tribal de Israel nas terras altas de Canaã',
      },
    ],
    scientificReferences: [
      'Kitchen, K. A. "The Victories of Merenptah, and the Nature of their Record." JSOT 28.3 (2004).',
      'Hasel, M. G. "Israel in the Merneptah Stela." BASOR 296 (1994): 45–61.',
      'Museu Egípcio do Cairo · Registro CG 34025.',
    ],
  },
  {
    id: 'tel-dan-stele',
    catalogCode: 'ARQ-02',
    title: 'Estela de Tel Dã',
    originalOrTechnicalName: 'Fragmentos A, B1 e B2 · Aramaico antigo',
    category: 'inscricao',
    categoryLabel: 'Inscrição Antiga',
    testament: 'AT',
    regions: ['Israel', 'Judá'],
    datingLabel: 'c. 840–800 a.C. (Século IX a.C.)',
    datingYearSort: -825,
    periodLabel: 'Idade do Ferro II · Monarquia Dividida',
    discoveryLocation: 'Tel Dan (Laís), norte de Israel (escavação de Avraham Biran, 1993–1994)',
    museumOrInstitution: 'Museu de Israel, Jerusalém',
    imageCaption:
      'Estela de Tel Dã em exposição no Israel Museum, Jerusalém.',
    imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/40/JRSLM_300116_Tel_Dan_Stele_01.jpg/960px-JRSLM_300116_Tel_Dan_Stele_01.jpg?utm_source=commons.wikimedia.org&utm_campaign=index&utm_content=thumbnail&_=20160224084511',
    imageCredit: {
      status: 'licenciada',
      titulo: 'JRSLM 300116 Tel Dan Stele 01',
      autor: 'Oren Rozen',
      instituicao: 'Israel Museum, Jerusalém (objeto); Wikimedia Commons (fotografia)',
      licenca: 'CC BY-SA 4.0',
      fonteUrl: 'https://commons.wikimedia.org/wiki/File:JRSLM_300116_Tel_Dan_Stele_01.jpg',
      acessadoEm: '22 dez 2026',
      alteracao: 'Miniatura da Wikimedia Commons, sem corte próprio do Dalet',
    },
    evidenceMarker: 'bem-documentado',
    evidenceLimits: 'A leitura "casa de Davi" é amplamente aceita, mas o fragmento não prova por si só os relatos dos livros de Samuel e Reis.',
    materialAndDimensions: 'Basalto vulcânico esculpido · Fragmento A: 32 × 22 cm',
    description:
      'Inscrição triunfal fragmentária atribuída geralmente a Hazael, rei de Arã-Damasco, celebrando vitórias militares sobre os reis de Israel e da "Casa de Davi" (bytdwd, linha 9). É a primeira referência epigráfica reconhecida amplamente ao nome dinástico de Davi fora do texto bíblico.',
    relationDegree: 'direto',
    relationDegreeSummary:
      'Direto dinástico: atesta a existência histórica da dinastia davídica ("Casa de Davi") no século IX a.C.',
    archaeologicalEvidence:
      'Três fragmentos de basalto encontrados em reutilização secundária no pavimento da porta da cidade de Tel Dan, contendo 13 linhas em aramaico antigo com as expressões "mlk yśrʾl" e "bytdwd".',
    academicHypothesis:
      'A maioria dos epigrafistas (Biran, Naveh, Lemaire) identifica o autor como Hazael de Damasco referindo-se a Jorão de Israel e Acazias de Judá (2Rs 8–9), embora haja debates pontuais sobre a junção exata dos fragmentos A e B.',
    religiousInterpretation:
      'Confirma a historicidade da dinastia de Davi, mas não constitui prova arqueológica direta de todos os relatos individuais dos livros de Samuel sobre Davi.',
    biblicalReferences: [
      {
        bookId: '2sa',
        bookName: '2 Samuel',
        chapter: 7,
        verse: 16,
        note: 'Promessa dinástica referente à "casa de Davi"',
      },
      {
        bookId: '2ki',
        bookName: '2 Reis',
        chapter: 8,
        verse: 28,
        note: 'Confronto entre Jorão, Acazias e Hazael de Arã',
      },
    ],
    scientificReferences: [
      'Biran, A. & Naveh, J. "An Aramaic Stele Fragment from Tel Dan." IEJ 43 (1993): 81–98.',
      'Biran, A. & Naveh, J. "The Tel Dan Inscription: A New Fragment." IEJ 45 (1995): 1–18.',
      'Museu de Israel · Acervo de Arqueologia da Idade do Ferro.',
    ],
  },
  {
    id: 'mesha-stele',
    catalogCode: 'ARQ-03',
    title: 'Estela de Mesha (Pedra Moabita)',
    originalOrTechnicalName: 'Louvre AO 5066 · Língua moabita',
    category: 'inscricao',
    categoryLabel: 'Inscrição Antiga',
    testament: 'AT',
    regions: ['Israel'],
    datingLabel: 'c. 840 a.C.',
    datingYearSort: -840,
    periodLabel: 'Idade do Ferro II',
    discoveryLocation: 'Dhiban (antiga Dibom), Jordânia (1868)',
    museumOrInstitution: 'Museu do Louvre, Paris',
    imageCaption:
      'Placa esquemática de estela moabita em basalto com 34 linhas em escrita semítica noroeste.',
    imageCredit: { status: 'sem-foto' },
    evidenceMarker: 'bem-documentado',
    evidenceLimits: 'É a versão moabita dos fatos: confirma nomes e conflitos, sem ser relato neutro nem prova de cada detalhe bíblico.',
    materialAndDimensions: 'Basalto negro · 124 × 71 cm · 34 linhas',
    description:
      'Monumento erguido pelo rei Mesha de Moabe comemorando sua rebelião bem-sucedida contra o domínio do Reino de Israel após a morte de Acabe. Menciona o rei Onri de Israel, a tribo de Gade e o nome divino YHWH (linha 18).',
    relationDegree: 'direto',
    relationDegreeSummary:
      'Direto histórico: relata, sob a perspectiva moabita, o mesmo conflito geopolítico descrito em 2 Reis 3.',
    archaeologicalEvidence:
      'Estela de basalto preservada com moldes originais feitos antes da fratura de 1869, atestando os nomes "Omri, rei de Israel", "Casa de Israel" e o tetragrama YHWH.',
    academicHypothesis:
      'Historiadores comparam a narrativa triunfal de Mesha com o relato de 2 Reis 3 para reconstruir a cronologia da rebelião moabita e a eventual leitura "bt dwd" na linha 31 (reconstrução debatida por Lemaire vs. Na\'aman).',
    religiousInterpretation:
      'Mostra como reinos vizinhos interpretavam vitórias e derrotas militares através de suas divindades nacionais (Quemós vs. YHWH), iluminando a teologia da história no Oriente Antigo.',
    biblicalReferences: [
      {
        bookId: '2ki',
        bookName: '2 Reis',
        chapter: 3,
        verse: 4,
        note: 'Tributo de Mesha, rei de Moabe, e sua rebelião contra Israel',
      },
      {
        bookId: '1ki',
        bookName: '1 Reis',
        chapter: 16,
        verse: 23,
        note: 'Reinado de Onri em Israel',
      },
    ],
    scientificReferences: [
      'Dearman, A. (ed.). Studies in the Mesha Inscription and Moab. Atlanta: Scholars Press, 1989.',
      'Lemaire, A. "House of David Restored in Moabite Inscription." BAR 20.3 (1994).',
      'Musée du Louvre · Département des Antiquités Orientales, AO 5066.',
    ],
  },
  {
    id: 'black-obelisk-shalmaneser',
    catalogCode: 'ARQ-04',
    title: 'Obelisco Negro de Salmaneser III',
    originalOrTechnicalName: 'British Museum ME 118885 · Calcário preto',
    category: 'monumento',
    categoryLabel: 'Monumento',
    testament: 'AT',
    regions: ['Assíria', 'Israel'],
    datingLabel: 'c. 825 a.C. (campanha de 841 a.C.)',
    datingYearSort: -825,
    periodLabel: 'Império Neoassírio · Idade do Ferro II',
    discoveryLocation: 'Nimrud (antiga Calá), norte do Iraque (Austen Henry Layard, 1846)',
    museumOrInstitution: 'British Museum, Londres',
    imageCaption:
      'Esquema museológico do segundo registro do obelisco mostrando a prostração de Jeú diante de Salmaneser III.',
    imageCredit: { status: 'sem-foto' },
    evidenceMarker: 'identificacao-provavel',
    evidenceLimits: 'A identificação da figura com Jeú é provável e debatida; o relevo é propaganda real assíria, não retrato fiel.',
    materialAndDimensions: 'Calcário escuro (alabastro negro) · 197,8 × 45 cm',
    description:
      'Obelisco com vinte relevos e epígrafe em cuneiforme acádio enumerando as campanhas de Salmaneser III. O segundo registro retrata visualmente um emissário israelita — ou o próprio rei Jeú ("Ia-ú-a, filho de Onri") — prostrando-se e entregando prata, ouro e vasos ao monarca assírio.',
    relationDegree: 'direto',
    relationDegreeSummary:
      'Direto cronológico e iconográfico: única representação visual contemporânea conhecida de um monarca israelita.',
    archaeologicalEvidence:
      'Relevo preservado e legenda cuneiforme identificando "Tributo de Jeú, filho de Onri: recebi dele prata, ouro, uma bacia de ouro, um vaso de ouro...".',
    academicHypothesis:
      'Os assírios designam Jeú como "filho de Onri" (Bit-Humri) no sentido geopolítico de "sucessor no reino fundado por Onri", mesmo tendo Jeú exterminado a dinastia omrida segundo 2 Reis 9–10.',
    religiousInterpretation:
      'A inscrição não integra o texto bíblico de 2 Reis 10, mas contextualiza as pressões geopolíticas assírias que moldaram os oráculos proféticos do século VIII a.C.',
    biblicalReferences: [
      {
        bookId: '2ki',
        bookName: '2 Reis',
        chapter: 9,
        verse: 13,
        note: 'Ascensão de Jeú ao trono de Israel (c. 841 a.C.)',
      },
      {
        bookId: 'hos',
        bookName: 'Oseias',
        chapter: 1,
        verse: 4,
        note: 'Referência profética à casa de Jeú',
      },
    ],
    scientificReferences: [
      'Grayson, A. K. Assyrian Rulers of the Early First Millennium BC II (RIMA 3). Toronto, 1996.',
      'British Museum Collection Online · Asset ME 118885.',
    ],
  },
  {
    id: 'sennacherib-prism',
    catalogCode: 'ARQ-05',
    title: 'Prisma de Senaqueribe (Prisma Taylor)',
    originalOrTechnicalName: 'British Museum ME 91032 · Terracota hexagonal',
    category: 'inscricao',
    categoryLabel: 'Inscrição Antiga',
    testament: 'AT',
    regions: ['Assíria', 'Judá'],
    datingLabel: '691 a.C. (campanha de 701 a.C.)',
    datingYearSort: -691,
    periodLabel: 'Império Neoassírio · Reinado de Ezequias',
    discoveryLocation: 'Nínive (Kuyunjik, Iraque) · Adquirido por R. Taylor em 1830',
    museumOrInstitution: 'British Museum, Londres (exemplares irmãos em Chicago e Jerusalém)',
    imageCaption:
      'Esquema hexagonal de prisma cuneiforme narrando o cerco a Jerusalém em 701 a.C.',
    imageCredit: { status: 'sem-foto' },
    evidenceMarker: 'bem-documentado',
    evidenceLimits: 'É o relato oficial assírio da campanha; silencia sobre o desfecho em Jerusalém e não confirma a explicação bíblica do livramento.',
    materialAndDimensions: 'Argila cozida hexagonal · 38 cm de altura · 6 colunas acádias',
    description:
      'Anais reais do rei assírio Senaqueribe descrevendo sua terceira campanha militar contra o Levante em 701 a.C. Relata a tomada de 46 cidades fortificadas de Judá e o bloqueio de "Ezequias, o judeu", mantido "como um pássaro na gaiola dentro de Jerusalém, sua cidade real".',
    relationDegree: 'direto',
    relationDegreeSummary:
      'Direto histórico: registra a invasão assíria de Judá em 701 a.C. sob a perspectiva imperial assíria.',
    archaeologicalEvidence:
      'Texto cuneiforme íntegro confirmando o nome do rei Ezequias (Ha-za-qi-a-ú), o cerco a Jerusalém, o pagamento de tributo (30 talentos de ouro e 800 de prata) e a ausência de conquista da capital.',
    academicHypothesis:
      'Historiadores analisam as convergências e tensões entre o pagamento de tributo registrado tanto em 2 Reis 18:14–16 quanto no prisma assírio e o recuo final de Senaqueribe sem tomar Jerusalém.',
    religiousInterpretation:
      'A preservação milagrosa de Jerusalém é atribuída em 2 Reis 19 e Isaías 37 à intervenção divina, enquanto o registro assírio descreve o resultado em termos puramente tributários.',
    biblicalReferences: [
      {
        bookId: '2ki',
        bookName: '2 Reis',
        chapter: 18,
        verse: 13,
        note: 'Invasão de Senaqueribe contra as cidades fortificadas de Judá',
      },
      {
        bookId: 'isa',
        bookName: 'Isaías',
        chapter: 36,
        verse: 1,
        note: 'Narrativa paralela do cerco assírio a Jerusalém',
      },
    ],
    scientificReferences: [
      'Luckenbill, D. D. The Annals of Sennacherib. Oriental Institute Publications 2. Chicago, 1924.',
      'Grabbe, L. L. (ed.). "Like a Bird in a Cage": The Invasion of Sennacherib in 701 BCE. Sheffield, 2003.',
    ],
  },
  {
    id: 'siloam-inscription',
    catalogCode: 'ARQ-06',
    title: 'Inscrição do Túnel de Siloé',
    originalOrTechnicalName: 'Istambul Nº 2828 · Paleo-hebraico',
    category: 'inscricao',
    categoryLabel: 'Inscrição Antiga',
    testament: 'AT',
    regions: ['Judá'],
    datingLabel: 'c. 701 a.C. (datação paleográfica e hidrogeológica)',
    datingYearSort: -701,
    periodLabel: 'Idade do Ferro II · Fim do Século VIII a.C.',
    discoveryLocation: 'Túnel de Siloé (Cidade de Davi, Jerusalém), 1880',
    museumOrInstitution: 'Museus Arqueológicos de Istambul, Turquia',
    imageCaption:
      'Painel paleográfico esquemático das 6 linhas em hebraico antigo gravadas na rocha calcária do túnel.',
    imageCredit: { status: 'sem-foto' },
    evidenceMarker: 'bem-documentado',
    evidenceLimits: 'A inscrição não nomeia Ezequias; a ligação com a obra dele é inferência histórica bem fundamentada, não assinatura do rei.',
    materialAndDimensions: 'Calcário entalhado · 50 × 66 cm · 6 linhas em paleo-hebraico',
    description:
      'Inscrição gravada na parede interna do túnel de 533 metros que conduz as águas da fonte de Giom até o reservatório de Siloé, comemorando o momento em que duas equipes de escavadores vindas de direções opostas ouviram o som dos golpes e se encontraram rocha adentro.',
    relationDegree: 'direto',
    relationDegreeSummary:
      'Direto de engenharia urbana: corresponde às obras hidráulicas de Jerusalém atribuídas a Ezequias antes do cerco assírio.',
    archaeologicalEvidence:
      'Inscrição monumental em hebraico clássico da Idade do Ferro II associada ao túnel escavado na rocha, cuja argamassa e estalagmites forneceram datações radiocarbônicas compatíveis com c. 700 a.C.',
    academicHypothesis:
      'Embora a inscrição não cite o nome de nenhum rei, a convergência entre paleografia, radiometria (Frumkin et al., Nature 2003) e 2 Reis 20:20 levou à ampla atribuição ao reinado de Ezequias.',
    religiousInterpretation:
      'Ilustra o preparo defensivo de Jerusalém narrado em 2 Crônicas 32, onde a fé em Deus convive com medidas de engenharia militar e abastecimento de água.',
    biblicalReferences: [
      {
        bookId: '2ki',
        bookName: '2 Reis',
        chapter: 20,
        verse: 20,
        note: 'Obra de Ezequias ao construir o açude e o aqueduto para a cidade',
      },
      {
        bookId: '2ch',
        bookName: '2 Crônicas',
        chapter: 32,
        verse: 30,
        note: 'Desvio das águas da fonte superior de Giom para o lado ocidental',
      },
    ],
    scientificReferences: [
      'Frumkin, A., Shimron, A. & Rosenbaum, J. "Radiometric Dating of the Siloam Tunnel, Jerusalem." Nature 425 (2003): 169–171.',
      'Renz, J. Handbuch der althebräischen Epigraphik I. Darmstadt, 1995.',
    ],
  },
  {
    id: 'lachish-ostraca',
    catalogCode: 'ARQ-07',
    title: 'Óstracos de Laquis (Cartas de Laquis)',
    originalOrTechnicalName: 'Cartas I–XXI · Tinta ferrogálica sobre cerâmica',
    category: 'ceramica',
    categoryLabel: 'Cerâmica / Epigrafia',
    testament: 'AT',
    regions: ['Judá', 'Babilônia'],
    datingLabel: 'c. 588–586 a.C.',
    datingYearSort: -587,
    periodLabel: 'Fim do Reino de Judá · Campanha Babilônica',
    discoveryLocation: 'Tel Lachish (Tell ed-Duweir), Judeia (J. L. Starkey, 1935–1938)',
    museumOrInstitution: 'British Museum (Londres) e Museu de Israel (Jerusalém)',
    imageCaption:
      'Fotografia museológica ilustrativa de fragmento cerâmico (óstraco) com escrita paleo-hebraica a tinta da Idade do Ferro.',
    imageCredit: { status: 'sem-foto' },
    evidenceMarker: 'bem-documentado',
    evidenceLimits: 'As cartas mostram o clima dos últimos dias de Judá; leituras de trechos danificados seguem debatidas linha a linha.',
    materialAndDimensions: 'Fragmentos de jarros cerâmicos da Sefelá · tinta à base de carbono/ferro',
    description:
      'Conjunto de cacos de cerâmica escritos em hebraico antigo encontrados na camada de destruição incendiada de Laquis. As mensagens tratam de comunicações militares urgentes entre postos avançados e o comandante Yaosh, mencionando o apagamento dos sinais de fogo de Azeca.',
    relationDegree: 'direto',
    relationDegreeSummary:
      'Direto estratigráfico e textual: documenta os últimos dias antes da queda de Laquis e Jerusalém mencionadas em Jeremias 34:7.',
    archaeologicalEvidence:
      'Camada de destruição (Estrato II de Laquis) com óstracos preservando o uso corrente do nome YHWH em saudações militares e a menção expressa às cidades de Laquis e Azeca (Carta IV).',
    academicHypothesis:
      'A Carta III alude a um "profeta" anônimo advertindo contra o enfraquecimento militar; estudiosos discutem se o perfil reflete tensão análoga à vivida por Jeremias ou Uriah (Jr 26), sem permitir identificar um indivíduo específico.',
    religiousInterpretation:
      'Serve como testemunho dramático do colapso militar descrito pelos profetas pré-exílicos como juízo histórico sobre Judá.',
    biblicalReferences: [
      {
        bookId: 'jer',
        bookName: 'Jeremias',
        chapter: 34,
        verse: 7,
        note: 'Laquis e Azeca como últimas cidades fortificadas restantes de Judá',
      },
      {
        bookId: 'jer',
        bookName: 'Jeremias',
        chapter: 38,
        verse: 4,
        note: 'Acusação de enfraquecer as mãos dos combatentes durante o cerco',
      },
    ],
    scientificReferences: [
      'Torczyner, H. Lachish I: The Lachish Letters. Oxford University Press, 1938.',
      'Ussishkin, D. The Renewed Archaeological Excavations at Lachish. Tel Aviv, 2004.',
    ],
  },
  {
    id: 'jehoiachin-rations-tablets',
    catalogCode: 'ARQ-08',
    title: 'Tabuinhas de Ração do Rei Joaquim',
    originalOrTechnicalName: 'Babylon 28122, 28178 · Cuneiforme neobabilônico',
    category: 'inscricao',
    categoryLabel: 'Inscrição / Arquivo Real',
    testament: 'AT',
    regions: ['Babilônia', 'Judá'],
    datingLabel: '592 a.C. (Ano 13 de Nabucodonosor II)',
    datingYearSort: -592,
    periodLabel: 'Exílio Babilônico',
    discoveryLocation: 'Edifício abobadado próximo ao Portão de Ishtar, Babilônia (R. Koldewey)',
    museumOrInstitution: 'Vorderasiatisches Museum (Pergamonmuseum), Berlim',
    imageCaption:
      'Esquema de tabuinha administrativa babilônica em argila listando rações de óleo de gergelim para cativos reais.',
    imageCredit: { status: 'sem-foto' },
    evidenceMarker: 'bem-documentado',
    evidenceLimits: 'Atestam Joaquim e sua casa em Babilônia recebendo rações; não relatam o exílio inteiro nem as condições de todos os deportados.',
    materialAndDimensions: 'Tabuinhas de argila crua/cozida · registro administrativo oficial',
    description:
      'Registros contábeis dos armazéns palacianos da Babilônia que enumeram entregas mensais de óleo para estrangeiros ilustres mantidos na corte. Quatro tabuinhas mencionam expressamente "Ya’u-kînu, rei da terra de Yahudu" (Joaquim, rei de Judá) e seus cinco filhos.',
    relationDegree: 'direto',
    relationDegreeSummary:
      'Direto prosopográfico: confirma a permanência e o sustento do rei Joaquim exilado na corte da Babilônia.',
    archaeologicalEvidence:
      'Documentação administrativa datada de 592 a.C. proveniente das escavações oficiais de Babilônia registrando o título real de Joaquim ainda em exílio.',
    academicHypothesis:
      'Estudiosos observam que o documento de 592 a.C. reflete a fase inicial da prisão/custódia real, antecedendo em três décadas a libertação honorífica concedida por Evil-Merodaque em 561 a.C. (2Rs 25:27).',
    religiousInterpretation:
      'Para a teologia pós-exílica, a sobrevivência da casa real na Babilônia mantinha aberta a esperança messiânica associada à descendência de Davi.',
    biblicalReferences: [
      {
        bookId: '2ki',
        bookName: '2 Reis',
        chapter: 24,
        verse: 15,
        note: 'Deportação de Joaquim para a Babilônia em 597 a.C.',
      },
      {
        bookId: '2ki',
        bookName: '2 Reis',
        chapter: 25,
        verse: 27,
        note: 'Sustento contínuo concedido ao rei Joaquim na corte babilônica',
      },
    ],
    scientificReferences: [
      'Weidner, E. F. "Jojachin, König von Juda, in babylonischen Keilschrifttexten." Mélanges syriens offerts à M. René Dussaud II (1939): 923–935.',
      'Alstola, T. Judeans in Babylonia: A Study of Deportees in the Sixth and Fifth Centuries BCE. Brill, 2020.',
    ],
  },
  {
    id: 'cyrus-cylinder',
    catalogCode: 'ARQ-09',
    title: 'Cilindro de Ciro',
    originalOrTechnicalName: 'British Museum ME 90920 · Argila em forma de barril',
    category: 'objeto',
    categoryLabel: 'Objeto / Inscrição Imperial',
    testament: 'AT',
    regions: ['Pérsia', 'Babilônia', 'Judá'],
    datingLabel: '539 a.C.',
    datingYearSort: -539,
    periodLabel: 'Início do Império Aquemênida (Pérsia)',
    discoveryLocation: 'Templo de Esagila, Babilônia, Iraque (Hormuzd Rassam, 1879)',
    museumOrInstitution: 'British Museum, Londres',
    imageCaption:
      'Cilindro de Ciro no British Museum, Londres.',
    imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/76/Cyrus_Cylinder%2C_Babylon%2C_Iraq%2C_mid_500s_BC%2C_cuneiform_on_clay_-_British_Museum_-_DSC01316.jpg/960px-Cyrus_Cylinder%2C_Babylon%2C_Iraq%2C_mid_500s_BC%2C_cuneiform_on_clay_-_British_Museum_-_DSC01316.jpg?utm_source=commons.wikimedia.org&utm_campaign=index&utm_content=thumbnail&_=20240718135410',
    imageCredit: {
      status: 'licenciada',
      titulo: 'Cyrus Cylinder, Babylon, Iraq, mid 500s BC, cuneiform on clay - British Museum - DSC01316',
      autor: 'Daderot',
      instituicao: 'British Museum (objeto); Wikimedia Commons (fotografia)',
      licenca: 'CC0 1.0',
      fonteUrl: 'https://commons.wikimedia.org/wiki/File:Cyrus_Cylinder,_Babylon,_Iraq,_mid_500s_BC,_cuneiform_on_clay_-_British_Museum_-_DSC01316.jpg',
      acessadoEm: '22 dez 2026',
      alteracao: 'Miniatura da Wikimedia Commons, sem corte próprio do Dalet',
    },
    evidenceMarker: 'relacao-contextual',
    evidenceLimits: 'O cilindro não menciona os judeus nem Jerusalém; a relação com o retorno é contextual, pela política persa que ele documenta.',
    materialAndDimensions: 'Argila cozida em forma de barril · 22,5 × 10 cm · 45 linhas acádias',
    description:
      'Declaração fundacional emitida em nome de Ciro II após a conquista pacífica da Babilônia em 539 a.C. O texto legitima seu governo sob Marduque, critica Nabonido e decreta a devolução de imagens sagradas e o retorno de populações deslocadas aos seus santuários de origem.',
    relationDegree: 'contextual',
    relationDegreeSummary:
      'Contextual político-administrativo: ilustra a política persa de restauração de cultos locais paralela ao decreto de Esdras 1.',
    archaeologicalEvidence:
      'Cilindro original encontrado na Babilônia (complementado por fragmentos adicionais em 2010) registrando o retorno de povos e objetos sagrados na região da Mesopotâmia/Assíria.',
    academicHypothesis:
      'Historiadores ressaltam que o cilindro não menciona Jerusalém nem os judeus nominalmente, tratando sobretudo de santuários mesopotâmicos; ele demonstra, porém, a plausibilidade histórica da política de tolerância religiosa descrita em Esdras 1 e 6.',
    religiousInterpretation:
      'Tradições bíblicas (Isaías 44–45; Esdras 1) interpretam a política imperial de Ciro como instrumento providencial de YHWH para o retorno de Judá.',
    biblicalReferences: [
      {
        bookId: 'ezr',
        bookName: 'Esdras',
        chapter: 1,
        verse: 1,
        note: 'Proclamação de Ciro permitindo a reconstrução do templo em Jerusalém',
      },
      {
        bookId: 'isa',
        bookName: 'Isaías',
        chapter: 45,
        verse: 1,
        note: 'Referência profética a Ciro',
      },
    ],
    scientificReferences: [
      'Finkel, I. (ed.). The Cyrus Cylinder: The King of Persia\'s Proclamation from Ancient Babylon. I. B. Tauris, 2013.',
      'British Museum Collection Online · Asset ME 90920.',
    ],
  },
  {
    id: 'dead-sea-isaiah-scroll',
    catalogCode: 'ARQ-10',
    title: 'Grande Rolo de Isaías (1QIsaᵃ)',
    originalOrTechnicalName: 'Manuscritos do Mar Morto · Caverna 1 de Qumran',
    category: 'manuscrito',
    categoryLabel: 'Manuscrito',
    testament: 'AT',
    regions: ['Judá'],
    datingLabel: 'c. 125–100 a.C. (datação por C-14 e paleografia)',
    datingYearSort: -125,
    periodLabel: 'Período Helenístico Tardio / Asmoneu',
    discoveryLocation: 'Caverna 1 de Qumran, margem noroeste do Mar Morto (1947)',
    museumOrInstitution: 'Santuário do Livro — Museu de Israel, Jerusalém',
    imageCaption:
      'Fotografia museológica em vitrine de pergaminho hebraico antigo (alusiva ao Grande Rolo de Isaías de Qumran).',
    imageCredit: { status: 'sem-foto' },
    evidenceMarker: 'bem-documentado',
    evidenceLimits: 'Mostra o texto de Isaías séculos antes dos códices medievais; variantes existem e a datação é faixa, não ano exato.',
    materialAndDimensions: '17 folhas de pergaminho de pele costuradas · 7,34 m de comprimento · 54 colunas',
    description:
      'O mais completo manuscrito bíblico preservado dentre os Manuscritos do Mar Morto, contendo praticamente todos os 66 capítulos do livro de Isaías em escrita hebraica asmoneia, cerca de mil anos mais antigo que os grandes códices massoréticos medievais.',
    relationDegree: 'direto',
    relationDegreeSummary:
      'Direto textual: testemunho direto da transmissão do texto hebraico de Isaías antes da era cristã.',
    archaeologicalEvidence:
      'Pergaminho datado por espectrometria de massa com aceleradores (AMS C-14) entre os séculos II e I a.C., apresentando alto grau de estabilidade consonantal em comparação com o Texto Massorético posterior.',
    academicHypothesis:
      'Críticos textuais analisam pequenas variantes ortográficas e leituras compartilhadas com a Septuaginta (p. ex., Is 53:11 "verá a luz") para reconstruir famílias textuais judaicas do Segundo Templo.',
    religiousInterpretation:
      'Frequentemenente invocado como evidência de preservação cuidadosa do texto profético; contudo, Qumran também revelou pluralidade textual em outros livros bíblicos.',
    biblicalReferences: [
      {
        bookId: 'isa',
        bookName: 'Isaías',
        chapter: 40,
        verse: 3,
        note: 'Passagem citada no documento comunitário de Qumran (1QS) e nos Evangelhos',
      },
      {
        bookId: 'luk',
        bookName: 'Lucas',
        chapter: 4,
        verse: 17,
        note: 'Leitura do rolo de Isaías na sinagoga no século I',
      },
    ],
    scientificReferences: [
      'Ulrich, E. & Flint, P. W. Qumran Cave 1.II: The Isaiah Scrolls (DJD XXXII). Oxford: Clarendon Press, 2010.',
      'Bonani, G. et al. "Radiocarbon Dating of Fourteen Dead Sea Scrolls." Radiocarbon 34 (1992).',
    ],
  },
  {
    id: 'pilate-inscription',
    catalogCode: 'ARQ-11',
    title: 'Inscrição de Pôncio Pilatos',
    originalOrTechnicalName: 'Cesareia Marítima · Latim monumental (AE 1963, 104)',
    category: 'inscricao',
    categoryLabel: 'Inscrição Antiga',
    testament: 'NT',
    regions: ['Roma', 'Judá'],
    datingLabel: 'c. 26–36 d.C.',
    datingYearSort: 30,
    periodLabel: 'Judeia Romana · Principado de Tibério',
    discoveryLocation: 'Teatro Romano de Cesareia Marítima, Israel (Antonio Frova, 1961)',
    museumOrInstitution: 'Museu de Israel, Jerusalém (réplica exposta em Cesareia)',
    imageCaption:
      'Inscrição de Pôncio Pilatos, de Cesareia Marítima, no Israel Museum, Jerusalém.',
    imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8c/Limestone_Inscription_with_Name_of_Pontius_Pilate%2C_Caesarea%2C_26-36_AD_%2842500903014%29.jpg/960px-Limestone_Inscription_with_Name_of_Pontius_Pilate%2C_Caesarea%2C_26-36_AD_%2842500903014%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=index&utm_content=thumbnail&_=20191128131257',
    imageCredit: {
      status: 'licenciada',
      titulo: 'Limestone Inscription with Name of Pontius Pilate, Caesarea, 26-36 AD (42500903014)',
      autor: 'Gary Todd',
      instituicao: 'Israel Museum, Jerusalém (objeto); Wikimedia Commons (fotografia)',
      licenca: 'CC0 1.0',
      fonteUrl: 'https://commons.wikimedia.org/wiki/File:Limestone_Inscription_with_Name_of_Pontius_Pilate,_Caesarea,_26-36_AD_(42500903014).jpg',
      acessadoEm: '22 dez 2026',
      alteracao: 'Miniatura da Wikimedia Commons, sem corte próprio do Dalet',
    },
    evidenceMarker: 'bem-documentado',
    evidenceLimits: 'Confirma Pilatos e seu título de prefeito; nada diz sobre o julgamento de Jesus.',
    materialAndDimensions: 'Bloco calcário reutilizado em escadaria · 82 × 65 cm',
    description:
      'Bloco calcário dedicatório no qual o nome e o título oficial do governador romano da Judeia aparecem gravados em latim: "[Pô]ncio Pilatos, [Prefe]ito da Jude[ia]". Constitui a única inscrição contemporânea conhecida que nomeia Pôncio Pilatos.',
    relationDegree: 'direto',
    relationDegreeSummary:
      'Direto prosopográfico: confirma a existência histórica e o título administrativo exato ("Praefectus Iudaeae") de Pôncio Pilatos.',
    archaeologicalEvidence:
      'Inscrição epigráfica latina fragmentária revelando o título oficial "Praefectus" (anterior à mudança para "Procurator" sob Cláudio) associado ao nome "Pontius Pilatus" e à dedicação de um Tiberieum.',
    academicHypothesis:
      'Epigrafistas discutem a reconstrução exata da linha 4 e a função original do Tiberieum (templo ou farol portuário dedicado ao imperador Tibério).',
    religiousInterpretation:
      'Corrobora a historicidade da figura política central no julgamento de Jesus, sem oferecer detalhes sobre o processo judicial narrado nos Evangelhos.',
    biblicalReferences: [
      {
        bookId: 'luk',
        bookName: 'Lucas',
        chapter: 3,
        verse: 1,
        note: 'Sincronismo histórico mencionando Pôncio Pilatos como governador da Judeia',
      },
      {
        bookId: 'jhn',
        bookName: 'João',
        chapter: 19,
        verse: 1,
        note: 'Atuação de Pilatos em Jerusalém',
      },
    ],
    scientificReferences: [
      'Frova, A. "L\'iscrizione di Ponzio Pilato a Cesarea." Rendiconti dell\'Istituto Lombardo 95 (1961): 419–434.',
      'Alföldy, G. "Pontius Pilatus und das Tiberieum von Caesarea Maritima." SCI 18 (1999): 85–108.',
    ],
  },
  {
    id: 'gallio-inscription-delphi',
    catalogCode: 'ARQ-12',
    title: 'Inscrição de Gálio em Delfos',
    originalOrTechnicalName: 'SIG³ 801D · Epigrafia grega imperial',
    category: 'inscricao',
    categoryLabel: 'Inscrição Antiga',
    testament: 'NT',
    regions: ['Grécia', 'Roma'],
    datingLabel: '51–52 d.C. (26ª aclamação imperial de Cláudio)',
    datingYearSort: 52,
    periodLabel: 'Império Romano · Província da Acaia',
    discoveryLocation: 'Santuário de Apolo em Delfos, Grécia (início do século XX)',
    museumOrInstitution: 'Museu Arqueológico de Delfos, Grécia',
    imageCaption:
      'Esquema epigráfico de carta imperial grega de Cláudio mencionando o procônsul Lúcio Júnio Gálio.',
    imageCredit: { status: 'sem-foto' },
    evidenceMarker: 'bem-documentado',
    evidenceLimits: 'Ajuda a datar a passagem de Paulo por Corinto; a data exata depende de reconstrução das letras perdidas.',
    materialAndDimensions: 'Nove fragmentos de calcário gravados em grego koiné',
    description:
      'Carta do imperador romano Cláudio à cidade de Delfos fazendo referência explícita ao procônsul da Acaia, Lúcio Júnio Gálio (irmão do filósofo Sêneca). A datação pelas aclamações imperiais de Cláudio fixa o proconsulado de Gálio entre 51 e 52 d.C.',
    relationDegree: 'direto',
    relationDegreeSummary:
      'Direto cronológico: principal âncora absoluta para datar o ministério de Paulo em Corinto (Atos 18:12).',
    archaeologicalEvidence:
      'Fragmentos epigráficos gregos com a titulatura imperial de Cláudio ("XII poder tribunício, 26ª aclamação") permitindo datar o documento entre janeiro e agosto de 52 d.C.',
    academicHypothesis:
      'Como o cargo proconsular na Acaia durava normalmente um ano a partir do início do verão (julho de 51 a julho de 52 d.C.), a maioria dos historiadores situa a estada de 18 meses de Paulo em Corinto entre 50 e 52 d.C.',
    religiousInterpretation:
      'Demonstra o enraizamento cronológico concreto das narrativas de Atos no sistema administrativo do Império Romano.',
    biblicalReferences: [
      {
        bookId: 'act',
        bookName: 'Atos',
        chapter: 18,
        verse: 12,
        note: 'Paulo conduzido diante do tribunal de Gálio, procônsul da Acaia',
      },
      {
        bookId: '1co',
        bookName: '1 Coríntios',
        chapter: 2,
        verse: 1,
        note: 'Ministério fundador de Paulo na comunidade de Corinto',
      },
    ],
    scientificReferences: [
      'Murphy-O\'Connor, J. St. Paul\'s Corinth: Texts and Archaeology. Liturgical Press, 2002.',
      'Dittenberger, W. Sylloge Inscriptionum Graecarum (SIG³ 801D).',
    ],
  },
  {
    id: 'capernaum-ruins',
    catalogCode: 'ARQ-13',
    title: 'Ruínas de Cafarnaum (Basalto do Séc. I e Sinagoga)',
    originalOrTechnicalName: 'Kefar Nahum · Arquitetura urbana da Galileia',
    category: 'ruina',
    categoryLabel: 'Ruínas de Cidade Bíblica',
    testament: 'NT',
    regions: ['Israel', 'Roma'],
    datingLabel: 'Séc. I d.C. (camada habitacional) e Séc. IV–V d.C. (sinagoga calcária)',
    datingYearSort: 32,
    periodLabel: 'Galileia Romana · Período Herodianos / Bizantino',
    discoveryLocation: 'Margem noroeste do Mar da Galileia (escavações Corbo e Loffreda)',
    museumOrInstitution: 'Parque Arqueológico de Cafarnaum / Custódia Franciscana',
    imageCaption:
      'Planta arqueológica esquemática da ínsula residencial e das fundações basálticas sob a sinagoga monumental.',
    imageCredit: { status: 'sem-foto' },
    evidenceMarker: 'relacao-contextual',
    evidenceLimits: 'As estruturas visíveis são em grande parte posteriores ao século I; a casa de Pedro é identificação tradicional debatida.',
    materialAndDimensions: 'Basalto vulcânico local (séc. I) e calcário branco posterior',
    description:
      'Escavações revelaram uma vila pesqueira organizada em ínsulas domésticas de pedra basáltica negra do século I d.C., incluindo um complexo residencial com reboco antigo e grafites cristãos posteriores, além de fundações basálticas sob a sinagoga monumental tardia.',
    relationDegree: 'contextual',
    relationDegreeSummary:
      'Contextual urbano e arquitetônico: revela a estrutura cotidiana de Cafarnaum no século I d.C. e a continuidade do uso sinagogal.',
    archaeologicalEvidence:
      'Estratigrafia clara distinguindo muros de basalto do século I d.C. (cerâmica e moedas herodianas) da superestrutura de calcário branco datada numismaticamente dos séculos IV–V d.C.',
    academicHypothesis:
      'Arqueólogos (Corbo, Loffreda) identificaram uma residência ampliada como provável local venerado desde o século I/II como "Casa de Pedro"; outros pesquisadores recomendam cautela quanto à identificação individual da casa antes dos grafites do século IV.',
    religiousInterpretation:
      'A tradição eclesial venerou a ínsula octogonal bizantina como memória da casa de Simão Pedro e do ministério de Jesus na sinagoga de Cafarnaum.',
    biblicalReferences: [
      {
        bookId: 'mrk',
        bookName: 'Marcos',
        chapter: 1,
        verse: 21,
        note: 'Ensino de Jesus na sinagoga de Cafarnaum',
      },
      {
        bookId: 'mrk',
        bookName: 'Marcos',
        chapter: 2,
        verse: 1,
        note: 'Casa em Cafarnaum com telhado acessível de barro e madeira',
      },
    ],
    scientificReferences: [
      'Loffreda, S. Recovering Capharnaum. Jerusalem: Franciscan Printing Press, 1993.',
      'Strange, J. F. & Shanks, H. "Synagogue Where Jesus Preached Found at Capernaum." BAR 9.6 (1983).',
    ],
  },
  {
    id: 'judean-shekel-and-lamp',
    catalogCode: 'ARQ-14',
    title: 'Moedas Judaicas e Lucerna Cerâmica do Séc. I',
    originalOrTechnicalName: 'Numismática e cultura material da Judeia',
    category: 'moeda',
    categoryLabel: 'Moeda Antiga & Cerâmica',
    testament: 'NT',
    regions: ['Judá', 'Roma'],
    datingLabel: 'c. 66–70 d.C. (Moeda da 1ª Revolta) · Séc. I d.C. (Lucerna)',
    datingYearSort: 67,
    periodLabel: 'Final do Segundo Templo / Judeia Romana',
    discoveryLocation: 'Escavações de Jerusalém, Massada e Qumran',
    museumOrInstitution: 'Museu de Israel (Jerusalém) e British Museum',
    imageCaption:
      'Fotografia museológica de moeda judaica antiga em prata com legenda paleo-hebraica ao lado de lucerna cerâmica a óleo.',
    imageCredit: { status: 'sem-foto' },
    evidenceMarker: 'evidencia-indireta',
    evidenceLimits: 'Moedas e lucerna ilustram o mundo material do período; nenhum exemplar específico está ligado a uma cena bíblica.',
    materialAndDimensions: 'Prata pura (~14 g no siclo) e terracota moldada',
    description:
      'Exemplares representativos da cultura material judaica do século I d.C.: moedas cunhadas em caracteres paleo-hebraicos ("Jerusalém a Santa" / "Ano Um da Redenção") durante a Primeira Revolta contra Roma e lucernas domésticas de cerâmica moldada.',
    relationDegree: 'contextual',
    relationDegreeSummary:
      'Contextual cotidiano e econômico: ilustra a circulação monetária, os símbolos do Templo e os utensílios de iluminação doméstica citados nos Evangelhos.',
    archaeologicalEvidence:
      'Tesouros numismáticos estratificados em camadas de 66–70 d.C. confirmam alta pureza de prata nos siclos judaicos e difusão generalizada de lucernas de bico raspado (herodianas) em sítios judaicos.',
    academicHypothesis:
      'Numismatas demonstram que antes da Revolta de 66 d.C., o tributo anual do Templo era pago sobretudo com meios-siclos de Tiro devido à constância da pureza de prata, contexto que ajuda a explicar a presença de cambistas no Templo.',
    religiousInterpretation:
      'Lucernas e moedas servem nos Evangelhos como imagens pedagógicas (parábola das dez virgens, dracma perdida, moeda do tributo).',
    biblicalReferences: [
      {
        bookId: 'mat',
        bookName: 'Mateus',
        chapter: 17,
        verse: 24,
        note: 'Imposto do templo (didracma / estáter)',
      },
      {
        bookId: 'mat',
        bookName: 'Mateus',
        chapter: 25,
        verse: 1,
        note: 'Uso de lâmpadas a óleo nas parábolas',
      },
    ],
    scientificReferences: [
      'Meshorer, Y. A Treasury of Jewish Coins. Jerusalem: Yad Ben-Zvi, 2001.',
      'Magness, J. Stone and Dung, Oil and Spit: Jewish Daily Life in the Time of Jesus. Eerdmans, 2011.',
    ],
  },
  {
    id: 'arch-of-titus-relief',
    catalogCode: 'ARQ-15',
    title: 'Arco de Tito — Relevo do Saque de Jerusalém',
    originalOrTechnicalName: 'Via Sacra, Fórum Romano · Mármore pentélico',
    category: 'monumento',
    categoryLabel: 'Monumento',
    testament: 'NT',
    regions: ['Roma', 'Judá'],
    datingLabel: 'c. 81 d.C. (erguido sob Domiciano)',
    datingYearSort: 81,
    periodLabel: 'Império Romano · Dinastia Flaviana',
    discoveryLocation: 'Fórum Romano, Roma, Itália (monumento preservado in situ)',
    museumOrInstitution: 'Parco Archeologico del Colosseo, Roma',
    imageCaption:
      'Desenho arquitetônico do painel interno sul exibindo a menorá de sete braços e a mesa dos pães.',
    imageCredit: { status: 'sem-foto' },
    evidenceMarker: 'bem-documentado',
    evidenceLimits: 'O relevo é propaganda imperial romana do saque de 70 d.C.; detalhes dos objetos são representação artística, não inventário.',
    materialAndDimensions: 'Mármore pentélico · Arco honorífico de ~15,4 m de altura',
    description:
      'Arco triunfal comemorando a vitória romana na Guerra Judaica (66–73 d.C.) e a destruição de Jerusalém em 70 d.C. O painel interno meridional retrata soldados romanos carregando em procissão os utensílios sagrados do Templo, incluindo a Menorá de ouro.',
    relationDegree: 'direto',
    relationDegreeSummary:
      'Direto histórico: documenta visualmente a conquista de Jerusalém em 70 d.C. e o destino dos objetos do Segundo Templo.',
    archaeologicalEvidence:
      'Monumento triunfal romano datado de c. 81 d.C. com inscrição dedicatória ao "Divino Tito" e relevo escultórico detalhado do cortejo descrito por Flávio Josefo.',
    academicHypothesis:
      'Estudos de policromia (P. Fine, Yeshiva University) detectaram vestígios de pigmento ocre-dourado original sobre a Menorá no mármore, confirmando que o relevo era pintado em ouro.',
    religiousInterpretation:
      'Na leitura cristã e judaica, a destruição do Templo em 70 d.C. marca uma virada histórica decisiva (refletida nos discursos escatológicos sinóticos de Marcos 13 / Lucas 21).',
    biblicalReferences: [
      {
        bookId: 'luk',
        bookName: 'Lucas',
        chapter: 21,
        verse: 20,
        note: 'Discurso sobre o cerco e desolação de Jerusalém',
      },
      {
        bookId: 'exo',
        bookName: 'Êxodo',
        chapter: 25,
        verse: 31,
        note: 'Descrição do candelabro de sete braços (Menorá)',
      },
    ],
    scientificReferences: [
      'Fine, S. The Menorah: From the Bible to Modern Israel. Harvard University Press, 2016.',
      'Pfanner, M. Der Titusbogen. Mainz: Philipp von Zabern, 1983.',
    ],
  },
  {
    id: 'rylands-papyrus-p52',
    catalogCode: 'ARQ-16',
    title: 'Papiro Rylands P52 (Fragmento de João 18)',
    originalOrTechnicalName: 'P.Ryl. III 457 · Códice em papiro',
    category: 'manuscrito',
    categoryLabel: 'Manuscrito',
    testament: 'NT',
    regions: ['Egito', 'Grécia'],
    datingLabel: 'c. 125–175 d.C. (datação paleográfica)',
    datingYearSort: 135,
    periodLabel: 'Egito Romano · Século II d.C.',
    discoveryLocation: 'Adquirido no Egito (1920), publicado por C. H. Roberts em 1935',
    museumOrInstitution: 'John Rylands Research Institute and Library, Manchester',
    imageCaption:
      'Representação paleográfica frente/verso (recto e verso) em papiro com escrita uncial grega de João 18:31–33, 37–38.',
    imageCredit: { status: 'sem-foto' },
    evidenceMarker: 'interpretacao-debatida',
    evidenceLimits: 'É fragmento pequeno de João 18; a datação no início do século II é faixa debatida, não prova de data exata do evangelho.',
    materialAndDimensions: 'Fragmento de folha de códice em papiro · 8,9 × 6 cm',
    description:
      'O mais antigo fragmento manuscrito sobrevivente amplamente reconhecido do Novo Testamento. Escrito em grego koiné em ambos os lados de uma folha de códice (formato livro, não rolo), preserva trechos de João 18:31–33 (recto) e 18:37–38 (verso).',
    relationDegree: 'direto',
    relationDegreeSummary:
      'Direto textual: comprova a circulação do Evangelho de João no Egito já no século II d.C.',
    archaeologicalEvidence:
      'Fragmento de códice em papiro com caligrafia uncial comparável a papiros datados da primeira metade do século II d.C.; uso do formato códice já consolidado entre cristãos primitivos.',
    academicHypothesis:
      'Enquanto C. H. Roberts propôs c. 125 d.C., paleógrafos contemporâneos (B. Nongbri, P. Orsini) enfatizam que margens paleográficas admitem uma janela razoável entre 125 e 200 d.C.',
    religiousInterpretation:
      'Demonstra a rápida difusão geográfica dos escritos joaninos do Mediterrâneo Oriental até o Egito nas primeiras gerações cristãs.',
    biblicalReferences: [
      {
        bookId: 'jhn',
        bookName: 'João',
        chapter: 18,
        verse: 37,
        note: 'Diálogo entre Jesus e Pilatos preservado no verso do papiro',
      },
    ],
    scientificReferences: [
      'Roberts, C. H. An Unpublished Fragment of the Fourth Gospel in the John Rylands Library. Manchester, 1935.',
      'Nongbri, B. "The Use and Abuse of P52: Papyrological Pitfalls in the Dating of the Fourth Gospel." HTR 98 (2005): 23–48.',
    ],
  },
];
