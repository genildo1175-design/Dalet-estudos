import { Children, isValidElement, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { DaletModuleProps } from '../types/navigation';
import { abrirVersiculo } from '../core/destinos';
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
];
const PLANOS: { nome: string; descricao: string; dias: number[] }[] = [
  { nome: 'Sete manhãs com Deus', descricao: 'A semana completa, um dia de cada vez.', dias: [1, 2, 3, 4, 5, 6, 7] },
  { nome: 'Quando a ansiedade aperta', descricao: 'Trocar o círculo da preocupação pela paz.', dias: [3, 2, 7] },
  { nome: 'Recomeço e coração limpo', descricao: 'Para quem precisa começar de novo.', dias: [5, 1, 6] },
  { nome: 'Força para continuar', descricao: 'Para quem está cansado de esperar.', dias: [2, 4, 7] },
];
const SECOES = [
  { id: 'dev-capa', titulo: 'Capa: o devocional de hoje' },
  { id: 'dev-metodo', titulo: 'Método: como fazer o devocional' },
  ...DIAS.map((d) => ({ id: d.id, titulo: `Dia ${d.numero}: ${d.tema} — ${d.titulo}` })),
  { id: 'dev-planos', titulo: 'Planos e temas' },
  { id: 'dev-progresso', titulo: 'Meu progresso neste aparelho' },
];
const CHAVE_PROGRESSO = 'dalet-devocional-progresso-v1';
type Progresso = { feitos: Record<string, string> };
function lerProgresso(): Progresso {
  try {
    const bruto = window.localStorage.getItem(CHAVE_PROGRESSO);
    if (!bruto) return { feitos: {} };
    const dados = JSON.parse(bruto) as Partial<Progresso>;
    return { feitos: dados.feitos && typeof dados.feitos === 'object' ? dados.feitos : {} };
  } catch {
    return { feitos: {} };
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
function VersiculoChave({ dia, abrir }: { dia: Dia; abrir: Abrir }) {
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
    <p className="pt-2 text-sm"><Ref dados={dia.chave} assunto={`Devocional dia ${dia.numero}: ${dia.tema}`} abrir={abrir} /> <span className="text-[var(--dalet-ink-muted)]">· ARC — passe o mouse para ver, clique para abrir na Bíblia</span></p>
  </blockquote>;
}
export default function DevocionalModule({ onNavigateModule, onSelectTool }: DaletModuleProps) {
  const { modo } = useModoApp();
  const retornoTratado = useRef(false);
  const [progresso, setProgresso] = useState<Progresso>({ feitos: {} });
  const hoje = useMemo(diaDeHoje, []);
  const diaHoje = DIAS[hoje - 1];
  useEffect(() => { setProgresso(lerProgresso()); }, []);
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
      const novo = { feitos };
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
      <p className="mx-auto max-w-4xl text-justify text-sm leading-relaxed text-[var(--dalet-ink-muted)] [hyphens:auto]">Encontro diário com Deus na Palavra: versículo, leitura, reflexão, oração e um passo prático. {modo === 'estudo' ? 'No Modo Estudo, cada dia traz também a palavra no original, o contexto e perguntas para aprofundar.' : 'Direto e completo, para começar o dia com Deus.'} Passe o mouse numa referência para ver o texto; clique para abrir na Bíblia, sem perder o lugar. Estudo gerado por IA · não revisado.</p>
    </header>

    <Secao id="dev-capa" etiqueta="O DEVOCIONAL DE HOJE" titulo={`Dia ${diaHoje.numero} · ${diaHoje.tema}: ${diaHoje.titulo}`}>
      <Figura src={imgCapa} alt="Amanhecer dourado sobre colinas com Bíblia aberta e lamparina em mesa de pedra" legenda="Representação artística — a manhã e a Palavra aberta: o encontro diário começa antes de o dia começar (Salmo 5:3)." />
      <VersiculoChave dia={diaHoje} abrir={abrir} />
      <p>{diaHoje.reflexao[0]}</p>
      <p className="text-center"><a href={`#${diaHoje.id}`} className="font-semibold text-[var(--dalet-gold-700)] underline decoration-dotted underline-offset-2">Fazer o devocional de hoje ↓</a>{progresso.feitos[diaHoje.id] ? <span className="text-[var(--dalet-ink-muted)]"> · já feito neste aparelho ✓</span> : null}</p>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {DIAS.map((d) => <a key={d.id} href={`#${d.id}`} className="rounded-xl border border-[var(--dalet-border)] bg-white/40 p-4 text-center no-underline">
          <p className="text-xs font-semibold tracking-[0.14em] text-[var(--dalet-gold-700)]">DIA {d.numero}{d.numero === hoje ? ' · HOJE' : ''}{progresso.feitos[d.id] ? ' · ✓' : ''}</p>
          <p className="pt-1 font-dalet-display text-base text-[var(--dalet-olive-950)]">{d.tema}</p>
          <p className="pt-1 text-[13px] leading-relaxed text-[var(--dalet-ink-muted)]">{d.titulo}</p>
        </a>)}
      </div>
    </Secao>

    <Secao id="dev-metodo" etiqueta="MÉTODO" titulo="Como fazer o devocional: cinco movimentos">
      <p><strong>1. Aquiete-se.</strong> Um minuto de silêncio: é encontro, não tarefa. <strong>2. Leia</strong> o versículo e as leituras do dia devagar, em voz alta se puder — clique nas referências para abrir o texto na Bíblia e voltar ao mesmo ponto. <strong>3. Reflita</strong> no que Deus está dizendo a você, não só no que o texto significou um dia. <strong>4. Ore</strong> respondendo com as suas palavras, usando a oração do dia como ponto de partida. <strong>5. Aplique</strong> um passo concreto hoje e marque o dia como feito: devocional que não vira atitude vira só informação.</p>
      <p>{modo === 'estudo' ? 'No Modo Estudo, cada dia acrescenta original, contexto e perguntas — e o Caderno guarda sua anotação «devocional».' : 'Para aprofundar com original, contexto e perguntas, ative o Modo Estudo: o mesmo devocional ganha uma camada a mais.'}</p>
    </Secao>

    {DIAS.map((dia) => <Secao key={dia.id} id={dia.id} etiqueta={`DIA ${dia.numero} · ${dia.tema.toUpperCase()}`} titulo={dia.titulo}>
      <Figura src={dia.imagem} alt={dia.alt} legenda={dia.legenda} />
      <VersiculoChave dia={dia} abrir={abrir} />
      <p><strong>Leitura do dia:</strong> {dia.leitura.map((r, i) => <span key={r.rotulo}>{i > 0 ? ' · ' : ''}<Ref dados={r} assunto={`Devocional dia ${dia.numero}: leitura`} abrir={abrir} /></span>)}</p>
      {dia.reflexao.map((paragrafo, i) => <p key={i}>{paragrafo}</p>)}
      <div className="rounded-xl border border-[var(--dalet-border)] bg-white/50 p-4">
        <p className="text-center text-xs font-semibold tracking-[0.14em] text-[var(--dalet-gold-700)]">ORAÇÃO</p>
        <p className="pt-2 font-dalet-display text-base italic leading-relaxed text-[var(--dalet-olive-950)]">{dia.oracao}</p>
      </div>
      <div>
        <p><strong>Aplicação de hoje:</strong></p>
        <ul className="list-disc space-y-1 pl-5">{dia.aplicacao.map((passo) => <li key={passo}>{passo}</li>)}</ul>
      </div>
      {modo === 'estudo' ? <div className="space-y-3 rounded-xl border border-[var(--dalet-border)] bg-white/40 p-4">
        <p className="text-center text-xs font-semibold tracking-[0.14em] text-[var(--dalet-gold-700)]">APROFUNDAMENTO · MODO ESTUDO</p>
        <p><strong>No original:</strong> {dia.estudo.original}</p>
        <p><strong>Contexto:</strong> {dia.estudo.contexto}</p>
        <div>
          <p><strong>Perguntas para aprofundar:</strong></p>
          <ul className="list-disc space-y-1 pl-5">{dia.estudo.perguntas.map((pergunta) => <li key={pergunta}>{pergunta}</li>)}</ul>
        </div>
      </div> : null}
      <p className="text-center">
        <button type="button" onClick={() => alternarFeito(dia)} aria-pressed={Boolean(progresso.feitos[dia.id])} className="cursor-pointer rounded-full border border-[var(--dalet-gold-700)] px-5 py-2 text-sm font-semibold text-[var(--dalet-gold-700)]">
          {progresso.feitos[dia.id] ? '✓ Devocional feito — tocar para desfazer' : 'Marcar devocional como feito'}
        </button>
      </p>
    </Secao>)}

    <Secao id="dev-planos" etiqueta="PLANOS E TEMAS" titulo="Planos de leitura por tema">
      <p>Os dias também se agrupam por necessidade: escolha o plano pelo seu momento e faça um dia de cada vez.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {PLANOS.map((plano) => <div key={plano.nome} className="rounded-xl border border-[var(--dalet-border)] bg-white/40 p-4">
          <p className="text-center font-dalet-display text-base text-[var(--dalet-olive-950)]">{plano.nome}</p>
          <p className="pt-1 text-center text-[13px] leading-relaxed text-[var(--dalet-ink-muted)]">{plano.descricao}</p>
          <p className="pt-2 text-center text-sm leading-loose">{plano.dias.map((numero, i) => { const d = DIAS[numero - 1]; return <span key={numero}>{i > 0 ? ' → ' : ''}<a href={`#${d.id}`} className="font-semibold text-[var(--dalet-gold-700)] underline decoration-dotted underline-offset-2">Dia {numero} · {d.tema}{progresso.feitos[d.id] ? ' ✓' : ''}</a></span>; })}</p>
        </div>)}
      </div>
    </Secao>

    <Secao id="dev-progresso" etiqueta="MEU PROGRESSO" titulo="Sua semana com Deus, neste aparelho">
      <p className="text-center">{totalFeitos === 0 ? 'Nenhum dia marcado ainda. Comece pelo devocional de hoje, na capa.' : totalFeitos === DIAS.length ? 'Semana completa: os sete dias feitos. Recomece a semana ou escolha um plano por tema.' : `${totalFeitos} de ${DIAS.length} dias feitos. Continue um dia de cada vez.`}</p>
      <div className="flex flex-wrap justify-center gap-2">
        {DIAS.map((d) => <a key={d.id} href={`#${d.id}`} className="rounded-full border border-[var(--dalet-border)] bg-white/40 px-4 py-1.5 text-sm font-semibold text-[var(--dalet-olive-950)] no-underline">Dia {d.numero} · {d.tema}{progresso.feitos[d.id] ? ' ✓' : ''}</a>)}
      </div>
      <p>O progresso fica salvo só neste aparelho e volta igual ao fechar e reabrir. Guarde o que Deus falou com você no Caderno, no tipo «devocional».</p>
    </Secao>
  </div>;
}
