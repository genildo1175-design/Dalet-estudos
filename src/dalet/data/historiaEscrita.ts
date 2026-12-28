/**
 * Enciclopédia de Idiomas — Lote 1: história da escrita e pictográfico.
 * Conteúdo editorial próprio, a partir de fatos estabelecidos e de
 * obras em domínio público (bibliografia abaixo). Nenhum texto copiado
 * de obras protegidas. Datas antigas são estimativas declaradas.
 */

export type NivelEvidencia = 'fato' | 'hipotese' | 'tradicao';

export interface EtapaEscrita {
  id: string;
  titulo: string;
  periodo: string;
  texto: string;
  evidencia: NivelEvidencia;
}

export const ETAPAS_ESCRITA: EtapaEscrita[] = [
  {
    id: 'pictografico',
    titulo: '1. O desenho que vira som (princípio acrofônico)',
    periodo: 'c. 1850–1500 a.C. (estimativa)',
    texto:
      'Trabalhadores de língua semítica no Egito e no Sinai adaptaram sinais pictóricos egípcios com uma ideia nova: o sinal vale pelo primeiro som do nome do objeto desenhado na língua deles. A cabeça de boi, ʾalp, passa a valer só pelo som inicial ʾ; a casa, bayt, pelo som b. É o nascimento do alfabeto consonantal: cerca de 22 a 30 sinais bastam para escrever qualquer palavra. As inscrições proto-sinaíticas (Serabit el-Khadim, Wadi el-Hol) são poucas e curtas; a datação exata é debatida e aqui é declarada como estimativa.',
    evidencia: 'hipotese',
  },
  {
    id: 'proto-canaaneu',
    titulo: '2. Proto-canaaneu: o desenho simplifica',
    periodo: 'c. 1500–1050 a.C. (estimativa)',
    texto:
      'Em Canaã os sinais perdem o desenho reconhecível e viram traços simples, escritos em qualquer direção. Inscrições curtas em cerâmica e pontas de flecha mostram a escrita se espalhando fora dos palácios — escribas comuns, não só a corte. A forma de cada sinal ainda varia de lugar para lugar.',
    evidencia: 'fato',
  },
  {
    id: 'fenicio',
    titulo: '3. Fenício: 22 letras fixas',
    periodo: 'c. 1050–800 a.C.',
    texto:
      'Os fenícios fixam o repertório em 22 consoantes, com formas estáveis e direção da direita para a esquerda. É esse alfabeto que viaja pelo Mediterrâneo com os mercadores de Tiro e Sidom e que Israel recebe: o paleo-hebraico é, na origem, a mesma escrita com traços locais.',
    evidencia: 'fato',
  },
  {
    id: 'paleo-hebraico',
    titulo: '4. Paleo-hebraico: a escrita dos reis de Israel',
    periodo: 'c. 1000–586 a.C.',
    texto:
      'Inscrições como o calendário de Gezer, o óstraco de Samaria e o túnel de Ezequias mostram o hebraico escrito com letras próximas das fenícias. Depois do exílio, essa escrita antiga sobrevive sobretudo em moedas e entre os samaritanos, que a conservam até hoje com traços próprios.',
    evidencia: 'fato',
  },
  {
    id: 'aramaico-quadrado',
    titulo: '5. Aramaico imperial e a letra quadrada',
    periodo: 'c. 600 a.C.–100 d.C.',
    texto:
      'O aramaico vira a língua administrativa dos impérios assírio, babilônico e persa, e sua escrita cursiva, mais rápida, é adotada pelos judeus no exílio e depois dele. Dela nasce a letra quadrada (ʾāššûrît) com que o texto hebraico é copiado até hoje. Ou seja: a língua é hebraico, mas a forma das letras que lemos na Bíblia impressa vem do aramaico. Os Manuscritos do Mar Morto já usam essa escrita, ainda com formas finais se fixando.',
    evidencia: 'fato',
  },
  {
    id: 'grego',
    titulo: '6. A passagem ao grego: nascem as vogais escritas',
    periodo: 'c. 800–700 a.C.',
    texto:
      'Os gregos recebem o alfabeto fenício e fazem a segunda grande invenção: sinais que em fenício eram consoantes sem uso no grego viram vogais. ʾālep vira alfa (Α α), hē vira épsilon (Ε ε), yōd vira iota (Ι ι), ʿayin vira ômicron (Ο ο). Os nomes gregos das letras — alfa, beta, gama, delta — não significam nada em grego: são os nomes semíticos (boi, casa, camelo, porta) ouvidos por ouvidos gregos. Do grego descendem o latim e o cirílico; a inscrição da cruz, em hebraico, grego e latim (João 19.19-20), reúne três ramos dessa mesma árvore — tema do lote do latim nesta enciclopédia.',
    evidencia: 'fato',
  },
];

export interface LetraPictografica {
  nome: string;
  hebraico: string;
  fenicio: string;
  grego: string;
  desenho: string;
  significadoNome: string;
  evidencia: NivelEvidencia;
  nota: string;
}

/** As 22 letras: desenho original, nome e correspondências. */
export const LETRAS_PICTOGRAFICAS: LetraPictografica[] = [
  { nome: 'Alef', hebraico: 'א', fenicio: '𐤀', grego: 'Α α alfa', desenho: 'Cabeça de boi com chifres', significadoNome: 'boi', evidencia: 'fato', nota: 'O sinal gira com o tempo; no grego vira a vogal alfa.' },
  { nome: 'Bet', hebraico: 'ב', fenicio: '𐤁', grego: 'Β β beta', desenho: 'Planta de casa/tenda', significadoNome: 'casa', evidencia: 'fato', nota: 'A casa desenhada de cima ou de lado simplifica até o traço fenício.' },
  { nome: 'Gimel', hebraico: 'ג', fenicio: '𐤂', grego: 'Γ γ gama', desenho: 'Camelo ou arma de arremesso', significadoNome: 'camelo (hipótese comum)', evidencia: 'hipotese', nota: 'O desenho original é debatido: camelo e bumerangue são as hipóteses mais citadas.' },
  { nome: 'Dalet', hebraico: 'ד', fenicio: '𐤃', grego: 'Δ δ delta', desenho: 'Porta ou folha de tenda', significadoNome: 'porta', evidencia: 'fato', nota: 'O triângulo fenício ainda lembra a porta; é a letra-marca do Dalet.' },
  { nome: 'He', hebraico: 'ה', fenicio: '𐤄', grego: 'Ε ε épsilon', desenho: 'Homem com braços erguidos', significadoNome: 'homem em louvor / janela (hipóteses)', evidencia: 'hipotese', nota: 'Figura humana celebrando é a leitura mais aceita do desenho.' },
  { nome: 'Vav', hebraico: 'ו', fenicio: '𐤅', grego: 'Ϝ digama (perdida)', desenho: 'Gancho ou prego', significadoNome: 'gancho', evidencia: 'fato', nota: 'No grego antigo virou o digama, depois abandonado; restou como número 6.' },
  { nome: 'Zayin', hebraico: 'ז', fenicio: '𐤆', grego: 'Ζ ζ zeta', desenho: 'Arma, machado ou flecha', significadoNome: 'arma', evidencia: 'hipotese', nota: 'O tipo exato de arma do desenho não é certo.' },
  { nome: 'Het', hebraico: 'ח', fenicio: '𐤇', grego: 'Η η eta', desenho: 'Cerca ou muro', significadoNome: 'cerca, muro', evidencia: 'hipotese', nota: 'No grego, o som gutural não existia e o sinal virou a vogal longa ē.' },
  { nome: 'Tet', hebraico: 'ט', fenicio: '𐤈', grego: 'Θ θ teta', desenho: 'Roda ou círculo com cruz', significadoNome: 'roda (hipótese)', evidencia: 'hipotese', nota: 'Círculo com marca interna; a identificação do objeto é incerta.' },
  { nome: 'Yod', hebraico: 'י', fenicio: '𐤉', grego: 'Ι ι iota', desenho: 'Mão e antebraço', significadoNome: 'mão', evidencia: 'fato', nota: 'A mão simplifica até o menor sinal do alfabeto hebraico.' },
  { nome: 'Kaf', hebraico: 'כ', fenicio: '𐤊', grego: 'Κ κ capa', desenho: 'Palma da mão aberta', significadoNome: 'palma da mão', evidencia: 'fato', nota: 'Distinta do yod: kaf é a palma, yod é a mão com o braço.' },
  { nome: 'Lamed', hebraico: 'ל', fenicio: '𐤋', grego: 'Λ λ lambda', desenho: 'Aguilhão de boi / cajado', significadoNome: 'aguilhão', evidencia: 'hipotese', nota: 'O cajado curvo do pastor é a leitura mais comum.' },
  { nome: 'Mem', hebraico: 'מ', fenicio: '𐤌', grego: 'Μ μ mi', desenho: 'Ondas de água', significadoNome: 'água', evidencia: 'fato', nota: 'A linha ondulada da água sobrevive reconhecível por séculos.' },
  { nome: 'Nun', hebraico: 'נ', fenicio: '𐤍', grego: 'Ν ν ni', desenho: 'Peixe ou serpente', significadoNome: 'peixe', evidencia: 'hipotese', nota: 'Peixe é o sentido do nome em aramaico; o desenho pode ser serpente.' },
  { nome: 'Samekh', hebraico: 'ס', fenicio: '𐤎', grego: 'Ξ ξ csi', desenho: 'Suporte, espinha ou pilar', significadoNome: 'suporte', evidencia: 'hipotese', nota: 'Uma das origens menos seguras; o nome sugere apoio/suporte.' },
  { nome: 'Ayin', hebraico: 'ע', fenicio: '𐤏', grego: 'Ο ο ômicron', desenho: 'Olho', significadoNome: 'olho', evidencia: 'fato', nota: 'O círculo do olho vira, no grego, a vogal o.' },
  { nome: 'Pe', hebraico: 'פ', fenicio: '𐤐', grego: 'Π π pi', desenho: 'Boca', significadoNome: 'boca', evidencia: 'fato', nota: 'O desenho da boca simplifica rápido, mas o nome guarda o sentido.' },
  { nome: 'Tsade', hebraico: 'צ', fenicio: '𐤑', grego: '— (sem herdeira direta)', desenho: 'Anzol ou planta', significadoNome: 'anzol / planta (hipóteses)', evidencia: 'hipotese', nota: 'O som ṣ não existia em grego; a letra não passou adiante.' },
  { nome: 'Qof', hebraico: 'ק', fenicio: '𐤒', grego: 'Ϙ qoppa (perdida)', desenho: 'Macaco ou olho de agulha', significadoNome: 'macaco / agulha (hipóteses)', evidencia: 'hipotese', nota: 'No grego virou o qoppa, usado só como número 90.' },
  { nome: 'Resh', hebraico: 'ר', fenicio: '𐤓', grego: 'Ρ ρ rô', desenho: 'Cabeça humana de perfil', significadoNome: 'cabeça', evidencia: 'fato', nota: 'A cabeça de perfil simplifica; no grego ganha a perninha do P/R.' },
  { nome: 'Shin', hebraico: 'ש', fenicio: '𐤔', grego: 'Σ σ sigma', desenho: 'Dente ou arco composto', significadoNome: 'dente', evidencia: 'hipotese', nota: 'Dente é o sentido do nome; o desenho em W sugere o dente ou um arco.' },
  { nome: 'Tav', hebraico: 'ת', fenicio: '𐤕', grego: 'Τ τ tau', desenho: 'Marca em forma de X ou +', significadoNome: 'marca, sinal', evidencia: 'fato', nota: 'Na escrita antiga a tav era um X ou uma cruz simples — a marca de assinatura de quem não escrevia (cf. Ezequiel 9.4, onde tav é a marca na testa). É fato gráfico da época, anterior e distinto do símbolo cristão da cruz.' },
];

export const BIBLIOGRAFIA_ESCRITA: string[] = [
  'Gesenius, Wilhelm. Hebrew Grammar. Ed. E. Kautzsch, trad. A. E. Cowley. Oxford: Clarendon Press, 1910. (domínio público)',
  'Driver, S. R. An Introduction to the Literature of the Old Testament. Edinburgh: T&T Clark, 1891. (domínio público)',
  'Sayce, A. H. The Ancient Empires of the East. London: Macmillan, 1884. (domínio público)',
  'Inscrições citadas (Serabit el-Khadim, Wadi el-Hol, calendário de Gezer, túnel de Ezequias): textos antigos em domínio público; datas e leituras seguem o consenso acadêmico corrente, declaradas como estimativas onde há debate.',
];

export const ROTULO_EVIDENCIA: Record<NivelEvidencia, string> = {
  fato: 'Fato estabelecido',
  hipotese: 'Hipótese declarada',
  tradicao: 'Tradição',
};
