// Corte de peso (29 dez 2026): Spurgeon, Orações da Bíblia e planos
// longos fora do caminho inicial do Devocional. Só baixa ao se
// aproximar da área ou ao chegar por destino/âncora exata.
import imgManha from '../../assets/images/devocional/dev-manha-spurgeon-v1.webp';
import imgNoite from '../../assets/images/devocional/dev-noite-spurgeon-v1.webp';
import imgMoises from '../../assets/images/devocional/dev-oracao-moises-v1.webp';
import imgAna from '../../assets/images/devocional/dev-oracao-ana-v1.webp';
import imgSalomao from '../../assets/images/devocional/dev-oracao-salomao-v1.webp';
import imgDaniel from '../../assets/images/devocional/dev-oracao-daniel-v1.webp';
import imgNeemias from '../../assets/images/devocional/dev-oracao-neemias-v1.webp';
import imgJesus from '../../assets/images/devocional/dev-oracao-jesus-v1.webp';
import imgPaulo from '../../assets/images/devocional/dev-oracao-paulo-v1.webp';
import imgPlanoSalmos from '../../assets/images/devocional/dev-plano-salmos-v1.webp';
import imgPlanoJesus from '../../assets/images/devocional/dev-plano-jesus-v1.webp';
import imgPlanoOracao from '../../assets/images/devocional/dev-plano-oracao-v1.webp';
import imgPlanoPerseveranca from '../../assets/images/devocional/dev-plano-perseveranca-v1.webp';

export type RefDadosDevocional = { rotulo: string; livro: string; nome: string; capitulo: number; versiculo: number };
type RefDados = RefDadosDevocional;
export type GuiadaDevocional = {
  id: string; etiqueta: string; titulo: string; fonte?: string;
  chave: RefDados; leitura: RefDados[]; texto: string[];
  oracao: string; aplicacao: string[];
  estudo: { original: string; contexto: string; perguntas: string[] };
  imagem: string; alt: string; legenda: string;
};
export const GUIADAS: GuiadaDevocional[] = [
  {
    id: 'dev-manha-spurgeon', etiqueta: 'MANHÃ · CLÁSSICO LIVRE', titulo: 'Manhã: perseverai na oração',
    fonte: 'Charles H. Spurgeon (1834–1892), “Morning and Evening”, leitura da manhã de 2 de janeiro, sobre Colossenses 4:2. Original em domínio público; tradução gerada por IA · não revisada, sem consultar tradução portuguesa moderna.',
    chave: { rotulo: 'Colossenses 4:2', livro: 'col', nome: 'Colossenses', capitulo: 4, versiculo: 2 },
    leitura: [
      { rotulo: 'Colossenses 4:2-4', livro: 'col', nome: 'Colossenses', capitulo: 4, versiculo: 2 },
      { rotulo: 'Lucas 18:1', livro: 'luc', nome: 'Lucas', capitulo: 18, versiculo: 1 },
    ],
    texto: [
      'Spurgeon observa como grande parte das Escrituras é ocupada pela oração: exemplos, mandamentos e promessas. Logo no começo lemos que os homens começaram a invocar o nome do Senhor; perto do fim, o “amém” de uma súplica fervorosa ainda ecoa. Jacó lutando, Daniel orando três vezes ao dia, Davi clamando de todo o coração, Elias no monte, Paulo e Silas na prisão — o que isso ensina, senão a importância sagrada e a necessidade da oração?',
      'Se Deus falou tanto de oração, é porque temos muita necessidade dela. Uma alma sem oração é uma alma sem Cristo, diz o pregador com franqueza: a oração é o balbucio da criança que crê, o grito do crente que luta e o descanso do santo que adormece em Jesus. Comece o dia assim: não com a pressa, mas com a conversa que sustenta todas as outras.',
    ],
    oracao: 'Senhor, ensina-me a perseverar na oração hoje: vigilante, agradecido e sem desistir. Que a primeira voz do meu dia seja a tua, e a minha primeira conversa, contigo. Amém.',
    aplicacao: ['Ore antes de abrir mensagens e notícias.', 'Volte a Deus três vezes hoje, em pausas curtas, como Daniel.', 'Agradeça por uma resposta já recebida antes de pedir outra.'],
    estudo: {
      original: '«Perseverai» é proskarteréō (προσκαρτερέω), apegar-se com constância, não desistir. «Vigiando» é grēgoréō, estar acordado e atento: oração perseverante não é repetição vazia, é atenção amorosa.',
      contexto: 'Colossenses 4 fecha a carta com pedidos de oração pela porta aberta ao evangelho. Paulo, preso, pede oração não primeiro pela liberdade, mas pela clareza da palavra — a oração ordena as prioridades.',
      perguntas: ['Sua oração tem sido perseverança ou só emergência?', 'Que promessa de oração você precisa reler hoje?', 'Como a gratidão guarda a oração de virar só lista de medos?'],
    },
    imagem: imgManha, alt: 'Amanhecer pela janela de pedra com Bíblia aberta de páginas em branco e lamparina acesa',
    legenda: 'Representação artística — a manhã e a oração perseverante (Colossenses 4:2). Páginas em branco de propósito, sem texto deformado.',
  },
  {
    id: 'dev-noite-spurgeon', etiqueta: 'NOITE · CLÁSSICO LIVRE', titulo: 'Noite: renovai as vossas forças',
    fonte: 'Charles H. Spurgeon (1834–1892), “Morning and Evening”, leitura da noite de 2 de janeiro, sobre Isaías 41:1. Original em domínio público; tradução gerada por IA · não revisada, sem consultar tradução portuguesa moderna.',
    chave: { rotulo: 'Isaías 41:1', livro: 'isa', nome: 'Isaías', capitulo: 41, versiculo: 1 },
    leitura: [
      { rotulo: 'Isaías 40:31', livro: 'isa', nome: 'Isaías', capitulo: 40, versiculo: 31 },
      { rotulo: 'Salmo 4:8', livro: 'sal', nome: 'Salmos', capitulo: 4, versiculo: 8 },
    ],
    texto: [
      'Tudo na terra precisa ser renovado; nenhuma criatura continua por si mesma. Spurgeon lembra o salmista: “tu renovas a face da terra”. O dia que termina gastou forças do corpo, da mente e da fé — e a noite não é só pausa, é o lugar onde Deus renova o que o dia consumiu.',
      'A promessa é para os que esperam no Senhor: renovarão as suas forças. Antes de dormir, endireite o caminho torto do coração: confesse o que pesou, entregue o que não se resolveu e aproxime-se do trono da misericórdia com súplica humilde. Quem entrega a noite a Deus acorda com forças que não fabricou.',
    ],
    oracao: 'Senhor, renova as minhas forças nesta noite. Recebe o que ficou por resolver, perdoa o que errei hoje e guarda o meu sono em paz. Amém.',
    aplicacao: ['Confesse a Deus, pelo nome, o peso maior do dia.', 'Entregue por escrito ou em oração o que não se resolveu.', 'Durma repetindo uma promessa, em vez de repassar preocupações.'],
    estudo: {
      original: '«Renovar» em Isaías 40:31 é ḥālap (חָלַף), trocar, substituir: Deus não remenda a força velha, dá outra. No Salmo 4:8, «em paz me deitarei» usa šālôm, inteireza e segurança.',
      contexto: 'Isaías 41 abre um tribunal cósmico em que Deus chama as nações e consola Israel: “não temas”. A renovação da noite anterior (40:31) prepara o povo para ouvir, sem medo, o Deus que o escolheu.',
      perguntas: ['O que o dia consumiu em você que só Deus pode renovar?', 'Que caminho torto precisa ser endireitado antes de dormir?', 'Você entrega a noite a Deus ou leva o dia para a cama?'],
    },
    imagem: imgNoite, alt: 'Noite estrelada com lua pela janela, lamparina acesa e Bíblia aberta de páginas em branco',
    legenda: 'Representação artística — a noite, o descanso e a força renovada (Isaías 41:1).',
  },
  {
    id: 'dev-oracao-moises', etiqueta: 'ORAÇÕES DA BÍBLIA', titulo: 'Moisés: interceder pelo povo',
    chave: { rotulo: 'Êxodo 32:11', livro: 'exo', nome: 'Êxodo', capitulo: 32, versiculo: 11 },
    leitura: [
      { rotulo: 'Êxodo 32:11-14', livro: 'exo', nome: 'Êxodo', capitulo: 32, versiculo: 11 },
      { rotulo: 'Números 14:13-19', livro: 'num', nome: 'Números', capitulo: 14, versiculo: 13 },
    ],
    texto: [
      'Diante do bezerro de ouro, Moisés não defendeu o próprio nome: defendeu o povo e a glória de Deus. “Por que se acenderá a tua ira contra o teu povo?” A intercessão verdadeira coloca-se entre o juízo merecido e a misericórdia prometida, lembrando a Deus — com reverência — as suas próprias promessas a Abraão, Isaque e Israel.',
      'Moisés chegou a pedir para ser riscado do livro, se o povo não fosse perdoado. É o retrato antecipado do Mediador maior. Ore assim por quem você ama: não como espectador distante, mas como quem carrega nomes diante de Deus, com ousadia e lágrimas.',
    ],
    oracao: 'Senhor, intercedo hoje por quem amo e por quem se afastou. Lembra-te das tuas promessas, perdoa, restaura e não deixes o teu nome ser envergonhado. Amém.',
    aplicacao: ['Ore pelo nome por três pessoas afastadas de Deus.', 'Lembre a Deus, em oração, uma promessa bíblica sobre elas.', 'Não desista de interceder porque a resposta demora.'],
    estudo: {
      original: '«Suplicou» em Êxodo 32:11 é ḥālal (חָלָה) no piel, adoecer de tanto rogar, apaziguar. Interceder também é pāgaʿ, encontrar-se e insistir: oração que se coloca no caminho.',
      contexto: 'Êxodo 32 é a quebra da aliança logo depois dos Dez Mandamentos. A intercessão de Moisés não muda o caráter de Deus; revela o coração do mediador que Deus mesmo levantou para o povo.',
      perguntas: ['Por quem você tem parado de interceder?', 'Sua oração defende o seu nome ou o nome de Deus?', 'Que promessa sustenta a sua intercessão?'],
    },
    imagem: imgMoises, alt: 'Moisés de barba branca no monte do deserto com as mãos erguidas e o povo distante no vale',
    legenda: 'Representação artística — Moisés intercedendo pelo povo (Êxodo 32:11).',
  },
  {
    id: 'dev-oracao-ana', etiqueta: 'ORAÇÕES DA BÍBLIA', titulo: 'Ana: a oração que Deus ouve em silêncio',
    chave: { rotulo: '1 Samuel 1:10', livro: '1sa', nome: '1 Samuel', capitulo: 1, versiculo: 10 },
    leitura: [
      { rotulo: '1 Samuel 1:9-18', livro: '1sa', nome: '1 Samuel', capitulo: 1, versiculo: 9 },
      { rotulo: '1 Samuel 2:1-2', livro: '1sa', nome: '1 Samuel', capitulo: 2, versiculo: 1 },
    ],
    texto: [
      'Ana orou com a alma amargurada, chorando abundantemente, com os lábios se movendo e a voz sem sair. Eli a julgou embriagada; Deus a ouviu como mãe. Há orações que não têm volume, mas têm peso: o céu escuta o que a terra interpreta mal.',
      'Ela fez um voto e o cumpriu: o filho pedido foi entregue ao Senhor. Depois, a mulher que chorava cantou um dos maiores cânticos da Bíblia. Deus transforma a oração sussurrada em louvor público. Traga a sua dor sem maquiagem: ele ouve o silêncio cheio de fé.',
    ],
    oracao: 'Senhor, ouve a oração que eu nem consigo dizer em voz alta. Recebe a minha dor, cumpre em mim a tua vontade e transforma o meu choro em cântico. Amém.',
    aplicacao: ['Ore hoje, mesmo sem palavras bonitas, sobre a sua maior dor.', 'Entregue a Deus o que você pede, sem tentar controlar a resposta.', 'Agradeça antes de ver, como Ana fez ao sair do templo.'],
    estudo: {
      original: '«Pediu» em 1 Samuel 1 é šāʾal (שָׁאַל), pedir — raiz do nome Samuel, “pedido a Deus”. «Amargurada» é mar, amargo: a oração de Ana nasce da dor real, não de fórmula.',
      contexto: 'Ana vive a vergonha da esterilidade numa cultura que a lia como juízo. O filho dela, Samuel, ungirá reis e encerrará o tempo dos juízes: a oração escondida muda a história pública.',
      perguntas: ['Que oração silenciosa você tem vergonha de fazer?', 'Você entrega a Deus o que pede, ou só empresta?', 'Como a gratidão antes da resposta muda o coração?'],
    },
    imagem: imgAna, alt: 'Ana ajoelhada orando no templo antigo de pedra, com lágrimas e lamparinas ao fundo',
    legenda: 'Representação artística — Ana derramando a alma diante do Senhor (1 Samuel 1:15).',
  },
  {
    id: 'dev-oracao-salomao', etiqueta: 'ORAÇÕES DA BÍBLIA', titulo: 'Salomão: ouve do céu e perdoa',
    chave: { rotulo: '1 Reis 8:30', livro: '1re', nome: '1 Reis', capitulo: 8, versiculo: 30 },
    leitura: [
      { rotulo: '1 Reis 8:22-30', livro: '1re', nome: '1 Reis', capitulo: 8, versiculo: 22 },
      { rotulo: '2 Crônicas 7:14', livro: '2cr', nome: '2 Crônicas', capitulo: 7, versiculo: 14 },
    ],
    texto: [
      'Na dedicação do templo, Salomão ajoelhou-se diante de todo o Israel e confessou a verdade maior: os céus dos céus não contêm Deus, quanto menos aquela casa. A oração grandiosa começa com humildade: Deus não cabe no nosso templo, mas se inclina a ouvir quem ora.',
      'O pedido que se repete é: ouve do céu, perdoa e age. Salomão orou pelo povo, pelo estrangeiro, pelo derrotado, pelo exilado arrependido. Aprenda a orar grande: não só pelas suas necessidades, mas pela cidade, pela igreja e até por quem ainda não conhece Deus.',
    ],
    oracao: 'Senhor, os céus não te contêm, mas tu ouves quem te busca. Ouve do céu, perdoa o meu pecado e sara a minha terra, a minha casa e a minha igreja. Amém.',
    aplicacao: ['Ore hoje pela sua cidade e pelas autoridades, pelo nome se puder.', 'Interceda por alguém de fora da fé.', 'Humilhe-se, ore e busque a face de Deus antes de pedir a cura da terra.'],
    estudo: {
      original: '«Ouve» é šāmaʿ (שָׁמַע), ouvir com atenção e responder. «Perdoa» é sālaḥ, termo usado só de Deus perdoando: a oração de Salomão sabe quem pode absolver.',
      contexto: '1 Reis 8 é a dedicação do templo de Salomão. A oração antecipa o exílio e o arrependimento futuro: o rei ora já sabendo que o povo falhará — e que haverá caminho de volta.',
      perguntas: ['Sua oração é do tamanho das suas necessidades ou do tamanho de Deus?', 'Por quem de fora você tem orado?', 'Humildade tem precedido os seus pedidos?'],
    },
    imagem: imgSalomao, alt: 'Salomão ajoelhado diante do altar do templo de pedra com as mãos erguidas ao céu',
    legenda: 'Representação artística — Salomão dedicando o templo em oração (1 Reis 8:22).',
  },
  {
    id: 'dev-oracao-daniel', etiqueta: 'ORAÇÕES DA BÍBLIA', titulo: 'Daniel: confissão e súplica no exílio',
    chave: { rotulo: 'Daniel 9:18', livro: 'dan', nome: 'Daniel', capitulo: 9, versiculo: 18 },
    leitura: [
      { rotulo: 'Daniel 9:4-19', livro: 'dan', nome: 'Daniel', capitulo: 9, versiculo: 4 },
      { rotulo: 'Daniel 6:10', livro: 'dan', nome: 'Daniel', capitulo: 6, versiculo: 10 },
    ],
    texto: [
      'Daniel leu a profecia de Jeremias, entendeu o tempo e caiu de joelhos com jejum, pano de saco e cinza. A oração dele não começa com pedidos, mas com confissão: “pecamos, cometemos iniquidade”. Quem quer ver Deus agir na cidade começa concordando com Deus sobre o pecado.',
      'O fundamento da súplica não é a justiça do povo, mas as grandes misericórdias de Deus: “não apresentamos as nossas súplicas confiados na nossa justiça”. E Daniel orava três vezes ao dia, com as janelas abertas, mesmo sob decreto de morte. Constância e confissão: o retrato da oração que move o céu.',
    ],
    oracao: 'Senhor, grande e temível, confesso o meu pecado e o do meu povo. Não confio na minha justiça, mas nas tuas grandes misericórdias: ouve, perdoa e age, por amor do teu nome. Amém.',
    aplicacao: ['Confesse a Deus um pecado concreto, sem desculpas.', 'Ore em horários marcados hoje, como Daniel.', 'Interceda pela sua cidade confessando, não só acusando.'],
    estudo: {
      original: '«Súplicas» em Daniel 9:18 é taḥănûnîm (תַּחֲנוּנִים), pedidos de graça, de ḥānan, ser gracioso. Daniel apela ao caráter gracioso de Deus, não ao mérito do povo.',
      contexto: 'Daniel 9 acontece no primeiro ano de Dario, lendo Jeremias 25 e 29 sobre os setenta anos. A resposta vem com Gabriel e a profecia das setenta semanas: oração e profecia andam juntas.',
      perguntas: ['Sua oração começa com confissão ou com cobrança?', 'Você ora com constância ou só na crise?', 'Em que justiça você tem confiado ao pedir?'],
    },
    imagem: imgDaniel, alt: 'Daniel orando junto à janela aberta com Jerusalém distante e luz dourada',
    legenda: 'Representação artística — Daniel orando com as janelas abertas (Daniel 6:10).',
  },
  {
    id: 'dev-oracao-neemias', etiqueta: 'ORAÇÕES DA BÍBLIA', titulo: 'Neemias: oração antes da reconstrução',
    chave: { rotulo: 'Neemias 1:4', livro: 'nee', nome: 'Neemias', capitulo: 1, versiculo: 4 },
    leitura: [
      { rotulo: 'Neemias 1:4-11', livro: 'nee', nome: 'Neemias', capitulo: 1, versiculo: 4 },
      { rotulo: 'Neemias 2:4', livro: 'nee', nome: 'Neemias', capitulo: 2, versiculo: 4 },
    ],
    texto: [
      'Ao ouvir que Jerusalém estava em ruínas, Neemias sentou-se, chorou, lamentou por dias, jejuou e orou. Antes de pedir ao rei, pediu ao Rei dos reis. Toda reconstrução verdadeira — de muros, de família, de vida — começa de joelhos, não com pressa.',
      'A oração dele mistura adoração, confissão e memória das promessas: “lembra-te da palavra que ordenaste a Moisés”. E quando o rei perguntou o que ele queria, Neemias orou em silêncio, num instante, antes de responder. Ore longo em segredo e você saberá orar curto na hora decisiva.',
    ],
    oracao: 'Senhor, Deus dos céus, grande e temível, ouve a oração do teu servo. Lembra-te das tuas promessas e dá-me graça diante das pessoas e coragem para reconstruir. Amém.',
    aplicacao: ['Chore e ore pela ruína que Deus colocou no seu coração.', 'Antes da conversa difícil de hoje, ore em silêncio por um instante.', 'Dê o primeiro passo prático depois de orar, como Neemias fez.'],
    estudo: {
      original: '«Lembra-te» é zākar (זָכַר), recordar agindo: na Bíblia, Deus lembrar é Deus intervir. «Graça» em Neemias 1:11 é raḥămîm, compaixões profundas.',
      contexto: 'Neemias é copeiro do rei persa Artaxerxes, posição de confiança e risco. A oração de meses sustenta o pedido de segundos diante do rei: preparo espiritual e coragem pública.',
      perguntas: ['Que ruína Deus tem mostrado a você?', 'Você ora antes de pedir às pessoas?', 'Sua oração longa sustenta as decisões curtas?'],
    },
    imagem: imgNeemias, alt: 'Neemias orando diante dos muros quebrados de Jerusalém com taça na mão e luz dourada',
    legenda: 'Representação artística — Neemias diante dos muros em ruínas (Neemias 1:4).',
  },
  {
    id: 'dev-oracao-jesus', etiqueta: 'ORAÇÕES DA BÍBLIA', titulo: 'Jesus: assim orareis',
    chave: { rotulo: 'Mateus 6:9', livro: 'mat', nome: 'Mateus', capitulo: 6, versiculo: 9 },
    leitura: [
      { rotulo: 'Mateus 6:9-13', livro: 'mat', nome: 'Mateus', capitulo: 6, versiculo: 9 },
      { rotulo: 'João 17:20-23', livro: 'joa', nome: 'João', capitulo: 17, versiculo: 20 },
    ],
    texto: [
      'Jesus ensinou a orar chamando Deus de Pai, começando pelo nome, pelo reino e pela vontade dele — só depois vêm o pão, o perdão e a proteção. A ordem da oração do Senhor corrige a ordem dos nossos desejos: primeiro a glória de Deus, depois as nossas necessidades, que ele conhece e supre.',
      'Na noite da cruz, Jesus orou também por você: “não rogo somente por estes, mas também por aqueles que crerem em mim”. A oração dele atravessou os séculos e chegou ao seu nome. Ore hoje com o modelo dele, devagar, frase por frase, deixando cada uma governar o dia.',
    ],
    oracao: 'Pai nosso que estás nos céus, santificado seja o teu nome. Venha o teu reino, seja feita a tua vontade. Dá-nos hoje o pão, perdoa-nos como perdoamos e livra-nos do mal. Amém.',
    aplicacao: ['Ore o Pai Nosso devagar, parando em cada frase.', 'Perdoe hoje alguém, como condição viva da sua oração.', 'Peça o pão de hoje sem ansiedade pelo de amanhã.'],
    estudo: {
      original: '«Pai» é patḗr (πατήρ); em aramaico, abbá, palavra íntima de filho. «Pão de cada dia» é epioúsios, palavra rara: o pão necessário para o dia que vem — dependência diária, não estoque de ansiedade.',
      contexto: 'Mateus 6 está no Sermão do Monte, entre o ensino sobre esmola e jejum: oração não é teatro para plateia, é conversa com o Pai que vê em secreto. João 17 é a oração sacerdotal, na véspera da cruz.',
      perguntas: ['Sua oração começa pela glória de Deus ou pela sua lista?', 'Quem você precisa perdoar para orar o Pai Nosso com verdade?', 'Você crê que Jesus orou por você em João 17?'],
    },
    imagem: imgJesus, alt: 'Jesus orando no Getsêmani entre oliveiras à noite, rosto inteiro em luz suave',
    legenda: 'Representação artística — Jesus em oração no Getsêmani (Mateus 26:39).',
  },
  {
    id: 'dev-oracao-paulo', etiqueta: 'ORAÇÕES DA BÍBLIA', titulo: 'Paulo: de joelhos pela igreja',
    chave: { rotulo: 'Efésios 3:14', livro: 'efe', nome: 'Efésios', capitulo: 3, versiculo: 14 },
    leitura: [
      { rotulo: 'Efésios 3:14-21', livro: 'efe', nome: 'Efésios', capitulo: 3, versiculo: 14 },
      { rotulo: 'Filipenses 1:9-11', livro: 'fil', nome: 'Filipenses', capitulo: 1, versiculo: 9 },
    ],
    texto: [
      'Paulo dobra os joelhos e pede pela igreja coisas que dinheiro não compra: fortalecimento no homem interior, Cristo habitando pela fé, raiz e fundamento no amor, plenitude de Deus. A oração apostólica mira alto porque conhece um Deus capaz de fazer infinitamente mais do que pedimos ou pensamos.',
      'Aos filipenses, ele pede amor que cresce em conhecimento e percepção, para aprovar as coisas excelentes. Ore assim por quem você ama: não só por saúde e portas abertas, mas por profundidade espiritual. Quem ora pela plenitude dos outros descobre a própria sendo enchida.',
    ],
    oracao: 'Pai, dobra os meus joelhos diante de ti. Fortalece-me no homem interior, faz Cristo habitar em mim pela fé e enche-me de toda a tua plenitude. Amém.',
    aplicacao: ['Ore Efésios 3:16-19 por alguém, colocando o nome da pessoa.', 'Peça amor com conhecimento para uma decisão de hoje.', 'Agradeça a Deus pelo que ele fará além do que você pediu.'],
    estudo: {
      original: '«Dobro os joelhos» é kámptō (κάμπτω), curvar-se em reverência. «Plenitude» é plḗrōma (πλήρωμα), aquilo que enche por completo: Paulo pede nada menos que a medida de Deus.',
      contexto: 'Efésios 3 vem depois do mistério dos gentios incluídos: a oração responde à doutrina com adoração. Filipenses 1 é oração de prisão, cheia de gratidão — intercessão não depende de circunstâncias favoráveis.',
      perguntas: ['Você ora pelos outros mirando alto ou só o urgente?', 'Cristo habita em você como dono ou como visita?', 'Que pedido você tem achado grande demais para Deus?'],
    },
    imagem: imgPaulo, alt: 'Paulo orando de joelhos em cela antiga de pedra com luz dourada e pergaminho em branco',
    legenda: 'Representação artística — Paulo de joelhos pela igreja (Efésios 3:14).',
  },
];

export type PlanoLongoDevocional = {
  id: string; nome: string; intro: string;
  imagem: string; alt: string; legenda: string;
  estudo: { original: string; contexto: string; perguntas: string[] };
  passos: string;
};
export const NOMES_LIVROS: Record<string, string> = { gen: 'Gênesis', exo: 'Êxodo', num: 'Números', deu: 'Deuteronômio', jos: 'Josué', '1sa': '1 Samuel', '2sa': '2 Samuel', '1re': '1 Reis', '1cr': '1 Crônicas', nee: 'Neemias', sal: 'Salmos', pro: 'Provérbios', isa: 'Isaías', jer: 'Jeremias', lam: 'Lamentações', dan: 'Daniel', mat: 'Mateus', mar: 'Marcos', luc: 'Lucas', joa: 'João', ato: 'Atos', rom: 'Romanos', '1co': '1 Coríntios', '2co': '2 Coríntios', efe: 'Efésios', fil: 'Filipenses', col: 'Colossenses', '1ts': '1 Tessalonicenses', heb: 'Hebreus', tia: 'Tiago', '1pe': '1 Pedro', apo: 'Apocalipse' };
export const PLANOS_LONGOS: PlanoLongoDevocional[] = [
  {
    id: 'dev-plano-salmos', nome: '30 dias nos Salmos',
    intro: 'Os Salmos ensinam a orar com a vida inteira. Um passo por dia, com o salmista.',
    imagem: imgPlanoSalmos, alt: 'Salmista com lira, rosto inteiro',
    legenda: 'Representação artística — salmista e lira (Salmo 108:2).',
    estudo: {
      original: '«Salmos» é tehillîm (תְּהִלִּים), louvores. «Medita» (Sl 1:2) é hāgâ, murmurar repetindo a Palavra dia e noite.',
      contexto: '150 cânticos em cinco livros: lamento e louvor se alternam, sem esconder a dor.',
      perguntas: ['Que salmo combina com o seu momento?', 'Você ora os lamentos ou só os louvores?'],
    },
    passos: 'A árvore junto às águas|sal|1|3|Meditar dia e noite|12;O Rei estabelecido|sal|2|7|Deus reina|7;Dormi e acordei|sal|3|5|Sustentado no sono|6;Em paz me deitarei|sal|4|8|Entregar a noite|15;Pela manhã ouvirás a minha voz|sal|5|3|Começar em oração|0;Que é o homem?|sal|8|4|Grandeza e dignidade|5;Até quando, Senhor?|sal|13|1|Lamento com confiança|11;O caminho da vida|sal|16|11|Alegria na presença|0;Os céus declaram a glória|sal|19|1|Criação e Palavra revelam|12;Deus meu, por que me desamparaste?|sal|22|1|A cruz já ecoava aqui|21;O Senhor é o meu pastor|sal|23|1|Nada me faltará|6;Levantai as vossas cabeças|sal|24|7|O Rei da glória entra|5;Espera no Senhor|sal|27|14|Coragem para esperar|13;O choro dura uma noite|sal|30|5|A alegria vem pela manhã|11;Bem-aventurado o perdoado|sal|32|1|Confissão que liberta|4;Provai e vede|sal|34|8|Deus é bom, experimente|5;Entrega o teu caminho|sal|37|5|Confiar e descansar|1;Esperei com paciência|sal|40|1|Deus ouve e levanta|3;Por que estás abatida, alma?|sal|42|11|Pregar esperança a si mesmo|11;Deus é o nosso refúgio|sal|46|1|Aquietai-vos e sabei|2;Cria em mim um coração puro|sal|51|10|Arrependimento verdadeiro|4;A minha alma tem sede de ti|sal|63|1|Buscar a Deus na madrugada|0;Até que entrei no santuário|sal|73|17|A inveja curada na presença|12;Quão amáveis são os teus tabernáculos|sal|84|1|Saudade da casa de Deus|0;Ensina-nos a contar os dias|sal|90|12|Sabedoria sobre o tempo|12;À sombra do Onipotente|sal|91|1|Segurança em Deus|2;Bendize, ó minha alma|sal|103|1|Não esquecer os benefícios|5;Este é o dia que fez o Senhor|sal|118|24|Gratidão pelo dia de hoje|5;O teu guarda não dorme|sal|121|4|Cuidado na ida e na volta|1;Tu me sondas e me conheces|sal|139|1|Conhecido e amado por Deus|0',
  },
  {
    id: 'dev-plano-jesus', nome: '30 dias com Jesus',
    intro: 'Nascimento, ensino, cruz e ressurreição: um passo de discípulo por dia.',
    imagem: imgPlanoJesus, alt: 'Jesus na Galileia, rosto inteiro',
    legenda: 'Representação artística — Jesus na Galileia (Marcos 1:14).',
    estudo: {
      original: '«Segue-me» é akoloúthei moi (ἀκολούθει μοι), anda comigo. «Discípulo» é mathētḗs, aprendiz que vive com o mestre.',
      contexto: 'Mateus, o Rei; Marcos, o Servo; Lucas, o Filho do homem; João, o Filho de Deus.',
      perguntas: ['Que traço de Jesus mais confronta você?', 'Que palavra dele você vai obedecer hoje?'],
    },
    passos: 'Ele salvará o seu povo|mat|1|21|Jesus: Deus salva|7;Nasceu o Salvador|luc|2|7|A manjedoura e a glória|5;Vimos a sua estrela|mat|2|11|Adorar com presentes|5;Este é o meu Filho amado|mat|3|17|Identidade antes da missão|0;Nem só de pão viverá o homem|mat|4|4|Vencer com a Palavra|13;Eis o Cordeiro de Deus|joa|1|29|Apontar para Jesus|7;Bem-aventurados os pobres de espírito|mat|5|3|O reino começa por dentro|12;Assim orareis|mat|6|9|O modelo de oração|21;Buscai primeiro o reino|mat|6|33|Prioridade certa|2;A casa sobre a rocha|mat|7|24|Ouvir e praticar|12;Acalma a tempestade|mar|4|39|Quem é este?|2;Compadeceu-se das multidões|mat|9|36|Coração do Pastor|8;Eu sou o pão da vida|joa|6|35|Fome saciada|7;Sou eu, não temais|mat|14|27|Jesus sobre as águas|7;Grande é a tua fé|mat|15|28|Fé que insiste|7;Eu sou a luz do mundo|joa|8|12|Andar sem trevas|13;O bom samaritano|luc|10|33|Amar o próximo|8;Eu sou o bom pastor|joa|10|11|Vida pelas ovelhas|6;O pai que corre|luc|15|20|Filho recebido|4;Eu sou a ressurreição e a vida|joa|11|25|Esperança no túmulo|10;Deixai vir os pequeninos|mat|19|14|Reino dos que confiam|8;Lavou os pés dos discípulos|joa|13|14|Servir como ele|9;Hosana ao Filho de Davi|mat|21|9|O Rei humilde entra|5;Eu sou o caminho, a verdade e a vida|joa|14|6|Só por ele ao Pai|7;Não seja como eu quero|mat|26|39|Obediência na dor|21;Para isto vim ao mundo|joa|18|37|Verdade testemunhada|13;Deus meu, por que me desamparaste?|mat|27|46|A cruz por nós|10;Não está aqui, ressuscitou|luc|24|6|O túmulo vazio|11;Senhor meu e Deus meu|joa|20|28|Tomé confessa|7;Recebereis poder|ato|1|8|Até os confins|13',
  },
  {
    id: 'dev-plano-oracao', nome: '30 dias de oração',
    intro: 'Com os grandes orantes da Bíblia, um dia de cada vez.',
    imagem: imgPlanoOracao, alt: 'Orando à noite, rosto inteiro',
    legenda: 'Representação artística — oração da noite (Salmo 141:2).',
    estudo: {
      original: '«Orai sem cessar» é adialeíptōs proseúchesthe (ἀδιαλείπτως προσεύχεσθε). Pālal é levar a causa diante do Juiz justo.',
      contexto: 'De Abraão a Paulo, cada crise virou conversa com Deus.',
      perguntas: ['Que tipo de oração falta na sua vida?', 'Por quem você vai interceder neste mês?'],
    },
    passos: 'Abraão intercede por Sodoma|gen|18|23|Ousadia reverente|16;Não te deixarei, se não me abençoares|gen|32|26|Lutar em oração|13;Moisés intercede pelo povo|exo|32|11|Na brecha|16;Perdoa a iniquidade deste povo|num|14|19|À misericórdia|16;Ana derrama a alma|1sa|1|10|Em silêncio|17;Fala, Senhor, que o teu servo ouve|1sa|3|10|Escutar primeiro|12;Quem sou eu, Senhor Deus?|2sa|7|18|Gratidão humilde|5;Ouve do céu e perdoa|1re|8|30|Orar pela nação|18;Teu é o reino, Senhor|1cr|29|11|Louvor que entrega|5;Neemias chora e ora|nee|1|4|Orar antes|20;Pela manhã ouvirás a minha voz|sal|5|3|Primeira conversa do dia|0;Cria em mim um coração puro|sal|51|10|Confissão verdadeira|4;A minha alma tem sede de ti|sal|63|1|Na madrugada|0;Ensina-me o teu caminho|sal|86|11|Coração unido|12;Ezequias vira o rosto para a parede|isa|38|3|Orar na doença|3;Clama a mim, e responder-te-ei|jer|33|3|O convite de Deus|7;Daniel confessa e suplica|dan|9|18|Não na justiça própria|19;Assim orareis|mat|6|9|O modelo de Jesus|21;Pedi, e dar-se-vos-á|mat|7|7|Pedir e buscar|7;Tudo o que pedirdes, crendo|mar|11|24|Fé que recebe|7;Senhor, ensina-nos a orar|luc|11|1|O pedido dos discípulos|21;Ó Deus, sê propício a mim, pecador|luc|18|13|A oração que justifica|4;Tudo o que pedirdes em meu nome|joa|14|13|Em nome de Jesus|21;Que todos sejam um|joa|17|21|Ele ora por nós|21;Concede aos teus servos ousadia|ato|4|29|Orar por coragem|13;O Espírito intercede por nós|rom|8|26|Sem palavras|2;Dobro os joelhos|efe|3|14|Pela igreja|22;Não andeis ansiosos|fil|4|6|Ansiedade por oração|2;Perseverai na oração|col|4|2|Vigilância e gratidão|14;A oração do justo pode muito|tia|5|16|Orar uns pelos outros|8',
  },
  {
    id: 'dev-plano-perseveranca', nome: '30 dias de perseverança',
    intro: 'Para quem está cansado de esperar, um passo de cada vez.',
    imagem: imgPlanoPerseveranca, alt: 'Peregrino na montanha, rosto inteiro',
    legenda: 'Representação artística — subida à luz (Hebreus 12:1).',
    estudo: {
      original: '«Perseverança» é hypomonḗ (ὑπομονή), ficar sem fugir. Qāwāh é esperar como corda esticada, aguentando o peso.',
      contexto: 'Hebreus 11–12: exemplos e a ordem de correr com paciência.',
      perguntas: ['Onde você pensou em desistir?', 'Qual é o próximo passo, só o próximo?'],
    },
    passos: 'Não te deixarei, se não me abençoares|gen|32|26|Até a bênção|13;Aquietai-vos e vede|exo|14|13|Deus luta por vós|1;Sê forte e corajoso|jos|1|9|Deus é contigo|13;Davi diante de Golias|1sa|17|45|Em nome do Senhor|13;Elias ouve a voz mansa|1re|19|12|Deus no sussurro|6;O nosso Deus pelejará por nós|nee|4|14|Vigiar e reconstruir|20;Espera no Senhor, anima-te|sal|27|14|Coração fortalecido|13;Descansa no Senhor e espera nele|sal|37|7|Sem se irritar|6;Esperei com paciência no Senhor|sal|40|1|Ele ouviu|3;Confia no Senhor de todo o coração|pro|3|5|Não no próprio entendimento|1;Os que esperam renovarão as forças|isa|40|31|Como águias|3;Não temas, eu sou contigo|isa|41|10|Mão da justiça|2;Pensamentos de paz, não de mal|jer|29|11|Futuro com esperança|11;Bom é esperar em silêncio|lam|3|26|Misericórdia nova|0;O nosso Deus pode nos livrar|dan|3|17|Ainda assim, fiel|7;Quem perseverar até o fim será salvo|mat|10|22|Firme na pressão|13;Quem perseverar até ao fim|mat|24|13|Sem soltar|13;Eu creio, ajuda a minha incredulidade|mar|9|24|Fé honesta|7;Orar sempre e nunca desfalecer|luc|18|1|A viúva insistente|14;Permanecei em mim|joa|15|5|Fruto de quem fica|7;Alegres por sofrer pelo Nome|ato|5|41|Honra na prova|13;A tribulação produz perseverança|rom|5|3|Caráter forjado|3;Os sofrimentos não se comparam à glória|rom|8|18|Olhar adiante|11;Alegrai-vos na esperança, sede pacientes|rom|12|12|Constância|14;Sede firmes e constantes|1co|15|58|Trabalho não vão|9;Atribulados, mas não angustiados|2co|4|8|Não desanimados|3;O meu poder se aperfeiçoa na fraqueza|2co|12|9|Graça que basta|3;Prossigo para o alvo|fil|3|14|Sem olhar atrás|13;Não rejeiteis a vossa confiança|heb|10|35|Grande recompensa|7;Sê fiel até à morte|apo|2|10|A coroa da vida|11',
  },
];
