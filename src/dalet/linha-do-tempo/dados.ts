/**
 * Base única da Linha do Tempo (piloto, lote 0 + piloto).
 *
 * Dados locais síncronos: a tela abre sem esperar rede — era essa a
 * espera, somada a layouts largos com rolagem horizontal, que fazia
 * a linha antiga parecer travada no celular.
 *
 * Honestidade: datas aproximadas levam "cerca de"; data debatida é
 * declarada; história da igreja leva selo de fonte histórica. Este
 * piloto resume onde a base ainda vai crescer — selo visível na tela.
 * Coordenadas das rotas reaproveitadas das já conferidas no Atlas
 * (OpenBible.info CC BY 4.0 e Pleiades CC BY 3.0), copiadas para cá
 * para a pasta ficar desacoplada; traçado esquemático entre paradas.
 */
import type {
  EraTempo,
  EventoTempo,
  ParadaRota,
  ReferenciaBiblica,
  RotaTempo,
} from './contracts';

export const SELO_PILOTO =
  'Piloto em expansão: resumo honesto onde a base ainda vai crescer, lote a lote.';

export const ERAS: EraTempo[] = [
  { id: 'criacao', ordem: 1, titulo: 'Criação e história primitiva', periodo: 'Gênesis 1–11', resumo: 'Criação, queda, genealogias, dilúvio e dispersão dos povos.', motivo: 'sol', cor: '#B7791F' },
  { id: 'patriarcas', ordem: 2, titulo: 'Patriarcas', periodo: 'cerca de 2000–1700 a.C.', resumo: 'Abraão, Isaque, Jacó e José: promessa, família e descida ao Egito.', motivo: 'tenda', cor: '#92400E' },
  { id: 'exodo', ordem: 3, titulo: 'Escravidão, Êxodo e deserto', periodo: 'data debatida', resumo: 'Opressão no Egito, Páscoa, Mar Vermelho, Sinai e os 40 anos.', motivo: 'mar', cor: '#7C3AED' },
  { id: 'conquista', ordem: 4, titulo: 'Conquista e tribos', periodo: 'Josué', resumo: 'Travessia do Jordão, campanhas e divisão da terra.', motivo: 'muralha', cor: '#0F766E' },
  { id: 'juizes', ordem: 5, titulo: 'Juízes', periodo: 'cerca de 1200–1050 a.C.', resumo: 'Ciclos de opressão e libertação, juiz por juiz.', motivo: 'espada', cor: '#9A3412' },
  { id: 'monarquia', ordem: 6, titulo: 'Monarquia unida', periodo: 'cerca de 1050–931 a.C.', resumo: 'Saul, Davi e Salomão; Jerusalém e o Templo.', motivo: 'coroa', cor: '#854D0E' },
  { id: 'reinos', ordem: 7, titulo: 'Reinos divididos', periodo: '931–722 a.C. e Judá até 586 a.C.', resumo: 'Israel ao norte e Judá ao sul, rei por rei, em faixas sincronizadas.', motivo: 'reinos', cor: '#7F1D1D' },
  { id: 'profetas', ordem: 8, titulo: 'Profetas', periodo: 'séculos VIII–V a.C.', resumo: 'Maiores e menores: onde estavam, sob qual rei e para quem falaram.', motivo: 'pergaminho', cor: '#5B21B6' },
  { id: 'exilio', ordem: 9, titulo: 'Exílio', periodo: '605–539 a.C.', resumo: 'Deportações uma a uma: quem foi, para onde, quem ficou.', motivo: 'correntes', cor: '#374151' },
  { id: 'retorno', ordem: 10, titulo: 'Retorno e Segundo Templo', periodo: '539–cerca de 400 a.C.', resumo: 'Ciro, Zorobabel, Ester, Esdras, Neemias e Malaquias.', motivo: 'templo', cor: '#166534' },
  { id: 'intertestamentario', ordem: 11, titulo: 'Entre os Testamentos', periodo: 'cerca de 400–4 a.C.', resumo: 'Alexandre, selêucidas, macabeus, asmoneus, Herodes e Roma.', motivo: 'colunas', cor: '#155E75' },
  { id: 'jesus', ordem: 12, titulo: 'Jesus', periodo: 'cerca de 6 a.C.–30 d.C.', resumo: 'Nascimento, ministério, última semana, cruz e ressurreição.', motivo: 'estrela', cor: '#0E7490' },
  { id: 'atos', ordem: 13, titulo: 'Igreja em Atos', periodo: 'cerca de 30–70 d.C.', resumo: 'Pentecostes, perseguição, concílio e as viagens de Paulo.', motivo: 'chama', cor: '#C2410C' },
  { id: 'igreja-antiga', ordem: 14, titulo: 'Igreja depois dos apóstolos', periodo: 'séculos I–V', resumo: 'Pais da igreja, perseguições, Constantino e concílios.', motivo: 'peixe', cor: '#6D28D9', fonteHistorica: true },
  { id: 'idade-media', ordem: 15, titulo: 'Idade Média', periodo: 'séculos V–XV', resumo: 'Expansão, cisma de 1054, cruzadas e pré-reformadores.', motivo: 'torre', cor: '#57534E', fonteHistorica: true },
  { id: 'reforma', ordem: 16, titulo: 'Reforma', periodo: '1517–século XVII', resumo: 'Lutero, Zuínglio, Calvino, anabatistas e a Bíblia impressa.', motivo: 'livro', cor: '#991B1B', fonteHistorica: true },
  { id: 'igreja-hoje', ordem: 17, titulo: 'Da Reforma até hoje', periodo: 'século XVII–hoje', resumo: 'Avivamentos, missões, Brasil, pentecostalismo e a igreja hoje.', motivo: 'globo', cor: '#065F46', fonteHistorica: true },
];

const ref = (
  bookId: string,
  bookName: string,
  chapter: number,
  verse: number,
  rotulo: string,
): ReferenciaBiblica => ({ bookId, bookName, chapter, verse, rotulo });

type EventoParcial = Partial<EventoTempo> &
  Pick<EventoTempo, 'id' | 'eraId' | 'titulo' | 'data' | 'certeza' | 'anoOrdem' | 'resumo' | 'detalhe'>;

const ev = (e: EventoParcial): EventoTempo => ({
  pessoas: [],
  lugares: [],
  referencias: [],
  ...e,
});

export const EVENTOS: EventoTempo[] = [
  // 1 · Criação e história primitiva
  ev({ id: 'criacao', eraId: 'criacao', titulo: 'Criação', data: 'sem datação histórica', certeza: 'sem-datacao', anoOrdem: -10000, resumo: 'Deus cria céus, terra e o ser humano à sua imagem.', detalhe: 'O relato abre a Bíblia sem data de calendário; somas genealógicas literais variam conforme o texto-base (massorético, samaritano, Septuaginta), por isso a linha não finge um ano exato.', pessoas: ['Adão', 'Eva'], referencias: [ref('gen', 'Gênesis', 1, 1, 'Gn 1:1'), ref('gen', 'Gênesis', 1, 27, 'Gn 1:27')] }),
  ev({ id: 'queda', eraId: 'criacao', titulo: 'Queda e primeira promessa', data: 'sem datação histórica', certeza: 'sem-datacao', anoOrdem: -9990, resumo: 'Desobediência no jardim, expulsão e a promessa do descendente.', detalhe: 'Gênesis 3:15 é lido na tradição cristã como primeira promessa do Salvador; o texto também registra Caim e Abel e o início da violência.', pessoas: ['Adão', 'Eva', 'Caim', 'Abel'], referencias: [ref('gen', 'Gênesis', 3, 15, 'Gn 3:15')], profecia: 'Descendente da mulher ferirá a cabeça da serpente (Gn 3:15) — cumprimento lido em Cristo; interpretações declaradas.' }),
  ev({ id: 'diluvio', eraId: 'criacao', titulo: 'Dilúvio e aliança com Noé', data: 'sem datação histórica', certeza: 'sem-datacao', anoOrdem: -9000, resumo: 'Juízo pelas águas, arca, aliança e arco-íris.', detalhe: 'Sem consenso arqueológico de data; paralelos mesopotâmicos antigos são estudados e declarados, sem transformar o relato em data de calendário.', pessoas: ['Noé', 'Sem', 'Cam', 'Jafé'], referencias: [ref('gen', 'Gênesis', 6, 14, 'Gn 6:14'), ref('gen', 'Gênesis', 9, 13, 'Gn 9:13')] }),
  ev({ id: 'babel', eraId: 'criacao', titulo: 'Torre de Babel e dispersão', data: 'sem datação histórica', certeza: 'sem-datacao', anoOrdem: -8500, resumo: 'Confusão das línguas e dispersão dos povos; tabela das nações.', detalhe: 'Gênesis 10 lista os povos conhecidos do mundo antigo; Gênesis 11 conta Babel e a genealogia até Terá, pai de Abraão.', pessoas: ['Ninrode', 'Terá'], lugares: [{ nome: 'Babilônia', lat: 32.54, lon: 44.42 }], referencias: [ref('gen', 'Gênesis', 11, 9, 'Gn 11:9')] }),

  // 2 · Patriarcas
  ev({ id: 'chamado-abraao', eraId: 'patriarcas', titulo: 'Chamado de Abraão', data: 'cerca de 2000 a.C.', certeza: 'cerca-de', anoOrdem: -2000, resumo: 'De Ur e Harã para Canaã, com a promessa de terra, descendência e bênção.', detalhe: 'A data depende da conta dos 430 anos (Êx 12:40; Gl 3:17) e varia cerca de dois séculos entre propostas; a rota no mapa é esquemática entre as paradas do relato.', pessoas: ['Abraão', 'Sara', 'Ló'], lugares: [{ nome: 'Harã', lat: 36.8639, lon: 39.0311 }, { nome: 'Siquém', lat: 32.2139, lon: 35.2817 }], referencias: [ref('gen', 'Gênesis', 12, 1, 'Gn 12:1')], profecia: 'Em ti serão benditas todas as famílias da terra (Gn 12:3).', rotaId: 'abraao' }),
  ev({ id: 'isaque-alianca', eraId: 'patriarcas', titulo: 'Isaque e a renovação da aliança', data: 'cerca de 1900 a.C.', certeza: 'cerca-de', anoOrdem: -1900, resumo: 'Nascimento do filho da promessa e aliança renovada com Isaque.', detalhe: 'O episódio de Moriá (Gn 22) e o casamento com Rebeca ligam a promessa à geração seguinte; lugares do sul de Canaã, como Berseba e Hebrom.', pessoas: ['Isaque', 'Rebeca', 'Abraão'], lugares: [{ nome: 'Hebrom', lat: 31.5326, lon: 35.0998 }, { nome: 'Berseba', lat: 31.2457, lon: 34.8408 }], referencias: [ref('gen', 'Gênesis', 22, 2, 'Gn 22:2'), ref('gen', 'Gênesis', 26, 3, 'Gn 26:3')] }),
  ev({ id: 'jaco-israel', eraId: 'patriarcas', titulo: 'Jacó, os doze filhos e o nome Israel', data: 'cerca de 1850 a.C.', certeza: 'cerca-de', anoOrdem: -1850, resumo: 'Betel, Harã, Peniel e os doze filhos que formam as tribos.', detalhe: 'Fuga de Esaú, anos com Labão, luta no Jaboque e reconciliação; Siquém e Betel voltam a aparecer em toda a história de Israel.', pessoas: ['Jacó', 'Raquel', 'Lia', 'Esaú'], lugares: [{ nome: 'Betel', lat: 31.93, lon: 35.22 }], referencias: [ref('gen', 'Gênesis', 28, 12, 'Gn 28:12'), ref('gen', 'Gênesis', 32, 28, 'Gn 32:28')] }),
  ev({ id: 'jose-egito', eraId: 'patriarcas', titulo: 'José no Egito e a descida da família', data: 'cerca de 1800–1700 a.C.', certeza: 'cerca-de', anoOrdem: -1750, resumo: 'Vendido pelos irmãos, José governa no Egito e salva a família da fome.', detalhe: 'A família se estabelece em Gósen; o pano de fundo egípcio exato é debatido e declarado, sem faraó nomeado no texto.', pessoas: ['José', 'Judá', 'Benjamim'], lugares: [{ nome: 'Gósen (Delta do Nilo)', lat: 30.8, lon: 31.83 }], referencias: [ref('gen', 'Gênesis', 45, 5, 'Gn 45:5'), ref('gen', 'Gênesis', 50, 20, 'Gn 50:20')], simultaneo: 'Egito do Reino Médio / período hicsos, conforme a proposta cronológica.' }),

  // 3 · Êxodo
  ev({ id: 'opressao-moises', eraId: 'exodo', titulo: 'Opressão no Egito e nascimento de Moisés', data: 'data debatida', certeza: 'debatida', anoOrdem: -1400, resumo: 'Escravidão, infanticídio decretado e Moisés salvo das águas.', detalhe: 'Data alta (cerca de 1446 a.C. para o Êxodo, por 1Rs 6:1 literal) e data baixa (século XIII a.C., por Pi-Ramessés) são apresentadas lado a lado, sem esconder o debate.', pessoas: ['Moisés', 'Arão', 'Miriã'], referencias: [ref('exo', 'Êxodo', 1, 11, 'Êx 1:11'), ref('exo', 'Êxodo', 2, 10, 'Êx 2:10')] }),
  ev({ id: 'pragas-pascoa', eraId: 'exodo', titulo: 'Pragas e Páscoa', data: 'data debatida', certeza: 'debatida', anoOrdem: -1390, resumo: 'Dez pragas, cordeiro pascal e saída na noite da Páscoa.', detalhe: 'O confronto com o faraó e a instituição da Páscoa como memorial permanente da libertação.', pessoas: ['Moisés', 'Arão'], lugares: [{ nome: 'Ramessés (Delta)', lat: 30.8, lon: 31.83 }], referencias: [ref('exo', 'Êxodo', 12, 13, 'Êx 12:13')], rotaId: 'exodo' }),
  ev({ id: 'mar-vermelho', eraId: 'exodo', titulo: 'Travessia do Mar Vermelho', data: 'data debatida', certeza: 'debatida', anoOrdem: -1389, resumo: 'O mar se abre, Israel atravessa e o exército egípcio é destruído.', detalhe: 'Local exato da travessia é debatido; a rota do mapa é a tradicional, declarada como tal.', pessoas: ['Moisés', 'Miriã'], referencias: [ref('exo', 'Êxodo', 14, 21, 'Êx 14:21')], guerra: 'Perseguição do exército egípcio (carros de guerra) encerrada no mar, segundo o relato.', rotaId: 'exodo' }),
  ev({ id: 'sinai-lei', eraId: 'exodo', titulo: 'Aliança e Lei no Sinai', data: 'data debatida', certeza: 'debatida', anoOrdem: -1388, resumo: 'Dez Mandamentos, aliança e o bezerro de ouro.', detalhe: 'A identificação do monte com o Jebel Musa é tradicional; o texto concentra lei, culto e formação do povo.', pessoas: ['Moisés', 'Arão', 'Josué'], lugares: [{ nome: 'Monte Sinai (tradição: Jebel Musa)', lat: 28.5392, lon: 33.975 }], referencias: [ref('exo', 'Êxodo', 20, 1, 'Êx 20:1')], rotaId: 'exodo' }),
  ev({ id: 'tabernaculo', eraId: 'exodo', titulo: 'Tabernáculo erguido', data: 'data debatida', certeza: 'debatida', anoOrdem: -1387, resumo: 'Santuário móvel no centro do acampamento; glória enche a tenda.', detalhe: 'Sacerdócio de Arão, sacrifícios e festas organizam a vida do povo no deserto.', pessoas: ['Arão', 'Bezalel'], referencias: [ref('exo', 'Êxodo', 40, 34, 'Êx 40:34')] }),
  ev({ id: 'espias-deserto', eraId: 'exodo', titulo: 'Espias, rebelião e os 40 anos', data: 'data debatida', certeza: 'debatida', anoOrdem: -1380, resumo: 'Relato dos espias em Cades; a geração do deserto não entra.', detalhe: 'Coré, serpentes, Balaão e as estações do deserto (Nm 33) formam o caminho até as planícies de Moabe.', pessoas: ['Josué', 'Calebe', 'Balaão'], lugares: [{ nome: 'Cades-Barneia', lat: 30.648, lon: 34.421 }], referencias: [ref('num', 'Números', 13, 30, 'Nm 13:30'), ref('num', 'Números', 33, 1, 'Nm 33:1')], rotaId: 'exodo' }),
  ev({ id: 'morte-moises', eraId: 'exodo', titulo: 'Morte de Moisés no Nebo', data: 'data debatida', certeza: 'debatida', anoOrdem: -1350, resumo: 'Deuteronômio, bênção das tribos e Josué assume a liderança.', detalhe: 'Do monte Nebo Moisés contempla a terra; o túmulo não é conhecido, segundo o próprio texto.', pessoas: ['Moisés', 'Josué'], lugares: [{ nome: 'Monte Nebo', lat: 31.7683, lon: 35.7253 }], referencias: [ref('deu', 'Deuteronômio', 34, 5, 'Dt 34:5')], rotaId: 'exodo' }),

  // 4 · Conquista
  ev({ id: 'jordao-jerico', eraId: 'conquista', titulo: 'Travessia do Jordão e Jericó', data: 'data debatida', certeza: 'debatida', anoOrdem: -1349, resumo: 'Arca à frente, águas param, Jericó cai.', detalhe: 'A arqueologia de Jericó é debatida quanto à data; o relato e o debate são declarados separadamente.', pessoas: ['Josué', 'Raabe'], lugares: [{ nome: 'Jericó', lat: 31.8711, lon: 35.4444 }], referencias: [ref('jos', 'Josué', 3, 17, 'Js 3:17'), ref('jos', 'Josué', 6, 20, 'Js 6:20')], guerra: 'Cerco de Jericó (Js 6), primeira cidade da conquista segundo o relato.', rotaId: 'exodo' }),
  ev({ id: 'campanhas-josue', eraId: 'conquista', titulo: 'Campanhas do sul e do norte', data: 'data debatida', certeza: 'debatida', anoOrdem: -1340, resumo: 'Ai, Gibeão, coalizões do sul e do norte derrotadas.', detalhe: 'Batalhas em sequência no relato de Josué 7–12; o mapa animado das campanhas entra nos próximos lotes.', pessoas: ['Josué'], lugares: [{ nome: 'Gibeão', lat: 31.85, lon: 35.18 }, { nome: 'Hazor', lat: 33.02, lon: 35.57 }], referencias: [ref('jos', 'Josué', 10, 12, 'Js 10:12')], guerra: 'Campanhas de Josué contra coalizões cananeias (Js 10–12).' }),
  ev({ id: 'divisao-terra', eraId: 'conquista', titulo: 'Divisão da terra entre as tribos', data: 'data debatida', certeza: 'debatida', anoOrdem: -1330, resumo: 'Sorteio das heranças, cidades de refúgio e renovação da aliança em Siquém.', detalhe: 'O livro de Josué fecha com a aliança em Siquém; Juízes mostra que a posse foi parcial e disputada.', pessoas: ['Josué', 'Eleazar'], lugares: [{ nome: 'Siquém', lat: 32.2139, lon: 35.2817 }], referencias: [ref('jos', 'Josué', 24, 15, 'Js 24:15')] }),

  // 5 · Juízes (todos nomeados)
  ev({ id: 'juiz-otniel', eraId: 'juizes', titulo: 'Otniel liberta Israel', data: 'cerca de 1200 a.C.', certeza: 'cerca-de', anoOrdem: -1200, resumo: 'Primeiro juiz: vitória sobre Cusã-Risataim da Mesopotâmia; 40 anos de paz.', detalhe: 'Sobrinho de Calebe; o ciclo opressão–clamor–libertação–paz se repete no livro inteiro.', pessoas: ['Otniel', 'Acsa'], referencias: [ref('jui', 'Juízes', 3, 9, 'Jz 3:9')], guerra: 'Guerra contra Cusã-Risataim (Jz 3:10).' }),
  ev({ id: 'juiz-eude', eraId: 'juizes', titulo: 'Eúde e Sangar', data: 'cerca de 1170 a.C.', certeza: 'cerca-de', anoOrdem: -1170, resumo: 'Eúde mata Eglom de Moabe; Sangar fere filisteus com aguilhão de bois.', detalhe: 'Oitenta anos de paz após Eúde, segundo o texto; atuação regional, não nacional simultânea.', pessoas: ['Eúde', 'Sangar', 'Eglom'], referencias: [ref('jui', 'Juízes', 3, 15, 'Jz 3:15'), ref('jui', 'Juízes', 3, 31, 'Jz 3:31')], guerra: 'Libertação do jugo moabita e vitória sobre os filisteus (Jz 3).' }),
  ev({ id: 'juiz-debora', eraId: 'juizes', titulo: 'Débora e Baraque', data: 'cerca de 1125 a.C.', certeza: 'cerca-de', anoOrdem: -1125, resumo: 'Profetisa e juíza; vitória sobre Sísera junto ao Quisom.', detalhe: 'O cântico de Débora (Jz 5) é dos textos mais antigos da Bíblia; Jael mata Sísera na tenda.', pessoas: ['Débora', 'Baraque', 'Jael', 'Sísera'], lugares: [{ nome: 'Monte Tabor', lat: 32.69, lon: 35.39 }], referencias: [ref('jui', 'Juízes', 4, 4, 'Jz 4:4'), ref('jui', 'Juízes', 5, 1, 'Jz 5:1')], guerra: 'Batalha do Quisom contra os carros de Jabim de Hazor (Jz 4–5).' }),
  ev({ id: 'juiz-gideao', eraId: 'juizes', titulo: 'Gideão e os 300', data: 'cerca de 1100 a.C.', certeza: 'cerca-de', anoOrdem: -1100, resumo: 'Vitória noturna sobre midianitas com 300 homens, trombetas e cântaros.', detalhe: 'Recusa a realeza, mas faz um éfode que vira tropeço; 40 anos de paz segundo o texto.', pessoas: ['Gideão'], lugares: [{ nome: 'Ofra', lat: 32.62, lon: 35.32 }], referencias: [ref('jui', 'Juízes', 7, 7, 'Jz 7:7')], guerra: 'Guerra contra Midiã, Amaleque e povos do oriente (Jz 6–8).' }),
  ev({ id: 'juiz-abimeleque', eraId: 'juizes', titulo: 'Abimeleque, o rei que não devia ser', data: 'cerca de 1070 a.C.', certeza: 'cerca-de', anoOrdem: -1070, resumo: 'Filho de Gideão mata os irmãos, reina em Siquém e morre em Tebes.', detalhe: 'A fábula de Jotão denuncia a ambição; três anos de governo violento.', pessoas: ['Abimeleque', 'Jotão'], lugares: [{ nome: 'Siquém', lat: 32.2139, lon: 35.2817 }], referencias: [ref('jui', 'Juízes', 9, 6, 'Jz 9:6')], guerra: 'Guerra civil em Siquém e cerco de Tebes (Jz 9).' }),
  ev({ id: 'juizes-menores', eraId: 'juizes', titulo: 'Tola, Jair, Ibsã, Elom e Abdom', data: 'cerca de 1060–1050 a.C.', certeza: 'cerca-de', anoOrdem: -1055, resumo: 'Juízes menores com atuação regional e famílias numerosas.', detalhe: 'Tola (23 anos), Jair de Gileade (22), Ibsã de Belém (7), Elom zebulonita (10) e Abdom (8): o texto dá poucos detalhes, e a linha declara isso sem inventar.', pessoas: ['Tola', 'Jair', 'Ibsã', 'Elom', 'Abdom'], referencias: [ref('jui', 'Juízes', 10, 1, 'Jz 10:1'), ref('jui', 'Juízes', 12, 8, 'Jz 12:8')] }),
  ev({ id: 'juiz-jefte', eraId: 'juizes', titulo: 'Jefté e o voto', data: 'cerca de 1060 a.C.', certeza: 'cerca-de', anoOrdem: -1060, resumo: 'Gileadita expulso vence os amonitas; o voto precipitado marca a história.', detalhe: 'A carta de Jefté cita 300 anos de posse da Transjordânia (Jz 11:26), peça central dos debates de cronologia.', pessoas: ['Jefté'], referencias: [ref('jui', 'Juízes', 11, 30, 'Jz 11:30')], guerra: 'Guerra contra Amom e conflito com Efraim (Jz 11–12).' }),
  ev({ id: 'juiz-sansao', eraId: 'juizes', titulo: 'Sansão contra os filisteus', data: 'cerca de 1050 a.C.', certeza: 'cerca-de', anoOrdem: -1050, resumo: 'Nazireu de força extraordinária; morre derrubando o templo de Dagom.', detalhe: 'Vinte anos julgando Israel sob pressão filisteia no sudoeste; Dalila e a perda do cabelo fecham o ciclo.', pessoas: ['Sansão', 'Dalila'], lugares: [{ nome: 'Gaza', lat: 31.5, lon: 34.47 }], referencias: [ref('jui', 'Juízes', 16, 30, 'Jz 16:30')], guerra: 'Conflitos pessoais e tribais contra os filisteus (Jz 14–16).' }),
  ev({ id: 'eli-samuel', eraId: 'juizes', titulo: 'Eli, Samuel e a arca capturada', data: 'cerca de 1050 a.C.', certeza: 'cerca-de', anoOrdem: -1045, resumo: 'Filisteus capturam a arca; Samuel surge como profeta e juiz.', detalhe: 'A transição para a monarquia começa: o povo pede um rei como as nações.', pessoas: ['Eli', 'Samuel', 'Ana'], lugares: [{ nome: 'Siló', lat: 32.06, lon: 35.29 }], referencias: [ref('1sa', '1 Samuel', 4, 11, '1Sm 4:11'), ref('1sa', '1 Samuel', 7, 15, '1Sm 7:15')], guerra: 'Batalha de Afeca e captura da arca pelos filisteus (1Sm 4).' }),

  // 6 · Monarquia unida
  ev({ id: 'saul-rei', eraId: 'monarquia', titulo: 'Saul, primeiro rei', data: 'cerca de 1050–1010 a.C.', certeza: 'cerca-de', anoOrdem: -1050, resumo: 'Ungido por Samuel, vence amonitas e filisteus, mas é rejeitado.', detalhe: 'A duração do reinado é debatida (1Sm 13:1 tem problema textual; At 13:21 fala em 40 anos).', pessoas: ['Saul', 'Samuel', 'Jônatas'], referencias: [ref('1sa', '1 Samuel', 10, 1, '1Sm 10:1')], guerra: 'Guerras contra amonitas, filisteus e amalequitas; morte no Gilboa (1Sm 31).' }),
  ev({ id: 'davi-rei', eraId: 'monarquia', titulo: 'Davi rei em Hebrom e Jerusalém', data: 'cerca de 1010–970 a.C.', certeza: 'cerca-de', anoOrdem: -1010, resumo: 'Unifica as tribos, toma Jerusalém e traz a arca.', detalhe: 'Quarenta anos de reinado segundo o texto; aliança davídica promete casa e trono permanentes.', pessoas: ['Davi', 'Natã', 'Bate-Seba'], lugares: [{ nome: 'Jerusalém', lat: 31.7767, lon: 35.2345 }], referencias: [ref('2sa', '2 Samuel', 5, 7, '2Sm 5:7'), ref('2sa', '2 Samuel', 7, 16, '2Sm 7:16')], profecia: 'Aliança com Davi: trono estabelecido para sempre (2Sm 7) — leitura messiânica declarada.' }),
  ev({ id: 'salomao-templo', eraId: 'monarquia', titulo: 'Salomão constrói o Templo', data: 'cerca de 966–959 a.C.', certeza: 'cerca-de', anoOrdem: -966, resumo: 'Sabedoria, riqueza e o Templo dedicado em Jerusalém.', detalhe: 'O 4º ano de Salomão ancora 1 Reis 6:1; escala monumental da época é debatida na arqueologia e declarada.', pessoas: ['Salomão', 'Hirão de Tiro'], lugares: [{ nome: 'Jerusalém', lat: 31.7767, lon: 35.2345 }], referencias: [ref('1re', '1 Reis', 6, 1, '1Rs 6:1'), ref('1re', '1 Reis', 8, 63, '1Rs 8:63')], simultaneo: 'Tiro de Hirão como parceiro comercial e fornecedor de cedro.' }),
  ev({ id: 'salomao-queda', eraId: 'monarquia', titulo: 'Declínio de Salomão', data: 'cerca de 931 a.C.', certeza: 'cerca-de', anoOrdem: -931, resumo: 'Idolatria, trabalho forçado e o anúncio da divisão do reino.', detalhe: 'Aías profetiza a Jeroboão; à morte de Salomão, Roboão perde o norte.', pessoas: ['Salomão', 'Jeroboão', 'Aías'], referencias: [ref('1re', '1 Reis', 11, 31, '1Rs 11:31')], profecia: 'Aías rasga a capa em doze pedaços: dez tribos a Jeroboão (1Rs 11).' }),

  // 7 · Reinos divididos (todos os reis nomeados no detalhe)
  ev({ id: 'divisao-reinos', eraId: 'reinos', titulo: 'Divisão: Israel e Judá', data: 'cerca de 931 a.C.', certeza: 'cerca-de', anoOrdem: -931, resumo: 'Roboão perde as dez tribos; Jeroboão funda o reino do Norte.', detalhe: 'Norte (19 reis): Jeroboão I, Nadabe, Baasa, Elá, Zinri, Onri, Acabe, Acazias, Jorão, Jeú, Jeoacaz, Jeoás, Jeroboão II, Zacarias, Salum, Menaém, Pecaías, Peca e Oseias. Sul (20, com Atalia): Roboão, Abias, Asa, Josafá, Jeorão, Acazias, Atalia, Joás, Amazias, Uzias, Jotão, Acaz, Ezequias, Manassés, Amom, Josias, Jeoacaz, Jeoiaquim, Joaquim e Zedequias. Cada reinado ganha ficha própria nos próximos lotes.', pessoas: ['Roboão', 'Jeroboão I'], lugares: [{ nome: 'Siquém', lat: 32.2139, lon: 35.2817 }, { nome: 'Jerusalém', lat: 31.7767, lon: 35.2345 }], referencias: [ref('1re', '1 Reis', 12, 16, '1Rs 12:16')] }),
  ev({ id: 'sisaque-invade', eraId: 'reinos', titulo: 'Sisaque invade Judá', data: 'cerca de 925 a.C.', certeza: 'cerca-de', anoOrdem: -925, resumo: 'Faraó Sisaque (Sheshonq I) saqueia o Templo e o palácio.', detalhe: 'Âncora cronológica clássica: a campanha é registrada também em Karnak, no Egito.', pessoas: ['Roboão', 'Sisaque'], referencias: [ref('1re', '1 Reis', 14, 25, '1Rs 14:25')], guerra: 'Campanha egípcia contra Judá e Israel (1Rs 14; inscrição de Karnak).', simultaneo: 'Egito da 22ª dinastia sob Sheshonq I.' }),
  ev({ id: 'acabe-elias', eraId: 'reinos', titulo: 'Acabe, Jezabel e Elias', data: 'cerca de 874–853 a.C.', certeza: 'cerca-de', anoOrdem: -860, resumo: 'Culto a Baal no Norte, Carmelo e a vinha de Nabote.', detalhe: 'Acabe aparece também em anais assírios na batalha de Carcar (853 a.C.), âncora firme da cronologia.', pessoas: ['Acabe', 'Jezabel', 'Elias'], lugares: [{ nome: 'Samaria', lat: 32.28, lon: 35.19 }, { nome: 'Monte Carmelo', lat: 32.73, lon: 35.05 }], referencias: [ref('1re', '1 Reis', 18, 38, '1Rs 18:38')], guerra: 'Guerras contra a Síria de Ben-Hadade; Carcar contra a Assíria (853 a.C.).', simultaneo: 'Assíria de Salmaneser III em expansão.' }),
  ev({ id: 'jehu-revolta', eraId: 'reinos', titulo: 'Jeú extermina a casa de Acabe', data: 'cerca de 841 a.C.', certeza: 'cerca-de', anoOrdem: -841, resumo: 'Revolta ungida por Eliseu; tributo a Salmaneser III.', detalhe: 'O Obelisco Negro registra o tributo de Jeú — imagem e data conferidas fora da Bíblia.', pessoas: ['Jeú', 'Eliseu', 'Atalia'], referencias: [ref('2re', '2 Reis', 9, 6, '2Rs 9:6')], guerra: 'Golpe de Jeú e massacre da casa de Acabe e dos profetas de Baal (2Rs 9–10).' }),
  ev({ id: 'queda-samaria', eraId: 'reinos', titulo: 'Queda de Samaria e fim do Norte', data: '722 a.C.', certeza: 'firme', anoOrdem: -722, resumo: 'Assíria conquista Samaria e deporta Israel.', detalhe: 'Após três anos de cerco; populações deportadas e estrangeiros assentados na terra (2Rs 17).', pessoas: ['Oseias', 'Sargão II'], lugares: [{ nome: 'Samaria', lat: 32.28, lon: 35.19 }], referencias: [ref('2re', '2 Reis', 17, 6, '2Rs 17:6')], guerra: 'Cerco assírio de Samaria (725–722 a.C.).', simultaneo: 'Judá de Ezequias observa o vizinho cair.' }),
  ev({ id: 'ezequias-senaqueribe', eraId: 'reinos', titulo: 'Ezequias, Isaías e Senaqueribe', data: '701 a.C.', certeza: 'firme', anoOrdem: -701, resumo: 'Assíria cerca Jerusalém; a cidade é poupada e o túnel de Siloé garante água.', detalhe: 'Anais de Senaqueribe e o Prisma de Taylor confirmam a campanha; a libertação é contada em 2 Reis 19 e Isaías 37.', pessoas: ['Ezequias', 'Isaías', 'Senaqueribe'], lugares: [{ nome: 'Jerusalém', lat: 31.7767, lon: 35.2345 }, { nome: 'Laquis', lat: 31.57, lon: 34.85 }], referencias: [ref('2re', '2 Reis', 19, 35, '2Rs 19:35')], guerra: 'Campanha de Senaqueribe contra Judá; queda de Laquis (701 a.C.).' }),
  ev({ id: 'josias-reforma', eraId: 'reinos', titulo: 'Josias e o livro encontrado', data: 'cerca de 622 a.C.', certeza: 'cerca-de', anoOrdem: -622, resumo: 'Reforma, Páscoa e o livro da Lei achado no Templo.', detalhe: 'Josias morre em Megido diante do faraó Neco (609 a.C.); depois dele Judá cai sob Egito e Babilônia.', pessoas: ['Josias', 'Hulda', 'Jeremias'], lugares: [{ nome: 'Jerusalém', lat: 31.7767, lon: 35.2345 }, { nome: 'Megido', lat: 32.58, lon: 35.18 }], referencias: [ref('2re', '2 Reis', 22, 8, '2Rs 22:8')], guerra: 'Batalha de Megido contra Neco II (609 a.C.).' }),

  // 8 · Profetas (maiores e menores, onde e quando)
  ev({ id: 'profeta-isaias', eraId: 'profetas', titulo: 'Isaías em Jerusalém', data: 'cerca de 740–700 a.C.', certeza: 'cerca-de', anoOrdem: -740, resumo: 'Profeta da corte de Judá sob Uzias, Jotão, Acaz e Ezequias.', detalhe: 'Denuncia idolatria e injustiça, anuncia o Emanuel e o Servo sofredor; testemunha a crise assíria de 701 a.C.', pessoas: ['Isaías', 'Ezequias'], lugares: [{ nome: 'Jerusalém', lat: 31.7767, lon: 35.2345 }], referencias: [ref('isa', 'Isaías', 6, 8, 'Is 6:8'), ref('isa', 'Isaías', 53, 5, 'Is 53:5')], profecia: 'Emanuel (Is 7:14) e Servo sofredor (Is 53) — cumprimentos lidos em Cristo, declarados.' }),
  ev({ id: 'profeta-jeremias', eraId: 'profetas', titulo: 'Jeremias, o profeta chorão', data: 'cerca de 627–580 a.C.', certeza: 'cerca-de', anoOrdem: -627, resumo: 'De Anatote, prega em Jerusalém até a queda e depois no Egito.', detalhe: 'Sob Josias, Jeoiaquim e Zedequias; preso, jogado na cisterna, anuncia os 70 anos e a nova aliança.', pessoas: ['Jeremias', 'Baruque'], lugares: [{ nome: 'Jerusalém', lat: 31.7767, lon: 35.2345 }], referencias: [ref('jer', 'Jeremias', 1, 5, 'Jr 1:5'), ref('jer', 'Jeremias', 31, 31, 'Jr 31:31')], profecia: 'Setenta anos de domínio babilônico (Jr 25:11) e nova aliança (Jr 31:31).' }),
  ev({ id: 'profeta-ezequiel', eraId: 'profetas', titulo: 'Ezequiel junto ao rio Quebar', data: 'cerca de 593–571 a.C.', certeza: 'cerca-de', anoOrdem: -593, resumo: 'Sacerdote deportado em 597 a.C.; visões da glória e dos ossos secos.', detalhe: 'Profetiza na Babilônia para os exilados, antes e depois da queda de Jerusalém.', pessoas: ['Ezequiel'], lugares: [{ nome: 'Tel-Abibe, rio Quebar (Babilônia)', lat: 32.54, lon: 44.42 }], referencias: [ref('eze', 'Ezequiel', 1, 1, 'Ez 1:1'), ref('eze', 'Ezequiel', 37, 10, 'Ez 37:10')], profecia: 'Ossos secos que revivem: restauração de Israel (Ez 37).' }),
  ev({ id: 'profeta-daniel', eraId: 'profetas', titulo: 'Daniel na corte da Babilônia', data: 'cerca de 605–536 a.C.', certeza: 'cerca-de', anoOrdem: -605, resumo: 'Deportado jovem, serve a Nabucodonosor, Belsazar, Dario e Ciro.', detalhe: 'Sonhos dos impérios, fornalha, cova dos leões e as setenta semanas; datas e autoria debatidas e declaradas.', pessoas: ['Daniel', 'Nabucodonosor'], lugares: [{ nome: 'Babilônia', lat: 32.54, lon: 44.42 }], referencias: [ref('dan', 'Daniel', 2, 44, 'Dn 2:44'), ref('dan', 'Daniel', 9, 24, 'Dn 9:24')], profecia: 'Reinos que se sucedem e o reino que não será destruído (Dn 2); setenta semanas (Dn 9) com interpretações divergentes declaradas.' }),
  ev({ id: 'profetas-menores-1', eraId: 'profetas', titulo: 'Menores antes do exílio: Oséias, Joel, Amós, Obadias, Jonas e Miquéias', data: 'séculos IX–VII a.C.', certeza: 'cerca-de', anoOrdem: -760, resumo: 'Oséias e Amós no Norte; Joel, Obadias e Miquéias em Judá; Jonas enviado a Nínive.', detalhe: 'Oséias (Norte, cerca de 755–715 a.C.) usa o casamento como sinal; Amós, boieiro de Tecoa, denuncia injustiça em Betel; Joel anuncia o dia do Senhor e o derramamento do Espírito; Obadias fala contra Edom; Jonas prega em Nínive; Miquéias, de Moresete, anuncia o governante de Belém. Datas de Joel e Obadias são debatidas e declaradas.', pessoas: ['Oséias', 'Joel', 'Amós', 'Obadias', 'Jonas', 'Miquéias'], referencias: [ref('amo', 'Amós', 5, 24, 'Am 5:24'), ref('miq', 'Miquéias', 5, 2, 'Mq 5:2'), ref('joe', 'Joel', 2, 28, 'Jl 2:28')], profecia: 'Belém como origem do governante (Mq 5:2); Espírito derramado (Jl 2:28, citado em At 2).' }),
  ev({ id: 'profetas-menores-2', eraId: 'profetas', titulo: 'Menores na crise: Naum, Habacuque e Sofonias', data: 'século VII a.C.', certeza: 'cerca-de', anoOrdem: -650, resumo: 'Naum anuncia a queda de Nínive; Habacuque questiona Deus; Sofonias prega sob Josias.', detalhe: 'Nínive cai em 612 a.C. diante de babilônios e medos; Habacuque vê a ascensão caldeia e responde com fé.', pessoas: ['Naum', 'Habacuque', 'Sofonias'], lugares: [{ nome: 'Nínive', lat: 36.36, lon: 43.15 }], referencias: [ref('nau', 'Naum', 1, 7, 'Na 1:7'), ref('hab', 'Habacuque', 2, 4, 'Hc 2:4')], profecia: 'Queda de Nínive anunciada por Naum e cumprida em 612 a.C.; “o justo viverá pela fé” (Hc 2:4).' }),
  ev({ id: 'profetas-menores-3', eraId: 'profetas', titulo: 'Menores depois do exílio: Ageu, Zacarias e Malaquias', data: 'cerca de 520–430 a.C.', certeza: 'cerca-de', anoOrdem: -520, resumo: 'Ageu e Zacarias impulsionam o Segundo Templo; Malaquias fecha o Antigo Testamento.', detalhe: 'Em Jerusalém sob domínio persa; Malaquias anuncia o mensageiro que prepara o caminho.', pessoas: ['Ageu', 'Zacarias', 'Malaquias'], lugares: [{ nome: 'Jerusalém', lat: 31.7767, lon: 35.2345 }], referencias: [ref('age', 'Ageu', 1, 8, 'Ag 1:8'), ref('mal', 'Malaquias', 3, 1, 'Ml 3:1')], profecia: 'O mensageiro e o sol da justiça (Ml 3:1; 4:2), lidos em João Batista e Cristo.' }),

  // 9 · Exílio (deportações, quem foi para onde)
  ev({ id: 'deportacao-605', eraId: 'exilio', titulo: 'Primeira deportação: Daniel e os jovens', data: '605 a.C.', certeza: 'firme', anoOrdem: -605, resumo: 'Após Carquemis, Nabucodonosor leva jovens da nobreza, entre eles Daniel.', detalhe: 'Jeoiaquim vira vassalo; utensílios do Templo vão para a Babilônia. Jeremias permanece em Jerusalém anunciando o juízo.', pessoas: ['Daniel', 'Jeoiaquim', 'Nabucodonosor'], lugares: [{ nome: 'Jerusalém', lat: 31.7767, lon: 35.2345 }, { nome: 'Babilônia', lat: 32.54, lon: 44.42 }], referencias: [ref('dan', 'Daniel', 1, 1, 'Dn 1:1')], guerra: 'Batalha de Carquemis (605 a.C.): Babilônia derrota o Egito e domina o Levante.' }),
  ev({ id: 'deportacao-597', eraId: 'exilio', titulo: 'Segunda deportação: Joaquim e Ezequiel', data: '597 a.C.', certeza: 'firme', anoOrdem: -597, resumo: 'Rei Joaquim, corte, artesãos e Ezequiel são levados; Zedequias fica como vassalo.', detalhe: 'Cerca de dez mil deportados segundo 2 Reis 24; Ezequiel profetiza junto ao Quebar; Jeremias escreve carta aos exilados.', pessoas: ['Joaquim', 'Ezequiel', 'Zedequias', 'Jeremias'], lugares: [{ nome: 'Babilônia', lat: 32.54, lon: 44.42 }], referencias: [ref('2re', '2 Reis', 24, 14, '2Rs 24:14'), ref('jer', 'Jeremias', 29, 7, 'Jr 29:7')] }),
  ev({ id: 'queda-jerusalem-586', eraId: 'exilio', titulo: 'Queda de Jerusalém e do Templo', data: '586 a.C. (587 em outra conta)', certeza: 'debatida', anoOrdem: -586, resumo: 'Cerco, fome, Templo queimado e nova deportação.', detalhe: 'Zedequias é cegado e levado; Jeremias é solto e fica na terra; Daniel e Ezequiel estão na Babilônia. A diferença 586/587 vem do calendário usado na conta e é declarada.', pessoas: ['Zedequias', 'Jeremias', 'Nabucodonosor'], lugares: [{ nome: 'Jerusalém', lat: 31.7767, lon: 35.2345 }], referencias: [ref('2re', '2 Reis', 25, 9, '2Rs 25:9')], guerra: 'Cerco babilônico de Jerusalém (588–586 a.C.).' }),
  ev({ id: 'gedalias-egito', eraId: 'exilio', titulo: 'Gedalias assassinado e fuga ao Egito', data: 'cerca de 586–580 a.C.', certeza: 'cerca-de', anoOrdem: -585, resumo: 'O governador Gedalias é morto; o remanescente foge ao Egito levando Jeremias.', detalhe: 'Jeremias adverte contra a fuga e profetiza no Egito; a terra fica desolada, cumprindo o descanso dos sábados segundo Crônicas.', pessoas: ['Gedalias', 'Jeremias', 'Ismael'], lugares: [{ nome: 'Mispá', lat: 31.89, lon: 35.19 }, { nome: 'Tafnes (Egito)', lat: 30.86, lon: 32.17 }], referencias: [ref('jer', 'Jeremias', 43, 7, 'Jr 43:7')] }),
  ev({ id: 'vida-exilio', eraId: 'exilio', titulo: 'A vida no exílio e a esperança', data: 'cerca de 586–539 a.C.', certeza: 'cerca-de', anoOrdem: -560, resumo: 'Sinagoga, estudo da Lei e profecias de restauração junto aos rios da Babilônia.', detalhe: 'Salmo 137, Ezequiel e a segunda parte de Isaías mantêm a esperança; Joaquim é libertado e honrado em 562 a.C.', pessoas: ['Ezequiel', 'Daniel', 'Joaquim'], lugares: [{ nome: 'Babilônia', lat: 32.54, lon: 44.42 }], referencias: [ref('sal', 'Salmos', 137, 1, 'Sl 137:1'), ref('isa', 'Isaías', 40, 1, 'Is 40:1')], profecia: 'Consolo e retorno anunciados (Is 40); os 70 anos de Jeremias se aproximam do fim.' }),

  // 10 · Retorno
  ev({ id: 'edito-ciro', eraId: 'retorno', titulo: 'Édito de Ciro e primeiro retorno', data: '539–538 a.C.', certeza: 'firme', anoOrdem: -538, resumo: 'Babilônia cai; Ciro autoriza o retorno e a reconstrução do Templo.', detalhe: 'Zorobabel e Jesua lideram a primeira leva; o cilindro de Ciro confirma a política de retorno dos povos.', pessoas: ['Ciro', 'Zorobabel', 'Jesua'], lugares: [{ nome: 'Babilônia', lat: 32.54, lon: 44.42 }, { nome: 'Jerusalém', lat: 31.7767, lon: 35.2345 }], referencias: [ref('esd', 'Esdras', 1, 2, 'Ed 1:2')], profecia: 'Ciro nomeado antes do nascimento segundo Isaías 44–45 — leitura e data do texto debatidas e declaradas.' }),
  ev({ id: 'segundo-templo', eraId: 'retorno', titulo: 'Segundo Templo concluído', data: '516/515 a.C.', certeza: 'firme', anoOrdem: -516, resumo: 'Templo reconstruído e dedicado, impulsionado por Ageu e Zacarias.', detalhe: 'Menor que o de Salomão, mas centro da vida restaurada sob domínio persa.', pessoas: ['Zorobabel', 'Ageu', 'Zacarias'], referencias: [ref('esd', 'Esdras', 6, 15, 'Ed 6:15')] }),
  ev({ id: 'ester-persia', eraId: 'retorno', titulo: 'Ester na corte da Pérsia', data: 'cerca de 480 a.C.', certeza: 'cerca-de', anoOrdem: -480, resumo: 'Rainha judia em Susã impede o extermínio do seu povo; festa de Purim.', detalhe: 'Os que ficaram no império também são guardados; o livro não menciona o nome de Deus explicitamente.', pessoas: ['Ester', 'Mardoqueu', 'Hamã'], lugares: [{ nome: 'Susã', lat: 32.19, lon: 48.26 }], referencias: [ref('est', 'Ester', 4, 14, 'Et 4:14')], simultaneo: 'Pérsia de Xerxes I (Assuero) entre as guerras contra a Grécia.' }),
  ev({ id: 'esdras-lei', eraId: 'retorno', titulo: 'Esdras e a leitura da Lei', data: 'cerca de 458 a.C. (debatido)', certeza: 'debatida', anoOrdem: -458, resumo: 'Escriba traz a Lei, lê ao povo e conduz arrependimento.', detalhe: 'A ordem Esdras–Neemias é debatida (458 ou 398 a.C. para Esdras) e declarada sem esconder.', pessoas: ['Esdras'], lugares: [{ nome: 'Jerusalém', lat: 31.7767, lon: 35.2345 }], referencias: [ref('nee', 'Neemias', 8, 8, 'Ne 8:8')] }),
  ev({ id: 'neemias-muros', eraId: 'retorno', titulo: 'Neemias reconstrói os muros', data: '445 a.C.', certeza: 'firme', anoOrdem: -445, resumo: 'Muros de Jerusalém erguidos em 52 dias, sob oposição.', detalhe: 'Copa do rei Artaxerxes, cartas de autorização e trabalho armado e vigilante.', pessoas: ['Neemias', 'Sambalate'], lugares: [{ nome: 'Jerusalém', lat: 31.7767, lon: 35.2345 }], referencias: [ref('nee', 'Neemias', 2, 17, 'Ne 2:17'), ref('nee', 'Neemias', 6, 15, 'Ne 6:15')] }),

  // 11 · Entre os Testamentos
  ev({ id: 'alexandre', eraId: 'intertestamentario', titulo: 'Alexandre e o mundo helenístico', data: '334–323 a.C.', certeza: 'firme', anoOrdem: -332, resumo: 'Pérsia cai; cultura e língua gregas se espalham, inclusive na Judeia.', detalhe: 'Depois de Alexandre, ptolomeus (Egito) e selêucidas (Síria) disputam a terra; a Septuaginta traduz a Bíblia ao grego em Alexandria.', pessoas: ['Alexandre, o Grande'], lugares: [{ nome: 'Alexandria', lat: 31.2, lon: 29.92 }], referencias: [ref('dan', 'Daniel', 8, 21, 'Dn 8:21')], fonteHistorica: true }),
  ev({ id: 'macabeus', eraId: 'intertestamentario', titulo: 'Antíoco, profanação e revolta macabeia', data: '167–164 a.C.', certeza: 'firme', anoOrdem: -167, resumo: 'Templo profanado; Judas Macabeu retoma e purifica o santuário.', detalhe: 'Origem da festa da Dedicação (Hanukkah); livros de Macabeus são fonte histórica fora do cânon protestante, declarado.', pessoas: ['Antíoco IV', 'Judas Macabeu'], lugares: [{ nome: 'Jerusalém', lat: 31.7767, lon: 35.2345 }], referencias: [ref('dan', 'Daniel', 11, 31, 'Dn 11:31')], guerra: 'Revolta macabeia contra o império selêucida.', fonteHistorica: true }),
  ev({ id: 'asmoneus-roma', eraId: 'intertestamentario', titulo: 'Asmoneus, Pompeu e Herodes', data: 'cerca de 140–4 a.C.', certeza: 'cerca-de', anoOrdem: -63, resumo: 'Independência asmoneia, conquista romana de Pompeu e reino de Herodes.', detalhe: 'Fariseus, saduceus e essênios se formam; Herodes amplia o Templo e governa sob Roma.', pessoas: ['Pompeu', 'Herodes, o Grande'], lugares: [{ nome: 'Jerusalém', lat: 31.7767, lon: 35.2345 }], referencias: [ref('luc', 'Lucas', 1, 5, 'Lc 1:5')], fonteHistorica: true }),
  ev({ id: 'septuaginta-sinagoga', eraId: 'intertestamentario', titulo: 'Sinagoga, escribas e expectativa messiânica', data: 'séculos III–I a.C.', certeza: 'cerca-de', anoOrdem: -200, resumo: 'Lei lida nas sinagogas, manuscritos do Mar Morto e esperança do Messias.', detalhe: 'O cenário religioso do Novo Testamento se forma: festas, pureza, ressurreição e reino de Deus em debate.', pessoas: [], lugares: [{ nome: 'Qumran', lat: 31.74, lon: 35.46 }], referencias: [ref('luc', 'Lucas', 4, 16, 'Lc 4:16')], fonteHistorica: true }),

  // 12 · Jesus
  ev({ id: 'nascimento-jesus', eraId: 'jesus', titulo: 'Nascimento de Jesus em Belém', data: 'cerca de 6–4 a.C.', certeza: 'cerca-de', anoOrdem: -5, resumo: 'Recenseamento, manjedoura, pastores e magos; fuga ao Egito.', detalhe: 'Antes da morte de Herodes (4 a.C.); o ano 1 do calendário foi calculado séculos depois com pequeno erro, declarado.', pessoas: ['Jesus', 'Maria', 'José'], lugares: [{ nome: 'Belém', lat: 31.7054, lon: 35.2024 }, { nome: 'Nazaré', lat: 32.6996, lon: 35.3035 }], referencias: [ref('luc', 'Lucas', 2, 7, 'Lc 2:7'), ref('mat', 'Mateus', 2, 1, 'Mt 2:1')], profecia: 'Belém Efrata (Mq 5:2) e Emanuel (Is 7:14) ligados ao nascimento nos Evangelhos.', rotaId: 'jesus' }),
  ev({ id: 'batismo-jesus', eraId: 'jesus', titulo: 'Batismo e tentação', data: 'cerca de 27 d.C.', certeza: 'cerca-de', anoOrdem: 27, resumo: 'João Batista no Jordão, Espírito como pomba e deserto da tentação.', detalhe: 'Início do ministério público; primeiros discípulos junto ao Jordão e na Galileia.', pessoas: ['Jesus', 'João Batista'], lugares: [{ nome: 'Rio Jordão', lat: 31.84, lon: 35.55 }], referencias: [ref('mat', 'Mateus', 3, 16, 'Mt 3:16')], rotaId: 'jesus' }),
  ev({ id: 'ministerio-galileia', eraId: 'jesus', titulo: 'Ministério na Galileia', data: 'cerca de 27–30 d.C.', certeza: 'cerca-de', anoOrdem: 28, resumo: 'Cafarnaum como base: parábolas, curas, sermão do monte e os doze.', detalhe: 'Multidões da Galileia, Decápolis, Judeia e além do Jordão; oposição crescente dos líderes.', pessoas: ['Jesus', 'Pedro', 'João'], lugares: [{ nome: 'Cafarnaum', lat: 32.8803, lon: 35.5753 }], referencias: [ref('mat', 'Mateus', 5, 3, 'Mt 5:3'), ref('mar', 'Marcos', 1, 15, 'Mc 1:15')], rotaId: 'jesus' }),
  ev({ id: 'confissao-transfiguracao', eraId: 'jesus', titulo: 'Confissão de Pedro e transfiguração', data: 'cerca de 29 d.C.', certeza: 'cerca-de', anoOrdem: 29, resumo: '“Tu és o Cristo” em Cesareia de Filipe; glória no monte.', detalhe: 'Virada para Jerusalém: Jesus anuncia a paixão e ensina o caminho da cruz.', pessoas: ['Jesus', 'Pedro', 'Tiago', 'João'], lugares: [{ nome: 'Cesareia de Filipe', lat: 33.2491, lon: 35.6524 }], referencias: [ref('mat', 'Mateus', 16, 16, 'Mt 16:16')], rotaId: 'jesus' }),
  ev({ id: 'ultima-semana', eraId: 'jesus', titulo: 'Última semana, cruz e sepultamento', data: 'cerca de 30 d.C.', certeza: 'cerca-de', anoOrdem: 30, resumo: 'Entrada em Jerusalém, ceia, Getsêmani, julgamento e crucificação.', detalhe: 'Ano exato debatido (30 ou 33 d.C.); a semana é contada dia a dia nos Evangelhos.', pessoas: ['Jesus', 'Pilatos', 'Judas'], lugares: [{ nome: 'Jerusalém', lat: 31.7767, lon: 35.2345 }], referencias: [ref('luc', 'Lucas', 23, 46, 'Lc 23:46')], profecia: 'Servo sofredor (Is 53) e Salmo 22 lidos à luz da cruz, declarado.', rotaId: 'jesus' }),
  ev({ id: 'ressurreicao', eraId: 'jesus', titulo: 'Ressurreição e ascensão', data: 'cerca de 30 d.C.', certeza: 'cerca-de', anoOrdem: 30.2, resumo: 'Túmulo vazio, aparições por quarenta dias e subida ao céu.', detalhe: 'Testemunhas nomeadas por Paulo em 1 Coríntios 15; promessa do Espírito Santo.', pessoas: ['Jesus', 'Maria Madalena', 'Tomé'], lugares: [{ nome: 'Jerusalém', lat: 31.7767, lon: 35.2345 }], referencias: [ref('luc', 'Lucas', 24, 6, 'Lc 24:6'), ref('ato', 'Atos', 1, 9, 'At 1:9')] }),

  // 13 · Atos
  ev({ id: 'pentecostes', eraId: 'atos', titulo: 'Pentecostes em Jerusalém', data: 'cerca de 30 d.C.', certeza: 'cerca-de', anoOrdem: 30.3, resumo: 'Espírito Santo derramado; cerca de três mil batizados.', detalhe: 'Peregrinos de muitas nações ouvem na própria língua; a comunidade reparte os bens.', pessoas: ['Pedro', 'João'], lugares: [{ nome: 'Jerusalém', lat: 31.7767, lon: 35.2345 }], referencias: [ref('ato', 'Atos', 2, 41, 'At 2:41')], profecia: 'Joel 2:28 citado por Pedro como cumprido no Pentecostes.' }),
  ev({ id: 'estevao-saulo', eraId: 'atos', titulo: 'Estêvão, perseguição e conversão de Saulo', data: 'cerca de 33–36 d.C.', certeza: 'cerca-de', anoOrdem: 34, resumo: 'Primeiro mártir, dispersão dos crentes e Saulo encontra Cristo.', detalhe: 'A perseguição espalha o evangelho por Judeia e Samaria; Filipe prega e batiza o eunuco etíope.', pessoas: ['Estêvão', 'Saulo (Paulo)', 'Filipe'], lugares: [{ nome: 'Damasco', lat: 33.51, lon: 36.29 }], referencias: [ref('ato', 'Atos', 7, 59, 'At 7:59'), ref('ato', 'Atos', 9, 4, 'At 9:4')] }),
  ev({ id: 'cornelio-antioquia', eraId: 'atos', titulo: 'Cornélio e a igreja de Antioquia', data: 'cerca de 40–44 d.C.', certeza: 'cerca-de', anoOrdem: 42, resumo: 'Gentios recebem o Espírito; discípulos são chamados cristãos.', detalhe: 'Pedro em Cesareia e Barnabé buscando Saulo em Tarso preparam a missão aos gentios.', pessoas: ['Pedro', 'Cornélio', 'Barnabé', 'Paulo'], lugares: [{ nome: 'Cesareia Marítima', lat: 32.5, lon: 34.892 }, { nome: 'Antioquia da Síria', lat: 36.2021, lon: 36.1606 }], referencias: [ref('ato', 'Atos', 10, 44, 'At 10:44'), ref('ato', 'Atos', 11, 26, 'At 11:26')] }),
  ev({ id: 'concilio-jerusalem', eraId: 'atos', titulo: 'Concílio de Jerusalém', data: 'cerca de 49 d.C.', certeza: 'cerca-de', anoOrdem: 49, resumo: 'Gentios não precisam da circuncisão: salvos pela graça.', detalhe: 'Pedro, Barnabé, Paulo e Tiago decidem juntos; carta é enviada às igrejas gentílicas.', pessoas: ['Tiago', 'Pedro', 'Paulo', 'Barnabé'], lugares: [{ nome: 'Jerusalém', lat: 31.7767, lon: 35.2345 }], referencias: [ref('ato', 'Atos', 15, 11, 'At 15:11')] }),
  ev({ id: 'viagens-paulo', eraId: 'atos', titulo: 'Viagens missionárias de Paulo', data: 'cerca de 47–57 d.C.', certeza: 'cerca-de', anoOrdem: 52, resumo: 'Três viagens fundam igrejas na Ásia Menor, Macedônia e Grécia.', detalhe: 'Chipre, Galácia, Filipos, Tessalônica, Atenas, Corinto e Éfeso; cartas nascem dessas igrejas. As rotas animadas estão no mapa dinâmico.', pessoas: ['Paulo', 'Barnabé', 'Silas', 'Timóteo'], lugares: [{ nome: 'Éfeso', lat: 37.941, lon: 27.342 }, { nome: 'Corinto', lat: 37.906, lon: 22.879 }], referencias: [ref('ato', 'Atos', 16, 12, 'At 16:12'), ref('ato', 'Atos', 19, 10, 'At 19:10')], rotaId: 'paulo-2' }),
  ev({ id: 'paulo-roma-70', eraId: 'atos', titulo: 'Paulo em Roma e queda de Jerusalém', data: 'cerca de 60–70 d.C.', certeza: 'cerca-de', anoOrdem: 65, resumo: 'Naufrágio em Malta, prisão domiciliar em Roma; Templo destruído em 70.', detalhe: 'Atos termina com Paulo pregando em Roma; a destruição do Templo por Tito muda o judaísmo e a igreja para sempre.', pessoas: ['Paulo', 'Tito'], lugares: [{ nome: 'Roma', lat: 41.8902, lon: 12.4922 }, { nome: 'Jerusalém', lat: 31.7767, lon: 35.2345 }], referencias: [ref('ato', 'Atos', 28, 31, 'At 28:31'), ref('luc', 'Lucas', 21, 6, 'Lc 21:6')], guerra: 'Guerra judaico-romana e cerco de Jerusalém (66–70 d.C.).', rotaId: 'paulo-roma' }),

  // 14 · Igreja depois dos apóstolos (fonte histórica)
  ev({ id: 'pais-perseguicoes', eraId: 'igreja-antiga', titulo: 'Pais da igreja e perseguições', data: 'séculos I–III', certeza: 'cerca-de', anoOrdem: 150, resumo: 'Inácio, Policarpo, Justino e Irineu; mártires sob Roma.', detalhe: 'Canon do Novo Testamento se forma, apologistas defendem a fé e perseguições se intensificam até Diocleciano.', pessoas: ['Policarpo', 'Justino Mártir', 'Irineu'], lugares: [{ nome: 'Esmirna', lat: 38.42, lon: 27.14 }], referencias: [], fonteHistorica: true, simultaneo: 'Império Romano de Trajano a Diocleciano.' }),
  ev({ id: 'constantino-niceia', eraId: 'igreja-antiga', titulo: 'Constantino, Édito de Milão e Niceia', data: '313–325 d.C.', certeza: 'firme', anoOrdem: 320, resumo: 'Cristianismo tolerado e depois favorecido; credo niceno contra Ário.', detalhe: 'A relação igreja–império muda; concílios definem doutrina e também geram disputas e exílios.', pessoas: ['Constantino', 'Atanásio', 'Ário'], lugares: [{ nome: 'Niceia', lat: 40.43, lon: 29.72 }], referencias: [], fonteHistorica: true }),
  ev({ id: 'queda-roma', eraId: 'igreja-antiga', titulo: 'Queda de Roma e Agostinho', data: 'cerca de 410–476 d.C.', certeza: 'firme', anoOrdem: 450, resumo: 'Saque de Roma, Cidade de Deus e o fim do império do Ocidente.', detalhe: 'Agostinho escreve em Hipona; monges preservam textos e evangelizam povos germânicos e celtas.', pessoas: ['Agostinho', 'Jerônimo'], lugares: [{ nome: 'Roma', lat: 41.8902, lon: 12.4922 }], referencias: [], fonteHistorica: true }),

  // 15 · Idade Média (fonte histórica)
  ev({ id: 'expansao-cisma', eraId: 'idade-media', titulo: 'Expansão medieval e cisma de 1054', data: 'séculos VI–XI', certeza: 'cerca-de', anoOrdem: 900, resumo: 'Missionários na Europa, Carlos Magno e divisão Oriente–Ocidente.', detalhe: 'Igrejas ortodoxa e católica romana se separam formalmente em 1054; islamismo se expande pelo Oriente Médio e norte da África.', pessoas: ['Carlos Magno', 'Cirilo e Metódio'], lugares: [{ nome: 'Constantinopla', lat: 41.01, lon: 28.98 }], referencias: [], fonteHistorica: true }),
  ev({ id: 'cruzadas-escolastica', eraId: 'idade-media', titulo: 'Cruzadas, universidades e escolástica', data: '1096–século XIII', certeza: 'cerca-de', anoOrdem: 1150, resumo: 'Expedições ao Oriente, ordens mendicantes e teologia nas universidades.', detalhe: 'Cruzadas misturam fé, política e violência — contadas com honestidade, sem romantizar.', pessoas: ['Tomás de Aquino', 'Francisco de Assis'], lugares: [{ nome: 'Jerusalém', lat: 31.7767, lon: 35.2345 }], referencias: [], guerra: 'Cruzadas (1096–1291) entre cristãos ocidentais, muçulmanos e bizantinos.', fonteHistorica: true }),
  ev({ id: 'pre-reformadores', eraId: 'idade-media', titulo: 'Wycliffe, Huss e a Bíblia nas línguas do povo', data: 'séculos XIV–XV', certeza: 'cerca-de', anoOrdem: 1400, resumo: 'Crítica à corrupção, tradução da Bíblia e martírio de Huss.', detalhe: 'A imprensa de Gutenberg (cerca de 1450) prepara o terreno para a Reforma.', pessoas: ['John Wycliffe', 'Jan Huss', 'Gutenberg'], lugares: [{ nome: 'Praga', lat: 50.08, lon: 14.42 }], referencias: [], fonteHistorica: true }),

  // 16 · Reforma (fonte histórica)
  ev({ id: 'lutero-1517', eraId: 'reforma', titulo: 'Lutero e as 95 teses', data: '1517', certeza: 'firme', anoOrdem: 1517, resumo: 'Protesto contra indulgências em Wittenberg; Bíblia traduzida ao alemão.', detalhe: 'Sola Scriptura, sola fide e sacerdócio de todos os crentes; a imprensa espalha os escritos pela Europa.', pessoas: ['Martinho Lutero', 'Filipe Melanchthon'], lugares: [{ nome: 'Wittenberg', lat: 51.87, lon: 12.65 }], referencias: [ref('rom', 'Romanos', 1, 17, 'Rm 1:17')], fonteHistorica: true }),
  ev({ id: 'calvino-genebra', eraId: 'reforma', titulo: 'Zuínglio, Calvino e Genebra', data: 'cerca de 1520–1564', certeza: 'cerca-de', anoOrdem: 1540, resumo: 'Reforma suíça, Institutas e igrejas reformadas se espalham.', detalhe: 'Debates sobre ceia, disciplina e relação com o Estado marcam o período, com acertos e erros declarados.', pessoas: ['Ulrico Zuínglio', 'João Calvino'], lugares: [{ nome: 'Genebra', lat: 46.2, lon: 6.14 }, { nome: 'Zurique', lat: 47.38, lon: 8.54 }], referencias: [], fonteHistorica: true }),
  ev({ id: 'reforma-inglaterra-anabatistas', eraId: 'reforma', titulo: 'Inglaterra, anabatistas e Contrarreforma', data: '1530–século XVII', certeza: 'cerca-de', anoOrdem: 1560, resumo: 'Igreja da Inglaterra, batismo de crentes perseguido e resposta católica.', detalhe: 'Mártires de vários lados; guerras de religião na Europa e busca posterior por tolerância.', pessoas: ['William Tyndale', 'Menno Simons'], lugares: [{ nome: 'Londres', lat: 51.51, lon: -0.13 }], referencias: [], guerra: 'Guerras de religião europeias (séculos XVI–XVII).', fonteHistorica: true }),

  // 17 · Da Reforma até hoje (fonte histórica)
  ev({ id: 'avivamentos', eraId: 'igreja-hoje', titulo: 'Puritanos, pietismo e avivamentos', data: 'séculos XVII–XVIII', certeza: 'cerca-de', anoOrdem: 1740, resumo: 'Wesley, Whitefield, Edwards e o Grande Despertar.', detalhe: 'Pregação ao ar livre, hinódia e missões entre povos indígenas e colonos.', pessoas: ['João Wesley', 'George Whitefield', 'Jonathan Edwards'], lugares: [{ nome: 'Londres', lat: 51.51, lon: -0.13 }], referencias: [], fonteHistorica: true }),
  ev({ id: 'missoes-modernas', eraId: 'igreja-hoje', titulo: 'Missões modernas e Bíblia traduzida', data: '1792–século XX', certeza: 'cerca-de', anoOrdem: 1850, resumo: 'Carey, Judson, Livingstone e sociedades bíblicas pelo mundo.', detalhe: 'Traduções para centenas de línguas; também houve mistura com colonialismo, declarada com honestidade.', pessoas: ['William Carey', 'David Livingstone', 'Hudson Taylor'], lugares: [{ nome: 'Serampore (Índia)', lat: 22.75, lon: 88.34 }], referencias: [ref('mat', 'Mateus', 28, 19, 'Mt 28:19')], fonteHistorica: true }),
  ev({ id: 'evangelho-brasil', eraId: 'igreja-hoje', titulo: 'O evangelho chega e cresce no Brasil', data: 'séculos XVI–XX', certeza: 'cerca-de', anoOrdem: 1900, resumo: 'Primeiros cultos huguenotes, igrejas históricas e crescimento evangélico.', detalhe: 'Da França Antártica (1557) às igrejas do século XIX e à expansão do século XX, com fontes históricas declaradas.', pessoas: [], lugares: [{ nome: 'Rio de Janeiro', lat: -22.91, lon: -43.17 }], referencias: [], fonteHistorica: true }),
  ev({ id: 'pentecostal-hoje', eraId: 'igreja-hoje', titulo: 'Pentecostalismo e a igreja hoje', data: 'cerca de 1906–hoje', certeza: 'cerca-de', anoOrdem: 2000, resumo: 'Azusa Street, expansão pentecostal mundial e igreja global digital.', detalhe: 'O centro do cristianismo se desloca para África, Ásia e América Latina; desafios atuais contados sem triunfalismo.', pessoas: ['William Seymour'], lugares: [{ nome: 'Los Angeles', lat: 34.05, lon: -118.24 }], referencias: [ref('ato', 'Atos', 2, 17, 'At 2:17')], fonteHistorica: true }),
];

/** Compatibilidade: ids dos 14 marcos antigos → evento novo. */
export const MAPA_IDS_ANTIGOS: Record<string, string> = {
  'cro-creation-primeval': 'criacao',
  'cro-flood': 'diluvio',
  'cro-patriarchs': 'chamado-abraao',
  'cro-exodus': 'pragas-pascoa',
  'cro-judges': 'juiz-debora',
  'cro-united-monarchy': 'davi-rei',
  'cro-divided-kingdom': 'divisao-reinos',
  'cro-babylonian-exile': 'queda-jerusalem-586',
  'cro-return-exile': 'edito-ciro',
  'cro-intertestamental': 'macabeus',
  'cro-birth-jesus': 'nascimento-jesus',
  'cro-jesus-ministry': 'ministerio-galileia',
  'cro-early-church': 'pentecostes',
  'cro-paul-missions': 'viagens-paulo',
};

const parada = (
  nome: string,
  lat: number,
  lon: number,
  referencia: ReferenciaBiblica,
  nota: string,
  trecho: ParadaRota['trecho'] = 'terra',
  principal = false,
): ParadaRota => ({ nome, lat, lon, referencia, nota, trecho, principal });

const at = (cap: number, ver: number) => ref('ato', 'Atos', cap, ver, `At ${cap}:${ver}`);

export const ROTAS: RotaTempo[] = [
  {
    id: 'abraao',
    titulo: 'Jornada de Abraão',
    subtitulo: 'Gênesis 11–21 · De Ur a Canaã pelo Crescente Fértil',
    cor: '#92400E',
    selo: 'Traçado esquemático entre as paradas do relato.',
    paradas: [
      parada('Ur dos Caldeus', 30.9625, 46.1031, ref('gen', 'Gênesis', 11, 31, 'Gn 11:31'), 'Partida da família de Terá.', 'terra', true),
      parada('Harã', 36.8639, 39.0311, ref('gen', 'Gênesis', 12, 4, 'Gn 12:4'), 'O chamado: “Sai da tua terra”.', 'terra', true),
      parada('Siquém', 32.2139, 35.2817, ref('gen', 'Gênesis', 12, 6, 'Gn 12:6'), 'Primeiro altar em Canaã.'),
      parada('Hebrom', 31.5326, 35.0998, ref('gen', 'Gênesis', 13, 18, 'Gn 13:18'), 'Carvalhos de Manre; promessa do filho.', 'terra', true),
      parada('Berseba', 31.2457, 34.8408, ref('gen', 'Gênesis', 21, 31, 'Gn 21:31'), 'Poço do juramento com Abimeleque.'),
    ],
  },
  {
    id: 'exodo',
    titulo: 'Êxodo: do Egito ao Jordão',
    subtitulo: 'Êxodo a Josué · estações do caminho',
    cor: '#7C3AED',
    selo: 'Rota tradicional e debatida: identificações de lugares e data são discutidas; traçado esquemático.',
    paradas: [
      parada('Ramessés (Gósen)', 30.8, 31.83, ref('exo', 'Êxodo', 12, 37, 'Êx 12:37'), 'Saída na noite da Páscoa.', 'terra', true),
      parada('Sucote', 30.55, 32.2, ref('exo', 'Êxodo', 12, 37, 'Êx 12:37'), 'Primeira estação registrada (Nm 33:5).'),
      parada('Etã, à beira do deserto', 30.35, 32.35, ref('exo', 'Êxodo', 13, 20, 'Êx 13:20'), 'Coluna de nuvem e de fogo guia o povo.'),
      parada('Pi-Hairote, junto ao mar', 30.05, 32.55, ref('exo', 'Êxodo', 14, 2, 'Êx 14:2'), 'Acampamento antes da travessia; local debatido.'),
      parada('Mara', 29.35, 32.95, ref('exo', 'Êxodo', 15, 23, 'Êx 15:23'), 'Águas amargas tornadas doces; identificação tradicional.'),
      parada('Elim', 29.05, 33.05, ref('exo', 'Êxodo', 15, 27, 'Êx 15:27'), 'Doze fontes e setenta palmeiras.'),
      parada('Refidim', 28.75, 33.75, ref('exo', 'Êxodo', 17, 1, 'Êx 17:1'), 'Água da rocha e batalha contra Amaleque.'),
      parada('Monte Sinai', 28.5392, 33.975, ref('exo', 'Êxodo', 19, 1, 'Êx 19:1'), 'Aliança e Lei; identificação tradicional (Jebel Musa).', 'terra', true),
      parada('Cades-Barneia', 30.648, 34.421, ref('num', 'Números', 13, 26, 'Nm 13:26'), 'Relato dos espias e a geração do deserto.', 'terra', true),
      parada('Monte Hor', 30.32, 35.41, ref('num', 'Números', 20, 25, 'Nm 20:25'), 'Morte de Arão; identificação tradicional.'),
      parada('Planícies de Moabe', 31.85, 35.6, ref('num', 'Números', 22, 1, 'Nm 22:1'), 'Balaão, segundo censo e discursos de Deuteronômio.'),
      parada('Monte Nebo', 31.7683, 35.7253, ref('deu', 'Deuteronômio', 34, 1, 'Dt 34:1'), 'Moisés contempla a terra e morre.', 'terra', true),
      parada('Jericó', 31.8711, 35.4444, ref('jos', 'Josué', 3, 16, 'Js 3:16'), 'Travessia do Jordão e entrada em Canaã.', 'terra', true),
    ],
  },
  {
    id: 'jesus',
    titulo: 'Caminhadas de Jesus',
    subtitulo: 'Evangelhos · Galileia, Samaria e Judeia',
    cor: '#0E7490',
    selo: 'Paradas principais dos Evangelhos; traçado esquemático.',
    paradas: [
      parada('Belém', 31.7054, 35.2024, ref('luc', 'Lucas', 2, 4, 'Lc 2:4'), 'Nascimento de Jesus.', 'terra', true),
      parada('Nazaré', 32.6996, 35.3035, ref('luc', 'Lucas', 2, 39, 'Lc 2:39'), 'Infância e início do ministério.', 'terra', true),
      parada('Cafarnaum', 32.8803, 35.5753, ref('mat', 'Mateus', 4, 13, 'Mt 4:13'), 'Base do ministério na Galileia.', 'terra', true),
      parada('Cesareia de Filipe', 33.2491, 35.6524, ref('mat', 'Mateus', 16, 13, 'Mt 16:13'), 'A confissão de Pedro.'),
      parada('Sicar (Siquém)', 32.2139, 35.2817, ref('joa', 'João', 4, 5, 'Jo 4:5'), 'Conversa com a mulher samaritana.'),
      parada('Jericó', 31.8711, 35.4444, ref('luc', 'Lucas', 19, 1, 'Lc 19:1'), 'Zaqueu sobe na figueira.'),
      parada('Jerusalém', 31.7767, 35.2345, ref('luc', 'Lucas', 19, 28, 'Lc 19:28'), 'Entrada, cruz e ressurreição.', 'terra', true),
    ],
  },
  {
    id: 'paulo-1',
    titulo: '1ª Viagem Missionária de Paulo',
    subtitulo: 'Atos 13–14 · Chipre e Galácia do Sul, com Barnabé',
    cor: '#EA7B1E',
    paradas: [
      parada('Antioquia da Síria', 36.2021, 36.1606, at(13, 1), 'Igreja que envia Paulo e Barnabé.', 'terra', true),
      parada('Selêucia', 36.121, 35.927, at(13, 4), 'Porto de Antioquia; embarcam para Chipre.'),
      parada('Salamina', 35.185, 33.902, at(13, 5), 'Anunciam a palavra nas sinagogas de Chipre.', 'mar', true),
      parada('Pafos', 34.757, 32.409, at(13, 6), 'Encontro com o procônsul Sérgio Paulo.', 'terra'),
      parada('Perge', 36.961, 30.854, at(13, 13), 'João Marcos volta a Jerusalém.', 'mar'),
      parada('Antioquia da Pisídia', 38.297, 31.187, at(13, 14), 'Sermão na sinagoga.', 'terra', true),
      parada('Icônio', 37.874, 32.493, at(14, 1), 'Multidão crê; tentativa de apedrejamento.'),
      parada('Listra', 37.591, 32.338, at(14, 6), 'Cura do coxo; Paulo é apedrejado.'),
      parada('Derbe', 37.348, 33.361, at(14, 20), 'Muitos discípulos; voltam pelo mesmo caminho.'),
      parada('Atália', 36.884, 30.705, at(14, 25), 'Porto de onde navegam de volta.'),
      parada('Antioquia da Síria', 36.2021, 36.1606, at(14, 26), 'Relatam o que Deus fizera.', 'mar', true),
    ],
  },
  {
    id: 'paulo-2',
    titulo: '2ª Viagem Missionária de Paulo',
    subtitulo: 'Atos 15:36–18:22 · Ásia Menor, Macedônia e Grécia',
    cor: '#D92B2B',
    paradas: [
      parada('Antioquia da Síria', 36.2021, 36.1606, at(15, 35), 'Partida com Silas, por terra.', 'terra', true),
      parada('Derbe', 37.348, 33.361, at(16, 1), 'Região de Derbe e Listra.'),
      parada('Listra', 37.591, 32.338, at(16, 1), 'Timóteo acompanha a viagem.'),
      parada('Icônio', 37.874, 32.493, at(16, 2), 'Bom testemunho de Timóteo.'),
      parada('Trôade', 39.754, 26.156, at(16, 8), 'Visão do homem da Macedônia.', 'terra', true),
      parada('Samotrácia', 40.49, 25.47, at(16, 11), 'Escala da travessia do Egeu.', 'mar'),
      parada('Neápolis', 40.936, 24.407, at(16, 11), 'Porto de Filipos.', 'mar'),
      parada('Filipos', 41.013, 24.286, at(16, 12), 'Lídia crê; prisão e terremoto.', 'terra', true),
      parada('Anfípolis', 40.82, 23.85, at(17, 1), 'Passagem pela Via Egnácia.'),
      parada('Apolônia', 40.63, 23.44, at(17, 1), 'Passagem pela Via Egnácia.'),
      parada('Tessalônica', 40.64, 22.944, at(17, 1), 'Três sábados de ensino.', 'terra', true),
      parada('Beréia', 40.524, 22.202, at(17, 10), 'Examinam as Escrituras todos os dias.'),
      parada('Atenas', 37.972, 23.726, at(17, 15), 'Sermão no Areópago.', 'mar', true),
      parada('Corinto', 37.906, 22.879, at(18, 1), 'Um ano e meio de ensino.', 'terra', true),
      parada('Cencreia', 37.884, 22.992, at(18, 18), 'Porto de Corinto.'),
      parada('Éfeso', 37.941, 27.342, at(18, 19), 'Breve passagem; promete voltar.', 'mar', true),
      parada('Cesareia Marítima', 32.5, 34.892, at(18, 22), 'Desembarca rumo a Jerusalém.', 'mar'),
      parada('Antioquia da Síria', 36.2021, 36.1606, at(18, 22), 'Fim da viagem.', 'terra', true),
    ],
  },
  {
    id: 'paulo-3',
    titulo: '3ª Viagem Missionária de Paulo',
    subtitulo: 'Atos 18:23–21:17 · Éfeso, Macedônia, Grécia e Jerusalém',
    cor: '#1E9E4A',
    paradas: [
      parada('Antioquia da Síria', 36.2021, 36.1606, at(18, 23), 'Fortalecendo discípulos da Galácia e Frígia.', 'terra', true),
      parada('Éfeso', 37.941, 27.342, at(19, 1), 'Cerca de três anos de ensino.', 'terra', true),
      parada('Filipos', 41.013, 24.286, at(20, 6), 'Páscoa em Filipos na volta.', 'mar'),
      parada('Trôade', 39.754, 26.156, at(20, 6), 'Êutico cai da janela.', 'mar'),
      parada('Assôs', 39.491, 26.337, at(20, 13), 'Paulo vai por terra.'),
      parada('Mitilene', 39.104, 26.557, at(20, 14), 'Escala em Lesbos.', 'mar'),
      parada('Quios', 38.37, 26.14, at(20, 15), 'Navegação costeira.', 'mar'),
      parada('Samos', 37.754, 26.978, at(20, 15), 'Escala em frente a Éfeso.', 'mar'),
      parada('Mileto', 37.531, 27.277, at(20, 15), 'Despedida aos presbíteros de Éfeso.', 'mar', true),
      parada('Cós', 36.891, 27.287, at(21, 1), 'Escala na volta.', 'mar'),
      parada('Rodes', 36.443, 28.224, at(21, 1), 'Escala em Rodes.', 'mar'),
      parada('Pátara', 36.263, 29.315, at(21, 1), 'Navio rumo à Fenícia.', 'mar'),
      parada('Tiro', 33.271, 35.196, at(21, 3), 'Sete dias com os discípulos.', 'mar', true),
      parada('Ptolemaida', 32.927, 35.081, at(21, 7), 'Um dia com os irmãos.', 'mar'),
      parada('Cesareia Marítima', 32.5, 34.892, at(21, 8), 'Casa de Filipe; profeta Ágabo.', 'terra'),
      parada('Jerusalém', 31.7767, 35.2345, at(21, 17), 'Chegada; dias depois, a prisão.', 'terra', true),
    ],
  },
  {
    id: 'paulo-roma',
    titulo: 'Viagem de Paulo a Roma',
    subtitulo: 'Atos 27–28 · Prisioneiro, naufrágio em Malta e Roma',
    cor: '#B45309',
    paradas: [
      parada('Cesareia Marítima', 32.5, 34.892, at(27, 1), 'Entregue ao centurião Júlio.', 'terra', true),
      parada('Sidom', 33.563, 35.371, at(27, 3), 'Permissão para visitar amigos.', 'mar'),
      parada('Mirra (Mira)', 36.259, 29.985, at(27, 5), 'Navio de Alexandria rumo à Itália.', 'mar', true),
      parada('Bons Portos (Creta)', 34.93, 24.8, at(27, 8), 'Paulo avisa do perigo.', 'mar'),
      parada('Malta', 35.958, 14.401, at(28, 1), 'Naufrágio; víbora e cura do pai de Públio.', 'mar', true),
      parada('Siracusa', 37.075, 15.286, at(28, 12), 'Três dias na Sicília.', 'mar'),
      parada('Régio', 38.111, 15.651, at(28, 13), 'Estreito de Messina.', 'mar'),
      parada('Putéoli', 40.826, 14.122, at(28, 13), 'Sete dias com os irmãos.', 'mar'),
      parada('Fórum de Ápio', 41.548, 13.003, at(28, 15), 'Irmãos de Roma vêm ao encontro.'),
      parada('Três Vendas', 41.68, 12.87, at(28, 15), 'Paulo cobra ânimo.'),
      parada('Roma', 41.8902, 12.4922, at(28, 16), 'Dois anos pregando o Reino.', 'terra', true),
    ],
  },
];
