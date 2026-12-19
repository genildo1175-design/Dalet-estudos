import { useMemo, useState } from 'react';
import type { GenealogyHostBridge } from './contracts';
import {
  PATRIARCAS_GN11,
  PATRIARCAS_GN5,
  TRADICOES,
  montarCronologiaCompleta,
  montarCronologiaGn5,
  type Tradicao,
} from './cronologiaTradicoes';
import {
  Figura,
  Ref,
  Selo,
  r,
  type SecaoArtigo,
} from './RevistaGenealogiasUi';
import IMG_NOE from '../../assets/images/genealogias/noe-familia-arca.webp';
import IMG_BABEL from '../../assets/images/genealogias/babel-dispersao.webp';
import IMG_TERA from '../../assets/images/genealogias/tera-abraao-caravana.webp';

/**
 * DALET | GENEALOGIAS, lote 3 (19 dez 2026): Publicação II —
 * Noé até Abraão (Gênesis 6–11) e laboratório cronológico das
 * tradições textuais. Artigo aprofundado, origem das nações,
 * Babel, tabela de Gênesis 11, seção das lacunas e comparação
 * Massorético × Samaritano × Septuaginta em conjuntos
 * separados, nunca misturados nem somados entre tradições,
 * reaproveitando os números estruturados do lote 2 sem
 * duplicar dados. Nenhuma lacuna é preenchida com nome ou
 * data inventada; nenhuma data absoluta é apresentada como
 * certeza. Referência clicável abre a janela flutuante já
 * existente. Sem tocar no core.
 */

const ARTIGO: SecaoArtigo[] = [
  {
    titulo: 'Noé: justo em suas gerações, aliança depois das águas',
    selo: 'Texto bíblico',
    paragrafos: [
      'A segunda publicação começa onde a primeira terminou: na porta da arca. Noé é apresentado como “varão justo e perfeito em suas gerações” e, como Enoque, “andou com Deus”. Aos 600 anos ele entra na arca com a mulher, os três filhos e as noras; um ano e dez dias depois, a terra está seca e a família sai para um mundo lavado. A primeira coisa que Noé faz fora da arca é levantar um altar — e Deus responde com bênção, aliança e o arco nas nuvens como sinal.',
      'A bênção repete a do jardim: “Frutificai e multiplicai-vos, e enchei a terra”. Mas o mundo pós-diluviano já não é o Éden: há medo entre homem e animal, permissão de carne com proibição do sangue e a exigência da vida de quem derrama sangue humano, “porque Deus fez o homem à sua imagem”. Noé vive 350 anos depois do Dilúvio, 950 ao todo, e morre tendo visto o começo da dispersão dos povos que Gênesis 10 e 11 vão contar.',
    ],
    referencias: [
      r('gen', 'Gênesis', 6, 9, 'Gênesis 6:9'),
      r('gen', 'Gênesis', 7, 6, 'Gênesis 7:6'),
      r('gen', 'Gênesis', 8, 20, 'Gênesis 8:20'),
      r('gen', 'Gênesis', 9, 1, 'Gênesis 9:1'),
      r('gen', 'Gênesis', 9, 13, 'Gênesis 9:13'),
      r('gen', 'Gênesis', 9, 29, 'Gênesis 9:29'),
    ],
  },
  {
    titulo: 'Sem, Cam e Jafé: três filhos, três destinos',
    selo: 'Texto bíblico',
    paragrafos: [
      'Dos três filhos de Noé saem, segundo Gênesis 10:32, as famílias que povoam a terra. O episódio da vinha e da nudez de Noé marca os destinos: Cam vê a nudez do pai e conta aos irmãos; Sem e Jafé cobrem o pai andando de costas, sem olhar. Ao acordar, Noé amaldiçoa Canaã, filho de Cam — a maldição recai sobre Canaã, não sobre Cam inteiro —, bendiz o Deus de Sem e pede que Deus dilate Jafé e que ele habite nas tendas de Sem.',
      'A ordem dos nomes varia: Gênesis 5:32 e 9:18 listam Sem, Cam e Jafé; Gênesis 10:21 chama Jafé de “o mais velho” numa tradução possível do hebraico, e o assunto é debatido. Esta revista declara o debate e não finge ordem de nascimento que o texto não fecha. O que o texto fecha é o papel de cada ramo: de Jafé, os povos das costas e do norte; de Cam, Egito, Cuxe, Pute e Canaã; de Sem, os povos do oriente e a linhagem que chega a Abraão.',
    ],
    referencias: [
      r('gen', 'Gênesis', 9, 18, 'Gênesis 9:18'),
      r('gen', 'Gênesis', 9, 22, 'Gênesis 9:22'),
      r('gen', 'Gênesis', 9, 25, 'Gênesis 9:25'),
      r('gen', 'Gênesis', 9, 27, 'Gênesis 9:27'),
      r('gen', 'Gênesis', 10, 32, 'Gênesis 10:32'),
    ],
  },
  {
    titulo: 'A origem das nações: a tábua de Gênesis 10',
    selo: 'Texto bíblico',
    paragrafos: [
      'Gênesis 10 é chamado de “tábua das nações”: cerca de setenta nomes de filhos, netos e povos, organizados pelos três filhos de Noé, “cada um segundo a sua língua, segundo as suas famílias, nas suas nações”. Não é uma lista de indivíduos apenas — muitos nomes são povos e lugares: Mizraim é o Egito, Cuxe é a região ao sul do Egito, Assur é a Assíria. Transformar cada nome em fronteira moderna exata seria forçar o texto; a revista apresenta os nomes como o texto os apresenta e declara a identificação quando ela é segura.',
      'No meio da lista aparece Ninrode, filho de Cuxe, “poderoso caçador diante do Senhor”, cujo reino começa em Babel, Ereque, Acade e Calné, na terra de Sinar, e se estende a Nínive. E aparece também, quase escondido, o fio que importa para a genealogia: Sem gera Arfaxade, Arfaxade gera Salá, Salá gera Éber — e Éber tem dois filhos, Pelegue, “porque nos seus dias se repartiu a terra”, e Joctã, pai de treze filhos que habitam do oriente. A dispersão de Babel já está anunciada dentro da própria lista das nações.',
    ],
    referencias: [
      r('gen', 'Gênesis', 10, 5, 'Gênesis 10:5'),
      r('gen', 'Gênesis', 10, 8, 'Gênesis 10:8'),
      r('gen', 'Gênesis', 10, 10, 'Gênesis 10:10'),
      r('gen', 'Gênesis', 10, 21, 'Gênesis 10:21'),
      r('gen', 'Gênesis', 10, 25, 'Gênesis 10:25'),
      r('gen', 'Gênesis', 10, 32, 'Gênesis 10:32'),
    ],
  },
  {
    titulo: 'Torre de Babel: um só povo, uma só língua, dispersão',
    selo: 'Texto bíblico',
    paragrafos: [
      'Gênesis 11 volta atrás no tempo em relação à lista das nações: “era toda a terra de uma mesma língua”. Viajando do oriente, os homens acham uma planície em Sinar e decidem construir cidade e torre “cujo cume toque nos céus”, para fazerem nome para si e não serem espalhados. O projeto é o inverso da bênção de encher a terra: concentração, nome próprio e segurança sem Deus. A resposta divina é confundir a língua e espalhá-los — exatamente o que eles temiam, agora como juízo e, ao mesmo tempo, como cumprimento da ordem de encher a terra.',
      'O nome Babel é explicado pelo texto com um jogo de palavras hebraico: porque ali o Senhor confundiu — balal — a língua de toda a terra. A tradição de identificar a torre com um zigurate específico da Babilônia é hipótese arqueológica declarada como tal; o texto não dá altura, material além de tijolo e betume, nem data. O que ele dá é a teologia da dispersão: os povos de Gênesis 10 existem separados porque a unidade contra Deus foi quebrada — e é a partir de um desses povos dispersos, a família de Terá, que Deus chamará Abraão para abençoar “todas as famílias da terra”.',
    ],
    referencias: [
      r('gen', 'Gênesis', 11, 1, 'Gênesis 11:1'),
      r('gen', 'Gênesis', 11, 4, 'Gênesis 11:4'),
      r('gen', 'Gênesis', 11, 7, 'Gênesis 11:7'),
      r('gen', 'Gênesis', 11, 9, 'Gênesis 11:9'),
      r('gen', 'Gênesis', 12, 3, 'Gênesis 12:3'),
    ],
  },
  {
    titulo: 'De Sem a Terá: a linhagem estreita depois da dispersão',
    selo: 'Texto bíblico',
    paragrafos: [
      'Depois de Babel, a câmera fecha: Gênesis 11:10–26 retoma a fórmula de Gênesis 5 — idade ao gerar o descendente mencionado, anos depois, outros filhos e filhas — mas sem o refrão “e morreu” e com vidas cada vez mais curtas. Sem vive 600 anos; Arfaxade, 438 no Texto Massorético; Éber, 464; Pelegue e Reú, 239; Serugue, 230; Naor, 148. A longevidade desce em degraus do mundo antediluviano para o mundo de Abraão, que viverá 175 anos.',
      'Os nomes guardam ecos da geografia: Serugue, Naor e Terá reaparecem como nomes de lugares e de pessoas na família de Abraão — Naor é também o irmão de Abraão e o avô de Rebeca. A lista termina em Terá, pai de Abrão, Naor e Harã. Harã morre em Ur dos caldeus, diante do pai; Terá toma Abrão, Sarai e Ló e sai de Ur para ir a Canaã, mas para em Harã, onde morre aos 205 anos no Texto Massorético e na Septuaginta, 145 no Pentateuco Samaritano. A próxima publicação começa com a chamada que tira Abraão de Harã.',
    ],
    referencias: [
      r('gen', 'Gênesis', 11, 10, 'Gênesis 11:10'),
      r('gen', 'Gênesis', 11, 16, 'Gênesis 11:16'),
      r('gen', 'Gênesis', 11, 24, 'Gênesis 11:24'),
      r('gen', 'Gênesis', 11, 28, 'Gênesis 11:28'),
      r('gen', 'Gênesis', 11, 31, 'Gênesis 11:31'),
      r('gen', 'Gênesis', 11, 32, 'Gênesis 11:32'),
      r('gen', 'Gênesis', 25, 7, 'Gênesis 25:7'),
    ],
  },
];

interface RamoNacoes {
  titulo: string;
  chamada: string;
  nomes: string;
  nota: string;
  referencia: ReturnType<typeof r>;
}

const RAMOS_NACOES: RamoNacoes[] = [
  {
    titulo: 'Filhos de Jafé',
    chamada: 'Os povos das costas e do norte',
    nomes:
      'Gômer, Magogue, Madai, Javã, Tubal, Meseque e Tiras; de Gômer: Asquenaz, Rifate e Togarma; de Javã: Elisá, Társis, Quitim e Dodanim.',
    nota: '“Por estes foram repartidas as ilhas das nações” (Gn 10:5). Identificações modernas de cada nome são debatidas e não são afirmadas aqui como fronteira.',
    referencia: r('gen', 'Gênesis', 10, 2, 'Gênesis 10:2'),
  },
  {
    titulo: 'Filhos de Cam',
    chamada: 'Egito, Cuxe, Pute e Canaã',
    nomes:
      'Cuxe, Mizraim (Egito), Pute e Canaã; de Cuxe: Sebá, Havilá, Sabtá, Raamá, Sabtecá e Ninrode; de Mizraim: Ludim, Anamim, Leabim, Naftuim, Patrusim, Casluim e Caftorim; de Canaã: Sidom, Hete e os povos da terra prometida.',
    nota: 'A maldição de Gênesis 9 recai sobre Canaã, não sobre todos os filhos de Cam; a lista inclui o Egito e povos africanos sem maldição sobre eles.',
    referencia: r('gen', 'Gênesis', 10, 6, 'Gênesis 10:6'),
  },
  {
    titulo: 'Filhos de Sem',
    chamada: 'O oriente e a linhagem de Abraão',
    nomes:
      'Elão, Assur, Arfaxade, Lude e Arã; de Arã: Uz, Hul, Geter e Más; Arfaxade gera Salá, Salá gera Éber; Éber gera Pelegue e Joctã, pai de treze filhos do oriente.',
    nota: 'É deste ramo que sai a linhagem de Gênesis 11 até Terá e Abraão; os demais ramos de Sem também são povos reais na lista, não figurantes.',
    referencia: r('gen', 'Gênesis', 10, 22, 'Gênesis 10:22'),
  },
];

const LACUNAS: SecaoArtigo[] = [
  {
    titulo: 'Gerações omitidas: a lista escolhe o fio, não a árvore inteira',
    selo: 'Texto bíblico',
    paragrafos: [
      'Gênesis 5 e 11 dizem, de cada patriarca, que ele teve “outros filhos e filhas” — e não nomeiam nenhum. A genealogia segue um único fio, o do descendente mencionado, e deixa de fora irmãos, irmãs, esposas e famílias inteiras. Isso não é defeito do registro: é o propósito dele. A lista quer mostrar a linha da promessa e medir o tempo entre os marcos, não catalogar a humanidade inteira. Quem lê a lista como árvore completa vai inventar o que ela nunca prometeu contar.',
    ],
    referencias: [
      r('gen', 'Gênesis', 5, 4, 'Gênesis 5:4'),
      r('gen', 'Gênesis', 11, 11, 'Gênesis 11:11'),
    ],
  },
  {
    titulo: '“Gerou” e “filho de”: nem sempre pai imediato',
    selo: 'Texto + observação',
    paragrafos: [
      'Na linguagem bíblica, “filho de” pode significar descendente distante — Jesus é chamado “filho de Davi” e “filho de Abraão” séculos depois — e “gerou” pode ligar um ancestral ao descendente que importa para a linha, saltando elos. Mateus faz isso abertamente ao omitir reis conhecidos entre Jorão e Uzias. Em Gênesis 5 e 11, as idades de gerar amarram cada elo ao seguinte e sugerem pai imediato, mas a revista declara a observação: a fórmula, sozinha, não prova que nenhum elo foi saltado; quem calcula a soma calcula sobre os elos registrados.',
    ],
    referencias: [
      r('mat', 'Mateus', 1, 1, 'Mateus 1:1'),
      r('mat', 'Mateus', 1, 8, 'Mateus 1:8'),
      r('gen', 'Gênesis', 11, 10, 'Gênesis 11:10'),
    ],
  },
  {
    titulo: 'Biológica, familiar, legal e dinástica: quatro genealogias',
    selo: 'Interpretação declarada',
    paragrafos: [
      'Nem toda genealogia mede sangue. A biológica registra quem gerou quem; a familiar registra a casa, incluindo adoção e casamento; a legal registra direitos — herança, primogenitura, sacerdócio; a dinástica registra sucessão ao trono, que pode passar por usurpação, regência e reis sem filho sucessor. As listas de Gênesis 5 e 11 são apresentadas como linhagem de pai para filho com idades; as dos reis misturam família e trono; as de Esdras servem para provar pertencimento e função. Confundir os tipos produz perguntas que o texto nunca tentou responder — e respostas inventadas.',
    ],
    referencias: [
      r('gen', 'Gênesis', 5, 1, 'Gênesis 5:1'),
      r('esd', 'Esdras', 2, 62, 'Esdras 2:62'),
    ],
  },
  {
    titulo: 'O que não se preenche: nomes, datas e mapas inventados',
    selo: 'Regra desta revista',
    paragrafos: [
      'Onde a genealogia cala, esta revista cala junto: não inventa o nome da mulher de Noé, não dá data de calendário para Babel, não desenha fronteira moderna para cada filho de Jafé e não soma números de tradições diferentes para fechar uma conta bonita. Lacuna declarada é informação honesta; lacuna preenchida com invenção é erro com aparência de erudição. O laboratório abaixo mostra exatamente o que cada tradição permite somar — e onde a soma depende de pressuposto, como a idade de Terá quando Abrão nasceu.',
    ],
    referencias: [
      r('gen', 'Gênesis', 7, 13, 'Gênesis 7:13'),
      r('gen', 'Gênesis', 11, 26, 'Gênesis 11:26'),
    ],
  },
];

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

interface PessoaLaboratorio {
  id: string;
  nome: string;
  /** Nascimento na contagem desde Adão, por tradição. */
  nascimento: Record<Tradicao, number>;
  descendente: string;
  idadeAoGerar: Record<Tradicao, number | null>;
  intervaloAnterior: Record<Tradicao, number | null>;
  referencia: ReturnType<typeof r>;
  confiabilidade: string;
}

function montarLaboratorio(): PessoaLaboratorio[] {
  const tradicoes: Tradicao[] = ['massoretico', 'samaritano', 'septuaginta'];
  const pessoas: PessoaLaboratorio[] = [];

  for (const [indice, patriarca] of PATRIARCAS_GN5.entries()) {
    const nascimento = {} as Record<Tradicao, number>;
    const idadeAoGerar = {} as Record<Tradicao, number | null>;
    const intervaloAnterior = {} as Record<Tradicao, number | null>;
    for (const tradicao of tradicoes) {
      const { linhas } = montarCronologiaGn5(tradicao);
      nascimento[tradicao] = linhas[indice].nascimento;
      idadeAoGerar[tradicao] = patriarca.idades[tradicao]?.gerar ?? null;
      intervaloAnterior[tradicao] =
        indice === 0 ? null : linhas[indice - 1].gerar;
    }
    pessoas.push({
      id: patriarca.nome.toLowerCase(),
      nome: patriarca.nome,
      nascimento,
      descendente: patriarca.descendente,
      idadeAoGerar,
      intervaloAnterior,
      referencia: r(
        'gen',
        'Gênesis',
        5,
        patriarca.versiculo,
        `Gn 5:${patriarca.versiculo}`,
      ),
      confiabilidade:
        patriarca.nome === 'Noé'
          ? 'Os três filhos são nomeados juntos aos 500 anos; a soma usa o Dilúvio aos 600, não o nascimento de Sem.'
          : 'Idade de gerar registrada em Gênesis 5; soma dentro de uma só tradição.',
    });
  }

  for (const patriarca of PATRIARCAS_GN11) {
    const nascimento = {} as Record<Tradicao, number>;
    const idadeAoGerar = {} as Record<Tradicao, number | null>;
    const intervaloAnterior = {} as Record<Tradicao, number | null>;
    for (const tradicao of tradicoes) {
      const completa = montarCronologiaCompleta(tradicao);
      nascimento[tradicao] =
        completa.nascimentosGn11.get(patriarca.nome) ?? Number.NaN;
      idadeAoGerar[tradicao] = patriarca.idades[tradicao]?.gerar ?? null;
      const indice = PATRIARCAS_GN11.indexOf(patriarca);
      if (patriarca.nome === 'Sem') {
        intervaloAnterior[tradicao] = null;
      } else {
        // Intervalo anterior é a idade de gerar do pai na lista,
        // pulando Cainã II onde ele não consta na tradição.
        let anterior: number | null = null;
        for (let i = indice - 1; i >= 0; i -= 1) {
          const idades = PATRIARCAS_GN11[i].idades[tradicao];
          if (idades) {
            anterior = idades.gerar;
            break;
          }
        }
        intervaloAnterior[tradicao] = anterior;
      }
    }
    pessoas.push({
      id: patriarca.nome.toLowerCase(),
      nome: patriarca.nome,
      nascimento,
      descendente: patriarca.descendente,
      idadeAoGerar,
      intervaloAnterior,
      referencia: r(
        'gen',
        'Gênesis',
        11,
        patriarca.versiculo,
        `Gn 11:${patriarca.versiculo}`,
      ),
      confiabilidade:
        patriarca.nome === 'Cainã II'
          ? 'Consta só na Septuaginta (e em Lucas 3:36); nas outras tradições não há número para somar.'
          : patriarca.nome === 'Sem'
            ? 'Posição estimada: 100 anos quando Arfaxade nasce, dois anos depois do Dilúvio (Gn 11:10).'
            : patriarca.nome === 'Terá'
              ? 'Os três filhos são nomeados juntos aos 70 anos; o ano de nascimento de Abrão depende do modelo declarado abaixo.'
              : 'Idade de gerar registrada em Gênesis 11; soma dentro de uma só tradição.',
    });
  }

  // Abraão, Isaque e Jacó: intervalos registrados fora de Gn 11,
  // iguais nas três tradições para este trecho.
  const extras: Array<{
    id: string;
    nome: string;
    descendente: string;
    idadeAoGerar: number | null;
    intervaloAnterior: number;
    referencia: ReturnType<typeof r>;
    confiabilidade: string;
  }> = [
    {
      id: 'abraão',
      nome: 'Abraão',
      descendente: 'Isaque',
      idadeAoGerar: 100,
      intervaloAnterior: 70,
      referencia: r('gen', 'Gênesis', 21, 5, 'Gênesis 21:5'),
      confiabilidade:
        'Nascimento somado com Terá aos 70 anos nomeados; se Abrão nasceu quando Terá tinha 130, some 60 anos no Massorético e na Septuaginta.',
    },
    {
      id: 'isaque',
      nome: 'Isaque',
      descendente: 'Jacó e Esaú',
      idadeAoGerar: 60,
      intervaloAnterior: 100,
      referencia: r('gen', 'Gênesis', 25, 26, 'Gênesis 25:26'),
      confiabilidade:
        'Abraão tinha 100 anos quando Isaque nasceu (Gn 21:5); Isaque, 60 quando os gêmeos nasceram.',
    },
    {
      id: 'jacó',
      nome: 'Jacó',
      descendente: 'Judá (entre os doze filhos)',
      idadeAoGerar: null,
      intervaloAnterior: 60,
      referencia: r('gen', 'Gênesis', 29, 35, 'Gênesis 29:35'),
      confiabilidade:
        'A idade de Jacó ao gerar Judá não é registrada; a soma para aqui sem inventar intervalo.',
    },
  ];
  for (const extra of extras) {
    const nascimento = {} as Record<Tradicao, number>;
    const idadeAoGerar = {} as Record<Tradicao, number | null>;
    const intervaloAnterior = {} as Record<Tradicao, number | null>;
    for (const tradicao of tradicoes) {
      const completa = montarCronologiaCompleta(tradicao);
      const base = completa.nascimentoAbraaoTera70;
      nascimento[tradicao] =
        extra.id === 'abraão'
          ? base
          : extra.id === 'isaque'
            ? base + 100
            : base + 160;
      idadeAoGerar[tradicao] = extra.idadeAoGerar;
      intervaloAnterior[tradicao] = extra.intervaloAnterior;
    }
    pessoas.push({ ...extra, nascimento, idadeAoGerar, intervaloAnterior });
  }

  return pessoas;
}

const fmt = (valor: number) =>
  Number.isNaN(valor) ? '—' : valor.toLocaleString('pt-BR');

export function NoeAbraao({
  hostBridge,
}: {
  hostBridge: GenealogyHostBridge;
}) {
  const [tradicao, setTradicao] = useState<Tradicao>(tradicaoSalva);
  const [pessoaLab, setPessoaLab] = useState('abraão');
  const nomeTradicao =
    TRADICOES.find((item) => item.id === tradicao)?.nome ?? '';
  const completa = useMemo(
    () => montarCronologiaCompleta(tradicao),
    [tradicao],
  );
  const laboratorio = useMemo(montarLaboratorio, []);
  const pessoa =
    laboratorio.find((item) => item.id === pessoaLab) ??
    laboratorio[laboratorio.length - 1];

  const escolherTradicao = (nova: Tradicao) => {
    setTradicao(nova);
    try {
      window.localStorage.setItem(CHAVE_TRADICAO, nova);
    } catch {
      // Sem armazenamento, a escolha vale nesta abertura.
    }
  };

  const totais = TRADICOES.map((item) => ({
    ...item,
    completa: montarCronologiaCompleta(item.id),
  }));

  return (
    <div className="space-y-5">
      {/* Artigo aprofundado */}
      <section
        id="genealogias-noe-abraao-artigo"
        className="scroll-mt-20 space-y-6 rounded-2xl border border-[#E6E4DC] bg-white p-5 shadow-sm dark:border-[#323B36] dark:bg-[#1D2320] sm:p-6"
      >
        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#A6843E] dark:text-[#DFB85C]">
            Publicação II · artigo
          </p>
          <h3 className="font-serif text-[26px] font-semibold leading-tight text-[#1D2618] dark:text-[#F0EDE4] sm:text-[32px]">
            Noé até Abraão: das águas à chamada
          </h3>
          <p className="max-w-3xl text-sm leading-relaxed text-[#5C6458] dark:text-[#B5BDB6]">
            Gênesis 6–11 conta a saída da arca, os três filhos de Noé, a
            tábua das nações, a torre de Babel e a linhagem estreita de
            Sem até Terá. Toque numa referência para ler o versículo sem
            sair da revista.
          </p>
        </div>

        <Figura
          src={IMG_NOE}
          alt="Noé idoso de rosto inteiro com a família saindo da arca nas montanhas, animais descendo e arco-íris ao fundo"
          legenda="A família de Noé fora da arca — ilustração a partir de Gênesis 8–9, sem retrato histórico."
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
            {indice === 3 ? (
              <Figura
                src={IMG_BABEL}
                alt="Torre antiga inacabada na planície e famílias com caravanas dispersando-se pelos vales ao entardecer"
                legenda="Babel e a dispersão — ilustração a partir de Gênesis 11, sem identificação arqueológica da torre."
              />
            ) : null}
            {indice === 4 ? (
              <Figura
                src={IMG_TERA}
                alt="Terá idoso e Abraão adulto de rostos inteiros conduzindo caravana para fora de cidade mesopotâmica"
                legenda="Terá e Abraão saindo de Ur — ilustração a partir de Gênesis 11:31."
              />
            ) : null}
          </article>
        ))}

        <div className="grid gap-3 lg:grid-cols-3">
          {RAMOS_NACOES.map((ramo) => (
            <article
              key={ramo.titulo}
              className="space-y-2 rounded-xl border border-[#E6E4DC] bg-[#FAFAF7] p-4 dark:border-[#323B36] dark:bg-[#242B27]"
            >
              <h4 className="font-serif text-[19px] font-semibold leading-snug text-[#1D2618] dark:text-[#F0EDE4]">
                {ramo.titulo}
              </h4>
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#A6843E] dark:text-[#DFB85C]">
                {ramo.chamada}
              </p>
              <p className="text-sm leading-relaxed text-[#3E463B] dark:text-[#D5DAD2]">
                {ramo.nomes}
              </p>
              <p className="text-xs leading-relaxed text-[#5C6458] dark:text-[#B5BDB6]">
                {ramo.nota}
              </p>
              <Ref
                hostBridge={hostBridge}
                referencia={ramo.referencia}
                contexto={ramo.titulo}
              />
            </article>
          ))}
        </div>
      </section>

      {/* Tabela de Gênesis 11 */}
      <section
        id="genealogias-noe-abraao-tabela"
        className="scroll-mt-20 space-y-4 rounded-2xl border border-[#E6E4DC] bg-white p-5 shadow-sm dark:border-[#323B36] dark:bg-[#1D2320] sm:p-6"
      >
        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#A6843E] dark:text-[#DFB85C]">
            Publicação II · tabela cronológica
          </p>
          <h3 className="font-serif text-[26px] font-semibold leading-tight text-[#1D2618] dark:text-[#F0EDE4]">
            As gerações de Gênesis 11 e a cronologia pós-diluviana
          </h3>
          <p className="max-w-3xl text-sm leading-relaxed text-[#5C6458] dark:text-[#B5BDB6]">
            Tradição em uso: <strong>{nomeTradicao}</strong>. Sem tinha
            100 anos quando Arfaxade nasceu, dois anos depois do Dilúvio.
            Somando os intervalos desta tradição, do Dilúvio ao
            nascimento de Abrão são{' '}
            <strong className="tabular-nums">
              {fmt(completa.diluvioAteAbraaoTera70)} anos
            </strong>{' '}
            contando Terá aos 70 anos nomeados — modelo declarado, não
            data absoluta nem certeza de calendário.
          </p>
        </div>

        <div
          className="flex flex-wrap gap-1.5"
          role="group"
          aria-label="Tradição textual dos números de Gênesis 11"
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
                <th className="px-3.5 py-2.5 text-right font-serif">
                  Nasce no ano
                </th>
                <th className="px-3.5 py-2.5 font-serif">Referência</th>
              </tr>
            </thead>
            <tbody>
              {PATRIARCAS_GN11.map((patriarca) => {
                const idades = patriarca.idades[tradicao];
                const nascimento =
                  completa.nascimentosGn11.get(patriarca.nome);
                return (
                  <tr
                    key={patriarca.nome}
                    className="border-t border-[#E6E4DC] dark:border-[#323B36]"
                  >
                    <td className="px-3.5 py-2.5 font-serif font-semibold text-[#1D2618] dark:text-[#F0EDE4]">
                      {patriarca.nome}
                    </td>
                    <td className="px-3.5 py-2.5 text-right tabular-nums">
                      {idades ? `${idades.gerar} anos` : 'não consta'}
                    </td>
                    <td className="px-3.5 py-2.5">{patriarca.descendente}</td>
                    <td className="px-3.5 py-2.5 text-right tabular-nums">
                      {idades ? `${idades.depois} anos` : '—'}
                    </td>
                    <td className="px-3.5 py-2.5 text-right font-bold tabular-nums">
                      {idades ? `${idades.total} anos` : '—'}
                    </td>
                    <td className="px-3.5 py-2.5 text-right tabular-nums">
                      {nascimento === undefined
                        ? '—'
                        : fmt(nascimento)}
                    </td>
                    <td className="px-3.5 py-2.5">
                      <Ref
                        hostBridge={hostBridge}
                        referencia={r(
                          'gen',
                          'Gênesis',
                          11,
                          patriarca.versiculo,
                          `Gn 11:${patriarca.versiculo}`,
                        )}
                        contexto={`${patriarca.nome} em Gênesis 11`}
                      />
                    </td>
                  </tr>
                );
              })}
              <tr className="border-t-2 border-[#A6843E] bg-[#FFF8E6] dark:bg-[#2A2110]">
                <td className="px-3.5 py-2.5 font-serif font-semibold text-[#1D2618] dark:text-[#F0EDE4]">
                  Abrão
                </td>
                <td className="px-3.5 py-2.5 text-right tabular-nums">
                  100 anos
                </td>
                <td className="px-3.5 py-2.5">Isaque</td>
                <td className="px-3.5 py-2.5 text-right tabular-nums">
                  75 anos
                </td>
                <td className="px-3.5 py-2.5 text-right font-bold tabular-nums">
                  175 anos
                </td>
                <td className="px-3.5 py-2.5 text-right font-bold tabular-nums">
                  {fmt(completa.nascimentoAbraaoTera70)}
                </td>
                <td className="px-3.5 py-2.5">
                  <Ref
                    hostBridge={hostBridge}
                    referencia={r('gen', 'Gênesis', 21, 5, 'Gn 21:5')}
                    contexto="Abraão gera Isaque"
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="space-y-2.5 sm:hidden">
          {PATRIARCAS_GN11.map((patriarca) => {
            const idades = patriarca.idades[tradicao];
            const nascimento = completa.nascimentosGn11.get(patriarca.nome);
            return (
              <div
                key={patriarca.nome}
                className="rounded-xl border border-[#E6E4DC] bg-[#FAFAF7] p-3.5 dark:border-[#323B36] dark:bg-[#242B27]"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-serif text-[17px] font-semibold text-[#1D2618] dark:text-[#F0EDE4]">
                    {patriarca.nome}
                  </p>
                  <Ref
                    hostBridge={hostBridge}
                    referencia={r(
                      'gen',
                      'Gênesis',
                      11,
                      patriarca.versiculo,
                      `Gn 11:${patriarca.versiculo}`,
                    )}
                    contexto={`${patriarca.nome} em Gênesis 11`}
                  />
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-[#3E463B] dark:text-[#D5DAD2]">
                  {idades ? (
                    <>
                      Gerou {patriarca.descendente} aos{' '}
                      <strong className="tabular-nums">
                        {idades.gerar} anos
                      </strong>
                      , viveu mais{' '}
                      <strong className="tabular-nums">
                        {idades.depois} anos
                      </strong>{' '}
                      — total de{' '}
                      <strong className="tabular-nums">
                        {idades.total} anos
                      </strong>
                      {nascimento !== undefined
                        ? `; nasce no ano ${fmt(nascimento)} desde Adão.`
                        : '.'}
                    </>
                  ) : (
                    <>Não consta nesta tradição; nenhum número é inventado.</>
                  )}
                </p>
              </div>
            );
          })}
        </div>

        <ul className="space-y-1.5 text-xs leading-relaxed text-[#5C6458] dark:text-[#B5BDB6]">
          {PATRIARCAS_GN11.filter((patriarca) => patriarca.observacao).map(
            (patriarca) => (
              <li key={patriarca.nome}>
                <strong>{patriarca.nome}:</strong> {patriarca.observacao}
              </li>
            ),
          )}
          <li>
            “Nasce no ano” é a contagem desde Adão dentro da tradição em
            uso, somando Gênesis 5 e 11 sem misturar tradições — não é
            ano do calendário moderno.
          </li>
        </ul>
      </section>

      {/* O que a genealogia não conta */}
      <section
        id="genealogias-noe-abraao-lacunas"
        className="scroll-mt-20 space-y-5 rounded-2xl border border-[#E6E4DC] bg-white p-5 shadow-sm dark:border-[#323B36] dark:bg-[#1D2320] sm:p-6"
      >
        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#A6843E] dark:text-[#DFB85C]">
            Publicação II · investigação
          </p>
          <h3 className="font-serif text-[26px] font-semibold leading-tight text-[#1D2618] dark:text-[#F0EDE4]">
            O que a genealogia não conta
          </h3>
        </div>
        {LACUNAS.map((secao) => (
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

      {/* Laboratório cronológico das tradições */}
      <section
        id="genealogias-laboratorio-tradicoes"
        className="scroll-mt-20 space-y-5 rounded-2xl border border-[#3A2E18] bg-[#14100A] p-5 sm:p-6"
      >
        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#DFB85C]">
            Laboratório cronológico · tradições textuais
          </p>
          <h3 className="font-serif text-[26px] font-semibold leading-tight text-[#F5EBD0]">
            Massorético × Samaritano × Septuaginta, sem misturar
          </h3>
          <p className="max-w-3xl text-sm leading-relaxed text-[#E8DFC8]">
            Os números de Gênesis 5 e 11 chegaram em três conjuntos
            antigos. Cada conjunto soma sozinho: nunca se soma número de
            uma tradição com número de outra. Escolha uma pessoa e veja
            a posição dela em cada contagem, com a confiabilidade
            declarada.
          </p>
        </div>

        <div
          className="flex flex-wrap gap-1.5"
          role="group"
          aria-label="Pessoa do laboratório cronológico"
        >
          {laboratorio.map((item) => {
            const ativa = pessoa.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setPessoaLab(item.id)}
                aria-pressed={ativa}
                className={`min-h-[44px] cursor-pointer rounded-lg border px-3.5 py-2 text-xs font-bold transition-colors ${
                  ativa
                    ? 'border-[#DFB85C] bg-[#DFB85C] text-[#131715]'
                    : 'border-white/25 bg-white/5 text-[#F5EBD0] hover:border-[#DFB85C]'
                }`}
              >
                {item.nome}
              </button>
            );
          })}
        </div>

        <div className="grid gap-3 lg:grid-cols-3">
          {TRADICOES.map((item) => (
            <article
              key={item.id}
              className="space-y-2 rounded-xl border border-white/15 bg-white/5 p-4"
            >
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#C9B98F]">
                {item.nome}
              </p>
              <p className="font-serif text-[24px] font-semibold leading-tight text-[#F5EBD0]">
                {pessoa.nome} nasce no ano{' '}
                <span className="tabular-nums">
                  {fmt(pessoa.nascimento[item.id])}
                </span>
              </p>
              <ul className="space-y-1 text-sm leading-relaxed text-[#E8DFC8]">
                <li className="tabular-nums">
                  Intervalo da geração anterior:{' '}
                  {pessoa.intervaloAnterior[item.id] === null
                    ? '—'
                    : `${fmt(pessoa.intervaloAnterior[item.id]!)} anos`}
                </li>
                <li className="tabular-nums">
                  Idade ao gerar {pessoa.descendente}:{' '}
                  {pessoa.idadeAoGerar[item.id] === null
                    ? 'não registrada nesta tradição'
                    : `${fmt(pessoa.idadeAoGerar[item.id]!)} anos`}
                </li>
                <li>
                  Soma acumulada desde Adão, só com números desta
                  tradição.
                </li>
              </ul>
            </article>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Ref
            hostBridge={hostBridge}
            referencia={pessoa.referencia}
            contexto={`${pessoa.nome} no laboratório cronológico`}
          />
          <p className="max-w-3xl text-sm leading-relaxed text-[#E8DFC8]">
            <strong className="text-[#F5EBD0]">Confiabilidade:</strong>{' '}
            {pessoa.confiabilidade}
          </p>
        </div>

        <div className="overflow-hidden rounded-xl border border-white/15">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-white/10 text-[#F5EBD0]">
                <th className="px-3.5 py-2.5 font-serif">Tradição</th>
                <th className="px-3.5 py-2.5 text-right font-serif">
                  Adão ao Dilúvio
                </th>
                <th className="px-3.5 py-2.5 text-right font-serif">
                  Dilúvio a Abrão
                </th>
                <th className="px-3.5 py-2.5 text-right font-serif">
                  Adão a Abrão
                </th>
              </tr>
            </thead>
            <tbody>
              {totais.map((item) => (
                <tr key={item.id} className="border-t border-white/10">
                  <td className="px-3.5 py-2.5 font-serif font-semibold text-[#F5EBD0]">
                    {item.nome}
                  </td>
                  <td className="px-3.5 py-2.5 text-right tabular-nums text-[#E8DFC8]">
                    {fmt(item.completa.anoDiluvio)} anos
                  </td>
                  <td className="px-3.5 py-2.5 text-right tabular-nums text-[#E8DFC8]">
                    {fmt(item.completa.diluvioAteAbraaoTera70)} anos
                  </td>
                  <td className="px-3.5 py-2.5 text-right font-bold tabular-nums text-[#F5EBD0]">
                    {fmt(item.completa.nascimentoAbraaoTera70)} anos
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="space-y-2.5 text-sm leading-relaxed text-[#E8DFC8]">
          <p className="max-w-3xl">
            <strong className="text-[#F5EBD0]">
              Como a diferença altera a cronologia:
            </strong>{' '}
            na Septuaginta, vários patriarcas geram o descendente cem
            anos mais tarde e há um elo a mais, Cainã II — a contagem
            fica mais longa. No Pentateuco Samaritano, Gênesis 5 é mais
            curto, mas Gênesis 11 acompanha os números altos da
            Septuaginta sem Cainã II. No Texto Massorético, os
            intervalos pós-diluvianos são os mais curtos. São três
            cronologias antigas coerentes por dentro; escolher uma é
            decisão de leitura declarada, não soma misturada.
          </p>
          <p className="max-w-3xl">
            <strong className="text-[#F5EBD0]">
              O modelo de Terá, declarado:
            </strong>{' '}
            a tabela soma Abrão nascendo quando Terá tem 70 anos, a
            idade em que os três filhos são nomeados juntos. Mas Abrão
            sai de Harã aos 75 depois da morte de Terá, que vive 205
            anos no Massorético e na Septuaginta — o que colocaria o
            nascimento de Abrão quando Terá tinha 130, somando 60 anos
            a mais nessas tradições. No Samaritano, Terá vive 145 e a
            conta fecha nos 70. A revista mostra o modelo usado e o
            ajuste possível, sem apresentar nenhum dos dois como data
            absoluta.
          </p>
          <div className="flex flex-wrap gap-1.5">
            <Ref
              hostBridge={hostBridge}
              referencia={r('gen', 'Gênesis', 11, 26, 'Gênesis 11:26')}
              contexto="Terá gera Abrão, Naor e Harã"
            />
            <Ref
              hostBridge={hostBridge}
              referencia={r('gen', 'Gênesis', 11, 32, 'Gênesis 11:32')}
              contexto="Morte de Terá em Harã"
            />
            <Ref
              hostBridge={hostBridge}
              referencia={r('gen', 'Gênesis', 12, 4, 'Gênesis 12:4')}
              contexto="Abrão sai de Harã aos 75 anos"
            />
            <Ref
              hostBridge={hostBridge}
              referencia={r('luc', 'Lucas', 3, 36, 'Lucas 3:36')}
              contexto="Cainã II na genealogia de Lucas"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
