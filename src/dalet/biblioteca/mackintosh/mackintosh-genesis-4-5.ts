import type { NotaMackintoshTexto } from '../notasMackintosh';

/**
 * Resumo nosso, traduzido do original em domínio público:
 * C. H. Mackintosh, "Notes on the Book of Genesis" (edição
 * americana de 1863), capítulos IV–V agrupados pelo autor.
 * Fonte: Project Gutenberg nº 37915.
 * Adaptações: o original tem cerca de 7.800 palavras; esta
 * leitura o condensa, omitindo repetições, as notas de rodapé
 * e os exemplos de época (trilhos de ferro, fios elétricos),
 * e resumindo as digressões sobre fé e sentimento e sobre a
 * esperança da Igreja. Títulos das partes são nossos.
 * Citações bíblicas só por referência ou frase curta.
 */
const texto: NotaMackintoshTexto = {
  abertura:
    'Mackintosh trata Gênesis 4 e 5 juntos, como uma só seção. Gênesis é, para ele, o “canteiro de sementes” de toda a Bíblia: em Caim e Abel surgem os dois primeiros tipos, o homem religioso do mundo e o homem de fé. Ele escreve da perspectiva dos Irmãos, dispensacionalista, ao ler Abel e Enoque como figuras da cruz e da vinda de Cristo para a Igreja — perspectiva declarada, sem esconder.',
  partes: [
    {
      titulo: 'Dois irmãos, uma só natureza caída',
      paragrafos: [
        'Caim e Abel nasceram fora do Éden, filhos de Adão caído. Naturalmente, nada os distinguia: ambos pecadores, nenhum inocente. Se a diferença fosse natural, não haveria lugar para a graça nem para a fé; não há qualidades naturais que levem de volta a Deus. Adão, alcançado pela graça, não podia transmitir a fé aos filhos: o natural se herda; a fé, não. Daí os dois cabeças: em Adão, pecado e morte; em Cristo, justiça e vida (Romanos 5:12–21).',
      ],
      referencias: ['Gênesis 4:1', 'Romanos 5:19', 'João 3:6'],
    },
    {
      titulo: 'A diferença estava no sacrifício',
      paragrafos: [
        'Sem diferença de natureza nem de circunstâncias, o que separou os irmãos? A diferença estava inteiramente nos sacrifícios: não era questão do ofertante, mas da oferta. Pela fé, Abel ofereceu sacrifício mais excelente que Caim, e Deus deu testemunho das suas dádivas (Hebreus 11:4). O fundamento de aproximação de Deus não está no pecador, mas fora dele, na obra de outro. A paz não se apoia no que ele é, mas no que Cristo é; Deus testemunha da dádiva, e a dádiva é Cristo.',
      ],
      citacao: '“Pela fé Abel ofereceu a Deus sacrifício mais excelente do que Caim.”',
      referencias: ['Gênesis 4:4', 'Hebreus 11:4'],
    },
    {
      titulo: 'Caim: religião sem sangue',
      paragrafos: [
        'Caim trouxe do fruto da terra; Abel, dos primogênitos do rebanho e da gordura. Deus atentou para Abel e sua oferta, e não para Caim e a dele (Gênesis 4:3–5). Caim ofereceu o fruto de uma terra amaldiçoada, sem sangue que removesse a maldição: um “sacrifício sem sangue”, porque não tinha fé. Se tivesse, saberia que sem derramamento de sangue não há remissão (Hebreus 9:22). O suor do pecador não satisfaz a santidade de Deus, que não é servido como quem precisa de alguma coisa (Atos 17:25): o homem quer fazer de Deus um recebedor, quando ele é o grande Doador. É a “adoração de Caim”.',
      ],
      referencias: ['Gênesis 4:3', 'Gênesis 4:5', 'Hebreus 9:22', 'Atos 17:25'],
    },
    {
      titulo: 'Abel: fé que se esconde atrás da oferta',
      paragrafos: [
        'Abel, pela fé, entendeu que Deus se aproxima por sacrifício: pôs a morte de outro entre si e a consequência do seu pecado. É a cruz em figura. O pecador pode reformar-se e ser moral e religioso, mas morte e juízo continuam diante dele; só a cruz remove os dois e põe vida e glória no lugar (2 Timóteo 1:10; Hebreus 9:26). Abel não forçou o caminho de volta à árvore da vida: tomou o lugar de pecador, com um substituto entre si e Deus — como quem crê, cujo substituto é Cristo. Justificados pela fé, temos paz com Deus (Romanos 5:1).',
      ],
      referencias: ['Gênesis 4:4', 'Romanos 5:1', 'Levítico 17:11'],
    },
    {
      titulo: 'Fé não é sentimento',
      paragrafos: [
        'Fé não é sentimento nem mero assentimento intelectual. O sentimento nasce de nós, olha para dentro e deixa a alma em trevas e dúvida; a fé vem de Deus, liga o coração a ele e à sua Palavra, e olha para Cristo. A fé produz sentimentos verdadeiros, mas os frutos não se confundem com ela: não somos justificados por sentimentos, nem por fé mais sentimentos, mas só pela fé, que crê em Deus quando ele fala. É ela que justifica, purifica o coração, opera pelo amor e vence o mundo (Atos 15:9; Gálatas 5:6; 1 João 5:4).',
      ],
      referencias: ['Hebreus 11:4', 'Gálatas 5:6', '1 João 5:4'],
    },
    {
      titulo: 'Ira, homicídio e a cidade de Caim',
      paragrafos: [
        'O que encheu Abel de paz encheu Caim de ira: “irou-se fortemente, e descaiu-lhe o semblante” (Gênesis 4:5). Deus não podia recebê-lo com seus pecados, e ele não quis o sangue que expia; rejeitado, matou o irmão (Gênesis 4:8) — fruto da falsa adoração. Depois saiu da presença de Deus e edificou uma cidade; sua família cultivou agricultura, música e metalurgia. Não queria Deus: quis enfeitar o mundo amaldiçoado e ser respeitável nele. É “o caminho de Caim” (Judas 11): o remédio de Deus para limpar, rejeitado; o esforço humano para melhorar, no lugar. Abel achou refúgio em Deus e, em vez de cidade, uma sepultura.',
      ],
      citacao: '“Ai deles! porque entraram pelo caminho de Caim.”',
      referencias: ['Gênesis 4:8', 'Gênesis 4:17', 'Judas 11'],
    },
    {
      titulo: 'Gênesis 5: “e morreu” — e Enoque',
      paragrafos: [
        'O capítulo 5 confirma o quadro: após centenas de anos e filhos e filhas, registra-se “e morreu”. A morte reinou de Adão a Moisés (Romanos 5:14) e entrou pelo pecado (Romanos 5:12); nenhum progresso humano desarma esse aguilhão. A exceção é Enoque, o sétimo desde Adão: “andou Enoque com Deus; e não se viu mais, porquanto Deus para si o tomou” (Gênesis 5:24). Pela fé foi transladado para não ver a morte (Hebreus 11:5). Sua fé não lhe foi dada para melhorar o mundo, mas para andar com Deus, testemunha da graça e do juízo vindouro.',
      ],
      citacao: '“E andou Enoque com Deus.”',
      referencias: ['Gênesis 5:24', 'Hebreus 11:5', 'Romanos 5:12'],
    },
    {
      titulo: 'Cruz e vinda: Abel e Enoque',
      paragrafos: [
        'Abel e Enoque ensinam onde a fé repousa e o que a esperança aguarda, com o andar com Deus no meio. A cruz e a vinda do Senhor são, na frase que Mackintosh cita, os dois extremos da existência da Igreja, prefigurados no sacrifício de Abel e na trasladação de Enoque: justificada pela morte e ressurreição de Cristo, ela espera ser recebida por ele (Gálatas 5:5). Na leitura dispensacionalista dele, Enoque foi tirado antes do juízo, como figura da Igreja, que não aguarda eventos prévios, mas “o Filho vindo do céu” (1 Tessalonicenses 1:10), a estrela da manhã, antes de o remanescente de Israel ver o Sol da justiça (Malaquias 4:2).',
      ],
      referencias: ['Gênesis 5:24', '1 Tessalonicenses 1:10', '1 Coríntios 15:51'],
    },
  ],
  conclusao:
    'Dois caminhos se abrem: o de Caim, religião sem sangue que enfeita o mundo e persegue o justo, e o da fé, que se esconde atrás do sacrifício, anda com Deus e aguarda ser tirada antes do juízo. Fica a promessa: nenhum bem negará Deus aos que andam na retidão (Salmos 84:11). Fonte: Mackintosh, Notas sobre Gênesis, caps. 4–5 (1863), domínio público, Gutenberg nº 37915. Tradução/resumo por IA, não revisada.',
};

export default texto;
