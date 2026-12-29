import { Children, isValidElement, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { DaletModuleProps } from '../types/navigation';
import { abrirCentralOracao, abrirVersiculo } from '../core/destinos';
import { propsPrecarga } from '../ui/precargaModulo';
import { useModoApp } from '../core/modoApp';
import { getBiblicalTextService } from '../services/biblicalTextService';
import { NavegacaoEditorialRevista } from '../components/NavegacaoEditorialRevista';
import { consumirRetornoRevista, guardarRetornoRevista, rolarParaPontoExatoRevista } from '../components/retornoRevista';
import imgCapa from '../../assets/images/devocional/dev-capa-amanhecer-v1.webp';
import imgDia1 from '../../assets/images/devocional/dev-dia1-presenca-v1.webp';
import imgDia2 from '../../assets/images/devocional/dev-dia2-confianca-v1.webp';
import imgDia3 from '../../assets/images/devocional/dev-dia3-ansiedade-v1.webp';
import imgDia4 from '../../assets/images/devocional/dev-dia4-forca-v1.webp';
import imgDia5 from '../../assets/images/devocional/dev-dia5-perdao-v1.webp';
import imgDia6 from '../../assets/images/devocional/dev-dia6-gratidao-v1.webp';
import imgDia7 from '../../assets/images/devocional/dev-dia7-descanso-v1.webp';
import imgDia8 from '../../assets/images/devocional/dev-dia8-fe-v1.webp';
import imgDia9 from '../../assets/images/devocional/dev-dia9-familia-v1.webp';
import imgDia10 from '../../assets/images/devocional/dev-dia10-trabalho-v1.webp';
import imgDia11 from '../../assets/images/devocional/dev-dia11-luto-v1.webp';
import imgDia12 from '../../assets/images/devocional/dev-dia12-esperanca-v1.webp';
import imgDia13 from '../../assets/images/devocional/dev-dia13-sabedoria-v1.webp';
import imgDia14 from '../../assets/images/devocional/dev-dia14-coragem-v1.webp';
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

/**
 * DALET | DEVOCIONAL — preparado localmente em 26 dez 2026,
 * a pedido de Genildo: módulo devocional para o Modo Simples e o
 * Modo Estudo, estruturado, bonito e profundo. Auditoria: não
 * existia módulo devocional — só o tipo "devocional" no Caderno
 * (anotação do usuário) e o clássico de Spurgeon na Biblioteca;
 * este módulo é a leitura guiada do dia e liga para os dois sem
 * duplicar nenhum. Mora em categoria própria do menu, logo depois
 * de Bíblia, um toque direto, nos dois modos. No Simples: leitura,
 * reflexão, oração e aplicação, direto. No Estudo, cada dia ganha
 * aprofundamento: palavra no original, contexto e perguntas — o
 * que não é do Simples não aparece no Simples (regra de Genildo,
 * 26 dez 2026). Progresso salvo só neste aparelho. Padrão
 * aprovado: banner de margem a margem, assunto embaixo, fundo
 * claro, texto justificado, títulos ao centro, legenda com a
 * natureza da imagem, referência com prévia ARC no mouse/foco e
 * clique direto ao Leitor, retorno exato. Estudo gerado por IA ·
 * não revisado.
 */
type Referencia = { bookId: string; bookName: string; chapter: number; verse: number; elementName: string };
type Abrir = (r: Referencia) => void;
type RefDados = { rotulo: string; livro: string; nome: string; capitulo: number; versiculo: number };
type Dia = {
  id: string; numero: number; tema: string; titulo: string;
  chave: RefDados; leitura: RefDados[];
  reflexao: string[]; oracao: string; aplicacao: string[];
  estudo: { original: string; contexto: string; perguntas: string[] };
  imagem: string; alt: string; legenda: string;
};
const DIAS: Dia[] = [
  {
    id: 'dev-dia-1', numero: 1, tema: 'Presença', titulo: 'Antes de tudo, a presença',
    chave: { rotulo: 'Salmo 5:3', livro: 'sal', nome: 'Salmos', capitulo: 5, versiculo: 3 },
    leitura: [
      { rotulo: 'Salmo 5:1-3', livro: 'sal', nome: 'Salmos', capitulo: 5, versiculo: 1 },
      { rotulo: 'Lamentações 3:22-23', livro: 'lam', nome: 'Lamentações', capitulo: 3, versiculo: 22 },
      { rotulo: 'Êxodo 33:14', livro: 'exo', nome: 'Êxodo', capitulo: 33, versiculo: 14 },
    ],
    reflexao: [
      'Davi não começa o dia com a lista de tarefas, mas com uma voz dirigida a Deus: «pela manhã ouvirás a minha voz». Antes de o dia dizer quem ele é, ele diz a quem pertence. A ordem importa: quem ora primeiro não elimina os problemas do dia, mas decide a partir de onde vai enfrentá-los — não da ansiedade, mas da presença.',
      'Jeremias escreveu sobre misericórdias que se renovam a cada manhã sentado sobre as ruínas de Jerusalém, não num dia bom. A renovação não depende do cenário: depende do caráter de quem promete. Cada manhã é, nas Escrituras, uma pequena ressurreição da esperança — a prova diária de que Deus não desistiu.',
      'A promessa a Moisés não foi um mapa, foi companhia: «a minha presença irá contigo». Deus raramente entrega o caminho inteiro; entrega-se a si mesmo para o caminho. O devocional de hoje é simples e profundo: antes de pedir direção, receba presença. Quem tem a presença pode esperar pela direção sem desespero.',
    ],
    oracao: 'Senhor, antes de qualquer tarefa, eu te entrego este dia. Que a tua presença vá comigo em cada decisão, conversa e espera. Renova em mim, nesta manhã, a certeza de que as tuas misericórdias não acabaram. Amém.',
    aplicacao: [
      'Antes do celular, faça uma oração curta de entrega do dia, em voz alta se puder.',
      'Escolha um momento do dia para parar um minuto e repetir: «a tua presença vai comigo».',
      'Anote no Caderno uma misericórdia concreta que você recebeu ontem.',
    ],
    estudo: {
      original: '«Presença» em Êxodo 33:14 é pānîm (פָּנִים), literalmente «rosto»: Deus promete o próprio rosto voltado para Moisés. E «misericórdias» em Lamentações 3:22 é ḥăsādîm, plural de ḥesed — amor leal de aliança, não sentimento passageiro.',
      contexto: 'O Salmo 5 é oração da manhã de alguém cercado de inimigos que mentem e armam ciladas; a confiança matinal não é ingenuidade, é disciplina de quem conhece o perigo. Lamentações 3 é o centro do livro, e o centro do centro é a confissão de esperança.',
      perguntas: [
        'O que muda no seu dia quando a primeira voz é a da oração, e não a das notícias?',
        'Onde você tem pedido mapa, quando Deus está oferecendo presença?',
        'Que misericórdia de ontem você ainda não agradeceu?',
      ],
    },
    imagem: imgDia1,
    alt: 'Homem orando ao amanhecer com as mãos erguidas e luz dourada',
    legenda: 'Representação artística — a oração da manhã, antes de o dia começar (Salmo 5:3). Não é fotografia nem retrato histórico.',
  },
  {
    id: 'dev-dia-2', numero: 2, tema: 'Confiança', titulo: 'Confiar quando não se entende',
    chave: { rotulo: 'Provérbios 3:5-6', livro: 'pro', nome: 'Provérbios', capitulo: 3, versiculo: 5 },
    leitura: [
      { rotulo: 'Provérbios 3:1-8', livro: 'pro', nome: 'Provérbios', capitulo: 3, versiculo: 1 },
      { rotulo: 'Isaías 55:8-9', livro: 'isa', nome: 'Isaías', capitulo: 55, versiculo: 8 },
      { rotulo: 'Salmo 37:5', livro: 'sal', nome: 'Salmos', capitulo: 37, versiculo: 5 },
    ],
    reflexao: [
      '«Confia no Senhor de todo o teu coração e não te apoies no teu próprio entendimento.» O texto não manda desligar a mente; manda não fazer dela o apoio final. Entendimento é ferramenta, não fundamento. Há dias em que entender tudo é impossível — e é exatamente nesses dias que a confiança mostra para que serve.',
      'Confiar de todo o coração é diferente de confiar com a metade que sobra depois de conferir todas as garantias. A outra metade costuma ficar agarrada ao controle, e é ela que adoece. Deus não pede que você veja a estrada inteira; pede que você reconheça quem a endireita, passo a passo.',
      '«Ele endireitará as tuas veredas» não promete ausência de curvas; promete que nenhuma curva é o fim. O caminho de quem confia pode passar por vales que o entendimento reprovaria — José na prisão, Davi na caverna — mas não termina neles. Hoje, entregue a Deus a parte que você não entende, sem exigir a explicação como condição para obedecer.',
    ],
    oracao: 'Senhor, eu confio em ti com o coração inteiro, inclusive na parte que não entendo. Endireita as minhas veredas e guarda-me de apoiar a vida só no meu entendimento. Amém.',
    aplicacao: [
      'Nomeie diante de Deus, em oração, a situação que você não entende — sem tentar resolvê-la na oração.',
      'Dê hoje um passo de obediência que você já sabe que deve dar, mesmo sem ver o resultado.',
      'Evite decidir no impulso da ansiedade; espere, ore e depois decida.',
    ],
    estudo: {
      original: '«Confia» é bāṭaḥ (בָּטַח), apoiar-se com peso, como quem se encosta numa parede firme. «Não te apoies» usa šāʿan, encostar-se: o provérbio troca o apoio — do próprio entendimento para o Senhor. «Reconhece-o» é yādaʿ, conhecer por experiência, não só saber de ouvir.',
      contexto: 'Provérbios 3 é instrução de pai a filho sobre a sabedoria que guarda a vida. Os versículos 5–6 estão entre a promessa de vida longa e o aviso contra ser sábio aos próprios olhos: confiança e humildade andam juntas.',
      perguntas: [
        'Em que área você confia em Deus só depois de conferir todas as garantias?',
        'Que passo de obediência você está adiando até entender tudo?',
        'Como a humildade protege a confiança de virar presunção?',
      ],
    },
    imagem: imgDia2,
    alt: 'Caminho de pedra entre oliveiras rumo à luz, com peregrino de cajado',
    legenda: 'Representação artística — a vereda que o Senhor endireita, passo a passo (Provérbios 3:6).',
  },
  {
    id: 'dev-dia-3', numero: 3, tema: 'Ansiedade', titulo: 'Trocar a ansiedade pela paz',
    chave: { rotulo: 'Filipenses 4:6-7', livro: 'fil', nome: 'Filipenses', capitulo: 4, versiculo: 6 },
    leitura: [
      { rotulo: 'Filipenses 4:4-7', livro: 'fil', nome: 'Filipenses', capitulo: 4, versiculo: 4 },
      { rotulo: 'Mateus 6:25-34', livro: 'mat', nome: 'Mateus', capitulo: 6, versiculo: 25 },
      { rotulo: '1 Pedro 5:7', livro: '1pe', nome: '1 Pedro', capitulo: 5, versiculo: 7 },
    ],
    reflexao: [
      'Paulo escreveu «não andeis ansiosos por coisa alguma» de dentro de uma prisão, não de uma vida confortável. A ordem não é fingir que está tudo bem; é trocar o canal: em vez de a ansiedade conduzir os pensamentos em círculo, a oração apresenta os pedidos a Deus, com ações de graças. Ansiedade é oração mal direcionada — preocupação repetida para si mesmo. A cura começa redirecionando a conversa.',
      'Repare no remédio completo: oração, súplica e gratidão. A gratidão não é enfeite; é o que impede a oração de virar só lista de medos. Quem agradece pelo que já recebeu lembra, no corpo, que Deus já cuidou antes — e a memória do cuidado passado alimenta a confiança no cuidado presente.',
      'A promessa não é que tudo se resolve do seu jeito, mas que «a paz de Deus guardará os vossos corações e as vossas mentes». Guardar é palavra de sentinela: a paz monta guarda na porta da mente. Jesus disse o mesmo com outras palavras: o Pai sabe do que vocês precisam, e cada dia já traz o seu próprio cuidado. Hoje, lance sobre ele — Pedro usa o verbo de jogar a carga sobre o animal forte — aquilo que você vem carregando sozinho.',
    ],
    oracao: 'Senhor, eu te apresento em oração o que me tira o sono, e te agradeço pelo cuidado que já recebi. Guarda o meu coração e a minha mente com a tua paz, que excede todo o entendimento. Amém.',
    aplicacao: [
      'Escreva os três maiores motivos da sua ansiedade e ore por cada um, nomeando-os.',
      'Para cada pedido, agradeça por um cuidado passado de Deus na mesma área.',
      'Quando a preocupação voltar hoje, repita a entrega em vez de reabrir o círculo.',
    ],
    estudo: {
      original: '«Ansiosos» é merimnáō (μεριμνάω), mente dividida em pedaços. «Guardará» é phrourḗsei, termo militar: montar guarda. Em 1 Pedro 5:7, «lançando» é epirhíptō, jogar sobre — a mesma palavra usada quando lançaram as vestes sobre o jumentinho.',
      contexto: 'Filipenses é a carta da alegria escrita da prisão, a uma igreja que sustentava Paulo com ofertas. O capítulo 4 trata também de um conflito entre duas irmãs: a paz de Deus é remédio para ansiedade e para relacionamentos.',
      perguntas: [
        'Que preocupação você repete para si mesmo em vez de apresentar a Deus?',
        'Que cuidado passado de Deus você pode agradecer hoje, na área que mais o preocupa?',
        'A paz que guarda a mente muda o que você decide, mesmo antes de a situação mudar?',
      ],
    },
    imagem: imgDia3,
    alt: 'Mulher em paz à janela com luz suave e as mãos sobre a Bíblia aberta',
    legenda: 'Representação artística — a paz que guarda o coração e a mente (Filipenses 4:7).',
  },
  {
    id: 'dev-dia-4', numero: 4, tema: 'Força', titulo: 'Força para quem espera',
    chave: { rotulo: 'Isaías 40:31', livro: 'isa', nome: 'Isaías', capitulo: 40, versiculo: 31 },
    leitura: [
      { rotulo: 'Isaías 40:28-31', livro: 'isa', nome: 'Isaías', capitulo: 40, versiculo: 28 },
      { rotulo: 'Salmo 27:14', livro: 'sal', nome: 'Salmos', capitulo: 27, versiculo: 14 },
      { rotulo: '2 Coríntios 12:9', livro: '2co', nome: '2 Coríntios', capitulo: 12, versiculo: 9 },
    ],
    reflexao: [
      'Isaías 40 foi escrito para um povo cansado de esperar: exilados que achavam que Deus tinha se esquecido do caminho deles. A resposta do profeta não é um incentivo vazio, é teologia: o Criador dos confins da terra não se cansa nem se fatiga — e é esse Deus que «dá força ao cansado». A força prometida não nasce do seu estoque; vem de fora, de quem não tem limite.',
      '«Os que esperam no Senhor renovarão as suas forças.» Esperar, na Bíblia, não é ficar parado olhando o relógio; é amarrar a esperança em Deus como a corda se amarra à âncora. Quem espera assim não fica mais fraco com o tempo — troca de força: sai a força própria, que acaba, entra a força dele, que renova.',
      'A imagem final desce do céu para a rua: subir com asas como águias, correr sem se cansar, caminhar sem se fatigar. Repare que o milagre maior é o último: voar qualquer um sonha; difícil é caminhar o dia comum, por anos, sem desistir. Deus promete força para o extraordinário e, principalmente, para o ordinário. Paulo ouviu a mesma promessa de outro jeito: «o meu poder se aperfeiçoa na fraqueza».',
    ],
    oracao: 'Senhor, eu estou cansado de esperar, mas espero em ti. Renova as minhas forças hoje: para correr quando for preciso e, sobretudo, para caminhar sem desistir. Amém.',
    aplicacao: [
      'Identifique onde o cansaço é físico e onde é da alma; descanse o corpo sem culpa.',
      'Continue hoje a tarefa comum que você pensou em abandonar, pedindo força para ela.',
      'Ore por alguém cansado que você conhece, pelo nome.',
    ],
    estudo: {
      original: '«Esperam» é qāwāh (קָוָה), esperar com tensão, como corda esticada — da mesma raiz de «cordão». «Renovarão» é ḥālap, trocar, substituir: não é remendar a força velha, é receber outra. «Águias» é nešer, a grande ave de rapina das montanhas.',
      contexto: 'Isaías 40 abre a segunda parte do livro, palavra de consolo a Judá no exílio babilônico. Antes da promessa, o profeta desmonta os ídolos e a ideia de que Deus seria pequeno ou distraído: a força do povo depende do tamanho do Deus que ele conhece.',
      perguntas: [
        'Sua espera tem sido âncora em Deus ou só passagem do tempo?',
        'Em que área você precisa trocar de força, em vez de remendar a sua?',
        'O que significa, para você hoje, caminhar sem se fatigar?',
      ],
    },
    imagem: imgDia4,
    alt: 'Águia voando sobre desfiladeiro ao pôr do sol dourado',
    legenda: 'Representação artística — subir com asas como águias (Isaías 40:31).',
  },
  {
    id: 'dev-dia-5', numero: 5, tema: 'Perdão', titulo: 'Coração limpo, recomeço verdadeiro',
    chave: { rotulo: 'Salmo 51:10', livro: 'sal', nome: 'Salmos', capitulo: 51, versiculo: 10 },
    leitura: [
      { rotulo: 'Salmo 51:1-12', livro: 'sal', nome: 'Salmos', capitulo: 51, versiculo: 1 },
      { rotulo: '1 João 1:9', livro: '1jo', nome: '1 João', capitulo: 1, versiculo: 9 },
      { rotulo: 'Miqueias 7:18-19', livro: 'miq', nome: 'Miqueias', capitulo: 7, versiculo: 18 },
    ],
    reflexao: [
      'Davi, confrontado pelo profeta Natã depois do pecado com Bate-Seba, não pediu desculpas genéricas: pediu um coração novo. «Cria em mim, ó Deus, um coração puro.» Ele sabia que o problema não era só o ato, era a fonte. Arrependimento verdadeiro não negocia com o pecado nem o renomeia; chama-o pelo nome e pede cirurgia, não maquiagem.',
      'Repare no que Davi não pede: não pede para não sofrer consequências, pede para não perder a presença — «não retires de mim o teu Espírito Santo». Quem conhece Deus de verdade teme mais a distância do que a disciplina. E pede de volta a alegria da salvação: o perdão de Deus não devolve só a ficha limpa, devolve o cântico.',
      'João garante o caminho de volta: «se confessarmos os nossos pecados, ele é fiel e justo para nos perdoar». Confessar é concordar com Deus sobre o pecado, sem defesa e sem exagero teatral. E Miqueias celebra o Deus que lança os pecados nas profundezas do mar — não os guarda numa gaveta para usar depois. Hoje é dia de recomeço: traga à luz, receba o perdão e, se houver alguém a quem pedir perdão, dê o passo.',
    ],
    oracao: 'Senhor, cria em mim um coração puro e renova em mim um espírito reto. Eu confesso o meu pecado sem esconder nada; perdoa-me, purifica-me e devolve-me a alegria da tua salvação. Amém.',
    aplicacao: [
      'Confesse a Deus, pelo nome, o pecado que você vem chamando de «fraqueza» ou «fase».',
      'Se o pecado atingiu alguém, peça perdão a essa pessoa hoje, sem justificativas.',
      'Receba o perdão pela fé e pare de se punir pelo que Deus já lançou no mar.',
    ],
    estudo: {
      original: '«Cria» em Salmo 51:10 é bārāʾ (בָּרָא), o verbo de Gênesis 1:1, usado só para Deus criar: Davi pede criação nova, não reforma. «Confessarmos» em 1 João 1:9 é homologéō, dizer o mesmo, concordar com o veredito de Deus.',
      contexto: 'O título do Salmo 51 liga a oração à visita de Natã (2 Samuel 12). Davi tinha poder para silenciar o profeta; em vez disso, escreveu a confissão e a entregou ao mestre de canto — arrependimento público de um rei, para ensinar o povo.',
      perguntas: [
        'Que pecado você tem renomeado para não precisar confessar?',
        'Você teme mais as consequências ou a distância de Deus?',
        'A quem você deve um pedido de perdão adiado?',
      ],
    },
    imagem: imgDia5,
    alt: 'Mãos lavadas em bacia de bronze com água clara e luz dourada',
    legenda: 'Representação artística — lava-me, e ficarei mais branco do que a neve (Salmo 51:7).',
  },
  {
    id: 'dev-dia-6', numero: 6, tema: 'Gratidão', titulo: 'Este é o dia que o Senhor fez',
    chave: { rotulo: 'Salmo 118:24', livro: 'sal', nome: 'Salmos', capitulo: 118, versiculo: 24 },
    leitura: [
      { rotulo: 'Salmo 118:19-29', livro: 'sal', nome: 'Salmos', capitulo: 118, versiculo: 19 },
      { rotulo: '1 Tessalonicenses 5:16-18', livro: '1ts', nome: '1 Tessalonicenses', capitulo: 5, versiculo: 16 },
      { rotulo: 'Salmo 103:1-5', livro: 'sal', nome: 'Salmos', capitulo: 103, versiculo: 1 },
    ],
    reflexao: [
      '«Este é o dia que fez o Senhor; regozijemo-nos e alegremo-nos nele.» O salmista não diz «o dia em que tudo deu certo»; diz «este é o dia» — o dia que existe, o de hoje, com o que ele traz. Gratidão bíblica não espera o cenário perfeito: reconhece o Autor do dia antes de avaliar o conteúdo dele.',
      'Paulo manda dar graças «em tudo», não «por tudo» da mesma maneira: nem todo acontecimento é bom, mas em todo acontecimento há um Deus presente a quem agradecer. A gratidão é uma disciplina de atenção: ela treina os olhos para enxergar o que a reclamação esconde. Davi fazia isso falando com a própria alma: «bendize, ó minha alma, ao Senhor, e não te esqueças de nenhum de seus benefícios» — porque a alma esquece, e precisa ser lembrada.',
      'Quem agradece muda de posição diante da vida: sai do lugar de credor, que cobra o que falta, para o lugar de recebedor, que reconhece o que já veio. Hoje, faça o inventário contrário ao costume: em vez de listar o que falta, liste o que foi dado — vida, pão, gente, perdão, mais uma manhã. E agradeça em voz alta, pelo nome de cada benefício.',
    ],
    oracao: 'Senhor, este é o dia que tu fizeste; eu me alegro nele. Obrigado pela vida, pelo pão, pelas pessoas e pelo teu perdão. Não me deixes esquecer de nenhum dos teus benefícios. Amém.',
    aplicacao: [
      'Liste cinco benefícios concretos de Deus na sua vida e agradeça por cada um.',
      'Agradeça hoje a uma pessoa que Deus usou para cuidar de você.',
      'Troque uma reclamação planejada por uma frase de gratidão, em voz alta.',
    ],
    estudo: {
      original: '«Regozijemo-nos» é gîl (גִּיל), alegrar-se com movimento, quase girar de alegria. Em 1 Tessalonicenses 5:18, «dai graças» é eucharistéō, de onde vem «eucaristia»: gratidão é o nome da mesa do Senhor.',
      contexto: 'O Salmo 118 é o último do Hallel (Salmos 113–118), cantado nas festas e, segundo a tradição, na noite da última ceia. O versículo 24 nasce de um salmo de vitória depois de cerco e quase morte — alegria de sobrevivente, não de espectador.',
      perguntas: [
        'Você tem esperado o dia perfeito para agradecer pelo dia que existe?',
        'Que benefício de Deus a sua alma tem esquecido?',
        'Como a gratidão muda a sua posição diante do que falta?',
      ],
    },
    imagem: imgDia6,
    alt: 'Mesa simples com pão, uvas, azeite e lamparina acesa em luz quente',
    legenda: 'Representação artística — a mesa simples e o coração agradecido (Salmo 118:24).',
  },
  {
    id: 'dev-dia-7', numero: 7, tema: 'Descanso', titulo: 'Vinde a mim, e eu vos aliviarei',
    chave: { rotulo: 'Mateus 11:28', livro: 'mat', nome: 'Mateus', capitulo: 11, versiculo: 28 },
    leitura: [
      { rotulo: 'Mateus 11:28-30', livro: 'mat', nome: 'Mateus', capitulo: 11, versiculo: 28 },
      { rotulo: 'Salmo 23:1-3', livro: 'sal', nome: 'Salmos', capitulo: 23, versiculo: 1 },
      { rotulo: 'Hebreus 4:9-11', livro: 'heb', nome: 'Hebreus', capitulo: 4, versiculo: 9 },
    ],
    reflexao: [
      'O convite mais terno de Jesus é dirigido a quem está cansado e sobrecarregado — não a quem já se resolveu. «Vinde a mim» vem antes de qualquer exigência: o descanso é presente de quem chama, não prêmio de quem merece. Muita gente tenta descansar fugindo de Deus, quando o descanso verdadeiro está em ir a ele.',
      'Jesus troca o jugo, não elimina o jugo: «tomai sobre vós o meu jugo». Jugo é a peça que liga dois bois para puxar juntos — no jugo de Jesus, quem puxa o peso maior é ele, e o ritmo é o dele: manso e humilde de coração. Cansaço de alma muitas vezes é sinal de jugo errado: expectativas dos outros, perfeccionismo, culpa antiga, religião sem graça.',
      'Davi descreve o mesmo descanso como pastor que faz deitar em pastos verdejantes e refrigera a alma — ovelha só deita quando se sente segura. E Hebreus lembra que resta um descanso para o povo de Deus, começado agora e completado depois. Hoje, aceite o convite sem negociar: entregue a carga, receba o ritmo de Jesus e descanse como quem é cuidado.',
    ],
    oracao: 'Senhor Jesus, eu venho a ti cansado e sobrecarregado. Troca o meu jugo pelo teu, ensina-me a tua mansidão e refrigera a minha alma. Eu descanso em ti. Amém.',
    aplicacao: [
      'Entregue a Jesus, pelo nome, a carga mais pesada que você carrega hoje.',
      'Reserve um tempo real de descanso hoje, sem tela e sem culpa.',
      'Diga «não» a um jugo que não veio de Deus: expectativa alheia ou perfeccionismo.',
    ],
    estudo: {
      original: '«Aliviarei» é anapaúō (ἀναπαύω), fazer descansar, dar pausa — palavra da criação e do sábado. «Jugo» é zygós; «manso» é praǘs, força sob controle, a mesma palavra das bem-aventuranças. «Refrigera» no Salmo 23 é šûb, fazer voltar: Deus traz a alma de volta.',
      contexto: 'Mateus 11 termina com Jesus rejeitado pelas cidades e agradecendo ao Pai por revelar o reino aos pequeninos. O convite ao descanso vem logo depois: quem recebe o reino como criança descansa; quem o carrega como fardo religioso, cansa.',
      perguntas: [
        'Que jugo você carrega que Jesus nunca colocou sobre você?',
        'Você tenta descansar fugindo de Deus ou indo a ele?',
        'O que mudaria se o seu ritmo fosse o de Jesus: manso e humilde?',
      ],
    },
    imagem: imgDia7,
    alt: 'Pastor com ovelhas descansando sob oliveira grande ao entardecer sereno',
    legenda: 'Representação artística — ele me faz deitar em pastos verdejantes (Salmo 23:2).',
  },
  {
    id: 'dev-dia-8', numero: 8, tema: 'Fé', titulo: 'Crer no que ainda não se vê',
    chave: { rotulo: 'Hebreus 11:1', livro: 'heb', nome: 'Hebreus', capitulo: 11, versiculo: 1 },
    leitura: [
      { rotulo: 'Hebreus 11:1-6', livro: 'heb', nome: 'Hebreus', capitulo: 11, versiculo: 1 },
      { rotulo: 'Marcos 9:23-24', livro: 'mar', nome: 'Marcos', capitulo: 9, versiculo: 23 },
      { rotulo: 'Romanos 10:17', livro: 'rom', nome: 'Romanos', capitulo: 10, versiculo: 17 },
    ],
    reflexao: [
      'A fé bíblica não é otimismo nem força do pensamento: é certeza apoiada no caráter de Deus. Hebreus a chama de fundamento do que se espera e prova do que não se vê. Quem crê não finge que a promessa já chegou; vive hoje como quem sabe que ela é mais real do que o atraso.',
      'O pai do menino em Marcos 9 fez a oração mais honesta da Bíblia: «eu creio; ajuda-me na minha incredulidade». Jesus não exigiu fé perfeita antes de agir; recebeu a fé misturada com medo e a fortaleceu no caminho. Deus não espera você parar de tremer para começar a confiar.',
      'A fé vem pelo ouvir a Palavra, não por fabricar emoções. Quando a fé enfraquece, o remédio não é se culpar, é voltar ao texto: reler promessas, lembrar feitos, ouvir de novo. Hoje, dê um passo concreto na direção do que Deus já disse, mesmo sem ver o fim da estrada.',
    ],
    oracao: 'Senhor, eu creio; ajuda-me na minha incredulidade. Firma o meu coração nas tuas promessas e dá-me coragem para dar hoje o passo que a fé pede. Amém.',
    aplicacao: [
      'Releia uma promessa bíblica e ore sobre ela com as suas palavras.',
      'Dê um passo prático de obediência que você vinha adiando por medo.',
      'Conte a alguém um feito passado de Deus que sustenta a sua fé hoje.',
    ],
    estudo: {
      original: '«Fé» é pístis (πίστις), confiança e fidelidade ao mesmo tempo. «Fundamento» é hypóstasis, aquilo que está por baixo sustentando; «prova» é élenchos, evidência que convence. A fé não cria a realidade: apoia-se nela.',
      contexto: 'Hebreus 11 é a galeria dos que creram sem ver o cumprimento completo. O capítulo anterior termina com o justo vivendo pela fé; o 11 mostra essa fé em vidas concretas, de Abel aos profetas.',
      perguntas: [
        'Sua fé está apoiada no caráter de Deus ou no seu humor do dia?',
        'Que passo de obediência a incredulidade tem adiado?',
        'Que promessa você precisa ouvir de novo hoje?',
      ],
    },
    imagem: imgDia8,
    alt: 'Homem de costas caminhando por caminho de pedra sobre águas ao amanhecer dourado',
    legenda: 'Representação artística — a fé que anda sobre o que ainda não se vê (Hebreus 11:1).',
  },
  {
    id: 'dev-dia-9', numero: 9, tema: 'Família', titulo: 'Eu e a minha casa serviremos ao Senhor',
    chave: { rotulo: 'Josué 24:15', livro: 'jos', nome: 'Josué', capitulo: 24, versiculo: 15 },
    leitura: [
      { rotulo: 'Josué 24:14-15', livro: 'jos', nome: 'Josué', capitulo: 24, versiculo: 14 },
      { rotulo: 'Salmo 127:1-3', livro: 'sal', nome: 'Salmos', capitulo: 127, versiculo: 1 },
      { rotulo: 'Efésios 6:1-4', livro: 'efe', nome: 'Efésios', capitulo: 6, versiculo: 1 },
    ],
    reflexao: [
      'Josué, velho e diante de todo o povo, não impôs a fé à força: declarou a decisão da própria casa. Família forte nas Escrituras não nasce de controle, nasce de exemplo e de uma escolha renovada: «eu e a minha casa serviremos ao Senhor». Quem lidera em casa lidera primeiro com a própria vida.',
      'O Salmo 127 lembra que casa é construção de Deus antes de ser projeto nosso: «se o Senhor não edificar a casa, em vão trabalham os que a edificam». Filhos são herança, não posse; cônjuge é aliança, não funcionário das nossas expectativas. Orar pela família é reconhecer quem é o verdadeiro construtor.',
      'Paulo equilibra autoridade e ternura: filhos obedecem, pais não provocam à ira. Lar cristão não é lar sem conflito; é lar onde o conflito termina em perdão, a mesa tem gratidão e a Palavra tem lugar. Hoje, abençoe alguém da sua casa pelo nome, em voz alta.',
    ],
    oracao: 'Senhor, edifica a minha casa. Que a minha família te sirva com alegria, que haja perdão rápido, palavras de bênção e a tua presença à nossa mesa. Amém.',
    aplicacao: [
      'Ore hoje por cada pessoa da sua casa, pelo nome e por uma necessidade concreta.',
      'Faça uma refeição ou conversa sem celular, com gratidão expressa.',
      'Peça perdão ou libere perdão dentro de casa, sem adiar.',
    ],
    estudo: {
      original: '«Casa» em Josué 24:15 é bayit (בַּיִת), que significa casa, família e linhagem ao mesmo tempo. «Serviremos» é ʿābad, servir e adorar: na Bíblia, culto e serviço são a mesma palavra.',
      contexto: 'Josué 24 é a renovação da aliança em Siquém, no fim da vida de Josué. A declaração da casa vem depois de recontar tudo o que Deus fez: a decisão da família nasce da memória da graça.',
      perguntas: [
        'Sua casa vê em você o exemplo que você cobra dela?',
        'Onde você tem tentado edificar sem o Senhor?',
        'Quem da sua família precisa ouvir uma bênção sua hoje?',
      ],
    },
    imagem: imgDia9,
    alt: 'Família antiga à mesa com pão, lamparina e rostos inteiros em luz dourada',
    legenda: 'Representação artística — a casa que serve ao Senhor, à mesa (Josué 24:15).',
  },
  {
    id: 'dev-dia-10', numero: 10, tema: 'Trabalho', titulo: 'Trabalhar como para o Senhor',
    chave: { rotulo: 'Colossenses 3:23', livro: 'col', nome: 'Colossenses', capitulo: 3, versiculo: 23 },
    leitura: [
      { rotulo: 'Colossenses 3:22-24', livro: 'col', nome: 'Colossenses', capitulo: 3, versiculo: 22 },
      { rotulo: 'Provérbios 16:3', livro: 'pro', nome: 'Provérbios', capitulo: 16, versiculo: 3 },
      { rotulo: 'Eclesiastes 9:10', livro: 'ecl', nome: 'Eclesiastes', capitulo: 9, versiculo: 10 },
    ],
    reflexao: [
      'Paulo escreveu «fazei-o de todo o coração, como ao Senhor» para servos, gente cujo trabalho ninguém aplaudia. A Bíblia dignifica o trabalho comum: o valor dele não está no cargo, está em para quem é feito. Quem trabalha para Deus não precisa de plateia para fazer bem feito.',
      'Provérbios manda entregar as obras ao Senhor antes de executá-las: consagração vem antes de estratégia. E Eclesiastes manda fazer com todas as forças o que a mão encontrar — diligência sem idolatria. Trabalho é chamado, não é deus: ele sustenta a vida, mas não pode ocupar o lugar do Autor da vida.',
      'Há dias de trabalho invisível: cuidar da casa, estudar, procurar emprego, recomeçar. Nada disso é pequeno diante de Deus. Hoje, consagre a tarefa mais simples do seu dia e faça-a como oferta: com capricho, honestidade e descanso sem culpa ao final.',
    ],
    oracao: 'Senhor, entrego-te as minhas obras de hoje. Que eu trabalhe de todo o coração, como para ti, com honestidade nas mãos e paz no coração. Amém.',
    aplicacao: [
      'Consagre em oração a principal tarefa de hoje antes de começar.',
      'Faça bem feito um serviço que ninguém vai notar.',
      'Encerre o dia com descanso real, sem transformar trabalho em ídolo.',
    ],
    estudo: {
      original: '«Fazei» em Colossenses 3:23 é ergázomai (ἐργάζομαι), trabalhar e produzir. No hebraico, ʿābad significa trabalhar, servir e adorar — o mesmo verbo do culto: trabalho consagrado é adoração com as mãos.',
      contexto: 'Colossenses 3 trata da vida nova em casa e no trabalho, numa sociedade de senhores e servos. Paulo não romantiza a injustiça; dá ao trabalhador um Senhor maior que o patrão e uma recompensa maior que o salário.',
      perguntas: [
        'Você trabalha para aprovação de quem?',
        'Que tarefa simples pode virar oferta hoje?',
        'Seu trabalho tem servido à vida ou ocupado o lugar de Deus?',
      ],
    },
    imagem: imgDia10,
    alt: 'Carpinteiro antigo trabalhando madeira em oficina de pedra com luz dourada',
    legenda: 'Representação artística — o trabalho das mãos feito como para o Senhor (Colossenses 3:23).',
  },
  {
    id: 'dev-dia-11', numero: 11, tema: 'Luto', titulo: 'Eu sou a ressurreição e a vida',
    chave: { rotulo: 'João 11:25', livro: 'joa', nome: 'João', capitulo: 11, versiculo: 25 },
    leitura: [
      { rotulo: 'João 11:21-27', livro: 'joa', nome: 'João', capitulo: 11, versiculo: 21 },
      { rotulo: 'Salmo 34:18', livro: 'sal', nome: 'Salmos', capitulo: 34, versiculo: 18 },
      { rotulo: '1 Tessalonicenses 4:13-14', livro: '1ts', nome: '1 Tessalonicenses', capitulo: 4, versiculo: 13 },
    ],
    reflexao: [
      'Marta recebeu Jesus com a frase de todo enlutado: «se tu estivesses aqui, meu irmão não teria morrido». Jesus não repreendeu a dor nem apressou a explicação; declarou quem ele é: «eu sou a ressurreição e a vida». No luto, a maior resposta de Deus não é uma explicação, é uma presença com nome.',
      'Pouco depois, Jesus chorou diante do túmulo de Lázaro — sabendo que o ressuscitaria minutos depois. Isso autoriza as suas lágrimas: chorar não é falta de fé. O Salmo 34 garante que o Senhor está perto dos que têm o coração quebrantado; perto, não distante esperando você melhorar.',
      'Paulo não manda os cristãos não chorarem; manda não chorarem como os que não têm esperança. A diferença não é a ausência de dor, é a presença de futuro: quem dormiu em Jesus, Deus o trará com ele. Hoje, chore se precisar, lembre com gratidão e segure a promessa com as duas mãos.',
    ],
    oracao: 'Senhor Jesus, tu és a ressurreição e a vida. Consola o meu coração enlutado, fica perto de mim nas lágrimas e firma a minha esperança no reencontro que prometeste. Amém.',
    aplicacao: [
      'Fale com Deus, sem filtro, sobre quem você perdeu e o que mais dói.',
      'Agradeça por três memórias concretas da pessoa amada.',
      'Console hoje alguém enlutado com presença, não só com palavras.',
    ],
    estudo: {
      original: '«Ressurreição» é anástasis (ἀνάστασις), levantar-se de novo. No Salmo 34:18, «quebrantado» é šābar, quebrado em pedaços: Deus se aproxima do coração partido, não do coração arrumado.',
      contexto: 'João 11 é o maior sinal do evangelho e o que precipita a cruz: dar vida a Lázaro custou a vida de Jesus. Marta confessa Cristo antes do milagre — fé que crê na pessoa, não só no resultado.',
      perguntas: [
        'Você tem permitido a si mesmo chorar diante de Deus?',
        'Sua esperança está numa explicação ou numa pessoa?',
        'Quem precisa da sua presença consoladora hoje?',
      ],
    },
    imagem: imgDia11,
    alt: 'Mulher enlutada junto a túmulo de pedra ao amanhecer, rosto inteiro com lágrimas',
    legenda: 'Representação artística — lágrimas diante do túmulo e a luz da ressurreição (João 11:25).',
  },
  {
    id: 'dev-dia-12', numero: 12, tema: 'Esperança', titulo: 'Esperança que não decepciona',
    chave: { rotulo: 'Romanos 15:13', livro: 'rom', nome: 'Romanos', capitulo: 15, versiculo: 13 },
    leitura: [
      { rotulo: 'Romanos 15:13', livro: 'rom', nome: 'Romanos', capitulo: 15, versiculo: 13 },
      { rotulo: 'Salmo 42:11', livro: 'sal', nome: 'Salmos', capitulo: 42, versiculo: 11 },
      { rotulo: 'Hebreus 6:19', livro: 'heb', nome: 'Hebreus', capitulo: 6, versiculo: 19 },
    ],
    reflexao: [
      'Paulo ora para que o Deus da esperança encha os romanos de alegria e paz no crer, para transbordarem de esperança pelo poder do Espírito. Esperança bíblica não é torcida: é transbordamento de quem conhece o fim da história. Ela não nega a noite; sabe que a manhã vem.',
      'O salmista do Salmo 42 conversa com a própria alma abatida: «espera em Deus, pois ainda o louvarei». Há dias em que a esperança precisa ser pregada para si mesmo. Hebreus a chama de âncora da alma, firme e segura, presa não no fundo do mar das circunstâncias, mas dentro do véu, onde Cristo já entrou.',
      'Âncora não impede a tempestade; impede o naufrágio. Você pode balançar sem afundar. Hoje, prenda a alma de novo: relembre uma promessa, cante um louvor antigo e declare sobre o seu futuro o que Deus já declarou.',
    ],
    oracao: 'Deus da esperança, enche-me de alegria e paz no crer. Que a minha alma fique ancorada em ti, firme na tempestade, transbordando de esperança. Amém.',
    aplicacao: [
      'Declare em voz alta uma promessa de Deus sobre o seu futuro.',
      'Cante ou ouça um louvor que já sustentou você antes.',
      'Envie uma palavra de esperança a alguém desanimado.',
    ],
    estudo: {
      original: '«Esperança» é elpís (ἐλπίς), expectativa confiante do bem futuro. No hebraico, tôḥelet e tiqwâ ligam esperar e corda: esperança é o fio que prende a alma ao futuro de Deus.',
      contexto: 'Romanos 15:13 fecha a seção sobre judeus e gentios acolhendo-se mutuamente: a esperança comum sustenta a unidade. O Salmo 42 é lamento de exilado longe do templo, que se recusa a terminar em desespero.',
      perguntas: [
        'Sua esperança está ancorada onde?',
        'Que promessa você precisa pregar para a própria alma?',
        'Quem pode transbordar esperança através de você hoje?',
      ],
    },
    imagem: imgDia12,
    alt: 'Âncora antiga firme em porto de pedra ao amanhecer dourado',
    legenda: 'Representação artística — a esperança como âncora da alma, firme e segura (Hebreus 6:19).',
  },
  {
    id: 'dev-dia-13', numero: 13, tema: 'Sabedoria', titulo: 'Peça sabedoria a Deus',
    chave: { rotulo: 'Tiago 1:5', livro: 'tia', nome: 'Tiago', capitulo: 1, versiculo: 5 },
    leitura: [
      { rotulo: 'Tiago 1:5-6', livro: 'tia', nome: 'Tiago', capitulo: 1, versiculo: 5 },
      { rotulo: 'Provérbios 9:10', livro: 'pro', nome: 'Provérbios', capitulo: 9, versiculo: 10 },
      { rotulo: 'Eclesiastes 7:12', livro: 'ecl', nome: 'Eclesiastes', capitulo: 7, versiculo: 12 },
    ],
    reflexao: [
      'Tiago não manda os que enfrentam provações fingirem força; manda pedirem sabedoria. E descreve Deus como quem dá a todos liberalmente, sem lançar em rosto. Pedir sabedoria não é sinal de fraqueza espiritual: é o caminho que o próprio Deus abriu para quem não sabe o que fazer.',
      'Sabedoria bíblica não é acúmulo de informação: é saber viver diante de Deus. Provérbios diz que ela começa no temor do Senhor — reverência que ordena os desejos. E Eclesiastes a chama de sombra protetora, como o dinheiro, mas melhor: ela preserva a vida de quem a possui.',
      'Salomão pediu coração entendido e recebeu mais do que pediu. Hoje, antes de decidir no impulso, pare e peça: Deus não humilha quem pede. Depois, ouça conselho, confira a Palavra e decida com calma — sabedoria também é ritmo.',
    ],
    oracao: 'Senhor, falta-me sabedoria e eu te peço sem vergonha: dá-me entendimento para decidir bem, temor para viver certo e calma para não agir no impulso. Amém.',
    aplicacao: [
      'Apresente a Deus, pelo nome, a decisão que você precisa tomar.',
      'Ouça hoje o conselho de alguém sábio e temente a Deus.',
      'Confira na Bíblia se a sua decisão combina com a vontade revelada.',
    ],
    estudo: {
      original: '«Sabedoria» é sophía (σοφία); no hebraico, ḥokmâ (חָכְמָה), habilidade de viver bem. «Liberalmente» em Tiago 1:5 é haplôs, com simplicidade generosa: Deus dá sem cálculo mesquinho.',
      contexto: 'Tiago escreve a cristãos dispersos sob provação. A sabedoria pedida no capítulo 1 reaparece no capítulo 3 como sabedoria do alto: pura, pacífica, cheia de misericórdia — bem diferente da esperteza do mundo.',
      perguntas: [
        'Você tem pedido sabedoria ou só saída rápida?',
        'Que decisão precisa de calma antes de ser tomada?',
        'Quem é a voz sábia que você tem ignorado?',
      ],
    },
    imagem: imgDia13,
    alt: 'Anciã sábia com lamparina e pergaminho em branco, rosto inteiro em luz dourada',
    legenda: 'Representação artística — a sabedoria pedida a Deus, luz para decidir (Tiago 1:5).',
  },
  {
    id: 'dev-dia-14', numero: 14, tema: 'Coragem', titulo: 'Sê forte e corajoso',
    chave: { rotulo: 'Josué 1:9', livro: 'jos', nome: 'Josué', capitulo: 1, versiculo: 9 },
    leitura: [
      { rotulo: 'Josué 1:6-9', livro: 'jos', nome: 'Josué', capitulo: 1, versiculo: 6 },
      { rotulo: 'Deuteronômio 31:6', livro: 'deu', nome: 'Deuteronômio', capitulo: 31, versiculo: 6 },
      { rotulo: '2 Timóteo 1:7', livro: '2ti', nome: '2 Timóteo', capitulo: 1, versiculo: 7 },
    ],
    reflexao: [
      'Josué recebeu a ordem «sê forte e corajoso» três vezes no mesmo capítulo — porque Deus conhecia o tamanho do medo dele. Coragem bíblica não é ausência de medo: é obediência com o coração tremendo, apoiada numa promessa: «o Senhor teu Deus é contigo por onde quer que andares».',
      'A coragem de Josué tinha fundamento e alimento: a Palavra meditada dia e noite. Deus não mandou Josué confiar no próprio ânimo; mandou guardar o livro e andar nele. Quem se alimenta da promessa tem de onde tirar força quando a margem do rio parece larga demais.',
      'Paulo lembra a Timóteo que Deus não deu espírito de covardia, mas de poder, amor e equilíbrio. Coragem cristã não é gritaria: é firmeza com amor e cabeça no lugar. Hoje, atravesse o seu Jordão: faça a ligação, peça o perdão, comece o projeto, diga a verdade — Deus vai com você.',
    ],
    oracao: 'Senhor, eu ouço a tua ordem e a tua promessa: serei forte e corajoso porque tu és comigo. Tira a covardia, dá-me poder, amor e equilíbrio para obedecer hoje. Amém.',
    aplicacao: [
      'Identifique o «Jordão» que você vem adiando atravessar.',
      'Medite hoje em Josué 1:9 em voz alta, três vezes, como Deus repetiu a Josué.',
      'Dê o primeiro passo concreto antes do fim do dia.',
    ],
    estudo: {
      original: '«Sê forte» é ḥāzaq (חָזַק), firmar-se, agarrar com força; «corajoso» é ʾāmaṣ, ser resoluto. Em 2 Timóteo 1:7, «covardia» é deilía, timidez que encolhe — o oposto do espírito que Deus deu.',
      contexto: 'Josué assume a liderança após a morte de Moisés, diante do Jordão e de Jericó. A ordem de coragem vem ligada à obediência à lei: a força do líder nasce da Palavra, não do temperamento.',
      perguntas: [
        'Que medo tem governado as suas decisões?',
        'Sua coragem está alimentada pela Palavra ou só pelo ânimo?',
        'Qual é o primeiro passo do seu Jordão hoje?',
      ],
    },
    imagem: imgDia14,
    alt: 'Josué diante do rio Jordão ao amanhecer, rosto inteiro, povo ao fundo',
    legenda: 'Representação artística — diante do Jordão, forte e corajoso (Josué 1:9).',
  },
];

type Guiada = {
  id: string; etiqueta: string; titulo: string; fonte?: string;
  chave: RefDados; leitura: RefDados[]; texto: string[];
  oracao: string; aplicacao: string[];
  estudo: { original: string; contexto: string; perguntas: string[] };
  imagem: string; alt: string; legenda: string;
};
const GUIADAS: Guiada[] = [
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

const PLANOS: { nome: string; descricao: string; dias: number[] }[] = [
  { nome: 'Sete manhãs com Deus', descricao: 'A semana completa, um dia de cada vez.', dias: [1, 2, 3, 4, 5, 6, 7] },
  { nome: 'Quando a ansiedade aperta', descricao: 'Trocar o círculo da preocupação pela paz.', dias: [3, 2, 7] },
  { nome: 'Recomeço e coração limpo', descricao: 'Para quem precisa começar de novo.', dias: [5, 1, 6] },
  { nome: 'Força para continuar', descricao: 'Para quem está cansado de esperar.', dias: [2, 4, 7] },
  { nome: 'Duas semanas com Deus', descricao: 'Os catorze dias, um de cada vez.', dias: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14] },
  { nome: 'Fé e coragem', descricao: 'Para atravessar o Jordão sem ver o fim.', dias: [8, 14, 2] },
  { nome: 'Família e trabalho', descricao: 'A casa e as mãos consagradas.', dias: [9, 10, 13] },
  { nome: 'Luto e esperança', descricao: 'Lágrimas com futuro.', dias: [11, 12, 7] },
  { nome: 'Sabedoria para decidir', descricao: 'Calma, conselho e Palavra antes do passo.', dias: [13, 2, 8] },
];
type PlanoLongo = {
  id: string; nome: string; intro: string;
  imagem: string; alt: string; legenda: string;
  estudo: { original: string; contexto: string; perguntas: string[] };
  passos: string;
};
const NOMES_LIVROS: Record<string, string> = { gen: 'Gênesis', exo: 'Êxodo', num: 'Números', deu: 'Deuteronômio', jos: 'Josué', '1sa': '1 Samuel', '2sa': '2 Samuel', '1re': '1 Reis', '1cr': '1 Crônicas', nee: 'Neemias', sal: 'Salmos', pro: 'Provérbios', isa: 'Isaías', jer: 'Jeremias', lam: 'Lamentações', dan: 'Daniel', mat: 'Mateus', mar: 'Marcos', luc: 'Lucas', joa: 'João', ato: 'Atos', rom: 'Romanos', '1co': '1 Coríntios', '2co': '2 Coríntios', efe: 'Efésios', fil: 'Filipenses', col: 'Colossenses', '1ts': '1 Tessalonicenses', heb: 'Hebreus', tia: 'Tiago', '1pe': '1 Pedro', apo: 'Apocalipse' };
const PLANOS_LONGOS: PlanoLongo[] = [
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
const ANCORAS_PLANOS = [...DIAS.map((d) => ({ id: d.id, rotulo: `Dia ${d.numero} · ${d.tema}` })), ...GUIADAS.map((g) => ({ id: g.id, rotulo: g.titulo }))];

const SECOES = [
  { id: 'dev-capa', titulo: 'Capa: hoje' },
  { id: 'dev-metodo', titulo: 'Método' },
  ...DIAS.map((d) => ({ id: d.id, titulo: `Dia ${d.numero}: ${d.tema} — ${d.titulo}` })),
  ...GUIADAS.map((g) => ({ id: g.id, titulo: g.titulo })),
  { id: 'dev-planos', titulo: 'Planos e temas' },
  ...PLANOS_LONGOS.map((p) => ({ id: p.id, titulo: p.nome })),
  { id: 'dev-progresso', titulo: 'Meu progresso' },
];
const CHAVE_PROGRESSO = 'dalet-devocional-progresso-v1';
type Progresso = { feitos: Record<string, string>; planos: Record<string, string> };
function lerProgresso(): Progresso {
  try {
    const bruto = window.localStorage.getItem(CHAVE_PROGRESSO);
    if (!bruto) return { feitos: {}, planos: {} };
    const dados = JSON.parse(bruto) as Partial<Progresso>;
    return { feitos: dados.feitos && typeof dados.feitos === 'object' ? dados.feitos : {}, planos: dados.planos && typeof dados.planos === 'object' ? dados.planos : {} };
  } catch {
    return { feitos: {}, planos: {} };
  }
}
function diaDeHoje(): number {
  const agora = new Date();
  const inicio = new Date(agora.getFullYear(), 0, 0);
  const diaDoAno = Math.floor((agora.getTime() - inicio.getTime()) / 86400000);
  return (diaDoAno % DIAS.length) + 1;
}
type Previa = { estado: 'carregando' } | { estado: 'pronta'; versiculos: { numero: number; texto: string }[] } | { estado: 'erro' };
const cachePrevia = new Map<string, Promise<{ numero: number; texto: string }[]>>();
function versiculoFinalDoRotulo(rotulo: string, inicial: number) {
  const faixa = rotulo.match(/:(\d+)\s*[–-]\s*(\d+)$/);
  return faixa ? Math.max(inicial, Number(faixa[2])) : inicial;
}
function carregarPreviaArc(livro: string, capitulo: number, inicial: number, final: number) {
  const chave = `ARC:${livro}:${capitulo}:${inicial}-${final}`;
  let promessa = cachePrevia.get(chave);
  if (!promessa) {
    promessa = getBiblicalTextService().getPassage(livro, capitulo, inicial, final, 'ARC')
      .then((passagem) => passagem.verses.map((v) => ({ numero: v.verseNumber, texto: v.text.trim() })).filter((v) => v.texto));
    cachePrevia.set(chave, promessa);
    promessa.catch(() => cachePrevia.delete(chave));
  }
  return promessa;
}
function Ref({ dados, assunto, abrir }: { dados: RefDados; assunto: string; abrir: Abrir }) {
  const [previa, setPrevia] = useState<Previa | null>(null);
  const [posicao, setPosicao] = useState<{ left: number; top: number; acima: boolean } | null>(null);
  const botaoRef = useRef<HTMLButtonElement | null>(null);
  const final = versiculoFinalDoRotulo(dados.rotulo, dados.versiculo);
  const mostrar = () => {
    const caixa = botaoRef.current?.getBoundingClientRect();
    if (caixa) {
      const largura = Math.min(352, window.innerWidth - 32);
      const left = Math.min(Math.max(16, caixa.left + caixa.width / 2 - largura / 2), window.innerWidth - largura - 16);
      const acima = caixa.top > 300;
      setPosicao({ left, top: acima ? caixa.top - 10 : caixa.bottom + 10, acima });
    }
    setPrevia((atual) => (atual?.estado === 'pronta' ? atual : { estado: 'carregando' }));
    carregarPreviaArc(dados.livro, dados.capitulo, dados.versiculo, final)
      .then((versiculos) => setPrevia(versiculos.length ? { estado: 'pronta', versiculos } : { estado: 'erro' }))
      .catch(() => setPrevia({ estado: 'erro' }));
  };
  const esconder = () => { setPrevia(null); setPosicao(null); };
  return <>
    <button ref={botaoRef} type="button" onMouseEnter={mostrar} onMouseLeave={esconder} onFocus={mostrar} onBlur={esconder} onKeyDown={(e) => { if (e.key === 'Escape') esconder(); }} onClick={() => abrir({ bookId: dados.livro, bookName: dados.nome, chapter: dados.capitulo, verse: dados.versiculo, elementName: assunto })} aria-label={`${dados.rotulo}: passar o mouse para ver o texto ARC; clicar para abrir no Leitor`} className="cursor-pointer font-semibold text-[var(--dalet-gold-700)] underline decoration-dotted underline-offset-2">{dados.rotulo}</button>
    {previa && posicao ? createPortal(<div role="tooltip" className="pointer-events-none fixed z-[90] max-h-72 w-[min(22rem,calc(100vw-2rem))] overflow-y-auto rounded-xl border border-[var(--dalet-border)] bg-[var(--dalet-ivory)] p-4 text-left shadow-xl" style={{ left: posicao.left, top: posicao.top, transform: posicao.acima ? 'translateY(-100%)' : 'none' }}>
      <p className="mb-2 text-xs font-semibold tracking-[0.14em] text-[var(--dalet-gold-700)]">{dados.nome} {dados.capitulo}:{dados.versiculo}{final > dados.versiculo ? `-${final}` : ''} · ARC</p>
      {previa.estado === 'carregando' ? <p className="text-sm text-[var(--dalet-ink-muted)]">Carregando o texto…</p> : previa.estado === 'erro' ? <p className="text-sm text-[var(--dalet-ink-muted)]">O texto não veio agora. Clique para abrir no Leitor.</p> : <div className="space-y-2">{previa.versiculos.map((v) => <p key={v.numero} className="text-sm leading-relaxed text-[var(--dalet-ink)]"><sup className="mr-1 font-semibold text-[var(--dalet-gold-700)]">{v.numero}</sup>{v.texto}</p>)}</div>}
    </div>, document.body) : null}
  </>;
}
function Secao({ id, etiqueta, titulo, children }: { id: string; etiqueta: string; titulo: string; children: React.ReactNode }) {
  const itens = Children.toArray(children);
  const figura = itens.find((item) => isValidElement(item) && item.type === Figura);
  const assuntos = itens.filter((item) => item !== figura);
  const painel = 'space-y-3 bg-[var(--dalet-ivory)] p-5 text-[15px] leading-relaxed text-[var(--dalet-ink)] sm:p-6 [&_button]:text-[var(--dalet-gold-700)] [&_li]:text-justify [&_p]:text-justify [&_p]:[hyphens:auto] [&_strong]:text-[var(--dalet-olive-950)]';
  return <section id={id} aria-label={titulo} className="scroll-mt-24 space-y-3"><p className="text-center text-xs font-semibold tracking-[0.18em] text-[var(--dalet-gold-700)]">{etiqueta}</p><h3 className="text-center font-dalet-display text-lg text-[var(--dalet-olive-950)] sm:text-xl">{titulo}</h3>{figura ? <div className="flex w-full flex-col overflow-hidden rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-ivory)] shadow-sm">{figura}<div className={painel}>{assuntos}</div></div> : <div className={`overflow-hidden rounded-2xl border border-[var(--dalet-border)] shadow-sm ${painel}`}>{assuntos}</div>}</section>;
}
function Figura({ src, alt, legenda }: { src: string; alt: string; legenda: string }) {
  return <figure className="w-full"><div className="aspect-video w-full overflow-hidden"><img src={src} alt={alt} loading="lazy" className="h-full w-full object-cover object-center" /></div><figcaption className="bg-[var(--dalet-ivory)] px-5 pt-3 text-center text-xs leading-relaxed text-[var(--dalet-ink-muted)]">{legenda}</figcaption></figure>;
}
function VersiculoChave({ dia, abrir }: { dia: { chave: RefDados; numero?: number; tema?: string; titulo?: string }; abrir: Abrir }) {
  const [texto, setTexto] = useState<string | null>(null);
  useEffect(() => {
    let vivo = true;
    const final = versiculoFinalDoRotulo(dia.chave.rotulo, dia.chave.versiculo);
    carregarPreviaArc(dia.chave.livro, dia.chave.capitulo, dia.chave.versiculo, final)
      .then((versiculos) => { if (vivo) setTexto(versiculos.map((v) => v.texto).join(' ')); })
      .catch(() => { if (vivo) setTexto(''); });
    return () => { vivo = false; };
  }, [dia]);
  return <blockquote className="rounded-xl border border-[var(--dalet-border)] bg-white/50 p-4 text-center">
    {texto ? <p className="font-dalet-display text-base italic leading-relaxed text-[var(--dalet-olive-950)]">«{texto}»</p> : <p className="text-sm text-[var(--dalet-ink-muted)]">Carregando o versículo…</p>}
    <p className="pt-2 text-sm"><Ref dados={dia.chave} assunto={dia.numero ? `Devocional dia ${dia.numero}: ${dia.tema}` : `Devocional: ${dia.titulo}`} abrir={abrir} /> <span className="text-[var(--dalet-ink-muted)]">· ARC — passe o mouse para ver, clique para abrir na Bíblia</span></p>
  </blockquote>;
}
function Aprofundamento({ estudo }: { estudo: { original: string; contexto: string; perguntas: string[] } }) {
  return <div className="space-y-3 rounded-xl border border-[var(--dalet-border)] bg-white/40 p-4">
    <p className="text-center text-xs font-semibold tracking-[0.14em] text-[var(--dalet-gold-700)]">APROFUNDAMENTO · MODO ESTUDO</p>
    <p><strong>No original:</strong> {estudo.original}</p>
    <p><strong>Contexto:</strong> {estudo.contexto}</p>
    <div>
      <p><strong>Perguntas para aprofundar:</strong></p>
      <ul className="list-disc space-y-1 pl-5">{estudo.perguntas.map((pergunta) => <li key={pergunta}>{pergunta}</li>)}</ul>
    </div>
  </div>;
}
function OracaoAplicacao({ oracao, aplicacao }: { oracao: string; aplicacao: string[] }) {
  return <>
    <div className="rounded-xl border border-[var(--dalet-border)] bg-white/50 p-4">
      <p className="text-center text-xs font-semibold tracking-[0.14em] text-[var(--dalet-gold-700)]">ORAÇÃO</p>
      <p className="pt-2 font-dalet-display text-base italic leading-relaxed text-[var(--dalet-olive-950)]">{oracao}</p>
    </div>
    <div>
      <p><strong>Aplicação de hoje:</strong></p>
      <ul className="list-disc space-y-1 pl-5">{aplicacao.map((passo) => <li key={passo}>{passo}</li>)}</ul>
    </div>
  </>;
}
export default function DevocionalModule({ onNavigateModule, onSelectTool, initialDestino, destinoRequestNonce }: DaletModuleProps) {
  const { modo } = useModoApp();
  const retornoTratado = useRef(false);
  const [progresso, setProgresso] = useState<Progresso>({ feitos: {}, planos: {} });
  const hoje = useMemo(diaDeHoje, []);
  const diaHoje = DIAS[hoje - 1];
  useEffect(() => { setProgresso(lerProgresso()); }, []);
  // Destino por referência (Central de Oração e busca): abre na
  // seção exata do dia, da guiada ou do plano, sem copiar conteúdo.
  useEffect(() => {
    if (initialDestino?.tipo !== 'devocional' || !initialDestino.ref) return;
    const alvo = document.getElementById(initialDestino.ref.id);
    if (alvo) {
      const t = window.setTimeout(
        () => alvo.scrollIntoView({ behavior: 'smooth', block: 'start' }),
        80,
      );
      return () => window.clearTimeout(t);
    }
  }, [initialDestino, destinoRequestNonce]);
  useEffect(() => {
    if (retornoTratado.current) return;
    retornoTratado.current = true;
    const r = consumirRetornoRevista('devocional');
    if (r) rolarParaPontoExatoRevista(r.scrollTop);
  }, []);
  const abrir: Abrir = (referencia) => {
    guardarRetornoRevista('devocional', 'DEVOCIONAL', {});
    onSelectTool({ id: `dev-ref-${referencia.bookName}-${referencia.chapter}-${referencia.verse}`, code: 'DEVOCIONAL-REF', title: `${referencia.bookName} ${referencia.chapter}:${referencia.verse}`, category: 'DEVOCIONAL', summary: `Passagem aberta a partir de "${referencia.elementName}" no Leitor Bíblico.`, availabilityLabel: 'Via Devocional', iconName: 'star', targetModuleId: 'leitura-biblica', contextNotes: [`Devocional: ${referencia.elementName}`] });
    onNavigateModule('leitura-biblica', abrirVersiculo(referencia.bookId, referencia.chapter, referencia.verse));
  };
  const alternarFeito = (dia: Dia) => {
    setProgresso((atual) => {
      const feitos = { ...atual.feitos };
      if (feitos[dia.id]) delete feitos[dia.id];
      else feitos[dia.id] = new Date().toISOString().slice(0, 10);
      const novo = { feitos, planos: atual.planos };
      try { window.localStorage.setItem(CHAVE_PROGRESSO, JSON.stringify(novo)); } catch { /* vale em memória */ }
      return novo;
    });
  };
  const alternarPasso = (planoId: string, passo: number) => {
    setProgresso((atual) => {
      const planos = { ...atual.planos };
      const chave = `${planoId}:${passo}`;
      if (planos[chave]) delete planos[chave];
      else planos[chave] = new Date().toISOString().slice(0, 10);
      const novo = { feitos: atual.feitos, planos };
      try { window.localStorage.setItem(CHAVE_PROGRESSO, JSON.stringify(novo)); } catch { /* vale em memória */ }
      return novo;
    });
  };
  const totalFeitos = DIAS.filter((d) => progresso.feitos[d.id]).length;
  return <div className="space-y-5 p-4 sm:p-5">
    <NavegacaoEditorialRevista rotulo="DEVOCIONAL" sumarioId="devocional-sumario" secoes={SECOES} moduleId="devocional" capturarEstado={() => ({})} />
    <header className="space-y-1 border-b border-[var(--dalet-border)] pb-3 text-center">
      <p className="text-xs font-semibold tracking-[0.18em] text-[var(--dalet-gold-700)]">LEITURA · REFLEXÃO · ORAÇÃO · APLICAÇÃO</p>
      <h3 className="font-dalet-display text-2xl text-[var(--dalet-olive-950)]">DALET | DEVOCIONAL</h3>
      <p className="mx-auto max-w-4xl text-justify text-sm leading-relaxed text-[var(--dalet-ink-muted)] [hyphens:auto]">Encontro diário com Deus: versículo, leitura, reflexão, oração e aplicação. {modo === 'estudo' ? 'No Modo Estudo, cada dia traz também a palavra no original, o contexto e perguntas para aprofundar.' : 'Direto e completo, para começar o dia com Deus.'} Passe o mouse na referência para ver o texto; clique para abrir na Bíblia sem perder o lugar. Estudo gerado por IA · não revisado.</p>
    </header>

    <Secao id="dev-capa" etiqueta="O DEVOCIONAL DE HOJE" titulo={`Dia ${diaHoje.numero} · ${diaHoje.tema}: ${diaHoje.titulo}`}>
      <Figura src={imgCapa} alt="Amanhecer com Bíblia aberta e lamparina" legenda="Representação artística — a manhã e a Palavra aberta (Salmo 5:3)." />
      <VersiculoChave dia={diaHoje} abrir={abrir} />
      <p>{diaHoje.reflexao[0]}</p>
      <p className="text-center"><a href={`#${diaHoje.id}`} className="font-semibold text-[var(--dalet-gold-700)] underline decoration-dotted underline-offset-2">Fazer o de hoje ↓</a>{progresso.feitos[diaHoje.id] ? <span className="text-[var(--dalet-ink-muted)]"> · já feito ✓</span> : null}</p>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {DIAS.map((d) => <a key={d.id} href={`#${d.id}`} className="rounded-xl border border-[var(--dalet-border)] bg-white/40 p-4 text-center no-underline">
          <p className="text-xs font-semibold tracking-[0.14em] text-[var(--dalet-gold-700)]">DIA {d.numero}{d.numero === hoje ? ' · HOJE' : ''}{progresso.feitos[d.id] ? ' · ✓' : ''}</p>
          <p className="pt-1 font-dalet-display text-base text-[var(--dalet-olive-950)]">{d.tema}</p>
          <p className="pt-1 text-[13px] leading-relaxed text-[var(--dalet-ink-muted)]">{d.titulo}</p>
        </a>)}
      </div>
    </Secao>

    <Secao id="dev-metodo" etiqueta="MÉTODO" titulo="Como fazer o devocional: cinco movimentos">
      <p><strong>1. Aquiete-se:</strong> um minuto de silêncio; é encontro, não tarefa. <strong>2. Leia</strong> devagar, em voz alta se puder; clique nas referências e volte ao mesmo ponto. <strong>3. Reflita</strong> no que Deus diz a você hoje. <strong>4. Ore</strong> com as suas palavras, a partir da oração do dia. <strong>5. Aplique</strong> um passo concreto e marque o dia como feito.</p>
      <p>{modo === 'estudo' ? 'No Estudo, cada dia acrescenta original, contexto e perguntas.' : 'Para original, contexto e perguntas, ative o Modo Estudo.'}</p>
    </Secao>

    {DIAS.map((dia) => <Secao key={dia.id} id={dia.id} etiqueta={`DIA ${dia.numero} · ${dia.tema.toUpperCase()}`} titulo={dia.titulo}>
      <Figura src={dia.imagem} alt={dia.alt} legenda={dia.legenda} />
      <VersiculoChave dia={dia} abrir={abrir} />
      <p><strong>Leitura do dia:</strong> {dia.leitura.map((r, i) => <span key={r.rotulo}>{i > 0 ? ' · ' : ''}<Ref dados={r} assunto={`Devocional dia ${dia.numero}: leitura`} abrir={abrir} /></span>)}</p>
      {dia.reflexao.map((paragrafo, i) => <p key={i}>{paragrafo}</p>)}
      <OracaoAplicacao oracao={dia.oracao} aplicacao={dia.aplicacao} />
      {modo === 'estudo' ? <Aprofundamento estudo={dia.estudo} /> : null}
      <p className="text-center">
        <button type="button" onClick={() => alternarFeito(dia)} aria-pressed={Boolean(progresso.feitos[dia.id])} className="cursor-pointer rounded-full border border-[var(--dalet-gold-700)] px-5 py-2 text-sm font-semibold text-[var(--dalet-gold-700)]">
          {progresso.feitos[dia.id] ? '✓ Devocional feito — tocar para desfazer' : 'Marcar devocional como feito'}
        </button>{' '}
        <button type="button" {...propsPrecarga('central-oracao')} onClick={() => onNavigateModule('central-oracao', abrirCentralOracao('pedidos', undefined, { tipo: 'dia', id: dia.id }))} className="cursor-pointer rounded-full bg-[#1E5B3A] px-5 py-2 text-sm font-semibold text-white">
          Orar sobre isto
        </button>
      </p>
    </Secao>)}


    {GUIADAS.map((g) => <Secao key={g.id} id={g.id} etiqueta={g.etiqueta} titulo={g.titulo}>
      <Figura src={g.imagem} alt={g.alt} legenda={g.legenda} />
      <VersiculoChave dia={g} abrir={abrir} />
      <p><strong>Leitura:</strong> {g.leitura.map((r, i) => <span key={r.rotulo}>{i > 0 ? ' · ' : ''}<Ref dados={r} assunto={`Devocional: ${g.titulo}`} abrir={abrir} /></span>)}</p>
      {g.texto.map((paragrafo, i) => <p key={i}>{paragrafo}</p>)}
      {g.fonte ? <p className="text-center text-[13px] italic text-[var(--dalet-ink-muted)]">{g.fonte}</p> : null}
      <OracaoAplicacao oracao={g.oracao} aplicacao={g.aplicacao} />
      {modo === 'estudo' ? <Aprofundamento estudo={g.estudo} /> : null}
      <p className="text-center">
        <button type="button" {...propsPrecarga('central-oracao')} onClick={() => onNavigateModule('central-oracao', abrirCentralOracao('pedidos', undefined, { tipo: 'guiada', id: g.id }))} className="cursor-pointer rounded-full bg-[#1E5B3A] px-5 py-2 text-sm font-semibold text-white">
          Orar sobre isto
        </button>
      </p>
    </Secao>)}

    <Secao id="dev-planos" etiqueta="PLANOS E TEMAS" titulo="Planos de leitura por tema">
      <p>Escolha o plano pelo seu momento e faça um dia de cada vez.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {PLANOS.map((plano) => <div key={plano.nome} className="rounded-xl border border-[var(--dalet-border)] bg-white/40 p-4">
          <p className="text-center font-dalet-display text-base text-[var(--dalet-olive-950)]">{plano.nome}</p>
          <p className="pt-1 text-center text-[13px] leading-relaxed text-[var(--dalet-ink-muted)]">{plano.descricao}</p>
          <p className="pt-2 text-center text-sm leading-loose">{plano.dias.map((numero, i) => { const d = DIAS[numero - 1]; return <span key={numero}>{i > 0 ? ' → ' : ''}<a href={`#${d.id}`} className="font-semibold text-[var(--dalet-gold-700)] underline decoration-dotted underline-offset-2">Dia {numero} · {d.tema}{progresso.feitos[d.id] ? ' ✓' : ''}</a></span>; })}</p>
        </div>)}
      </div>
    </Secao>


    {PLANOS_LONGOS.map((plano) => { const passos = plano.passos.split(';'); const feitosPlano = passos.filter((_, i) => progresso.planos[`${plano.id}:${i + 1}`]).length; return <Secao key={plano.id} id={plano.id} etiqueta="PLANO LONGO · 30 DIAS" titulo={plano.nome}>
      <Figura src={plano.imagem} alt={plano.alt} legenda={plano.legenda} />
      <p>{plano.intro}</p>
      <p className="text-center font-semibold text-[var(--dalet-olive-950)]">{feitosPlano === 0 ? 'Comece pelo dia 1.' : feitosPlano === 30 ? 'Completo: 30 de 30. Glória a Deus!' : `${feitosPlano} de 30 dias feitos aqui.`}</p>
      {modo === 'estudo' ? <Aprofundamento estudo={plano.estudo} /> : null}
      <ol className="space-y-2">
        {passos.map((passo, i) => { const [titulo, livro, capituloS, versiculoS, foco, ancoraS] = passo.split('|'); const capitulo = Number(capituloS); const versiculo = Number(versiculoS); const ancora = Number(ancoraS); const feito = Boolean(progresso.planos[`${plano.id}:${i + 1}`]); const ligada = ANCORAS_PLANOS[ancora]; return <li key={i} className="flex flex-wrap items-baseline gap-x-2 rounded-xl border border-[var(--dalet-border)] bg-white/40 px-3 py-2">
          <span className="text-xs font-semibold tracking-[0.12em] text-[var(--dalet-gold-700)]">DIA {i + 1}</span>
          <span className="font-dalet-display text-[15px] text-[var(--dalet-olive-950)]">{titulo}</span>
          <Ref dados={{ rotulo: `${NOMES_LIVROS[livro]} ${capitulo}:${versiculo}`, livro, nome: NOMES_LIVROS[livro], capitulo, versiculo }} assunto={`${plano.nome}, dia ${i + 1}`} abrir={abrir} />
          <span className="text-[13px] text-[var(--dalet-ink-muted)]">{foco}</span>
          <a href={`#${ligada.id}`} className="text-[13px] font-semibold text-[var(--dalet-gold-700)] underline decoration-dotted underline-offset-2">Ligado: {ligada.rotulo}</a>
          <button type="button" onClick={() => alternarPasso(plano.id, i + 1)} aria-pressed={feito} aria-label={`Dia ${i + 1} de ${plano.nome}: marcar feito`} className="ml-auto cursor-pointer rounded-full border border-[var(--dalet-gold-700)] px-3 py-0.5 text-[13px] font-semibold text-[var(--dalet-gold-700)]">{feito ? '✓ Feito' : 'Marcar feito'}</button>
        </li>; })}
      </ol>
    </Secao>; })}

    <Secao id="dev-progresso" etiqueta="MEU PROGRESSO" titulo="Seu progresso, neste aparelho">
      <p className="text-center">{totalFeitos === 0 ? 'Nenhum dia marcado. Comece pelo de hoje, na capa.' : totalFeitos === DIAS.length ? 'Jornada completa: catorze dias feitos. Recomece ou escolha um plano.' : `${totalFeitos} de ${DIAS.length} dias feitos. Continue.`}</p>
      <div className="flex flex-wrap justify-center gap-2">
        {DIAS.map((d) => <a key={d.id} href={`#${d.id}`} className="rounded-full border border-[var(--dalet-border)] bg-white/40 px-4 py-1.5 text-sm font-semibold text-[var(--dalet-olive-950)] no-underline">Dia {d.numero} · {d.tema}{progresso.feitos[d.id] ? ' ✓' : ''}</a>)}
      </div>
      <p>Progresso salvo só neste aparelho, igual ao fechar e reabrir, só mudando quando você marcar ou desmarcar. Guarde o que Deus falou no Caderno, tipo «devocional».</p>
    </Secao>
  </div>;
}
