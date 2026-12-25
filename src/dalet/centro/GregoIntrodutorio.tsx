import { useMemo } from 'react';
import type { DaletModuleId } from '../types/navigation';
import { abrirVersiculo, type DaletDestino } from '../core/destinos';
import { usePersistedState } from '../core/usePersistedState';
import { DaletButton } from '../ui';

/**
 * Grego introdutório do Centro de Estudos (departamento 05).
 * Seis aulas curtas com exercícios de escolha e progresso guardado
 * somente neste aparelho, no mesmo padrão do hebraico introdutório.
 * O alfabeto completo continua no Laboratório de Idiomas; aqui ele
 * é só o ponto de partida, sem duplicar os cartões de letras.
 * Conteúdo gerado por IA, selado como não revisado, conferido
 * contra a gramática clássica livre de A. T. Robertson (1914) e
 * contra o texto grego das passagens citadas.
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
  exemplos: { grego: string; leitura: string; sentido: string }[];
  exercicios: Exercicio[];
  referencia?: { rotulo: string; livro: string; capitulo: number; versiculo: number };
}

export const AULAS_GREGO: Aula[] = [
  {
    id: 'alfabeto-koine',
    titulo: 'Aula 1 · O alfabeto e o grego koiné',
    objetivo: 'Reconhecer as 24 letras e entender que língua é o grego do Novo Testamento.',
    paragrafos: [
      'O grego do Novo Testamento é a koiné, a língua comum do mundo mediterrâneo depois de Alexandre, o Grande: não é o grego clássico de Atenas, mas a forma falada e escrita por gente comum — daí cartas, evangelhos e até recibos em papiros usarem a mesma língua.',
      'O alfabeto tem 24 letras e lê-se da esquerda para a direita. Sete são vogais: α, ε, η, ι, ο, ω e υ. O sigma muda de forma no fim da palavra: σ no meio, ς no fim — como em λόγος, “palavra”. As maiúsculas aparecem no início de frase e em nomes próprios nas edições modernas; os manuscritos antigos escreviam tudo em maiúsculas ou, depois, em minúsculas cursivas.',
      'A pronúncia ensinada nas escolas de grego bíblico é uma convenção de sala de aula, próxima da leitura restaurada: cada letra com um som estável para ler em voz alta. A pronúncia real do século I variava por região e já aproximava alguns sons — por isso variantes de manuscritos trocam letras de som parecido. Os cartões de cada letra, com nome e som, estão no Laboratório de Idiomas.',
    ],
    exemplos: [
      { grego: 'λόγος', leitura: 'lógos', sentido: 'palavra — sigma final ς' },
      { grego: 'θεός', leitura: 'theós', sentido: 'Deus' },
      { grego: 'ἀγάπη', leitura: 'agápē', sentido: 'amor' },
    ],
    exercicios: [
      {
        pergunta: 'O que é a koiné?',
        opcoes: ['Um dialeto só de Atenas', 'A língua grega comum do mundo mediterrâneo', 'Uma tradução do hebraico'],
        certa: 1,
        explicacao: 'Koiné significa “comum”: é o grego difundido depois de Alexandre.',
      },
      {
        pergunta: 'Quantas letras tem o alfabeto grego?',
        opcoes: ['22', '24', '26'],
        certa: 1,
        explicacao: 'São 24 letras, sete delas vogais.',
      },
      {
        pergunta: 'Em λόγος, o ς no fim é…',
        opcoes: ['Outra letra', 'A forma final do sigma', 'Um acento'],
        certa: 1,
        explicacao: 'Sigma escreve-se σ no meio da palavra e ς no fim.',
      },
    ],
  },
  {
    id: 'espiritos-acentos',
    titulo: 'Aula 2 · Espíritos, acentos e ditongos',
    objetivo: 'Ler os sinais sobre as vogais sem tropeçar neles.',
    paragrafos: [
      'Toda palavra que começa por vogal recebe um espírito: o áspero (῾), que acrescenta um som de “h”, como em ἅγιος, “santo” (hágios); e o brando (᾿), que marca a ausência desse som, como em ἀγάπη. O rô inicial também leva espírito áspero: ῥῆμα, “palavra dita” (rhêma).',
      'Os acentos — agudo (´), grave (`) e circunflexo (ˆ) — registram a sílaba tônica na leitura recebida. Eles ajudam a ler e, às vezes, distinguem palavras iguais na escrita. O iota subscrito, um ι pequeno sob α, η ou ω (ᾳ, ῃ, ῳ), guarda a lembrança de um ditongo antigo já não pronunciado — mas ele importa na gramática, como se verá nos casos.',
      'Ditongos são duas vogais num som só: αι, ει, οι, υι, αυ, ευ, ου. O ου lê-se “u”, como em οὐρανός, “céu”. Já αυ e ευ soam “au” e “eu”, podendo virar “av/af” e “ev/ef” diante de consoante sonora ou surda na pronúncia posterior — na leitura de estudo, mantém-se o som simples do ditongo.',
    ],
    exemplos: [
      { grego: 'ἅγιος', leitura: 'hágios', sentido: 'santo — espírito áspero, som de “h”' },
      { grego: 'οὐρανός', leitura: 'ouranós', sentido: 'céu — ditongo ου com som de “u”' },
      { grego: 'τῇ γῇ', leitura: 'tê gê', sentido: 'à terra — iota subscrito em ῇ' },
    ],
    exercicios: [
      {
        pergunta: 'O espírito áspero sobre a vogal inicial indica…',
        opcoes: ['Um som de “h” antes da vogal', 'Vogal longa', 'Fim da palavra'],
        certa: 0,
        explicacao: 'ἅγιος lê-se “hágios”; com espírito brando, sem o “h”.',
      },
      {
        pergunta: 'Como se lê o ditongo ου em οὐρανός?',
        opcoes: ['“ou”', '“u”', '“ô”'],
        certa: 1,
        explicacao: 'O ου é um som só, de “u”: ouranós.',
      },
      {
        pergunta: 'O iota subscrito (ᾳ, ῃ, ῳ) é…',
        opcoes: ['Um acento', 'A lembrança escrita de um ditongo antigo', 'Uma letra final'],
        certa: 1,
        explicacao: 'Ele já não se pronuncia, mas marca formas gramaticais importantes.',
      },
    ],
  },
  {
    id: 'joao-1-1',
    titulo: 'Aula 3 · Primeira leitura: João 1:1',
    objetivo: 'Ler o primeiro versículo do Evangelho palavra por palavra.',
    paragrafos: [
      'Ἐν ἀρχῇ ἦν ὁ λόγος, καὶ ὁ λόγος ἦν πρὸς τὸν θεόν, καὶ θεὸς ἦν ὁ λόγος — “No princípio era a Palavra, e a Palavra estava com Deus, e a Palavra era Deus.” A abertura ecoa Gênesis 1:1: ἐν ἀρχῇ, “no princípio”, com o iota subscrito de ἀρχῇ marcando o caso dativo depois da preposição ἐν.',
      'O verbo ἦν, “era/estava”, é o imperfeito de εἰμί, “ser”: indica existência contínua, não um começo. Para “veio a existir” João usa outro verbo, ἐγένετο, no versículo 3 — a diferença entre ἦν e ἐγένετο sustenta boa parte da leitura do prólogo.',
      'Note o artigo: ὁ λόγος, “a Palavra”, com artigo; na última frase, θεὸς ἦν ὁ λόγος, θεός vem sem artigo e antes do verbo, como predicado — “a Palavra era Deus”, afirmando a natureza, sem trocar sujeito e predicado. O sujeito continua sendo ὁ λόγος, o termo com artigo.',
    ],
    exemplos: [
      { grego: 'Ἐν ἀρχῇ ἦν ὁ λόγος', leitura: 'En archê ên ho lógos', sentido: 'No princípio era a Palavra' },
      { grego: 'πρὸς τὸν θεόν', leitura: 'pròs tòn theón', sentido: 'com Deus — πρός com acusativo' },
      { grego: 'θεὸς ἦν ὁ λόγος', leitura: 'theòs ên ho lógos', sentido: 'a Palavra era Deus — θεός como predicado' },
    ],
    exercicios: [
      {
        pergunta: 'O verbo ἦν em João 1:1 indica…',
        opcoes: ['Um começo pontual', 'Existência contínua: “era”', 'Uma ordem'],
        certa: 1,
        explicacao: 'É o imperfeito de “ser”; “veio a existir” é ἐγένετο, no v. 3.',
      },
      {
        pergunta: 'Em θεὸς ἦν ὁ λόγος, quem é o sujeito?',
        opcoes: ['θεός', 'ὁ λόγος, o termo com artigo', 'Não há sujeito'],
        certa: 1,
        explicacao: 'θεός, sem artigo e antes do verbo, é o predicado: “a Palavra era Deus”.',
      },
      {
        pergunta: 'Ἐν ἀρχῇ ecoa a abertura de…',
        opcoes: ['Gênesis 1:1, “no princípio”', 'Salmo 23', 'Isaías 40'],
        certa: 0,
        explicacao: 'João abre o Evangelho com as palavras do início da Bíblia grega.',
      },
    ],
    referencia: { rotulo: 'Ler João 1:1 no texto', livro: 'joa', capitulo: 1, versiculo: 1 },
  },
  {
    id: 'artigo-casos',
    titulo: 'Aula 4 · O artigo e os casos',
    objetivo: 'Entender que a terminação da palavra mostra a função dela na frase.',
    paragrafos: [
      'Em grego, a função da palavra na frase aparece na terminação — os casos. São cinco em uso: nominativo (sujeito), genitivo (posse, origem, “de”), dativo (interesse, meio, lugar, “a/para/com”), acusativo (objeto direto e direção) e vocativo (chamamento). Por isso a ordem das palavras é mais livre que em português: quem faz o quê está marcado na forma.',
      'O artigo definido ὁ, ἡ, τό — “o, a” — declina junto com o substantivo, em gênero, número e caso, e é o melhor amigo de quem começa: ele anuncia o caso antes mesmo de você reconhecer a palavra. Não há artigo indefinido: λόγος pode ser “palavra” ou “uma palavra”, conforme o contexto.',
      'As preposições pedem casos definidos, e o sentido muda com o caso: πρός com acusativo é “para junto de, com” (João 1:1); ἐν pede dativo, “em”; ἐκ pede genitivo, “de dentro de”. Aprender preposição junto com o caso que ela rege evita metade dos tropeços de leitura.',
    ],
    exemplos: [
      { grego: 'ὁ λόγος / τὸν λόγον', leitura: 'ho lógos / tòn lógon', sentido: 'a Palavra (sujeito) / a Palavra (objeto)' },
      { grego: 'τοῦ θεοῦ', leitura: 'toû theoû', sentido: 'de Deus — genitivo' },
      { grego: 'ἐν ἀρχῇ', leitura: 'en archê', sentido: 'no princípio — ἐν com dativo' },
    ],
    exercicios: [
      {
        pergunta: 'Qual caso marca em geral o sujeito da frase?',
        opcoes: ['Acusativo', 'Nominativo', 'Genitivo'],
        certa: 1,
        explicacao: 'Nominativo é o caso do sujeito; acusativo, do objeto direto.',
      },
      {
        pergunta: 'O grego tem artigo indefinido (“um”, “uma”)?',
        opcoes: ['Sim, τις sempre', 'Não; o contexto decide', 'Sim, o mesmo ὁ'],
        certa: 1,
        explicacao: 'Sem artigo, o substantivo pode ser indefinido conforme o contexto.',
      },
      {
        pergunta: 'A preposição ἐν, “em”, rege qual caso?',
        opcoes: ['Genitivo', 'Acusativo', 'Dativo'],
        certa: 2,
        explicacao: 'ἐν + dativo: ἐν ἀρχῇ, “no princípio”.',
      },
    ],
    referencia: { rotulo: 'Ler João 1:1 no texto', livro: 'joa', capitulo: 1, versiculo: 1 },
  },
  {
    id: 'substantivo-declinacoes',
    titulo: 'Aula 5 · O substantivo: gênero e declinações',
    objetivo: 'Reconhecer masculino, feminino e neutro e os três padrões de terminação.',
    paragrafos: [
      'Todo substantivo grego tem gênero — masculino, feminino ou neutro — e o artigo acompanha: ὁ λόγος, ἡ ἀγάπη, τὸ πνεῦμα, “o Espírito”. O gênero é gramatical, não natural: πνεῦμα é neutro e παιδίον, “criancinha”, também, embora fale de uma pessoa.',
      'Os substantivos seguem três padrões de terminação, as declinações. A primeira reúne sobretudo femininos em -α/-η, como ἀγάπη; a segunda, masculinos e neutros em -ος/-ον, como λόγος e ἔργον, “obra”; a terceira, temas variados em consoante, como πνεῦμα (genitivo πνεύματος) e σάρξ, “carne” (genitivo σαρκός). O genitivo singular é a forma que revela o tema — por isso os dicionários citam nominativo e genitivo juntos.',
      'O plural neutro tem uma particularidade famosa: sujeito neutro plural costuma levar o verbo no singular, tratando o conjunto como um todo. E o vocativo, o caso do chamamento, aparece em orações e discursos: Κύριε, “Senhor!”, é o vocativo de κύριος.',
    ],
    exemplos: [
      { grego: 'ἡ ἀγάπη', leitura: 'hē agápē', sentido: 'o amor — feminino, 1ª declinação' },
      { grego: 'τὸ πνεῦμα, πνεύματος', leitura: 'tò pneûma, pneúmatos', sentido: 'o Espírito — neutro, 3ª declinação' },
      { grego: 'Κύριε', leitura: 'Kýrie', sentido: 'Senhor! — vocativo de κύριος' },
    ],
    exercicios: [
      {
        pergunta: 'Quantos gêneros tem o substantivo grego?',
        opcoes: ['Dois', 'Três: masculino, feminino e neutro', 'Quatro'],
        certa: 1,
        explicacao: 'ὁ, ἡ e τό anunciam o gênero junto do substantivo.',
      },
      {
        pergunta: 'Por que o dicionário cita o genitivo junto do nominativo?',
        opcoes: ['Por tradição apenas', 'Porque o genitivo revela o tema e a declinação', 'Para mostrar o plural'],
        certa: 1,
        explicacao: 'πνεῦμα, πνεύματος mostra o tema πνευματ- da 3ª declinação.',
      },
      {
        pergunta: 'Κύριε, “Senhor!”, está em qual caso?',
        opcoes: ['Nominativo', 'Vocativo, o caso do chamamento', 'Dativo'],
        certa: 1,
        explicacao: 'O vocativo é a forma de se dirigir a alguém.',
      },
    ],
  },
  {
    id: 'verbo-aspecto',
    titulo: 'Aula 6 · O verbo: presente, aoristo e aspecto',
    objetivo: 'Entender que o verbo grego mostra primeiro o modo da ação, depois o tempo.',
    paragrafos: [
      'O verbo grego organiza-se pelo aspecto, o modo de ver a ação: o tema do presente mostra a ação em curso ou repetida; o do aoristo, a ação como um todo, de uma vez; o do perfeito, um estado resultante de ação passada. O tempo (passado, presente, futuro) aparece sobretudo no indicativo — nos outros modos, manda o aspecto.',
      'Do verbo λύω, “soltar”: λύω, “estou soltando / solto” (presente); ἔλυσα, “soltei” (aoristo, a ação inteira); λέλυκα, “tenho soltado”, com o resultado de pé (perfeito). O aumento ἔ- no início e as terminações pessoais mostram pessoa e número: -ω, -εις, -ει, -ομεν, -ετε, -ουσι(ν) no presente ativo.',
      'Em João 1:14, ὁ λόγος σὰρξ ἐγένετο — “a Palavra se fez carne”: ἐγένετο é aoristo de γίνομαι, “tornar-se”, a ação vista como um todo, em contraste com o ἦν contínuo do versículo 1. Ler o aspecto evita transformar cada aoristo em “ação única e instantânea” e cada presente em “ação contínua sem fim”: o contexto continua decidindo.',
    ],
    exemplos: [
      { grego: 'λύω / ἔλυσα', leitura: 'lýō / élysa', sentido: 'solto / soltei — presente e aoristo' },
      { grego: 'ὁ λόγος σὰρξ ἐγένετο', leitura: 'ho lógos sàrx egéneto', sentido: 'a Palavra se fez carne (João 1:14)' },
      { grego: 'πιστεύων', leitura: 'pisteúōn', sentido: 'crendo, o que crê — particípio presente' },
    ],
    exercicios: [
      {
        pergunta: 'O tema do aoristo apresenta a ação como…',
        opcoes: ['Em curso, sem fim', 'Um todo, de uma vez', 'Estado resultante'],
        certa: 1,
        explicacao: 'Aoristo é a ação vista inteira; o presente, em curso; o perfeito, o resultado.',
      },
      {
        pergunta: 'Em João 1:14, ἐγένετο contrasta com ἦν do v. 1 porque…',
        opcoes: ['É futuro', 'Marca o tornar-se como um todo, não existência contínua', 'É uma ordem'],
        certa: 1,
        explicacao: 'ἦν, “era” contínuo; ἐγένετο, “se fez”, ação vista como um todo.',
      },
      {
        pergunta: 'Fora do indicativo, o que os temas verbais marcam principalmente?',
        opcoes: ['O tempo no relógio', 'O aspecto, o modo da ação', 'A pessoa do sujeito'],
        certa: 1,
        explicacao: 'Nos demais modos, presente/aoristo/perfeito falam de aspecto, não de tempo.',
      },
    ],
    referencia: { rotulo: 'Ler João 1:14 no texto', livro: 'joa', capitulo: 1, versiculo: 14 },
  },
];

interface ProgressoGrego {
  aulaAberta: string;
  respostas: Record<string, number>;
  concluidas: string[];
}

const PROGRESSO_PADRAO: ProgressoGrego = { aulaAberta: AULAS_GREGO[0].id, respostas: {}, concluidas: [] };

function sanearProgresso(raw: unknown): ProgressoGrego | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const r = raw as Partial<ProgressoGrego>;
  const ids = new Set(AULAS_GREGO.map((a) => a.id));
  return {
    aulaAberta: r.aulaAberta && ids.has(r.aulaAberta) ? r.aulaAberta : AULAS_GREGO[0].id,
    respostas: r.respostas && typeof r.respostas === 'object' ? r.respostas : {},
    concluidas: Array.isArray(r.concluidas) ? r.concluidas.filter((id) => ids.has(id)) : [],
  };
}

export default function GregoIntrodutorio({ onNavigateModule }: { onNavigateModule: (id: DaletModuleId, destino?: DaletDestino) => void }) {
  const [progresso, setProgresso] = usePersistedState<ProgressoGrego>(
    'dalet-centro-grego-progresso-v1',
    PROGRESSO_PADRAO,
    sanearProgresso,
  );
  const aula = AULAS_GREGO.find((a) => a.id === progresso.aulaAberta) ?? AULAS_GREGO[0];

  const acertos = useMemo(
    () =>
      AULAS_GREGO.reduce(
        (total, a) =>
          total + a.exercicios.filter((e, i) => progresso.respostas[`${a.id}:${i}`] === e.certa).length,
        0,
      ),
    [progresso.respostas],
  );
  const totalExercicios = AULAS_GREGO.reduce((t, a) => t + a.exercicios.length, 0);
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
    <section aria-label="Grego introdutório" className="space-y-4 rounded-lg border border-[var(--dalet-gold-500)] bg-[var(--dalet-surface)] p-4 sm:p-6">
      <div className="space-y-1">
        <p className="text-xs font-semibold tracking-[0.18em] text-[var(--dalet-gold-700)]">GREGO INTRODUTÓRIO</p>
        <h3 className="font-dalet-display text-xl leading-snug text-[var(--dalet-olive-950)]">
          Primeiros passos no grego do Novo Testamento
        </h3>
        <p className="max-w-3xl text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
          Seis aulas curtas, do alfabeto ao aspecto do verbo, com exercícios de escolha e leitura de passagens reais.
          O progresso fica guardado neste aparelho, para você continuar de onde parou.
        </p>
        <p className="text-xs font-medium text-[var(--dalet-gold-700)]">Estudo gerado por IA · não revisado</p>
      </div>

      <div className="space-y-2" aria-label="Seu progresso">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="font-semibold text-[var(--dalet-olive-950)]">
            {progresso.concluidas.length} de {AULAS_GREGO.length} aulas concluídas
          </span>
          <span className="text-[var(--dalet-ink-muted)]">
            Exercícios certos: {acertos} de {totalExercicios}
          </span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-[var(--dalet-olive-100)]" role="progressbar"
          aria-valuenow={progresso.concluidas.length} aria-valuemin={0} aria-valuemax={AULAS_GREGO.length}
          aria-label="Aulas concluídas">
          <div className="h-full rounded-full bg-[var(--dalet-gold-600)] transition-all"
            style={{ width: `${(progresso.concluidas.length / AULAS_GREGO.length) * 100}%` }} />
        </div>
      </div>

      <nav aria-label="Aulas" className="flex flex-wrap gap-2">
        {AULAS_GREGO.map((a, i) => (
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
            <li key={exemplo.grego} className="space-y-1 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-olive-100)] p-3">
              <p lang="el" className="font-serif text-2xl leading-relaxed text-[var(--dalet-olive-950)]">
                {exemplo.grego}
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
          Referência clássica consultada: A. T. Robertson, <em>A Grammar of the Greek New Testament in the Light of
          Historical Research</em> (1914), obra em domínio público. As passagens citadas seguem o texto grego do
          Novo Testamento.
        </p>
      </footer>
    </section>
  );
}
