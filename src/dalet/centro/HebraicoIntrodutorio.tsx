import { useMemo } from 'react';
import type { DaletModuleId } from '../types/navigation';
import { abrirVersiculo, type DaletDestino } from '../core/destinos';
import { usePersistedState } from '../core/usePersistedState';
import { DaletButton } from '../ui';

/**
 * Hebraico introdutório do Centro de Estudos (departamento 05).
 * Seis aulas curtas com exercícios de escolha e progresso guardado
 * somente neste aparelho. O alfabeto completo continua no
 * Laboratório de Idiomas; aqui ele é só o ponto de partida, sem
 * duplicar os cartões de letras. Conteúdo gerado por IA, selado
 * como não revisado, conferido contra a gramática clássica livre
 * de Gesenius (edição Kautzsch–Cowley, 1910, §§5–8) e contra o
 * texto massorético das passagens citadas.
 */

interface Exercicio {
  pergunta: string;
  opcoes: string[];
  certa: number;
  explicacao: string;
}

interface Aula {
  id: string;
  titulo: string;
  objetivo: string;
  paragrafos: string[];
  exemplos: { hebraico: string; leitura: string; sentido: string }[];
  exercicios: Exercicio[];
  referencia?: { rotulo: string; livro: string; capitulo: number; versiculo: number };
}

export const AULAS_HEBRAICO: Aula[] = [
  {
    id: 'direcao-alfabeto',
    titulo: 'Aula 1 · Direção da leitura e o alfabeto',
    objetivo: 'Ler da direita para a esquerda e reconhecer a estrutura das 22 letras.',
    paragrafos: [
      'O hebraico bíblico lê-se da direita para a esquerda, e o alfabeto tem 22 letras, todas consoantes na origem. As vogais foram registradas depois, com sinais acrescentados ao texto consonantal (aula 2).',
      'Cinco letras mudam de forma no fim da palavra: kaf ך, mem ם, nun ן, pe ף e tsade ץ — são as chamadas formas finais (sofit). A letra shin ש recebe um ponto à direita para o som “sh” (שׁ) e à esquerda para o som “s” (שׂ).',
      'Seis letras — bet, gimel, dalet, kaf, pe e tav (o grupo begadkefat) — têm som duro com um ponto dentro (dagesh lene), como בּ “b”, e som aspirado sem ele, como ב “v” na pronúncia corrente. Os cartões de cada letra, com nome e som, estão no Laboratório de Idiomas.',
    ],
    exemplos: [
      { hebraico: 'דָּלֶת', leitura: 'dálet', sentido: 'a letra ד, “porta”' },
      { hebraico: 'שָׁלוֹם', leitura: 'shalôm', sentido: 'paz — shin com ponto à direita' },
      { hebraico: 'מֶלֶךְ', leitura: 'mélekh', sentido: 'rei — kaf final ך' },
    ],
    exercicios: [
      {
        pergunta: 'Em que direção se lê uma linha de hebraico?',
        opcoes: ['Da esquerda para a direita', 'Da direita para a esquerda', 'De baixo para cima'],
        certa: 1,
        explicacao: 'A primeira palavra da linha é a que está à direita.',
      },
      {
        pergunta: 'Quantas letras tem o alfabeto hebraico?',
        opcoes: ['22', '24', '26'],
        certa: 0,
        explicacao: 'São 22 consoantes; cinco delas têm forma final.',
      },
      {
        pergunta: 'Em מֶלֶךְ (mélekh, “rei”), o que é o ך no fim?',
        opcoes: ['Uma vogal', 'A forma final da letra kaf', 'Um acento de cantilação'],
        certa: 1,
        explicacao: 'Kaf no fim da palavra escreve-se ך, descendo abaixo da linha.',
      },
    ],
  },
  {
    id: 'vogais-niqqud',
    titulo: 'Aula 2 · As vogais (niqqud)',
    objetivo: 'Reconhecer os sinais vocálicos massoréticos e ler sílabas simples.',
    paragrafos: [
      'Os sinais de vogal (niqqud) foram fixados pelos massoretas, sobretudo na tradição de Tiberíades, para preservar a leitura recebida do texto consonantal. O sinal fica em geral sob a consoante e é lido depois dela: רַ lê-se “ra”.',
      'Os sinais principais: patah ַ “a”, qamets ָ “a” longo (e, em sílaba fechada sem acento, “o” curto), segol ֶ “e”, tsere ֵ “ê”, hiriq ִ “i”, holam ֹ “ô”, qubuts ֻ “u” e shureq וּ “û”. O sheva ְ pode ser vocálico, um “e” bem curto, ou mudo, marcando o fim da sílaba.',
      'O ponto dentro da letra (dagesh) também pode indicar consoante dobrada (dagesh forte), como em הַשָּׁמַיִם, “os céus”, em que o shin está dobrado depois do artigo.',
    ],
    exemplos: [
      { hebraico: 'בָּרָא', leitura: 'bará', sentido: 'ele criou (Gênesis 1:1)' },
      { hebraico: 'אֱלֹהִים', leitura: 'elohím', sentido: 'Deus — sheva composto sob o alef' },
      { hebraico: 'רוּחַ', leitura: 'rûah', sentido: 'espírito, vento — patah furtivo lido antes do het' },
    ],
    exercicios: [
      {
        pergunta: 'Como se lê a sílaba רַ?',
        opcoes: ['ar', 'ra', 'ri'],
        certa: 1,
        explicacao: 'O patah sob o resh é lido depois da consoante: “ra”.',
      },
      {
        pergunta: 'Quem fixou os sinais de vogal do texto hebraico?',
        opcoes: ['Os massoretas', 'Moisés', 'Os tradutores gregos'],
        certa: 0,
        explicacao: 'Os massoretas registraram a leitura recebida com o niqqud e os acentos.',
      },
      {
        pergunta: 'O sheva ְ pode ser…',
        opcoes: ['Sempre uma vogal longa', 'Vocálico (“e” curto) ou mudo', 'Um sinal de plural'],
        certa: 1,
        explicacao: 'No início da sílaba tende a ser vocálico; fechando sílaba, é mudo.',
      },
    ],
    referencia: { rotulo: 'Ler Gênesis 1:1 no texto', livro: 'gen', capitulo: 1, versiculo: 1 },
  },
  {
    id: 'genesis-1-1',
    titulo: 'Aula 3 · Primeira leitura: Gênesis 1:1',
    objetivo: 'Ler o primeiro versículo palavra por palavra.',
    paragrafos: [
      'בְּרֵאשִׁית בָּרָא אֱלֹהִים אֵת הַשָּׁמַיִם וְאֵת הָאָרֶץ — “No princípio criou Deus os céus e a terra.” A primeira palavra já traz uma preposição colada: בְּ “em/no” + רֵאשִׁית “princípio”.',
      'O verbo בָּרָא, “criou”, vem antes do sujeito אֱלֹהִים, ordem comum na narrativa hebraica. A partícula אֵת não se traduz: ela marca o objeto direto definido — aqui, “os céus” e, com o “e” colado (וְאֵת), “e a terra”.',
      'הַשָּׁמַיִם e הָאָרֶץ trazem o artigo definido הַ/הָ colado no início. Note que שָׁמַיִם, “céus”, tem forma de dual/plural e mesmo assim acompanha verbo no singular quando se refere ao céu como um todo.',
    ],
    exemplos: [
      { hebraico: 'בְּרֵאשִׁית', leitura: 'bereshít', sentido: 'no princípio' },
      { hebraico: 'בָּרָא אֱלֹהִים', leitura: 'bará elohím', sentido: 'criou Deus' },
      { hebraico: 'אֵת הַשָּׁמַיִם וְאֵת הָאָרֶץ', leitura: 'et hashamáyim ve’et ha’árets', sentido: 'os céus e a terra' },
    ],
    exercicios: [
      {
        pergunta: 'O que a partícula אֵת faz em Gênesis 1:1?',
        opcoes: ['Significa “Deus”', 'Marca o objeto direto definido', 'É o artigo definido'],
        certa: 1,
        explicacao: 'אֵת não se traduz; aponta o objeto definido do verbo.',
      },
      {
        pergunta: 'Em בְּרֵאשִׁית, o בְּ inicial é…',
        opcoes: ['A preposição “em/no” colada à palavra', 'Um sufixo de plural', 'A letra final da palavra anterior'],
        certa: 0,
        explicacao: 'Preposições curtas colam-se à palavra seguinte.',
      },
      {
        pergunta: 'Qual é a ordem de בָּרָא אֱלֹהִים?',
        opcoes: ['Sujeito e depois verbo', 'Verbo e depois sujeito', 'Objeto e depois verbo'],
        certa: 1,
        explicacao: 'Na narrativa, o verbo costuma vir antes do sujeito.',
      },
    ],
    referencia: { rotulo: 'Ler Gênesis 1:1 no texto', livro: 'gen', capitulo: 1, versiculo: 1 },
  },
  {
    id: 'artigo-preposicoes',
    titulo: 'Aula 4 · Artigo e preposições coladas',
    objetivo: 'Reconhecer o artigo definido e as preposições inseparáveis.',
    paragrafos: [
      'O artigo definido é הַ colado ao substantivo, em geral com a consoante seguinte dobrada (dagesh forte): הַשָּׁמַיִם, “os céus”. Diante de guturais (א ה ח ע ר), que não dobram, a vogal do artigo muda: הָאָרֶץ, “a terra”. Não há artigo indefinido: מֶלֶךְ pode ser “um rei” ou “rei”, conforme o contexto.',
      'As preposições curtas também se colam: בְּ “em, com”, לְ “para, a”, כְּ “como, segundo”, e o “e” וְ. A preposição מִן, “de, desde”, pode aparecer colada como מִ com a consoante seguinte dobrada.',
      'Quando artigo e preposição se encontram, o ה do artigo cai e a preposição assume a vogal dele: בַּשָּׁמַיִם, “nos céus” (Salmo 115:3), é בְּ + הַשָּׁמַיִם fundidos numa palavra só.',
    ],
    exemplos: [
      { hebraico: 'הָאָרֶץ', leitura: 'ha’árets', sentido: 'a terra — artigo diante de gutural' },
      { hebraico: 'וְהָאָרֶץ', leitura: 'veha’árets', sentido: 'e a terra (Gênesis 1:2)' },
      { hebraico: 'בַּשָּׁמַיִם', leitura: 'bashamáyim', sentido: 'nos céus (Salmo 115:3)' },
    ],
    exercicios: [
      {
        pergunta: 'Como se diz “a terra” com artigo?',
        opcoes: ['אֶרֶץ', 'הָאָרֶץ', 'וְאֶרֶץ'],
        certa: 1,
        explicacao: 'Diante do alef, o artigo aparece como הָ, sem dobrar a consoante.',
      },
      {
        pergunta: 'O hebraico tem artigo indefinido (“um”, “uma”)?',
        opcoes: ['Sim, אֶחָד sempre', 'Não; o contexto decide', 'Sim, o mesmo הַ'],
        certa: 1,
        explicacao: 'Sem artigo, o substantivo pode ser indefinido conforme o contexto.',
      },
      {
        pergunta: 'בַּשָּׁמַיִם (bashamáyim) é a fusão de…',
        opcoes: ['בְּ + הַשָּׁמַיִם, “nos céus”', 'Dois substantivos', 'Verbo + objeto'],
        certa: 0,
        explicacao: 'O ה do artigo cai e a preposição fica com a vogal dele.',
      },
    ],
    referencia: { rotulo: 'Ler Salmo 115:3 no texto', livro: 'sal', capitulo: 115, versiculo: 3 },
  },
  {
    id: 'substantivo',
    titulo: 'Aula 5 · O substantivo: gênero, número e estado construto',
    objetivo: 'Reconhecer masculino e feminino, plural e a ligação “X de Y”.',
    paragrafos: [
      'Todo substantivo é masculino ou feminino. Muitos femininos terminam em ָה ou ֶת/ַת, como תּוֹרָה, “lei, instrução”, e אֶרֶץ, “terra”, é feminino sem terminação típica — o gênero aprende-se com a palavra e confirma-se no acordo do adjetivo e do verbo.',
      'O plural masculino termina em ִים e o feminino em וֹת: סוּסִים, “cavalos”; תּוֹרוֹת, “leis”. Existe ainda o dual, para pares naturais, com a mesma terminação ִים: יָדַיִם, “duas mãos”; שָׁמַיִם e מַיִם, “céus” e “águas”, têm forma dual/plural.',
      'Para dizer “X de Y”, o hebraico encurta a primeira palavra (estado construto) e cola as duas: דְּבַר־יְהוָה, “a palavra do SENHOR”; בֶּן־אָדָם, “filho do homem”. Só a segunda palavra pode receber artigo, e é ela que define se o conjunto é definido.',
    ],
    exemplos: [
      { hebraico: 'תּוֹרָה / תּוֹרוֹת', leitura: 'torá / torót', sentido: 'lei / leis — feminino e seu plural' },
      { hebraico: 'יָדַיִם', leitura: 'yadáyim', sentido: 'duas mãos — dual' },
      { hebraico: 'דְּבַר־יְהוָה', leitura: 'devar-YHWH', sentido: 'a palavra do SENHOR — estado construto' },
    ],
    exercicios: [
      {
        pergunta: 'Qual é o plural comum do substantivo masculino?',
        opcoes: ['וֹת', 'ִים', 'ָה'],
        certa: 1,
        explicacao: 'Masculino plural: ִים; feminino plural: וֹת.',
      },
      {
        pergunta: 'Em דְּבַר־יְהוָה, a primeira palavra está…',
        opcoes: ['No plural', 'No estado construto, “palavra de…”', 'Com artigo definido'],
        certa: 1,
        explicacao: 'O construto liga “palavra” ao nome seguinte: “palavra do SENHOR”.',
      },
      {
        pergunta: 'יָדַיִם, “duas mãos”, é exemplo de…',
        opcoes: ['Dual', 'Feminino plural', 'Estado construto'],
        certa: 0,
        explicacao: 'O dual marca pares naturais, como mãos e olhos.',
      },
    ],
  },
  {
    id: 'raiz-verbo',
    titulo: 'Aula 6 · Raiz e verbo: os troncos (binyanim)',
    objetivo: 'Entender a raiz trilítera e reconhecer as formas básicas do verbo.',
    paragrafos: [
      'A maioria dos verbos nasce de uma raiz de três consoantes. Da raiz ש־מ־ר, “guardar”, vêm שָׁמַר, “ele guardou” (qatal), יִשְׁמֹר, “ele guardará / guarda” (yiqtol) e שֹׁמֵר, “guardando, guardião” (particípio). As vogais e os prefixos/sufixos mostram pessoa, número e aspecto; qatal e yiqtol não são simplesmente “passado” e “futuro” — o contexto decide o tempo.',
      'A mesma raiz muda de sentido conforme o tronco (binyan): qal é a forma simples; nifal, em geral passiva ou reflexiva; piel, intensiva ou factitiva, com a consoante do meio dobrada; pual, sua passiva; hifil, causativa; hofal, sua passiva; hitpael, reflexiva. Nem toda raiz aparece em todos os troncos.',
      'Em Gênesis 4:9, Caim pergunta: הֲשֹׁמֵר אָחִי אָנֹכִי — “Sou eu o guardião do meu irmão?” O particípio שֹׁמֵר, da raiz ש־מ־ר, funciona como substantivo: “o que guarda”.',
    ],
    exemplos: [
      { hebraico: 'שָׁמַר', leitura: 'shamár', sentido: 'ele guardou — qatal, tronco qal' },
      { hebraico: 'יִשְׁמֹר', leitura: 'yishmór', sentido: 'ele guardará / guarda — yiqtol' },
      { hebraico: 'הֲשֹׁמֵר אָחִי אָנֹכִי', leitura: 'hashomér ahí anokhí', sentido: '“Sou eu o guardião do meu irmão?” (Gênesis 4:9)' },
    ],
    exercicios: [
      {
        pergunta: 'Qual é a raiz de שָׁמַר, יִשְׁמֹר e שֹׁמֵר?',
        opcoes: ['ש־מ־ר, “guardar”', 'א־מ־ר, “dizer”', 'ש־ל־ח, “enviar”'],
        certa: 0,
        explicacao: 'As três consoantes ש, מ e ר atravessam todas as formas.',
      },
      {
        pergunta: 'O tronco hifil em geral expressa…',
        opcoes: ['Ação simples', 'Causa: fazer alguém fazer', 'Passiva do piel'],
        certa: 1,
        explicacao: 'Hifil é o tronco causativo; sua passiva é o hofal.',
      },
      {
        pergunta: 'Qatal e yiqtol são simplesmente “passado” e “futuro”?',
        opcoes: ['Sim, sempre', 'Não; marcam aspecto e o contexto decide o tempo', 'São nomes de substantivos'],
        certa: 1,
        explicacao: 'O sistema verbal hebraico é aspectual; a tradução depende do contexto.',
      },
    ],
    referencia: { rotulo: 'Ler Gênesis 4:9 no texto', livro: 'gen', capitulo: 4, versiculo: 9 },
  },
];

interface ProgressoHebraico {
  aulaAberta: string;
  respostas: Record<string, number>;
  concluidas: string[];
}

const PROGRESSO_PADRAO: ProgressoHebraico = { aulaAberta: AULAS_HEBRAICO[0].id, respostas: {}, concluidas: [] };

function sanearProgresso(raw: unknown): ProgressoHebraico | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const r = raw as Partial<ProgressoHebraico>;
  const ids = new Set(AULAS_HEBRAICO.map((a) => a.id));
  return {
    aulaAberta: r.aulaAberta && ids.has(r.aulaAberta) ? r.aulaAberta : AULAS_HEBRAICO[0].id,
    respostas: r.respostas && typeof r.respostas === 'object' ? r.respostas : {},
    concluidas: Array.isArray(r.concluidas) ? r.concluidas.filter((id) => ids.has(id)) : [],
  };
}

export default function HebraicoIntrodutorio({ onNavigateModule }: { onNavigateModule: (id: DaletModuleId, destino?: DaletDestino) => void }) {
  const [progresso, setProgresso] = usePersistedState<ProgressoHebraico>(
    'dalet-centro-hebraico-progresso-v1',
    PROGRESSO_PADRAO,
    sanearProgresso,
  );
  const aula = AULAS_HEBRAICO.find((a) => a.id === progresso.aulaAberta) ?? AULAS_HEBRAICO[0];

  const acertos = useMemo(
    () =>
      AULAS_HEBRAICO.reduce(
        (total, a) =>
          total + a.exercicios.filter((e, i) => progresso.respostas[`${a.id}:${i}`] === e.certa).length,
        0,
      ),
    [progresso.respostas],
  );
  const totalExercicios = AULAS_HEBRAICO.reduce((t, a) => t + a.exercicios.length, 0);
  const respondidosAula = aula.exercicios.filter((_, i) => progresso.respostas[`${aula.id}:${i}`] !== undefined).length;
  const aulaConcluida = progresso.concluidas.includes(aula.id);

  const responder = (indice: number, opcao: number) =>
    setProgresso((p) => ({ ...p, respostas: { ...p.respostas, [`${aula.id}:${indice}`]: opcao } }));

  const alternarConcluida = () =>
    setProgresso((p) => ({
      ...p,
      concluidas: aulaConcluida ? p.concluidas.filter((id) => id !== aula.id) : [...p.concluidas, aula.id],
    }));

  return (
    <section aria-label="Hebraico introdutório" className="space-y-4 rounded-lg border border-[var(--dalet-gold-500)] bg-[var(--dalet-surface)] p-4 sm:p-6">
      <div className="space-y-1">
        <p className="text-xs font-semibold tracking-[0.18em] text-[var(--dalet-gold-700)]">HEBRAICO INTRODUTÓRIO</p>
        <h3 className="font-dalet-display text-xl leading-snug text-[var(--dalet-olive-950)]">
          Primeiros passos no hebraico bíblico
        </h3>
        <p className="max-w-3xl text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
          Seis aulas curtas, do alfabeto à raiz do verbo, com exercícios de escolha e leitura de passagens reais.
          O progresso fica guardado neste aparelho, para você continuar de onde parou.
        </p>
        <p className="text-xs font-medium text-[var(--dalet-gold-700)]">Estudo gerado por IA · não revisado</p>
      </div>

      <div className="space-y-2" aria-label="Seu progresso">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="font-semibold text-[var(--dalet-olive-950)]">
            {progresso.concluidas.length} de {AULAS_HEBRAICO.length} aulas concluídas
          </span>
          <span className="text-[var(--dalet-ink-muted)]">
            Exercícios certos: {acertos} de {totalExercicios}
          </span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-[var(--dalet-olive-100)]" role="progressbar"
          aria-valuenow={progresso.concluidas.length} aria-valuemin={0} aria-valuemax={AULAS_HEBRAICO.length}
          aria-label="Aulas concluídas">
          <div className="h-full rounded-full bg-[var(--dalet-gold-600)] transition-all"
            style={{ width: `${(progresso.concluidas.length / AULAS_HEBRAICO.length) * 100}%` }} />
        </div>
      </div>

      <nav aria-label="Aulas" className="flex flex-wrap gap-2">
        {AULAS_HEBRAICO.map((a, i) => (
          <button key={a.id} type="button" aria-current={a.id === aula.id ? 'true' : undefined}
            onClick={() => setProgresso((p) => ({ ...p, aulaAberta: a.id }))}
            className={`min-h-[40px] cursor-pointer rounded-full border px-3 py-1.5 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
              a.id === aula.id
                ? 'border-[var(--dalet-gold-600)] bg-[var(--dalet-gold-100)] text-[var(--dalet-olive-950)]'
                : 'border-[var(--dalet-border)] text-[var(--dalet-ink-muted)] hover:border-[var(--dalet-gold-600)]'
            }`}>
            {progresso.concluidas.includes(a.id) ? '✓ ' : ''}Aula {i + 1}
          </button>
        ))}
      </nav>

      <article className="space-y-3">
        <div className="space-y-1">
          <h4 className="text-base font-semibold text-[var(--dalet-olive-950)]">{aula.titulo}</h4>
          <p className="text-sm text-[var(--dalet-ink-muted)]">{aula.objetivo}</p>
        </div>
        {aula.paragrafos.map((paragrafo) => (
          <p key={paragrafo.slice(0, 32)} className="max-w-3xl text-[15px] leading-relaxed text-[var(--dalet-olive-950)]">
            {paragrafo}
          </p>
        ))}
        <ul className="grid gap-3 sm:grid-cols-3">
          {aula.exemplos.map((exemplo) => (
            <li key={exemplo.hebraico} className="space-y-1 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-olive-100)] p-3">
              <p dir="rtl" lang="he" className="text-right font-serif text-2xl leading-relaxed text-[var(--dalet-olive-950)]">
                {exemplo.hebraico}
              </p>
              <p className="text-sm font-semibold text-[var(--dalet-olive-950)]">{exemplo.leitura}</p>
              <p className="text-sm leading-relaxed text-[var(--dalet-ink-muted)]">{exemplo.sentido}</p>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-2">
          {aula.referencia && (
            <DaletButton variant="ghost" size="sm"
              onClick={() => onNavigateModule('leitura-biblica', abrirVersiculo(aula.referencia!.livro, aula.referencia!.capitulo, aula.referencia!.versiculo))}>
              {aula.referencia.rotulo}
            </DaletButton>
          )}
          <DaletButton variant="ghost" size="sm" onClick={() => onNavigateModule('laboratorio-idiomas')}>
            Cartões do alfabeto no Laboratório de Idiomas
          </DaletButton>
        </div>
      </article>

      <section aria-label="Exercícios da aula" className="space-y-4">
        <h4 className="text-base font-semibold text-[var(--dalet-olive-950)]">
          Exercícios <span className="text-sm font-medium text-[var(--dalet-ink-muted)]">({respondidosAula} de {aula.exercicios.length} respondidos)</span>
        </h4>
        {aula.exercicios.map((exercicio, indice) => {
          const resposta = progresso.respostas[`${aula.id}:${indice}`];
          return (
            <fieldset key={exercicio.pergunta} className="space-y-2">
              <legend className="text-[15px] font-medium leading-relaxed text-[var(--dalet-olive-950)]">
                {indice + 1}. {exercicio.pergunta}
              </legend>
              <div className="flex flex-wrap gap-2">
                {exercicio.opcoes.map((opcao, opcaoIndice) => {
                  const escolhida = resposta === opcaoIndice;
                  const certa = opcaoIndice === exercicio.certa;
                  return (
                    <button key={opcao} type="button" aria-pressed={escolhida}
                      onClick={() => responder(indice, opcaoIndice)}
                      className={`min-h-[44px] cursor-pointer rounded-lg border px-3 py-2 text-left text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                        escolhida && certa
                          ? 'border-[var(--dalet-olive-800)] bg-[var(--dalet-olive-100)] text-[var(--dalet-olive-950)]'
                          : escolhida
                            ? 'border-red-700 bg-red-50 text-red-900'
                            : 'border-[var(--dalet-border)] text-[var(--dalet-olive-950)] hover:border-[var(--dalet-gold-600)]'
                      }`}>
                      {escolhida ? (certa ? '✓ ' : '✗ ') : ''}{opcao}
                    </button>
                  );
                })}
              </div>
              {resposta !== undefined && (
                <p className="max-w-3xl text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
                  {resposta === exercicio.certa ? 'Certo. ' : 'Não foi dessa vez. '}{exercicio.explicacao}
                </p>
              )}
            </fieldset>
          );
        })}
        <DaletButton variant={aulaConcluida ? 'ghost' : 'secondary'} size="sm" onClick={alternarConcluida}>
          {aulaConcluida ? '✓ Aula concluída — tocar para desmarcar' : 'Marcar aula como concluída'}
        </DaletButton>
      </section>

      <footer className="space-y-1 border-t border-[var(--dalet-border)] pt-3">
        <p className="text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
          Referência clássica consultada: Gesenius, <em>Hebrew Grammar</em>, edição de Kautzsch revista por Cowley
          (Oxford, 1910), §§5–8, obra em domínio público. As passagens citadas seguem o texto massorético.
        </p>
      </footer>
    </section>
  );
}
