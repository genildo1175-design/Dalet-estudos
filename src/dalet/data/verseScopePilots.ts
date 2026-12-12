export type VerseScopeStepTone = 'emerald' | 'blue' | 'amber' | 'rose' | 'violet';

export interface VerseScopeStepCard {
  number: 1 | 2 | 3 | 4 | 5;
  tone: VerseScopeStepTone;
  title: string;
  body: string;
}

export interface VerseScopeTraditionEntry {
  title: string;
  summary: string;
  textSupport: string;
  interpretiveStep: string;
  limit: string;
}

export interface VerseScopePilotDossier {
  key: string;
  reference: string;
  contextBadge: string;
  verseQuote: string;
  realQuestion: string;
  textBoundary: string;
  steps: VerseScopeStepCard[];
  traditions: VerseScopeTraditionEntry[];
  consensusBody: string;
  pilotSources: string[];
  methodologyNote: string;
}

export const VERSE_SCOPE_PILOTS: Record<string, VerseScopePilotDossier> = {
  'gen:1:1': {
    key: 'gen:1:1',
    reference: 'Gênesis 1:1',
    contextBadge: 'EXIGE CONTEXTO',
    verseQuote: '“No princípio criou Deus o céu e a terra.”',
    realQuestion:
      'Gênesis 1:1 é uma frase completa e independente, ou uma oração que descreve o estado do mundo quando Deus começou a agir?',
    textBoundary:
      'A maioria da tradição de leitura, cristã e judaica, toma 1:1 como frase independente: o início absoluto de tudo. A leitura subordinada é gramaticalmente possível, mas rara, e muda o ponto de partida de “o começo do tempo” para “um estado que já existia antes da ação organizadora de Deus”.',
    steps: [
      {
        number: 1,
        tone: 'emerald',
        title: 'Está escrito',
        body: 'O sujeito é Elohim (אֱלֹהִים, H0430), e o verbo é bara (בָּרָא, H1254), usado no Antigo Testamento sempre com Deus como sujeito, nunca com um ser humano. O objeto, “os céus e a terra” (אֵת הַשָּׁמַיִם וְאֵת הָאָרֶץ), é uma forma hebraica de dizer “tudo o que existe”, citando os dois extremos para abranger o meio. “No princípio” (בְּרֵאשִׁית, H7225) marca o começo do próprio tempo, não um ponto dentro de um processo que já estava em andamento.',
      },
      {
        number: 2,
        tone: 'blue',
        title: 'A tradução precisou decidir',
        body: 'A ARC e a CVC traduzem “bereshit” como “no princípio”, lendo o versículo como frase completa e independente — a leitura tradicional, seguida pela Septuaginta (“En archê”) e pela Vulgata (“In principio”). Mas bereshit não tem artigo definido, o que é raro antes de um verbo finito como bara; por isso alguns gramáticos, incluindo o comentarista judeu Rashi, leem o versículo como oração subordinada: “Quando Deus começou a criar...”.',
      },
      {
        number: 3,
        tone: 'amber',
        title: 'Inferência permitida',
        body: 'Como nenhuma matéria é mencionada antes de bara, e bara nunca tem por sujeito um ser humano, é legítimo ler aqui a origem absoluta de todas as coisas, e não apenas a organização de algo preexistente.',
      },
      {
        number: 4,
        tone: 'rose',
        title: 'Não está escrito',
        body: 'O versículo não explica como Deus criou, nem quanto tempo durou “o princípio”, nem de que material o universo foi feito — e não usa nenhuma fórmula técnica equivalente a “do nada”.',
      },
      {
        number: 5,
        tone: 'violet',
        title: 'Depende de outros textos',
        body: 'Gênesis 2:4 (também ligado à criação dos céus e da terra); João 1:1 (ecoa “bereshit” com “en archê”); Hebreus 11:3; Salmo 33:6,9.',
      },
    ],
    traditions: [
      {
        title: 'Católica, Reformada e Pentecostal',
        summary:
          '1:1 é o início absoluto da criação: antes dele não havia nem tempo nem matéria além de Deus. Essa leitura sustenta a doutrina da criação ex nihilo (do nada), sem usar matéria preexistente.',
        textSupport:
          'Bereshit abre o livro sem nenhum conector com um estado anterior, e bara nunca leva um sujeito humano nem, em nenhum outro texto, uma matéria já dada como origem.',
        interpretiveStep:
          'Ligar 1:1 ao restante do cânon (Hebreus 11:3; João 1:3; Romanos 4:17) e às confissões de fé, que tratam a criação do nada como artigo de fé.',
        limit:
          'O versículo, isolado, não usa nenhuma fórmula equivalente a “do nada”; a doutrina depende de lê-lo junto com outros textos.',
      },
      {
        title: 'Escola gramatical minoritária (leitura judaica clássica e crítica moderna)',
        summary:
          '1:1 descreveria o momento em que Deus começou a agir sobre um estado já existente (“sem forma e vazio”), sem afirmar, por si só, quando essa matéria surgiu.',
        textSupport:
          'A ausência de artigo definido em bereshit, seguido de verbo finito em vez de substantivo, é incomum para uma frase independente no hebraico bíblico.',
        interpretiveStep:
          'Comparar com Gênesis 2:4b, que é claramente subordinado (“No dia em que o Senhor Deus fez a terra e os céus...”), e com narrativas do Antigo Oriente Próximo que começam de forma parecida.',
        limit:
          'A maioria dos gramáticos hebraístas, mesmo os que reconhecem a possibilidade gramatical, rejeita essa leitura para 1:1 especificamente, por causa do lugar do versículo na abertura do livro.',
      },
    ],
    consensusBody:
      'Ninguém, em nenhuma das leituras, nega que só Deus é eterno e que tudo o mais foi criado por ele. A divergência é puramente gramatical — onde a primeira frase da Bíblia começa e termina — e não muda a doutrina de que Deus é o único criador.',
    pilotSources: [
      'Texto-base hebraico: Texto Massorético (WLC) via Open Scriptures MorphHB (CC BY 4.0) — tokens reais do interlinear do Dalet.',
      'Léxico e números Strong em português: strong_entries (domínio público Strong 1890, traduzido por IA — selo PT · IA).',
      'Traduções em português: ARC e CVC carregadas do Supabase.',
      'Referências cruzadas: OpenBible.info / Treasury of Scripture Knowledge (CC BY 4.0).',
    ],
    methodologyNote:
      'A ferramenta não escolhe uma tradição. Ela mostra o que a frase afirma, o que uma tradução precisou decidir e qual passo cada interpretação acrescenta.',
  },
  'jhn:1:1': {
    key: 'jhn:1:1',
    reference: 'João 1:1',
    contextBadge: 'EXIGE CONTEXTO',
    verseQuote:
      '“No princípio era o Verbo, e o Verbo estava com Deus, e o Verbo era Deus.”',
    realQuestion:
      'Na terceira cláusula (“theòs ên ho lógos”), por que “Deus” aparece antes do verbo e sem artigo definido — e o que isso comunica sobre a identidade do Verbo?',
    textBoundary:
      'O artigo definido marca “ho lógos” (o Verbo) como sujeito da oração, enquanto “theós” antes do verbo funciona como predicativo qualitativo. O texto distingue o Verbo do Pai (“estava com Deus”) ao mesmo tempo em que afirma sua plena natureza divina (“o Verbo era Deus”).',
    steps: [
      {
        number: 1,
        tone: 'emerald',
        title: 'Está escrito',
        body: 'O verbo grego ên (ἦν, G1510, imperfeito de εἰμί) indica existência contínua já presente “no princípio” (ἐν ἀρχῇ, G0746). A preposição prós (πρός, G4314) com acusativo expressa relação pessoal ativa (“junto a / voltado para” Deus). Na cláusula final, ho lógos (ὁ λόγος, G3056) é o sujeito e theós (θεός, G2316) é o predicativo.',
      },
      {
        number: 2,
        tone: 'blue',
        title: 'A tradução precisou decidir',
        body: 'A tradição portuguesa (ARC e CVC) verte lógos por “Verbo” (herança da Vulgata: Verbum) ou “Palavra”, e coloca o sujeito antes do verbo em português (“o Verbo era Deus”) porque a ordem do português exige indicar quem é o sujeito, papel que no grego é feito pelo artigo ὁ.',
      },
      {
        number: 3,
        tone: 'amber',
        title: 'Inferência permitida',
        body: 'O emprego do imperfeito ên em contraste com egéneto (“veio a existir”) em 1:3 permite concluir que o Verbo não começou a existir na criação — Ele já era antes de todas as coisas serem feitas.',
      },
      {
        number: 4,
        tone: 'rose',
        title: 'Não está escrito',
        body: 'O versículo 1:1 isolado não formula o vocabulário trinitário posterior nem explica o mistério da encarnação — o texto só identifica historicamente quem é o Verbo em João 1:14 (“e o Verbo se fez carne”).',
      },
      {
        number: 5,
        tone: 'violet',
        title: 'Depende de outros textos',
        body: 'Gênesis 1:1 (eco direto de “En archê” na Septuaginta); Provérbios 8:22-30; João 1:14,18; Colossenses 1:15-17; Hebreus 1:1-3.',
      },
    ],
    traditions: [
      {
        title: 'Cristologia clássica (Católica, Ortodoxa, Reformada e Pentecostal)',
        summary:
          'O Verbo é eterno, distinto em pessoa do Pai (“estava com Deus”) e da mesma essência divina (“era Deus”), unindo distinção relacional e unidade divina.',
        textSupport:
          'Em grego, colocar theós sem artigo antes do verbo evita identificar o Lógos como “o Pai” (o que ocorreria se ambos tivessem artigo), preservando o sentido qualitativo de divindade plena.',
        interpretiveStep:
          'Ler 1:1 junto com 1:3 (tudo foi feito por ele), 1:14 (encarnação) e 20:28 (“Senhor meu, e Deus meu!”) dentro da teologia trinitária.',
        limit:
          'A terminologia filosófica de “natureza” e “hipóstase” vem da reflexão eclesial posterior a partir do texto bíblico, não do léxico imediato do versículo.',
      },
      {
        title: 'Leitura indefinida minoritária (“um deus”)',
        summary:
          'Alguns grupos modernos traduzem theós anartro como substantivo indefinido (“um deus”), atribuindo ao Verbo status divino subordinado ou criado.',
        textSupport:
          'Baseia-se na ausência isolada do artigo definido diante de θεός na terceira cláusula.',
        interpretiveStep:
          'Trata a ausência de artigo antes de predicativo pré-verbal como equivalente ao artigo indefinido do português, ignorando a regra sintática de Colwell/Harner sobre predicativos pré-verbais definidos/qualitativos.',
        limit:
          'A gramática do grego koiné rejeita a leitura indefinida automática nesse padrão sintático; além disso, João 1:3 coloca o Verbo fora da lista de tudo o que foi criado.',
      },
    ],
    consensusBody:
      'Todos os leitores reconhecem que João 1:1 abre o Evangelho retomando deliberadamente Gênesis 1:1 para situar o Verbo na origem da criação e na intimidade de Deus.',
    pilotSources: [
      'Texto-base grego: SBLGNT / MorphGNT (CC BY 4.0 / CC BY-SA 3.0) — tokens reais do interlinear do Dalet.',
      'Léxico e números Strong em português: strong_entries (selo PT · IA).',
      'Traduções em português: ARC e CVC carregadas do Supabase.',
      'Referências cruzadas: OpenBible.info / Treasury of Scripture Knowledge (CC BY 4.0).',
    ],
    methodologyNote:
      'Piloto demonstrativo estruturado a partir dos dados do Laboratório de Exegese do Dalet, apoiado pelas bases reais do servidor.',
  },
  'eph:2:8': {
    key: 'eph:2:8',
    reference: 'Efésios 2:8',
    contextBadge: 'EXIGE CONTEXTO',
    verseQuote:
      '“Porque pela graça sois salvos, por meio da fé; e isto não vem de vós, é dom de Deus.”',
    realQuestion:
      'A expressão neutra “e isto” (kaì toûto) se refere especificamente à “fé”, à “graça” ou ao conjunto completo de “ser salvo pela graça mediante a fé”?',
    textBoundary:
      'No grego, cháris (graça) e pístis (fé) são substantivos femininos, enquanto toûto (“isto”) é neutro. Por concordância gramatical, toûto retoma toda a realidade descrita na oração anterior — a salvação pela graça por meio da fé — como dádiva de Deus.',
    steps: [
      {
        number: 1,
        tone: 'emerald',
        title: 'Está escrito',
        body: 'A construção verbal este sesōsménoi (ἐστε σεσωσμένοι, G1510 + G4982) combina presente com particípio perfeito passivo: “fostes salvos e permaneceis salvos”. A base da salvação é cháriti (χάριτι, G5485, dativo) e o meio é dià písteōs (διὰ πίστεως, G4102). Tudo é declarado dôron (δῶρον, G1435, “dom / presente”) de Deus.',
      },
      {
        number: 2,
        tone: 'blue',
        title: 'A tradução precisou decidir',
        body: 'Em português, traduzir este sesōsménoi apenas como “sois salvos” (ARC e CVC) suaviza a força do particípio perfeito grego (“tendes sido salvos e continuais salvos”). Da mesma forma, o neutro toûto sai como “isto”, sem explicitar em português a diferença de gênero em relação a “graça” e “fé”.',
      },
      {
        number: 3,
        tone: 'amber',
        title: 'Inferência permitida',
        body: 'A estrutura contrastiva (“não vem de vós... não vem das obras”, v. 8–9) exclui o mérito humano como causa da salvação, colocando a iniciativa salvadora inteiramente na dádiva divina.',
      },
      {
        number: 4,
        tone: 'rose',
        title: 'Não está escrito',
        body: 'O versículo, sozinho, não resolve o debate sistemático sobre a ordem lógica da fé em relação à regeneração, nem anula a responsabilidade da resposta humana descrita nas exortações da própria carta.',
      },
      {
        number: 5,
        tone: 'violet',
        title: 'Depende de outros textos',
        body: 'Efésios 2:9–10 (continuação imediata: “não vem das obras... criados em Cristo Jesus para boas obras”); Romanos 3:24; Tito 3:5.',
      },
    ],
    traditions: [
      {
        title: 'Ênfase monergista (Tradição Reformada)',
        summary:
          'Entende que toda a salvação — inclusive a própria fé como instrumento — procede da operação soberana da graça de Deus, não de capacidade humana autônoma.',
        textSupport:
          'O neutro toûto abrange o processo inteiro mencionado antes, sem deixar nenhum elemento sob o crédito humano (“para que ninguém se glorie”, v. 9).',
        interpretiveStep:
          'Integra 2:8 com 2:1 (“mortos em vossos delitos”) e Filipenses 1:29 (“vos foi concedido crer”), afirmando a fé também como dom.',
        limit:
          'Gramaticalmente, o gênero neutro de toûto aponta para a oração inteira (“ser salvo pela graça por meio da fé”), e não especificamente para o substantivo feminino pístis isolado.',
      },
      {
        title: 'Ênfase sinergista / resposta pessoal (Arminiana, Wesleyana, Católica, Pentecostal)',
        summary:
          'Afirma que a salvação inteira é dádiva imerecida da graça de Deus (não obra humana), cabendo à pessoa responder pela fé possibilitada pela graça.',
        textSupport:
          'O versículo distingue a fonte (“pela graça”) e o meio (“por meio da fé”), mantendo o neutro toûto referido à salvação pela graça em contraste com “obras”.',
        interpretiveStep:
          'Lê 2:8 em conjunto com textos que exortam o ouvinte a crer e permanecer na fé (João 3:16; Romanos 10:9–10).',
        limit:
          'Mesmo como resposta pessoal, a fé não pode ser transformada em mérito ou “obra” — o que contradiria diretamente o v. 9.',
      },
    ],
    consensusBody:
      'Todas as tradições cristãs confessam a partir de Efésios 2:8–9 que a salvação é pura graça de Deus, dom gratuito sem mérito humano, e jamais fruto de autopromoção pelas obras.',
    pilotSources: [
      'Texto-base grego: SBLGNT / MorphGNT (CC BY 4.0 / CC BY-SA 3.0) — tokens reais do interlinear do Dalet.',
      'Léxico e números Strong em português: strong_entries (selo PT · IA).',
      'Traduções em português: ARC e CVC carregadas do Supabase.',
      'Referências cruzadas: OpenBible.info / Treasury of Scripture Knowledge (CC BY 4.0).',
    ],
    methodologyNote:
      'Piloto demonstrativo estruturado a partir dos dados do Laboratório de Exegese do Dalet, apoiado pelas bases reais do servidor.',
  },
};

export function findVerseScopePilot(
  candidates: string[],
  chapter: number,
  verse: number,
): VerseScopePilotDossier | null {
  for (const cand of candidates) {
    const match = VERSE_SCOPE_PILOTS[`${cand}:${chapter}:${verse}`];
    if (match) return match;
  }
  return null;
}
