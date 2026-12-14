import { BIBLICAL_BOOKS, type BiblicalBook } from '../data/biblicalBooks';
import { getBiblicalTextService } from './biblicalTextService';
import {
  CROSS_REFERENCES_ATTRIBUTION,
  fetchCrossReferencesForVerse,
} from './crossReferencesService';
import {
  fetchFeaturedDiscoverWords,
  type DiscoverWord,
} from './discoverService';

/**
 * Quiz bíblico em português brasileiro, em três níveis escolhidos pelo
 * próprio usuário (sem fingir que uma IA detecta idade):
 * - baixo: crianças — histórias e personagens conhecidos, versículos
 *   muito conhecidos, linguagem simples;
 * - médio: adolescentes e jovens — livros, lugares, milagres,
 *   parábolas e completar versículos;
 * - avançado: adultos e estudantes — contexto, referências exatas,
 *   significado no original em português (base Strong PT, com selo) e
 *   relações entre passagens (referências cruzadas reais).
 *
 * As perguntas são sorteadas a cada rodada, sem repetir dentro da
 * rodada, com alternativas embaralhadas. As fontes são as bases reais
 * do Dalet: texto ARC no Supabase (completar/identificar versículo),
 * catálogo dos 66 livros (testamento, categoria, capítulos, ordem),
 * Strong em português e referências cruzadas (OpenBible.info). Os
 * fatos bíblicos do banco curado trazem sempre a referência que os
 * comprova, exibida no feedback com botão para abrir no Leitor.
 */

export type QuizLevel = 'baixo' | 'medio' | 'avancado';

export interface QuizLevelInfo {
  id: QuizLevel;
  label: string;
  audience: string;
  description: string;
}

export const QUIZ_LEVELS: QuizLevelInfo[] = [
  {
    id: 'baixo',
    label: 'Baixo',
    audience: 'Crianças',
    description: 'Histórias e personagens conhecidos, em linguagem simples.',
  },
  {
    id: 'medio',
    label: 'Médio',
    audience: 'Adolescentes e jovens',
    description: 'Livros, lugares, milagres, parábolas e versículos.',
  },
  {
    id: 'avancado',
    label: 'Avançado',
    audience: 'Adultos e estudantes',
    description: 'Contexto, referências exatas, original e passagens ligadas.',
  },
];

export const QUIZ_QUESTIONS_PER_ROUND = 10;

export interface QuizQuestion {
  id: string;
  level: QuizLevel;
  typeLabel: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  /** Referência que comprova a resposta, ex.: "Gênesis 6:14". */
  reference: string;
  explanation: string;
  /** Origem exibida no feedback (base real usada). */
  sourceLabel: string;
  /** True quando a pergunta usa o significado Strong em português. */
  usesStrongPt: boolean;
}

/* ------------------------------------------------------------------ */
/* Utilidades de sorteio                                               */
/* ------------------------------------------------------------------ */

function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function sample<T>(items: readonly T[], count: number): T[] {
  return shuffle(items).slice(0, count);
}

function makeQuestion(
  partial: Omit<QuizQuestion, 'options' | 'correctIndex'> & {
    correct: string;
    distractors: string[];
  },
): QuizQuestion {
  const unique = [...new Set([partial.correct, ...partial.distractors])];
  const options = shuffle(unique.slice(0, 4));
  return {
    id: partial.id,
    level: partial.level,
    typeLabel: partial.typeLabel,
    prompt: partial.prompt,
    options,
    correctIndex: options.indexOf(partial.correct),
    reference: partial.reference,
    explanation: partial.explanation,
    sourceLabel: partial.sourceLabel,
    usesStrongPt: partial.usesStrongPt,
  };
}

function bookById(id: string): BiblicalBook {
  return BIBLICAL_BOOKS.find((b) => b.id === id) ?? BIBLICAL_BOOKS[0];
}

function referenceLabel(bookId: string, chapter: number, verse: number): string {
  return `${bookById(bookId).name} ${chapter}:${verse}`;
}

/* ------------------------------------------------------------------ */
/* Banco curado de fatos bíblicos (todos com referência comprobatória) */
/* ------------------------------------------------------------------ */

interface CuratedFact {
  prompt: string;
  correct: string;
  distractors: [string, string, string];
  reference: string;
  explanation: string;
}

const FACTS_BAIXO: CuratedFact[] = [
  { prompt: 'Quem construiu a arca para escapar do dilúvio?', correct: 'Noé', distractors: ['Abraão', 'Moisés', 'Davi'], reference: 'Gênesis 6:14', explanation: 'Deus mandou Noé fazer a arca de madeira de gofer.' },
  { prompt: 'Em quantos dias Deus fez os céus, a terra e tudo o que neles há, antes de descansar?', correct: 'Seis dias', distractors: ['Três dias', 'Sete dias de trabalho', 'Quarenta dias'], reference: 'Gênesis 2:2', explanation: 'No sétimo dia, Deus descansou de toda a obra que tinha feito.' },
  { prompt: 'Quem foi o primeiro homem criado por Deus?', correct: 'Adão', distractors: ['Noé', 'Abraão', 'Caim'], reference: 'Gênesis 2:7', explanation: 'Deus formou o homem do pó da terra e soprou nele o fôlego de vida.' },
  { prompt: 'Quem era a esposa de Adão?', correct: 'Eva', distractors: ['Sara', 'Rebeca', 'Raquel'], reference: 'Gênesis 3:20', explanation: 'Adão chamou sua mulher de Eva, porque ela seria a mãe de todos os viventes.' },
  { prompt: 'Quem matou o próprio irmão Abel?', correct: 'Caim', distractors: ['Sete', 'Isaque', 'Esaú'], reference: 'Gênesis 4:8', explanation: 'Caim se levantou contra Abel, seu irmão, e o matou.' },
  { prompt: 'Qual era o nome do filho de Abraão e Sara?', correct: 'Isaque', distractors: ['Jacó', 'José', 'Ismael'], reference: 'Gênesis 21:3', explanation: 'Abraão chamou de Isaque o filho que Sara lhe deu.' },
  { prompt: 'Quem sonhou com uma escada que ligava a terra ao céu?', correct: 'Jacó', distractors: ['José', 'Moisés', 'Samuel'], reference: 'Gênesis 28:12', explanation: 'Jacó viu em sonho uma escada apoiada na terra, com anjos subindo e descendo.' },
  { prompt: 'Quem foi vendido pelos irmãos e depois virou governador no Egito?', correct: 'José', distractors: ['Benjamim', 'Judá', 'Rúben'], reference: 'Gênesis 37:28', explanation: 'Os irmãos venderam José, que mais tarde governou o Egito e salvou a família da fome.' },
  { prompt: 'Quem abriu o mar Vermelho para o povo de Israel passar?', correct: 'Moisés', distractors: ['Josué', 'Arão', 'Calebe'], reference: 'Êxodo 14:21', explanation: 'Moisés estendeu a mão sobre o mar, e as águas se dividiram.' },
  { prompt: 'Quem venceu o gigante Golias com uma funda e uma pedra?', correct: 'Davi', distractors: ['Saul', 'Jônatas', 'Sansão'], reference: '1 Samuel 17:50', explanation: 'Davi prevaleceu contra o filisteu com uma funda e uma pedra.' },
  { prompt: 'Quem foi jogado na cova dos leões e saiu sem nenhum ferimento?', correct: 'Daniel', distractors: ['Jonas', 'Elias', 'Jeremias'], reference: 'Daniel 6:22', explanation: 'Deus enviou o seu anjo e fechou a boca dos leões.' },
  { prompt: 'Quem foi engolido por um grande peixe?', correct: 'Jonas', distractors: ['Pedro', 'Paulo', 'Amós'], reference: 'Jonas 1:17', explanation: 'Jonas ficou três dias e três noites no ventre do grande peixe.' },
  { prompt: 'Em qual cidade Jesus nasceu?', correct: 'Belém', distractors: ['Nazaré', 'Jerusalém', 'Cafarnaum'], reference: 'Mateus 2:1', explanation: 'Jesus nasceu em Belém da Judeia, nos dias do rei Herodes.' },
  { prompt: 'Quem era a mãe de Jesus?', correct: 'Maria', distractors: ['Isabel', 'Marta', 'Ana'], reference: 'Lucas 1:31', explanation: 'O anjo anunciou a Maria que ela daria à luz um filho chamado Jesus.' },
  { prompt: 'Em qual rio Jesus foi batizado?', correct: 'Rio Jordão', distractors: ['Rio Nilo', 'Rio Eufrates', 'Mar da Galileia'], reference: 'Mateus 3:13', explanation: 'Jesus veio da Galileia ao Jordão para ser batizado por João.' },
  { prompt: 'Quantos apóstolos Jesus escolheu?', correct: 'Doze', distractors: ['Sete', 'Dez', 'Setenta'], reference: 'Lucas 6:13', explanation: 'Jesus chamou os discípulos e escolheu doze, a quem deu o nome de apóstolos.' },
  { prompt: 'Quem negou Jesus três vezes antes de o galo cantar?', correct: 'Pedro', distractors: ['João', 'Tiago', 'André'], reference: 'Mateus 26:75', explanation: 'Pedro lembrou-se da palavra de Jesus e chorou amargamente.' },
  { prompt: 'Quem subiu numa árvore para conseguir ver Jesus passar?', correct: 'Zaqueu', distractors: ['Bartimeu', 'Nicodemos', 'Lázaro'], reference: 'Lucas 19:4', explanation: 'Zaqueu, que era de baixa estatura, subiu num sicômoro para ver Jesus.' },
  { prompt: 'Na parábola, quem parou para ajudar o homem ferido no caminho?', correct: 'O samaritano', distractors: ['O sacerdote', 'O levita', 'O fariseu'], reference: 'Lucas 10:33', explanation: 'O samaritano teve compaixão, cuidou das feridas e pagou a hospedagem.' },
  { prompt: 'Quem Jesus chamou de volta à vida depois de quatro dias no túmulo?', correct: 'Lázaro', distractors: ['Jairo', 'Estêvão', 'Tabita'], reference: 'João 11:43', explanation: 'Jesus clamou: “Lázaro, vem para fora!”, e ele saiu do túmulo.' },
  { prompt: 'Com o que Jesus alimentou a multidão de mais de cinco mil pessoas?', correct: 'Cinco pães e dois peixes', distractors: ['Sete pães e um peixe', 'Maná do céu', 'Doze cestos de frutas'], reference: 'Mateus 14:19', explanation: 'Jesus abençoou os cinco pães e os dois peixes, e todos comeram e se fartaram.' },
  { prompt: 'Quem andou sobre as águas ao encontro dos discípulos?', correct: 'Jesus', distractors: ['Pedro sozinho', 'João Batista', 'Elias'], reference: 'Mateus 14:25', explanation: 'Na quarta vigília da noite, Jesus foi ao encontro deles andando sobre o mar.' },
  { prompt: 'Quem era o homem muito forte cujo segredo estava no cabelo?', correct: 'Sansão', distractors: ['Gideão', 'Saul', 'Absalão'], reference: 'Juízes 16:17', explanation: 'Sansão contou a Dalila que, se seu cabelo fosse cortado, perderia a força.' },
  { prompt: 'Quem disse a Noemi: “O teu povo é o meu povo, e o teu Deus é o meu Deus”?', correct: 'Rute', distractors: ['Orfa', 'Ester', 'Débora'], reference: 'Rute 1:16', explanation: 'Rute se apegou a Noemi e não quis deixá-la voltar sozinha.' },
  { prompt: 'Quem se tornou rainha e salvou o seu povo de ser destruído?', correct: 'Ester', distractors: ['Rute', 'Abigail', 'Mical'], reference: 'Ester 2:17', explanation: 'O rei amou Ester mais que todas as mulheres e pôs a coroa real sobre a cabeça dela.' },
  { prompt: 'Quem ouviu Deus chamar seu nome durante a noite, ainda menino?', correct: 'Samuel', distractors: ['Davi', 'Josias', 'Timóteo'], reference: '1 Samuel 3:10', explanation: 'Samuel respondeu: “Fala, porque o teu servo ouve.”' },
  { prompt: 'Quem orou e fez cair fogo do céu no monte Carmelo?', correct: 'Elias', distractors: ['Eliseu', 'Isaías', 'Moisés'], reference: '1 Reis 18:38', explanation: 'Então caiu fogo do Senhor e consumiu o holocausto diante de todo o povo.' },
  { prompt: 'Quem foi derrubado por uma luz forte no caminho de Damasco?', correct: 'Saulo, que depois foi chamado Paulo', distractors: ['Pedro', 'Barnabé', 'Silas'], reference: 'Atos 9:3', explanation: 'Uma luz do céu cercou Saulo, e ele ouviu a voz de Jesus.' },
  { prompt: 'Quais irmãos eram pescadores e foram chamados por Jesus à beira do mar?', correct: 'Pedro e André', distractors: ['Tiago e João', 'Filipe e Bartolomeu', 'Tomé e Mateus'], reference: 'Mateus 4:18', explanation: 'Jesus viu Simão Pedro e André lançando a rede ao mar e os chamou.' },
  { prompt: 'Quem duvidou da ressurreição até ver as marcas nas mãos de Jesus?', correct: 'Tomé', distractors: ['Pedro', 'João', 'Filipe'], reference: 'João 20:25', explanation: 'Tomé disse que só creria se visse e tocasse as marcas dos cravos.' },
  { prompt: 'Quem era a mãe de Samuel, que orou pedindo um filho?', correct: 'Ana', distractors: ['Penina', 'Isabel', 'Sara'], reference: '1 Samuel 1:20', explanation: 'Ana deu à luz um filho e chamou-o Samuel, porque o tinha pedido ao Senhor.' },
  { prompt: 'Qual foi o primeiro rei de Israel?', correct: 'Saul', distractors: ['Davi', 'Salomão', 'Roboão'], reference: '1 Samuel 10:1', explanation: 'Samuel ungiu Saul como príncipe sobre o povo de Israel.' },
  { prompt: 'Quem recebeu de Deus os Dez Mandamentos no monte Sinai?', correct: 'Moisés', distractors: ['Arão', 'Josué', 'Elias'], reference: 'Êxodo 20:1', explanation: 'Deus falou todas estas palavras a Moisés para o povo de Israel.' },
  { prompt: 'Quem era o pai de João Batista?', correct: 'Zacarias', distractors: ['José', 'Simeão', 'Nicodemos'], reference: 'Lucas 1:13', explanation: 'O anjo disse a Zacarias que Isabel lhe daria um filho chamado João.' },
  { prompt: 'Qual discípulo era cobrador de impostos antes de seguir Jesus?', correct: 'Mateus', distractors: ['Simão, o zelote', 'Judas Tadeu', 'Bartolomeu'], reference: 'Mateus 9:9', explanation: 'Jesus viu Mateus sentado na coletoria e disse: “Segue-me.”' },
  { prompt: 'Quem foi a primeira pessoa a ver Jesus ressuscitado junto ao túmulo?', correct: 'Maria Madalena', distractors: ['Maria, mãe de Jesus', 'Marta', 'Joana'], reference: 'João 20:16', explanation: 'Jesus chamou Maria pelo nome, e ela o reconheceu.' },
];

const FACTS_MEDIO: CuratedFact[] = [
  { prompt: 'Em qual cidade Jesus cresceu depois de voltar do Egito?', correct: 'Nazaré', distractors: ['Belém', 'Cafarnaum', 'Jericó'], reference: 'Lucas 2:39', explanation: 'José e Maria voltaram para Nazaré, onde Jesus foi criado.' },
  { prompt: 'Qual foi o primeiro sinal (milagre) de Jesus registrado no Evangelho de João?', correct: 'Transformar água em vinho em Caná', distractors: ['Curar um cego de nascença', 'Ressuscitar Lázaro', 'Andar sobre as águas'], reference: 'João 2:11', explanation: 'Em Caná da Galileia, Jesus manifestou a sua glória pela primeira vez.' },
  { prompt: 'Em qual evangelho está o Sermão do Monte, que começa com as bem-aventuranças?', correct: 'Mateus', distractors: ['Marcos', 'Lucas', 'João'], reference: 'Mateus 5:3', explanation: '“Bem-aventurados os pobres de espírito, porque deles é o reino dos céus.”' },
  { prompt: 'Segundo Jesus, qual é o maior mandamento?', correct: 'Amar a Deus de todo o coração', distractors: ['Guardar o sábado', 'Não fazer imagens', 'Honrar pai e mãe'], reference: 'Mateus 22:37', explanation: 'Jesus resumiu a Lei em amar a Deus e amar ao próximo como a si mesmo.' },
  { prompt: 'Em qual carta Paulo lista o fruto do Espírito (amor, alegria, paz...)?', correct: 'Gálatas', distractors: ['Romanos', 'Efésios', 'Filipenses'], reference: 'Gálatas 5:22', explanation: 'O fruto do Espírito é amor, alegria, paz, longanimidade e mais.' },
  { prompt: 'Em qual carta está a descrição da armadura de Deus?', correct: 'Efésios', distractors: ['Colossenses', 'Hebreus', '1 Pedro'], reference: 'Efésios 6:11', explanation: 'Paulo manda revestir-se de toda a armadura de Deus para resistir no dia mau.' },
  { prompt: 'Em qual festa o Espírito Santo desceu sobre os discípulos em Atos 2?', correct: 'Pentecostes', distractors: ['Páscoa', 'Festa dos Tabernáculos', 'Dia da Expiação'], reference: 'Atos 2:1', explanation: 'Cumprindo-se o dia de Pentecostes, todos estavam reunidos no mesmo lugar.' },
  { prompt: 'Quem foi o primeiro mártir cristão, apedrejado em Atos?', correct: 'Estêvão', distractors: ['Tiago', 'Filipe', 'Antipas'], reference: 'Atos 7:59', explanation: 'Estêvão, cheio do Espírito Santo, orou pelos que o apedrejavam.' },
  { prompt: 'Quem foi o primeiro gentio a receber o Espírito Santo na casa dele, em Cesareia?', correct: 'Cornélio', distractors: ['Lídia', 'Sergio Paulo', 'Apolo'], reference: 'Atos 10:44', explanation: 'Enquanto Pedro falava, o Espírito Santo caiu sobre todos os que ouviam.' },
  { prompt: 'Em qual cidade os moradores examinavam as Escrituras todos os dias para conferir o ensino de Paulo?', correct: 'Bereia', distractors: ['Atenas', 'Corinto', 'Éfeso'], reference: 'Atos 17:11', explanation: 'Os bereanos receberam a palavra e examinavam as Escrituras diariamente.' },
  { prompt: 'Como se chamava a mãe de Timóteo?', correct: 'Eunice', distractors: ['Loide', 'Febe', 'Priscila'], reference: '2 Timóteo 1:5', explanation: 'A fé sincera de Timóteo habitou primeiro em sua avó Loide e em sua mãe Eunice.' },
  { prompt: 'Quem vendeu um campo e entregou o dinheiro aos apóstolos, recebendo o nome de “filho da consolação”?', correct: 'Barnabé', distractors: ['Ananias', 'Silas', 'Marcos'], reference: 'Atos 4:36', explanation: 'José, chamado Barnabé pelos apóstolos, vendeu um campo e trouxe o preço.' },
  { prompt: 'Quem era a vendedora de púrpura que creu em Filipos?', correct: 'Lídia', distractors: ['Febe', 'Dâmaris', 'Cláudia'], reference: 'Atos 16:14', explanation: 'O Senhor abriu o coração de Lídia para atender ao que Paulo dizia.' },
  { prompt: 'Qual casal explicou a Apolo o caminho de Deus com mais exatidão?', correct: 'Priscila e Áquila', distractors: ['Ananias e Safira', 'Zacarias e Isabel', 'Filemom e Áfia'], reference: 'Atos 18:26', explanation: 'Priscila e Áquila tomaram Apolo à parte e lhe expuseram o caminho com mais exatidão.' },
  { prompt: 'A quem Paulo recomendou Febe, serva da igreja de Cencreia?', correct: 'À igreja de Roma', distractors: ['À igreja de Corinto', 'À igreja de Éfeso', 'À igreja de Filipos'], reference: 'Romanos 16:1', explanation: 'Febe é recomendada no final da carta aos Romanos.' },
  { prompt: 'Em qual ilha Tito foi deixado por Paulo para organizar as igrejas?', correct: 'Creta', distractors: ['Chipre', 'Malta', 'Patmos'], reference: 'Tito 1:5', explanation: 'Paulo deixou Tito em Creta para pôr em ordem as coisas restantes.' },
  { prompt: 'Quantas igrejas recebem cartas nos capítulos 2 e 3 de Apocalipse?', correct: 'Sete', distractors: ['Doze', 'Cinco', 'Três'], reference: 'Apocalipse 1:11', explanation: 'João devia escrever às sete igrejas da Ásia.' },
  { prompt: 'Quantos homens foram escolhidos para servir às mesas em Atos 6?', correct: 'Sete', distractors: ['Doze', 'Três', 'Setenta'], reference: 'Atos 6:3', explanation: 'A multidão escolheu sete homens de boa reputação, cheios do Espírito e de sabedoria.' },
  { prompt: 'Quantas pessoas foram batizadas no dia de Pentecostes, aproximadamente?', correct: 'Três mil', distractors: ['Quinhentas', 'Cento e vinte', 'Cinco mil'], reference: 'Atos 2:41', explanation: 'Naquele dia agregaram-se quase três mil almas.' },
  { prompt: 'O que Deus fez chover do céu para alimentar Israel no deserto?', correct: 'Maná', distractors: ['Codornizes apenas', 'Pão de cevada', 'Mel e leite'], reference: 'Êxodo 16:15', explanation: 'Os filhos de Israel chamaram o alimento de maná, sem saber o que era.' },
  { prompt: 'O que Moisés levantou no deserto para que os picados pelas serpentes vivessem?', correct: 'Uma serpente de bronze', distractors: ['Uma vara de amendoeira', 'Um cordeiro', 'Uma pedra'], reference: 'Números 21:9', explanation: 'Quem olhava para a serpente de bronze ficava vivo.' },
  { prompt: 'Qual profeta foi contratado para amaldiçoar Israel, mas acabou abençoando?', correct: 'Balaão', distractors: ['Balaque', 'Micaías', 'Hananias'], reference: 'Números 23:11', explanation: 'Balaque reclamou: Balaão abençoou Israel em vez de amaldiçoar.' },
  { prompt: 'Quem escondeu os espias de Josué em Jericó?', correct: 'Raabe', distractors: ['Débora', 'Jael', 'Miriã'], reference: 'Josué 2:4', explanation: 'Raabe tomou os dois homens e os escondeu no telhado.' },
  { prompt: 'Com quantos homens Gideão venceu os midianitas?', correct: 'Trezentos', distractors: ['Três mil', 'Dez mil', 'Setecentos'], reference: 'Juízes 7:7', explanation: 'Com os trezentos que lamberam a água, Deus livrou Israel.' },
  { prompt: 'Quem era a juíza e profetisa que julgava Israel debaixo de uma palmeira?', correct: 'Débora', distractors: ['Jael', 'Ana', 'Hulda'], reference: 'Juízes 4:4', explanation: 'Débora julgava Israel naquele tempo.' },
  { prompt: 'Quem construiu o primeiro templo em Jerusalém?', correct: 'Salomão', distractors: ['Davi', 'Roboão', 'Ezequias'], reference: '1 Reis 6:1', explanation: 'Salomão começou a edificar a casa do Senhor no quarto ano do seu reinado.' },
  { prompt: 'Qual rei achou o livro da Lei durante a reforma do templo?', correct: 'Josias', distractors: ['Ezequias', 'Manassés', 'Joás'], reference: '2 Reis 22:8', explanation: 'O sacerdote Hilquias achou o livro da Lei na casa do Senhor.' },
  { prompt: 'Quem liderou a reconstrução dos muros de Jerusalém?', correct: 'Neemias', distractors: ['Esdras', 'Zorobabel', 'Ageu'], reference: 'Neemias 2:17', explanation: 'Neemias chamou o povo a reedificar os muros para não ficarem em opróbrio.' },
  { prompt: 'De qual terra era Jó?', correct: 'Uz', distractors: ['Edom', 'Moabe', 'Midiã'], reference: 'Jó 1:1', explanation: 'Havia um homem na terra de Uz, chamado Jó.' },
  { prompt: 'Qual é o salmo mais longo da Bíblia?', correct: 'Salmo 119', distractors: ['Salmo 78', 'Salmo 150', 'Salmo 23'], reference: 'Salmos 119:105', explanation: 'O Salmo 119, sobre a Palavra de Deus, tem 176 versículos.' },
  { prompt: 'Quem profetizou que o Salvador nasceria em Belém?', correct: 'Miquéias', distractors: ['Isaías', 'Jeremias', 'Zacarias'], reference: 'Miquéias 5:2', explanation: '“De ti, Belém Efrata, sairá aquele que há de reinar em Israel.”' },
  { prompt: 'Qual profeta foi lançado numa cisterna por anunciar a palavra de Deus?', correct: 'Jeremias', distractors: ['Ezequiel', 'Daniel', 'Amós'], reference: 'Jeremias 38:6', explanation: 'Jeremias foi descido com cordas à cisterna de Malquias.' },
  { prompt: 'Quem viu um vale de ossos secos voltarem à vida?', correct: 'Ezequiel', distractors: ['Isaías', 'Daniel', 'Zacarias'], reference: 'Ezequiel 37:10', explanation: 'O Espírito entrou nos ossos, e eles viveram como um exército grande.' },
  { prompt: 'Quais amigos de Daniel foram lançados na fornalha de fogo?', correct: 'Sadraque, Mesaque e Abede-Nego', distractors: ['Eldade, Medade e Hur', 'Nadabe, Abiú e Eleazar', 'Core, Datã e Abirão'], reference: 'Daniel 3:23', explanation: 'Os três caíram atados dentro da fornalha ardente e saíram sem dano.' },
  { prompt: 'Segundo a abertura da carta, quem escreveu a carta aos Romanos?', correct: 'Paulo', distractors: ['Pedro', 'Tiago', 'Apolo'], reference: 'Romanos 1:1', explanation: '“Paulo, servo de Jesus Cristo, chamado para apóstolo...”' },
  { prompt: 'Em qual cidade Paulo pregou no Areópago sobre o “Deus desconhecido”?', correct: 'Atenas', distractors: ['Corinto', 'Tessalônica', 'Antioquia'], reference: 'Atos 17:22', explanation: 'Paulo, no meio do Areópago, anunciou o Deus que os atenienses adoravam sem conhecer.' },
  { prompt: 'Qual era o ofício de Paulo, que ele exercia com Priscila e Áquila?', correct: 'Fazer tendas', distractors: ['Pescar', 'Trabalhar com couro de animais apenas', 'Ser escriba'], reference: 'Atos 18:3', explanation: 'Paulo ficou com eles e trabalhava, pois eram do mesmo ofício: faziam tendas.' },
  { prompt: 'Em qual ilha Paulo naufragou a caminho de Roma?', correct: 'Malta', distractors: ['Creta', 'Chipre', 'Sicília'], reference: 'Atos 28:1', explanation: 'Depois de salvos, souberam que a ilha se chamava Malta.' },
  { prompt: 'Quem era o rei que mandou matar os meninos de Belém?', correct: 'Herodes', distractors: ['Pilatos', 'César Augusto', 'Arquelau'], reference: 'Mateus 2:16', explanation: 'Herodes, vendo que fora iludido pelos magos, mandou matar os meninos de Belém.' },
  { prompt: 'Qual fariseu foi falar com Jesus durante a noite?', correct: 'Nicodemos', distractors: ['Gamaliel', 'José de Arimateia', 'Simão, o fariseu'], reference: 'João 3:2', explanation: 'Nicodemos foi ter com Jesus de noite e ouviu sobre nascer de novo.' },
];

const FACTS_AVANCADO: CuratedFact[] = [
  { prompt: 'Qual carta do Novo Testamento não nomeia o autor na abertura, gerando debate sobre a autoria?', correct: 'Hebreus', distractors: ['Romanos', 'Tiago', '1 Pedro'], reference: 'Hebreus 1:1', explanation: 'Hebreus começa direto: “Havendo Deus falado muitas vezes...”, sem saudação com nome.' },
  { prompt: 'Quem era o rei-sacerdote de Salém que abençoou Abraão?', correct: 'Melquisedeque', distractors: ['Abimeleque', 'Jetro', 'Anrão'], reference: 'Gênesis 14:18', explanation: 'Melquisedeque, rei de Salém e sacerdote do Deus Altíssimo, trouxe pão e vinho.' },
  { prompt: 'Segundo Romanos 3, como o homem é justificado diante de Deus?', correct: 'Pela fé, sem as obras da Lei', distractors: ['Pelas obras da Lei', 'Pela circuncisão', 'Pelos sacrifícios do templo'], reference: 'Romanos 3:28', explanation: '“Concluímos que o homem é justificado pela fé, sem as obras da lei.”' },
  { prompt: 'Em Efésios 2, Paulo diz que a salvação é pela graça, mediante o quê?', correct: 'A fé', distractors: ['As obras', 'O batismo apenas', 'A descendência de Abraão'], reference: 'Efésios 2:8', explanation: '“Pela graça sois salvos, mediante a fé; e isto não vem de vós, é dom de Deus.”' },
  { prompt: 'Qual hino cristológico descreve Cristo esvaziando-se e assumindo forma de servo?', correct: 'Filipenses 2:6-11', distractors: ['Colossenses 1:15-20', 'João 1:1-14', 'Hebreus 1:1-4'], reference: 'Filipenses 2:7', explanation: 'Cristo “aniquilou-se a si mesmo, tomando a forma de servo”.' },
  { prompt: 'Em Colossenses 1, Cristo é chamado de imagem de quem?', correct: 'Do Deus invisível', distractors: ['De Adão', 'Do anjo do Senhor', 'Da Lei'], reference: 'Colossenses 1:15', explanation: '“Ele é a imagem do Deus invisível, o primogênito de toda a criação.”' },
  { prompt: 'Qual passagem de 1 Tessalonicenses trata da vinda do Senhor e dos mortos em Cristo?', correct: '1 Tessalonicenses 4:13-18', distractors: ['1 Tessalonicenses 1:9-10', '1 Tessalonicenses 5:1-3', '1 Tessalonicenses 2:13-16'], reference: '1 Tessalonicenses 4:16', explanation: 'O Senhor descerá do céu, e os mortos em Cristo ressuscitarão primeiro.' },
  { prompt: 'Segundo 1 Timóteo 2, quantos mediadores há entre Deus e os homens?', correct: 'Um só: Jesus Cristo', distractors: ['Dois: Moisés e Jesus', 'Os sacerdotes levíticos', 'Nenhum é necessário'], reference: '1 Timóteo 2:5', explanation: '“Há um só Deus, e um só mediador entre Deus e os homens, Jesus Cristo.”' },
  { prompt: 'Qual carta afirma que a fé sem obras é morta?', correct: 'Tiago', distractors: ['Romanos', 'Gálatas', 'Hebreus'], reference: 'Tiago 2:26', explanation: '“Assim como o corpo sem espírito é morto, também a fé sem obras é morta.”' },
  { prompt: 'Em 1 Pedro 2, os crentes são chamados de quê?', correct: 'Sacerdócio real e nação santa', distractors: ['Servos da Lei', 'Filhos de Abraão apenas', 'Guardiões do templo'], reference: '1 Pedro 2:9', explanation: '“Vós sois a geração eleita, o sacerdócio real, a nação santa.”' },
  { prompt: 'Qual carta curta menciona a disputa do arcanjo Miguel pelo corpo de Moisés?', correct: 'Judas', distractors: ['2 Pedro', 'Filemom', '3 João'], reference: 'Judas 1:9', explanation: 'Miguel não ousou pronunciar juízo de maldição, mas disse: “O Senhor te repreenda.”' },
  { prompt: 'No início do Evangelho de João, o Verbo (Logos) estava com quem e era quem?', correct: 'Estava com Deus e era Deus', distractors: ['Estava com os anjos e era um anjo', 'Estava com Moisés e era a Lei', 'Estava com João e era profeta'], reference: 'João 1:1', explanation: '“No princípio era o Verbo, e o Verbo estava com Deus, e o Verbo era Deus.”' },
  { prompt: 'Qual “Eu sou” de Jesus aparece no capítulo 6 de João?', correct: 'Eu sou o pão da vida', distractors: ['Eu sou a videira verdadeira', 'Eu sou o bom pastor', 'Eu sou a porta'], reference: 'João 6:35', explanation: 'Depois da multiplicação dos pães, Jesus se declara o pão da vida.' },
  { prompt: 'Em qual concílio os apóstolos decidiram não impor a circuncisão aos gentios convertidos?', correct: 'Concílio de Jerusalém (Atos 15)', distractors: ['Concílio de Antioquia', 'Reunião em Éfeso', 'Sínodo de Cesareia'], reference: 'Atos 15:28', explanation: 'Pareceu bem ao Espírito Santo e aos apóstolos não impor outro encargo além do necessário.' },
  { prompt: 'Qual deusa era adorada em Éfeso, cujo culto provocou um tumulto contra Paulo?', correct: 'Ártemis (Diana)', distractors: ['Atena', 'Afrodite', 'Ísis'], reference: 'Atos 19:28', explanation: 'A multidão gritava: “Grande é a Diana dos efésios!”' },
  { prompt: 'Qual capítulo de Isaías descreve o Servo sofredor ferido pelas nossas transgressões?', correct: 'Isaías 53', distractors: ['Isaías 40', 'Isaías 61', 'Isaías 9'], reference: 'Isaías 53:5', explanation: '“Ele foi ferido por causa das nossas transgressões.”' },
  { prompt: 'Quantas semanas foram determinadas sobre o povo de Daniel na profecia de Daniel 9?', correct: 'Setenta semanas', distractors: ['Sete semanas', 'Quarenta semanas', 'Mil e duzentos dias'], reference: 'Daniel 9:24', explanation: '“Setenta semanas estão determinadas sobre o teu povo e sobre a tua santa cidade.”' },
  { prompt: 'Em qual profeta Deus promete dar um coração novo e um espírito novo?', correct: 'Ezequiel', distractors: ['Jeremias', 'Isaías', 'Oseias'], reference: 'Ezequiel 36:26', explanation: '“Dar-vos-ei um coração novo e porei dentro de vós um espírito novo.”' },
  { prompt: 'Qual profeta anunciou a nova aliança, com a Lei escrita no coração?', correct: 'Jeremias', distractors: ['Ezequiel', 'Zacarias', 'Malaquias'], reference: 'Jeremias 31:33', explanation: '“Porei a minha lei no seu interior e a escreverei no seu coração.”' },
  { prompt: 'Qual salmo começa com “Deus meu, Deus meu, por que me desamparaste?”', correct: 'Salmo 22', distractors: ['Salmo 69', 'Salmo 88', 'Salmo 42'], reference: 'Salmos 22:1', explanation: 'As palavras do Salmo 22 foram citadas por Jesus na cruz.' },
  { prompt: 'Qual salmo diz: “Disse o Senhor ao meu Senhor: assenta-te à minha direita”?', correct: 'Salmo 110', distractors: ['Salmo 2', 'Salmo 45', 'Salmo 72'], reference: 'Salmos 110:1', explanation: 'Jesus usou o Salmo 110 para mostrar que o Messias é maior que Davi.' },
  { prompt: 'Segundo Provérbios 1, qual é o princípio do conhecimento?', correct: 'O temor do Senhor', distractors: ['A experiência dos anos', 'A leitura da Lei apenas', 'O conselho dos sábios'], reference: 'Provérbios 1:7', explanation: '“O temor do Senhor é o princípio do conhecimento.”' },
  { prompt: 'Qual é a palavra-chave de Eclesiastes para a vida debaixo do sol?', correct: 'Vaidade', distractors: ['Glória', 'Descanso', 'Vitória'], reference: 'Eclesiastes 1:2', explanation: '“Vaidade de vaidades, diz o pregador, tudo é vaidade.”' },
  { prompt: 'Quem declarou: “Eu sei que o meu Redentor vive”?', correct: 'Jó', distractors: ['Davi', 'Isaías', 'Jeremias'], reference: 'Jó 19:25', explanation: 'No meio do sofrimento, Jó confessou a esperança no Redentor vivo.' },
  { prompt: 'Qual versículo de Gênesis é chamado de primeira promessa do evangelho (protoevangelho)?', correct: 'Gênesis 3:15', distractors: ['Gênesis 12:3', 'Gênesis 15:6', 'Gênesis 49:10'], reference: 'Gênesis 3:15', explanation: 'A semente da mulher ferirá a cabeça da serpente.' },
  { prompt: 'Com que nome Deus se revelou a Moisés na sarça ardente?', correct: 'EU SOU O QUE SOU', distractors: ['Deus Todo-Poderoso apenas', 'Senhor dos Exércitos', 'Deus de Abraão somente'], reference: 'Êxodo 3:14', explanation: '“EU SOU O QUE SOU... EU SOU me enviou a vós.”' },
  { prompt: 'Qual é a confissão central de Deuteronômio 6 (o Shemá)?', correct: 'O Senhor, nosso Deus, é o único Senhor', distractors: ['O Senhor é o meu pastor', 'Santo, santo, santo', 'O Senhor é a minha luz'], reference: 'Deuteronômio 6:4', explanation: '“Ouve, Israel, o Senhor nosso Deus é o único Senhor.”' },
  { prompt: 'Em 1 Coríntios 15, Cristo ressuscitado é chamado de quê em relação aos que dormem?', correct: 'Primícias', distractors: ['Último Adão apenas', 'Primogênito dos mortos somente em Colossenses', 'Cordeiro pascal'], reference: '1 Coríntios 15:20', explanation: '“Cristo ressuscitou dentre os mortos e foi feito as primícias dos que dormem.”' },
  { prompt: 'Segundo 2 Coríntios 5, quem está em Cristo é o quê?', correct: 'Nova criatura', distractors: ['Servo da Lei', 'Filho de Abraão por nascimento', 'Sacerdote levítico'], reference: '2 Coríntios 5:17', explanation: '“Se alguém está em Cristo, nova criatura é.”' },
  { prompt: 'Em Hebreus 1, o Filho é chamado de resplendor de quê?', correct: 'Da glória de Deus', distractors: ['Do templo', 'Da Lei', 'Dos anjos'], reference: 'Hebreus 1:3', explanation: '“O qual, sendo o resplendor da sua glória e a expressa imagem da sua pessoa...”' },
  { prompt: 'Qual título Jesus usa para si em Apocalipse 22, junto com “o primeiro e o último”?', correct: 'Alfa e Ômega', distractors: ['Leão de Judá', 'Estrela da manhã apenas', 'Filho do Homem somente'], reference: 'Apocalipse 22:13', explanation: '“Eu sou o Alfa e o Ômega, o princípio e o fim.”' },
  { prompt: 'Em Romanos 8, Paulo afirma que não há condenação para quem?', correct: 'Para os que estão em Cristo Jesus', distractors: ['Para os que cumprem a Lei', 'Para os descendentes de Abraão', 'Para os que nunca pecaram'], reference: 'Romanos 8:1', explanation: '“Portanto, agora nenhuma condenação há para os que estão em Cristo Jesus.”' },
  { prompt: 'Qual apóstolo escreveu a carta que trata da justificação pela fé usando Abraão e Davi como exemplos?', correct: 'Paulo, em Romanos 4', distractors: ['Tiago, em Tiago 2', 'Pedro, em 1 Pedro 1', 'João, em 1 João 3'], reference: 'Romanos 4:3', explanation: '“Abraão creu em Deus, e isso lhe foi imputado como justiça.”' },
  { prompt: 'Em Gálatas 2, Paulo diz que já não vive ele, mas quem vive nele?', correct: 'Cristo', distractors: ['A Lei', 'O Espírito apenas como força', 'Abraão'], reference: 'Gálatas 2:20', explanation: '“Já estou crucificado com Cristo; e vivo, não mais eu, mas Cristo vive em mim.”' },
  { prompt: 'Qual rei de Judá é elogiado por confiar no Senhor como nenhum outro antes ou depois dele?', correct: 'Ezequias', distractors: ['Josias', 'Asa', 'Uzias'], reference: '2 Reis 18:5', explanation: 'Ezequias confiou no Senhor, Deus de Israel, como nenhum rei de Judá.' },
  { prompt: 'Em qual livro está a bênção sacerdotal “O Senhor te abençoe e te guarde”?', correct: 'Números', distractors: ['Levítico', 'Deuteronômio', 'Salmos'], reference: 'Números 6:24', explanation: 'Deus ordenou a Arão e seus filhos abençoarem Israel com essas palavras.' },
];

const FACTS: Record<QuizLevel, CuratedFact[]> = {
  baixo: FACTS_BAIXO,
  medio: FACTS_MEDIO,
  avancado: FACTS_AVANCADO,
};

/**
 * Perguntas curadas para o índice da busca universal, SEM a resposta
 * correta nem as alternativas — buscar não pode entregar o gabarito.
 */
export interface QuizPerguntaCurada {
  level: QuizLevel;
  prompt: string;
  reference: string;
  explanation: string;
}

export const QUIZ_PERGUNTAS_CURADAS: QuizPerguntaCurada[] = (
  Object.entries(FACTS) as Array<[QuizLevel, CuratedFact[]]>
).flatMap(([level, fatos]) =>
  fatos.map((fato) => ({
    level,
    prompt: fato.prompt,
    reference: fato.reference,
    explanation: fato.explanation,
  })),
);

/* ------------------------------------------------------------------ */
/* Completar / identificar versículo (texto ARC real do Supabase)      */
/* ------------------------------------------------------------------ */

interface VerseSeed {
  bookId: string;
  chapter: number;
  verse: number;
  /** Palavra a esconder no completar (precisa existir no texto ARC). */
  blank: string;
  distractors: [string, string, string];
}

const VERSES_BAIXO: VerseSeed[] = [
  { bookId: 'gen', chapter: 1, verse: 1, blank: 'princípio', distractors: ['fim', 'meio', 'sonho'] },
  { bookId: 'sal', chapter: 23, verse: 1, blank: 'pastor', distractors: ['rei', 'amigo', 'guia'] },
  { bookId: 'joa', chapter: 3, verse: 16, blank: 'mundo', distractors: ['povo', 'templo', 'reino'] },
  { bookId: 'fil', chapter: 4, verse: 13, blank: 'posso', distractors: ['quero', 'devo', 'sei'] },
  { bookId: 'sal', chapter: 119, verse: 105, blank: 'lâmpada', distractors: ['espada', 'escada', 'porta'] },
  { bookId: 'pro', chapter: 3, verse: 5, blank: 'coração', distractors: ['pensamento', 'caminho', 'trabalho'] },
  { bookId: 'isa', chapter: 41, verse: 10, blank: 'temas', distractors: ['chores', 'corras', 'duvides'] },
  { bookId: 'mat', chapter: 11, verse: 28, blank: 'cansados', distractors: ['ricos', 'sábios', 'fortes'] },
  { bookId: 'joa', chapter: 14, verse: 6, blank: 'caminho', distractors: ['pastor', 'pão', 'cordeiro'] },
  { bookId: 'rom', chapter: 8, verse: 28, blank: 'bem', distractors: ['mal', 'acaso', 'silêncio'] },
  { bookId: 'gen', chapter: 1, verse: 27, blank: 'imagem', distractors: ['sombra', 'voz', 'casa'] },
  { bookId: 'exo', chapter: 20, verse: 12, blank: 'pai', distractors: ['rei', 'vizinho', 'irmão'] },
  { bookId: 'sal', chapter: 46, verse: 1, blank: 'refúgio', distractors: ['castelo', 'escudo', 'templo'] },
  { bookId: 'luc', chapter: 2, verse: 11, blank: 'Salvador', distractors: ['profeta', 'sacerdote', 'juiz'] },
  { bookId: 'mat', chapter: 5, verse: 9, blank: 'pacificadores', distractors: ['mansos', 'limpos', 'perseguidos'] },
  { bookId: '1jo', chapter: 4, verse: 8, blank: 'amor', distractors: ['luz', 'fogo', 'juiz'] },
  { bookId: 'heb', chapter: 11, verse: 1, blank: 'fé', distractors: ['esperança', 'oração', 'lei'] },
  { bookId: 'sal', chapter: 19, verse: 1, blank: 'céus', distractors: ['mares', 'montes', 'rios'] },
];

const VERSES_MEDIO: VerseSeed[] = [
  { bookId: 'rom', chapter: 3, verse: 23, blank: 'pecaram', distractors: ['caíram', 'dormiram', 'fugiram'] },
  { bookId: 'rom', chapter: 6, verse: 23, blank: 'salário', distractors: ['preço', 'fruto', 'caminho'] },
  { bookId: 'efe', chapter: 2, verse: 8, blank: 'graça', distractors: ['lei', 'força', 'fé'] },
  { bookId: 'gal', chapter: 5, verse: 22, blank: 'fruto', distractors: ['dom', 'sinal', 'fruto da carne'] },
  { bookId: 'mat', chapter: 6, verse: 33, blank: 'reino', distractors: ['templo', 'tesouro', 'descanso'] },
  { bookId: 'joa', chapter: 8, verse: 32, blank: 'verdade', distractors: ['lei', 'palavra', 'luz'] },
  { bookId: 'ato', chapter: 1, verse: 8, blank: 'poder', distractors: ['dons', 'sinais', 'autoridade'] },
  { bookId: '2ti', chapter: 3, verse: 16, blank: 'inspirada', distractors: ['escrita', 'guardada', 'revelada'] },
  { bookId: 'heb', chapter: 4, verse: 12, blank: 'viva', distractors: ['santa', 'eterna', 'pura'] },
  { bookId: '1co', chapter: 13, verse: 13, blank: 'amor', distractors: ['fé', 'esperança', 'graça'] },
  { bookId: 'sal', chapter: 51, verse: 10, blank: 'coração', distractors: ['espírito', 'caminho', 'nome'] },
  { bookId: 'isa', chapter: 53, verse: 5, blank: 'ferido', distractors: ['rejeitado', 'açoitado', 'coroado'] },
  { bookId: 'jer', chapter: 29, verse: 11, blank: 'paz', distractors: ['guerra', 'juízo', 'silêncio'] },
  { bookId: 'miq', chapter: 6, verse: 8, blank: 'justiça', distractors: ['sacrifício', 'oração', 'oferta'] },
  { bookId: 'rom', chapter: 12, verse: 2, blank: 'mente', distractors: ['alma', 'força', 'vontade'] },
  { bookId: 'col', chapter: 3, verse: 23, blank: 'coração', distractors: ['força', 'temor', 'alegria'] },
  { bookId: '1pe', chapter: 5, verse: 7, blank: 'ansiedade', distractors: ['tristeza', 'fraqueza', 'culpa'] },
  { bookId: 'tia', chapter: 2, verse: 26, blank: 'morta', distractors: ['fraca', 'vazia', 'oculta'] },
  { bookId: 'apo', chapter: 3, verse: 20, blank: 'porta', distractors: ['janela', 'mesa', 'cidade'] },
  { bookId: 'jos', chapter: 1, verse: 9, blank: 'corajoso', distractors: ['paciente', 'sábio', 'humilde'] },
];

const VERSES_AVANCADO: VerseSeed[] = [
  { bookId: 'gen', chapter: 3, verse: 15, blank: 'semente', distractors: ['descendência', 'palavra', 'aliança'] },
  { bookId: 'exo', chapter: 3, verse: 14, blank: 'SOU', distractors: ['SEREI', 'ESTOU', 'FALO'] },
  { bookId: 'deu', chapter: 6, verse: 4, blank: 'Ouve', distractors: ['Guarda', 'Lembra', 'Teme'] },
  { bookId: 'isa', chapter: 7, verse: 14, blank: 'virgem', distractors: ['mulher', 'serva', 'rainha'] },
  { bookId: 'jer', chapter: 31, verse: 33, blank: 'lei', distractors: ['palavra', 'aliança', 'glória'] },
  { bookId: 'eze', chapter: 36, verse: 26, blank: 'novo', distractors: ['puro', 'forte', 'santo'] },
  { bookId: 'dan', chapter: 9, verse: 24, blank: 'Setenta', distractors: ['Sete', 'Quarenta', 'Doze'] },
  { bookId: 'joa', chapter: 1, verse: 14, blank: 'carne', distractors: ['homem', 'servo', 'profeta'] },
  { bookId: 'joa', chapter: 6, verse: 35, blank: 'pão', distractors: ['maná', 'cordeiro', 'pastor'] },
  { bookId: 'rom', chapter: 1, verse: 17, blank: 'justo', distractors: ['sábio', 'servo', 'filho'] },
  { bookId: 'rom', chapter: 8, verse: 1, blank: 'condenação', distractors: ['acusação', 'separação', 'maldição'] },
  { bookId: '1co', chapter: 15, verse: 20, blank: 'primícias', distractors: ['primogênito', 'cordeiro', 'sinal'] },
  { bookId: '2co', chapter: 5, verse: 17, blank: 'criatura', distractors: ['pessoa', 'aliança', 'geração'] },
  { bookId: 'gal', chapter: 2, verse: 20, blank: 'crucificado', distractors: ['batizado', 'sepultado', 'ressuscitado'] },
  { bookId: 'fil', chapter: 2, verse: 7, blank: 'servo', distractors: ['homem', 'profeta', 'sacerdote'] },
  { bookId: 'col', chapter: 1, verse: 15, blank: 'imagem', distractors: ['glória', 'palavra', 'forma'] },
  { bookId: 'heb', chapter: 1, verse: 3, blank: 'resplendor', distractors: ['reflexo', 'sinal', 'testemunho'] },
  { bookId: 'tia', chapter: 1, verse: 5, blank: 'sabedoria', distractors: ['fé', 'paciência', 'graça'] },
  { bookId: '1pe', chapter: 2, verse: 9, blank: 'sacerdócio', distractors: ['reino', 'templo', 'povo'] },
  { bookId: 'apo', chapter: 22, verse: 13, blank: 'Alfa', distractors: ['Princípio', 'Cordeiro', 'Leão'] },
];

const VERSES: Record<QuizLevel, VerseSeed[]> = {
  baixo: VERSES_BAIXO,
  medio: VERSES_MEDIO,
  avancado: VERSES_AVANCADO,
};

/* ------------------------------------------------------------------ */
/* Geradores                                                           */
/* ------------------------------------------------------------------ */

type Generator = () => Promise<QuizQuestion | null>;

function factGenerator(level: QuizLevel, used: Set<string>): Generator {
  const pool = shuffle(FACTS[level]);
  let index = 0;
  return async () => {
    while (index < pool.length) {
      const fact = pool[index];
      index += 1;
      const id = `fato-${level}-${fact.reference}-${fact.prompt.slice(0, 24)}`;
      if (used.has(id)) continue;
      used.add(id);
      return makeQuestion({
        id,
        level,
        typeLabel: level === 'baixo' ? 'História bíblica' : level === 'medio' ? 'Conhecimento bíblico' : 'Contexto e doutrina',
        prompt: fact.prompt,
        correct: fact.correct,
        distractors: [...fact.distractors],
        reference: fact.reference,
        explanation: fact.explanation,
        sourceLabel: 'Fato bíblico conferido na referência indicada',
        usesStrongPt: false,
      });
    }
    return null;
  };
}

async function fetchVerseText(seed: VerseSeed): Promise<string | null> {
  try {
    const verse = await getBiblicalTextService().getVerse(
      seed.bookId,
      seed.chapter,
      seed.verse,
      'ARC',
    );
    return verse?.text?.trim() || null;
  } catch {
    return null;
  }
}

function blankOut(text: string, word: string): string | null {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`\\b${escaped}\\b`, 'i');
  if (!regex.test(text)) return null;
  return text.replace(regex, '______');
}

function completeVerseGenerator(level: QuizLevel, used: Set<string>): Generator {
  const pool = shuffle(VERSES[level]);
  let index = 0;
  return async () => {
    while (index < pool.length) {
      const seed = pool[index];
      index += 1;
      const reference = referenceLabel(seed.bookId, seed.chapter, seed.verse);
      const id = `completar-${level}-${reference}`;
      if (used.has(id)) continue;
      const text = await fetchVerseText(seed);
      if (!text) continue;
      const blanked = blankOut(text, seed.blank);
      if (!blanked) continue;
      used.add(id);
      const correct = text.match(
        new RegExp(`\\b${seed.blank.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i'),
      )?.[0] ?? seed.blank;
      return makeQuestion({
        id,
        level,
        typeLabel: 'Completar o versículo',
        prompt: `Complete o versículo de ${reference} (ARC): “${blanked}”`,
        correct,
        distractors: [...seed.distractors],
        reference,
        explanation: `O texto completo diz: “${text}”`,
        sourceLabel: 'Texto ARC real da base do Dalet',
        usesStrongPt: false,
      });
    }
    return null;
  };
}

function identifyReferenceGenerator(level: QuizLevel, used: Set<string>): Generator {
  const pool = shuffle(VERSES[level]);
  let index = 0;
  return async () => {
    while (index < pool.length) {
      const seed = pool[index];
      index += 1;
      const reference = referenceLabel(seed.bookId, seed.chapter, seed.verse);
      const id = `referencia-${level}-${reference}`;
      if (used.has(id)) continue;
      const text = await fetchVerseText(seed);
      if (!text) continue;
      const others = sample(
        VERSES[level].filter(
          (s) => referenceLabel(s.bookId, s.chapter, s.verse) !== reference,
        ),
        3,
      ).map((s) => referenceLabel(s.bookId, s.chapter, s.verse));
      if (others.length < 3) continue;
      used.add(id);
      return makeQuestion({
        id,
        level,
        typeLabel: level === 'avancado' ? 'Referência exata' : 'Onde está escrito?',
        prompt: `Onde está escrito: “${text}”`,
        correct: reference,
        distractors: others,
        reference,
        explanation: `Esse é o texto de ${reference} na ARC.`,
        sourceLabel: 'Texto ARC real da base do Dalet',
        usesStrongPt: false,
      });
    }
    return null;
  };
}

const FAMOUS_BOOK_IDS = [
  'gen', 'exo', 'sal', 'pro', 'isa', 'dan', 'jon', 'mat', 'mar', 'luc',
  'joa', 'ato', 'rom', 'heb', 'tia', 'apo',
];

function bookGenerator(level: QuizLevel, used: Set<string>): Generator {
  return async () => {
    for (let attempt = 0; attempt < 24; attempt += 1) {
      const book =
        level === 'baixo'
          ? bookById(pick(FAMOUS_BOOK_IDS))
          : pick(BIBLICAL_BOOKS);
      const kind =
        level === 'baixo'
          ? pick(['testamento', 'testamento', 'vizinho'] as const)
          : level === 'medio'
            ? pick(['testamento', 'categoria', 'capitulos', 'vizinho'] as const)
            : pick(['categoria', 'capitulos', 'vizinho', 'ordem'] as const);
      const id = `livro-${level}-${kind}-${book.id}`;
      if (used.has(id)) continue;

      let question: QuizQuestion | null = null;
      if (kind === 'testamento') {
        const correct = book.testament === 'AT' ? 'Antigo Testamento' : 'Novo Testamento';
        question = makeQuestion({
          id, level,
          typeLabel: 'Livros da Bíblia',
          prompt: `O livro de ${book.name} fica em qual parte da Bíblia?`,
          correct,
          distractors: [
            book.testament === 'AT' ? 'Novo Testamento' : 'Antigo Testamento',
            'Nos livros apócrifos',
            'Entre os dois testamentos, como apêndice',
          ],
          reference: `${book.name} 1:1`,
          explanation: `${book.name} é o livro nº ${book.order} da Bíblia, no ${correct}.`,
          sourceLabel: 'Catálogo dos 66 livros do Dalet',
          usesStrongPt: false,
        });
      } else if (kind === 'categoria') {
        const others = sample(
          [...new Set(BIBLICAL_BOOKS.map((b) => b.category))].filter(
            (c) => c !== book.category,
          ),
          3,
        );
        if (others.length < 3) continue;
        question = makeQuestion({
          id, level,
          typeLabel: 'Livros da Bíblia',
          prompt: `A qual grupo de livros pertence ${book.name}?`,
          correct: book.category,
          distractors: others,
          reference: `${book.name} 1:1`,
          explanation: `${book.name} faz parte do grupo ${book.category}, no ${book.testament === 'AT' ? 'Antigo' : 'Novo'} Testamento.`,
          sourceLabel: 'Catálogo dos 66 livros do Dalet',
          usesStrongPt: false,
        });
      } else if (kind === 'capitulos') {
        const offsets = shuffle([-12, -7, -4, -2, 2, 3, 5, 9, 15])
          .map((o) => book.chapters + o)
          .filter((n) => n > 0 && n !== book.chapters);
        const distractors = [...new Set(offsets)].slice(0, 3).map(String);
        if (distractors.length < 3) continue;
        question = makeQuestion({
          id, level,
          typeLabel: 'Livros da Bíblia',
          prompt: `Quantos capítulos tem o livro de ${book.name}?`,
          correct: String(book.chapters),
          distractors,
          reference: `${book.name} ${book.chapters}:1`,
          explanation: `${book.name} tem ${book.chapters} ${book.chapters === 1 ? 'capítulo' : 'capítulos'}.`,
          sourceLabel: 'Catálogo dos 66 livros do Dalet',
          usesStrongPt: false,
        });
      } else if (kind === 'vizinho') {
        const after = Math.random() < 0.5;
        const neighbor = BIBLICAL_BOOKS.find(
          (b) => b.order === book.order + (after ? 1 : -1),
        );
        if (!neighbor) continue;
        const others = sample(
          BIBLICAL_BOOKS.filter(
            (b) => b.id !== book.id && b.id !== neighbor.id,
          ),
          3,
        ).map((b) => b.name);
        question = makeQuestion({
          id, level,
          typeLabel: 'Ordem dos livros',
          prompt: after
            ? `Qual livro vem logo depois de ${book.name} na Bíblia?`
            : `Qual livro vem logo antes de ${book.name} na Bíblia?`,
          correct: neighbor.name,
          distractors: others,
          reference: `${neighbor.name} 1:1`,
          explanation: `Na ordem da Bíblia, ${neighbor.name} vem ${after ? 'depois' : 'antes'} de ${book.name}.`,
          sourceLabel: 'Catálogo dos 66 livros do Dalet',
          usesStrongPt: false,
        });
      } else {
        const offsets = shuffle([-9, -5, -3, 3, 4, 7, 11])
          .map((o) => book.order + o)
          .filter((n) => n >= 1 && n <= 66 && n !== book.order);
        const distractors = [...new Set(offsets)].slice(0, 3).map((n) => `${n}º livro`);
        if (distractors.length < 3) continue;
        question = makeQuestion({
          id, level,
          typeLabel: 'Ordem dos livros',
          prompt: `Na ordem dos 66 livros, ${book.name} é o...`,
          correct: `${book.order}º livro`,
          distractors,
          reference: `${book.name} 1:1`,
          explanation: `${book.name} é o ${book.order}º livro da Bíblia (${book.testament === 'AT' ? 'Antigo' : 'Novo'} Testamento).`,
          sourceLabel: 'Catálogo dos 66 livros do Dalet',
          usesStrongPt: false,
        });
      }

      if (question) {
        used.add(id);
        return question;
      }
    }
    return null;
  };
}

/* Avançado: significado no original em português (Strong PT) */
function strongMeaningGenerator(used: Set<string>): Generator {
  let wordsPromise: Promise<DiscoverWord[]> | null = null;
  const pool: DiscoverWord[] = [];
  return async () => {
    if (!wordsPromise) {
      wordsPromise = fetchFeaturedDiscoverWords()
        .then((words) => {
          pool.push(...shuffle(words));
          return words;
        })
        .catch(() => []);
    }
    const words = await wordsPromise;
    while (pool.length > 0) {
      const word = pool.shift() as DiscoverWord;
      const id = `strong-significado-${word.code}`;
      if (used.has(id)) continue;
      const others = sample(
        words.filter(
          (w) => w.code !== word.code && w.shortDefinitionPt !== word.shortDefinitionPt,
        ),
        3,
      );
      if (others.length < 3) continue;
      used.add(id);
      const language = word.language === 'hebrew' ? 'hebraico' : 'grego';
      return makeQuestion({
        id,
        level: 'avancado',
        typeLabel: 'Palavra no original',
        prompt: `No ${language}, a palavra ${word.originalWord} (${word.transliteration}, Strong ${word.code}) significa, em português:`,
        correct: word.shortDefinitionPt,
        distractors: others.map((w) => w.shortDefinitionPt),
        reference: 'João 1:1',
        explanation: `A ficha ${word.code} da base Strong em português traz: “${word.definitionPt}”${word.occurrencesCount !== null ? ` São ${word.occurrencesCount.toLocaleString('pt-BR')} ocorrências no interlinear.` : ''}`,
        sourceLabel: 'Base Strong em português do Dalet',
        usesStrongPt: true,
      });
    }
    return null;
  };
}

/* Avançado: qual palavra ocorre mais (contagens reais do interlinear) */
function strongOccurrencesGenerator(used: Set<string>): Generator {
  let done = false;
  return async () => {
    if (done) return null;
    done = true;
    try {
      const words = (await fetchFeaturedDiscoverWords()).filter(
        (w) => w.occurrencesCount !== null,
      );
      if (words.length < 4) return null;
      const options = sample(words, 4);
      const correct = [...options].sort(
        (a, b) => (b.occurrencesCount ?? 0) - (a.occurrencesCount ?? 0),
      )[0];
      const id = `strong-ocorrencias-${options.map((w) => w.code).sort().join('-')}`;
      if (used.has(id)) return null;
      used.add(id);
      const label = (w: DiscoverWord) =>
        `${w.originalWord} (${w.transliteration}) — ${w.shortDefinitionPt}`;
      return makeQuestion({
        id,
        level: 'avancado',
        typeLabel: 'Palavra no original',
        prompt: 'Qual destas palavras aparece mais vezes no texto original da Bíblia?',
        correct: label(correct),
        distractors: options.filter((w) => w.code !== correct.code).map(label),
        reference: 'João 1:1',
        explanation: `${correct.originalWord} (${correct.code}) tem ${(correct.occurrencesCount ?? 0).toLocaleString('pt-BR')} ocorrências contadas no interlinear do Dalet, mais que as outras opções.`,
        sourceLabel: 'Contagens reais do interlinear do Dalet',
        usesStrongPt: true,
      });
    } catch {
      return null;
    }
  };
}

/* Avançado: passagem ligada por referência cruzada real */
const CROSS_REF_SEEDS: Array<{ bookId: string; chapter: number; verse: number }> = [
  { bookId: 'gen', chapter: 1, verse: 1 },
  { bookId: 'joa', chapter: 1, verse: 1 },
  { bookId: 'sal', chapter: 23, verse: 1 },
  { bookId: 'rom', chapter: 8, verse: 28 },
  { bookId: 'isa', chapter: 53, verse: 5 },
  { bookId: 'mat', chapter: 5, verse: 3 },
  { bookId: 'heb', chapter: 11, verse: 1 },
  { bookId: 'apo', chapter: 22, verse: 13 },
];

function crossReferenceGenerator(used: Set<string>): Generator {
  const pool = shuffle(CROSS_REF_SEEDS);
  let index = 0;
  return async () => {
    while (index < pool.length) {
      const seed = pool[index];
      index += 1;
      const reference = referenceLabel(seed.bookId, seed.chapter, seed.verse);
      const id = `ref-cruzada-${reference}`;
      if (used.has(id)) continue;
      try {
        const result = await fetchCrossReferencesForVerse(
          seed.bookId,
          seed.chapter,
          seed.verse,
          20,
          0,
        );
        const top = result.items.slice(0, 8);
        if (top.length === 0) continue;
        const correctItem = pick(top);
        const correctLabel = `${correctItem.bookName} ${correctItem.chapter}:${correctItem.verseStart}`;
        const knownLabels = new Set(
          result.items.map(
            (item) => `${item.bookName} ${item.chapter}:${item.verseStart}`,
          ),
        );
        const distractors: string[] = [];
        for (let attempt = 0; attempt < 40 && distractors.length < 3; attempt += 1) {
          const book = pick(BIBLICAL_BOOKS);
          const chapter = 1 + Math.floor(Math.random() * book.chapters);
          const verse = 1 + Math.floor(Math.random() * 20);
          const label = `${book.name} ${chapter}:${verse}`;
          if (!knownLabels.has(label) && !distractors.includes(label)) {
            distractors.push(label);
          }
        }
        if (distractors.length < 3) continue;
        used.add(id);
        return makeQuestion({
          id,
          level: 'avancado',
          typeLabel: 'Passagens ligadas',
          prompt: `Qual destas passagens está entre as mais ligadas a ${reference} nas referências cruzadas?`,
          correct: correctLabel,
          distractors,
          reference,
          explanation: `${correctLabel} aparece entre as referências cruzadas mais votadas de ${reference} (${correctItem.votes.toLocaleString('pt-BR')} votos). ${CROSS_REFERENCES_ATTRIBUTION}`,
          sourceLabel: 'Referências cruzadas reais do Dalet',
          usesStrongPt: false,
        });
      } catch {
        continue;
      }
    }
    return null;
  };
}

/* ------------------------------------------------------------------ */
/* Rodada                                                              */
/* ------------------------------------------------------------------ */

/**
 * Gera uma rodada nova: sorteia os tipos de pergunta, sem repetir
 * pergunta dentro da rodada e com alternativas embaralhadas. Se a rede
 * falhar, os tipos que dependem do Supabase são pulados e a rodada se
 * completa com fatos e livros — nunca com conteúdo inventado.
 */
export async function generateQuizRound(
  level: QuizLevel,
  count: number = QUIZ_QUESTIONS_PER_ROUND,
): Promise<QuizQuestion[]> {
  const used = new Set<string>();
  const generators: Generator[] =
    level === 'avancado'
      ? [
          factGenerator(level, used),
          completeVerseGenerator(level, used),
          identifyReferenceGenerator(level, used),
          bookGenerator(level, used),
          strongMeaningGenerator(used),
          strongOccurrencesGenerator(used),
          crossReferenceGenerator(used),
        ]
      : [
          factGenerator(level, used),
          completeVerseGenerator(level, used),
          identifyReferenceGenerator(level, used),
          bookGenerator(level, used),
        ];

  const questions: QuizQuestion[] = [];
  // Rodízio sorteado entre os tipos, para a rodada vir variada.
  let order = shuffle(generators);
  let guard = 0;
  while (questions.length < count && guard < count * 12) {
    guard += 1;
    if (order.length === 0) order = shuffle(generators);
    const generator = order.shift() as Generator;
    const question = await generator().catch(() => null);
    if (question && !questions.some((q) => q.id === question.id)) {
      questions.push(question);
    }
  }

  // Rede de segurança: completa com fatos/livros se algum tipo falhar.
  if (questions.length < count) {
    const fallback = factGenerator(level, used);
    while (questions.length < count) {
      const question = await fallback();
      if (!question) break;
      questions.push(question);
    }
  }

  return shuffle(questions).slice(0, count);
}

/** Quantidade de tipos de pergunta por nível (para relatórios/testes). */
export const QUIZ_TYPE_COUNT: Record<QuizLevel, number> = {
  baixo: 4,
  medio: 4,
  avancado: 7,
};
