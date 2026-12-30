import { useState } from 'react';
import { falarPronuncia } from '../components/pronuncia';
import { usePersistedState } from '../core/usePersistedState';

/**
 * Cursos interativos de hebraico e grego bíblico, do básico ao nível
 * professor, em telas de apresentação com áudio de ensino pela voz do
 * aparelho. Cada aula carrega só ao abrir; progresso fica neste aparelho.
 */

type Idioma = 'hebraico' | 'grego';

interface Tela {
  titulo: string;
  destaque?: string;
  texto: string;
  ouvir?: { texto: string; idioma: 'he-IL' | 'el-GR' | 'pt-BR'; rotulo: string };
  cartoes?: { simbolo: string; nome: string; som: string }[];
  exercicio?: { pergunta: string; opcoes: string[]; certa: number; explicacao: string };
}

interface Aula {
  id: string;
  idioma: Idioma;
  nivel: string;
  titulo: string;
  objetivo: string;
  telas: Tela[];
}

const TRILHA_HEBRAICO = [
  'Ler da direita para a esquerda', 'As 22 letras I', 'As 22 letras II', 'Formas finais e letras parecidas',
  'Vogais (niqqud) I', 'Vogais II e shevá', 'Sílabas e leitura de Gênesis 1:1', 'Artigo definido e conjunção vav',
  'Substantivo: gênero e número', 'Estado construto', 'Preposições e sufixos pronominais', 'Pronomes pessoais e demonstrativos',
  'Adjetivo e concordância', 'Numerais', 'Verbo: raiz e troncos', 'Qal perfeito', 'Qal imperfeito e vav consecutivo',
  'Imperativo, infinitivo e particípio', 'Nifal e Piel', 'Pual, Hifil e Hofal', 'Hitpael e verbos fracos I',
  'Verbos fracos II: guturais', 'Verbos fracos III: côncavos e geminados', 'Sintaxe da oração nominal',
  'Sintaxe do verbo e ordem das palavras', 'Poesia hebraica e paralelismo', 'Leitura guiada: Salmo 1',
  'Leitura guiada: Gênesis 1', 'Leitura guiada: Êxodo 20', 'Leitura guiada: Isaías 53',
  'Crítica textual: massoretas e Qumran', 'Hebraico rabínico e aramaico bíblico', 'Exegese e tradução I',
  'Exegese e tradução II', 'Semântica e campos lexicais', 'Didática do hebraico I', 'Didática do hebraico II',
  'Preparar e ministrar uma aula', 'Avaliação e revisão do aluno', 'Projeto final: ensinar Gênesis 1',
];

const TRILHA_GREGO = [
  'O alfabeto grego I', 'O alfabeto grego II', 'Espíritos, acentos e pronúncia', 'Leitura de João 1:1',
  'Artigo definido', 'Substantivo: casos e funções', 'Primeira declinação', 'Segunda declinação',
  'Terceira declinação I', 'Terceira declinação II', 'Adjetivos e concordância', 'Pronomes pessoais e demonstrativos',
  'Preposições e casos', 'Verbo: presente do indicativo', 'Imperfeito e futuro', 'Aoristo I', 'Aoristo II e perfeito',
  'Voz média e passiva', 'Imperativo e subjuntivo', 'Infinitivo', 'Particípio I', 'Particípio II e genitivo absoluto',
  'Verbos em -μι', 'Sintaxe: orações subordinadas', 'Condicionais e discurso indireto', 'Leitura guiada: João 1',
  'Leitura guiada: Marcos 1', 'Leitura guiada: Romanos 8', 'Leitura guiada: 1 Coríntios 13',
  'Grego clássico e koiné', 'Crítica textual do Novo Testamento', 'Septuaginta e grego do AT',
  'Exegese e tradução I', 'Exegese e tradução II', 'Semântica e campos lexicais', 'Didática do grego I',
  'Didática do grego II', 'Preparar e ministrar uma aula', 'Avaliação e revisão do aluno',
  'Projeto final: ensinar João 1',
];

function telaExercicio(pergunta: string, opcoes: string[], certa: number, explicacao: string): Tela {
  return { titulo: 'Exercício', texto: 'Responda e confira na hora.', exercicio: { pergunta, opcoes, certa, explicacao } };
}

export const AULAS: Aula[] = [
  {
    id: 'heb-01', idioma: 'hebraico', nivel: 'Básico', titulo: 'Ler da direita para a esquerda',
    objetivo: 'Entender a direção da leitura e reconhecer a primeira palavra da Bíblia.',
    telas: [
      { titulo: 'Bem-vindo ao hebraico bíblico', destaque: 'שָׁלוֹם', texto: 'Shalom: paz. Nesta aula você dá o primeiro passo para ler o Antigo Testamento no original.', ouvir: { texto: 'שָׁלוֹם', idioma: 'he-IL', rotulo: 'Ouvir shalom' } },
      { titulo: 'Regra nº 1: da direita para a esquerda', destaque: 'בְּרֵאשִׁית', texto: 'Bereshit, “no princípio” (Gênesis 1:1). A primeira letra é a da direita: ב (bet).', ouvir: { texto: 'בְּרֵאשִׁית', idioma: 'he-IL', rotulo: 'Ouvir bereshit' } },
      { titulo: 'As seis primeiras letras', texto: 'Toque num cartão para ouvir o nome da letra.', cartoes: [
        { simbolo: 'א', nome: 'Álef', som: 'silenciosa' }, { simbolo: 'ב', nome: 'Bet', som: 'b' },
        { simbolo: 'ג', nome: 'Guímel', som: 'g' }, { simbolo: 'ד', nome: 'Dálet', som: 'd' },
        { simbolo: 'ה', nome: 'Hê', som: 'h aspirado' }, { simbolo: 'ו', nome: 'Vav', som: 'v' },
      ] },
      { titulo: 'Olho treinado: dálet × rêsh', destaque: 'ד  ×  ר', texto: 'Dálet (ד) tem canto reto; rêsh (ר) tem canto redondo. Confundir os dois muda a palavra.' },
      telaExercicio('Qual destas é o dálet?', ['ר', 'ד', 'ה'], 1, 'O dálet (ד) tem o canto reto, como um ângulo.'),
      { titulo: 'Revisão', destaque: 'שָׁלוֹם', texto: 'Você aprendeu a direção da leitura, seis letras e a diferença entre dálet e rêsh. Próxima aula: as 22 letras.', ouvir: { texto: 'שָׁלוֹם', idioma: 'he-IL', rotulo: 'Ouvir e repetir' } },
    ],
  },
  {
    id: 'heb-02', idioma: 'hebraico', nivel: 'Básico', titulo: 'As 22 letras I',
    objetivo: 'Reconhecer e pronunciar as letras de álef a lámed.',
    telas: [
      { titulo: 'O alfabeto tem 22 letras', destaque: 'אבגדהוזחטיך', texto: 'Todas são consoantes; as vogais são sinais acrescentados, assunto das próximas aulas.' },
      { titulo: 'Letras 1 a 6', texto: 'Toque para ouvir.', cartoes: [
        { simbolo: 'א', nome: 'Álef', som: '—' }, { simbolo: 'ב', nome: 'Bet', som: 'b/v' },
        { simbolo: 'ג', nome: 'Guímel', som: 'g' }, { simbolo: 'ד', nome: 'Dálet', som: 'd' },
        { simbolo: 'ה', nome: 'Hê', som: 'h' }, { simbolo: 'ו', nome: 'Vav', som: 'v' },
      ] },
      { titulo: 'Letras 7 a 12', texto: 'Toque para ouvir.', cartoes: [
        { simbolo: 'ז', nome: 'Záin', som: 'z' }, { simbolo: 'ח', nome: 'Het', som: 'rr gutural' },
        { simbolo: 'ט', nome: 'Tet', som: 't' }, { simbolo: 'י', nome: 'Iod', som: 'i/y' },
        { simbolo: 'כ', nome: 'Kaf', som: 'k/rr' }, { simbolo: 'ל', nome: 'Lámed', som: 'l' },
      ] },
      { titulo: 'Palavra de treino', destaque: 'אֱלֹהִים', texto: 'Elohim, “Deus” (Gênesis 1:1). Reconheça álef, lámed, hê, iod e mem final.', ouvir: { texto: 'אֱלֹהִים', idioma: 'he-IL', rotulo: 'Ouvir elohim' } },
      telaExercicio('Qual letra é o lámed?', ['כ', 'ט', 'ל'], 2, 'Lámed (ל) é a letra mais alta do alfabeto.'),
      { titulo: 'Revisão', texto: 'Doze letras apresentadas. Na próxima aula, de mem a tav, fechando o alfabeto.' },
    ],
  },
  {
    id: 'heb-03', idioma: 'hebraico', nivel: 'Básico', titulo: 'As 22 letras II',
    objetivo: 'Completar o alfabeto, de mem a tav.',
    telas: [
      { titulo: 'A segunda metade', destaque: 'מנסעפצקרשת', texto: 'De mem (מ) a tav (ת): o alfabeto se completa.' },
      { titulo: 'Letras 13 a 17', texto: 'Toque para ouvir.', cartoes: [
        { simbolo: 'מ', nome: 'Mem', som: 'm' }, { simbolo: 'נ', nome: 'Nun', som: 'n' },
        { simbolo: 'ס', nome: 'Sámeh', som: 's' }, { simbolo: 'ע', nome: 'Áin', som: 'gutural' },
        { simbolo: 'פ', nome: 'Pê', som: 'p/f' },
      ] },
      { titulo: 'Letras 18 a 22', texto: 'Toque para ouvir.', cartoes: [
        { simbolo: 'צ', nome: 'Tsáde', som: 'ts' }, { simbolo: 'ק', nome: 'Qof', som: 'q' },
        { simbolo: 'ר', nome: 'Rêsh', som: 'r' }, { simbolo: 'ש', nome: 'Shin', som: 'sh/s' },
        { simbolo: 'ת', nome: 'Tav', som: 't' },
      ] },
      { titulo: 'Palavra de treino', destaque: 'תּוֹרָה', texto: 'Torá, “lei/instrução”. Tav, vav, rêsh e hê.', ouvir: { texto: 'תּוֹרָה', idioma: 'he-IL', rotulo: 'Ouvir torá' } },
      telaExercicio('Qual letra fecha o alfabeto?', ['ש', 'ת', 'ק'], 1, 'Tav (ת) é a 22ª e última letra.'),
      { titulo: 'Revisão', texto: 'Alfabeto completo. Próxima aula: formas finais e letras parecidas.' },
    ],
  },
  {
    id: 'heb-04', idioma: 'hebraico', nivel: 'Básico', titulo: 'Formas finais e letras parecidas',
    objetivo: 'Reconhecer as cinco formas finais (sofit) e não confundir letras semelhantes.',
    telas: [
      { titulo: 'Cinco letras mudam no fim da palavra', destaque: 'ך ם ן ף ץ', texto: 'Kaf, mem, nun, pê e tsáde têm forma final própria: ך ם ן ף ץ.' },
      { titulo: 'Formas finais', texto: 'Toque para ouvir o nome.', cartoes: [
        { simbolo: 'ך', nome: 'Kaf final', som: 'rr' }, { simbolo: 'ם', nome: 'Mem final', som: 'm' },
        { simbolo: 'ן', nome: 'Nun final', som: 'n' }, { simbolo: 'ף', nome: 'Pê final', som: 'f' },
        { simbolo: 'ץ', nome: 'Tsáde final', som: 'ts' },
      ] },
      { titulo: 'Pares que se confundem', destaque: 'ד/ר · ה/ח/ת · ב/כ · ו/ז', texto: 'Dálet×rêsh, hê×het×tav, bet×kaf, vav×záin: um traço muda a palavra. Leia devagar, letra por letra.' },
      { titulo: 'Palavra de treino', destaque: 'מֶלֶךְ', texto: 'Méleh, “rei”. Termina em kaf final (ך).', ouvir: { texto: 'מֶלֶךְ', idioma: 'he-IL', rotulo: 'Ouvir méleh' } },
      telaExercicio('Qual é a forma final do mem?', ['ן', 'ם', 'ף'], 1, 'Mem final é ם, fechado, como em elohim.'),
      { titulo: 'Revisão', texto: 'Formas finais dominadas. Próxima aula: as vogais (niqqud).' },
    ],
  },
  {
    id: 'gre-01', idioma: 'grego', nivel: 'Básico', titulo: 'O alfabeto grego I',
    objetivo: 'Reconhecer e pronunciar as letras de alfa a mi.',
    telas: [
      { titulo: 'Bem-vindo ao grego do Novo Testamento', destaque: 'ἀγάπη', texto: 'Agápe, “amor”. O grego lê-se da esquerda para a direita, como o português.', ouvir: { texto: 'ἀγάπη', idioma: 'el-GR', rotulo: 'Ouvir agápe' } },
      { titulo: '24 letras', destaque: 'Αα Ββ Γγ Δδ Εε Ζζ', texto: 'Cada letra tem maiúscula e minúscula. Muitas você já conhece da matemática e da ciência.' },
      { titulo: 'Letras 1 a 6', texto: 'Toque para ouvir.', cartoes: [
        { simbolo: 'Αα', nome: 'Alfa', som: 'a' }, { simbolo: 'Ββ', nome: 'Beta', som: 'b' },
        { simbolo: 'Γγ', nome: 'Gama', som: 'g' }, { simbolo: 'Δδ', nome: 'Delta', som: 'd' },
        { simbolo: 'Εε', nome: 'Épsilon', som: 'e breve' }, { simbolo: 'Ζζ', nome: 'Zeta', som: 'z' },
      ] },
      { titulo: 'Letras 7 a 12', texto: 'Toque para ouvir.', cartoes: [
        { simbolo: 'Ηη', nome: 'Eta', som: 'e longo' }, { simbolo: 'Θθ', nome: 'Theta', som: 'th' },
        { simbolo: 'Ιι', nome: 'Iota', som: 'i' }, { simbolo: 'Κκ', nome: 'Kappa', som: 'k' },
        { simbolo: 'Λλ', nome: 'Lambda', som: 'l' }, { simbolo: 'Μμ', nome: 'Mi', som: 'm' },
      ] },
      telaExercicio('Qual letra é o delta?', ['Δδ', 'Λλ', 'Αα'], 0, 'Delta (Δδ) soa como d.'),
      { titulo: 'Revisão', destaque: 'θεός', texto: 'Theós, “Deus”. Theta, épsilon, ómicron e sigma final. Próxima aula: de ni a ômega.', ouvir: { texto: 'θεός', idioma: 'el-GR', rotulo: 'Ouvir theós' } },
    ],
  },
  {
    id: 'gre-02', idioma: 'grego', nivel: 'Básico', titulo: 'O alfabeto grego II',
    objetivo: 'Completar o alfabeto, de ni a ômega, incluindo o sigma final.',
    telas: [
      { titulo: 'A segunda metade', destaque: 'Νν Ξξ Οο Ππ Ρρ Σσς', texto: 'De ni (Νν) em diante, com uma surpresa: o sigma tem duas formas minúsculas.' },
      { titulo: 'Letras 13 a 18', texto: 'Toque para ouvir.', cartoes: [
        { simbolo: 'Νν', nome: 'Ni', som: 'n' }, { simbolo: 'Ξξ', nome: 'Xi', som: 'ks' },
        { simbolo: 'Οο', nome: 'Ómicron', som: 'o breve' }, { simbolo: 'Ππ', nome: 'Pi', som: 'p' },
        { simbolo: 'Ρρ', nome: 'Rô', som: 'r' }, { simbolo: 'Σσς', nome: 'Sigma', som: 's' },
      ] },
      { titulo: 'Letras 19 a 24', texto: 'Toque para ouvir.', cartoes: [
        { simbolo: 'Ττ', nome: 'Tau', som: 't' }, { simbolo: 'Υυ', nome: 'Ípsilon', som: 'u/i' },
        { simbolo: 'Φφ', nome: 'Fi', som: 'f' }, { simbolo: 'Χχ', nome: 'Khi', som: 'rr' },
        { simbolo: 'Ψψ', nome: 'Psi', som: 'ps' }, { simbolo: 'Ωω', nome: 'Ômega', som: 'o longo' },
      ] },
      { titulo: 'Sigma final', destaque: 'λόγος', texto: 'Lógos, “palavra” (João 1:1). No fim da palavra, sigma escreve-se ς; no meio, σ.', ouvir: { texto: 'λόγος', idioma: 'el-GR', rotulo: 'Ouvir lógos' } },
      telaExercicio('Como se escreve o sigma no fim da palavra?', ['σ', 'ς', 'Σ'], 1, 'Sigma final é ς, como em λόγος.'),
      { titulo: 'Revisão', texto: 'Alfabeto completo. Próxima aula: espíritos, acentos e pronúncia.' },
    ],
  },
  {
    id: 'gre-03', idioma: 'grego', nivel: 'Básico', titulo: 'Espíritos, acentos e pronúncia',
    objetivo: 'Ler os sinais sobre as vogais e pronunciar ditongos.',
    telas: [
      { titulo: 'Espírito áspero e suave', destaque: 'ἁ  ×  ἀ', texto: 'Toda palavra começada por vogal leva espírito: áspero (ἁ) soa como h; suave (ἀ) não acrescenta som.' },
      { titulo: 'Exemplos', destaque: 'ἁγιος · ἀγάπη', texto: 'Hágios, “santo”, com espírito áspero; agápe, “amor”, com espírito suave.', ouvir: { texto: 'ἅγιος', idioma: 'el-GR', rotulo: 'Ouvir hágios' } },
      { titulo: 'Ditongos', texto: 'Duas vogais, um som só.', cartoes: [
        { simbolo: 'αι', nome: 'ai', som: 'ai' }, { simbolo: 'ει', nome: 'ei', som: 'ei/i' },
        { simbolo: 'οι', nome: 'oi', som: 'oi' }, { simbolo: 'ου', nome: 'ou', som: 'u' },
        { simbolo: 'αυ', nome: 'au', som: 'au' }, { simbolo: 'ευ', nome: 'eu', som: 'eu' },
      ] },
      { titulo: 'Acento', destaque: 'λόγος · θεός', texto: 'O acento marca a sílaba forte: LÓ-gos, the-ÓS. Siga o acento e a leitura sai natural.' },
      telaExercicio('O espírito áspero acrescenta que som?', ['nenhum', 'h aspirado', 's'], 1, 'Espírito áspero soa como h, como em hágios.'),
      { titulo: 'Revisão', texto: 'Espíritos, ditongos e acento. Próxima aula: ler João 1:1 inteiro.' },
    ],
  },
  {
    id: 'gre-04', idioma: 'grego', nivel: 'Básico', titulo: 'Leitura de João 1:1',
    objetivo: 'Ler e entender palavra por palavra o primeiro versículo de João.',
    telas: [
      { titulo: 'O versículo', destaque: 'Ἐν ἀρχῇ ἦν ὁ λόγος', texto: 'En archê ên ho lógos: “No princípio era a Palavra”.', ouvir: { texto: 'Ἐν ἀρχῇ ἦν ὁ λόγος', idioma: 'el-GR', rotulo: 'Ouvir o versículo' } },
      { titulo: 'Palavra por palavra', texto: 'Toque para ouvir cada palavra.', cartoes: [
        { simbolo: 'ἐν', nome: 'en', som: 'em/no' }, { simbolo: 'ἀρχῇ', nome: 'archê', som: 'princípio' },
        { simbolo: 'ἦν', nome: 'ên', som: 'era' }, { simbolo: 'ὁ', nome: 'ho', som: 'o (artigo)' },
        { simbolo: 'λόγος', nome: 'lógos', som: 'Palavra' },
      ] },
      { titulo: 'A segunda parte', destaque: 'καὶ ὁ λόγος ἦν πρὸς τὸν θεόν', texto: '“E a Palavra estava com Deus”: kai (e), pros (com/junto de), ton theón (Deus).', ouvir: { texto: 'καὶ ὁ λόγος ἦν πρὸς τὸν θεόν', idioma: 'el-GR', rotulo: 'Ouvir' } },
      { titulo: 'A terceira parte', destaque: 'καὶ θεὸς ἦν ὁ λόγος', texto: '“E a Palavra era Deus”. Repare: theós sem artigo, lógos com artigo — detalhe que você estudará na sintaxe.', ouvir: { texto: 'καὶ θεὸς ἦν ὁ λόγος', idioma: 'el-GR', rotulo: 'Ouvir' } },
      telaExercicio('O que significa λόγος?', ['princípio', 'Palavra', 'Deus'], 1, 'Lógos é “Palavra”, título de Cristo em João 1.'),
      { titulo: 'Revisão', texto: 'Você leu João 1:1 no original. Próxima aula: o artigo definido.' },
    ],
  },
];

export function CursosIdiomasSection() {
  const [idioma, setIdioma] = usePersistedState<Idioma>('dalet-cursos-idioma-v1', 'hebraico');
  const [aulaId, setAulaId] = useState<string | null>(null);
  const [tela, setTela] = useState(0);
  const [resposta, setResposta] = useState<number | null>(null);
  const [concluidas, setConcluidas] = usePersistedState<string[]>('dalet-cursos-concluidas-v1', []);

  const trilha = idioma === 'hebraico' ? TRILHA_HEBRAICO : TRILHA_GREGO;
  const aulas = AULAS.filter((a) => a.idioma === idioma);
  const aula = AULAS.find((a) => a.id === aulaId) ?? null;

  const abrir = (id: string) => { setAulaId(id); setTela(0); setResposta(null); };
  const fechar = () => { setAulaId(null); setTela(0); setResposta(null); };

  if (aula) {
    const atual = aula.telas[tela];
    const ultima = tela === aula.telas.length - 1;
    return (
      <section id="laboratorio-cursos" className="scroll-mt-24 space-y-4">
        <div className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--dalet-ink-muted)]">
              {aula.idioma === 'hebraico' ? 'Hebraico' : 'Grego'} · {aula.nivel} · {aula.titulo}
            </p>
            <button type="button" onClick={fechar} className="cursor-pointer rounded border border-[var(--dalet-border)] px-3 py-1 text-xs font-semibold">
              Voltar às aulas
            </button>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--dalet-ivory)]" aria-label={`Tela ${tela + 1} de ${aula.telas.length}`}>
            <div className="h-full bg-[var(--dalet-olive-900)] transition-all" style={{ width: `${((tela + 1) / aula.telas.length) * 100}%` }} />
          </div>
          <h3 className="mt-6 text-center text-2xl font-bold sm:text-3xl">{atual.titulo}</h3>
          {atual.destaque && (
            <p dir={aula.idioma === 'hebraico' ? 'rtl' : 'ltr'} className="mt-6 text-center text-4xl leading-snug sm:text-6xl">{atual.destaque}</p>
          )}
          <p className="mx-auto mt-6 max-w-2xl text-center text-base leading-relaxed sm:text-lg">{atual.texto}</p>
          {atual.cartoes && (
            <div className="mx-auto mt-6 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-3">
              {atual.cartoes.map((c) => (
                <button key={c.simbolo + c.nome} type="button"
                  onClick={() => falarPronuncia(c.nome, 'pt-BR')}
                  className="cursor-pointer rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-ivory)] p-4 text-center">
                  <span className="block text-3xl">{c.simbolo}</span>
                  <span className="mt-1 block text-sm font-semibold">{c.nome}</span>
                  <span className="block text-xs text-[var(--dalet-ink-muted)]">{c.som}</span>
                </button>
              ))}
            </div>
          )}
          {atual.exercicio && (
            <div className="mx-auto mt-6 max-w-2xl space-y-3">
              <p className="text-center text-lg font-semibold">{atual.exercicio.pergunta}</p>
              <div className="flex flex-wrap justify-center gap-3">
                {atual.exercicio.opcoes.map((op, i) => (
                  <button key={op} type="button" onClick={() => setResposta(i)}
                    className={`cursor-pointer rounded-lg border px-6 py-3 text-2xl ${resposta === null ? 'border-[var(--dalet-border)] bg-[var(--dalet-ivory)]' : i === atual.exercicio!.certa ? 'border-green-700 bg-green-100 text-green-900' : resposta === i ? 'border-red-700 bg-red-100 text-red-900' : 'border-[var(--dalet-border)] bg-[var(--dalet-ivory)] opacity-60'}`}>
                    {op}
                  </button>
                ))}
              </div>
              {resposta !== null && (
                <p className="text-center text-sm">
                  {resposta === atual.exercicio.certa ? 'Certo. ' : 'Não foi dessa vez. '}{atual.exercicio.explicacao}
                </p>
              )}
            </div>
          )}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button type="button"
              onClick={() => falarPronuncia(`${atual.titulo}. ${atual.texto}`, 'pt-BR')}
              className="cursor-pointer rounded-full border border-[var(--dalet-border)] px-5 py-2 text-sm font-semibold">
              Ouvir explicação
            </button>
            {atual.ouvir && (
              <button type="button"
                onClick={() => falarPronuncia(atual.ouvir!.texto, atual.ouvir!.idioma)}
                className="cursor-pointer rounded-full border border-[var(--dalet-border)] px-5 py-2 text-sm font-semibold">
                {atual.ouvir.rotulo}
              </button>
            )}
          </div>
          <p className="mt-3 text-center text-xs text-[var(--dalet-ink-muted)]">
            Áudio pela voz do aparelho; se ele não tiver voz em {aula.idioma === 'hebraico' ? 'hebraico' : 'grego'}, vale a pronúncia escrita.
          </p>
          <div className="mt-6 flex items-center justify-between">
            <button type="button" disabled={tela === 0}
              onClick={() => { setTela(tela - 1); setResposta(null); }}
              className="cursor-pointer rounded-full border border-[var(--dalet-border)] px-5 py-2 text-sm font-semibold disabled:opacity-40">
              Anterior
            </button>
            <span className="text-xs text-[var(--dalet-ink-muted)]">{tela + 1} de {aula.telas.length}</span>
            {ultima ? (
              <button type="button"
                onClick={() => { if (!concluidas.includes(aula.id)) setConcluidas([...concluidas, aula.id]); fechar(); }}
                className="cursor-pointer rounded-full bg-[var(--dalet-olive-900)] px-5 py-2 text-sm font-semibold text-[var(--dalet-ivory)]">
                Concluir aula
              </button>
            ) : (
              <button type="button"
                onClick={() => { setTela(tela + 1); setResposta(null); }}
                className="cursor-pointer rounded-full bg-[var(--dalet-olive-900)] px-5 py-2 text-sm font-semibold text-[var(--dalet-ivory)]">
                Próxima
              </button>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="laboratorio-cursos" className="scroll-mt-24 space-y-5">
      <div className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4 sm:p-6">
        <h3 className="text-xl font-bold">Cursos interativos: do básico ao professor</h3>
        <p className="mt-1 text-sm text-[var(--dalet-ink-muted)]">
          Aulas em telas de apresentação, com áudio de ensino e exercício em cada aula.
          Toque numa aula para começar; o progresso fica guardado neste aparelho.
        </p>
        <div className="mt-4 inline-flex flex-wrap gap-1 rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-ivory)] p-1" role="tablist" aria-label="Idioma do curso">
          {(['hebraico', 'grego'] as Idioma[]).map((i) => (
            <button key={i} type="button" role="tab" aria-selected={idioma === i} onClick={() => setIdioma(i)}
              className={`cursor-pointer whitespace-nowrap rounded px-4 py-2 text-xs font-semibold ${idioma === i ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]' : 'text-[var(--dalet-ink-muted)]'}`}>
              {i === 'hebraico' ? 'Curso de Hebraico' : 'Curso de Grego'}
            </button>
          ))}
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {aulas.map((a, idx) => (
            <button key={a.id} type="button" onClick={() => abrir(a.id)}
              className="cursor-pointer rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-ivory)] p-4 text-left">
              <span className="text-xs font-semibold uppercase tracking-wide text-[var(--dalet-ink-muted)]">
                Aula {idx + 1} · {a.nivel}{concluidas.includes(a.id) ? ' · concluída' : ''}
              </span>
              <span className="mt-1 block text-base font-bold">{a.titulo}</span>
              <span className="mt-1 block text-sm text-[var(--dalet-ink-muted)]">{a.objetivo}</span>
              <span className="mt-2 block text-xs font-semibold">{a.telas.length} telas · com áudio e exercício</span>
            </button>
          ))}
        </div>
      </div>
      <div className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4 sm:p-6">
        <h4 className="text-base font-bold">Trilha completa do curso de {idioma === 'hebraico' ? 'hebraico' : 'grego'} ({trilha.length} aulas)</h4>
        <ol className="mt-3 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
          {trilha.map((titulo, idx) => {
            const disponivel = aulas[idx];
            return (
              <li key={titulo} className={disponivel ? 'font-semibold' : 'text-[var(--dalet-ink-muted)]'}>
                {idx + 1}. {titulo}{disponivel && concluidas.includes(disponivel.id) ? ' ✓' : ''}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
