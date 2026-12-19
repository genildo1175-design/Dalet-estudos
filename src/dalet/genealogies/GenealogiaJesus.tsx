import { useEffect, useState } from 'react';
import type { GenealogyHostBridge } from './contracts';
import {
  Figura,
  Ref,
  Selo,
  r,
  type SecaoArtigo,
} from './RevistaGenealogiasUi';
import IMG_BELEM from '../../assets/images/genealogias/jose-maria-belem.webp';
import IMG_MULHERES from '../../assets/images/genealogias/mulheres-genealogia-jesus.webp';
import IMG_BATISMO from '../../assets/images/genealogias/batismo-jordao-lucas.webp';

/**
 * DALET | GENEALOGIAS, lote 7 (19 dez 2026): Publicação VI —
 * genealogia de Jesus Cristo. Mateus 1:1–17 completo nome a
 * nome nos três blocos de quatorze, com as quatro mulheres e
 * os nomes omitidos declarados; Lucas 3:23–38 completo em
 * sentido inverso, de Jesus até Adão e Deus; comparador
 * interativo Mateus × Lucas por trechos, com coincidentes,
 * divergentes e hipóteses com dificuldades e limites — sem
 * apresentar Maria × José como fato comprovado. Referência
 * clicável abre a janela flutuante já existente. Sem tocar no
 * core, sem duplicar árvore focal, busca, fichas, comparação
 * escrita e laboratório.
 */

interface NomeGenealogia {
  nome: string;
  verso: number;
  nota?: string;
}

const n = (nome: string, verso: number, nota?: string): NomeGenealogia => ({
  nome,
  verso,
  nota,
});

/** Mateus 1:2–16, nome por nome, nos três blocos de Mt 1:17. */
const MATEUS_BLOCOS: Array<{
  titulo: string;
  descricao: string;
  nomes: NomeGenealogia[];
}> = [
  {
    titulo: 'De Abraão a Davi — quatorze gerações',
    descricao:
      'A promessa a Abraão chega ao rei Davi. Tamar, Raabe e Rute são nomeadas no caminho.',
    nomes: [
      n('Abraão', 2), n('Isaque', 2), n('Jacó', 2), n('Judá', 2),
      n('Perez', 3, 'de Tamar'), n('Esrom', 3), n('Rão', 3),
      n('Aminadabe', 4), n('Naassom', 4), n('Salmom', 4),
      n('Boaz', 5, 'de Raabe'), n('Obede', 5, 'de Rute'), n('Jessé', 5),
      n('Davi', 6, 'o rei'),
    ],
  },
  {
    titulo: 'De Davi ao exílio na Babilônia — quatorze gerações',
    descricao:
      'A linha real por Salomão, filho de Davi com a mulher de Urias, até Jeconias e a deportação.',
    nomes: [
      n('Salomão', 6, 'da mulher de Urias'), n('Roboão', 7), n('Abias', 7),
      n('Asa', 7), n('Josafá', 8), n('Jorão', 8), n('Uzias', 8),
      n('Jotão', 9), n('Acaz', 9), n('Ezequias', 9), n('Manassés', 10),
      n('Amom', 10), n('Josias', 10), n('Jeconias', 11, 'e seus irmãos, no exílio'),
    ],
  },
  {
    titulo: 'Do exílio a Cristo — quatorze gerações',
    descricao:
      'Jeconias abre o bloco e a contagem fecha em Jesus. O padrão muda no fim: José não “gera” Jesus; é marido de Maria, da qual Jesus nasceu.',
    nomes: [
      n('Jeconias', 12), n('Salatiel', 12), n('Zorobabel', 12),
      n('Abiúde', 13), n('Eliaquim', 13), n('Azor', 13), n('Sadoque', 14),
      n('Aquim', 14), n('Eliúde', 14), n('Eleazar', 15), n('Matã', 15),
      n('Jacó', 15), n('José', 16, 'marido de Maria'),
      n('Jesus', 16, 'chamado Cristo, de Maria'),
    ],
  },
];

const MATEUS = MATEUS_BLOCOS.flatMap((bloco, indice) =>
  indice === 0 ? bloco.nomes : bloco.nomes.slice(indice === 2 ? 1 : 0),
);

/** Nomes que a lista de reis tem e Mateus omite, declarados. */
const OMITIDOS_MATEUS: Array<{ nome: string; onde: string; referencia: ReturnType<typeof r> }> = [
  { nome: 'Acazias', onde: 'entre Jorão e Uzias', referencia: r('1cr', '1 Crônicas', 3, 11, '1Cr 3:11') },
  { nome: 'Joás', onde: 'entre Jorão e Uzias', referencia: r('1cr', '1 Crônicas', 3, 11, '1Cr 3:11') },
  { nome: 'Amazias', onde: 'entre Jorão e Uzias', referencia: r('1cr', '1 Crônicas', 3, 12, '1Cr 3:12') },
  { nome: 'Jeoiaquim', onde: 'entre Josias e Jeconias', referencia: r('1cr', '1 Crônicas', 3, 16, '1Cr 3:16') },
];

/** Lucas 3:23–38, nome por nome, de Jesus de volta a Adão e Deus. */
const LUCAS: NomeGenealogia[] = [
  n('Jesus', 23), n('José', 23, 'como se cuidava'), n('Eli', 23),
  n('Matate', 24), n('Levi', 24), n('Melqui', 24), n('Janai', 24), n('José', 24),
  n('Matatias', 25), n('Amós', 25), n('Naum', 25), n('Esli', 25), n('Nagai', 25),
  n('Maate', 26), n('Matatias', 26), n('Semei', 26), n('José', 26), n('Judá', 26),
  n('Joanã', 27), n('Resa', 27), n('Zorobabel', 27), n('Salatiel', 27), n('Neri', 27),
  n('Melqui', 28), n('Adi', 28), n('Cosã', 28), n('Elmadã', 28), n('Er', 28),
  n('Josué', 29), n('Eliézer', 29), n('Jorim', 29), n('Matate', 29), n('Levi', 29),
  n('Simeão', 30), n('Judá', 30), n('José', 30), n('Jonã', 30), n('Eliaquim', 30),
  n('Meleá', 31), n('Mená', 31), n('Matatá', 31), n('Natã', 31, 'filho de Davi'),
  n('Davi', 31),
  n('Jessé', 32), n('Obede', 32), n('Boaz', 32), n('Salmom', 32), n('Naassom', 32),
  n('Aminadabe', 33), n('Rão', 33), n('Esrom', 33), n('Perez', 33), n('Judá', 33),
  n('Jacó', 34), n('Isaque', 34), n('Abraão', 34), n('Terá', 34), n('Naor', 34),
  n('Serugue', 35), n('Reú', 35), n('Pelegue', 35), n('Éber', 35), n('Salá', 35),
  n('Cainã', 36, 'só na Septuaginta e em Lucas'), n('Arfaxade', 36),
  n('Sem', 36), n('Noé', 36), n('Lameque', 36),
  n('Matusalém', 37), n('Enoque', 37), n('Jarede', 37), n('Maalalel', 37),
  n('Cainã', 37),
  n('Enos', 38), n('Sete', 38), n('Adão', 38), n('Deus', 38),
];

const ARTIGO_MATEUS: SecaoArtigo[] = [
  {
    titulo: 'Filho de Davi, filho de Abraão: a tese de Mateus em uma linha',
    selo: 'Texto bíblico',
    paragrafos: [
      'Mateus abre o evangelho com a tese inteira no primeiro versículo: “Livro da genealogia de Jesus Cristo, filho de Davi, filho de Abraão”. Filho de Abraão liga Jesus à promessa feita ao patriarca, de que nele seriam benditas todas as famílias da terra. Filho de Davi liga Jesus à promessa feita ao rei, de um trono estabelecido para sempre. A lista que segue não é enfeite: é a prova genealógica das duas afirmações, nome por nome, de Abraão até José e Maria.',
      'A direção é descendente — cada um “gerou” o seguinte — e a linha passa pela casa real: de Davi por Salomão, pelos reis de Judá, pelo exílio, por Salatiel e Zorobabel, até Jacó, pai de José. No último elo o padrão quebra de propósito: Mateus não diz que José gerou Jesus, e sim “José, marido de Maria, da qual nasceu Jesus, que se chama Cristo”. A genealogia legal de José entrega a Jesus o direito davídico; o nascimento, contado logo depois, é obra do Espírito Santo em Maria.',
    ],
    referencias: [
      r('mat', 'Mateus', 1, 1, 'Mt 1:1'),
      r('gen', 'Gênesis', 12, 3, 'Gn 12:3'),
      r('2sa', '2 Samuel', 7, 16, '2Sm 7:16'),
      r('mat', 'Mateus', 1, 16, 'Mt 1:16'),
      r('mat', 'Mateus', 1, 20, 'Mt 1:20'),
    ],
  },
  {
    titulo: 'Três blocos de quatorze: estrutura, não acidente',
    selo: 'Texto bíblico e interpretação',
    paragrafos: [
      'O próprio Mateus declara a arquitetura: de Abraão a Davi, quatorze gerações; de Davi ao exílio, quatorze; do exílio a Cristo, quatorze. A história de Israel fica dividida em três atos — promessa e ascensão até o rei, reino e queda até a deportação, exílio e espera até o Cristo. Davi e Jeconias funcionam como dobradiças entre os blocos, e a contagem é do evangelista, declarada no texto, não invenção de comentarista.',
      'Por que quatorze? As explicações são hipóteses declaradas: ajuda de memória para recitar a lista; o valor numérico do nome Davi em hebraico, D-V-D, que soma quatorze; e a leitura de que a história caminha em medidas ordenadas até o seu centro. O que é fato do texto é o preço da estrutura: para fechar os blocos, Mateus omite nomes que a lista de reis registra — Acazias, Joás e Amazias entre Jorão e Uzias, e Jeoiaquim entre Josias e Jeconias. “Gerou”, aqui, também significa “foi ancestral de”: a genealogia é seletiva, como tantas outras da Bíblia, e a omissão é visível comparando com Crônicas.',
    ],
    referencias: [
      r('mat', 'Mateus', 1, 17, 'Mt 1:17'),
      r('mat', 'Mateus', 1, 8, 'Mt 1:8'),
      r('1cr', '1 Crônicas', 3, 11, '1Cr 3:11'),
      r('1cr', '1 Crônicas', 3, 16, '1Cr 3:16'),
    ],
  },
];

const MULHERES: SecaoArtigo[] = [
  {
    titulo: 'Tamar, Raabe, Rute e a mulher de Urias: as quatro nomeadas',
    selo: 'Texto bíblico e interpretação',
    paragrafos: [
      'Genealogias antigas raramente nomeiam mulheres. Mateus nomeia quatro antes de Maria, e nenhuma é escolha óbvia. Tamar, viúva de dois filhos de Judá, garantiu a descendência da casa disfarçando-se e engravidando do próprio sogro, que reconheceu: “mais justa é ela do que eu”. Raabe, a prostituta de Jericó, escondeu os espias e amarrou o cordão escarlate na janela. Rute, a moabita viúva, deixou o povo e os deuses dela para seguir Noemi e o Deus de Israel. E Bate-Seba nem é nomeada: Mateus a chama de “a que fora mulher de Urias”, lembrando o adultério e o assassinato arranjado por Davi.',
      'O que as quatro têm em comum é matéria de interpretação declarada: histórias marcadas por escândalo, estrangeiridade ou irregularidade — três são ou parecem ser de fora de Israel —, e mesmo assim a linhagem do Messias passa por elas sem apagar o passado. A leitura mais comum é a da graça que inclui quem a lista “limpa” deixaria de fora, antecipando o alcance do evangelho. O fato do texto, sem interpretação acrescentada, já é forte: o evangelista fez questão de escrever esses nomes numa lista de pais e filhos.',
    ],
    referencias: [
      r('mat', 'Mateus', 1, 3, 'Mt 1:3'),
      r('gen', 'Gênesis', 38, 26, 'Gn 38:26'),
      r('mat', 'Mateus', 1, 5, 'Mt 1:5'),
      r('jos', 'Josué', 2, 18, 'Js 2:18'),
      r('rut', 'Rute', 1, 16, 'Rt 1:16'),
      r('mat', 'Mateus', 1, 6, 'Mt 1:6'),
      r('2sa', '2 Samuel', 11, 4, '2Sm 11:4'),
    ],
  },
  {
    titulo: 'Maria: a quinta mulher e a quebra do padrão',
    selo: 'Texto bíblico',
    paragrafos: [
      'A quinta mulher é Maria, e com ela a fórmula muda: quarenta vezes “gerou”, e então “José, marido de Maria, da qual nasceu Jesus”. O feminino singular — “da qual” — marca que o nascimento é dela, não geração de José. Mateus conta em seguida a concepção pelo Espírito Santo e José, “sendo justo”, recebendo Maria e dando ao menino o nome Jesus, ato legal de pai que o insere na casa de Davi.',
      'É por isso que a genealogia de Mateus é, ao mesmo tempo, genealogia de José e declaração de que Jesus não é filho biológico de José. Quem lê a lista como simples árvore de sangue perde o ponto do evangelista: o direito ao trono de Davi vem pela casa de José; a origem do menino vem de Deus em Maria. Lucas dirá o mesmo com outras palavras — “como se cuidava, filho de José”.',
    ],
    referencias: [
      r('mat', 'Mateus', 1, 16, 'Mt 1:16'),
      r('mat', 'Mateus', 1, 19, 'Mt 1:19'),
      r('mat', 'Mateus', 1, 25, 'Mt 1:25'),
      r('luc', 'Lucas', 3, 23, 'Lc 3:23'),
    ],
  },
];

const ARTIGO_LUCAS: SecaoArtigo[] = [
  {
    titulo: 'De Jesus a Adão: a genealogia ao contrário',
    selo: 'Texto bíblico',
    paragrafos: [
      'Lucas coloca a genealogia não no nascimento, mas no começo do ministério, logo depois do batismo, quando a voz do céu declara: “Tu és o meu Filho amado”. E a lista sobe ao contrário: Jesus, “como se cuidava, filho de José”, filho de Eli, filho de Matate, e assim por diante, passando por Davi, Abraão, Noé e Sete, até “Adão, filho de Deus”. São 76 nomes de Jesus a Adão, e o último elo não é um homem: é Deus.',
      'O alcance é o ponto. Mateus para em Abraão, pai do povo da promessa; Lucas atravessa Abraão e chega ao pai de toda a humanidade. Para o evangelho que mais fala aos de fora — samaritanos, publicanos, gentios —, Jesus não é só herdeiro de Israel: é o novo começo da raça humana inteira, filho de Adão e Filho de Deus. A tentação no deserto vem logo depois, como se Lucas dissesse: o primeiro Adão caiu; este, não.',
    ],
    referencias: [
      r('luc', 'Lucas', 3, 22, 'Lc 3:22'),
      r('luc', 'Lucas', 3, 23, 'Lc 3:23'),
      r('luc', 'Lucas', 3, 38, 'Lc 3:38'),
      r('luc', 'Lucas', 4, 2, 'Lc 4:2'),
    ],
  },
  {
    titulo: '“Como se cuidava, filho de José”: a ressalva de Lucas',
    selo: 'Texto bíblico',
    paragrafos: [
      'A primeira ligação da lista já vem com ressalva: Jesus era, “como se cuidava” — como se supunha, na opinião comum —, filho de José. Lucas já contou no capítulo 1 a concepção virginal anunciada a Maria e, no capítulo 2, Maria chamando José de pai do menino e Jesus respondendo sobre o Pai dele. A ressalva separa filiação legal e social, real na vida da família de Nazaré, da origem que o evangelho atribui a Deus.',
      'Quem é Eli, o nome seguinte? Fora Lucas 3, Eli como pai ou sogro de José não aparece em nenhum outro texto bíblico. A tradição posterior chamou o pai de Maria de Joaquim, em escritos apócrifos, sem confirmação no Novo Testamento. O que Lucas entrega é só o nome, sem explicação — e esta publicação não inventa a explicação que o texto não dá. As hipóteses sobre Eli estão no comparador, com dificuldades e limites declarados.',
    ],
    referencias: [
      r('luc', 'Lucas', 3, 23, 'Lc 3:23'),
      r('luc', 'Lucas', 1, 35, 'Lc 1:35'),
      r('luc', 'Lucas', 2, 48, 'Lc 2:48'),
      r('luc', 'Lucas', 2, 49, 'Lc 2:49'),
    ],
  },
  {
    titulo: 'Natã, o outro filho de Davi',
    selo: 'Texto bíblico',
    paragrafos: [
      'Chegando a Davi, Lucas não sobe por Salomão, o rei, e sim por Natã, outro filho de Davi com Bate-Seba, listado em 1 Crônicas 3 entre os nascidos em Jerusalém. Natã nunca reinou, não tem feitos registrados e a casa dele aparece uma vez em Zacarias, entre as famílias que chorarão. É uma linha davídica sem trono: sangue de Davi sem sucessão real.',
      'Daí para trás, de Davi a Abraão, os nomes de Lucas coincidem com os de Mateus — Jessé, Obede, Boaz, Salmom, Naassom, Aminadabe, Rão, Esrom, Perez, Judá, Jacó, Isaque, Abraão — e, antes de Abraão, Lucas segue a linhagem de Gênesis 11 e 5 na forma da Septuaginta, inclusive com Cainã, filho de Arfaxade, que o texto massorético não traz. A divergência forte entre as duas genealogias está no meio: de Davi a José, quase nenhum nome coincide, exceto Salatiel e Zorobabel.',
    ],
    referencias: [
      r('luc', 'Lucas', 3, 31, 'Lc 3:31'),
      r('1cr', '1 Crônicas', 3, 5, '1Cr 3:5'),
      r('zac', 'Zacarias', 12, 12, 'Zc 12:12'),
      r('luc', 'Lucas', 3, 36, 'Lc 3:36'),
    ],
  },
];

const HIPOTESES: SecaoArtigo[] = [
  {
    titulo: 'Hipótese do levirato: Jacó e Eli, meios-irmãos',
    selo: 'Hipótese antiga · limites declarados',
    paragrafos: [
      'A explicação mais antiga registrada é a de Júlio Africano, no século III: a mãe de José teria casado duas vezes, gerando Jacó com um marido e Eli com outro; Eli morreu sem filhos, e Jacó, pelo casamento de levirato, gerou José em nome do irmão morto. Assim José seria filho natural de Jacó, como diz Mateus, e filho legal de Eli, como diz Lucas — e as duas listas seriam dele, uma biológica e outra legal.',
      'Dificuldades declaradas: nenhum texto bíblico menciona essa mãe, os dois casamentos ou a morte de Eli sem filhos; a reconstrução inteira é inferência para harmonizar as listas. Ela mostra como a igreja antiga lia o problema — levirato era instituição real e conhecida —, mas não é fato comprovado nem apresentado aqui como tal.',
    ],
    referencias: [
      r('mat', 'Mateus', 1, 16, 'Mt 1:16'),
      r('luc', 'Lucas', 3, 23, 'Lc 3:23'),
      r('deu', 'Deuteronômio', 25, 5, 'Dt 25:5'),
    ],
  },
  {
    titulo: 'Hipótese de Maria: Lucas traria a linhagem da mãe',
    selo: 'Hipótese tradicional · limites declarados',
    paragrafos: [
      'Outra explicação tradicional, defendida por muitos ao longo dos séculos, lê Lucas como genealogia de Maria: Eli seria o pai de Maria, e José entraria na lista como genro, chamado “filho de Eli” por casamento, enquanto Mateus daria a linhagem legal e real de José por Salomão. Assim Jesus seria descendente de Davi pelo sangue de Maria, por Natã, e herdeiro legal do trono pela casa de José.',
      'Dificuldades declaradas: Lucas não nomeia Maria na lista, não diz que Eli é pai dela e liga Eli gramaticalmente a José; genealogias judaicas com nome de genro no lugar da filha não têm exemplo claro confirmado. Por isso esta publicação não apresenta “Mateus é de José, Lucas é de Maria” como fato comprovado. É uma hipótese antiga e respeitável, com limites de evidência que precisam ser ditos junto.',
    ],
    referencias: [
      r('luc', 'Lucas', 3, 23, 'Lc 3:23'),
      r('mat', 'Mateus', 1, 16, 'Mt 1:16'),
      r('luc', 'Lucas', 1, 27, 'Lc 1:27'),
    ],
  },
  {
    titulo: 'Linha real × linha familiar, e fontes independentes',
    selo: 'Hipóteses acadêmicas · limites declarados',
    paragrafos: [
      'Uma terceira família de explicações não precisa de Maria nem de levirato: Mateus listaria a sucessão ao trono de Davi — quem herdaria a coroa, geração a geração, por Salomão e pelos reis —, enquanto Lucas listaria a ascendência familiar de José por um ramo cadete, o de Natã, sem pretensão de trono. As duas listas se cruzariam em Salatiel e Zorobabel por casamento entre ramos ou por adoção, recursos comuns em casas reais.',
      'A leitura histórico-crítica acrescenta que Mateus e Lucas podem ter recebido tradições genealógicas independentes, compostas com propósitos teológicos próprios — quatorze gerações de um lado, setenta e seis nomes até Adão do outro — e nem sempre conferíveis nome a nome nos registros do Antigo Testamento, sobretudo entre Zorobabel e José, onde os nomes não aparecem em nenhuma outra fonte. O ponto de acordo dos dois evangelhos, porém, é o centro da fé que anunciam: Jesus é da casa de Davi, filho de Abraão, nascido de Maria, e José é o pai legal que o recebe. Onde a evidência termina, esta revista declara que termina.',
    ],
    referencias: [
      r('mat', 'Mateus', 1, 17, 'Mt 1:17'),
      r('luc', 'Lucas', 3, 27, 'Lc 3:27'),
      r('1cr', '1 Crônicas', 3, 19, '1Cr 3:19'),
    ],
  },
];

interface TrechoComparador {
  id: string;
  titulo: string;
  nota: string;
  mateus: NomeGenealogia[];
  lucas: NomeGenealogia[];
  coincidentes: string[];
}

const TRECHOS: TrechoComparador[] = [
  {
    id: 'abraao-davi',
    titulo: 'Abraão até Davi',
    nota: 'Os mesmos quatorze nomes nas duas listas. Mateus desce de Abraão a Davi; Lucas sobe de Davi a Abraão. Coincidência completa neste trecho.',
    mateus: MATEUS.slice(0, 14),
    lucas: [...LUCAS.slice(42, 56)].reverse(),
    coincidentes: MATEUS.slice(0, 14).map((item) => item.nome),
  },
  {
    id: 'davi-salatiel',
    titulo: 'Davi até Salatiel',
    nota: 'A grande divergência: Mateus desce pela linha real de Salomão e dos reis até Jeconias; Lucas sobe pela linha de Natã, sem reis, até Neri. Só Salatiel, no fim do trecho, coincide — e com pai diferente em cada lista.',
    mateus: MATEUS.slice(14, 29),
    lucas: [...LUCAS.slice(21, 42)].reverse(),
    coincidentes: ['Salatiel'],
  },
  {
    id: 'zorobabel-jose',
    titulo: 'Zorobabel até José e Jesus',
    nota: 'Zorobabel coincide; depois dele, nenhum nome coincide até José. Mateus chega por Jacó, pai de José; Lucas, por Eli. Jesus fecha as duas listas.',
    mateus: [...MATEUS.slice(29),],
    lucas: [...LUCAS.slice(0, 21)].reverse(),
    coincidentes: ['Zorobabel', 'José', 'Jesus'],
  },
  {
    id: 'antes-abraao',
    titulo: 'Antes de Abraão',
    nota: 'Mateus começa em Abraão e não volta atrás. Lucas continua: Terá, Naor, Serugue, Reú, Pelegue, Éber, Salá, Cainã, Arfaxade, Sem, Noé e as gerações de Gênesis 5 até Adão, filho de Deus.',
    mateus: [],
    lucas: [...LUCAS.slice(56)].reverse(),
    coincidentes: [],
  },
];

function BlocoArtigo({
  secoes,
  hostBridge,
}: {
  secoes: SecaoArtigo[];
  hostBridge: GenealogyHostBridge;
}) {
  return (
    <div className="space-y-6">
      {secoes.map((secao) => (
        <article key={secao.titulo} className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="font-serif text-[21px] font-semibold leading-snug text-[#1D2618] dark:text-[#F0EDE4]">
              {secao.titulo}
            </h4>
            <Selo>{secao.selo}</Selo>
          </div>
          {secao.paragrafos.map((paragrafo) => (
            <p
              key={paragrafo.slice(0, 32)}
              className="text-[15px] leading-relaxed text-[#3E463B] dark:text-[#D5DAD2]"
            >
              {paragrafo}
            </p>
          ))}
          <div className="flex flex-wrap gap-1.5 pt-0.5">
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
    </div>
  );
}

function NomeChip({
  item,
  livro,
  hostBridge,
  destaque,
}: {
  item: NomeGenealogia;
  livro: 'mat' | 'luc';
  hostBridge: GenealogyHostBridge;
  destaque?: boolean;
}) {
  const livroNome = livro === 'mat' ? 'Mateus' : 'Lucas';
  const capitulo = livro === 'mat' ? 1 : 3;
  return (
    <button
      type="button"
      onClick={() =>
        hostBridge.openVerseInReader({
          bookId: livro,
          bookName: livroNome,
          chapter: capitulo,
          verse: item.verso,
          personName: item.nome,
        })
      }
      title={`${livroNome} ${capitulo}:${item.verso}`}
      className={`cursor-pointer rounded-full border px-3 py-1.5 text-sm font-semibold transition-colors ${
        destaque
          ? 'border-[#C69B3A] bg-[#14100A] text-[#F5EBD0]'
          : 'border-[#E0DDD3] bg-[#FAFAF7] text-[#495244] hover:border-[#A6843E] dark:border-[#3B453F] dark:bg-[#242B27] dark:text-[#B5BDB6] dark:hover:border-[#DFB85C]'
      }`}
    >
      {item.nome}
      {item.nota ? (
        <span className="ml-1.5 text-xs font-normal opacity-75">
          {item.nota}
        </span>
      ) : null}
    </button>
  );
}

export function GenealogiaJesus({
  hostBridge,
}: {
  hostBridge: GenealogyHostBridge;
}) {
  const [trechoId, setTrechoId] = useState<string>(() => {
    try {
      const salvo = window.localStorage.getItem(
        'dalet-genealogias-comparador-jesus-v1',
      );
      return TRECHOS.some((trecho) => trecho.id === salvo)
        ? (salvo as string)
        : 'abraao-davi';
    } catch {
      return 'abraao-davi';
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(
        'dalet-genealogias-comparador-jesus-v1',
        trechoId,
      );
    } catch {
      /* escolha continua na tela mesmo sem guardar */
    }
  }, [trechoId]);

  const trecho = TRECHOS.find((item) => item.id === trechoId) ?? TRECHOS[0];

  const escolher = (id: string) => {
    setTrechoId(id);
    document
      .getElementById('genealogias-jesus-comparador-trecho')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-5">
      <section
        id="genealogias-jesus-mateus"
        className="scroll-mt-20 space-y-5 rounded-2xl border border-[#E6E4DC] bg-white p-5 shadow-sm dark:border-[#323B36] dark:bg-[#1D2320] sm:p-6"
      >
        <div className="space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#A6843E] dark:text-[#DFB85C]">
            Publicação VI · Mateus 1:1–17
          </p>
          <h3 className="font-serif text-[26px] font-semibold leading-tight text-[#1D2618] dark:text-[#F0EDE4] sm:text-[32px]">
            Genealogia de Jesus em Mateus
          </h3>
          <p className="text-sm leading-relaxed text-[#5C6458] dark:text-[#B5BDB6]">
            De Abraão a Jesus pela linha real de Davi e Salomão, em três
            blocos de quatorze gerações. Toque num nome para ler o versículo
            sem sair da revista.
          </p>
        </div>

        <Figura
          src={IMG_BELEM}
          alt="José e Maria, rostos inteiros, com o menino Jesus nos braços em Belém sob a estrela"
          legenda="José, Maria e o menino em Belém — ilustração a partir de Mateus 1–2, sem retrato histórico da família."
        />

        <BlocoArtigo secoes={ARTIGO_MATEUS} hostBridge={hostBridge} />

        <div className="space-y-4">
          {MATEUS_BLOCOS.map((bloco) => (
            <article
              key={bloco.titulo}
              className="space-y-2.5 rounded-2xl border border-[#E6E4DC] bg-[#FAFAF7] p-4 dark:border-[#323B36] dark:bg-[#242B27] sm:p-5"
            >
              <h4 className="font-serif text-[20px] font-semibold leading-snug text-[#1D2618] dark:text-[#F0EDE4]">
                {bloco.titulo}
              </h4>
              <p className="text-sm leading-relaxed text-[#5C6458] dark:text-[#B5BDB6]">
                {bloco.descricao}
              </p>
              <ol className="flex flex-wrap items-center gap-1.5">
                {bloco.nomes.map((item, indice) => (
                  <li key={`${item.nome}-${indice}`} className="flex items-center gap-1.5">
                    <NomeChip item={item} livro="mat" hostBridge={hostBridge} />
                    {indice < bloco.nomes.length - 1 ? (
                      <span aria-hidden="true" className="text-[#A6843E] dark:text-[#DFB85C]">
                        →
                      </span>
                    ) : null}
                  </li>
                ))}
              </ol>
            </article>
          ))}

          <article className="space-y-2.5 rounded-2xl border border-dashed border-[#A6843E]/70 bg-[#FAFAF7] p-4 dark:border-[#DFB85C]/50 dark:bg-[#242B27] sm:p-5">
            <h4 className="font-serif text-[20px] font-semibold leading-snug text-[#1D2618] dark:text-[#F0EDE4]">
              Nomes omitidos por Mateus, declarados
            </h4>
            <p className="text-sm leading-relaxed text-[#5C6458] dark:text-[#B5BDB6]">
              A lista de reis em Crônicas tem estes nomes no caminho; Mateus
              os omite para fechar os blocos de quatorze. “Gerou” funciona
              como “foi ancestral de”.
            </p>
            <ul className="space-y-1.5">
              {OMITIDOS_MATEUS.map((omitido) => (
                <li
                  key={omitido.nome}
                  className="flex flex-wrap items-center gap-2 text-[15px] text-[#3E463B] dark:text-[#D5DAD2]"
                >
                  <span className="font-semibold line-through decoration-[#A6843E] decoration-2">
                    {omitido.nome}
                  </span>
                  <span>{omitido.onde}</span>
                  <Ref
                    hostBridge={hostBridge}
                    referencia={omitido.referencia}
                    contexto={`Nome omitido em Mateus: ${omitido.nome}`}
                  />
                </li>
              ))}
            </ul>
          </article>
        </div>

        <div id="genealogias-jesus-mulheres" className="scroll-mt-20 space-y-5">
          <Figura
            src={IMG_MULHERES}
            alt="Quatro mulheres do Antigo Testamento, rostos inteiros: viúva de véu, mulher junto ao cordão escarlate, jovem com espigas e rainha de Jerusalém"
            legenda="Tamar, Raabe, Rute e Bate-Seba — ilustração a partir das histórias de cada uma, sem retrato histórico."
          />
          <BlocoArtigo secoes={MULHERES} hostBridge={hostBridge} />
        </div>
      </section>

      <section
        id="genealogias-jesus-lucas"
        className="scroll-mt-20 space-y-5 rounded-2xl border border-[#E6E4DC] bg-white p-5 shadow-sm dark:border-[#323B36] dark:bg-[#1D2320] sm:p-6"
      >
        <div className="space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#A6843E] dark:text-[#DFB85C]">
            Publicação VI · Lucas 3:23–38
          </p>
          <h3 className="font-serif text-[26px] font-semibold leading-tight text-[#1D2618] dark:text-[#F0EDE4] sm:text-[32px]">
            Genealogia de Jesus em Lucas
          </h3>
          <p className="text-sm leading-relaxed text-[#5C6458] dark:text-[#B5BDB6]">
            A árvore em sentido inverso: de Jesus, como se cuidava filho de
            José, subindo por Natã e Davi até Adão, filho de Deus. Toque num
            nome para ler o versículo.
          </p>
        </div>

        <Figura
          src={IMG_BATISMO}
          alt="Jesus, rosto inteiro, de pé nas águas do Jordão com a pomba descendo em luz dourada"
          legenda="O batismo no Jordão, logo antes da genealogia de Lucas — ilustração a partir de Lucas 3."
        />

        <BlocoArtigo secoes={ARTIGO_LUCAS} hostBridge={hostBridge} />

        <article className="space-y-2.5 rounded-2xl border border-[#E6E4DC] bg-[#FAFAF7] p-4 dark:border-[#323B36] dark:bg-[#242B27] sm:p-5">
          <h4 className="font-serif text-[20px] font-semibold leading-snug text-[#1D2618] dark:text-[#F0EDE4]">
            De Jesus a Adão, nome por nome
          </h4>
          <p className="text-sm leading-relaxed text-[#5C6458] dark:text-[#B5BDB6]">
            Setenta e seis nomes de Jesus a Adão, e o último elo é Deus.
            Cada nome é “filho de” o seguinte, na ordem em que Lucas sobe.
          </p>
          <ol className="flex flex-wrap items-center gap-1.5">
            {LUCAS.map((item, indice) => (
              <li key={`${item.nome}-${indice}`} className="flex items-center gap-1.5">
                <NomeChip
                  item={item}
                  livro="luc"
                  hostBridge={hostBridge}
                  destaque={item.nome === 'Jesus' || item.nome === 'Adão' || item.nome === 'Deus'}
                />
                {indice < LUCAS.length - 1 ? (
                  <span aria-hidden="true" className="text-[#A6843E] dark:text-[#DFB85C]">
                    ↑
                  </span>
                ) : null}
              </li>
            ))}
          </ol>
        </article>
      </section>

      <section
        id="genealogias-jesus-comparador"
        className="scroll-mt-20 space-y-5 rounded-2xl border border-[#E6E4DC] bg-white p-5 shadow-sm dark:border-[#323B36] dark:bg-[#1D2320] sm:p-6"
      >
        <div className="space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#A6843E] dark:text-[#DFB85C]">
            Comparador interativo
          </p>
          <h3 className="font-serif text-[26px] font-semibold leading-tight text-[#1D2618] dark:text-[#F0EDE4]">
            Mateus × Lucas, trecho por trecho
          </h3>
          <p className="text-sm leading-relaxed text-[#5C6458] dark:text-[#B5BDB6]">
            Escolha um trecho para ver as duas listas lado a lado, na mesma
            direção do tempo. Nomes em dourado escuro coincidem nas duas;
            os demais divergem. Toque num nome para ler o versículo dele.
          </p>
        </div>

        <div
          className="flex flex-wrap gap-1.5"
          role="group"
          aria-label="Trechos do comparador Mateus e Lucas"
        >
          {TRECHOS.map((item) => {
            const ativo = item.id === trechoId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => escolher(item.id)}
                aria-pressed={ativo}
                className={`cursor-pointer rounded-full border px-3.5 py-2 text-sm font-semibold transition-colors ${
                  ativo
                    ? 'border-[#C69B3A] bg-[#14100A] text-[#F5EBD0]'
                    : 'border-[#E0DDD3] bg-[#FAFAF7] text-[#495244] hover:border-[#A6843E] dark:border-[#3B453F] dark:bg-[#242B27] dark:text-[#B5BDB6] dark:hover:border-[#DFB85C]'
                }`}
              >
                {item.titulo}
              </button>
            );
          })}
        </div>

        <article
          id="genealogias-jesus-comparador-trecho"
          className="scroll-mt-20 space-y-4 rounded-2xl border border-[#E6E4DC] bg-[#FAFAF7] p-4 dark:border-[#323B36] dark:bg-[#242B27] sm:p-5"
        >
          <div className="space-y-1">
            <h4 className="font-serif text-[22px] font-semibold leading-tight text-[#1D2618] dark:text-[#F0EDE4]">
              {trecho.titulo}
            </h4>
            <p className="text-[15px] leading-relaxed text-[#3E463B] dark:text-[#D5DAD2]">
              {trecho.nota}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="min-w-0 space-y-2">
              <h5 className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#A6843E] dark:text-[#DFB85C]">
                Mateus 1 · desce de Abraão a Jesus
              </h5>
              {trecho.mateus.length > 0 ? (
                <ol className="flex flex-wrap items-center gap-1.5">
                  {trecho.mateus.map((item, indice) => (
                    <li key={`m-${item.nome}-${indice}`} className="flex items-center gap-1.5">
                      <NomeChip
                        item={item}
                        livro="mat"
                        hostBridge={hostBridge}
                        destaque={trecho.coincidentes.includes(item.nome)}
                      />
                      {indice < trecho.mateus.length - 1 ? (
                        <span aria-hidden="true" className="text-[#A6843E] dark:text-[#DFB85C]">
                          →
                        </span>
                      ) : null}
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-[15px] leading-relaxed text-[#5C6458] dark:text-[#B5BDB6]">
                  Mateus não volta antes de Abraão: a lista dele começa no
                  patriarca da promessa.
                </p>
              )}
            </div>

            <div className="min-w-0 space-y-2">
              <h5 className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#A6843E] dark:text-[#DFB85C]">
                Lucas 3 · sobe de Jesus a Adão
              </h5>
              <ol className="flex flex-wrap items-center gap-1.5">
                {trecho.lucas.map((item, indice) => (
                  <li key={`l-${item.nome}-${indice}`} className="flex items-center gap-1.5">
                    <NomeChip
                      item={item}
                      livro="luc"
                      hostBridge={hostBridge}
                      destaque={trecho.coincidentes.includes(item.nome)}
                    />
                    {indice < trecho.lucas.length - 1 ? (
                      <span aria-hidden="true" className="text-[#A6843E] dark:text-[#DFB85C]">
                        →
                      </span>
                    ) : null}
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <Ref
              hostBridge={hostBridge}
              referencia={r('mat', 'Mateus', 1, 17, 'Mt 1:17')}
              contexto="Estrutura de Mateus em três blocos de quatorze"
            />
            <Ref
              hostBridge={hostBridge}
              referencia={r('luc', 'Lucas', 3, 23, 'Lc 3:23')}
              contexto="Começo da genealogia de Lucas"
            />
            <Ref
              hostBridge={hostBridge}
              referencia={r('luc', 'Lucas', 3, 38, 'Lc 3:38')}
              contexto="Adão, filho de Deus, fim da genealogia de Lucas"
            />
          </div>
        </article>

        <div className="space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#A6843E] dark:text-[#DFB85C]">
            Por que as listas diferem?
          </p>
          <h4 className="font-serif text-[24px] font-semibold leading-tight text-[#1D2618] dark:text-[#F0EDE4]">
            Hipóteses com dificuldades e limites
          </h4>
          <p className="text-sm leading-relaxed text-[#5C6458] dark:text-[#B5BDB6]">
            Nenhuma explicação abaixo é apresentada como fato comprovado —
            inclusive a de que uma lista seria de Maria e a outra, de José.
          </p>
        </div>
        <BlocoArtigo secoes={HIPOTESES} hostBridge={hostBridge} />
      </section>
    </div>
  );
}
