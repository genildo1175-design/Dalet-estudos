import { useEffect, useState } from 'react';
import type { GenealogyHostBridge } from './contracts';
import {
  Figura,
  Ref,
  Selo,
  r,
  type Referencia,
  type SecaoArtigo,
} from './RevistaGenealogiasUi';
import IMG_RETORNO from '../../assets/images/genealogias/retorno-familias-jerusalem.webp';
import IMG_SACERDOTES from '../../assets/images/genealogias/sacerdotes-levitas-retorno.webp';
import IMG_REGISTRO from '../../assets/images/genealogias/registro-das-familias.webp';

/**
 * DALET | GENEALOGIAS, lote 6 (19 dez 2026): Publicação V —
 * genealogias pós-exílicas (1 Crônicas 1–9, Esdras 2 e 8,
 * Neemias 7 e 12). Artigo completo das famílias que retornaram,
 * sacerdotes, levitas, descendentes de Davi e quem não
 * comprovou a genealogia, quadro interativo dos grupos, tabela
 * Esdras 2 × Neemias 7 com divergências declaradas sem correção
 * silenciosa e investigação sobre a preservação da identidade
 * familiar após o exílio — em conjunto, sem fingir ficha de cada
 * retornado. Referência clicável abre a janela flutuante já
 * existente. Sem tocar no core, sem duplicar árvore focal,
 * busca, fichas, comparações e laboratório.
 */

const ARTIGO: SecaoArtigo[] = [
  {
    titulo: 'O retorno: uma genealogia que vira documento de viagem',
    selo: 'Texto bíblico',
    paragrafos: [
      'Depois do exílio, genealogia deixa de ser só memória e vira documento. Esdras abre com o decreto de Ciro — “quem há entre vós de todo o seu povo? O seu Deus seja com ele, e suba a Jerusalém” — e logo em seguida apresenta a lista dos que subiram com Zorobabel e Jesua: casas paternas e cidades, nome por nome, número por número. A assembleia inteira soma 42.360 pessoas, além de servos, servas, cantores e cantoras. Não é censo moderno nem ficha de cada retornado: é o registro de quais famílias voltaram, em conjunto, para reconstruir altar, templo e cidade.',
      'O mesmo registro reaparece em Neemias 7, quando Neemias encontra “o livro da genealogia dos que subiram primeiro” e o relê para organizar a cidade repovoada. As duas listas são a mesma tradição de registro, mas não são cópias idênticas: vários números diferem entre Esdras 2 e Neemias 7, e esta publicação mostra as divergências lado a lado, sem corrigir uma pela outra em silêncio. Uma segunda caravana, décadas depois, sobe com Esdras e é listada em Esdras 8 por chefes de casas paternas — entre eles descendentes de Fineias, de Itamar e de Davi.',
    ],
    referencias: [
      r('esd', 'Esdras', 1, 3, 'Ed 1:3'),
      r('esd', 'Esdras', 2, 2, 'Ed 2:2'),
      r('esd', 'Esdras', 2, 64, 'Ed 2:64'),
      r('nee', 'Neemias', 7, 5, 'Ne 7:5'),
      r('esd', 'Esdras', 8, 1, 'Ed 8:1'),
    ],
  },
  {
    titulo: 'Famílias por casa e por cidade: o mapa humano do retorno',
    selo: 'Texto bíblico',
    paragrafos: [
      'A lista mistura dois critérios de identidade: casa paterna — os filhos de Parós, 2.172; os de Paate-Moabe, 2.812; os de Senaa, 3.630 — e cidade de origem — os homens de Belém, de Anatote, de Ramá e Geba, de Jericó. Quem volta não volta como indivíduo solto: volta como família, com nome de ancestral ou de lugar. É assim que a terra dos pais continua existindo no papel durante o exílio: a família guarda o nome, e o nome guarda o direito de voltar e de habitar.',
      '1 Crônicas 1–9 faz o caminho inverso e mais longo: parte de Adão, passa pelas tribos e chega às famílias que moravam em Jerusalém depois do retorno, com sacerdotes, levitas e porteiros em serviço. O Cronista não escreve para curiosos: escreve para uma comunidade pequena, cercada de vizinhos, que precisava saber quem era quem — de que tribo, de que casa, com que função e com que direito. A genealogia é o arquivo de identidade dessa comunidade.',
    ],
    referencias: [
      r('esd', 'Esdras', 2, 3, 'Ed 2:3'),
      r('esd', 'Esdras', 2, 8, 'Ed 2:8'),
      r('esd', 'Esdras', 2, 35, 'Ed 2:35'),
      r('1cr', '1 Crônicas', 9, 2, '1Cr 9:2'),
      r('1cr', '1 Crônicas', 9, 3, '1Cr 9:3'),
    ],
  },
  {
    titulo: 'Sacerdotes: quatro casas e um nome que decide o altar',
    selo: 'Texto bíblico',
    paragrafos: [
      'Entre os retornados, os sacerdotes vêm de apenas quatro casas: Jedaías, da casa de Jesua, 973; Imer, 1.052; Pasur, 1.247; e Harim, 1.017 — os mesmos números em Esdras e em Neemias. São mais de quatro mil sacerdotes para um templo ainda em ruínas: a função sobreviveu ao exílio porque a linhagem foi guardada. A linha de Arão é traçada em 1 Crônicas 6 de Eleazar até Jeozadaque, levado ao exílio, e o filho dele, Jesua, volta como sumo sacerdote ao lado de Zorobabel.',
      'Neemias 12 acrescenta a lista dos sacerdotes e levitas que subiram com Zorobabel e Jesua, e depois as gerações seguintes — Jesua gerou Joiaquim, Joiaquim gerou Eliasibe — até a dedicação dos muros, com dois coros de ação de graças sobre a muralha. O sacerdócio pós-exílico é, ao mesmo tempo, continuidade e recomeço: mesma linhagem de Arão, templo novo, e um sumo sacerdote sem rei ao lado, governando com o descendente de Davi.',
    ],
    referencias: [
      r('esd', 'Esdras', 2, 36, 'Ed 2:36'),
      r('esd', 'Esdras', 2, 39, 'Ed 2:39'),
      r('1cr', '1 Crônicas', 6, 15, '1Cr 6:15'),
      r('nee', 'Neemias', 12, 1, 'Ne 12:1'),
      r('nee', 'Neemias', 12, 10, 'Ne 12:10'),
      r('nee', 'Neemias', 12, 31, 'Ne 12:31'),
    ],
  },
  {
    titulo: 'Levitas, cantores, porteiros e servos do templo',
    selo: 'Texto bíblico',
    paragrafos: [
      'Os levitas que voltam são poucos: apenas 74 nas duas listas — contraste forte com os milhares de sacerdotes, e o texto não explica o motivo. Ao lado deles vêm os cantores, filhos de Asafe, 128 em Esdras e 148 em Neemias; os porteiros, 139 e 138; e os netinins e filhos dos servos de Salomão, 392 nas duas listas, famílias inteiras dedicadas ao serviço do templo. Quando Esdras prepara a segunda caravana e percebe que não há levitas no grupo, manda buscar ministros para a casa de Deus em Casifia — a função precisava de gente da linhagem certa.',
      '1 Crônicas 6 e 9 completam o quadro do serviço: os cantores Hemã, Asafe e Etã, das três casas de Levi — Coate, Gérson e Merari —, os porteiros guardando as entradas por turnos e os levitas encarregados dos utensílios, da farinha, do vinho, do azeite e do incenso. A genealogia aqui é escala de serviço: quem canta, quem guarda a porta e quem prepara o pão da proposição é definido pelo nascimento, registrado nome por nome.',
    ],
    referencias: [
      r('esd', 'Esdras', 2, 40, 'Ed 2:40'),
      r('esd', 'Esdras', 2, 41, 'Ed 2:41'),
      r('esd', 'Esdras', 2, 58, 'Ed 2:58'),
      r('esd', 'Esdras', 8, 15, 'Ed 8:15'),
      r('1cr', '1 Crônicas', 6, 31, '1Cr 6:31'),
      r('1cr', '1 Crônicas', 9, 26, '1Cr 9:26'),
    ],
  },
  {
    titulo: 'Descendentes de Davi: a casa real sem trono',
    selo: 'Texto bíblico',
    paragrafos: [
      'A casa de Davi volta do exílio sem coroa, mas não sem nome. 1 Crônicas 3 segue a linhagem de Salomão até Jeconias, o rei deportado, e continua depois dele: Salatiel, Zorobabel, e os filhos e netos de Zorobabel por várias gerações, já sem reinado, sem datas de governo e sem feitos — só nomes ligados a nomes. É uma genealogia de sobrevivência: a promessa de 2 Samuel 7 não tem trono visível, mas a linha não se rompe no registro.',
      'Zorobabel, governador de Judá sob a Pérsia, lança os fundamentos do templo com Jesua, e Ageu o chama de “servo” e “anel de selar” de Deus. Na caravana de Esdras, Hatus é apresentado simplesmente como “dos filhos de Davi” — séculos depois, a identificação continua sendo a linhagem. Mateus e Lucas, mais tarde, vão retomar exatamente esses nomes — Salatiel e Zorobabel — nas genealogias de Jesus: a ponte entre o exílio e Belém passa por esta lista seca de Crônicas.',
    ],
    referencias: [
      r('1cr', '1 Crônicas', 3, 17, '1Cr 3:17'),
      r('1cr', '1 Crônicas', 3, 19, '1Cr 3:19'),
      r('esd', 'Esdras', 3, 8, 'Ed 3:8'),
      r('age', 'Ageu', 2, 23, 'Ag 2:23'),
      r('esd', 'Esdras', 8, 2, 'Ed 8:2'),
      r('mat', 'Mateus', 1, 12, 'Mt 1:12'),
    ],
  },
  {
    titulo: 'Quem não comprovou a genealogia: o limite do registro',
    selo: 'Texto bíblico',
    paragrafos: [
      'Nem todos conseguiram provar de onde vinham. Esdras 2 registra 652 pessoas — filhos de Delaías, de Tobias e de Necoda — que “não puderam mostrar a casa de seus pais nem a sua descendência, se eram de Israel”; Neemias 7 traz 642 para o mesmo grupo. O texto não os expulsa da lista: eles estão contados entre os que subiram, mas com a lacuna declarada. A identidade deles ficou em aberto no próprio documento.',
      'Mais grave era o caso dos sacerdotes Habaías, Coz e Barzilai — este último tinha tomado o nome do sogro gileadita ao casar — que procuraram o registro genealógico, não o acharam e foram excluídos do sacerdócio como impuros para a função, sem comer das coisas santíssimas “até que se levantasse um sacerdote com Urim e Tumim”. A decisão não declara que não eram sacerdotes: declara que, sem prova, a função esperava. Genealogia, aqui, é fronteira de função — e o texto preserva até o nome de quem ficou do lado de fora dela.',
    ],
    referencias: [
      r('esd', 'Esdras', 2, 59, 'Ed 2:59'),
      r('esd', 'Esdras', 2, 61, 'Ed 2:61'),
      r('esd', 'Esdras', 2, 62, 'Ed 2:62'),
      r('esd', 'Esdras', 2, 63, 'Ed 2:63'),
      r('nee', 'Neemias', 7, 64, 'Ne 7:64'),
    ],
  },
];

interface GrupoRetorno {
  id: string;
  nome: string;
  resumo: string;
  dados: string[];
  referencias: Referencia[];
}

const GRUPOS: GrupoRetorno[] = [
  {
    id: 'familias',
    nome: 'Famílias do retorno',
    resumo:
      'Casas paternas e cidades que subiram com Zorobabel e Jesua. A assembleia inteira soma 42.360 nas duas listas, além de servos e cantores.',
    dados: [
      'Filhos de Parós: 2.172 · Paate-Moabe: 2.812 · Senaa: 3.630 em Esdras, 3.930 em Neemias',
      'Homens de Belém, Anatote, Ramá e Geba, Jericó e outras cidades de Judá e Benjamim',
      'Segunda caravana com Esdras, por chefes de casas paternas (Esdras 8)',
    ],
    referencias: [
      r('esd', 'Esdras', 2, 3, 'Ed 2:3'),
      r('esd', 'Esdras', 2, 64, 'Ed 2:64'),
      r('nee', 'Neemias', 7, 66, 'Ne 7:66'),
      r('esd', 'Esdras', 8, 1, 'Ed 8:1'),
    ],
  },
  {
    id: 'sacerdotes',
    nome: 'Sacerdotes',
    resumo:
      'Quatro casas sacerdotais voltam do exílio com os mesmos números nas duas listas; a linha de Arão chega a Jeozadaque e ao filho Jesua.',
    dados: [
      'Jedaías, da casa de Jesua: 973 · Imer: 1.052 · Pasur: 1.247 · Harim: 1.017',
      'Jesua, filho de Jeozadaque, sumo sacerdote ao lado de Zorobabel',
      'Neemias 12 segue as gerações: Jesua, Joiaquim, Eliasibe, Joiada, Jônatas, Jadua',
    ],
    referencias: [
      r('esd', 'Esdras', 2, 36, 'Ed 2:36'),
      r('1cr', '1 Crônicas', 6, 15, '1Cr 6:15'),
      r('nee', 'Neemias', 12, 10, 'Ne 12:10'),
    ],
  },
  {
    id: 'levitas',
    nome: 'Levitas e servidores',
    resumo:
      'Poucos levitas, cantores de Asafe, porteiros e famílias de servos do templo: a genealogia como escala de serviço.',
    dados: [
      'Levitas: 74 nas duas listas · cantores de Asafe: 128 em Esdras, 148 em Neemias',
      'Porteiros: 139 em Esdras, 138 em Neemias · netinins e servos de Salomão: 392',
      'Cantores Hemã, Asafe e Etã, das casas de Coate, Gérson e Merari',
    ],
    referencias: [
      r('esd', 'Esdras', 2, 40, 'Ed 2:40'),
      r('esd', 'Esdras', 2, 58, 'Ed 2:58'),
      r('1cr', '1 Crônicas', 6, 31, '1Cr 6:31'),
      r('1cr', '1 Crônicas', 9, 26, '1Cr 9:26'),
    ],
  },
  {
    id: 'davi',
    nome: 'Descendentes de Davi',
    resumo:
      'A casa real continua depois de Jeconias sem trono: Salatiel, Zorobabel e as gerações seguintes, só nomes ligados a nomes.',
    dados: [
      'Jeconias deportado, depois Salatiel e Zorobabel (1 Crônicas 3)',
      'Zorobabel governador, lança os fundamentos do templo com Jesua',
      'Hatus, “dos filhos de Davi”, sobe na caravana de Esdras',
    ],
    referencias: [
      r('1cr', '1 Crônicas', 3, 17, '1Cr 3:17'),
      r('esd', 'Esdras', 3, 8, 'Ed 3:8'),
      r('esd', 'Esdras', 8, 2, 'Ed 8:2'),
    ],
  },
  {
    id: 'sem-prova',
    nome: 'Quem não comprovou',
    resumo:
      'Famílias sem registro da casa paterna e sacerdotes sem prova da linhagem: contados na lista, com a lacuna declarada.',
    dados: [
      'Delaías, Tobias e Necoda: 652 em Esdras, 642 em Neemias, sem mostrar a descendência',
      'Sacerdotes Habaías, Coz e Barzilai excluídos do sacerdócio por falta de registro',
      'Espera declarada: até um sacerdote com Urim e Tumim',
    ],
    referencias: [
      r('esd', 'Esdras', 2, 59, 'Ed 2:59'),
      r('esd', 'Esdras', 2, 62, 'Ed 2:62'),
      r('esd', 'Esdras', 2, 63, 'Ed 2:63'),
      r('nee', 'Neemias', 7, 64, 'Ne 7:64'),
    ],
  },
];

interface LinhaComparacao {
  item: string;
  esdras: string;
  neemias: string;
  nota: string;
}

const COMPARACAO: LinhaComparacao[] = [
  { item: 'Filhos de Ara', esdras: '775', neemias: '652', nota: 'Diferença declarada, sem correção silenciosa.' },
  { item: 'Filhos de Zatu', esdras: '945', neemias: '845', nota: 'Cem a menos em Neemias.' },
  { item: 'Filhos de Azgade', esdras: '1.222', neemias: '2.322', nota: 'Mil a mais em Neemias.' },
  { item: 'Filhos de Adim', esdras: '454', neemias: '655', nota: 'Divergência entre as listas.' },
  { item: 'Filhos de Hasum', esdras: '223', neemias: '328', nota: 'Divergência entre as listas.' },
  { item: 'Homens de Betel e Ai', esdras: '223', neemias: '123', nota: 'Cem a menos em Neemias.' },
  { item: 'Filhos de Senaa', esdras: '3.630', neemias: '3.930', nota: 'A maior casa da lista, com números diferentes.' },
  { item: 'Cantores, filhos de Asafe', esdras: '128', neemias: '148', nota: 'Vinte a mais em Neemias.' },
  { item: 'Porteiros', esdras: '139', neemias: '138', nota: 'Um a menos em Neemias.' },
  { item: 'Sem comprovar a genealogia', esdras: '652', neemias: '642', nota: 'O mesmo grupo, contagens diferentes.' },
  { item: 'Assembleia inteira', esdras: '42.360', neemias: '42.360', nota: 'O total é o mesmo, embora as parcelas divirjam e a soma dos itens não feche com o total em nenhuma das listas.' },
];

const INVESTIGACAO: SecaoArtigo[] = [
  {
    titulo: 'O nome como documento: identidade sem rei e sem terra',
    selo: 'Investigação · texto e interpretação',
    paragrafos: [
      'No exílio, Israel perdeu rei, templo e terra — três pilares de identidade. O que restou foi a família e o nome. Por isso as listas pós-exílicas são tão detalhadas: dizer “filhos de Parós” ou “homens de Anatote” era dizer quem você é, de onde vem e a que lugar tem direito de voltar. A genealogia funcionou como documento de identidade de um povo sem Estado: guardada em casa, conferida na volta e relida gerações depois por Neemias para repovoar Jerusalém.',
      'O Cronista leva isso ao extremo: nove capítulos de genealogias antes de qualquer narrativa, de Adão às famílias morando em Jerusalém. Para a comunidade do retorno, a pergunta “quem somos?” era respondida com uma lista de nomes que ligava o presente ao começo de tudo. Interpretação declarada: ler 1 Crônicas 1–9 como arquivo de identidade é leitura do conjunto da obra; o texto mesmo apresenta as listas sem explicar o próprio propósito em cada capítulo.',
    ],
    referencias: [
      r('nee', 'Neemias', 7, 5, 'Ne 7:5'),
      r('1cr', '1 Crônicas', 9, 2, '1Cr 9:2'),
      r('esd', 'Esdras', 2, 70, 'Ed 2:70'),
    ],
  },
  {
    titulo: 'Genealogia, terra e função: o que a prova garantia',
    selo: 'Investigação · texto bíblico',
    paragrafos: [
      'Provar a linhagem garantia três coisas concretas. Primeiro, lugar: as famílias voltam “cada um à sua cidade”, e a cidade de origem na lista é o título de moradia. Segundo, função: só descendente de Arão serve como sacerdote, só levita guarda a porta e canta — quem não provava, esperava fora do serviço, como Habaías, Coz e Barzilai. Terceiro, pertencimento: estar na lista é ser contado entre os que subiram, mesmo quando a prova falta, como os filhos de Delaías, Tobias e Necoda.',
      'O caso de Barzilai mostra o outro lado: ele tomou o nome da família da esposa, uma prática de adoção familiar conhecida, e o nome novo apagou o rastro do nome de nascimento no registro. A genealogia preserva identidade, mas também pode perdê-la quando a família muda de nome. O texto não resolve o caso nem inventa desfecho: deixa a espera pelo Urim e Tumim como última palavra registrada.',
    ],
    referencias: [
      r('esd', 'Esdras', 2, 70, 'Ed 2:70'),
      r('esd', 'Esdras', 2, 61, 'Ed 2:61'),
      r('esd', 'Esdras', 2, 63, 'Ed 2:63'),
      r('nee', 'Neemias', 11, 1, 'Ne 11:1'),
    ],
  },
  {
    titulo: 'Listas vivas: por que Esdras 2 e Neemias 7 divergem',
    selo: 'Investigação · divergência declarada',
    paragrafos: [
      'As duas listas do retorno concordam no total da assembleia, 42.360, e em muitos itens — os quatro grupos de sacerdotes têm exatamente os mesmos números —, mas divergem em dezenas de parcelas: Ara 775 contra 652, Azgade 1.222 contra 2.322, Senaa 3.630 contra 3.930. E em nenhuma das duas a soma dos itens fecha com o total declarado. Esta publicação não corrige uma lista pela outra: mostra as duas como estão, porque a divergência também é dado histórico.',
      'As explicações propostas são hipóteses declaradas: contagens feitas em momentos diferentes da viagem, famílias que se juntaram ou desistiram no caminho, cópias do registro com erros de escriba em números hebraicos parecidos, ou totais herdados de uma tradição anterior às parcelas. Nenhuma é apresentada aqui como fato. O que o texto permite afirmar é o essencial: as mesmas famílias, os mesmos chefes — Zorobabel, Jesua, Neemias, Mordecai — e a mesma assembleia contada duas vezes, com diferenças que a tradição não escondeu.',
    ],
    referencias: [
      r('esd', 'Esdras', 2, 2, 'Ed 2:2'),
      r('nee', 'Neemias', 7, 7, 'Ne 7:7'),
      r('esd', 'Esdras', 2, 64, 'Ed 2:64'),
      r('nee', 'Neemias', 7, 66, 'Ne 7:66'),
    ],
  },
  {
    titulo: 'Fronteira e memória: quem fica dentro, quem fica fora',
    selo: 'Investigação · texto e interpretação',
    paragrafos: [
      'A preservação da identidade tinha um custo registrado no próprio texto. Esdras 9–10 e Neemias 13 tratam dos casamentos com mulheres dos povos da terra como ameaça à “semente santa”, e a solução narrada é dura: separação das esposas estrangeiras e dos filhos. A leitura honesta não suaviza nem celebra sem exame: era uma comunidade pequena, recém-volta, com medo de dissolver-se — e a fronteira genealógica foi usada também contra famílias já formadas. O livro de Rute, com a moabita na linhagem de Davi, permanece no cânon como contraponto interno a essa fronteira.',
      'Ao mesmo tempo, a memória guardou o que a fronteira não apagou: os nomes de quem não comprovou a genealogia continuam na lista, os servos do templo têm famílias nomeadas, e cantoras aparecem contadas entre os retornados. A identidade pós-exílica foi preservada por registro, culto e família — e o registro, com suas lacunas e divergências declaradas, é exatamente o que permite estudá-la hoje sem inventar o que falta.',
    ],
    referencias: [
      r('esd', 'Esdras', 9, 2, 'Ed 9:2'),
      r('esd', 'Esdras', 10, 3, 'Ed 10:3'),
      r('nee', 'Neemias', 13, 23, 'Ne 13:23'),
      r('rut', 'Rute', 4, 17, 'Rt 4:17'),
      r('esd', 'Esdras', 2, 65, 'Ed 2:65'),
    ],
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

export function PosExilico({
  hostBridge,
}: {
  hostBridge: GenealogyHostBridge;
}) {
  const [grupoId, setGrupoId] = useState<string>(() => {
    try {
      const salvo = window.localStorage.getItem(
        'dalet-genealogias-grupo-retorno-v1',
      );
      return GRUPOS.some((grupo) => grupo.id === salvo)
        ? (salvo as string)
        : 'familias';
    } catch {
      return 'familias';
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(
        'dalet-genealogias-grupo-retorno-v1',
        grupoId,
      );
    } catch {
      /* escolha continua na tela mesmo sem guardar */
    }
  }, [grupoId]);

  const grupo = GRUPOS.find((item) => item.id === grupoId) ?? GRUPOS[0];

  const escolher = (id: string) => {
    setGrupoId(id);
    document
      .getElementById('genealogias-pos-exilico-ficha-grupo')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-5">
      <section
        id="genealogias-pos-exilico-artigo"
        className="scroll-mt-20 space-y-5 rounded-2xl border border-[#E6E4DC] bg-white p-5 shadow-sm dark:border-[#323B36] dark:bg-[#1D2320] sm:p-6"
      >
        <div className="space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#A6843E] dark:text-[#DFB85C]">
            Publicação V · 1 Crônicas 1–9 · Esdras · Neemias
          </p>
          <h3 className="font-serif text-[26px] font-semibold leading-tight text-[#1D2618] dark:text-[#F0EDE4] sm:text-[32px]">
            Genealogias pós-exílicas
          </h3>
          <p className="text-sm leading-relaxed text-[#5C6458] dark:text-[#B5BDB6]">
            As famílias que voltaram da Babilônia, os sacerdotes e levitas do
            serviço, os descendentes de Davi sem trono e quem não conseguiu
            comprovar a genealogia. Toque numa referência para ler o versículo
            sem sair da revista.
          </p>
        </div>

        <Figura
          src={IMG_RETORNO}
          alt="Famílias de retornados do exílio, rostos inteiros, com crianças e jumentos carregados, chegando a Jerusalém ao amanhecer"
          legenda="O retorno das famílias a Jerusalém — ilustração a partir de Esdras 1–2, sem retrato histórico dos retornados."
        />

        <BlocoArtigo secoes={ARTIGO} hostBridge={hostBridge} />

        <Figura
          src={IMG_SACERDOTES}
          alt="Sacerdotes e levitas de linho branco, rostos inteiros, diante do altar reconstruído, com cantores de harpa ao lado"
          legenda="Sacerdotes, levitas e cantores no serviço restaurado — ilustração a partir de Esdras 3 e Neemias 12."
        />
      </section>

      <section
        id="genealogias-pos-exilico-grupos"
        className="scroll-mt-20 space-y-5 rounded-2xl border border-[#E6E4DC] bg-white p-5 shadow-sm dark:border-[#323B36] dark:bg-[#1D2320] sm:p-6"
      >
        <div className="space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#A6843E] dark:text-[#DFB85C]">
            Os grupos do retorno
          </p>
          <h3 className="font-serif text-[26px] font-semibold leading-tight text-[#1D2618] dark:text-[#F0EDE4]">
            Famílias, sacerdócio e quem ficou sem prova
          </h3>
          <p className="text-sm leading-relaxed text-[#5C6458] dark:text-[#B5BDB6]">
            Toque num grupo para abrir o quadro dele logo abaixo. As listas
            registram famílias em conjunto — sem fingir ficha de cada
            retornado.
          </p>
        </div>

        <div
          className="flex flex-wrap gap-1.5"
          role="group"
          aria-label="Grupos do retorno do exílio"
        >
          {GRUPOS.map((item) => {
            const ativo = item.id === grupoId;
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
                {item.nome}
              </button>
            );
          })}
        </div>

        <article
          id="genealogias-pos-exilico-ficha-grupo"
          className="scroll-mt-20 space-y-3 rounded-2xl border border-[#E6E4DC] bg-[#FAFAF7] p-4 dark:border-[#323B36] dark:bg-[#242B27] sm:p-5"
        >
          <h4 className="font-serif text-[24px] font-semibold leading-tight text-[#1D2618] dark:text-[#F0EDE4]">
            {grupo.nome}
          </h4>
          <p className="text-[15px] leading-relaxed text-[#3E463B] dark:text-[#D5DAD2]">
            {grupo.resumo}
          </p>
          <ul className="space-y-1.5">
            {grupo.dados.map((dado) => (
              <li
                key={dado.slice(0, 32)}
                className="text-[15px] leading-relaxed text-[#3E463B] dark:text-[#D5DAD2]"
              >
                <span aria-hidden="true" className="mr-2 text-[#A6843E] dark:text-[#DFB85C]">
                  —
                </span>
                {dado}
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-1.5">
            {grupo.referencias.map((referencia) => (
              <Ref
                key={referencia.rotulo}
                hostBridge={hostBridge}
                referencia={referencia}
                contexto={grupo.nome}
              />
            ))}
          </div>
        </article>

        <Figura
          src={IMG_REGISTRO}
          alt="Escriba idoso, rosto inteiro, registrando em pergaminho em branco as famílias de retornados em fila diante dele"
          legenda="O registro das famílias que voltaram — ilustração a partir de Esdras 2 e Neemias 7, pergaminho sem escrita legível."
        />
      </section>

      <section
        id="genealogias-pos-exilico-listas"
        className="scroll-mt-20 space-y-5 rounded-2xl border border-[#E6E4DC] bg-white p-5 shadow-sm dark:border-[#323B36] dark:bg-[#1D2320] sm:p-6"
      >
        <div className="space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#A6843E] dark:text-[#DFB85C]">
            As duas listas do retorno
          </p>
          <h3 className="font-serif text-[26px] font-semibold leading-tight text-[#1D2618] dark:text-[#F0EDE4]">
            Esdras 2 × Neemias 7, divergências declaradas
          </h3>
          <p className="text-sm leading-relaxed text-[#5C6458] dark:text-[#B5BDB6]">
            A mesma assembleia contada duas vezes. Os números abaixo são os
            das duas listas como estão — sem correção silenciosa de uma pela
            outra.
          </p>
        </div>

        <div className="hidden overflow-hidden rounded-2xl border border-[#E6E4DC] dark:border-[#323B36] sm:block">
          <table className="w-full text-left text-[15px] text-[#3E463B] dark:text-[#D5DAD2]">
            <thead>
              <tr className="bg-[#FAFAF7] text-[11px] font-bold uppercase tracking-[0.14em] text-[#A6843E] dark:bg-[#242B27] dark:text-[#DFB85C]">
                <th className="px-4 py-3">Item</th>
                <th className="px-4 py-3 tabular-nums">Esdras 2</th>
                <th className="px-4 py-3 tabular-nums">Neemias 7</th>
                <th className="px-4 py-3">Nota</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E4DC] dark:divide-[#323B36]">
              {COMPARACAO.map((linha) => (
                <tr key={linha.item}>
                  <td className="px-4 py-3 font-semibold">{linha.item}</td>
                  <td className="px-4 py-3 tabular-nums">{linha.esdras}</td>
                  <td className="px-4 py-3 tabular-nums">{linha.neemias}</td>
                  <td className="px-4 py-3">{linha.nota}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="space-y-3 sm:hidden">
          {COMPARACAO.map((linha) => (
            <article
              key={linha.item}
              className="space-y-1.5 rounded-2xl border border-[#E6E4DC] bg-[#FAFAF7] p-4 dark:border-[#323B36] dark:bg-[#242B27]"
            >
              <h4 className="font-serif text-[18px] font-semibold leading-snug text-[#1D2618] dark:text-[#F0EDE4]">
                {linha.item}
              </h4>
              <p className="text-[15px] tabular-nums text-[#3E463B] dark:text-[#D5DAD2]">
                Esdras 2: <strong>{linha.esdras}</strong> · Neemias 7:{' '}
                <strong>{linha.neemias}</strong>
              </p>
              <p className="text-sm leading-relaxed text-[#5C6458] dark:text-[#B5BDB6]">
                {linha.nota}
              </p>
            </article>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          <Ref
            hostBridge={hostBridge}
            referencia={r('esd', 'Esdras', 2, 64, 'Ed 2:64')}
            contexto="Total da assembleia em Esdras 2"
          />
          <Ref
            hostBridge={hostBridge}
            referencia={r('nee', 'Neemias', 7, 66, 'Ne 7:66')}
            contexto="Total da assembleia em Neemias 7"
          />
        </div>
      </section>

      <section
        id="genealogias-pos-exilico-identidade"
        className="scroll-mt-20 space-y-5 rounded-2xl border border-[#E6E4DC] bg-white p-5 shadow-sm dark:border-[#323B36] dark:bg-[#1D2320] sm:p-6"
      >
        <div className="space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#A6843E] dark:text-[#DFB85C]">
            Investigação especial
          </p>
          <h3 className="font-serif text-[26px] font-semibold leading-tight text-[#1D2618] dark:text-[#F0EDE4]">
            A identidade familiar depois do exílio
          </h3>
        </div>
        <BlocoArtigo secoes={INVESTIGACAO} hostBridge={hostBridge} />
      </section>
    </div>
  );
}
