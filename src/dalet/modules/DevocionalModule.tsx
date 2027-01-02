import { Children, isValidElement, useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { createPortal } from 'react-dom';
import type { DaletModuleProps } from '../types/navigation';
import { abrirCentralOracao, abrirVersiculo } from '../core/destinos';
import { propsPrecarga } from '../core/precargaModulo';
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
import imgDia15 from '../../assets/images/devocional/dev-dia15-amor-v1.webp';
import imgDia16 from '../../assets/images/devocional/dev-dia16-paz-v1.webp';
import imgDia17 from '../../assets/images/devocional/dev-dia17-alegria-v1.webp';
import imgDia18 from '../../assets/images/devocional/dev-dia18-humildade-v1.webp';
import imgDia19 from '../../assets/images/devocional/dev-dia19-obediencia-v1.webp';
import imgDia20 from '../../assets/images/devocional/dev-dia20-perseveranca-v1.webp';
import imgDia21 from '../../assets/images/devocional/dev-dia21-santidade-v1.webp';
import imgDia22 from '../../assets/images/devocional/dev-dia22-generosidade-v1.webp';
import imgDia23 from '../../assets/images/devocional/dev-dia23-paciencia-v1.webp';
import imgDia24 from '../../assets/images/devocional/dev-dia24-consolo-v1.webp';
import imgDia25 from '../../assets/images/devocional/dev-dia25-direcao-v1.webp';
import imgDia26 from '../../assets/images/devocional/dev-dia26-vitoria-v1.webp';
import imgDia27 from '../../assets/images/devocional/dev-dia27-oracao-v1.webp';
import imgDia28 from '../../assets/images/devocional/dev-dia28-justica-v1.webp';
import imgDia29 from '../../assets/images/devocional/dev-dia29-recomeco-v1.webp';
import imgDia30 from '../../assets/images/devocional/dev-dia30-eternidade-v1.webp';
import imgDia31 from '../../assets/images/devocional/dev-dia31-vida-nova-v1.webp';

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
{
    id: 'dev-dia-15', numero: 15, tema: 'Amor', titulo: 'O amor que permanece',
    chave: { rotulo: '1 Coríntios 13:13', livro: '1co', nome: '1 Coríntios', capitulo: 13, versiculo: 13 },
    leitura: [
      { rotulo: '1 Coríntios 13:4-8', livro: '1co', nome: '1 Coríntios', capitulo: 13, versiculo: 4 },
      { rotulo: 'João 15:12-13', livro: 'joa', nome: 'João', capitulo: 15, versiculo: 12 },
      { rotulo: '1 João 4:19-21', livro: '1jo', nome: '1 João', capitulo: 4, versiculo: 19 },
    ],
    reflexao: [
      'Paulo não descreve o amor como sentimento que aparece e some, mas como caminho que se anda: o amor é paciente, é benigno, não busca os seus interesses, tudo sofre, tudo crê, tudo espera, tudo suporta. Repare que a lista é feita de verbos e atitudes, não de emoções. Amar, na Bíblia, é decisão diária de buscar o bem do outro, mesmo quando o sentimento está cansado.',
      'Jesus deu a medida desse amor: «ninguém tem maior amor do que este, de dar alguém a sua vida pelos seus amigos». Nem sempre amar pede a vida inteira de uma vez; quase sempre pede pedaços dela — tempo, atenção, perdão, presença. Quem ama como Cristo entrega o que tem, sem fazer conta do retorno.',
      'João lembra a ordem certa: «nós o amamos porque ele nos amou primeiro». O amor cristão não nasce do esforço de parecer bom; nasce de ter sido amado por Deus e transborda para o irmão que se vê. Fé e esperança são grandes, mas o amor é o maior, porque é o que permanece quando tudo o mais passar — é a própria natureza de Deus em nós. Hoje, ame alguém de forma concreta, sem esperar ser notado.',
    ],
    oracao: 'Senhor, obrigado porque tu me amaste primeiro. Ensina-me a amar com paciência e verdade, entregando tempo, atenção e perdão a quem está perto de mim. Que o teu amor permaneça em mim e transborde. Amém.',
    aplicacao: [
      'Faça hoje um bem concreto por alguém sem esperar retorno nem reconhecimento.',
      'Exerça paciência com a pessoa que mais testa os seus limites, em vez de responder no impulso.',
      'Diga a alguém da sua casa, em palavras claras, que você o ama.',
    ],
    estudo: {
      original: '«Amor» em 1 Coríntios 13 é agápē (ἀγάπη), amor que se entrega pelo bem do outro, diferente de philía, a afeição entre amigos, e de éros, o desejo. «Paciente» é makrothyméō, ânimo longo: demorar a irar-se, como Deus é tardio em irar-se conosco.',
      contexto: '1 Coríntios 13 está entre os capítulos 12 e 14, que tratam dos dons espirituais numa igreja orgulhosa dos próprios dons. Paulo mostra que dom sem amor é barulho: o capítulo do amor não é pausa romântica, é correção de uma comunidade dividida.',
      perguntas: [
        'Seu amor tem sido sentimento que oscila ou decisão que permanece?',
        'Quem perto de você precisa receber um pedaço do seu tempo hoje?',
        'Você ama a partir de ter sido amado por Deus, ou para tentar merecer amor?',
      ],
    },
    imagem: imgDia15,
    alt: 'Mãos abertas entregando pão a vizinhos à porta de casa de pedra, rostos inteiros em luz dourada',
    legenda: 'Representação artística — o amor que se entrega em gestos concretos (João 15:13).',
  },
  {
    id: 'dev-dia-16', numero: 16, tema: 'Paz', titulo: 'A paz que Jesus deixa',
    chave: { rotulo: 'João 14:27', livro: 'joa', nome: 'João', capitulo: 14, versiculo: 27 },
    leitura: [
      { rotulo: 'João 14:27', livro: 'joa', nome: 'João', capitulo: 14, versiculo: 27 },
      { rotulo: 'Isaías 26:3-4', livro: 'isa', nome: 'Isaías', capitulo: 26, versiculo: 3 },
      { rotulo: 'Romanos 5:1', livro: 'rom', nome: 'Romanos', capitulo: 5, versiculo: 1 },
    ],
    reflexao: [
      'Na noite em que seria preso, Jesus deixou uma herança aos discípulos: «deixo-vos a paz, a minha paz vos dou». Não é a paz que o mundo dá, que depende de tudo estar resolvido e some na primeira notícia ruim. É a paz dele, dada de dentro da tempestade, por quem sabia exatamente o que viria nas horas seguintes.',
      'Isaías revela o segredo dessa paz: Deus conserva em paz aquele cuja mente está firme nele, porque confia. Paz não é mente vazia; é mente apoiada. Quem firma o pensamento em Deus não deixa de ver o problema, mas deixa de ser governado por ele. Confiar é o alicerce; a paz é a casa que se levanta sobre ele.',
      'Paulo mostra a raiz mais profunda: justificados pela fé, temos paz com Deus. Antes de ser sensação no coração, paz é reconciliação — a guerra entre nós e Deus terminou na cruz. Quem fez as pazes com Deus pode atravessar dias difíceis sem guerra por dentro. Hoje, receba a paz como herança, não como prêmio: ela já foi deixada para você.',
    ],
    oracao: 'Senhor Jesus, eu recebo a paz que tu me deixaste. Firma a minha mente em ti, guarda o meu coração do medo e lembra-me que já tenho paz com Deus pela fé. Amém.',
    aplicacao: [
      'Quando o medo apertar hoje, repita em voz alta: «a minha paz vos dou».',
      'Firme a mente em Deus relendo Isaías 26:3 antes de reler as notícias.',
      'Faça as pazes com alguém, se houver uma guerra aberta que depende de você.',
    ],
    estudo: {
      original: '«Paz» em João 14:27 é eirḗnē (εἰρήνη), tradução do hebraico šālôm (שָׁלוֹם), que é mais que ausência de guerra: é inteireza, bem-estar completo, vida no lugar certo. «Não se turbe» é tarássō, agitar como água mexida: Jesus manda o coração não se deixar agitar.',
      contexto: 'João 14 faz parte do discurso de despedida, na última noite antes da cruz. Jesus promete o Espírito Santo e deixa a paz a discípulos que, em poucas horas, veriam o Mestre preso. A paz é dada antes da prova, para sustentar durante a prova.',
      perguntas: [
        'Sua paz depende das circunstâncias ou da promessa de Jesus?',
        'Onde a sua mente precisa ficar firme em Deus hoje?',
        'Há alguma guerra aberta que você pode encerrar fazendo as pazes?',
      ],
    },
    imagem: imgDia16,
    alt: 'Lago sereno ao amanhecer com oliveiras na margem e luz dourada sobre águas calmas',
    legenda: 'Representação artística — a paz que Jesus deixa, firme como águas calmas (João 14:27).',
  },
  {
    id: 'dev-dia-17', numero: 17, tema: 'Alegria', titulo: 'Plenitude de alegria na presença dele',
    chave: { rotulo: 'Salmo 16:11', livro: 'sal', nome: 'Salmos', capitulo: 16, versiculo: 11 },
    leitura: [
      { rotulo: 'Salmo 16:8-11', livro: 'sal', nome: 'Salmos', capitulo: 16, versiculo: 8 },
      { rotulo: 'Neemias 8:10', livro: 'nee', nome: 'Neemias', capitulo: 8, versiculo: 10 },
      { rotulo: 'Lucas 2:10-11', livro: 'luc', nome: 'Lucas', capitulo: 2, versiculo: 10 },
    ],
    reflexao: [
      'Davi localiza a alegria com precisão: «na tua presença há plenitude de alegria». Não é na ausência de problemas, nem na chegada do que se espera, mas na presença de Deus. Alegria bíblica não é euforia que precisa de motivo novo a cada dia; é o fruto de estar perto de quem não muda.',
      'Quando o povo ouviu a Lei lida depois do exílio, chorou ao perceber o quanto tinha se afastado. Neemias não mandou fingir: mandou comer, beber, repartir com quem não tinha nada — «porque a alegria do Senhor é a vossa força». Repare: a alegria virou força e virou generosidade. Alegria de Deus não se guarda; reparte-se à mesa.',
      'O anjo anunciou aos pastores «grande alegria» não por causa de uma melhora nas circunstâncias deles, mas porque nasceu o Salvador. A maior alegria do evangelho tem nome e rosto. Hoje, mesmo que o dia seja comum ou difícil, volte à presença: cante, agradeça, reparta algo com alguém. A alegria que vem de Deus sustenta por dentro e transborda por fora.',
    ],
    oracao: 'Senhor, na tua presença há plenitude de alegria. Enche o meu coração hoje, faze da tua alegria a minha força e ensina-me a repartir com quem não tem. Amém.',
    aplicacao: [
      'Cante ou ouça hoje um louvor de alegria, de propósito, não por acaso.',
      'Reparta comida, tempo ou ajuda com alguém que não pode retribuir.',
      'Agradeça a Deus em voz alta pelo Salvador, pelo nome do que ele fez por você.',
    ],
    estudo: {
      original: '«Alegria» no Salmo 16:11 é śimḥâ (שִׂמְחָה), alegria que se expressa, que aparece no rosto e na festa. No Novo Testamento, chará (χαρά) vem da mesma raiz de cháris, graça: alegria é o eco da graça recebida.',
      contexto: 'Neemias 8 descreve a leitura pública da Lei diante do povo que voltara do exílio. O choro da convicção veio primeiro; a festa da alegria veio depois, por ordem dos líderes, com porções enviadas aos pobres. Arrependimento verdadeiro termina em mesa farta e partilha.',
      perguntas: [
        'Sua alegria depende do cenário ou da presença de Deus?',
        'Com quem você pode repartir hoje a alegria que recebeu?',
        'Você tem tratado a alegria do Senhor como força ou como enfeite?',
      ],
    },
    imagem: imgDia17,
    alt: 'Família repartindo pão e frutas à mesa em festa simples, rostos inteiros sorrindo em luz dourada',
    legenda: 'Representação artística — a alegria do Senhor repartida à mesa (Neemias 8:10).',
  },
  {
    id: 'dev-dia-18', numero: 18, tema: 'Humildade', titulo: 'Humilhai-vos debaixo da mão de Deus',
    chave: { rotulo: '1 Pedro 5:6', livro: '1pe', nome: '1 Pedro', capitulo: 5, versiculo: 6 },
    leitura: [
      { rotulo: '1 Pedro 5:5-6', livro: '1pe', nome: '1 Pedro', capitulo: 5, versiculo: 5 },
      { rotulo: 'Provérbios 22:4', livro: 'pro', nome: 'Provérbios', capitulo: 22, versiculo: 4 },
      { rotulo: 'Filipenses 2:5-8', livro: 'fil', nome: 'Filipenses', capitulo: 2, versiculo: 5 },
    ],
    reflexao: [
      'Pedro escreve a igrejas sob pressão e manda vestir a humildade como roupa de trabalho: «revesti-vos de humildade uns para com os outros, porque Deus resiste aos soberbos, mas dá graça aos humildes». Humildade não é pensar mal de si mesmo; é parar de pensar em si o tempo todo, e deixar Deus ser Deus.',
      'O maior exemplo é Cristo: sendo Deus, esvaziou-se, tomou forma de servo e humilhou-se até a morte de cruz. Quem segue esse Mestre não precisa vencer todas as discussões nem aparecer em todas as fotos. A humildade de Jesus não o diminuiu: foi o caminho pelo qual Deus o exaltou soberanamente.',
      'Provérbios liga humildade e temor do Senhor a riquezas, honra e vida — não como fórmula de prosperidade, mas como ordem da criação: quem se curva diante de Deus não precisa se curvar diante de ninguém mais. E Pedro promete: humilhai-vos debaixo da mão poderosa de Deus, para que ele vos exalte no tempo devido. O tempo da exaltação é dele; a parte nossa é a entrega de hoje.',
    ],
    oracao: 'Senhor, eu me humilho debaixo da tua mão poderosa. Tira de mim o orgulho que resiste à tua graça e reveste-me da humildade de Cristo, servo de todos. Exalta-me só no teu tempo. Amém.',
    aplicacao: [
      'Sirva hoje alguém sem ser visto e sem contar depois.',
      'Ouça uma correção sem se defender de imediato; pese-a diante de Deus.',
      'Reconheça em oração uma área em que o orgulho tem governado você.',
    ],
    estudo: {
      original: '«Humilhai-vos» é tapeinóō (ταπεινόω), baixar-se, fazer-se pequeno. «Revesti-vos» em 1 Pedro 5:5 é enkomboómai, amarrar o avental do servo: humildade é roupa de quem serve. No hebraico, ʿānāw é o humilde que Deus ouve e defende.',
      contexto: '1 Pedro 5 fala a presbíteros e jovens de igrejas perseguidas: a humildade mútua guarda a comunidade quando a pressão de fora aperta. Filipenses 2 traz o hino de Cristo servo como modelo para uma igreja tentada pela vanglória.',
      perguntas: [
        'Onde o orgulho tem resistido à graça de Deus na sua vida?',
        'Você consegue servir sem ser notado?',
        'Sua exaltação está nas mãos de Deus ou nas suas próprias manobras?',
      ],
    },
    imagem: imgDia18,
    alt: 'Servo antigo amarrando avental e lavando os pés de viajante, rostos inteiros em luz suave',
    legenda: 'Representação artística — revestidos de humildade, como servos (1 Pedro 5:5).',
  },
  {
    id: 'dev-dia-19', numero: 19, tema: 'Obediência', titulo: 'Obedecer é melhor do que sacrificar',
    chave: { rotulo: '1 Samuel 15:22', livro: '1sa', nome: '1 Samuel', capitulo: 15, versiculo: 22 },
    leitura: [
      { rotulo: '1 Samuel 15:22-23', livro: '1sa', nome: '1 Samuel', capitulo: 15, versiculo: 22 },
      { rotulo: 'João 14:15', livro: 'joa', nome: 'João', capitulo: 14, versiculo: 15 },
      { rotulo: 'Deuteronômio 28:1-2', livro: 'deu', nome: 'Deuteronômio', capitulo: 28, versiculo: 1 },
    ],
    reflexao: [
      'Saul desobedeceu a Deus e tentou compensar com sacrifícios bonitos. Samuel desfez a troca: «eis que o obedecer é melhor do que o sacrificar». Deus não aceita religião como pagamento por desobediência conhecida. Ele quer o coração que ouve e faz, não a encenação que impressiona os outros.',
      'Jesus ligou amor e obediência sem separar os dois: «se me amais, guardareis os meus mandamentos». Obedecer não é o preço para ser amado; é a prova de que o amor é real. Quem ama não pergunta quanto pode desobedecer sem perder Deus; pergunta como agradar a quem o salvou.',
      'Deuteronômio promete que as bênçãos alcançam quem ouve diligentemente a voz do Senhor. Obediência não é fardo de escravo, é caminho de filho: cada mandamento de Deus guarda um bem que às vezes só aparece depois. Hoje, faça a coisa certa que você já sabe que deve fazer — sem adiar, sem negociar, sem enfeitar.',
    ],
    oracao: 'Senhor, eu quero obedecer de coração, não só parecer religioso. Dá-me ouvidos que ouvem e pés que fazem a tua vontade hoje, por amor a ti. Amém.',
    aplicacao: [
      'Cumpra hoje uma ordem clara de Deus que você vem adiando.',
      'Antes de decidir, pergunte: isto agrada ao Senhor ou só me convém?',
      'Confesse onde você trocou obediência por aparência religiosa.',
    ],
    estudo: {
      original: '«Obedecer» em 1 Samuel 15:22 é šāmaʿ (שָׁמַע), ouvir — na Bíblia, ouvir de verdade e obedecer são o mesmo ato. No grego, hypakoḗ (ὑπακοή) é ouvir debaixo, escuta submissa: quem obedece primeiro escuta.',
      contexto: 'Saul poupou o rei Agague e o melhor do gado contra a ordem expressa de Deus, e culpou o povo. Samuel anuncia que a rebelião é como o pecado de feitiçaria: trocar a voz de Deus pela própria vontade é idolatria disfarçada.',
      perguntas: [
        'Que ordem clara de Deus você tem adiado ou negociado?',
        'Sua religião tem sido obediência ou compensação?',
        'Seu amor por Jesus aparece nos mandamentos que você guarda?',
      ],
    },
    imagem: imgDia19,
    alt: 'Jovem pastor ouvindo atentamente ancião à porta da tenda, rostos inteiros ao entardecer',
    legenda: 'Representação artística — ouvir e obedecer, melhor do que sacrificar (1 Samuel 15:22).',
  },
  {
    id: 'dev-dia-20', numero: 20, tema: 'Perseverança', titulo: 'Corramos com perseverança',
    chave: { rotulo: 'Hebreus 12:1', livro: 'heb', nome: 'Hebreus', capitulo: 12, versiculo: 1 },
    leitura: [
      { rotulo: 'Hebreus 12:1-3', livro: 'heb', nome: 'Hebreus', capitulo: 12, versiculo: 1 },
      { rotulo: 'Tiago 1:12', livro: 'tia', nome: 'Tiago', capitulo: 1, versiculo: 12 },
      { rotulo: 'Romanos 5:3-5', livro: 'rom', nome: 'Romanos', capitulo: 5, versiculo: 3 },
    ],
    reflexao: [
      'A vida cristã é descrita como corrida longa, não como arrancada curta: «corramos com perseverança a carreira que nos está proposta». Perseverar não é nunca cansar; é não abandonar a pista. E o segredo está nos olhos: olhando firmemente para Jesus, autor e consumador da fé, que suportou a cruz sem desistir no meio.',
      'Tiago chama de bem-aventurado o homem que suporta a provação, porque, aprovado, receberá a coroa da vida. Deus não desperdiça a prova: ela examina, purifica e aprova. O que hoje parece só peso, amanhã será testemunho de que a fé era verdadeira.',
      'Paulo mostra a corrente completa: a tribulação produz perseverança, a perseverança produz experiência, e a experiência produz esperança que não decepciona. Nada se perde na mão de Deus. Hoje, não decida desistir no dia do cansaço: descanse, ore, olhe para Jesus e dê o próximo passo. Quem persevera até o fim verá a coroa.',
    ],
    oracao: 'Senhor Jesus, fixa os meus olhos em ti. Dá-me perseverança para não abandonar a carreira, força na provação e esperança que não decepciona. Eu continuo, porque tu continuaste por mim. Amém.',
    aplicacao: [
      'Não tome hoje nenhuma decisão de desistir; descanse e ore primeiro.',
      'Releia Hebreus 12:1-3 e nomeie o peso que você precisa deixar de lado.',
      'Encoraje alguém que está a ponto de desistir, com presença e palavra.',
    ],
    estudo: {
      original: '«Perseverança» é hypomonḗ (ὑπομονή), permanecer debaixo do peso sem fugir: resistência ativa, não resignação. «Carreira» é agṓn, a luta dos jogos antigos, de onde vem «agonia»: correr bem custa esforço real.',
      contexto: 'Hebreus 12 vem logo depois da galeria da fé do capítulo 11: os que creram antes são a nuvem de testemunhas ao redor da pista. Os leitores estavam cansados e tentados a voltar atrás; o remédio é olhar para Jesus, não para o próprio desempenho.',
      perguntas: [
        'Que peso você precisa deixar de lado para correr leve?',
        'Seus olhos estão em Jesus ou no tamanho da provação?',
        'Quem precisa do seu encorajamento para não desistir hoje?',
      ],
    },
    imagem: imgDia20,
    alt: 'Corredor antigo em caminho de pedra rumo à luz do amanhecer, rosto inteiro e passo firme',
    legenda: 'Representação artística — a carreira corrida com perseverança, olhos em Jesus (Hebreus 12:1).',
  },
{
    id: 'dev-dia-21', numero: 21, tema: 'Santidade', titulo: 'Sede santos, porque eu sou santo',
    chave: { rotulo: '1 Pedro 1:16', livro: '1pe', nome: '1 Pedro', capitulo: 1, versiculo: 16 },
    leitura: [
      { rotulo: '1 Pedro 1:13-16', livro: '1pe', nome: '1 Pedro', capitulo: 1, versiculo: 13 },
      { rotulo: 'Hebreus 12:14', livro: 'heb', nome: 'Hebreus', capitulo: 12, versiculo: 14 },
      { rotulo: '2 Coríntios 7:1', livro: '2co', nome: '2 Coríntios', capitulo: 7, versiculo: 1 },
    ],
    reflexao: [
      'A ordem «sede santos, porque eu sou santo» não nasce de uma lista de proibições, mas do caráter de Deus. Santidade, na Bíblia, é antes de tudo separação para Deus: pertencer a ele de um jeito que aparece nas escolhas, nas palavras e nos desejos. Pedro escreve a cristãos espalhados e pressionados pela cultura ao redor; a resposta não é se esconder do mundo, é viver nele com outra marca.',
      'Pedro liga a santidade à esperança: «cingi os lombos do vosso entendimento» e não vos conformeis com os desejos de antes, quando vivíeis na ignorância. Quem foi alcançado pela graça não volta a negociar com o que o escravizava. Santidade não é perfeccionismo nem medo de errar; é direção de vida — cair, levantar, confessar e seguir, sem fazer as pazes com o pecado.',
      'Hebreus manda seguir «a paz com todos e a santificação, sem a qual ninguém verá o Senhor». Repare no par: paz com as pessoas e santidade diante de Deus andam juntas; uma sem a outra vira ou dureza religiosa ou concessão sem limite. Paulo completa: purifiquemo-nos «de toda imundície da carne e do espírito, aperfeiçoando a santificação no temor de Deus». Hoje, entregue a Deus a área que você vem tratando como exceção — é exatamente ali que a santidade quer chegar.',
    ],
    oracao: 'Senhor santo, eu te pertenço. Purifica os meus pensamentos, palavras e desejos, e livra-me de fazer as pazes com o pecado. Que a minha vida mostre, com paz e verdade, a quem eu sirvo. Amém.',
    aplicacao: [
      'Nomeie diante de Deus a área «de exceção» que você vem poupando e entregue-a em oração.',
      'Corte hoje um acesso concreto à tentação: um conteúdo, um caminho, uma conversa.',
      'Faça um ato de paz com alguém, sem abrir mão da verdade.',
    ],
    estudo: {
      original: '«Santo» é hágios (ἅγιος), separado, consagrado; no hebraico, qādôš (קָדוֹשׁ), o mesmo termo de Levítico 11:44, citado por Pedro. «Santificação» é hagiasmós, processo contínuo: Deus declara santo e vai tornando santo.',
      contexto: '1 Pedro foi escrita a igrejas da Ásia Menor sob pressão e difamação. A santidade ali não é fuga da sociedade: é testemunho visível de gente que vive diferente sem deixar de fazer o bem a quem a persegue.',
      perguntas: [
        'Que área da sua vida você trata como exceção à santidade?',
        'Sua busca de santidade tem produzido paz com as pessoas ou só dureza?',
        'Que passo concreto de separação para Deus você dará hoje?',
      ],
    },
    imagem: imgDia21,
    alt: 'Vaso de barro com água limpa e ramo de oliveira em luz dourada sobre pedra',
    legenda: 'Representação artística — sede santos, porque eu sou santo (1 Pedro 1:16).',
  },
  {
    id: 'dev-dia-22', numero: 22, tema: 'Generosidade', titulo: 'Deus ama ao que dá com alegria',
    chave: { rotulo: '2 Coríntios 9:7', livro: '2co', nome: '2 Coríntios', capitulo: 9, versiculo: 7 },
    leitura: [
      { rotulo: '2 Coríntios 9:6-11', livro: '2co', nome: '2 Coríntios', capitulo: 9, versiculo: 6 },
      { rotulo: 'Provérbios 11:25', livro: 'pro', nome: 'Provérbios', capitulo: 11, versiculo: 25 },
      { rotulo: 'Provérbios 19:17', livro: 'pro', nome: 'Provérbios', capitulo: 19, versiculo: 17 },
    ],
    reflexao: [
      'Paulo não mede generosidade pelo tamanho da oferta, mas pelo coração de quem dá: «não com tristeza, nem por necessidade; porque Deus ama ao que dá com alegria». Dar por pressão gera ressentimento; dar com alegria gera liberdade. A generosidade cristã começa antes do bolso: começa na convicção de que tudo o que temos veio de Deus e continua sendo dele.',
      'A imagem é agrícola: quem semeia pouco, colhe pouco; quem semeia com fartura, colhe com fartura. Semente guardada na mão não vira pão nem plantação — só envelhece. Provérbios diz o mesmo com outra figura: «a alma generosa prosperará, e aquele que atende também será atendido». Generosidade não empobrece; ela abre o circuito pelo qual Deus faz a provisão circular.',
      'E há uma promessa escondida em Provérbios 19:17: quem se compadece do pobre «empresta ao Senhor», e ele paga o benefício. Deus se coloca como fiador do necessitado — nenhum gesto de bondade se perde. Generosidade também é tempo, atenção, perdão e presença, não só dinheiro. Hoje, semeie alguma coisa concreta na vida de alguém, com alegria e sem anunciar.',
    ],
    oracao: 'Senhor, tudo o que tenho veio de ti. Livra-me da mão fechada e do coração calculista; ensina-me a dar com alegria, a semear com fartura e a confiar que tu cuidas de mim. Amém.',
    aplicacao: [
      'Separe hoje uma oferta concreta para alguém necessitado, sem esperar sobrar.',
      'Doe também tempo: uma visita, uma ligação, uma ajuda prática.',
      'Dê em segredo, sem contar a ninguém, e agradeça a Deus pela alegria de dar.',
    ],
    estudo: {
      original: '«Com alegria» é hilarós (ἱλαρός), alegre, de onde vem «hilário»: Deus ama o doador de rosto aberto. «Generosa» em Provérbios 11:25 traduz bênção que transborda; no hebraico, a alma que abençoa é a que se torna fonte para os outros.',
      contexto: '2 Coríntios 8–9 trata da coleta para os cristãos pobres de Jerusalém. Paulo cita as igrejas da Macedônia, que deram além das posses no meio da pobreza: generosidade, ali, não esperou a riqueza chegar.',
      perguntas: [
        'Você dá com alegria, com tristeza ou só por obrigação?',
        'Que semente está envelhecendo guardada na sua mão?',
        'Quem é o necessitado a quem Deus quer alcançar através de você hoje?',
      ],
    },
    imagem: imgDia22,
    alt: 'Mãos abertas oferecendo pão e moedas de bronze em luz dourada, rosto inteiro',
    legenda: 'Representação artística — Deus ama ao que dá com alegria (2 Coríntios 9:7).',
  },
  {
    id: 'dev-dia-23', numero: 23, tema: 'Paciência', titulo: 'Espera no Senhor, tem bom ânimo',
    chave: { rotulo: 'Salmo 27:14', livro: 'sal', nome: 'Salmos', capitulo: 27, versiculo: 14 },
    leitura: [
      { rotulo: 'Salmo 40:1-3', livro: 'sal', nome: 'Salmos', capitulo: 40, versiculo: 1 },
      { rotulo: 'Tiago 5:7-8', livro: 'tia', nome: 'Tiago', capitulo: 5, versiculo: 7 },
      { rotulo: 'Romanos 12:12', livro: 'rom', nome: 'Romanos', capitulo: 12, versiculo: 12 },
    ],
    reflexao: [
      '«Esperei com paciência no Senhor, e ele se inclinou para mim e ouviu o meu clamor.» Davi não diz que esperou pouco; diz que esperou com paciência — e que Deus se inclinou. A espera bíblica não é passividade: é confiança ativa de quem sabe que o relógio de Deus não atrasa, embora quase nunca coincida com o nosso. O resultado da espera de Davi foi pés firmes sobre a rocha e um cântico novo na boca.',
      'Tiago usa a figura do lavrador: ele espera o fruto precioso da terra, aguardando as chuvas, sem poder apressar nenhuma das duas. Há coisas na vida que só o tempo com Deus amadurece — caráter, reconciliação, resposta de oração. Arrancar a planta para conferir a raiz não acelera a colheita; mata a planta. Paciência é fé com calendário.',
      'Paulo resume a postura: «alegres na esperança, pacientes na tribulação, perseverantes na oração». Repare que a paciência mora entre a esperança e a oração: quem espera em Deus não cruza os braços, dobra os joelhos. E o Salmo 27 fecha com ordem repetida, como quem prega para si mesmo: «espera no Senhor, anima-te, e ele fortalecerá o teu coração; espera, pois, no Senhor». Hoje, descanse o prazo nas mãos de Deus e continue orando.',
    ],
    oracao: 'Senhor, eu espero em ti com paciência. Fortalece o meu coração na demora, guarda-me da pressa que estraga e da desistência que mata a colheita. Inclina-te para mim e ouve o meu clamor. Amém.',
    aplicacao: [
      'Entregue a Deus, pelo nome, o prazo que você vem tentando controlar.',
      'Continue hoje a oração que você pensou em abandonar por demora.',
      'Não tome nenhuma decisão irreversível no impulso da impaciência.',
    ],
    estudo: {
      original: '«Paciência» no Novo Testamento é makrothymía (μακροθυμία), ânimo longo, e hypomonḗ, permanecer debaixo do peso sem fugir. No Salmo 40:1, «esperei com paciência» reforça o verbo qāwāh: esperar amarrado a Deus como corda à âncora.',
      contexto: 'Tiago 5 fala a cristãos explorados por ricos, tentados a resolver tudo na força. A paciência ali não é conformismo com a injustiça: é confiança de que o Juiz está às portas e de que a colheita vem.',
      perguntas: [
        'Que colheita você tem tentado apressar arrancando a planta?',
        'Sua espera tem sido acompanhada de oração ou só de reclamação?',
        'Que prazo você precisa descansar nas mãos de Deus hoje?',
      ],
    },
    imagem: imgDia23,
    alt: 'Lavrador antigo olhando campo verde ao amanhecer, rosto inteiro em luz dourada',
    legenda: 'Representação artística — o lavrador que espera o fruto da terra (Tiago 5:7).',
  },
  {
    id: 'dev-dia-24', numero: 24, tema: 'Consolo', titulo: 'O Deus de toda consolação',
    chave: { rotulo: '2 Coríntios 1:3-4', livro: '2co', nome: '2 Coríntios', capitulo: 1, versiculo: 3 },
    leitura: [
      { rotulo: '2 Coríntios 1:3-7', livro: '2co', nome: '2 Coríntios', capitulo: 1, versiculo: 3 },
      { rotulo: 'Isaías 40:1-2', livro: 'isa', nome: 'Isaías', capitulo: 40, versiculo: 1 },
      { rotulo: 'Salmo 94:19', livro: 'sal', nome: 'Salmos', capitulo: 94, versiculo: 19 },
    ],
    reflexao: [
      'Paulo chama Deus de «Pai das misericórdias e Deus de toda consolação». Não é consolo parcial nem de ocasião: é toda consolação, para toda tribulação. E o consolo de Deus tem destino: ele nos consola «para que também possamos consolar os que estiverem em alguma tribulação». Dor consolada por Deus vira instrumento; dor guardada sem consolo vira amargura.',
      'Isaías 40 começa com a ordem repetida de Deus ao profeta: «consolai, consolai o meu povo». O povo estava no exílio, achando que a história tinha acabado; Deus manda falar ao coração de Jerusalém que o tempo de servidão terminou. Consolo bíblico não é frase bonita para encerrar o assunto: é palavra de Deus que reabre o futuro de quem só enxergava o fim.',
      'O salmista confessa: «na multidão dos meus pensamentos dentro de mim, as tuas consolações recrearam a minha alma». Quando a mente vira multidão de vozes preocupadas, o consolo de Deus entra como voz maior. Jesus chamou o Espírito Santo de Consolador, aquele que fica ao lado. Hoje, receba esse consolo sem pressa — e depois procure alguém a quem passá-lo adiante, com presença antes de palavras.',
    ],
    oracao: 'Pai das misericórdias, consola o meu coração na tribulação. Fala ao meu interior como falaste a Jerusalém e faz de mim, depois, consolo para quem sofre ao meu lado. Amém.',
    aplicacao: [
      'Apresente a Deus a dor que você vem escondendo e receba o consolo dele em oração.',
      'Releia Isaías 40:1-2 em voz alta, como palavra falada ao seu coração.',
      'Console hoje alguém: presença, escuta e uma ajuda prática, sem sermão.',
    ],
    estudo: {
      original: '«Consolação» é paráklēsis (παράκλησις), chamar para perto, encorajar; da mesma raiz de Parákletos, o Consolador. Em Isaías 40:1, «consolai» é naḥămû, do verbo nāḥam: consolar com mudança real de situação, não só com palavras.',
      contexto: '2 Coríntios abre com Paulo contando tribulação tão grande que desesperou da própria vida. O consolo que ele oferece à igreja não é teoria: é o que ele mesmo recebeu quando achou que não sobreviveria.',
      perguntas: [
        'Que dor você tem guardado sem levar ao Deus de toda consolação?',
        'O consolo que você já recebeu tem chegado a outras pessoas?',
        'Quem precisa ouvir hoje, através de você: «consolai o meu povo»?',
      ],
    },
    imagem: imgDia24,
    alt: 'Mulher consolando outra com as mãos nos ombros, rostos inteiros em luz dourada',
    legenda: 'Representação artística — consolados por Deus para consolar outros (2 Coríntios 1:4).',
  },
  {
    id: 'dev-dia-25', numero: 25, tema: 'Direção', titulo: 'Instruir-te-ei e ensinar-te-ei o caminho',
    chave: { rotulo: 'Salmo 32:8', livro: 'sal', nome: 'Salmos', capitulo: 32, versiculo: 8 },
    leitura: [
      { rotulo: 'Salmo 32:8-9', livro: 'sal', nome: 'Salmos', capitulo: 32, versiculo: 8 },
      { rotulo: 'Provérbios 16:9', livro: 'pro', nome: 'Provérbios', capitulo: 16, versiculo: 9 },
      { rotulo: 'Isaías 30:21', livro: 'isa', nome: 'Isaías', capitulo: 30, versiculo: 21 },
    ],
    reflexao: [
      'Depois de confessar o pecado e receber perdão, Davi ouve a promessa: «instruir-te-ei e ensinar-te-ei o caminho que deves seguir; guiar-te-ei com os meus olhos». Direção de Deus não é prêmio para quem nunca errou: é cuidado de Pai para quem voltou. Quem anda perdoado anda guiado — os olhos de Deus sobre nós não são vigilância fria, são acompanhamento de quem conhece a estrada.',
      'Provérbios equilibra planejamento e soberania: «o coração do homem traça o seu caminho, mas o Senhor lhe dirige os passos». Planejar não é falta de fé; é responsabilidade. Mas o plano é nosso, a direção final é dele — e Deus frequentemente dirige por desvios que só fazem sentido depois. Quem entende isso planeja com diligência e segura o plano com mão aberta.',
      'Isaías promete uma voz atrás de nós dizendo: «este é o caminho, andai por ele», quando nos desviarmos para a direita ou para a esquerda. Deus não grita de longe; fala perto, a tempo de corrigir o passo. Direção vem pela Palavra, pela oração, por conselho sábio e por portas que se abrem ou se fecham. Hoje, antes de decidir, pergunte, ouça e só então ande — sem exigir o mapa inteiro para dar o primeiro passo.',
    ],
    oracao: 'Senhor, instrui-me e ensina-me o caminho que devo seguir. Guia-me com os teus olhos, corrige os meus desvios e dá-me ouvidos atentos à tua voz atrás de mim. Amém.',
    aplicacao: [
      'Apresente a Deus a decisão pendente e peça direção com prazo de oração, sem pressa.',
      'Confira se o caminho desejado combina com a Palavra já revelada.',
      'Ouça um conselho sábio antes de fechar a decisão.',
    ],
    estudo: {
      original: '«Caminho» é dérek (דֶּרֶךְ), estrada e modo de vida ao mesmo tempo. «Guiar-te-ei com os meus olhos» usa ʿāṣâ ʿayin, aconselhar com o olhar posto sobre: direção pessoal e contínua, não só um sinal no começo.',
      contexto: 'O Salmo 32 é o salmo do perdão depois do silêncio culpado de Davi. A promessa de direção vem logo após a confissão: Deus guia quem para de esconder, e o versículo seguinte avisa para não sermos como o cavalo que só obedece com freio.',
      perguntas: [
        'Você tem pedido direção ou só aprovação para o caminho já escolhido?',
        'Que desvio recente pode ter sido a mão de Deus dirigindo os passos?',
        'Sua decisão combina com a Palavra que Deus já revelou?',
      ],
    },
    imagem: imgDia25,
    alt: 'Vereda de pedra entre oliveiras com luz dourada no fim e peregrino de cajado',
    legenda: 'Representação artística — este é o caminho, andai por ele (Isaías 30:21).',
  },
  {
    id: 'dev-dia-26', numero: 26, tema: 'Vitória', titulo: 'Graças a Deus, que nos dá a vitória',
    chave: { rotulo: '1 Coríntios 15:57', livro: '1co', nome: '1 Coríntios', capitulo: 15, versiculo: 57 },
    leitura: [
      { rotulo: '1 Coríntios 15:54-58', livro: '1co', nome: '1 Coríntios', capitulo: 15, versiculo: 54 },
      { rotulo: 'Romanos 8:37', livro: 'rom', nome: 'Romanos', capitulo: 8, versiculo: 37 },
      { rotulo: '1 João 5:4', livro: '1jo', nome: '1 João', capitulo: 5, versiculo: 4 },
    ],
    reflexao: [
      'A maior vitória da Bíblia não foi conquistada num campo de batalha, mas num túmulo vazio: «graças a Deus, que nos dá a vitória por nosso Senhor Jesus Cristo». Repare no verbo: Deus dá a vitória; nós a recebemos. A morte foi tragada, o aguilhão foi quebrado — e quem crê em Cristo já vive do lado vencedor da história, mesmo quando o dia parece derrota.',
      'Paulo vai além: «em todas estas coisas somos mais do que vencedores, por aquele que nos amou». Mais do que vencedores não é quem nunca sofre; é quem, no meio da tribulação, da angústia e da perseguição, descobre que nada disso consegue separá-lo do amor de Deus. A vitória cristã não é ausência de luta: é certeza de desfecho no meio dela.',
      'João completa: «esta é a vitória que vence o mundo: a nossa fé». Fé não é força mental para fabricar resultados; é confiança que se apoia na vitória já conquistada por Cristo. Por isso Paulo termina mandando ser «firmes e constantes, sempre abundantes na obra do Senhor, sabendo que o vosso trabalho não é vão». Hoje, levante a cabeça: lute a partir da vitória, não em busca dela.',
    ],
    oracao: 'Senhor, graças a ti, que me dás a vitória por Jesus Cristo. Firma o meu coração na ressurreição, faz-me mais do que vencedor nas lutas de hoje e guarda a minha fé firme e constante. Amém.',
    aplicacao: [
      'Agradeça a Deus, em voz alta, pela vitória de Cristo sobre a morte.',
      'Enfrente hoje uma luta lembrando que o desfecho já foi decidido na cruz.',
      'Continue firme numa obra do Senhor que parecia não dar fruto.',
    ],
    estudo: {
      original: '«Vitória» é níkē (νίκη), de onde vem o nome da deusa grega da vitória — Paulo transfere o título para Deus. Em Romanos 8:37, «mais do que vencedores» é hypernikômen: vencer sobrando, vencer além da medida.',
      contexto: '1 Coríntios 15 é o grande capítulo da ressurreição, escrito a uma igreja onde alguns negavam a ressurreição dos mortos. A vitória celebrada não é otimismo: é consequência do túmulo vazio e garantia do futuro dos que creem.',
      perguntas: [
        'Você luta em busca da vitória ou a partir da vitória de Cristo?',
        'Que luta atual parece derrota, mas não pode separar você do amor de Deus?',
        'Que obra do Senhor você precisa continuar sem desanimar?',
      ],
    },
    imagem: imgDia26,
    alt: 'Túmulo de pedra aberto com luz dourada saindo e pano dobrado à entrada',
    legenda: 'Representação artística — a vitória dada por Deus em Cristo (1 Coríntios 15:57).',
  },
{
    id: 'dev-dia-27', numero: 27, tema: 'Oração', titulo: 'Orar sempre e não desfalecer',
    chave: { rotulo: 'Lucas 18:1', livro: 'luc', nome: 'Lucas', capitulo: 18, versiculo: 1 },
    leitura: [
      { rotulo: 'Lucas 18:1-8', livro: 'luc', nome: 'Lucas', capitulo: 18, versiculo: 1 },
      { rotulo: 'Salmo 141:1-2', livro: 'sal', nome: 'Salmos', capitulo: 141, versiculo: 1 },
      { rotulo: 'Tiago 5:16-18', livro: 'tia', nome: 'Tiago', capitulo: 5, versiculo: 16 },
    ],
    reflexao: [
      'Jesus contou a parábola da viúva insistente com o propósito declarado antes da história começar: mostrar que importa orar sempre e nunca desfalecer. A viúva não tinha dinheiro, influência nem defensor; tinha apenas uma causa justa e a recusa de desistir. A oração perseverante não é tentativa de vencer Deus pelo cansaço: é a fé que continua batendo porque sabe diante de quem está.',
      'Repare no contraste que Jesus constrói: se até um juiz injusto, que não temia a Deus nem respeitava homem algum, acabou fazendo justiça por causa da insistência, quanto mais o Pai, que é justo e ama os seus eleitos, ouvirá os que clamam a ele dia e noite. A demora de Deus nunca é indiferença. Quem ora sem desfalecer aprende, no caminho, que a resposta pode tardar aos nossos olhos sem jamais faltar.',
      'Davi pedia que a sua oração subisse como incenso diante de Deus, e Tiago lembra que Elias, homem sujeito às mesmas paixões que nós, orou e o céu respondeu. Oração não é privilégio de gente perfeita: é o lugar onde gente comum, com medo, cansaço e esperança misturados, fala com o Pai. Hoje, volte àquela oração que você quase abandonou e apresente-a de novo, sem pressa e sem vergonha.',
    ],
    oracao: 'Senhor, ensina-me a orar sempre e a não desfalecer. Recebe a minha oração como incenso diante de ti, fortalece a minha fé na espera e faz justiça naquilo que só tu podes resolver. Amém.',
    aplicacao: [
      'Retome hoje, em oração, um pedido antigo que você deixou de apresentar a Deus.',
      'Separe um horário fixo de oração e guarde-o como compromisso, mesmo que curto.',
      'Interceda pelo nome por uma pessoa que não pode retribuir o favor.',
    ],
    estudo: {
      original: '«Desfalecer» em Lucas 18:1 é enkakeîn (ἐγκακεῖν), perder o ânimo, afrouxar as mãos. «Oração» é proseuchḗ, palavra de devoção dirigida a Deus; em Tiago 5:16, «súplica» é déēsis, pedido nascido de uma necessidade concreta. A oração que muito pode é a do justo, não a do perfeito.',
      contexto: 'A parábola da viúva vem depois do ensino de Jesus sobre os dias do Filho do Homem, em Lucas 17: a perseverança na oração é a postura de quem espera a vindicação de Deus num mundo injusto. A viúva era, na lei, uma das pessoas que Israel tinha ordem expressa de proteger.',
      perguntas: [
        'Que oração você abandonou por cansaço, e não por resposta de Deus?',
        'Você ora como quem fala com um juiz relutante ou com um Pai justo?',
        'Quem precisa hoje da sua intercessão perseverante?',
      ],
    },
    imagem: imgDia27,
    alt: 'Viúva idosa orando de joelhos com lamparina acesa, rosto inteiro em luz dourada',
    legenda: 'Representação artística — a oração perseverante que não desfalece (Lucas 18:1).',
  },
  {
    id: 'dev-dia-28', numero: 28, tema: 'Justiça', titulo: 'Praticar a justiça e amar a misericórdia',
    chave: { rotulo: 'Miqueias 6:8', livro: 'miq', nome: 'Miqueias', capitulo: 6, versiculo: 8 },
    leitura: [
      { rotulo: 'Miqueias 6:6-8', livro: 'miq', nome: 'Miqueias', capitulo: 6, versiculo: 6 },
      { rotulo: 'Isaías 1:16-17', livro: 'isa', nome: 'Isaías', capitulo: 1, versiculo: 16 },
      { rotulo: 'Amós 5:21-24', livro: 'amo', nome: 'Amós', capitulo: 5, versiculo: 21 },
    ],
    reflexao: [
      'Miqueias resume numa só frase o que Deus pede: praticar a justiça, amar a misericórdia e andar humildemente com Deus. Repare que não é sentir pena de longe nem falar bonito sobre o bem: é praticar. A justiça bíblica aparece no peso honesto, no salário pago sem atraso, na palavra cumprida e na defesa de quem não tem voz para se defender.',
      'Isaías e Amós denunciam o mesmo escândalo: culto cheio e mãos vazias de justiça. Deus rejeita festa, cântico e oferta quando o órfão é esquecido e a viúva é explorada — e pede que o juízo corra como as águas e a justiça como ribeiro perene. Adoração que não desce para a rua, para a casa e para o trabalho ainda não entendeu o caráter do Deus que diz adorar.',
      'Mas a justiça de Deus nunca anda sozinha: ela ama a misericórdia e caminha com humildade. Quem pratica justiça sem misericórdia vira acusador frio; quem fala de misericórdia sem justiça deixa o mal intocado. Hoje, examine as suas relações mais próximas — família, trabalho, dinheiro, palavra dada — e corrija, com humildade, o ponto onde você sabe que não tem sido justo.',
    ],
    oracao: 'Senhor, tu me mostraste o que é bom. Dá-me coragem para praticar a justiça, coração para amar a misericórdia e humildade para andar contigo em cada decisão de hoje. Amém.',
    aplicacao: [
      'Corrija hoje uma injustiça concreta ao seu alcance: uma dívida, uma palavra, um salário, um perdão.',
      'Defenda ou ajude uma pessoa vulnerável que você conhece pelo nome.',
      'Examine um gasto ou negócio seu à luz da honestidade, sem desculpas.',
    ],
    estudo: {
      original: '«Justiça» em Miqueias 6:8 é mišpāṭ (מִשְׁפָּט), o direito posto em prática, decisão justa que restaura a ordem. «Misericórdia» é ḥesed, amor leal de aliança. Em Amós 5:24, «justiça» é ṣĕdāqâ, retidão que se traduz em relações certas com Deus e com o próximo.',
      contexto: 'Miqueias 6 é um processo de aliança: Deus chama o povo a juízo e relembra a saída do Egito antes de declarar o que pede. Amós pregou num tempo de prosperidade e culto movimentado no reino do norte, denunciando que a riqueza era construída sobre a exploração dos pobres.',
      perguntas: [
        'Onde a sua fé tem culto, mas ainda não tem prática de justiça?',
        'Quem, perto de você, sofre uma injustiça que você pode ajudar a corrigir?',
        'Sua busca por justiça tem andado junto com misericórdia e humildade?',
      ],
    },
    imagem: imgDia28,
    alt: 'Balança antiga de bronze sobre mesa de pedra com mãos partilhando pão em luz dourada',
    legenda: 'Representação artística — praticar a justiça e amar a misericórdia (Miqueias 6:8).',
  },
  {
    id: 'dev-dia-29', numero: 29, tema: 'Recomeço', titulo: 'Eis que faço uma coisa nova',
    chave: { rotulo: 'Isaías 43:19', livro: 'isa', nome: 'Isaías', capitulo: 43, versiculo: 19 },
    leitura: [
      { rotulo: 'Isaías 43:18-19', livro: 'isa', nome: 'Isaías', capitulo: 43, versiculo: 18 },
      { rotulo: 'Ezequiel 36:26-27', livro: 'eze', nome: 'Ezequiel', capitulo: 36, versiculo: 26 },
      { rotulo: 'João 21:15-19', livro: 'joa', nome: 'João', capitulo: 21, versiculo: 15 },
    ],
    reflexao: [
      'Deus falou a um povo exilado, que só sabia olhar para trás, uma palavra que atravessa os séculos: «não vos lembreis das coisas passadas; eis que faço uma coisa nova». Não é ordem de apagar a memória nem de fingir que nada aconteceu; é ordem de não deixar o passado ser o teto do futuro. Quem vive preso ao que foi — ao erro, à perda, ao tempo bom que não volta — não enxerga o caminho que Deus já está abrindo no deserto.',
      'Repare onde a coisa nova nasce: no deserto e no ermo, justamente no lugar sem saída e sem água. Deus não espera o cenário melhorar para começar; ele faz caminho e rios onde não havia nada. E por Ezequiel promete o recomeço por dentro: coração novo, espírito novo, coração de carne no lugar do coração de pedra. Recomeço verdadeiro não é só mudar de lugar: é receber um coração capaz de viver o novo.',
      'Pedro negou Jesus três vezes e achou que a sua história tinha acabado naquela noite. Depois da ressurreição, Jesus o procurou na praia, perguntou três vezes «tu me amas?» e o chamou de novo: «segue-me». O recomeço de Deus não humilha nem expõe; restaura e devolve missão. Hoje, aceite a coisa nova: confesse o passado, receba o coração novo e dê o primeiro passo do caminho que se abre.',
    ],
    oracao: 'Senhor, eu deixo diante de ti o que passou e recebo a coisa nova que tu fazes. Dá-me coração novo, abre caminho no meu deserto e ensina-me a seguir-te outra vez. Amém.',
    aplicacao: [
      'Nomeie o passado que tem prendido você e entregue-o a Deus em oração, sem voltar a ele hoje.',
      'Dê um passo concreto de recomeço: uma conversa, um pedido de perdão, um projeto retomado.',
      'Anote no Caderno um sinal, por menor que seja, do caminho novo que Deus está abrindo.',
    ],
    estudo: {
      original: '«Nova» em Isaías 43:19 é ḥādāš (חָדָשׁ), novo em qualidade, coisa que ainda não existia. «Caminho» é derek, estrada aberta para andar. Em Ezequiel 36:26, «coração de carne» contrasta com o coração de pedra: Deus troca a insensibilidade por vida que responde.',
      contexto: 'Isaías 43 consola Judá no exílio babilônico e anuncia um novo êxodo, maior que o primeiro: nem a maior libertação do passado limita o que Deus fará. João 21 acontece depois da ressurreição, à beira do mar da Galileia, onde Pedro tinha sido chamado pela primeira vez.',
      perguntas: [
        'Que coisa passada você tem usado como teto para o seu futuro?',
        'Onde está o seu deserto, e que caminho Deus pode estar abrindo nele?',
        'Você aceita ser restaurado e chamado de novo, como Pedro?',
      ],
    },
    imagem: imgDia29,
    alt: 'Broto verde nascendo em terra seca do deserto ao amanhecer, com ribeiro ao fundo',
    legenda: 'Representação artística — caminho no deserto e rios no ermo (Isaías 43:19).',
  },
  {
    id: 'dev-dia-30', numero: 30, tema: 'Eternidade', titulo: 'Ele pôs a eternidade no coração',
    chave: { rotulo: 'Eclesiastes 3:11', livro: 'ecl', nome: 'Eclesiastes', capitulo: 3, versiculo: 11 },
    leitura: [
      { rotulo: 'Eclesiastes 3:11', livro: 'ecl', nome: 'Eclesiastes', capitulo: 3, versiculo: 11 },
      { rotulo: 'Salmo 90:1-2', livro: 'sal', nome: 'Salmos', capitulo: 90, versiculo: 1 },
      { rotulo: 'Apocalipse 21:1-4', livro: 'apo', nome: 'Apocalipse', capitulo: 21, versiculo: 1 },
    ],
    reflexao: [
      'O Pregador de Eclesiastes percebeu o que todo coração humano confirma: Deus pôs a eternidade dentro de nós. É por isso que nenhuma conquista, por maior que seja, encerra a nossa fome; fomos feitos para mais do que os anos que cabem numa vida. O anseio por algo que não acabe não é defeito nem ilusão: é a assinatura do Criador na criatura.',
      'Moisés, no Salmo 90, contrasta a brevidade humana com o Deus que é de eternidade a eternidade e foi refúgio de geração em geração. Quem conhece o Deus eterno aprende a contar os dias com sabedoria: nem despreza o tempo curto que tem, nem vive como se este tempo fosse tudo. A eternidade não anula o hoje; dá peso e sentido a cada dia.',
      'E o fim da Bíblia mostra para onde esse anseio aponta: novo céu e nova terra, Deus habitando com os homens, toda lágrima enxugada, sem morte, sem pranto, sem dor. A eternidade cristã não é fuga do mundo, é o mundo curado. Hoje, viva o dia comum com os olhos no destino: trabalhe, ame e perdoe como quem sabe que a história termina em casa, com Deus.',
    ],
    oracao: 'Senhor, tu és de eternidade a eternidade e puseste a eternidade no meu coração. Ensina-me a contar os meus dias com sabedoria e a viver hoje à luz do novo céu e da nova terra. Amém.',
    aplicacao: [
      'Reflita: o que você tem buscado como se fosse eterno, sendo passageiro?',
      'Faça hoje um investimento eterno: ensine, perdoe, reconcilie-se ou sirva alguém.',
      'Leia Apocalipse 21:1-4 em voz alta e agradeça pelo destino que Deus preparou.',
    ],
    estudo: {
      original: '«Eternidade» em Eclesiastes 3:11 é ʿôlām (עוֹלָם), o tempo sem fim, além do alcance da vista. No Salmo 90:2, Deus é ʾēl ʿôlām, Deus eterno. Em Apocalipse 21, «novo» é kainós, novo em qualidade: não é o mundo jogado fora, é o mundo renovado.',
      contexto: 'Eclesiastes examina a vida «debaixo do sol» e conclui que o sentido não se fecha dentro do tempo. O Salmo 90 é oração de Moisés, que viu uma geração inteira morrer no deserto. Apocalipse 21 é a visão final de João, depois do juízo: a cidade que desce, e Deus com o seu povo.',
      perguntas: [
        'Que anseio do seu coração nenhuma conquista deste mundo conseguiu saciar?',
        'Você tem vivido como se este tempo fosse tudo, ou à luz da eternidade?',
        'Que decisão de hoje mudaria se você olhasse para o novo céu e a nova terra?',
      ],
    },
    imagem: imgDia30,
    alt: 'Cidade luminosa ao longe sobre horizonte dourado ao amanhecer, com rio claro',
    legenda: 'Representação artística — novo céu e nova terra, Deus com os homens (Apocalipse 21:1-3).',
  },
  {
    id: 'dev-dia-31', numero: 31, tema: 'Vida nova', titulo: 'Eis que tudo se fez novo',
    chave: { rotulo: '2 Coríntios 5:17', livro: '2co', nome: '2 Coríntios', capitulo: 5, versiculo: 17 },
    leitura: [
      { rotulo: '2 Coríntios 5:17-21', livro: '2co', nome: '2 Coríntios', capitulo: 5, versiculo: 17 },
      { rotulo: 'Romanos 6:3-4', livro: 'rom', nome: 'Romanos', capitulo: 6, versiculo: 3 },
      { rotulo: 'Gálatas 2:20', livro: 'gal', nome: 'Gálatas', capitulo: 2, versiculo: 20 },
    ],
    reflexao: [
      '«Se alguém está em Cristo, nova criatura é: as coisas velhas já passaram; eis que tudo se fez novo.» Paulo não fala de melhorar a vida antiga com esforço e boas intenções, mas de uma criação nova, obra do mesmo Deus que disse «haja luz». Vida nova não é a velha reformada: é outra vida, nascida da reconciliação que Deus fez em Cristo, sem imputar aos homens os seus pecados.',
      'Romanos 6 mostra o caminho dessa vida: sepultados com Cristo na morte, ressuscitados para andar em novidade de vida. Andar é verbo de todo dia: a vida nova se prova nas escolhas comuns — na palavra que não fere, no dinheiro honesto, no perdão rápido, na pureza guardada. Quem morreu para o pecado não precisa continuar obedecendo às ordens dele.',
      'E Gálatas 2:20 revela o segredo por dentro: «já não sou eu quem vive, mas Cristo vive em mim». A vida nova não é você tentando ser outra pessoa; é Cristo vivendo em você, pela fé no Filho de Deus, que o amou e se entregou por você. Hoje, viva a partir dessa verdade: deixe o velho no túmulo, receba a reconciliação e seja, onde estiver, embaixador dessa vida nova.',
    ],
    oracao: 'Senhor, obrigado pela vida nova em Cristo. As coisas velhas passaram: ensina-me a andar em novidade de vida, com Cristo vivendo em mim, hoje e todos os dias. Amém.',
    aplicacao: [
      'Identifique um hábito da vida velha e declare-o morto; substitua-o hoje por uma prática nova.',
      'Reconcilie-se com alguém, como embaixador da reconciliação de Cristo.',
      'Repita Gálatas 2:20 em voz alta ao acordar, durante esta semana.',
    ],
    estudo: {
      original: '«Nova criatura» em 2 Coríntios 5:17 é kainḕ ktísis (καινὴ κτίσις), nova criação — linguagem de Gênesis aplicada à pessoa em Cristo. Em Romanos 6:4, «novidade» é kainótēs, qualidade nova de vida. «Reconciliação» é katallagḗ, troca de inimizade por paz, iniciativa de Deus.',
      contexto: '2 Coríntios 5 é a defesa do ministério de Paulo e o coração do evangelho da reconciliação: Deus estava em Cristo reconciliando consigo o mundo. Romanos 6 responde ao abuso da graça — quem morreu para o pecado não vive mais nele. Gálatas 2 defende a justificação pela fé contra a confiança na lei.',
      perguntas: [
        'Que coisa velha você ainda carrega como se não tivesse passado?',
        'Sua vida diária mostra novidade de vida ou só boas intenções?',
        'O que muda hoje se Cristo vive em você, e não só ao seu lado?',
      ],
    },
    imagem: imgDia31,
    alt: 'Homem de braços abertos diante do nascer do sol sobre campo verde, rosto inteiro em luz dourada',
    legenda: 'Representação artística — nova criatura em Cristo, tudo se fez novo (2 Coríntios 5:17).',
  },
];


// Metadados leves das áreas preguiçosas: sumário e âncoras existem
// desde a abertura; o conteúdo só baixa ao se aproximar ou por destino.
const GUIADAS_META = [
  { id: 'dev-manha-spurgeon', titulo: 'Manhã: perseverai na oração' },
  { id: 'dev-noite-spurgeon', titulo: 'Noite: renovai as vossas forças' },
  { id: 'dev-oracao-moises', titulo: 'Moisés: interceder pelo povo' },
  { id: 'dev-oracao-ana', titulo: 'Ana: a oração que Deus ouve em silêncio' },
  { id: 'dev-oracao-salomao', titulo: 'Salomão: ouve do céu e perdoa' },
  { id: 'dev-oracao-daniel', titulo: 'Daniel: confissão e súplica no exílio' },
  { id: 'dev-oracao-neemias', titulo: 'Neemias: oração antes da reconstrução' },
  { id: 'dev-oracao-jesus', titulo: 'Jesus: assim orareis' },
  { id: 'dev-oracao-paulo', titulo: 'Paulo: de joelhos pela igreja' },
];
const PLANOS_LONGOS_META = [
  { id: 'dev-plano-salmos', nome: '30 dias nos Salmos' },
  { id: 'dev-plano-jesus', nome: '30 dias com Jesus' },
  { id: 'dev-plano-oracao', nome: '30 dias de oração' },
  { id: 'dev-plano-perseveranca', nome: '30 dias de perseverança' },
];
type AreasPreguicosas = typeof import('../devocional/devocionalGuiadasPlanos');

const PLANOS: { nome: string; descricao: string; dias: number[] }[] = [
  { nome: 'Sete manhãs com Deus', descricao: 'A semana completa, um dia de cada vez.', dias: [1, 2, 3, 4, 5, 6, 7] },
  { nome: 'Quando a ansiedade aperta', descricao: 'Trocar o círculo da preocupação pela paz.', dias: [3, 2, 7] },
  { nome: 'Recomeço e coração limpo', descricao: 'Para quem precisa começar de novo.', dias: [5, 1, 6] },
  { nome: 'Força para continuar', descricao: 'Para quem está cansado de esperar.', dias: [2, 4, 7] },
  { nome: 'Duas semanas com Deus', descricao: 'Os primeiros catorze dias, um de cada vez.', dias: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14] },
  { nome: 'Mês inteiro com Deus', descricao: 'Os 31 dias, um para cada dia do mês.', dias: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31] },
  { nome: 'Fé e coragem', descricao: 'Para atravessar o Jordão sem ver o fim.', dias: [8, 14, 2] },
  { nome: 'Família e trabalho', descricao: 'A casa e as mãos consagradas.', dias: [9, 10, 13] },
  { nome: 'Luto e esperança', descricao: 'Lágrimas com futuro.', dias: [11, 12, 7] },
  { nome: 'Sabedoria para decidir', descricao: 'Calma, conselho e Palavra antes do passo.', dias: [13, 2, 8] },
];

const ANCORAS_PLANOS = [...DIAS.map((d) => ({ id: d.id, rotulo: `Dia ${d.numero} · ${d.tema}` })), ...GUIADAS_META.map((g) => ({ id: g.id, rotulo: g.titulo }))];
const SECOES = [
  { id: 'dev-capa', titulo: 'Capa: hoje' },
  { id: 'dev-metodo', titulo: 'Método' },
  ...DIAS.map((d) => ({ id: d.id, titulo: `Dia ${d.numero}: ${d.tema} — ${d.titulo}` })),
  ...GUIADAS_META.map((g) => ({ id: g.id, titulo: g.titulo })),
  { id: 'dev-planos', titulo: 'Planos e temas' },
  ...PLANOS_LONGOS_META.map((p) => ({ id: p.id, titulo: p.nome })),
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
function diaDeHoje(agora = new Date()): number {
  // Dia do mês = dia do devocional (01 = Dia 1 ... 31 = Dia 31).
  // Mês curto usa até o último dia dele; no mês seguinte renova no Dia 1.
  return Math.min(agora.getDate(), DIAS.length);
}
function feitoNesteMes(dataIso: string | undefined, agora = new Date()): boolean {
  if (!dataIso) return false;
  const [ano, mes] = dataIso.split('-').map(Number);
  return ano === agora.getFullYear() && mes === agora.getMonth() + 1;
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
  const [areas, setAreas] = useState<AreasPreguicosas | null>(null);
  const sentinelaAreas = useRef<HTMLDivElement | null>(null);
  const carregandoAreas = useRef(false);
  const carregarAreas = useCallback(() => {
    if (carregandoAreas.current) return;
    carregandoAreas.current = true;
    import('../devocional/devocionalGuiadasPlanos').then(setAreas).catch(() => { carregandoAreas.current = false; });
  }, []);
  // Só o acionado carrega: aproximação da área, destino exato ou âncora.
  useEffect(() => {
    const ids = new Set([...GUIADAS_META.map((g) => g.id), ...PLANOS_LONGOS_META.map((pl) => pl.id)]);
    if ((initialDestino?.tipo === 'devocional' && initialDestino.ref && ids.has(initialDestino.ref.id)) || ids.has(window.location.hash.slice(1))) carregarAreas();
  }, [initialDestino, destinoRequestNonce, carregarAreas]);
  useEffect(() => {
    const alvo = sentinelaAreas.current;
    if (!alvo || areas) return;
    const observador = new IntersectionObserver((entradas) => { if (entradas.some((e) => e.isIntersecting)) carregarAreas(); }, { rootMargin: '800px 0px' });
    observador.observe(alvo);
    return () => observador.disconnect();
  }, [areas, carregarAreas]);
  // Depois de carregar, destino exato rola de novo (a altura mudou).
  useEffect(() => {
    if (!areas || initialDestino?.tipo !== 'devocional' || !initialDestino.ref) return;
    const alvo = document.getElementById(initialDestino.ref.id);
    if (alvo) { const t = window.setTimeout(() => alvo.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80); return () => window.clearTimeout(t); }
  }, [areas, initialDestino, destinoRequestNonce]);
  // Âncora no endereço (#dev-dia-30) rola à seção ao abrir; os links
  // internos abaixo não escrevem hash, para a âncora não vazar para
  // outra tela nem criar entrada de histórico sem profundidade.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!/^dev-(dia-\d+|capa|metodo|planos|progresso)$/.test(id)) return;
    const t = window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
    return () => window.clearTimeout(t);
  }, []);
  const irParaSecao = (evento: MouseEvent, id: string) => {
    evento.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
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
      if (feitoNesteMes(feitos[dia.id])) delete feitos[dia.id];
      else { const h = new Date(); feitos[dia.id] = `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, '0')}-${String(h.getDate()).padStart(2, '0')}`; }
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
  const totalFeitos = DIAS.filter((d) => feitoNesteMes(progresso.feitos[d.id])).length;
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
      <p className="text-center"><a href={`#${diaHoje.id}`} onClick={(e) => irParaSecao(e, diaHoje.id)} className="font-semibold text-[var(--dalet-gold-700)] underline decoration-dotted underline-offset-2">Fazer o de hoje ↓</a>{feitoNesteMes(progresso.feitos[diaHoje.id]) ? <span className="text-[var(--dalet-ink-muted)]"> · já feito ✓</span> : null}</p>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {DIAS.map((d) => <a key={d.id} href={`#${d.id}`} onClick={(e) => irParaSecao(e, d.id)} className="rounded-xl border border-[var(--dalet-border)] bg-white/40 p-4 text-center no-underline">
          <p className="text-xs font-semibold tracking-[0.14em] text-[var(--dalet-gold-700)]">DIA {d.numero}{d.numero === hoje ? ' · HOJE' : ''}{feitoNesteMes(progresso.feitos[d.id]) ? ' · ✓' : ''}</p>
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


    <div ref={sentinelaAreas} aria-hidden="true" />
    {areas ? areas.GUIADAS.map((g) => <Secao key={g.id} id={g.id} etiqueta={g.etiqueta} titulo={g.titulo}>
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
    </Secao>) : GUIADAS_META.map((g) => <Secao key={g.id} id={g.id} etiqueta="DEVOCIONAL" titulo={g.titulo}><p className="text-center text-sm text-[var(--dalet-ink-muted)]">Carregando…</p></Secao>)}

    <Secao id="dev-planos" etiqueta="PLANOS E TEMAS" titulo="Planos de leitura por tema">
      <p>Escolha o plano pelo seu momento e faça um dia de cada vez.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {PLANOS.map((plano) => <div key={plano.nome} className="rounded-xl border border-[var(--dalet-border)] bg-white/40 p-4">
          <p className="text-center font-dalet-display text-base text-[var(--dalet-olive-950)]">{plano.nome}</p>
          <p className="pt-1 text-center text-[13px] leading-relaxed text-[var(--dalet-ink-muted)]">{plano.descricao}</p>
          <p className="pt-2 text-center text-sm leading-loose">{plano.dias.map((numero, i) => { const d = DIAS[numero - 1]; return <span key={numero}>{i > 0 ? ' → ' : ''}<a href={`#${d.id}`} onClick={(e) => irParaSecao(e, d.id)} className="font-semibold text-[var(--dalet-gold-700)] underline decoration-dotted underline-offset-2">Dia {numero} · {d.tema}{feitoNesteMes(progresso.feitos[d.id]) ? ' ✓' : ''}</a></span>; })}</p>
        </div>)}
      </div>
    </Secao>


    {areas ? areas.PLANOS_LONGOS.map((plano) => { const passos = plano.passos.split(';'); const feitosPlano = passos.filter((_, i) => progresso.planos[`${plano.id}:${i + 1}`]).length; return <Secao key={plano.id} id={plano.id} etiqueta="PLANO LONGO · 30 DIAS" titulo={plano.nome}>
      <Figura src={plano.imagem} alt={plano.alt} legenda={plano.legenda} />
      <p>{plano.intro}</p>
      <p className="text-center font-semibold text-[var(--dalet-olive-950)]">{feitosPlano === 0 ? 'Comece pelo dia 1.' : feitosPlano === 30 ? 'Completo: 30 de 30. Glória a Deus!' : `${feitosPlano} de 30 dias feitos aqui.`}</p>
      {modo === 'estudo' ? <Aprofundamento estudo={plano.estudo} /> : null}
      <ol className="space-y-2">
        {passos.map((passo, i) => { const [titulo, livro, capituloS, versiculoS, foco, ancoraS] = passo.split('|'); const capitulo = Number(capituloS); const versiculo = Number(versiculoS); const ancora = Number(ancoraS); const feito = Boolean(progresso.planos[`${plano.id}:${i + 1}`]); const ligada = ANCORAS_PLANOS[ancora]; return <li key={i} className="flex flex-wrap items-baseline gap-x-2 rounded-xl border border-[var(--dalet-border)] bg-white/40 px-3 py-2">
          <span className="text-xs font-semibold tracking-[0.12em] text-[var(--dalet-gold-700)]">DIA {i + 1}</span>
          <span className="font-dalet-display text-[15px] text-[var(--dalet-olive-950)]">{titulo}</span>
          <Ref dados={{ rotulo: `${areas.NOMES_LIVROS[livro]} ${capitulo}:${versiculo}`, livro, nome: areas.NOMES_LIVROS[livro], capitulo, versiculo }} assunto={`${plano.nome}, dia ${i + 1}`} abrir={abrir} />
          <span className="text-[13px] text-[var(--dalet-ink-muted)]">{foco}</span>
          <a href={`#${ligada.id}`} onClick={(e) => irParaSecao(e, ligada.id)} className="text-[13px] font-semibold text-[var(--dalet-gold-700)] underline decoration-dotted underline-offset-2">Ligado: {ligada.rotulo}</a>
          <button type="button" onClick={() => alternarPasso(plano.id, i + 1)} aria-pressed={feito} aria-label={`Dia ${i + 1} de ${plano.nome}: marcar feito`} className="ml-auto cursor-pointer rounded-full border border-[var(--dalet-gold-700)] px-3 py-0.5 text-[13px] font-semibold text-[var(--dalet-gold-700)]">{feito ? '✓ Feito' : 'Marcar feito'}</button>
        </li>; })}
      </ol>
    </Secao>; }) : PLANOS_LONGOS_META.map((pl) => <Secao key={pl.id} id={pl.id} etiqueta="PLANO LONGO · 30 DIAS" titulo={pl.nome}><p className="text-center text-sm text-[var(--dalet-ink-muted)]">Carregando…</p></Secao>)}

    <Secao id="dev-progresso" etiqueta="MEU PROGRESSO" titulo="Seu progresso, neste aparelho">
      <p className="text-center">{totalFeitos === 0 ? 'Nenhum dia marcado. Comece pelo de hoje, na capa.' : totalFeitos === DIAS.length ? 'Mês completo: todos os dias feitos. No mês que vem, renova do Dia 1.' : `${totalFeitos} de ${DIAS.length} dias feitos. Continue.`}</p>
      <div className="flex flex-wrap justify-center gap-2">
        {DIAS.map((d) => <a key={d.id} href={`#${d.id}`} onClick={(e) => irParaSecao(e, d.id)} className="rounded-full border border-[var(--dalet-border)] bg-white/40 px-4 py-1.5 text-sm font-semibold text-[var(--dalet-olive-950)] no-underline">Dia {d.numero} · {d.tema}{feitoNesteMes(progresso.feitos[d.id]) ? ' ✓' : ''}</a>)}
      </div>
      <p>Progresso salvo só neste aparelho, igual ao fechar e reabrir, só mudando quando você marcar ou desmarcar. Guarde o que Deus falou no Caderno, tipo «devocional».</p>
    </Secao>
  </div>;
}
