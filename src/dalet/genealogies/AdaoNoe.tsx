import { useMemo, useState } from 'react';
import type { GenealogyHostBridge } from './contracts';
import {
  TRADICOES,
  PATRIARCAS_GN5,
  montarCronologiaGn5,
  type Tradicao,
} from './cronologiaTradicoes';
import { Figura, Ref, Selo, r, type SecaoArtigo } from './RevistaGenealogiasUi';
import { FICHAS_BIOGRAFICAS } from './fichasData';
import { GENEALOGY_PEOPLE } from './genealogyData';


import IMG_ADAO_EVA from '../../assets/images/genealogias/adao-eva-peles-v2.webp';
import IMG_CAIM_ABEL from '../../assets/images/genealogias/caim-abel-ofertas.webp';
import IMG_ENOQUE from '../../assets/images/genealogias/enoque-andando-com-deus.webp';

/**
 * DALET | GENEALOGIAS, lote 2 (19 dez 2026): Publicação I —
 * Adão até Noé (Gênesis 1–5). Artigo aprofundado, tabela
 * cronológica de Gênesis 5, calculadora de gerações,
 * sobreposição de vidas e curiosidades. Idades como números
 * estruturados por tradição textual — Massorético, Samaritano
 * e Septuaginta em conjuntos separados, nunca misturados nem
 * somados entre tradições; a tradição em uso é declarada na
 * tela e fica como o usuário deixar. Cálculo matemático é
 * separado de hipótese histórica; descendente mencionado não
 * é confundido com primeiro filho. Referência clicável abre a
 * janela flutuante já existente. Sem tocar no core.
 */

const ARTIGO: SecaoArtigo[] = [
  {
    titulo: 'Adão e Eva: o começo da linhagem',
    selo: 'Texto bíblico',
    paragrafos: [
      'A genealogia bíblica começa antes de qualquer lista de nomes: começa com a criação do homem e da mulher à imagem de Deus e com a bênção de frutificar e encher a terra. Gênesis 5 abre retomando esse ponto — “Este é o livro das gerações de Adão” — e lembra que Deus criou o homem à sua semelhança e o chamou Adão. A lista de gerações, portanto, não é um registro solto: é a continuação da história da humanidade criada.',
      'Eva é chamada “mãe de todos os viventes” depois da queda, e é nela que a promessa de Gênesis 3:15 se apoia: a descendência da mulher esmagaria a cabeça da serpente. Toda a genealogia que segue — de Sete a Noé, de Noé a Abraão, de Abraão a Davi e de Davi a Jesus — é lida pela Bíblia como o caminho dessa descendência. Adão vive 930 anos segundo Gênesis 5 e tem, além dos filhos nomeados, “outros filhos e filhas” que a lista não nomeia: a genealogia é seletiva desde o primeiro capítulo, e declara isso.',
    ],
    referencias: [
      r('gen', 'Gênesis', 1, 27, 'Gênesis 1:27'),
      r('gen', 'Gênesis', 3, 15, 'Gênesis 3:15'),
      r('gen', 'Gênesis', 3, 20, 'Gênesis 3:20'),
      r('gen', 'Gênesis', 5, 1, 'Gênesis 5:1'),
      r('gen', 'Gênesis', 5, 4, 'Gênesis 5:4'),
    ],
  },
  {
    titulo: 'Caim e Abel: o ramo que se encerra',
    selo: 'Texto bíblico',
    paragrafos: [
      'Os primeiros filhos nomeados são Caim, lavrador, e Abel, pastor de ovelhas. As ofertas dos dois e a morte de Abel mostram a primeira ruptura dentro da família: o pecado, que entrara pelo jardim, agora derrama sangue entre irmãos. Abel morre sem descendência registrada; sua “voz” continua falando, como diz Hebreus, mas a linhagem não passa por ele.',
      'Caim, marcado e exilado, constrói uma cidade e gera Enoque; sua descendência é listada em Gênesis 4:17–24 até os filhos de Lameque — Jabal, pai dos que habitam em tendas; Jubal, pai dos músicos; Tubalcaim, artífice do bronze e do ferro; e Naamá. É uma lista de cultura e de violência crescente: termina com Lameque se gabando de matar por uma ferida. Nenhuma idade é registrada nesse ramo, e ele não atravessa o Dilúvio. A Bíblia apresenta o ramo de Caim para mostrar para onde a humanidade caminha longe de Deus — e depois o deixa para trás.',
    ],
    referencias: [
      r('gen', 'Gênesis', 4, 2, 'Gênesis 4:2'),
      r('gen', 'Gênesis', 4, 8, 'Gênesis 4:8'),
      r('gen', 'Gênesis', 4, 15, 'Gênesis 4:15'),
      r('gen', 'Gênesis', 4, 17, 'Gênesis 4:17'),
      r('gen', 'Gênesis', 4, 23, 'Gênesis 4:23'),
      r('heb', 'Hebreus', 11, 4, 'Hebreus 11:4'),
    ],
  },
  {
    titulo: 'Sete e Enos: outro descendente, o nome invocado',
    selo: 'Texto bíblico',
    paragrafos: [
      'Depois da morte de Abel, Eva dá à luz Sete e declara: “Deus me deu outro descendente em lugar de Abel”. É por Sete que a linhagem da promessa continua, e é a lista dele que Gênesis 5 desenvolve com idades, geração por geração, até Noé. Sete vive 912 anos e gera Enos aos 105, no Texto Massorético.',
      'Nos dias de Enos, filho de Sete, “começou-se a invocar o nome do Senhor”. O contraste com o ramo de Caim é deliberado: lá, cidade, técnica e vingança; aqui, culto e invocação. As duas listas correm em paralelo nos capítulos 4 e 5 — nomes parecidos aparecem nos dois lados, como Enoque e Lameque — mas só a de Sete carrega as idades e chega ao Dilúvio.',
    ],
    referencias: [
      r('gen', 'Gênesis', 4, 25, 'Gênesis 4:25'),
      r('gen', 'Gênesis', 4, 26, 'Gênesis 4:26'),
      r('gen', 'Gênesis', 5, 6, 'Gênesis 5:6'),
    ],
  },
  {
    titulo: 'Cainã, Maalalel e Jarede: o refrão da morte',
    selo: 'Texto bíblico',
    paragrafos: [
      'De Cainã a Jarede, Gênesis 5 quase não conta histórias: nome, idade ao gerar o descendente mencionado, anos depois, outros filhos e filhas — e o refrão “e morreu”. O silêncio também é mensagem: geração após geração, mesmo vivendo mais de novecentos anos, todos morrem. A genealogia mede o tempo e, ao mesmo tempo, prega sobre a brevidade dele diante da eternidade.',
      'Os números variam conforme a tradição textual. No Texto Massorético, Cainã gera Maalalel aos 70, Maalalel gera Jarede aos 65 e Jarede gera Enoque aos 162. Na Septuaginta, os dois primeiros ganham cem anos; no Pentateuco Samaritano, Jarede gera Enoque aos 62. A tabela desta publicação mostra cada tradição separada, sem misturar os números — a comparação completa fica para o laboratório das tradições.',
    ],
    referencias: [
      r('gen', 'Gênesis', 5, 12, 'Gênesis 5:12'),
      r('gen', 'Gênesis', 5, 15, 'Gênesis 5:15'),
      r('gen', 'Gênesis', 5, 18, 'Gênesis 5:18'),
      r('gen', 'Gênesis', 5, 20, 'Gênesis 5:20'),
    ],
  },
  {
    titulo: 'Enoque: andou com Deus',
    selo: 'Texto bíblico',
    paragrafos: [
      'Enoque, filho de Jarede, é o sétimo a partir de Adão — Judas o chama assim. A fórmula da lista muda nele: em vez de apenas “viveu”, o texto diz duas vezes que Enoque “andou com Deus”, e o refrão “e morreu” desaparece: “já não era, porque Deus para si o tomou”. Hebreus explica: pela fé Enoque foi transladado para não ver a morte, e antes disso teve o testemunho de que agradara a Deus.',
      'Seus 365 anos são o total mais curto da lista — e o número lembra os dias do ano solar, observação antiga que o texto não comenta. Enoque gera Matusalém aos 65 anos no Texto Massorético e anda com Deus mais trezentos anos depois disso: a piedade dele não é um momento, é uma caminhada de séculos, no meio de uma geração que caminhava para o juízo.',
    ],
    referencias: [
      r('gen', 'Gênesis', 5, 21, 'Gênesis 5:21'),
      r('gen', 'Gênesis', 5, 24, 'Gênesis 5:24'),
      r('heb', 'Hebreus', 11, 5, 'Hebreus 11:5'),
      r('jud', 'Judas', 1, 14, 'Judas 14'),
    ],
  },
  {
    titulo: 'Matusalém, Lameque e Noé: até a porta da arca',
    selo: 'Texto bíblico',
    paragrafos: [
      'Matusalém, filho de Enoque, vive 969 anos — a maior longevidade registrada na Bíblia. Gera Lameque aos 187 anos no Texto Massorético. Lameque, por sua vez, gera Noé aos 182 e profetiza sobre ele: “Este nos consolará acerca de nossas obras e do trabalho de nossas mãos, por causa da terra que o Senhor amaldiçoou”. É a primeira vez que um pai da lista interpreta o nome do filho em relação à maldição do jardim.',
      'Noé fecha as dez gerações: aos 500 anos são nomeados Sem, Cam e Jafé; aos 600 vem o Dilúvio; vive ao todo 950 anos. Com ele, a genealogia de Gênesis 5 entrega a humanidade ao juízo e à preservação na arca — e a próxima publicação começa do outro lado das águas. Somando os intervalos do Texto Massorético, Noé nasce 1.056 anos depois de Adão e o Dilúvio cai no ano 1.656 dessa contagem; a calculadora abaixo mostra a soma passo a passo e o que muda em cada tradição.',
    ],
    referencias: [
      r('gen', 'Gênesis', 5, 25, 'Gênesis 5:25'),
      r('gen', 'Gênesis', 5, 27, 'Gênesis 5:27'),
      r('gen', 'Gênesis', 5, 29, 'Gênesis 5:29'),
      r('gen', 'Gênesis', 5, 32, 'Gênesis 5:32'),
      r('gen', 'Gênesis', 7, 6, 'Gênesis 7:6'),
      r('gen', 'Gênesis', 9, 29, 'Gênesis 9:29'),
    ],
  },
];

const CURIOSIDADES: SecaoArtigo[] = [
  {
    titulo: 'Quem viveu mais tempo na Bíblia?',
    selo: 'Texto bíblico',
    paragrafos: [
      'Matusalém, com 969 anos no Texto Massorético e na Septuaginta. Logo depois vêm Jarede, com 962, e Noé, com 950. No Pentateuco Samaritano os números de Matusalém caem para 720 anos e o maior total passa a ser o de Noé. A resposta, portanto, depende da tradição textual — e esta publicação declara qual está usando em cada cálculo.',
    ],
    referencias: [
      r('gen', 'Gênesis', 5, 27, 'Gênesis 5:27'),
      r('gen', 'Gênesis', 5, 20, 'Gênesis 5:20'),
      r('gen', 'Gênesis', 9, 29, 'Gênesis 9:29'),
    ],
  },
  {
    titulo: 'Por que Matusalém é associado à maior longevidade?',
    selo: 'Texto + hipótese',
    paragrafos: [
      'Porque o total dele, 969 anos, é o maior da lista — e porque, na contagem do Texto Massorético, o ano da morte dele coincide com o ano do Dilúvio: Matusalém nasce no ano 687 da contagem desde Adão e morre 969 anos depois, no ano 1.656, o mesmo do Dilúvio. Uma explicação popular liga o nome dele a uma frase como “quando ele morrer, será enviado”, mas essa etimologia é hipótese sem prova no texto e é apresentada aqui como hipótese, não como fato.',
    ],
    referencias: [
      r('gen', 'Gênesis', 5, 25, 'Gênesis 5:25'),
      r('gen', 'Gênesis', 7, 6, 'Gênesis 7:6'),
    ],
  },
  {
    titulo: 'Enoque: por que a genealogia dele é diferente?',
    selo: 'Texto bíblico',
    paragrafos: [
      'Porque ele é o único da lista sem o refrão “e morreu”. O texto troca o refrão por “andou com Deus” e “Deus para si o tomou”, e o Novo Testamento confirma a leitura: Enoque foi transladado para não ver a morte. Andar com Deus, na linguagem de Gênesis, é viver em comunhão e obediência contínuas — a mesma expressão é usada para Noé, “justo e perfeito em suas gerações”, que também andou com Deus.',
    ],
    referencias: [
      r('gen', 'Gênesis', 5, 24, 'Gênesis 5:24'),
      r('gen', 'Gênesis', 6, 9, 'Gênesis 6:9'),
      r('heb', 'Hebreus', 11, 5, 'Hebreus 11:5'),
    ],
  },
  {
    titulo: 'Quantos anos entre Adão e o Dilúvio?',
    selo: 'Cálculo declarado',
    paragrafos: [
      'Somando as idades de gerar de Gênesis 5 e os 600 anos de Noé no Dilúvio: 1.656 anos no Texto Massorético, 1.307 no Pentateuco Samaritano e 2.242 na Septuaginta. São três somas honestas de três conjuntos de números — não uma data absoluta. Transformar qualquer uma delas em ano do calendário moderno exige pressupostos que o texto não fornece, e esta revista não faz essa conversão como certeza.',
    ],
    referencias: [
      r('gen', 'Gênesis', 5, 3, 'Gênesis 5:3'),
      r('gen', 'Gênesis', 7, 6, 'Gênesis 7:6'),
    ],
  },
  {
    titulo: 'Qual é a importância da linhagem de Sete?',
    selo: 'Texto bíblico',
    paragrafos: [
      'É a linhagem que carrega a promessa: de Sete a Noé, de Noé a Abraão, de Abraão a Davi e de Davi a Jesus. Lucas traça a genealogia de Jesus de volta até Sete e Adão, fechando o arco que Gênesis 5 abriu. Sem a lista de Sete não haveria ponte narrada entre a criação e o Dilúvio — e é nela que a Bíblia registra as idades que permitem medir esse trecho.',
    ],
    referencias: [
      r('gen', 'Gênesis', 4, 25, 'Gênesis 4:25'),
      r('luc', 'Lucas', 3, 38, 'Lucas 3:38'),
    ],
  },
  {
    titulo: 'Por que Caim e Sete são apresentados separados?',
    selo: 'Interpretação declarada',
    paragrafos: [
      'Porque os dois ramos contam duas histórias da humanidade: o de Caim, sem idades, termina em cultura e violência e não atravessa o Dilúvio; o de Sete, com idades e invocação do nome do Senhor, atravessa. A separação é do próprio texto — Gênesis 4 lista Caim, Gênesis 5 lista Sete — e a leitura de contraste entre os dois caminhos é interpretação antiga e declarada como tal, não uma frase expressa do texto.',
    ],
    referencias: [
      r('gen', 'Gênesis', 4, 17, 'Gênesis 4:17'),
      r('gen', 'Gênesis', 4, 26, 'Gênesis 4:26'),
      r('gen', 'Gênesis', 5, 1, 'Gênesis 5:1'),
    ],
  },
];


/**
 * Nomes das duas descendências de Adão (19 dez 2026): ramo de
 * Caim (Gn 4) e ramo de Sete até Noé (Gn 5), reaproveitando
 * nome e ficha já existentes — hebraico, transliteração,
 * pronúncia e significado vêm de fichasData.ts, sem duplicar
 * dado. Significado debatido ou não explicado no texto fica
 * declarado; nenhuma frase profética é forçada a partir da
 * sequência dos nomes.
 */
const NOMES_CAIM: Array<{ id: string; posicao: string; versiculo: number }> = [
  { id: 'adao', posicao: 'Origem', versiculo: 1 },
  { id: 'caim', posicao: 'Filho de Adão', versiculo: 1 },
  { id: 'abel', posicao: 'Filho de Adão · sem descendência registrada', versiculo: 2 },
  { id: 'enoque-caim', posicao: 'Filho de Caim', versiculo: 17 },
  { id: 'irade', posicao: 'Filho de Enoque', versiculo: 18 },
  { id: 'meujael', posicao: 'Filho de Irade', versiculo: 18 },
  { id: 'metusael', posicao: 'Filho de Meujael', versiculo: 18 },
  { id: 'lameque-caim', posicao: 'Filho de Metusael', versiculo: 18 },
  { id: 'jabal', posicao: 'Filho de Lameque e Ada', versiculo: 20 },
  { id: 'jubal', posicao: 'Filho de Lameque e Ada', versiculo: 21 },
  { id: 'tubalcaim', posicao: 'Filho de Lameque e Zilá', versiculo: 22 },
  { id: 'naama', posicao: 'Filha de Lameque e Zilá', versiculo: 22 },
];

const NOMES_SETE: Array<{ id: string; posicao: string; versiculo: number; capitulo: number }> = [
  { id: 'adao', posicao: '1ª geração', versiculo: 1, capitulo: 5 },
  { id: 'sete', posicao: '2ª geração', versiculo: 25, capitulo: 4 },
  { id: 'enos', posicao: '3ª geração', versiculo: 26, capitulo: 4 },
  { id: 'caina', posicao: '4ª geração', versiculo: 12, capitulo: 5 },
  { id: 'maalalel', posicao: '5ª geração', versiculo: 15, capitulo: 5 },
  { id: 'jarede', posicao: '6ª geração', versiculo: 18, capitulo: 5 },
  { id: 'enoque-sete', posicao: '7ª geração', versiculo: 21, capitulo: 5 },
  { id: 'matusalem', posicao: '8ª geração', versiculo: 25, capitulo: 5 },
  { id: 'lameque-sete', posicao: '9ª geração', versiculo: 28, capitulo: 5 },
  { id: 'noe', posicao: '10ª geração', versiculo: 29, capitulo: 5 },
];

function ListaNomes({
  titulo,
  descricao,
  itens,
  capituloPadrao,
  hostBridge,
}: {
  titulo: string;
  descricao: string;
  itens: Array<{ id: string; posicao: string; versiculo: number; capitulo?: number }>;
  capituloPadrao: number;
  hostBridge: GenealogyHostBridge;
}) {
  return (
    <div className="min-w-0 space-y-3">
      <div>
        <h4 className="font-serif text-[21px] font-semibold leading-snug text-[#1D2618] dark:text-[#F0EDE4]">
          {titulo}
        </h4>
        <p className="mt-1 text-sm leading-relaxed text-[#5C6458] dark:text-[#B5BDB6]">
          {descricao}
        </p>
      </div>
      <ol className="divide-y divide-[#E6E4DC] overflow-hidden rounded-xl border border-[#E6E4DC] dark:divide-[#323B36] dark:border-[#323B36]">
        {itens.map((item) => {
          const pessoa = GENEALOGY_PEOPLE.find((entry) => entry.id === item.id);
          const ficha = FICHAS_BIOGRAFICAS[item.id];
          if (!pessoa || !ficha) return null;
          const nome = pessoa.name.replace(/\s*\(.*\)$/, '');
          const capitulo = item.capitulo ?? capituloPadrao;
          return (
            <li key={item.id} className="space-y-1.5 bg-[#FAFAF7] p-3.5 dark:bg-[#242B27]">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <p className="font-serif text-[18px] font-semibold leading-snug text-[#1D2618] dark:text-[#F0EDE4]">
                  {nome}{' '}
                  <span lang="he" dir="rtl" className="font-normal">
                    {ficha.original}
                  </span>
                </p>
                <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#A6843E] dark:text-[#DFB85C]">
                  {item.posicao}
                </span>
              </div>
              <p className="text-xs text-[#5C6458] dark:text-[#B5BDB6]">
                {ficha.transliteracao} · pronuncia-se {ficha.pronuncia}
              </p>
              <p className="text-sm leading-relaxed text-[#3E463B] dark:text-[#D5DAD2]">
                {ficha.significado}
              </p>
              <Ref
                hostBridge={hostBridge}
                referencia={r('gen', 'Gênesis', capitulo, item.versiculo, `Gn ${capitulo}:${item.versiculo}`)}
                contexto={`${nome} em Gênesis ${capitulo}`}
              />
            </li>
          );
        })}
      </ol>
    </div>
  );
}

const CHAVE_TRADICAO = 'dalet-genealogias-tradicao-gn5-v1';

function tradicaoSalva(): Tradicao {
  try {
    const valor = window.localStorage.getItem(CHAVE_TRADICAO);
    return valor === 'samaritano' || valor === 'septuaginta'
      ? valor
      : 'massoretico';
  } catch {
    return 'massoretico';
  }
}

export function AdaoNoe({
  hostBridge,
}: {
  hostBridge: GenealogyHostBridge;
}) {
  const [tradicao, setTradicao] = useState<Tradicao>(tradicaoSalva);
  const [pessoaCalculadora, setPessoaCalculadora] = useState('noe');
  const { linhas, nascimentoNoe, anoDiluvio } = useMemo(
    () => montarCronologiaGn5(tradicao),
    [tradicao],
  );
  const nomeTradicao =
    TRADICOES.find((item) => item.id === tradicao)?.nome ?? '';

  const escolherTradicao = (nova: Tradicao) => {
    setTradicao(nova);
    try {
      window.localStorage.setItem(CHAVE_TRADICAO, nova);
    } catch {
      // Sem armazenamento, a escolha vale nesta abertura.
    }
  };

  const linhaEscolhida =
    linhas.find(
      (linha) =>
        linha.patriarca.nome.toLowerCase() === pessoaCalculadora,
    ) ?? linhas[linhas.length - 1];
  const indiceEscolhido = linhas.indexOf(linhaEscolhida);
  const intervaloAnterior =
    indiceEscolhido > 0 ? linhas[indiceEscolhido - 1].gerar : 0;

  // Sobreposição: quem ainda vivia quando Noé nasceu e até onde
  // Adão alcançou, sempre na tradição em uso.
  const contemporaneosDeNoe = linhas.filter(
    (linha) =>
      linha.patriarca.nome !== 'Noé' && linha.fim > nascimentoNoe,
  );
  const alcanceDeAdao = linhas.filter(
    (linha) => linha.nascimento < linhas[0].fim,
  );
  const ultimoAlcance = alcanceDeAdao[alcanceDeAdao.length - 1];

  return (
    <div className="space-y-5">
      {/* Artigo aprofundado */}
      <section
        id="genealogias-adao-noe-artigo"
        className="scroll-mt-20 space-y-6 rounded-2xl border border-[#E6E4DC] bg-white p-5 shadow-sm dark:border-[#323B36] dark:bg-[#1D2320] sm:p-6"
      >
        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#A6843E] dark:text-[#DFB85C]">
            Publicação I · artigo
          </p>
          <h3 className="font-serif text-[26px] font-semibold leading-tight text-[#1D2618] dark:text-[#F0EDE4] sm:text-[32px]">
            Adão até Noé: dez gerações até o Dilúvio
          </h3>
          <p className="max-w-3xl text-sm leading-relaxed text-[#5C6458] dark:text-[#B5BDB6]">
            Gênesis 1–5 apresenta duas descendências de Adão: a de Caim,
            sem idades, que se encerra antes do Dilúvio; e a de Sete, com
            idade de gerar, anos depois e total de vida, que atravessa as
            águas em Noé. Toque numa referência para ler o versículo sem
            sair da revista.
          </p>
        </div>

        <Figura
          src={IMG_ADAO_EVA}
          alt="Adão e Eva com vestes de peles de animais no jardim, junto ao rio em luz dourada"
          legenda="Adão e Eva com vestes de peles (Gênesis 3:21) — ilustração a partir de Gênesis 1–3, sem retrato histórico do casal."
        />

        {ARTIGO.map((secao, indice) => (
          <article key={secao.titulo} className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <h4 className="font-serif text-[21px] font-semibold leading-snug text-[#1D2618] dark:text-[#F0EDE4]">
                {secao.titulo}
              </h4>
              <Selo>{secao.selo}</Selo>
            </div>
            {secao.paragrafos.map((paragrafo) => (
              <p
                key={paragrafo.slice(0, 40)}
                className="max-w-3xl text-sm leading-relaxed text-[#3E463B] dark:text-[#D5DAD2]"
              >
                {paragrafo}
              </p>
            ))}
            <div className="flex flex-wrap gap-1.5">
              {secao.referencias.map((referencia) => (
                <Ref
                  key={referencia.rotulo}
                  hostBridge={hostBridge}
                  referencia={referencia}
                  contexto={secao.titulo}
                />
              ))}
            </div>
            {indice === 1 ? (
              <Figura
                src={IMG_CAIM_ABEL}
                alt="Caim e Abel junto aos altares de pedra, um com cordeiro e fogo, outro com frutos da terra"
                legenda="As ofertas de Caim e Abel — ilustração a partir de Gênesis 4, sem a violência retratada."
              />
            ) : null}
            {indice === 4 ? (
              <Figura
                src={IMG_ENOQUE}
                alt="Patriarca idoso de cajado caminhando ao amanhecer em direção à luz dourada"
                legenda="Enoque andou com Deus — ilustração a partir de Gênesis 5:24."
              />
            ) : null}
          </article>
        ))}
      </section>


      {/* Nomes e significados das duas descendências */}
      <section
        id="genealogias-adao-noe-nomes"
        className="scroll-mt-20 space-y-5 rounded-2xl border border-[#E6E4DC] bg-white p-5 shadow-sm dark:border-[#323B36] dark:bg-[#1D2320] sm:p-6"
      >
        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#A6843E] dark:text-[#DFB85C]">
            Publicação I · nomes no hebraico
          </p>
          <h3 className="font-serif text-[26px] font-semibold leading-tight text-[#1D2618] dark:text-[#F0EDE4] sm:text-[32px]">
            Os nomes das gerações de Caim e de Sete
          </h3>
          <p className="max-w-3xl text-sm leading-relaxed text-[#5C6458] dark:text-[#B5BDB6]">
            Nome em português, hebraico, transliteração, pronúncia e
            significado de cada nome das duas descendências de Adão.
            Quando o próprio texto explica o nome, a explicação é
            citada; quando não explica, o significado aparece como
            debatido ou não explicado — sem etimologia inventada.
            Também não se força uma frase profética a partir da
            sequência dos nomes: essa leitura popular depende de
            significados que o texto não confirma para vários deles.
          </p>
          <p className="max-w-3xl text-sm leading-relaxed text-[#5C6458] dark:text-[#B5BDB6]">
            Os dois ramos têm nomes iguais ou parecidos — Enoque e
            Lameque nos dois lados; Caim e Cainã, Irade e Jarede,
            Meujael e Maalalel, Metusael e Matusalém como pares
            próximos. São listas distintas, e cada nome abaixo fica
            no seu ramo, com a sua referência.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <ListaNomes
            titulo="Descendência de Adão por Caim"
            descricao="Gênesis 4: a lista sem idades, da cidade de Enoque aos filhos de Lameque. Abel entra porque é nomeado, mas não deixa descendência registrada."
            itens={NOMES_CAIM}
            capituloPadrao={4}
            hostBridge={hostBridge}
          />
          <ListaNomes
            titulo="Descendência de Adão por Sete até Noé"
            descricao="Gênesis 4:25–5:32: as dez gerações com idades que atravessam o Dilúvio em Noé."
            itens={NOMES_SETE}
            capituloPadrao={5}
            hostBridge={hostBridge}
          />
        </div>
      </section>

      {/* Tradição em uso + tabela cronológica */}
      <section
        id="genealogias-adao-noe-tabela"
        className="scroll-mt-20 space-y-4 rounded-2xl border border-[#E6E4DC] bg-white p-5 shadow-sm dark:border-[#323B36] dark:bg-[#1D2320] sm:p-6"
      >
        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#A6843E] dark:text-[#DFB85C]">
            Publicação I · tabela cronológica
          </p>
          <h3 className="font-serif text-[26px] font-semibold leading-tight text-[#1D2618] dark:text-[#F0EDE4]">
            As gerações de Gênesis 5, número por número
          </h3>
          <p className="max-w-3xl text-sm leading-relaxed text-[#5C6458] dark:text-[#B5BDB6]">
            Tradição em uso: <strong>{nomeTradicao}</strong>.{' '}
            {TRADICOES.find((item) => item.id === tradicao)?.nota} Os
            números das três tradições ficam em conjuntos separados e
            nunca são somados entre si.
          </p>
        </div>

        <div
          className="flex flex-wrap gap-1.5"
          role="group"
          aria-label="Tradição textual dos números de Gênesis 5"
        >
          {TRADICOES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => escolherTradicao(item.id)}
              aria-pressed={tradicao === item.id}
              className={`min-h-[44px] cursor-pointer rounded-lg border px-3.5 py-2 text-xs font-bold transition-colors ${
                tradicao === item.id
                  ? 'border-[#2C3B24] bg-[#2C3B24] text-[#F5F5F0] dark:border-[#DFB85C] dark:bg-[#DFB85C] dark:text-[#131715]'
                  : 'border-[#E0DDD3] bg-[#FAFAF7] text-[#495244] hover:border-[#A6843E] dark:border-[#3B453F] dark:bg-[#242B27] dark:text-[#B5BDB6] dark:hover:border-[#DFB85C]'
              }`}
            >
              {item.nome}
            </button>
          ))}
        </div>

        <div className="hidden overflow-hidden rounded-xl border border-[#E6E4DC] dark:border-[#323B36] sm:block">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-[#14100A] text-[#F5EBD0]">
                <th className="px-3.5 py-2.5 font-serif">Geração</th>
                <th className="px-3.5 py-2.5 font-serif">Patriarca</th>
                <th className="px-3.5 py-2.5 text-right font-serif">
                  Idade ao gerar
                </th>
                <th className="px-3.5 py-2.5 font-serif">Descendente</th>
                <th className="px-3.5 py-2.5 text-right font-serif">
                  Anos depois
                </th>
                <th className="px-3.5 py-2.5 text-right font-serif">
                  Total de vida
                </th>
                <th className="px-3.5 py-2.5 font-serif">Referência</th>
              </tr>
            </thead>
            <tbody>
              {linhas.map((linha) => {
                const idades = linha.patriarca.idades[tradicao]!;
                return (
                  <tr
                    key={linha.patriarca.nome}
                    className="border-t border-[#E6E4DC] dark:border-[#323B36]"
                  >
                    <td className="px-3.5 py-2.5 tabular-nums text-[#5C6458] dark:text-[#B5BDB6]">
                      {linha.posicao}ª
                    </td>
                    <td className="px-3.5 py-2.5 font-serif font-semibold text-[#1D2618] dark:text-[#F0EDE4]">
                      {linha.patriarca.nome}
                    </td>
                    <td className="px-3.5 py-2.5 text-right tabular-nums">
                      {idades.gerar} anos
                    </td>
                    <td className="px-3.5 py-2.5">{linha.patriarca.descendente}</td>
                    <td className="px-3.5 py-2.5 text-right tabular-nums">
                      {idades.depois} anos
                    </td>
                    <td className="px-3.5 py-2.5 text-right font-bold tabular-nums">
                      {idades.total} anos
                    </td>
                    <td className="px-3.5 py-2.5">
                      <Ref
                        hostBridge={hostBridge}
                        referencia={r(
                          'gen',
                          'Gênesis',
                          5,
                          linha.patriarca.versiculo,
                          `Gn 5:${linha.patriarca.versiculo}`,
                        )}
                        contexto={`${linha.patriarca.nome} em Gênesis 5`}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="space-y-2.5 sm:hidden">
          {linhas.map((linha) => {
            const idades = linha.patriarca.idades[tradicao]!;
            return (
              <div
                key={linha.patriarca.nome}
                className="rounded-xl border border-[#E6E4DC] bg-[#FAFAF7] p-3.5 dark:border-[#323B36] dark:bg-[#242B27]"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-serif text-[17px] font-semibold text-[#1D2618] dark:text-[#F0EDE4]">
                    {linha.posicao}ª · {linha.patriarca.nome}
                  </p>
                  <Ref
                    hostBridge={hostBridge}
                    referencia={r(
                      'gen',
                      'Gênesis',
                      5,
                      linha.patriarca.versiculo,
                      `Gn 5:${linha.patriarca.versiculo}`,
                    )}
                    contexto={`${linha.patriarca.nome} em Gênesis 5`}
                  />
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-[#3E463B] dark:text-[#D5DAD2]">
                  Gerou {linha.patriarca.descendente} aos{' '}
                  <strong className="tabular-nums">{idades.gerar} anos</strong>,
                  viveu mais{' '}
                  <strong className="tabular-nums">{idades.depois} anos</strong>{' '}
                  — total de{' '}
                  <strong className="tabular-nums">{idades.total} anos</strong>.
                </p>
              </div>
            );
          })}
        </div>

        <ul className="space-y-1.5 text-xs leading-relaxed text-[#5C6458] dark:text-[#B5BDB6]">
          {PATRIARCAS_GN5.filter((patriarca) => patriarca.observacao).map(
            (patriarca) => (
              <li key={patriarca.nome}>
                <strong>{patriarca.nome}:</strong> {patriarca.observacao}
              </li>
            ),
          )}
          <li>
            “Idade ao gerar” é a idade no nascimento do descendente
            mencionado na lista — não necessariamente o primeiro filho,
            pois o texto registra outros filhos e filhas sem nomeá-los.
          </li>
        </ul>
      </section>

      {/* Calculadora cronológica */}
      <section
        id="genealogias-adao-noe-calculadora"
        className="scroll-mt-20 space-y-4 rounded-2xl border border-[#3A2E18] bg-[#14100A] p-5 sm:p-6"
      >
        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#DFB85C]">
            Publicação I · calculadora cronológica
          </p>
          <h3 className="font-serif text-[26px] font-semibold leading-tight text-[#F5EBD0]">
            Somando as gerações, passo a passo
          </h3>
          <p className="max-w-3xl text-sm leading-relaxed text-[#E8DFC8]">
            Na tradição em uso ({nomeTradicao}), cada intervalo é a idade
            do patriarca ao gerar o descendente mencionado. A soma é
            cálculo sobre os números do texto — não é data do calendário
            moderno nem hipótese disfarçada de fato.
          </p>
        </div>

        <div
          className="flex flex-wrap gap-1.5"
          role="group"
          aria-label="Patriarca da calculadora"
        >
          {linhas.map((linha) => {
            const id = linha.patriarca.nome.toLowerCase();
            const ativa = linhaEscolhida.patriarca.nome === linha.patriarca.nome;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setPessoaCalculadora(id)}
                aria-pressed={ativa}
                className={`min-h-[44px] cursor-pointer rounded-lg border px-3.5 py-2 text-xs font-bold transition-colors ${
                  ativa
                    ? 'border-[#DFB85C] bg-[#DFB85C] text-[#131715]'
                    : 'border-white/25 bg-white/5 text-[#F5EBD0] hover:border-[#DFB85C]'
                }`}
              >
                {linha.patriarca.nome}
              </button>
            );
          })}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              rotulo: `Nascimento de ${linhaEscolhida.patriarca.nome}`,
              valor: `ano ${linhaEscolhida.nascimento.toLocaleString('pt-BR')}`,
              nota: 'contado desde Adão, na tradição em uso',
            },
            {
              rotulo: 'Intervalo da geração anterior',
              valor:
                indiceEscolhido === 0
                  ? '—'
                  : `${intervaloAnterior.toLocaleString('pt-BR')} anos`,
              nota:
                indiceEscolhido === 0
                  ? 'Adão abre a contagem'
                  : `idade de ${linhas[indiceEscolhido - 1].patriarca.nome} ao gerar ${linhaEscolhida.patriarca.nome}`,
            },
            {
              rotulo: `Idade ao gerar ${linhaEscolhida.patriarca.descendente}`,
              valor: `${linhaEscolhida.gerar.toLocaleString('pt-BR')} anos`,
              nota: 'descendente mencionado, não primeiro filho',
            },
            {
              rotulo: 'Fim da vida na contagem',
              valor: `ano ${linhaEscolhida.fim.toLocaleString('pt-BR')}`,
              nota:
                linhaEscolhida.patriarca.nome === 'Enoque'
                  ? 'transladado, sem o refrão “e morreu”'
                  : `total de ${linhaEscolhida.patriarca.idades[tradicao]!.total.toLocaleString('pt-BR')} anos de vida`,
            },
          ].map((cartao) => (
            <div
              key={cartao.rotulo}
              className="rounded-xl border border-white/15 bg-white/5 p-4"
            >
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#C9B98F]">
                {cartao.rotulo}
              </p>
              <p className="mt-1 font-serif text-[24px] font-semibold tabular-nums text-[#F5EBD0]">
                {cartao.valor}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#C9B98F]">
                {cartao.nota}
              </p>
            </div>
          ))}
        </div>

        <ol className="space-y-1.5 text-sm leading-relaxed text-[#E8DFC8]">
          {linhas.slice(0, -1).map((linha, indice) => (
            <li
              key={linha.patriarca.nome}
              className="flex flex-wrap items-baseline gap-x-2 tabular-nums"
            >
              <span className="font-serif font-semibold text-[#F5EBD0]">
                {linha.patriarca.nome}
              </span>
              <span>
                gera {linha.patriarca.descendente} aos {linha.gerar} anos
              </span>
              <span aria-hidden="true" className="text-[#DFB85C]">→</span>
              <span>
                {linha.patriarca.descendente} nasce no ano{' '}
                {linhas[indice + 1].nascimento.toLocaleString('pt-BR')}
              </span>
            </li>
          ))}
          <li className="border-t border-white/15 pt-2 tabular-nums">
            <strong className="text-[#F5EBD0]">Total até Noé:</strong>{' '}
            {nascimentoNoe.toLocaleString('pt-BR')} anos desde Adão.{' '}
            <strong className="text-[#F5EBD0]">Até o Dilúvio:</strong>{' '}
            {nascimentoNoe.toLocaleString('pt-BR')} + 600 ={' '}
            {anoDiluvio.toLocaleString('pt-BR')} anos, na tradição em uso (
            {nomeTradicao}).
          </li>
        </ol>
      </section>

      {/* Sobreposição de gerações */}
      <section
        id="genealogias-adao-noe-sobreposicao"
        className="scroll-mt-20 space-y-4 rounded-2xl border border-[#E6E4DC] bg-white p-5 shadow-sm dark:border-[#323B36] dark:bg-[#1D2320] sm:p-6"
      >
        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#A6843E] dark:text-[#DFB85C]">
            Publicação I · sobreposição de gerações
          </p>
          <h3 className="font-serif text-[26px] font-semibold leading-tight text-[#1D2618] dark:text-[#F0EDE4]">
            Quem viveu na mesma época?
          </h3>
          <p className="max-w-3xl text-sm leading-relaxed text-[#5C6458] dark:text-[#B5BDB6]">
            Com vidas de séculos, as gerações se sobrepõem largamente. Na
            tradição em uso ({nomeTradicao}), Adão alcança até{' '}
            {ultimoAlcance.patriarca.nome} — {alcanceDeAdao.length}{' '}
            gerações contando com ele — e, quando Noé nasce, ainda vivem{' '}
            {contemporaneosDeNoe
              .map((linha) => linha.patriarca.nome)
              .join(', ')}
            . Cada barra vai do nascimento ao fim da vida na contagem
            desde Adão; a marca dourada é o ano do Dilúvio.
          </p>
        </div>

        <div className="space-y-2" aria-label="Gráfico das vidas sobrepostas">
          {linhas.map((linha) => {
            const escala = anoDiluvio;
            const esquerda = (linha.nascimento / escala) * 100;
            const largura = Math.max(
              ((Math.min(linha.fim, escala) - linha.nascimento) / escala) *
                100,
              1.5,
            );
            return (
              <div key={linha.patriarca.nome} className="space-y-0.5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-xs">
                  <span className="font-serif text-[17px] font-semibold text-[#1D2618] dark:text-[#F0EDE4]">
                    {linha.patriarca.nome}
                  </span>
                  <span className="tabular-nums text-[#5C6458] dark:text-[#B5BDB6]">
                    ano {linha.nascimento.toLocaleString('pt-BR')} –{' '}
                    {linha.fim.toLocaleString('pt-BR')}
                    {linha.patriarca.nome === 'Enoque' ? ' · transladado' : ''}
                  </span>
                </div>
                <div className="relative h-3.5 rounded-full bg-[#EFECE2] dark:bg-[#242B27]">
                  <div
                    className="absolute top-0 h-full rounded-full bg-gradient-to-r from-[#A6843E] to-[#DFB85C]"
                    style={{ left: `${esquerda}%`, width: `${largura}%` }}
                  />
                  <div
                    aria-hidden="true"
                    className="absolute top-[-3px] h-[20px] w-[2px] bg-[#8A6D2F] dark:bg-[#DFB85C]"
                    style={{ left: 'calc(100% - 2px)' }}
                  />
                </div>
              </div>
            );
          })}
          <p className="pt-1 text-right text-xs font-bold tabular-nums text-[#8A6D2F] dark:text-[#DFB85C]">
            Dilúvio · ano {anoDiluvio.toLocaleString('pt-BR')}
          </p>
        </div>

        <p className="max-w-3xl text-sm leading-relaxed text-[#3E463B] dark:text-[#D5DAD2]">
          A leitura é simples e profunda: a memória das origens não
          precisava atravessar dezenas de bocas. Na contagem do Texto
          Massorético, Adão vive até os dias de Lameque, pai de Noé, e
          Matusalém atravessa quase todo o caminho entre Enoque e o
          Dilúvio. O gráfico muda com a tradição escolhida na tabela —
          os números nunca são misturados.
        </p>
      </section>

      {/* Curiosidades */}
      <section
        id="genealogias-adao-noe-curiosidades"
        className="scroll-mt-20 space-y-5 rounded-2xl border border-[#E6E4DC] bg-white p-5 shadow-sm dark:border-[#323B36] dark:bg-[#1D2320] sm:p-6"
      >
        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#A6843E] dark:text-[#DFB85C]">
            Publicação I · curiosidades investigadas
          </p>
          <h3 className="font-serif text-[26px] font-semibold leading-tight text-[#1D2618] dark:text-[#F0EDE4]">
            Perguntas das primeiras gerações
          </h3>
        </div>
        {CURIOSIDADES.map((secao) => (
          <article key={secao.titulo} className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h4 className="font-serif text-[21px] font-semibold leading-snug text-[#1D2618] dark:text-[#F0EDE4]">
                {secao.titulo}
              </h4>
              <Selo>{secao.selo}</Selo>
            </div>
            {secao.paragrafos.map((paragrafo) => (
              <p
                key={paragrafo.slice(0, 40)}
                className="max-w-3xl text-sm leading-relaxed text-[#3E463B] dark:text-[#D5DAD2]"
              >
                {paragrafo}
              </p>
            ))}
            <div className="flex flex-wrap gap-1.5">
              {secao.referencias.map((referencia) => (
                <Ref
                  key={referencia.rotulo}
                  hostBridge={hostBridge}
                  referencia={referencia}
                  contexto={secao.titulo}
                />
              ))}
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
