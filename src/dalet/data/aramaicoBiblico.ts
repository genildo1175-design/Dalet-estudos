/**
 * Enciclopédia de Idiomas — Lote 4: Aramaico Bíblico.
 * Texto editorial próprio, a partir de fatos gramaticais estabelecidos
 * e de obras em domínio público (ver BIBLIOGRAFIA_ARAMAICO). Nenhum
 * texto copiado de obra protegida. Os cartões do alfabeto quadrado
 * ficam na área Hebraico Bíblico do Laboratório — o aramaico bíblico
 * usa a mesma escrita; o significado e as ocorrências das palavras
 * ficam no Dicionário Strong e no interlinear. Liga-se, não se duplica.
 */
import type {
  ExercicioEnciclopedia,
  LeituraGuiada,
  SecaoEnciclopedia,
} from './enciclopediaIdiomas';

export const SECOES_ARAMAICO: SecaoEnciclopedia[] = [
  {
    id: 'laboratorio-ara-historia',
    titulo: 'História e dialetos',
    chamada:
      'A língua franca do Oriente antigo: do aramaico imperial dos persas às porções aramaicas de Daniel e Esdras, aos targuns e ao siríaco — um tronco, vários ramos declarados.',
    blocos: [
      {
        titulo: 'Do império assírio à língua do povo',
        texto:
          'O aramaico nasceu entre os arameus da Síria e tornou-se, do século VIII a.C. em diante, a língua de administração e comércio do Oriente: assírios, babilônios e persas governaram por ele. É o pano de fundo de 2 Reis 18.26, quando os oficiais de Ezequias pedem aos assírios que falem "em aramaico", porque entendiam, para o povo sobre o muro não entender. Depois do exílio, o aramaico foi entrando na vida diária de Judá ao lado do hebraico, até ser a língua falada na terra de Israel nos dias de Jesus — enquanto o hebraico permanecia a língua da Escritura e do culto. Dizer que Jesus "falava aramaico" é fato histórico bem estabelecido; reconstruir palavra por palavra o que ele disse exige cuidado, e é tratado adiante com selo próprio.',
        selo: 'fato',
        tabela: {
          cabecalho: ['Fase', 'Época aproximada', 'Onde aparece'],
          linhas: [
            ['Aramaico antigo', 'c. 1000–700 a.C.', 'Inscrições dos reinos arameus da Síria'],
            ['Aramaico imperial (oficial)', 'c. 700–200 a.C.', 'Administração persa; cartas de Elefantina; base do aramaico bíblico'],
            ['Aramaico bíblico', 'textos de Daniel e Esdras', 'Daniel 2.4b–7.28; Esdras 4.8–6.18; 7.12–26; Jeremias 10.11; Gênesis 31.47'],
            ['Aramaico médio / judaico', 'c. 200 a.C.–200 d.C.', 'Targuns, documentos de Qumran, fala da terra de Israel'],
            ['Aramaico tardio', 'c. 200–1200 d.C.', 'Siríaco (Edessa), aramaico judaico babilônico (Talmude), mandeu'],
          ],
        },
      },
      {
        titulo: 'Imperial, bíblico, targúmico, siríaco: não misturar',
        texto:
          'O aramaico bíblico é próximo do aramaico imperial, com coloração própria dos livros de Daniel e Esdras e vocalização massorética posterior. O aramaico dos targuns — as traduções/paráfrases aramaicas da Escritura lidas na sinagoga — é ramo judaico posterior, aparentado, mas não idêntico: quem lê Onkelos lê um primo, não o mesmo texto de Daniel. O siríaco é o dialeto de Edessa, com escrita própria (estrangela, serto) e grande literatura cristã, incluindo a Peshitta, a Bíblia siríaca. Comparar os ramos ilumina; fundi-los num "aramaico" único apaga as diferenças que o estudante precisa ver.',
        selo: 'fato',
        ouvir: [
          { texto: 'שְׁלָמָא', transliteracao: 'shelama', significado: 'a paz (estado enfático)' },
          { texto: 'מַלְכָּא', transliteracao: 'malka', significado: 'o rei (estado enfático)' },
          { texto: 'אֱלָהָא', transliteracao: 'elaha', significado: 'Deus, o Deus' },
        ],
      },
      {
        titulo: 'Onde o aramaico está na Bíblia hebraica',
        texto:
          'As porções aramaicas são delimitadas e conhecidas: Daniel 2.4b–7.28 (a troca acontece no meio do versículo 4 do capítulo 2, quando os caldeus falam ao rei "em aramaico"), Esdras 4.8–6.18 e 7.12–26 (cartas e decretos oficiais), Jeremias 10.11 (um versículo inteiro em aramaico no meio da profecia hebraica) e Gênesis 31.47 (o nome aramaico que Labão dá ao monte de pedras, Jegar-Saaduta, ao lado do nome hebraico de Jacó, Galeede). Fora isso, há palavras e nomes aramaicos esparsos. O restante do Antigo Testamento é hebraico — o aramaico não é "a língua original de toda a Bíblia", e afirmar isso seria erro.',
        selo: 'fato',
        tabela: {
          cabecalho: ['Passagem', 'Conteúdo', 'Observação'],
          linhas: [
            ['Daniel 2.4b–7.28', 'Sonhos, fornalha, escrita na parede, visões', 'Troca de língua no meio de 2.4; volta ao hebraico em 8.1'],
            ['Esdras 4.8–6.18', 'Cartas a Artaxerxes e Dario, decreto de Ciro', 'Documentos oficiais citados'],
            ['Esdras 7.12–26', 'Carta de Artaxerxes a Esdras', 'Documento oficial citado'],
            ['Jeremias 10.11', 'Sentença contra os ídolos', 'Versículo aramaico isolado'],
            ['Gênesis 31.47', 'Jegar-Saaduta', 'Duas palavras aramaicas de Labão'],
          ],
        },
      },
    ],
  },
  {
    id: 'laboratorio-ara-escrita',
    titulo: 'Escrita e fonologia',
    chamada:
      'A mesma escrita quadrada do hebraico, sons aparentados e diferenças que denunciam a língua: onde o hebraico tem sh, o aramaico tem t; onde o hebraico tem ts, o aramaico tem t ou ’.',
    blocos: [
      {
        titulo: 'Alfabeto quadrado comum, sem duplicar cartões',
        texto:
          'O aramaico bíblico escreve-se com as mesmas 22 letras quadradas do hebraico, da direita para a esquerda, com as cinco formas finais. Por isso este Laboratório não repete os cartões do alfabeto: eles ficam na área Hebraico Bíblico e valem aqui letra por letra. O que muda é o som e a gramática por trás das mesmas letras. A vocalização que lemos hoje (sinais massoréticos) foi fixada séculos depois dos textos, como no hebraico: é tradição de leitura fiel, não fotografia do som original — convenção declarada, como na pronúncia tiberiana do lote de hebraico.',
        selo: 'fato',
      },
      {
        titulo: 'Correspondências de som hebraico × aramaico',
        texto:
          'Hebraico e aramaico são línguas irmãs do semítico do noroeste, e as correspondências regulares permitem reconhecer cognatos: o hebraico sh corresponde muitas vezes ao aramaico t (hebraico shalosh, três × aramaico telat); o hebraico ts corresponde ao aramaico t ou ’ (hebraico erets, terra × aramaico ara‘/ar‘a); o hebraico z corresponde ao aramaico d (hebraico zahav, ouro × aramaico dehav); o hebraico ts inicial de tsedeq corresponde ao aramaico z em alguns casos (zidqa, justiça). Não são regras sem exceção, mas explicam por que a mesma raiz aparece com outra cara nas porções aramaicas.',
        selo: 'fato',
        tabela: {
          cabecalho: ['Hebraico', 'Aramaico', 'Exemplo'],
          linhas: [
            ['sh (שׁ)', 't (ת)', 'shalosh (três) × telat'],
            ['ts (צ)', 't (ת) ou ’ (ע)', 'erets (terra) × ar‘a'],
            ['z (ז)', 'd (ד)', 'zahav (ouro) × dehav'],
            ['-im (plural masc.)', '-in (־ִין)', 'melakhim × malkhin (reis)'],
            ['ha- (artigo prefixado)', '-a final (estado enfático)', 'ha-melekh × malka (o rei)'],
          ],
        },
        ouvir: [
          { texto: 'תְּלָת', transliteracao: 'telat', significado: 'três' },
          { texto: 'אַרְעָא', transliteracao: 'ar‘a', significado: 'a terra' },
          { texto: 'דְּהַב', transliteracao: 'dehav', significado: 'ouro' },
        ],
      },
      {
        titulo: 'Pronúncia neste Laboratório: limite declarado',
        texto:
          'Não há voz aramaica nos aparelhos comuns. Os botões de ouvir desta aba usam a voz hebraica do aparelho como aproximação declarada: as letras são as mesmas e muitos sons coincidem, mas o resultado é hebraico moderno lendo aramaico, não a pronúncia antiga reconstruída. Onde a aproximação enganaria — por exemplo, nas palavras de Jesus transmitidas em grego — não há botão de ouvir, e a transliteração é quem manda. Honestidade de ouvido: aproximação declarada vale mais que certeza fingida.',
        selo: 'hipotese',
      },
    ],
  },
  {
    id: 'laboratorio-ara-nome',
    titulo: 'Substantivo, estado enfático e pronomes',
    chamada:
      'A marca mais visível do aramaico: o artigo vai no fim da palavra. Malka é "o rei"; melekh, "rei". Quem entende o estado enfático lê Daniel sem tropeçar a cada linha.',
    blocos: [
      {
        titulo: 'Os três estados do substantivo',
        texto:
          'O substantivo aramaico tem três estados. O absoluto é a forma de dicionário e de predicação ("rei", "paz"). O construto liga ao genitivo seguinte, como no hebraico ("rei de..."). O enfático, terminado em -a, é o definido: malka, "o rei"; shelama, "a paz"; elaha, "Deus" (o Deus). Com o tempo, no aramaico posterior, o enfático perdeu a força de artigo e virou a forma comum — mas no aramaico bíblico a distinção ainda trabalha, e traduzi-la sempre por "o/a" ou nunca por "o/a" são dois erros opostos. No plural masculino enfático a terminação é -ayya (malkhayya, os reis); no feminino, -ata.',
        selo: 'fato',
        tabela: {
          cabecalho: ['Estado', 'Singular (rei)', 'Plural (reis)', 'Sentido'],
          linhas: [
            ['Absoluto', 'מֶלֶךְ melekh', 'מַלְכִין malkhin', 'rei / reis (indefinido, predicado)'],
            ['Construto', 'מֶלֶךְ melekh', 'מַלְכֵי malkhe', 'rei de... / reis de...'],
            ['Enfático', 'מַלְכָּא malka', 'מַלְכַיָּא malkhayya', 'o rei / os reis (definido)'],
          ],
        },
        ouvir: [
          { texto: 'מַלְכָּא', transliteracao: 'malka', significado: 'o rei' },
          { texto: 'מַלְכַיָּא', transliteracao: 'malkhayya', significado: 'os reis' },
          { texto: 'שָׁלוֹם', transliteracao: 'shalom', significado: 'paz (absoluto, cf. hebraico)' },
        ],
      },
      {
        titulo: 'Gênero, número e sufixos',
        texto:
          'Dois gêneros, masculino e feminino — o feminino frequentemente em -a/-ta (malku, reino, é feminino apesar da terminação; malkhuta, o reino, mostra o -ta). Plural masculino absoluto em -in, feminino em -an. Os sufixos pronominais colam no substantivo e na preposição como no hebraico: malkeh, "seu rei (dele)"; qodamohi, "diante dele" (Daniel 7.13); leh, "a ele/para ele". A preposição de objeto definido é yat em alguns dialetos; no bíblico, o objeto se marca pela ordem, pelo sufixo verbal ou pela preposição l- conforme o caso.',
        selo: 'fato',
      },
      {
        titulo: 'Pronomes e demonstrativos',
        texto:
          'Pronomes pessoais: ana (eu), ant (tu masc.), anti (tu fem.), hu (ele), hi (ela), anahna/anahnu (nós), antun (vós), hinnon/himmo (eles), hinnen (elas). O relativo é di — a palavrinha mais frequente das porções aramaicas: "que, o qual, de" — e também serve de genitivo ("malkuta di-Elaha", o reino de Deus) e de conjunção ("porque, para que" conforme o contexto). Demonstrativos: dena (este), da (esta), illekh/illek (aqueles). Interrogativos: man (quem?), ma (o quê?). Quem domina di, hu e os sufixos já destrava metade da leitura de Daniel.',
        selo: 'fato',
        tabela: {
          cabecalho: ['Aramaico', 'Leitura', 'Sentido'],
          linhas: [
            ['אֲנָה', 'ana', 'eu'],
            ['אַנְתְּ', 'ant', 'tu'],
            ['הוּא / הִיא', 'hu / hi', 'ele / ela'],
            ['אֲנַחְנָא', 'anahna', 'nós'],
            ['דִּי', 'di', 'que, o qual; de (genitivo)'],
            ['דְּנָה', 'dena', 'este'],
            ['מַן / מָה', 'man / ma', 'quem? / o quê?'],
          ],
        },
        ouvir: [
          { texto: 'אֲנָה', transliteracao: 'ana', significado: 'eu' },
          { texto: 'דִּי', transliteracao: 'di', significado: 'que, o qual, de' },
        ],
      },
    ],
  },
  {
    id: 'laboratorio-ara-verbo',
    titulo: 'Sistema verbal',
    chamada:
      'Raiz trilítera e troncos, como no hebraico, com nomes próprios: peal, pael, hafel e as formas com hit-. Perfeito e imperfeito como aspecto, particípio trabalhando como presente.',
    blocos: [
      {
        titulo: 'Os troncos: peal, pael, hafel, hitpeel',
        texto:
          'O verbo aramaico organiza-se em troncos sobre a raiz, paralelos aos do hebraico. Peal é o tronco simples (katav, escreveu). Pael dobra a segunda radical e intensifica ou torna factitivo (kattiv, escreveu com cuidado/registrou), correspondente ao piel hebraico. Hafel/af‘el prefixa ha-/a- e causa (haktev, fez escrever), correspondente ao hifil. As formas com hit- são reflexivas/passivas: hitpeel (passivo do peal), hitpaal (do pael), e o passivo interno peil (ketiv, foi escrito — daí "ketiv" da tradição massorética). A correspondência com os troncos hebraicos do lote 2 é real e ajuda; os nomes e alguns detalhes são próprios.',
        selo: 'fato',
        tabela: {
          cabecalho: ['Tronco', 'Marca', 'Valor', 'Paralelo hebraico'],
          linhas: [
            ['Peal', 'forma simples', 'ação simples: katav, escreveu', 'Qal'],
            ['Peil', 'vogal u/i interna', 'passivo: ketiv, foi escrito', '— (passivo interno)'],
            ['Pael', '2ª radical dobrada', 'intensivo/factitivo', 'Piel'],
            ['Hafel / Af‘el', 'prefixo ha-/a-', 'causativo: fez fazer', 'Hifil'],
            ['Hitpeel', 'prefixo hit-', 'reflexivo/passivo do peal', 'Nifal/Hitpael'],
            ['Hitpaal', 'hit- + dobra', 'reflexivo/passivo do pael', 'Hitpael'],
          ],
        },
      },
      {
        titulo: 'Perfeito, imperfeito, imperativo, particípio',
        texto:
          'Como no hebraico, perfeito (qatal) e imperfeito (yiqtol) marcam aspecto antes de tempo: ação vista como completa × ação em curso, habitual ou futura conforme o contexto. O imperativo forma-se do imperfeito sem prefixo. O infinitivo peal leva prefixo mi- (mikhtav, escrever). O particípio ativo (katev, escrevendo/que escreve) trabalha muito como presente e com o verbo hava (ser/estar) forma tempos compostos: hava katev, estava escrevendo; hava com particípio é a construção narrativa típica de Daniel — "haze haveit", eu estava olhando (Daniel 7.13). Sufixos de objeto colam no verbo como no hebraico.',
        selo: 'fato',
        tabela: {
          cabecalho: ['Forma', 'Exemplo (raiz ktb)', 'Sentido'],
          linhas: [
            ['Perfeito peal', 'כְּתַב katav', 'escreveu'],
            ['Imperfeito peal', 'יִכְתֻּב yikhtuv', 'escreverá / escreve'],
            ['Imperativo', 'כְּתֻב ketuv', 'escreve!'],
            ['Infinitivo', 'מִכְתַּב mikhtav', 'escrever'],
            ['Particípio ativo', 'כָּתֵב katev', 'escrevendo, que escreve'],
            ['Particípio passivo', 'כְּתִיב ketiv', 'escrito'],
          ],
        },
        ouvir: [
          { texto: 'כְּתַב', transliteracao: 'katav', significado: 'escreveu' },
          { texto: 'הֲוָה', transliteracao: 'hava', significado: 'foi, estava, aconteceu' },
        ],
      },
      {
        titulo: 'Verbos fracos e o verbo hava',
        texto:
          'As classes fracas repetem o padrão semítico: primeira radical nun assimila (yippol, cairá, de nefal), primeira yod/waw alterna, verbos ocos (qwm, levantar-se: qam, levantou-se) e terceira fraca (hava, ser; ata, vir; haza, ver). Hava merece atenção própria: como cópula ("era"), como auxiliar com particípio (tempo composto) e como "aconteceu que". Em Daniel 7, a visão anda no ritmo de hava + particípio — reconhecer a construção é reconhecer a narração.',
        selo: 'fato',
      },
    ],
  },
  {
    id: 'laboratorio-ara-sintaxe',
    titulo: 'Sintaxe e leitura das passagens',
    chamada:
      'Ordem mais livre que a do hebraico, genitivo com di, objeto antecipado e o estilo oficial das cartas de Esdras: como as porções aramaicas se leem de verdade.',
    blocos: [
      {
        titulo: 'Ordem da frase e ênfase',
        texto:
          'A ordem básica oscila entre verbo–sujeito–objeto e sujeito–objeto–verbo, esta última marca do aramaico imperial sob influência persa, visível nas cartas de Esdras. O objeto definido frequentemente vem antes do verbo, e o pronome de retomada amarra a frase: "malkuta... leh yehiv", o reino — a ele foi dado (Daniel 7.14). Negação com la (não) e al (não, com jussivo/imperativo). A partícula di cobre relativo, genitivo e subordinação; o contexto decide. Frases nominais sem cópula são comuns: "sholtaneh sholtan alam", o domínio dele é domínio eterno.',
        selo: 'fato',
      },
      {
        titulo: 'O estilo das cartas: Esdras e os decretos',
        texto:
          'Esdras 4–7 cita documentos: saudação oficial ("shelama gemir", paz completa), exposição ("leheve yedia le-malka", seja sabido ao rei), ordem com jussivo e ameaça de pena. Ler essas cartas é ler a burocracia persa em aramaico imperial — o mesmo mundo dos papiros de Elefantina. Daniel, ao contrário, mistura narrativa de corte e visão apocalíptica: o mesmo idioma, registros diferentes. Distinguir registro é parte da leitura acadêmica.',
        selo: 'fato',
        ouvir: [
          { texto: 'שְׁלָמָא', transliteracao: 'shelama', significado: 'paz (saudação oficial)' },
          { texto: 'מַלְכוּתָא', transliteracao: 'malkhuta', significado: 'o reino' },
        ],
      },
    ],
  },
  {
    id: 'laboratorio-ara-jesus',
    titulo: 'As palavras de Jesus em aramaico',
    chamada:
      'Talitha cumi, ephphatha, Eli Eli lama sabachthani: o que os evangelhos guardaram na língua falada, o que é hebraico e o que é aramaico — com a distinção declarada, sem exagero.',
    blocos: [
      {
        titulo: 'O que os evangelhos transcrevem',
        texto:
          'Os evangelhos, escritos em grego, transcrevem algumas palavras de Jesus na língua falada e as traduzem em seguida: talitha cumi, "menina, levanta-te" (Marcos 5.41); ephphatha, "abre-te" (Marcos 7.34); abba, "pai" (Marcos 14.36; Romanos 8.15; Gálatas 4.6); maranatha, "vem, Senhor" ou "o Senhor vem" (1 Coríntios 16.22, divisão das palavras discutida); e o grito da cruz (Mateus 27.46; Marcos 15.34). São ilhas de fala dentro do texto grego: preciosas como evidência da língua do ambiente, insuficientes para reconstruir discursos inteiros — o que se afirma além disso é hipótese e deve ser selado como tal.',
        selo: 'fato',
        tabela: {
          cabecalho: ['Transcrição grega', 'Leitura', 'Sentido', 'Onde'],
          linhas: [
            ['ταλιθα κουμ(ι)', 'talitha cumi', 'menina, levanta-te', 'Marcos 5.41'],
            ['εφφαθα', 'ephphatha', 'abre-te', 'Marcos 7.34'],
            ['αββα', 'abba', 'pai (estado enfático: o Pai)', 'Marcos 14.36'],
            ['μαρανα θα / μαραν αθα', 'maranatha', 'vem, Senhor / o Senhor vem', '1 Coríntios 16.22'],
            ['ηλι ηλι λεμα σαβαχθανι', 'Eli, Eli, lama sabachthani', 'Deus meu, Deus meu, por que me abandonaste?', 'Mateus 27.46'],
            ['ελωι ελωι λαμα σαβαχθανι', 'Eloi, Eloi, lama sabachthani', 'idem', 'Marcos 15.34'],
          ],
        },
      },
      {
        titulo: 'Eli × Eloi: hebraico e aramaico no grito da cruz',
        texto:
          'Mateus transcreve Eli, Eli — forma hebraica, eco direto do Salmo 22.1 ("Eli, Eli, lama azavtani"). Marcos transcreve Eloi, Eloi — forma aramaica (Elahi/Elohi, "meu Deus"). Sabachthani é aramaico (shevaqtani, abandonaste-me), não hebraico. A mistura é exatamente o que se espera de um ambiente bilíngue: a citação do salmo na língua da Escritura e da fala, ouvida e transcrita de dois modos, e os circunstantes entendendo "Elias" (Eliyah) onde se disse "Eli/Eloi" — o mal-entendido registrado nos dois evangelhos só funciona nesse ambiente de línguas próximas. Qual forma saiu exatamente da boca de Jesus é reconstrução; que as duas tradições guardam hebraico e aramaico lado a lado é o dado do texto.',
        selo: 'hipotese',
      },
      {
        titulo: 'Bar enash: o Filho do Homem',
        texto:
          'A expressão "Filho do Homem" dos evangelhos (grego ho huios tou anthropou) remete ao aramaico bar enash / bar nasha, "filho de homem, ser humano", e à figura de Daniel 7.13, "como um filho de homem" (ke-var enash) vindo com as nuvens do céu. Em aramaico corrente, bar nasha podia ser modo indireto de dizer "eu" ou "alguém"; em Daniel, é figura celeste que recebe domínio eterno. A leitura guiada deste lote é Daniel 7.13–14, justamente para o estudante ver a expressão na fonte aramaica antes de julgá-la nos evangelhos.',
        selo: 'fato',
        ouvir: [
          { texto: 'בַּר אֱנָשׁ', transliteracao: 'bar enash', significado: 'filho de homem, ser humano' },
        ],
      },
    ],
  },
];

export const LEITURA_DANIEL_7: LeituraGuiada[] = [
  {
    referencia: 'Daniel 7.13 — a vinda do filho de homem',
    palavras: [
      { texto: 'חָזֵה', transliteracao: 'haze', analise: 'particípio peal de haza (ver)', significado: 'olhando, vendo', strong: '—' },
      { texto: 'הֲוֵית', transliteracao: 'haveit', analise: 'perfeito de hava, 1ª pessoa', significado: 'eu estava (hava + particípio: estava olhando)', strong: '—' },
      { texto: 'בְּחֶזְוֵי', transliteracao: 'be-hezeve', analise: 'preposição be- + construto plural de hezu', significado: 'nas visões de', strong: '—' },
      { texto: 'לֵילְיָא', transliteracao: 'leilya', analise: 'substantivo enfático', significado: 'a noite', strong: '—' },
      { texto: 'וַאֲרוּ', transliteracao: 'va-aru', analise: 'waw + partícula de apresentação', significado: 'e eis', strong: '—' },
      { texto: 'עִם־עֲנָנֵי', transliteracao: 'im anane', analise: 'preposição im + construto plural', significado: 'com as nuvens de', strong: '—' },
      { texto: 'שְׁמַיָּא', transliteracao: 'shemayya', analise: 'substantivo enfático plural', significado: 'os céus', strong: 'H8065' },
      { texto: 'כְּבַר', transliteracao: 'ke-var', analise: 'preposição ke- (como) + construto de bar', significado: 'como um filho de', strong: 'H1247' },
      { texto: 'אֱנָשׁ', transliteracao: 'enash', analise: 'substantivo absoluto', significado: 'homem, ser humano', strong: '—' },
      { texto: 'אָתֵה', transliteracao: 'ate', analise: 'particípio peal de ata (vir)', significado: 'vindo', strong: '—' },
      { texto: 'הֲוָה', transliteracao: 'hava', analise: 'perfeito de hava, 3ª pessoa', significado: 'estava (vinha)', strong: '—' },
      { texto: 'וְעַד־עַתִּיק', transliteracao: 've-ad attiq', analise: 'waw + preposição ad + construto', significado: 'e até o Ancião de', strong: '—' },
      { texto: 'יוֹמַיָּא', transliteracao: 'yomayya', analise: 'substantivo enfático plural', significado: 'os dias', strong: '—' },
      { texto: 'מְטָה', transliteracao: 'meta', analise: 'perfeito peal de meta (chegar)', significado: 'chegou', strong: '—' },
      { texto: 'וּקְדָמוֹהִי', transliteracao: 'u-qodamohi', analise: 'waw + preposição qodam + sufixo dele', significado: 'e diante dele', strong: '—' },
      { texto: 'הַקְרְבוּהִי', transliteracao: 'haqrevuhi', analise: 'perfeito hafel de qarev + sufixo o', significado: 'fizeram-no chegar, apresentaram-no', strong: '—' },
    ],
  },
  {
    referencia: 'Daniel 7.14 — o domínio eterno',
    palavras: [
      { texto: 'וְלֵהּ', transliteracao: 've-leh', analise: 'waw + preposição l- + sufixo ele', significado: 'e a ele', strong: '—' },
      { texto: 'יְהִיב', transliteracao: 'yehiv', analise: 'perfeito peil (passivo) de yehav (dar)', significado: 'foi dado', strong: '—' },
      { texto: 'שָׁלְטָן', transliteracao: 'sholtan', analise: 'substantivo absoluto', significado: 'domínio, autoridade', strong: 'H7985' },
      { texto: 'וִיקָר', transliteracao: 'vi-qar', analise: 'waw + substantivo absoluto', significado: 'e honra, glória', strong: '—' },
      { texto: 'וּמַלְכוּ', transliteracao: 'u-malkhu', analise: 'waw + substantivo absoluto feminino', significado: 'e reino', strong: 'H4437' },
      { texto: 'וְכֹל', transliteracao: 've-khol', analise: 'waw + construto de kol', significado: 'e todos os', strong: '—' },
      { texto: 'עַמְמַיָּא', transliteracao: 'ammayya', analise: 'enfático plural de am', significado: 'os povos', strong: '—' },
      { texto: 'אֻמַּיָּא', transliteracao: 'ummayya', analise: 'enfático plural de umma', significado: 'as nações', strong: '—' },
      { texto: 'וְלִשָּׁנַיָּא', transliteracao: 've-lishanayya', analise: 'waw + enfático plural de lishan', significado: 'e as línguas', strong: '—' },
      { texto: 'לֵהּ', transliteracao: 'leh', analise: 'preposição l- + sufixo ele', significado: 'a ele', strong: '—' },
      { texto: 'יִפְלְחוּן', transliteracao: 'yiflehun', analise: 'imperfeito peal de pelah, 3ª plural', significado: 'servirão (culto/serviço)', strong: 'H6399' },
      { texto: 'שָׁלְטָנֵהּ', transliteracao: 'sholtaneh', analise: 'sholtan + sufixo dele', significado: 'o domínio dele', strong: 'H7985' },
      { texto: 'שָׁלְטָן', transliteracao: 'sholtan', analise: 'substantivo absoluto (predicado)', significado: 'é domínio', strong: 'H7985' },
      { texto: 'עָלַם', transliteracao: 'alam', analise: 'substantivo absoluto', significado: 'eterno, de eternidade', strong: 'H5957' },
      { texto: 'דִּי־לָא', transliteracao: 'di-la', analise: 'relativo di + negação la', significado: 'que não', strong: '—' },
      { texto: 'יֶעְדֵּה', transliteracao: 'ye‘de', analise: 'imperfeito peal de ada (passar)', significado: 'passará', strong: '—' },
      { texto: 'וּמַלְכוּתֵהּ', transliteracao: 'u-malkhuteh', analise: 'waw + malkhu enfático + sufixo dele', significado: 'e o reino dele', strong: 'H4437' },
      { texto: 'דִּי־לָא', transliteracao: 'di-la', analise: 'relativo di + negação la', significado: 'que não', strong: '—' },
      { texto: 'תִתְחַבַּל', transliteracao: 'tithabbal', analise: 'imperfeito hitpaal de habal (destruir)', significado: 'será destruído', strong: '—' },
    ],
  },
];

export const EXERCICIOS_ARAMAICO: ExercicioEnciclopedia[] = [
  {
    pergunta: 'מַלְכָּא (malka) significa:',
    opcoes: ['um rei qualquer', 'o rei', 'reis', 'reinar'],
    resposta: 1,
    explicacao:
      'A terminação -a é o estado enfático, o definido do aramaico: malka, "o rei". Melekh (absoluto) é "rei" indefinido ou predicado.',
  },
  {
    pergunta: 'Onde começa a porção aramaica de Daniel?',
    opcoes: [
      'Daniel 1.1, desde o início do livro',
      'No meio de Daniel 2.4, quando os caldeus falam ao rei',
      'Daniel 7.1, na visão das feras',
      'Daniel 12.1, no capítulo final',
    ],
    resposta: 1,
    explicacao:
      'A troca de língua acontece no meio de Daniel 2.4 ("os caldeus falaram ao rei em aramaico") e vai até 7.28; o capítulo 8 volta ao hebraico.',
  },
  {
    pergunta: 'הַקְרְבוּהִי (haqrevuhi, Daniel 7.13) está em qual tronco?',
    opcoes: ['Peal', 'Pael', 'Hafel (causativo)', 'Hitpeel'],
    resposta: 2,
    explicacao:
      'O prefixo ha- marca o hafel causativo: "fizeram-no chegar, apresentaram-no" — não "ele chegou" (isso seria o peal, qarev).',
  },
  {
    pergunta: 'חָזֵה הֲוֵית (haze haveit) constrói-se como:',
    opcoes: [
      'imperativo + objeto',
      'particípio + hava: "eu estava olhando"',
      'dois perfeitos seguidos',
      'infinitivo + negação',
    ],
    resposta: 1,
    explicacao:
      'Particípio com o verbo hava forma o tempo composto narrativo típico de Daniel: ação em curso no passado, "eu estava olhando".',
  },
  {
    pergunta: 'Eli (Mateus) × Eloi (Marcos) no grito da cruz:',
    opcoes: [
      'Os dois são grego',
      'Eli é forma hebraica; Eloi, aramaica; sabachthani é aramaico',
      'Os dois são latim',
      'Eli é aramaico e Eloi é hebraico',
    ],
    resposta: 1,
    explicacao:
      'Mateus guarda a forma hebraica do Salmo 22.1; Marcos, a aramaica. Sabachthani (shevaqtani) é aramaico nos dois — ambiente bilíngue, como o mal-entendido com Elias confirma.',
  },
  {
    pergunta: 'O siríaco é:',
    opcoes: [
      'o mesmo aramaico bíblico com outro nome',
      'o dialeto aramaico de Edessa, ramo tardio, com escrita própria',
      'uma língua grega da Síria',
      'o hebraico falado na Síria',
    ],
    resposta: 1,
    explicacao:
      'Siríaco é o aramaico tardio de Edessa (Peshitta, literatura cristã), aparentado ao bíblico, mas ramo distinto — comparar ilumina, fundir apaga.',
  },
];

export const BIBLIOGRAFIA_ARAMAICO: string[] = [
  'Kautzsch, Emil. Grammatik des Biblisch-Aramäischen. Leipzig, 1884 (domínio público; autor falecido em 1910).',
  'Strack, Hermann L. Grammatik des biblisch-Aramäischen. Leipzig, edições de 1896–1911 (domínio público).',
  'Brown, Charles Rufus. An Aramaic Method. 1884 (domínio público).',
  'Textos aramaicos de Daniel, Esdras, Jeremias e Gênesis no texto massorético (domínio público).',
  'Transcrições aramaicas dos evangelhos no texto grego do Novo Testamento (domínio público).',
];
