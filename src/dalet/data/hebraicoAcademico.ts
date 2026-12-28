/**
 * Enciclopédia de Idiomas — Lote 2: Hebraico Acadêmico.
 * Texto editorial próprio, a partir de fatos gramaticais estabelecidos
 * e de obras em domínio público (ver BIBLIOGRAFIA_HEBRAICO). Nenhum
 * texto copiado de obra protegida. Os cartões de alfabeto, vogais e
 * raízes ficam nas áreas introdutórias do Laboratório; o significado
 * e as ocorrências das palavras ficam no Dicionário Strong e no
 * interlinear — aqui liga-se, não se duplica.
 */

export type SeloAcademico = 'fato' | 'hipotese';

export const ROTULO_SELO: Record<SeloAcademico, string> = {
  fato: 'Fato estabelecido',
  hipotese: 'Hipótese declarada',
};

export interface BlocoAcademico {
  titulo: string;
  texto: string;
  selo?: SeloAcademico;
  /** Linhas de tabela: [coluna1, coluna2, ...] */
  tabela?: { cabecalho: string[]; linhas: string[][] };
  /** Palavras hebraicas com botão de pronúncia */
  ouvir?: { hebraico: string; transliteracao: string; significado: string }[];
}

export interface SecaoAcademica {
  id: string;
  titulo: string;
  chamada: string;
  blocos: BlocoAcademico[];
}

export const SECOES_HEBRAICO: SecaoAcademica[] = [
  {
    id: 'laboratorio-hebac-fonologia',
    titulo: 'Fonologia: sons, sílabas e acento',
    chamada:
      'Como o hebraico bíblico soa: classes de consoantes, begadkefat, guturais, estrutura da sílaba e lugar do acento. Os cartões de cada letra e de cada vogal ficam na área Hebraico Bíblico deste Laboratório; aqui estuda-se o sistema.',
    blocos: [
      {
        titulo: 'Classes de consoantes',
        texto:
          'As 22 consoantes se agrupam pelo ponto e pelo modo de articulação. O grupo importa porque as regras de vocalização, de dagesh e de compensação dependem dele: gutural não recebe dagesh forte, sibilante troca de lugar com o prefixo do hitpael, e assim por diante.',
        selo: 'fato',
        tabela: {
          cabecalho: ['Classe', 'Letras', 'Comportamento'],
          linhas: [
            ['Guturais', 'א ה ח ע (e ר em parte)', 'Não recebem dagesh forte; preferem vogais a (patah furtivum); a vogal anterior se alonga em compensação'],
            ['Begadkefat', 'ב ג ד כ פ ת', 'Som duro com dagesh lene (b, g, d, k, p, t), aspirado sem ele (v, gh, dh, kh, f, th)'],
            ['Sibilantes', 'ז ס שׂ שׁ צ', 'No hitpael, o tav do prefixo troca de lugar com a primeira radical (metátese)'],
            ['Enfáticas', 'ט צ ק', 'Articulação reforçada; o qof e o tet não têm equivalente exato em português'],
            ['Líquidas e nasais', 'ל מ נ ר', 'O nun final de sílaba se assimila à consoante seguinte com dagesh forte'],
            ['Semivogais (matres lectionis)', 'א ה ו י', 'Também servem de apoio gráfico para vogais longas: ו para o/u, י para i/e, ה final para a/e'],
          ],
        },
        ouvir: [
          { hebraico: 'בְּרֵאשִׁית', transliteracao: 'bereshit', significado: 'no princípio' },
          { hebraico: 'שָׁלוֹם', transliteracao: 'shalom', significado: 'paz, bem-estar' },
          { hebraico: 'אֱלֹהִים', transliteracao: 'elohim', significado: 'Deus' },
        ],
      },
      {
        titulo: 'Begadkefat e o dagesh',
        texto:
          'O ponto dentro da letra (dagesh) tem duas funções distintas que não se confundem: o dagesh lene marca o som duro das begadkefat depois de pausa ou de sílaba fechada; o dagesh forte marca consoante dobrada (geminação), típico do piel, do pual e do hitpael e da assimilação do nun. A mesma grafia, duas gramáticas: distingue-se pelo contexto — depois de vogal, o dagesh em begadkefat é em regra forte; no início de palavra ou após sílaba fechada, é lene.',
        selo: 'fato',
      },
      {
        titulo: 'Sílaba, shewa e acento',
        texto:
          'A sílaba hebraica é aberta (termina em vogal: קָ־טַל, qa-tal) ou fechada (termina em consoante: קַטְ־לָה). Vogal longa em sílaba aberta tende a permanecer; em sílaba fechada sem acento, encurta — é a lei que explica muitas alternâncias vocálicas na flexão. O shewa é vocal (pronunciado, início de sílaba) ou silencioso (fecha a sílaba); dois shewas seguidos no início da palavra fazem o primeiro virar hiriq. O acento cai em geral na última sílaba (milra) e, em formas com sufixo pesado ou em certos padrões, na penúltima (milel); o acento governa a redução de vogais: vogal pretônica em sílaba aberta se reduz a shewa.',
        selo: 'fato',
        ouvir: [
          { hebraico: 'קָטַל', transliteracao: 'qatal', significado: 'ele matou (verbo-modelo das gramáticas)' },
          { hebraico: 'מֶלֶךְ', transliteracao: 'melekh', significado: 'rei' },
          { hebraico: 'דָּבָר', transliteracao: 'davar', significado: 'palavra, coisa' },
        ],
      },
      {
        titulo: 'Pronúncia ensinada e pronúncia antiga',
        texto:
          'A pronúncia das salas de aula segue a tradição tiberiana registrada pelos massoretas (séculos VII–X d.C.), com simplificações modernas. A pronúncia do período do Primeiro Templo diferia em pontos como o valor do shin/sin, do ayin e das begadkefat aspiradas. O que se ensina aqui é a leitura tiberiana convencional — declarada como convenção, não como gravação do século X a.C.',
        selo: 'hipotese',
      },
    ],
  },
  {
    id: 'laboratorio-hebac-substantivo',
    titulo: 'Substantivo, artigo e pronomes',
    chamada:
      'Gênero, número, estado construto, sufixos pronominais, artigo definido, preposições inseparáveis, pronomes e adjetivo — a morfologia nominal completa.',
    blocos: [
      {
        titulo: 'Gênero e número',
        texto:
          'Dois gêneros (masculino e feminino) e três números (singular, plural e dual, este restrito a pares naturais e a medidas de tempo). O feminino singular termina em geral em ־ָה (-ah) ou ־ֶת/־ִית; o plural masculino em ־ִים (-im), o feminino em ־וֹת (-ot). Há exceções consagradas pelo uso — אָבוֹת (avot, pais) é masculino com terminação -ot; נָשִׁים (nashim, mulheres) é feminino com -im — e substantivos de gênero comum ou duplo.',
        selo: 'fato',
        tabela: {
          cabecalho: ['Forma', 'Exemplo', 'Leitura'],
          linhas: [
            ['Masc. singular', 'סוּס', 'sus — cavalo'],
            ['Masc. plural', 'סוּסִים', 'susim — cavalos'],
            ['Fem. singular', 'סוּסָה', 'susah — égua'],
            ['Fem. plural', 'סוּסוֹת', 'susot — éguas'],
            ['Dual', 'יָדַיִם', 'yadayim — as duas mãos'],
            ['Dual de tempo', 'יוֹמַיִם', 'yomayim — dois dias'],
          ],
        },
        ouvir: [
          { hebraico: 'סוּסִים', transliteracao: 'susim', significado: 'cavalos' },
          { hebraico: 'יָדַיִם', transliteracao: 'yadayim', significado: 'as duas mãos' },
        ],
      },
      {
        titulo: 'Estado construto (semikhut)',
        texto:
          'Para dizer “palavra do rei”, o hebraico encosta os dois substantivos: o primeiro vai ao estado construto (forma reduzida, sem artigo, acento deslocado) e o segundo ao estado absoluto, carregando a definição dos dois: דְּבַר־הַמֶּלֶךְ (devar-hamelekh). A cadeia pode ter vários elos e só o último recebe artigo ou sufixo. O construto expressa posse, matéria, qualidade e relação genitiva em geral — é a construção nominal central da língua.',
        selo: 'fato',
        tabela: {
          cabecalho: ['Absoluto', 'Construto', 'Exemplo'],
          linhas: [
            ['דָּבָר davar', 'דְּבַר devar', 'דְּבַר יְהוָה — palavra do SENHOR'],
            ['בַּיִת bayit', 'בֵּית bet', 'בֵּית אֱלֹהִים — casa de Deus'],
            ['מֶלֶךְ melekh', 'מֶלֶךְ melekh', 'מֶלֶךְ יִשְׂרָאֵל — rei de Israel'],
            ['תּוֹרָה torah', 'תּוֹרַת torat', 'תּוֹרַת מֹשֶׁה — lei de Moisés'],
            ['בָּנִים banim', 'בְּנֵי bene', 'בְּנֵי יִשְׂרָאֵל — filhos de Israel'],
          ],
        },
        ouvir: [
          { hebraico: 'בֵּית אֱלֹהִים', transliteracao: 'bet elohim', significado: 'casa de Deus' },
          { hebraico: 'בְּנֵי יִשְׂרָאֵל', transliteracao: 'bene yisrael', significado: 'filhos de Israel' },
        ],
      },
      {
        titulo: 'Sufixos pronominais no substantivo',
        texto:
          'A posse se expressa por sufixo colado ao substantivo em forma construta: סוּסִי (meu cavalo), סוּסְךָ (teu cavalo), סוּסוֹ (cavalo dele), סוּסָהּ (dela), סוּסֵנוּ (nosso), סוּסְכֶם (vosso), סוּסָם (deles). No plural, a base muda (סוּסַי, meus cavalos). Os mesmos sufixos, com ajustes, servem às preposições e, em forma própria, ao verbo como objeto.',
        selo: 'fato',
      },
      {
        titulo: 'Artigo e preposições inseparáveis',
        texto:
          'Não há artigo indefinido. O definido é o prefixo הַ־ com dagesh forte na consoante seguinte (הַמֶּלֶךְ, o rei); diante de gutural, a vogal se alonga em compensação (הָאָרֶץ, a terra; הֶהָרִים, os montes). As preposições בְּ (em, com), כְּ (como) e לְ (para) se colam à palavra seguinte e absorvem o artigo: בַּבַּיִת (na casa), לַמֶּלֶךְ (para o rei). A conjunção וְ (e) também é prefixo e muda de vogal diante de labial e de shewa: וּמֶלֶךְ (e um rei).',
        selo: 'fato',
        ouvir: [
          { hebraico: 'הַמֶּלֶךְ', transliteracao: 'hamelekh', significado: 'o rei' },
          { hebraico: 'הָאָרֶץ', transliteracao: 'haarets', significado: 'a terra' },
          { hebraico: 'בַּבַּיִת', transliteracao: 'babayit', significado: 'na casa' },
        ],
      },
      {
        titulo: 'Pronomes pessoais, demonstrativos e relativos',
        texto:
          'Pronomes independentes: אֲנִי/אָנֹכִי (eu), אַתָּה (tu, m.), אַתְּ (tu, f.), הוּא (ele), הִיא (ela), אֲנַחְנוּ (nós), אַתֶּם/אַתֵּן (vós), הֵם/הֵנָּה (eles/elas). Demonstrativos: זֶה (este), זֹאת (esta), אֵלֶּה (estes); distantes com הוּא/הִיא. O relativo é אֲשֶׁר, invariável, muitas vezes retomado por sufixo na oração. Interrogativos: מִי (quem), מָה (o quê).',
        selo: 'fato',
      },
      {
        titulo: 'Adjetivo',
        texto:
          'O adjetivo concorda em gênero, número e definição com o substantivo e vem depois dele: מֶלֶךְ גָּדוֹל (um grande rei), הַמֶּלֶךְ הַגָּדוֹל (o grande rei). Sem artigo no adjetivo, a frase vira predicação: הַמֶּלֶךְ גָּדוֹל (o rei é grande) — distinção que decide traduções. Comparativo com מִן (מִמֶּנּוּ, do que ele) e superlativo pelo artigo ou por construto (קֹדֶשׁ קֳדָשִׁים, santíssimo).',
        selo: 'fato',
        ouvir: [
          { hebraico: 'מֶלֶךְ גָּדוֹל', transliteracao: 'melekh gadol', significado: 'um grande rei' },
          { hebraico: 'טוֹב', transliteracao: 'tov', significado: 'bom' },
        ],
      },
    ],
  },
  {
    id: 'laboratorio-hebac-verbo',
    titulo: 'Sistema verbal: os sete troncos',
    chamada:
      'A raiz trilítera e os sete binyanim — qal, nifal, piel, pual, hifil, hofal, hitpael — com perfeito, imperfeito, imperativo, infinitivos, particípios e as classes de verbos fracos.',
    blocos: [
      {
        titulo: 'Raiz e tronco (binyan)',
        texto:
          'Quase todo verbo nasce de uma raiz de três consoantes (ק־ט־ל, matar, é o modelo das gramáticas) inserida num molde vocálico chamado tronco ou binyan. O tronco modula voz e valência: simples, passiva, intensiva, causativa, reflexiva. Nem toda raiz ocorre em todos os troncos, e o significado exato de cada ocorrência se confere no léxico — o Dicionário Strong deste aplicativo traz as ocorrências reais de cada raiz.',
        selo: 'fato',
        tabela: {
          cabecalho: ['Tronco', 'Marca', 'Valor típico', 'Exemplo (raiz קדשׁ)'],
          linhas: [
            ['Qal', '—', 'ação simples ativa', 'קָדַשׁ — foi santo'],
            ['Nifal', 'prefixo נִ־', 'passiva/reflexiva do qal', 'נִקְדַּשׁ — foi santificado'],
            ['Piel', 'dagesh na 2ª radical', 'intensiva, factitiva, denominativa', 'קִדֵּשׁ — santificou'],
            ['Pual', 'dagesh + vogal u', 'passiva do piel', 'קֻדַּשׁ — foi santificado'],
            ['Hifil', 'prefixo הִ־', 'causativa', 'הִקְדִּישׁ — consagrou'],
            ['Hofal', 'prefixo הָ־/הֻ־', 'passiva do hifil', 'הָקְדַּשׁ — foi consagrado'],
            ['Hitpael', 'prefixo הִתְ־ + dagesh', 'reflexiva/recíproca', 'הִתְקַדֵּשׁ — santificou-se'],
          ],
        },
        ouvir: [
          { hebraico: 'קִדֵּשׁ', transliteracao: 'qidesh', significado: 'ele santificou (piel)' },
          { hebraico: 'הִתְקַדֵּשׁ', transliteracao: 'hitqadesh', significado: 'ele se santificou (hitpael)' },
        ],
      },
      {
        titulo: 'Perfeito e imperfeito (aspecto, não tempo)',
        texto:
          'O hebraico bíblico não flexiona tempo como o português: flexiona aspecto. O perfeito (qatal) apresenta a ação como completa — passado em narrativa, mas também presente de estado e futuro profético de certeza. O imperfeito (yiqtol) apresenta a ação como incompleta — futuro, hábito, desejo, possibilidade. Quem decide a tradução é o contexto, não a forma isolada; por isso o mesmo verbo aparece traduzido de modos diferentes sem erro do tradutor.',
        selo: 'fato',
        tabela: {
          cabecalho: ['Pessoa', 'Perfeito qal', 'Imperfeito qal'],
          linhas: [
            ['eu', 'קָטַלְתִּי qatalti', 'אֶקְטֹל eqtol'],
            ['tu (m.)', 'קָטַלְתָּ qatalta', 'תִּקְטֹל tiqtol'],
            ['tu (f.)', 'קָטַלְתְּ qatalt', 'תִּקְטְלִי tiqteli'],
            ['ele', 'קָטַל qatal', 'יִקְטֹל yiqtol'],
            ['ela', 'קָטְלָה qatelah', 'תִּקְטֹל tiqtol'],
            ['nós', 'קָטַלְנוּ qatalnu', 'נִקְטֹל niqtol'],
            ['vós (m.)', 'קְטַלְתֶּם qetaltem', 'תִּקְטְלוּ tiqtelu'],
            ['eles', 'קָטְלוּ qatelu', 'יִקְטְלוּ yiqtelu'],
          ],
        },
      },
      {
        titulo: 'Imperativo, infinitivos e particípios',
        texto:
          'O imperativo só existe na 2ª pessoa e só nos troncos ativos (קְטֹל, mata tu); para as outras pessoas usa-se o imperfeito com valor jussivo/coortativo (יִקְטֹל, mate ele; אֶקְטְלָה, matarei eu / deixe-me matar). Há dois infinitivos: o absoluto (קָטוֹל), que reforça o verbo finito (מוֹת תָּמוּת, certamente morrerás, Gn 2.17) e o construto (קְטֹל), que funciona como substantivo verbal com preposições e sufixos (בְּקָטְלוֹ, quando ele matou). O particípio ativo (קֹטֵל) e o passivo (קָטוּל) servem de adjetivo, substantivo e predicado de presente.',
        selo: 'fato',
        ouvir: [
          { hebraico: 'שְׁמַע', transliteracao: 'shema', significado: 'ouve! (imperativo)' },
          { hebraico: 'מוֹת תָּמוּת', transliteracao: 'mot tamut', significado: 'certamente morrerás (Gn 2.17)' },
        ],
      },
      {
        titulo: 'Verbos fracos: as classes',
        texto:
          'Verbo forte é o de três consoantes firmes. Verbo fraco tem radical gutural, semivogal ou repetida, e cada classe desvia do paradigma de modo previsível. Reconhecer a classe é metade da análise morfológica; a outra metade é reconhecer o tronco.',
        selo: 'fato',
        tabela: {
          cabecalho: ['Classe', 'Exemplo', 'Desvio típico'],
          linhas: [
            ['I gutural', 'עָמַד amad — pôs-se de pé', 'shewa composto, sem dagesh'],
            ['II gutural', 'שָׁאַל shaal — perguntou', 'patah furtivum, vogal a'],
            ['III gutural', 'שָׁלַח shalakh — enviou', 'patah furtivum final'],
            ['I nun', 'נָפַל nafal — caiu', 'nun assimila com dagesh: יִפֹּל'],
            ['I yod/waw', 'יָשַׁב yashav — sentou-se', 'imperfeito יֵשֵׁב, imperativo שֵׁב'],
            ['II waw/yod (ocos)', 'קוּם qum — levantar-se', 'vogal longa no meio: קָם, יָקוּם'],
            ['III he', 'בָּנָה banah — construiu', 'he cai diante de sufixo vocálico'],
            ['Geminados', 'סָבַב savav — rodeou', '2ª e 3ª radicais iguais, contração'],
            ['Duplamente fracos', 'נָשָׂא nasa — levantou', 'combina desvios de duas classes'],
          ],
        },
        ouvir: [
          { hebraico: 'יָשַׁב', transliteracao: 'yashav', significado: 'ele se sentou / habitou' },
          { hebraico: 'קוּם', transliteracao: 'qum', significado: 'levanta-te!' },
        ],
      },
      {
        titulo: 'Sufixos de objeto no verbo',
        texto:
          'O objeto pronominal cola no verbo: קְטָלוֹ (matou-o), קְטָלַנִי (matou-me), יִקְטְלֵנִי (matar-me-á). A forma do verbo muda com o sufixo (vogal de ligação, acento). É por isso que uma palavra hebraica pode valer uma frase portuguesa inteira — e por que a análise do interlinear separa os morfemas.',
        selo: 'fato',
      },
    ],
  },
  {
    id: 'laboratorio-hebac-sintaxe',
    titulo: 'Sintaxe: como a frase se monta',
    chamada:
      'Ordem das palavras, waw consecutivo, orações nominais e verbais, negação, perguntas e a cadeia narrativa — a gramática da frase.',
    blocos: [
      {
        titulo: 'Ordem e oração nominal',
        texto:
          'A narrativa clássica prefere verbo–sujeito–objeto (וַיֹּאמֶר אֱלֹהִים, e disse Deus). Sujeito antes do verbo marca ênfase, contraste ou fundo da cena. Sem verbo “ser” no presente, a oração nominal justapõe sujeito e predicado: יְהוָה רֹעִי (o SENHOR é meu pastor, Sl 23.1); o verbo הָיָה entra para passado, futuro e vir-a-ser.',
        selo: 'fato',
        ouvir: [
          { hebraico: 'יְהוָה רֹעִי', transliteracao: 'adonai roi', significado: 'o SENHOR é meu pastor (Sl 23.1)' },
        ],
      },
      {
        titulo: 'Waw consecutivo: o motor da narrativa',
        texto:
          'A cadeia narrativa do hebraico clássico anda com o waw consecutivo: וַיִּקְטֹל (wayyiqtol) encadeia passados em sequência — “e então ele matou, e então...” — e וְקָטַל (weqatal) encadeia futuros e instruções depois de um primeiro verbo. É a forma mais frequente da prosa bíblica; reconhecê-la é reconhecer onde a história avança e onde ela pausa para fundo, fala ou comentário.',
        selo: 'fato',
        ouvir: [
          { hebraico: 'וַיֹּאמֶר אֱלֹהִים', transliteracao: 'wayomer elohim', significado: 'e disse Deus (Gn 1.3)' },
          { hebraico: 'וַיְהִי־אוֹר', transliteracao: 'wayehi-or', significado: 'e houve luz (Gn 1.3)' },
        ],
      },
      {
        titulo: 'Negação e perguntas',
        texto:
          'לֹא nega fato (não, nunca); אַל nega desejo e ordem (não faças); אֵין nega existência e posse (não há, não tenho: אֵין־לִי, não tenho). Pergunta de sim/não leva a partícula הֲ־ prefixada (הֲשֹׁמֵר אָחִי אָנֹכִי, sou eu guardador do meu irmão?, Gn 4.9); perguntas de conteúdo usam מִי, מָה, אֵיפֹה, מָתַי, לָמָּה.',
        selo: 'fato',
        ouvir: [
          { hebraico: 'הֲשֹׁמֵר אָחִי אָנֹכִי', transliteracao: 'hashomer akhi anokhi', significado: 'sou eu guardador do meu irmão? (Gn 4.9)' },
        ],
      },
      {
        titulo: 'Subordinação e partículas',
        texto:
          'אֲשֶׁר introduz relativo e também “que/porque” conforme o contexto; כִּי cobre porque, que, quando e o “certamente” enfático; אִם é condição real (se), לוּ condição irreal; לְמַעַן finalidade (para que); עַד limite (até que); פֶּן receio (para que não). A partícula אֵת marca o objeto direto definido e some diante de objeto indefinido — sinal prático para achar o objeto na frase.',
        selo: 'fato',
      },
    ],
  },
];

export interface ExercicioHebraico {
  pergunta: string;
  opcoes: string[];
  resposta: number;
  explicacao: string;
}

export const EXERCICIOS_HEBRAICO: ExercicioHebraico[] = [
  {
    pergunta: 'Em דְּבַר־הַמֶּלֶךְ (devar-hamelekh), por que דָּבָר perdeu a primeira vogal longa?',
    opcoes: [
      'Porque está no estado construto, com acento deslocado para o termo seguinte',
      'Porque é plural',
      'Porque o artigo הַ־ apaga vogais',
    ],
    resposta: 0,
    explicacao:
      'No construto, o primeiro substantivo se reduz e o acento principal cai no segundo termo, que carrega a definição: “palavra do rei”.',
  },
  {
    pergunta: 'קִדֵּשׁ (qidesh, ele santificou) está em qual tronco?',
    opcoes: ['Qal', 'Piel', 'Hifil'],
    resposta: 1,
    explicacao:
      'O dagesh forte na segunda radical (דּ) com vogais i-e é a marca do piel, aqui factitivo: tornar santo.',
  },
  {
    pergunta: 'הַמֶּלֶךְ גָּדוֹל significa:',
    opcoes: ['o grande rei', 'o rei é grande', 'um grande rei'],
    resposta: 1,
    explicacao:
      'Adjetivo sem artigo depois de substantivo definido é predicado: oração nominal, “o rei é grande”. Com artigo nos dois, seria “o grande rei”.',
  },
  {
    pergunta: 'וַיֹּאמֶר (wayomer) em Gênesis 1.3 é:',
    opcoes: [
      'imperfeito simples com valor de futuro',
      'waw consecutivo (wayyiqtol), passado narrativo em cadeia',
      'imperativo',
    ],
    resposta: 1,
    explicacao:
      'O waw com patah e dagesh seguinte forma o wayyiqtol, o motor da narrativa: “e disse”, em sequência com os atos anteriores.',
  },
  {
    pergunta: 'יֵשֵׁב (yeshev, ele se sentará/habitará) vem de qual classe de verbo fraco?',
    opcoes: ['I nun', 'I yod', 'III he'],
    resposta: 1,
    explicacao:
      'A raiz é ישׁב (yod-shin-bet): no imperfeito o yod inicial cai e a vogal do prefixo se alonga: יֵשֵׁב.',
  },
  {
    pergunta: 'Para dizer “não faças isso” (ordem negativa), o hebraico usa:',
    opcoes: ['לֹא + perfeito', 'אַל + imperfeito (jussivo)', 'אֵין + particípio'],
    resposta: 1,
    explicacao:
      'אַל nega vontade e ordem; לֹא nega fato. “Não matarás” de Êxodo 20 é לֹא תִרְצָח — proibição permanente, com לֹא.',
  },
];

export interface PalavraLeitura {
  hebraico: string;
  transliteracao: string;
  analise: string;
  significado: string;
  strong: string;
}

export const LEITURA_GENESIS_1: { referencia: string; palavras: PalavraLeitura[] }[] = [
  {
    referencia: 'Gênesis 1.1',
    palavras: [
      { hebraico: 'בְּרֵאשִׁית', transliteracao: 'bereshit', analise: 'preposição בְּ + substantivo em construto', significado: 'no princípio de', strong: 'H7225' },
      { hebraico: 'בָּרָא', transliteracao: 'bara', analise: 'qal perfeito 3ª masc. sing.', significado: 'criou', strong: 'H1254' },
      { hebraico: 'אֱלֹהִים', transliteracao: 'elohim', analise: 'substantivo masc. plural de majestade, sujeito', significado: 'Deus', strong: 'H0430' },
      { hebraico: 'אֵת', transliteracao: 'et', analise: 'partícula do objeto direto definido', significado: '(marca o objeto)', strong: 'H0853' },
      { hebraico: 'הַשָּׁמַיִם', transliteracao: 'hashamayim', analise: 'artigo + substantivo dual/plural', significado: 'os céus', strong: 'H8064' },
      { hebraico: 'וְאֵת', transliteracao: 'weet', analise: 'conjunção וְ + partícula do objeto', significado: 'e', strong: 'H0853' },
      { hebraico: 'הָאָרֶץ', transliteracao: 'haarets', analise: 'artigo (vogal alongada diante de gutural) + substantivo fem.', significado: 'a terra', strong: 'H0776' },
    ],
  },
  {
    referencia: 'Gênesis 1.3',
    palavras: [
      { hebraico: 'וַיֹּאמֶר', transliteracao: 'wayomer', analise: 'waw consecutivo + qal imperfeito 3ª masc. sing. (raiz אמר)', significado: 'e disse', strong: 'H0559' },
      { hebraico: 'אֱלֹהִים', transliteracao: 'elohim', analise: 'sujeito', significado: 'Deus', strong: 'H0430' },
      { hebraico: 'יְהִי', transliteracao: 'yehi', analise: 'qal imperfeito jussivo 3ª masc. sing. de היה', significado: 'haja / seja', strong: 'H1961' },
      { hebraico: 'אוֹר', transliteracao: 'or', analise: 'substantivo masc. sing., sujeito do jussivo', significado: 'luz', strong: 'H0216' },
      { hebraico: 'וַיְהִי־אוֹר', transliteracao: 'wayehi-or', analise: 'waw consecutivo + היה + substantivo', significado: 'e houve luz', strong: 'H1961' },
    ],
  },
];

export const BIBLIOGRAFIA_HEBRAICO: string[] = [
  'Gesenius, W. Hebrew Grammar, ed. E. Kautzsch, trad. A. E. Cowley (Oxford, 1910) — domínio público.',
  'Driver, S. R. A Treatise on the Use of the Tenses in Hebrew (3ª ed., 1892) — domínio público.',
  'Davidson, A. B. Hebrew Syntax (3ª ed., 1901) — domínio público.',
  'Texto hebraico: Bíblia Hebraica, tradição massorética tiberiana (texto antigo, domínio público).',
];
