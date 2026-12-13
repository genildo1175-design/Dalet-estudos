import type {
  HermeneuticsBookOption,
  HermeneuticsConclusionsNotes,
  HermeneuticsDataProvider,
  HermeneuticsGeminiAssistResult,
  HermeneuticsPassageDossier,
  HermeneuticsPossibilityItem,
} from './contracts';

interface SupabaseEnvConfig {
  url: string;
  anonKey: string;
}

function readSupabaseConfig(): SupabaseEnvConfig | null {
  const env = (import.meta as { env?: Record<string, string | undefined> }).env;
  const url = env?.VITE_SUPABASE_URL?.trim();
  const anonKey = env?.VITE_SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey) return null;
  return { url: url.replace(/\/+$/, ''), anonKey };
}

const SPECIMEN_DOSSIERS: Record<
  string,
  Omit<HermeneuticsPassageDossier, 'supabaseConnected'>
> = {
  'psa:23:1': {
    bookId: 'psa',
    bookName: 'Salmos',
    chapter: 23,
    verse: 1,
    reference: 'Salmos 23:1',
    testament: 'AT',
    isDemonstrativeSpecimen: true,
    passageText:
      '[Demonstração estrutural] O SENHOR é o meu pastor; nada me faltará.  |  יְהוָה רֹעִי לֹא אֶחְסָר',
    textNotice:
      'Dossiê demonstrativo acadêmico exibido até a conexão com textos bíblicos e bases hermenêuticas no Supabase.',
    contextLayers: {
      immediateContext:
        'Cláusula inaugural do Salmo 23 (vv. 1–6). Estabelece a tese de suficiência (lōʾ ʾeḥsār, "não terei falta") desdobrada nas imagens pastoris dos vv. 2–4 (pastos, águas, veredas, vale escuro) e na hospitalidade real dos vv. 5–6 (mesa preparada, cálice, casa de YHWH).',
      historicalContext:
        'Associado pelo sobrescrito à tradição davídica (mizmôr lĕdāwid) e preservado no saltério cúltico de Israel. A metáfora do governante como pastor era amplamente utilizada em inscrições reais do Antigo Oriente Próximo e aplicada teologicamente a YHWH após o estabelecimento da monarquia e no período pós-exílico.',
      culturalContext:
        'Na economia agropastoril da Judeia semiárida, o pastor conhecia rotas sazonais de água e abrigo, conduzia o rebanho diante dele com cajado e bordão (v. 4) e respondia integralmente pela proteção e provisão das ovelhas.',
      literaryContext:
        'Situa-se após o Salmo 22 (lamento do justo sofredor que culmina em louvor universal) e antes do Salmo 24 (liturgia de entrada no santuário do Rei da glória), formando uma tríade sobre sofrimento, confiança pastoral e entronização.',
      literaryGenre: 'Poesia Hebraica · Salmo de Confiança (Saltério)',
      genrePrinciples:
        'Interpretar segundo o paralelismo hebraico e linguagem poético-metafórica: evitar literalismo rígido (como ausência absoluta de privação material) e reconhecer a hipérbole devocional que expressa confiança pactual na suficiência divina.',
    },
    literaryDevices: [
      {
        id: 'dev-psa23-1',
        deviceType: 'metafora',
        termOrMotif: 'YHWH como "meu pastor" (רֹעִי)',
        literalSense: 'Condutor e protetor de rebanhos ovinos.',
        hermeneuticFunction:
          'Transfere cuidado pessoal, direção e defesa do âmbito pastoril/real para a relação de YHWH com o salmista.',
        caution:
          'Não deve ser reduzida a romantismo pastoral; no Oriente Antigo, "pastor" também denotava autoridade soberana e responsabilidade de governo.',
      },
      {
        id: 'dev-psa23-2',
        deviceType: 'simbolismo',
        termOrMotif: 'Pastos verdejantes, águas de descanso e cálice transbordante (vv. 2, 5)',
        literalSense: 'Recursos hídricos, alimento e banquete festivo.',
        hermeneuticFunction:
          'Simbolizam restauração existencial (nāpšî), segurança na aliança e hospitalidade protetora diante de adversários.',
        caution:
          'Diferenciar a transição de imagem na segunda metade do salmo: de pastor/ovelha (vv. 1–4) para anfitrião/hóspede (vv. 5–6).',
      },
      {
        id: 'dev-psa23-3',
        deviceType: 'linguagem_figurada',
        termOrMotif: '"Nada me faltará" (לֹא אֶחְסָר)',
        literalSense: 'Não carecer de nenhum item necessário.',
        hermeneuticFunction:
          'Litotes/afirmação poética abrangente de contentamento e provisão suficiente sob a condução de Deus.',
        caution:
          'O próprio v. 4 menciona "vale da sombra da morte" e presença de "inimigos" (v. 5), mostrando que o texto não promete isenção de perigo.',
      },
      {
        id: 'dev-psa23-4',
        deviceType: 'tipologia',
        termOrMotif: 'O Pastor da Aliança prefigurando o "Bom Pastor" messiânico',
        literalSense: 'Cuidado direto de YHWH e promessa de um pastor davídico (Ez 34:23).',
        hermeneuticFunction:
          'Estabelece padrão histórico-teológico retomado no Novo Testamento para caracterizar a missão de Jesus.',
        caution:
          'A tipologia apoia-se em conexões textuais posteriores (Ez 34; Jo 10), não sendo afirmada explicitamente dentro de Sl 23.',
      },
    ],
    testamentRelations: [
      {
        id: 'rel-psa23-1',
        directionLabel: 'Desenvolvimento profético (AT)',
        targetBookId: 'ezk',
        targetBookName: 'Ezequiel',
        targetChapter: 34,
        targetVerse: 11,
        relationCategory: 'Tema do Pastor Divino',
        continuityNote:
          'YHWH declara que Ele mesmo apascentará Suas ovelhas diante da negligência dos líderes de Israel.',
        fulfillmentOrContrastNote:
          'Transfere a experiência individual do salmista para a restauração coletiva da nação exilada.',
      },
      {
        id: 'rel-psa23-2',
        directionLabel: 'Cumprimento crístico no NT',
        targetBookId: 'jhn',
        targetBookName: 'João',
        targetChapter: 10,
        targetVerse: 11,
        relationCategory: 'Apropriação tipológica / cristológica',
        continuityNote:
          'Jesus identifica-se como ὁ ποιμὴν ὁ καλός ("o bom pastor") que dá a vida pelas ovelhas.',
        fulfillmentOrContrastNote:
          'Aplica ao Messias atributos pastoris anteriormente reservados a YHWH no Antigo Testamento.',
      },
      {
        id: 'rel-psa23-3',
        directionLabel: 'Eco pastoral apostólico (NT)',
        targetBookId: '1pe',
        targetBookName: '1 Pedro',
        targetChapter: 5,
        targetVerse: 4,
        relationCategory: 'Escatologia e liderança eclesial',
        continuityNote:
          'Refere-se a Cristo como o "Sumo Pastor" (ἀρχιποίμενος) como modelo aos presbíteros.',
        fulfillmentOrContrastNote:
          'Orienta a ética comunitária cristã pela imagem do cuidado não tirânico.',
      },
    ],
    historicalInterpretations: [
      {
        id: 'hist-psa23-1',
        eraLabel: 'Tradição Judaica Antiga (Targum / Midrash)',
        periodRange: 'Séc. I–V d.C.',
        representativeSource: 'Targum dos Salmos e Midrash Tehillim',
        summary:
          'Frequentemente lê o salmo em chave coletiva e histórica: a condução no deserto do Êxodo (maná, água da rocha, tabernáculo) como memória da providência de Deus para Israel.',
        methodologicalBasis:
          'Leitura histórico-nacional conectando imagens do salmo à narrativa do Pentateuco.',
      },
      {
        id: 'hist-psa23-2',
        eraLabel: 'Patrística (Orígenes, Atanásio, Agostinho)',
        periodRange: 'Séc. III–V d.C.',
        representativeSource: 'Enarrationes in Psalmos (Agostinho) e Homilias Patrísticas',
        summary:
          'Associa o "pastor" a Cristo, os "pastos" às Escrituras, as "águas" ao batismo e a "mesa preparada" à mesa eucarística da Igreja.',
        methodologicalBasis:
          'Hermenêutica cristológica e sacramental-alegórica.',
      },
      {
        id: 'hist-psa23-3',
        eraLabel: 'Reforma Protestante (Calvino, Lutero)',
        periodRange: 'Séc. XVI',
        representativeSource: 'Comentário aos Salmos (João Calvino)',
        summary:
          'Rejeita alegorizações eucarísticas excessivas no v. 5 e enfatiza o sentido literário-pastoral: Deus supre o crente em meio às aflições reais, apontando escatologicamente para comunhão perene.',
        methodologicalBasis:
          'Método histórico-gramatical atento ao gênero poético e ao contexto da aliança.',
      },
    ],
    interpretiveSchools: [
      {
        id: 'sch-psa23-1',
        schoolName: 'Escola Histórico-Gramatical',
        corePrinciple:
          'Busca o sentido autoral no contexto poético de Israel antigo, respeitando a semântica hebraica e a estrutura dos versos.',
        applicationToPassage:
          'Lê Sl 23:1 como declaração de confiança pessoal na provisão e proteção de YHWH em cenário de perigo real.',
        strengthsAndLimits:
          'Força: protege contra leituras anacrônicas. Limite: precisa complementar-se com teologia bíblica para explicar apropriações do NT.',
      },
      {
        id: 'sch-psa23-2',
        schoolName: 'Escola Litúrgico-Canônica (Formgeschichte / Gunkel & Childs)',
        corePrinciple:
          'Analisa a função cúltica do salmo no templo e sua posição intencional dentro da arquitetura do Saltério (Sl 22–24).',
        applicationToPassage:
          'Vê o v. 6 ("habitarei na Casa do SENHOR") como chave cúltica que ilumina toda a metáfora da mesa e do pastor.',
        strengthsAndLimits:
          'Força: integra liturgia e contexto canônico. Limite: hipóteses sobre o uso cúltico exato dependem de reconstruções históricas.',
      },
      {
        id: 'sch-psa23-3',
        schoolName: 'Escola Cristológica / Tipológica',
        corePrinciple:
          'Lê as promessas e figuras do AT à luz de sua recapitulação em Cristo no cânon completo.',
        applicationToPassage:
          'Reconhece o Bom Pastor de João 10 como realização plena do cuidado pastoral prometido por YHWH.',
        strengthsAndLimits:
          'Força: articula unidade canônica entre AT e NT. Limite: exige cuidado para não apagar o sentido histórico original para o israelita.',
      },
    ],
    initialPossibilities: [
      {
        id: 'pos-psa23-1',
        title: 'Declaração metafórica de confiança e suficiência em YHWH',
        description:
          'O texto emprega a imagem do pastor para afirmar que quem confia em YHWH não carece da provisão necessária sob sua condução.',
        epistemicTier: 'text_affirms',
        textualBasis: 'Sintaxe nominal direta ("YHWH [é] meu pastor") seguida de resultado ("não terei falta").',
        origin: 'specimen',
      },
      {
        id: 'pos-psa23-2',
        title: 'Ausência de garantia contra perigos ou inimigos',
        description:
          'Embora "nada me faltará" abra o poema, a presença posterior de vale tenebroso (v. 4) e adversários (v. 5) indica que a provisão ocorre em meio à adversidade, não fora dela.',
        epistemicTier: 'can_be_inferred',
        textualBasis: 'Coerência interna entre o v. 1 e os vv. 4–5 na mesma unidade poética.',
        origin: 'specimen',
      },
      {
        id: 'pos-psa23-3',
        title: 'Leitura sacramental e cristológica eclesial',
        description:
          'Associação direta do "pastor" a Jesus Cristo (Jo 10) e das imagens de águas e mesa aos sacramentos cristãos do batismo e da ceia.',
        epistemicTier: 'theological_interpretation',
        textualBasis: 'Intertextualidade canônica do NT e recepção patrística posterior.',
        origin: 'specimen',
      },
      {
        id: 'pos-psa23-4',
        title: 'Datação precisa, uso litúrgico original e voz coletiva vs. individual',
        description:
          'Permanece debatido se o "eu" do salmo representa Davi historicamente, um rei israelita genérico ou a comunidade em peregrinação ao templo.',
        epistemicTier: 'remains_controversial',
        textualBasis: 'O sobrescrito tradicional não especifica a ocasião histórica e o texto adapta-se ao uso individual ou cúltico.',
        origin: 'specimen',
      },
    ],
  },
  'luk:15:11': {
    bookId: 'luk',
    bookName: 'Lucas',
    chapter: 15,
    verse: 11,
    reference: 'Lucas 15:11',
    testament: 'NT',
    isDemonstrativeSpecimen: true,
    passageText:
      '[Demonstração estrutural] E disse: Um certo homem tinha dois filhos.  |  Εἶπεν δέ· Ἄνθρωπός τις εἶχεν δύο υἱούς.',
    textNotice:
      'Dossiê demonstrativo acadêmico exibido até a conexão com textos bíblicos e bases hermenêuticas no Supabase.',
    contextLayers: {
      immediateContext:
        'Abertura da terceira parábola de Lucas 15 (vv. 11–32), respondendo diretamente à murmuração dos fariseus e escribas em Lc 15:1–2 contra Jesus por acolher publicanos e pecadores e comer com eles.',
      historicalContext:
        'Ambiente da Galileia e Judeia do século I d.C., marcado por tensões entre observância ritual farisaica, cobrança de tributos sob domínio romano e marginalização social dos cobradores de impostos.',
      culturalContext:
        'No mundo mediterrâneo antigo, pedir a herança antes da morte do pai equivalia a desejar-lhe a morte e romper laços familiares; correr ao encontro do filho (v. 20) e oferecer o melhor manto, anel e sandálias invertia radicalmente os códigos patriarcais de honra e vergonha.',
      literaryContext:
        'Terceiro ato de uma tríade parabólica contínua ("esta parábola" no singular em 15:3): ovelha perdida (1 em 100), moeda perdida (1 em 10) e filho perdido/irmão mais velho (1 em 2), intensificando o clímax relacional e o convite à festa.',
      literaryGenre: 'Parábola Narrativa Triádica (Evangelho Sinótico)',
      genrePrinciples:
        'Não alegorizar cada detalhe secundário (como cada peça de roupa ou o número exato de servos), mas identificar os eixos narrativos principais: a iniciativa restauradora do Pai, o retorno do filho mais novo e o confronto aberto ao filho mais velho (vv. 25–32).',
    },
    literaryDevices: [
      {
        id: 'dev-lk15-1',
        deviceType: 'parabola',
        termOrMotif: 'Parábola dos Dois Filhos ("Filho Pródigo" e "Irmão Mais Velho")',
        literalSense: 'Narrativa fictícia plausível sobre sucessão familiar e reconciliação.',
        hermeneuticFunction:
          'Desafia os ouvintes fariseus (representados pelo filho mais velho) a decidirem se entrarão no banquete da graça divina.',
        caution:
          'Chamar apenas de "parábola do filho pródigo" oculta que o clímax não resolvido termina no diálogo com o irmão mais velho (vv. 28–32).',
      },
      {
        id: 'dev-lk15-2',
        deviceType: 'simbolismo',
        termOrMotif: 'Veste principal, anel e sandálias (v. 22) + Banquete do novilho cevado',
        literalSense: 'Insígnias de filiação plena e celebração comunitária.',
        hermeneuticFunction:
          'Comunicam restauração completa de status familiar (não rebaixamento a servo assalariado) e alegria messiânica.',
        caution:
          'Evitar transformar anel ou sandálias em códigos doutrinários isolados fora da cena cultural de honra familiar.',
      },
      {
        id: 'dev-lk15-3',
        deviceType: 'linguagem_figurada',
        termOrMotif: '"Estava morto e reviveu; estava perdido e foi achado" (v. 24)',
        literalSense: 'Contraste metafórico entre ruptura radical e restauração.',
        hermeneuticFunction:
          'Ecoloa a linguagem de exílio e retorno de Israel para descrever o arrependimento e a acolhida.',
        caution:
          'Morte aqui denota alienação relacional e moral no escopo da narrativa, não morte biológica.',
      },
    ],
    testamentRelations: [
      {
        id: 'rel-lk15-1',
        directionLabel: 'Eco da lei sucessória (AT)',
        targetBookId: 'deu',
        targetBookName: 'Deuteronômio',
        targetChapter: 21,
        targetVerse: 17,
        relationCategory: 'Contexto jurídico de herança',
        continuityNote:
          'Estabelecia porção dobrada ao primogênito e um terço ao filho mais novo após a partilha.',
        fulfillmentOrContrastNote:
          'Ilumina por que o irmão mais velho permanecia detentor dos bens restantes ("tudo o que é meu é teu", v. 31).',
      },
      {
        id: 'rel-lk15-2',
        directionLabel: 'Antecedente profético da misericórdia paterna (AT)',
        targetBookId: 'jer',
        targetBookName: 'Jeremias',
        targetChapter: 31,
        targetVerse: 20,
        relationCategory: 'Retórica da compaixão divina',
        continuityNote:
          'YHWH comove-se por Efraim ("meu filho querido") apesar da rebeldia.',
        fulfillmentOrContrastNote:
          'Mostra continuidade entre a misericórdia de Deus no AT e a defesa das refeições de Jesus com pecadores.',
      },
    ],
    historicalInterpretations: [
      {
        id: 'hist-lk15-1',
        eraLabel: 'Patrística Alegórica (Tertuliano, Ambrósio, Agostinho)',
        periodRange: 'Séc. II–V d.C.',
        representativeSource: 'Quaestiones Evangeliorum (Agostinho)',
        summary:
          'Identificava o filho mais velho com Israel e o mais novo com os gentios; via o novilho cevado como sacrifício eucarístico de Cristo e a túnica como imortalidade.',
        methodologicalBasis:
          'Alegoria eclesiológica focada na relação judeus-gentios.',
      },
      {
        id: 'hist-lk15-2',
        eraLabel: 'Crítica Histórica de Parábolas (Jülicher, Jeremias, Bailey)',
        periodRange: 'Séc. XIX–XX',
        representativeSource: 'Kenneth Bailey (Poet & Peasant) / Joachim Jeremias',
        summary:
          'Rejeitou a alegorização detalhada dos elementos periféricos e recuperou os costumes camponeses do Oriente Médio e o conflito imediato de Jesus com os escribas (Lc 15:1–2).',
        methodologicalBasis:
          'Hermenêutica histórico-cultural e análise da forma parabólica.',
      },
    ],
    interpretiveSchools: [
      {
        id: 'sch-lk15-1',
        schoolName: 'Hermenêutica Narrativa / Histórico-Cultural',
        corePrinciple:
          'Lê a parábola dentro da moldura de Lc 15:1–2 e dos costumes familiares do Mediterrâneo antigo.',
        applicationToPassage:
          'Destaca que a parábola justifica as refeições de Jesus com marginalizados e convida os líderes religiosos a abandonar o ressentimento.',
        strengthsAndLimits:
          'Força: preserva o impacto dramático original. Limite: pode subestimar conexões canônicas mais amplas se isolada do conjunto de Lucas.',
      },
      {
        id: 'sch-lk15-2',
        schoolName: 'Leitura Tipológico-Redacional (N. T. Wright)',
        corePrinciple:
          'Observa ecos do retorno do exílio de Israel nas imagens de terra distante, fome, morte/vida e restauração.',
        applicationToPassage:
          'Enxerga na volta do filho a restauração do verdadeiro Israel celebrada no ministério de Jesus.',
        strengthsAndLimits:
          'Força: integra história bíblica de Israel. Limite: exige cautela para não sobrepor teses históricas externas à clareza pastoral do texto.',
      },
    ],
    initialPossibilities: [
      {
        id: 'pos-lk15-1',
        title: 'A parábola responde à crítica contra a comensalidade de Jesus com pecadores',
        description:
          'O evangelista situa explicitamente o discurso como resposta à murmuração de fariseus e escribas em Lc 15:1–3.',
        epistemicTier: 'text_affirms',
        textualBasis: 'Marcadores narrativos explícitos de introdução em Lc 15:1–3 ligados por "E disse" em 15:11.',
        origin: 'specimen',
      },
      {
        id: 'pos-lk15-2',
        title: 'O pai representa o caráter acolhedor de Deus e o irmão mais velho espelha os críticos',
        description:
          'Embora o texto diga apenas "um certo homem", o paralelismo com a alegria no céu (vv. 7, 10) permite inferir que o pai retrata Deus e os dois filhos, dois perfis de israelitas.',
        epistemicTier: 'can_be_inferred',
        textualBasis: 'Paralelo estrutural com as duas parábolas anteriores no mesmo capítulo.',
        origin: 'specimen',
      },
      {
        id: 'pos-lk15-3',
        title: 'Significação sacramental da veste e do novilho como Eucaristia',
        description:
          'Interpretações que veem no banquete e nas vestes referências teológicas diretas ao batismo, à penitência e à Ceia do Senhor.',
        epistemicTier: 'theological_interpretation',
        textualBasis: 'Tradição exegética patrística e reflexão dogmática posterior, não explícita no texto lucano.',
        origin: 'specimen',
      },
      {
        id: 'pos-lk15-4',
        title: 'Desfecho do filho mais velho e alcance gentílico vs. intra-judaico',
        description:
          'A narrativa termina aberta sem informar se o filho mais velho entrou na festa; permanece debatido se os dois filhos originalmente visavam judeus/gentios ou justos/pecadores dentro de Israel.',
        epistemicTier: 'remains_controversial',
        textualBasis: 'Ausência de resolução explícita no v. 32 e pluralidade de leituras na história da interpretação.',
        origin: 'specimen',
      },
    ],
  },
  'isa:7:14': {
    bookId: 'isa',
    bookName: 'Isaías',
    chapter: 7,
    verse: 14,
    reference: 'Isaías 7:14',
    testament: 'AT',
    isDemonstrativeSpecimen: true,
    passageText:
      '[Demonstração estrutural] Portanto o mesmo Senhor vos dará um sinal: eis que a virgem/jovem conceberá, e dará à luz um filho, e lhe chamará Emanuel.  |  לָכֵן יִתֵּן אֲדֹנָי הוּא לָכֶם אוֹת הִנֵּה הָעַלְמָה הָרָה וְיֹלֶדֶת בֵּן וְקָרָאת שְׁמוֹ עִמָּנוּ אֵל',
    textNotice:
      'Dossiê demonstrativo acadêmico exibido até a conexão com textos bíblicos e bases hermenêuticas no Supabase.',
    contextLayers: {
      immediateContext:
        'Pronunciado durante o encontro de Isaías com o rei Acaz de Judá junto ao aqueduto do tanque superior (Is 7:3). Diante da recusa de Acaz em pedir um sinal (7:11–12), o profeta anuncia o nascimento de uma criança cujo crescimento marcará o colapso dos reinos invasores antes da maturidade moral do menino (7:15–16).',
      historicalContext:
        'Crise Siro-Efraimita (c. 734–732 a.C.): Rezim (Síria/Arã) e Peca (Israel/Efraim) cercavam Jerusalém para depor a dinastia davídica; Acaz inclinava-se a buscar aliança militar com Tiglate-Pileser III da Assíria em vez de confiar em YHWH.',
      culturalContext:
        'No Antigo Oriente Próximo, oráculos de nascimento real e nomes simbólicos ("Deus conosco") funcionavam como sinais políticos e teológicos de preservação ou juízo dinástico.',
      literaryContext:
        'Abre o chamado "Livro do Emanuel" (Is 7:1–12:6), formando sequência com o filho-sinal Maer-Salal-Has-Baz (Is 8:1–4) e o oráculo real messiânico de Is 9:6–7 e 11:1–9.',
      literaryGenre: 'Oráculo Profético de Sinal / Literatura Profética Clássica',
      genrePrinciples:
        'Analisar o duplo horizonte profético: (1) relevância imediata como sinal cronológico para Acaz no séc. VIII a.C. (vv. 15–17) e (2) ressignificação messiânica ou cumprimento tipológico no conjunto do livro e no NT.',
    },
    literaryDevices: [
      {
        id: 'dev-is7-1',
        deviceType: 'profecia',
        termOrMotif: 'Sinal cronológico e dinástico de Emanuel (vv. 14–16)',
        literalSense: 'Nascimento de um menino cuja infância mede o prazo de queda de Arã e Efraim.',
        hermeneuticFunction:
          'Garante a preservação da casa de Davi a curto prazo enquanto anuncia juízo assírio a Acaz por sua incredulidade (v. 17).',
        caution:
          'Separar a dimensão imediata verificável para Acaz da leitura messiânica plena atribuída em Mateus 1:22–23.',
      },
      {
        id: 'dev-is7-2',
        deviceType: 'simbolismo',
        termOrMotif: 'Nome teofórico "Emanuel" (עִמָּנוּ אֵל — "Deus conosco")',
        literalSense: 'Título simbólico atribuído ao recém-nascido.',
        hermeneuticFunction:
          'Sintetiza a ambivalência teológica da presença de Deus: esperança de livramento aos fiéis e ameaça aos governantes infiéis.',
        caution:
          'Nomes simbólicos em Isaías (como Sear-Jasube, 7:3) comunicam mensagens proféticas ao povo.',
      },
      {
        id: 'dev-is7-3',
        deviceType: 'tipologia',
        termOrMotif: 'Sinal dinástico de preservação ligado ao Messias em Mateus 1:22–23',
        literalSense: 'Texto grego da LXX traduz הָעַלְמָה por ἡ παρθένος ("a virgem").',
        hermeneuticFunction:
          'Mateus cita a forma grega para demonstrar que a encarnação de Jesus consuma definitivamente a promessa de "Deus conosco".',
        caution:
          'A extensão tipológica não deve apagar a complexidade semântica do termo hebraico ʿalmâ no contexto de 734 a.C.',
      },
    ],
    testamentRelations: [
      {
        id: 'rel-is7-1',
        directionLabel: 'Desenvolvimento messiânico intra-isaiano (AT)',
        targetBookId: 'isa',
        targetBookName: 'Isaías',
        targetChapter: 9,
        targetVerse: 6,
        relationCategory: 'Ciclo real de Emanuel',
        continuityNote:
          'Retoma o motivo do nascimento de um filho real em contexto de crise assíria ("Porque um menino nos nasceu...").',
        fulfillmentOrContrastNote:
          'Eleva o retrato do herdeiro davídico ideal com títulos reais extraordinários.',
      },
      {
        id: 'rel-is7-2',
        directionLabel: 'Citação de cumprimento no NT',
        targetBookId: 'mat',
        targetBookName: 'Mateus',
        targetChapter: 1,
        targetVerse: 23,
        relationCategory: 'Citação direta via Septuaginta (LXX)',
        continuityNote:
          'Mateus introduz Is 7:14 com a fórmula de cumprimento (ἵνα πληρωθῇ) ao narrar o nascimento virginal de Jesus.',
        fulfillmentOrContrastNote:
          'Emprega plēróō em sentido tipológico-escatológico (preenchimento pleno do padrão da aliança), não meramente preditivo linear.',
      },
    ],
    historicalInterpretations: [
      {
        id: 'hist-is7-1',
        eraLabel: 'Tradição Judaica Clássica / Medieval (Rashi, Kimchi)',
        periodRange: 'Séc. XI–XIII',
        representativeSource: 'Comentário de Rashi e David Kimchi sobre Isaías',
        summary:
          'Identifica a ʿalmâ como a jovem esposa do rei Acaz (mãe de Ezequias) ou a esposa do próprio profeta Isaías, frisando que o sinal precisava ocorrer nos dias de Acaz.',
        methodologicalBasis:
          'Análise filológica de ʿalmâ ("jovem em idade núbil") e coerência com os vv. 15–16.',
      },
      {
        id: 'hist-is7-2',
        eraLabel: 'Patrística Cristã (Justino Mártir, Irineu, Jerônimo)',
        periodRange: 'Séc. II–V d.C.',
        representativeSource: 'Diálogo com Trifão (Justino) e Comentário a Isaías (Jerônimo)',
        summary:
          'Defende o sentido de concepção virginal já contido no oráculo (apoiado na LXX παρθένος) como profecia direta do nascimento de Cristo.',
        methodologicalBasis:
          'Leitura profético-cristológica e debate apologético sobre traduções gregas.',
      },
      {
        id: 'hist-is7-3',
        eraLabel: 'Exegese Contemporânea de Duplo Cumprimento / Tipologia',
        periodRange: 'Séc. XX–XXI',
        representativeSource: 'John Oswalt / Alec Motyer / Craig Blomberg',
        summary:
          'Reconhece um referente imediato no século VIII a.C. (ou nascimento simbólico da época) aliado a uma plenitude messiânica definitiva em Jesus conforme Mateus 1.',
        methodologicalBasis:
          'Hermenêutica histórico-gramatical integrada à teologia bíblica progressiva.',
      },
    ],
    interpretiveSchools: [
      {
        id: 'sch-is7-1',
        schoolName: 'Escola Histórico-Crítica / Contextual Estrita',
        corePrinciple:
          'Restringe o significado do oráculo estritamente ao horizonte histórico de 734 a.C.',
        applicationToPassage:
          'Vê Emanuel exclusivamente como criança contemporânea de Acaz (ex.: Ezequias ou filho de Isaías), tratando Mt 1:23 como reinterpretação posterior.',
        strengthsAndLimits:
          'Força: fidelidade à cronologia do v. 16. Limite: desconecta a leitura canônica cristã do texto do AT.',
      },
      {
        id: 'sch-is7-2',
        schoolName: 'Escola da Profecia Direta / Unilinear',
        corePrinciple:
          'Sustenta que certas profecias do AT saltam diretamente para o Messias futuro sem referente intermediário.',
        applicationToPassage:
          'Lê Is 7:14 exclusivamente sobre Maria e Jesus, entendendo que apenas o sinal futuro garantiria a perpetuidade da casa de Davi.',
        strengthsAndLimits:
          'Força: preserva leitura imediata de Mateus. Limite: enfrenta dificuldade para explicar como o crescimento da criança mediria a queda da Síria/Efraim nos dias de Acaz (v. 16).',
      },
      {
        id: 'sch-is7-3',
        schoolName: 'Escola Tipológica / Duplo Horizonte',
        corePrinciple:
          'Articula um cumprimento histórico inicial como tipo de uma consumação messiânica escatológica.',
        applicationToPassage:
          'Une o nascimento próximo no tempo de Acaz ao nascimento virginal de Jesus como clímax definitivo do princípio "Deus conosco".',
        strengthsAndLimits:
          'Força: faz justiça tanto ao v. 16 quanto a Mt 1:22–23. Limite: requer critérios claros de tipologia para não ser arbitrária.',
      },
    ],
    initialPossibilities: [
      {
        id: 'pos-is7-1',
        title: 'O texto conecta o crescimento do menino à queda de Arã e Efraim diante de Acaz',
        description:
          'Independentemente da identidade da mãe, os vv. 14–16 vinculam expressamente a infância da criança ao prazo histórico da crise siro-efraimita.',
        epistemicTier: 'text_affirms',
        textualBasis: 'Cláusula temporal explícita em Is 7:16 ("Antes que o menino saiba rejeitar o mal...").',
        origin: 'specimen',
      },
      {
        id: 'pos-is7-2',
        title: 'A ênfase imediata está na preservação dinástica e no juízo pela aliança assíria',
        description:
          'Infere-se que o nome "Deus conosco" serve tanto de garantia contra a deposição de Davi quanto de advertência ao rei incrédulo (v. 17).',
        epistemicTier: 'can_be_inferred',
        textualBasis: 'Sequência direta entre Is 7:14 e o anúncio da invasão assíria em 7:17–20.',
        origin: 'specimen',
      },
      {
        id: 'pos-is7-3',
        title: 'Cumprimento tipológico-messiânico em Jesus Cristo',
        description:
          'Compreensão teológica de que a promessa de "Deus conosco" atinge sua realização ontológica e redentora definitiva na encarnação (Mt 1:22–23).',
        epistemicTier: 'theological_interpretation',
        textualBasis: 'Teologia canônica cristã fundamentada na recepção do Evangelho de Mateus.',
        origin: 'specimen',
      },
      {
        id: 'pos-is7-4',
        title: 'Identidade histórica da ʿalmâ e alcance semântico exato em hebraico vs. LXX',
        description:
          'Permanece controverso se ʿalmâ (הָעַלְמָה) apontava para uma jovem específica da corte de Acaz, para a esposa de Isaías (cf. 8:3) ou se já implicava estritamente virgindade biológica antes da tradução grega παρθένος.',
        epistemicTier: 'remains_controversial',
        textualBasis: 'O léxico hebraico distingue ʿalmâ (jovem mulher em idade casadoura) de bĕtûlâ, enquanto a LXX verteu por παρθένος.',
        origin: 'specimen',
      },
    ],
  },
  'rev:1:12': {
    bookId: 'rev',
    bookName: 'Apocalipse',
    chapter: 1,
    verse: 12,
    reference: 'Apocalipse 1:12',
    testament: 'NT',
    isDemonstrativeSpecimen: true,
    passageText:
      '[Demonstração estrutural] E virei-me para ver quem falava comigo. E, virando-me, vi sete castiçais de ouro.  |  Καὶ ἐπέστρεψα βλέπειν τὴν φωνὴν ἥτις ἐλάλει μετ᾽ ἐμοῦ· καὶ ἐπιστρέψας εἶδον ἑπτὰ λυχνίας χρυσᾶς,',
    textNotice:
      'Dossiê demonstrativo acadêmico exibido até a conexão com textos bíblicos e bases hermenêuticas no Supabase.',
    contextLayers: {
      immediateContext:
        'Inicia a visão inaugural do Cristo glorificado em Patmos (Ap 1:12–20), imediatamente após a audição da voz semelhante a trombeta que ordena escrever às sete igrejas da Ásia (1:10–11).',
      historicalContext:
        'Final do século I d.C. (provavelmente sob Domiciano, c. 95 d.C.), dirigido a sete comunidades cristãs da província romana da Ásia Menor expostas ao culto imperial e à pressão social/econômica.',
      culturalContext:
        'O candelabro de sete braços (menorá) era símbolo central do santuário judaico e da presença de Deus; no mundo greco-romano, imagens cósmicas de sete astros e vestes sacerdotais evocavam soberania divina.',
      literaryContext:
        'Ponte visual entre o prólogo epistolar (1:1–8) e as sete cartas às igrejas (Ap 2–3), onde cada carta retoma títulos cristológicos extraídos exatamente desta visão inaugural.',
      literaryGenre: 'Literatura Apocalíptica · Profecia Epistolar',
      genrePrinciples:
        'Interpretar os símbolos primeiro pelas próprias explicações internas do livro (Ap 1:20 identifica expressamente os candeeiros como as sete igrejas) e pelos ecos do Antigo Testamento antes de buscar correspondências contemporâneas especulativas.',
    },
    literaryDevices: [
      {
        id: 'dev-rev1-1',
        deviceType: 'simbolismo',
        termOrMotif: 'Sete castiçais / candeeiros de ouro (ἑπτὰ λυχνίας χρυσᾶς)',
        literalSense: 'Suportes metálicos dourados para lâmpadas de azeite.',
        hermeneuticFunction:
          'O próprio texto interpreta em 1:20: representam as sete igrejas históricas da Ásia (e, simbolicamente pela plenitude do número sete, a Igreja diante de Deus).',
        caution:
          'Sempre verificar quando o texto apocalíptico decodifica explicitamente seu próprio símbolo (1:20) antes de propor alegorias externas.',
      },
      {
        id: 'dev-rev1-2',
        deviceType: 'tipologia',
        termOrMotif: 'Reconfiguração da Menorá do Tabernáculo (Êx 25) e de Zacarias 4',
        literalSense: 'De um candelabro único de sete braços para sete candeeiros individuais.',
        hermeneuticFunction:
          'Mostra Cristo caminhando em meio às comunidades dispersas como novo santuário vivo.',
        caution:
          'A pluralização dos sete candeeiros assinala continuidade e descontinuidade com o templo israelita.',
      },
      {
        id: 'dev-rev1-3',
        deviceType: 'profecia',
        termOrMotif: 'Visão teofânica inaugural que sustenta o julgamento e consolo das cartas',
        literalSense: 'Revelação simbólica ("significou" / ἐσήμανεν em 1:1).',
        hermeneuticFunction:
          'Estabelece a autoridade sacerdotal e judicial de Cristo sobre a história presente e futura.',
        caution:
          'Ap 1:1 emprega ἐσήμανεν ("comunicou por sinais/símbolos"), exigindo leitura simbólica prioritária.',
      },
    ],
    testamentRelations: [
      {
        id: 'rel-rev1-1',
        directionLabel: 'Modelo cúltico (AT)',
        targetBookId: 'exo',
        targetBookName: 'Êxodo',
        targetChapter: 25,
        targetVerse: 31,
        relationCategory: 'Mobiliário do Santuário',
        continuityNote:
          'Instrução para confeccionar um candelabro de ouro puro com sete lâmpadas diante da Arca.',
        fulfillmentOrContrastNote:
          'Passa de objeto único em Jerusalém para sete comunidades locais iluminadas por Cristo.',
      },
      {
        id: 'rel-rev1-2',
        directionLabel: 'Visão profética de fundo (AT)',
        targetBookId: 'zec',
        targetBookName: 'Zacarias',
        targetChapter: 4,
        targetVerse: 2,
        relationCategory: 'Alusão apocalíptica direta',
        continuityNote:
          'Visão de um candeeiro todo de ouro com sete lâmpadas simbolizando a obra pelo Espírito de YHWH.',
        fulfillmentOrContrastNote:
          'Amplia a promessa pós-exílica de luz e testemunho para a Igreja das nações.',
      },
    ],
    historicalInterpretations: [
      {
        id: 'hist-rev1-1',
        eraLabel: 'Leitura Antiga e Patrística (Victorino de Pettau, Ticônio, Agostinho)',
        periodRange: 'Séc. III–V d.C.',
        representativeSource: 'Regras Hermenêuticas de Ticônio / A Cidade de Deus (Agostinho)',
        summary:
          'Enfatizou o sentido espiritual-eclesial das sete igrejas como totalidade da Igreja militante na história presente.',
        methodologicalBasis:
          'Recapitulação simbólica e hermenêutica teológica.',
      },
      {
        id: 'hist-rev1-2',
        eraLabel: 'Escolas Clássicas da Interpretação do Apocalipse',
        periodRange: 'Séc. XVI–XXI',
        representativeSource: 'G. K. Beale / Richard Bauckham / Craig Koester',
        summary:
          'Compara quatro macroabordagens: Preterista (foco no séc. I), Historicista (eras da Igreja), Futurista (crise final futura) e Idealista/Eclética (padrões recorrentes até a consumação).',
        methodologicalBasis:
          'Classificação hermenêutica do gênero apocalíptico.',
      },
    ],
    interpretiveSchools: [
      {
        id: 'sch-rev1-1',
        schoolName: 'Abordagem Idealista / Simbólico-Canônica (Beale)',
        corePrinciple:
          'Lê os símbolos do Apocalipse à luz da teologia bíblica do AT para expressar verdades espirituais contínuas que culminam na Parusia.',
        applicationToPassage:
          'As sete igrejas são reais na Ásia Menor e, ao mesmo tempo, representativas da Igreja universal diante de Cristo.',
        strengthsAndLimits:
          'Força: respeita o texto de 1:20 e a estrutura simbólica. Limite: precisa manter ancoragem no contexto histórico real do séc. I.',
      },
      {
        id: 'sch-rev1-2',
        schoolName: 'Abordagem Preterista / Histórico-Contexto (Igreja Primitiva)',
        corePrinciple:
          'Prioriza o que a visão comunicava diretamente às sete congregações da Ásia Menor sob o Império Romano.',
        applicationToPassage:
          'Destaca o consolo pastoral e advertência moral para comunidades enfrentando sincretismo e culto imperial.',
        strengthsAndLimits:
          'Força: evita especulações geopolíticas modernas. Limite: versões extremas tendem a esvaziar o horizonte escatológico final.',
      },
      {
        id: 'sch-rev1-3',
        schoolName: 'Abordagem Historicista / Futurista Disposicional',
        corePrinciple:
          'Vê as sete igrejas ou visões seguintes como panorama sucessivo de eras eclesiásticas ou eventos escatológicos futuros.',
        applicationToPassage:
          'Propõe correspondências históricas ou futuras para além das cidades da Ásia.',
        strengthsAndLimits:
          'Força: estimula vigilância escatológica. Limite: não há no v. 12–20 indicação textual explícita de sucessão cronológica de séculos.',
      },
    ],
    initialPossibilities: [
      {
        id: 'pos-rev1-1',
        title: 'Os sete candeeiros representam as sete igrejas conforme decodificação explícita',
        description:
          'O próprio texto de Apocalipse 1:20 define explicitamente que "os sete candeeiros que viste são as sete igrejas".',
        epistemicTier: 'text_affirms',
        textualBasis: 'Declaração interpretativa direta do próprio locutor da visão em Ap 1:20.',
        origin: 'specimen',
      },
      {
        id: 'pos-rev1-2',
        title: 'A imagem evoca a menorá do santuário israelita e a profecia de Zacarias 4',
        description:
          'Infere-se que o pano de fundo cúltico de Êxodo 25 e Zacarias 4 informa o papel das igrejas como portadoras de luz diante de Deus.',
        epistemicTier: 'can_be_inferred',
        textualBasis: 'Vocabulário compartilhado na LXX (λυχνία χρυσῆ / ἑπτά) e presença sacerdotal em 1:13.',
        origin: 'specimen',
      },
      {
        id: 'pos-rev1-3',
        title: 'Significação universal das sete igrejas como símbolo da Igreja em toda a história',
        description:
          'Síntese teológica que estende o número sete de plenitude à totalidade das comunidades cristãs de todas as épocas.',
        epistemicTier: 'theological_interpretation',
        textualBasis: 'Teologia simbólica do número sete e recepção eclesiológica (Cânon Muratoriano, Agostinho).',
        origin: 'specimen',
      },
      {
        id: 'pos-rev1-4',
        title: 'Sistema global de leitura (Preterismo, Historicismo, Futurismo ou Idealismo)',
        description:
          'Permanece controverso entre escolas interpretativas se as sete igrejas simbolizam sete eras sucessivas da história da Igreja ou apenas a situação histórica/tipológica imediata.',
        epistemicTier: 'remains_controversial',
        textualBasis: 'O texto não formula explicitamente uma tabela de eras históricas sucessivas.',
        origin: 'specimen',
      },
    ],
  },
};

function buildStructuralTemplateDossier(
  book: HermeneuticsBookOption,
  chapter: number,
  verse: number,
  supabaseConnected: boolean,
): HermeneuticsPassageDossier {
  const reference = `${book.name} ${chapter}:${verse}`;
  return {
    bookId: book.id,
    bookName: book.name,
    chapter,
    verse,
    reference,
    testament: book.testament,
    isDemonstrativeSpecimen: false,
    supabaseConnected,
    passageText: `Passagem selecionada para investigação hermenêutica: ${reference} (${book.testament}).`,
    textNotice: supabaseConnected
      ? 'Nenhum dossiê hermenêutico pré-carregado foi encontrado para esta referência no Supabase. Organize abaixo sua investigação distinguindo os 4 níveis epistêmicos.'
      : 'Sem conexão com a base textual no Supabase, o Laboratório não fabrica dados históricos nem inventa interpretações como fatos. Selecione Salmos 23:1, Lucas 15:11, Isaías 7:14 ou Apocalipse 1:12 para ver dossiês demonstrativos completos, ou estruture sua própria investigação abaixo.',
    contextLayers: {
      immediateContext:
        'Delimite os versículos anteriores e posteriores da perícope e identifique o argumento central em curso.',
      historicalContext:
        'Documente quem escreveu, a quem se dirigia e qual situação histórica concreta motivou a passagem.',
      culturalContext:
        'Mapeie instituições sociais, práticas religiosas, símbolos cotidianos e pressupostos culturais do mundo bíblico.',
      literaryContext:
        'Verifique como esta perícope se articula com as seções vizinhas e com o propósito global do livro.',
      literaryGenre: `Gênero a confirmar conforme o livro de ${book.name} (${book.testament})`,
      genrePrinciples:
        'Aplique as regras próprias do gênero (narrativa, poesia/paralelismo, parábola, epístola, profecia ou apocalíptica) antes de formular conclusões.',
    },
    literaryDevices: [],
    testamentRelations: [],
    historicalInterpretations: [],
    interpretiveSchools: [],
    initialPossibilities: [
      {
        id: `tpl-aff-${book.id}-${chapter}-${verse}`,
        title: 'Registro inicial: O que o texto afirma explicitamente',
        description:
          'Descreva apenas os dados linguísticos e proposições diretas observáveis no texto de ' +
          reference +
          '.',
        epistemicTier: 'text_affirms',
        textualBasis: 'Observação direta do enunciado após verificação textual.',
        origin: 'specimen',
      },
    ],
  };
}

export function createHermeneuticsProvider(): HermeneuticsDataProvider {
  return {
    isSupabaseConfigured() {
      return readSupabaseConfig() !== null;
    },

    async loadPassageDossier(
      book: HermeneuticsBookOption,
      chapter: number,
      verse: number,
    ): Promise<HermeneuticsPassageDossier> {
      const config = readSupabaseConfig();
      const key = `${book.id}:${chapter}:${verse}`;

      if (config) {
        try {
          const res = await fetch(
            `${config.url}/rest/v1/rpc/dalet_hermeneutics_dossier`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                apikey: config.anonKey,
                Authorization: `Bearer ${config.anonKey}`,
              },
              body: JSON.stringify({
                p_book_id: book.id,
                p_chapter: chapter,
                p_verse: verse,
              }),
            },
          );
          if (res.ok) {
            const data =
              (await res.json()) as HermeneuticsPassageDossier | null;
            if (data && data.reference) {
              return { ...data, supabaseConnected: true };
            }
          }
        } catch {
          // Segue para modelo estrutural honesto sem inventar dados
        }
      }

      const specimen = SPECIMEN_DOSSIERS[key];
      if (specimen) {
        return {
          ...specimen,
          supabaseConnected: Boolean(config),
        };
      }

      return buildStructuralTemplateDossier(
        book,
        chapter,
        verse,
        Boolean(config),
      );
    },

    async requestGeminiAssist({
      dossier,
      possibilities,
      notes,
      focus,
    }): Promise<HermeneuticsGeminiAssistResult> {
      const contextSummary = [
        `Gênero: ${dossier.contextLayers.literaryGenre}`,
        `Contexto imediato: ${dossier.contextLayers.immediateContext}`,
        `Contexto histórico: ${dossier.contextLayers.historicalContext}`,
        `Contexto cultural: ${dossier.contextLayers.culturalContext}`,
        dossier.literaryDevices.length > 0
          ? `Figuras/recursos listados: ${dossier.literaryDevices
              .map((d) => `${d.deviceType}: ${d.termOrMotif}`)
              .join('; ')}`
          : '',
        dossier.interpretiveSchools.length > 0
          ? `Escolas catalogadas: ${dossier.interpretiveSchools
              .map((s) => s.schoolName)
              .join('; ')}`
          : '',
      ]
        .filter(Boolean)
        .join('\n');

      const possibilitiesSummary = possibilities
        .map((p) => `[${p.epistemicTier}] ${p.title}: ${p.description}`)
        .join('\n');

      const researcherSummary = [
        notes.immediateContextNotes
          ? `Notas de contexto: ${notes.immediateContextNotes}`
          : '',
        notes.literaryDevicesNotes
          ? `Notas de linguagem figurada/tipologia: ${notes.literaryDevicesNotes}`
          : '',
        notes.finalConclusion ? `Síntese provisória: ${notes.finalConclusion}` : '',
      ]
        .filter(Boolean)
        .join('\n');

      const res = await fetch('/api/hermeneutics/gemini-assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reference: dossier.reference,
          literaryGenre: dossier.contextLayers.literaryGenre,
          contextSummary,
          possibilitiesSummary,
          researcherSummary,
          researcherFocus: focus.trim(),
        }),
      });

      const data = (await res.json().catch(() => null)) as
        | HermeneuticsGeminiAssistResult
        | { error?: string }
        | null;

      if (!res.ok || !data) {
        const message =
          data && 'error' in data && data.error
            ? data.error
            : res.status === 429
              ? 'O limite de perguntas à IA foi atingido por agora. Tente de novo mais tarde.'
              : res.status === 503
                ? 'A IA ainda não está ligada neste ambiente. O restante do Dalet continua funcionando normalmente.'
                : 'A IA não respondeu agora. Tente de novo em instantes; se continuar, avise quem cuida do app.';
        throw new Error(message);
      }

      return data as HermeneuticsGeminiAssistResult;
    },
  };
}
