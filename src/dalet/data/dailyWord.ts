/**
 * Palavra de hoje — lista curada do Dalet Estudos.
 * Temas e frases são redação própria do projeto; o texto do
 * versículo é buscado na base real (ARC) ao exibir.
 * Regra de Genildo (26 dez 2026): a imagem do dia é produzida
 * por IA no padrão visual do Dalet, conforme o tema do dia.
 * Não puxar imagem de domínio público desalinhada com as
 * imagens da aplicação. Tema ainda sem imagem própria mostra
 * só o gradiente da casa, até a imagem dele entrar em lote
 * aprovado — nunca uma imagem estranha ao padrão.
 * A escolha do dia segue o dia do mês (01 = primeiro tema), igual para todos.
 */
import imgPerdao from '../../assets/images/palavra-hoje/palavra-perdao-prodigo-v1.webp';
import imgCansaco from '../../assets/images/palavra-hoje/palavra-cansaco-v1.webp';
import imgDirecao from '../../assets/images/palavra-hoje/palavra-direcao-v1.webp';
import imgConfianca from '../../assets/images/palavra-hoje/palavra-confianca-v1.webp';
import imgCoragem from '../../assets/images/palavra-hoje/palavra-coragem-v1.webp';
import imgDescanso from '../../assets/images/palavra-hoje/palavra-descanso-v1.webp';
import imgProposito from '../../assets/images/palavra-hoje/palavra-proposito-v1.webp';
import imgForca from '../../assets/images/palavra-hoje/palavra-forca-v1.webp';
import imgRecomeco from '../../assets/images/palavra-hoje/palavra-recomeco-v1.webp';
import imgRefugio from '../../assets/images/palavra-hoje/palavra-refugio-v1.webp';
import imgPresenca from '../../assets/images/palavra-hoje/palavra-presenca-v1.webp';
import imgPrincipio from '../../assets/images/palavra-hoje/palavra-principio-v1.webp';
import imgPalavra from '../../assets/images/palavra-hoje/palavra-palavra-v1.webp';
import imgCriacao from '../../assets/images/palavra-hoje/palavra-criacao-v1.webp';
import imgFe from '../../assets/images/palavra-hoje/palavra-fe-v1.webp';
import imgGraca from '../../assets/images/palavra-hoje/palavra-graca-v1.webp';
import imgPaz from '../../assets/images/palavra-hoje/palavra-paz-v1.webp';
import imgAmor from '../../assets/images/palavra-hoje/palavra-amor-v1.webp';
import imgEsperanca from '../../assets/images/palavra-hoje/palavra-esperanca-v1.webp';
import imgSabedoria from '../../assets/images/palavra-hoje/palavra-sabedoria-v1.webp';
import imgChamado from '../../assets/images/palavra-hoje/palavra-chamado-v1.webp';
import imgTempestade from '../../assets/images/palavra-hoje/palavra-tempestade-v1.webp';
import imgHumildade from '../../assets/images/palavra-hoje/palavra-humildade-v1.webp';
import imgLei from '../../assets/images/palavra-hoje/palavra-lei-v1.webp';
import imgVitoria from '../../assets/images/palavra-hoje/palavra-vitoria-v1.webp';
import imgAlegria from '../../assets/images/palavra-hoje/palavra-alegria-v1.webp';
import imgOracao from '../../assets/images/palavra-hoje/palavra-oracao-v1.webp';
import imgJustica from '../../assets/images/palavra-hoje/palavra-justica-v1.webp';
import imgEternidade from '../../assets/images/palavra-hoje/palavra-eternidade-v1.webp';
import imgConsolo from '../../assets/images/palavra-hoje/palavra-consolo-v1.webp';
import imgVidaNova from '../../assets/images/palavra-hoje/palavra-vida-nova-v1.webp';

export interface DailyWordEntry {
  theme: string;
  phrase: string;
  /** Trecho da frase que recebe destaque visual. */
  highlight: string;
  bookId: string;
  chapter: number;
  verse: number;
  /** Imagem própria gerada para o tema, no padrão Dalet. */
  art?: { src: string; credit: string };
  gradient: string;
}

export const DAILY_WORDS: DailyWordEntry[] = [
  { theme: 'Cansaço', phrase: 'Deus renova quem já não tem forças.', highlight: 'renova', bookId: 'isa', chapter: 40, verse: 31, art: { src: imgCansaco, credit: 'Arte Dalet Estudos' }, gradient: 'linear-gradient(160deg,#3B2A5D,#7A2E4D)' },
  { theme: 'Direção', phrase: 'A Palavra acende luz no caminho.', highlight: 'luz', bookId: 'sal', chapter: 119, verse: 105, art: { src: imgDirecao, credit: 'Arte Dalet Estudos' }, gradient: 'linear-gradient(160deg,#0F3B4C,#1A524F)' },
  { theme: 'Confiança', phrase: 'Confia de coração inteiro, não pela metade.', highlight: 'coração inteiro', bookId: 'pro', chapter: 3, verse: 5, art: { src: imgConfianca, credit: 'Arte Dalet Estudos' }, gradient: 'linear-gradient(160deg,#1A3A4F,#224B79)' },
  { theme: 'Coragem', phrase: 'Coragem não é ausência de medo: é companhia.', highlight: 'companhia', bookId: 'jos', chapter: 1, verse: 9, art: { src: imgCoragem, credit: 'Arte Dalet Estudos' }, gradient: 'linear-gradient(160deg,#4A1F1F,#7A2E2E)' },
  { theme: 'Descanso', phrase: 'Quem tem Pastor não vive em falta.', highlight: 'Pastor', bookId: 'sal', chapter: 23, verse: 1, art: { src: imgDescanso, credit: 'Arte Dalet Estudos' }, gradient: 'linear-gradient(160deg,#1A524F,#3E6B35)' },
  { theme: 'Propósito', phrase: 'Até o que dói pode cooperar para o bem.', highlight: 'cooperar para o bem', bookId: 'rom', chapter: 8, verse: 28, art: { src: imgProposito, credit: 'Arte Dalet Estudos' }, gradient: 'linear-gradient(160deg,#5D3A1A,#C2512C)' },
  { theme: 'Força', phrase: 'A força vem de Quem te fortalece.', highlight: 'fortalece', bookId: 'fil', chapter: 4, verse: 13, art: { src: imgForca, credit: 'Arte Dalet Estudos' }, gradient: 'linear-gradient(160deg,#2A2A2A,#5D4A1A)' },
  { theme: 'Recomeço', phrase: 'A misericórdia acorda antes de você.', highlight: 'misericórdia', bookId: 'lam', chapter: 3, verse: 23, art: { src: imgRecomeco, credit: 'Arte Dalet Estudos' }, gradient: 'linear-gradient(160deg,#7A2E4D,#C2512C)' },
  { theme: 'Refúgio', phrase: 'No aperto, Deus é abrigo presente.', highlight: 'abrigo', bookId: 'sal', chapter: 46, verse: 1, art: { src: imgRefugio, credit: 'Arte Dalet Estudos' }, gradient: 'linear-gradient(160deg,#0F3B4C,#224B79)' },
  { theme: 'Presença', phrase: 'Você não atravessa isso sozinho.', highlight: 'sozinho', bookId: 'isa', chapter: 41, verse: 10, art: { src: imgPresenca, credit: 'Arte Dalet Estudos' }, gradient: 'linear-gradient(160deg,#0F5E6B,#1A524F)' },
  { theme: 'Princípio', phrase: 'Tudo começa com Deus.', highlight: 'Deus', bookId: 'gen', chapter: 1, verse: 1, art: { src: imgPrincipio, credit: 'Arte Dalet Estudos' }, gradient: 'linear-gradient(160deg,#241A3D,#7A2E4D)' },
  { theme: 'Palavra', phrase: 'A Palavra estava com Deus — e era Deus.', highlight: 'Palavra', bookId: 'joa', chapter: 1, verse: 1, art: { src: imgPalavra, credit: 'Arte Dalet Estudos' }, gradient: 'linear-gradient(160deg,#241A3D,#3B2A5D)' },
  { theme: 'Criação', phrase: 'O céu anuncia, sem dizer palavra.', highlight: 'anuncia', bookId: 'sal', chapter: 19, verse: 1, art: { src: imgCriacao, credit: 'Arte Dalet Estudos' }, gradient: 'linear-gradient(160deg,#224B79,#0F5E6B)' },
  { theme: 'Fé', phrase: 'Fé enxerga o que ainda não se vê.', highlight: 'enxerga', bookId: 'heb', chapter: 11, verse: 1, art: { src: imgFe, credit: 'Arte Dalet Estudos' }, gradient: 'linear-gradient(160deg,#3B2A5D,#224B79)' },
  { theme: 'Graça', phrase: 'A graça alcança quem não merece.', highlight: 'graça', bookId: 'efe', chapter: 2, verse: 8, art: { src: imgGraca, credit: 'Arte Dalet Estudos' }, gradient: 'linear-gradient(160deg,#5D3A1A,#9B4436)' },
  { theme: 'Paz', phrase: 'A paz de Deus guarda mente e coração.', highlight: 'paz de Deus', bookId: 'fil', chapter: 4, verse: 7, art: { src: imgPaz, credit: 'Arte Dalet Estudos' }, gradient: 'linear-gradient(160deg,#0F3B4C,#3B2A5D)' },
  { theme: 'Amor', phrase: 'Amor de verdade se entrega.', highlight: 'se entrega', bookId: 'joa', chapter: 15, verse: 13, art: { src: imgAmor, credit: 'Arte Dalet Estudos' }, gradient: 'linear-gradient(160deg,#7A2E4D,#9B4436)' },
  { theme: 'Esperança', phrase: 'Há futuro para quem espera em Deus.', highlight: 'futuro', bookId: 'jer', chapter: 29, verse: 11, art: { src: imgEsperanca, credit: 'Arte Dalet Estudos' }, gradient: 'linear-gradient(160deg,#1A524F,#C69B3A)' },
  { theme: 'Sabedoria', phrase: 'Sabedoria começa no temor do Senhor.', highlight: 'temor do Senhor', bookId: 'pro', chapter: 1, verse: 7, art: { src: imgSabedoria, credit: 'Arte Dalet Estudos' }, gradient: 'linear-gradient(160deg,#1A3A4F,#5D4A1A)' },
  { theme: 'Perdão', phrase: 'O Pai corre ao encontro de quem volta.', highlight: 'corre', bookId: 'luc', chapter: 15, verse: 20, art: { src: imgPerdao, credit: 'Arte Dalet Estudos' }, gradient: 'linear-gradient(160deg,#5D3A1A,#7A2E4D)' },
  { theme: 'Chamado', phrase: 'Jesus chama gente comum para segui-lo.', highlight: 'gente comum', bookId: 'mat', chapter: 9, verse: 9, art: { src: imgChamado, credit: 'Arte Dalet Estudos' }, gradient: 'linear-gradient(160deg,#2A2A2A,#7A2E4D)' },
  { theme: 'Tempestade', phrase: 'Na tempestade, Ele continua no barco.', highlight: 'no barco', bookId: 'mar', chapter: 4, verse: 41, art: { src: imgTempestade, credit: 'Arte Dalet Estudos' }, gradient: 'linear-gradient(160deg,#0F3B4C,#0F5E6B)' },
  { theme: 'Humildade', phrase: 'Bem-aventurado é quem sabe que precisa de Deus.', highlight: 'precisa de Deus', bookId: 'mat', chapter: 5, verse: 3, art: { src: imgHumildade, credit: 'Arte Dalet Estudos' }, gradient: 'linear-gradient(160deg,#3E6B35,#1A524F)' },
  { theme: 'Lei', phrase: 'A Lei revela o coração de Deus.', highlight: 'coração de Deus', bookId: 'exo', chapter: 20, verse: 1, art: { src: imgLei, credit: 'Arte Dalet Estudos' }, gradient: 'linear-gradient(160deg,#1A3A4F,#224B79)' },
  { theme: 'Vitória', phrase: 'A batalha não é do tamanho do gigante.', highlight: 'gigante', bookId: '1sa', chapter: 17, verse: 45, art: { src: imgVitoria, credit: 'Arte Dalet Estudos' }, gradient: 'linear-gradient(160deg,#4A1F1F,#C2512C)' },
  { theme: 'Alegria', phrase: 'A alegria do Senhor é a vossa força.', highlight: 'alegria do Senhor', bookId: 'nee', chapter: 8, verse: 10, art: { src: imgAlegria, credit: 'Arte Dalet Estudos' }, gradient: 'linear-gradient(160deg,#C2512C,#C69B3A)' },
  { theme: 'Oração', phrase: 'Clama, e Deus responde.', highlight: 'responde', bookId: 'jer', chapter: 33, verse: 3, art: { src: imgOracao, credit: 'Arte Dalet Estudos' }, gradient: 'linear-gradient(160deg,#3B2A5D,#7A2E4D)' },
  { theme: 'Justiça', phrase: 'Deus se importa com o direito e a justiça.', highlight: 'justiça', bookId: 'miq', chapter: 6, verse: 8, art: { src: imgJustica, credit: 'Arte Dalet Estudos' }, gradient: 'linear-gradient(160deg,#2A2A2A,#4A1F1F)' },
  { theme: 'Eternidade', phrase: 'Deus pôs a eternidade no coração humano.', highlight: 'eternidade', bookId: 'ecl', chapter: 3, verse: 11, art: { src: imgEternidade, credit: 'Arte Dalet Estudos' }, gradient: 'linear-gradient(160deg,#241A3D,#0F3B4C)' },
  { theme: 'Consolo', phrase: 'Perto está o Senhor dos quebrantados.', highlight: 'Perto', bookId: 'sal', chapter: 34, verse: 18, art: { src: imgConsolo, credit: 'Arte Dalet Estudos' }, gradient: 'linear-gradient(160deg,#0F5E6B,#224B79)' },
  { theme: 'Vida nova', phrase: 'Em Cristo, tudo se faz novo.', highlight: 'novo', bookId: '2co', chapter: 5, verse: 17, art: { src: imgVidaNova, credit: 'Arte Dalet Estudos' }, gradient: 'linear-gradient(160deg,#1A524F,#7A2E4D)' },
];

export function dailyWordFor(date: Date): DailyWordEntry {
  // Dia do mês = tema do dia (01 = primeiro tema ... 31 = último);
  // mês curto usa até o último dia e o mês seguinte renova.
  return DAILY_WORDS[Math.min(date.getDate(), DAILY_WORDS.length) - 1];
}
