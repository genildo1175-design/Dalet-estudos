/**
 * Texto da busca universal: normalização sem acento/caixa, quebra em
 * palavras de conteúdo (pergunta vira termos), plural simples,
 * sinônimos controlados, erro de digitação simples e pontuação.
 *
 * Funções puras, sem React nem rede, para testar a lógica isolada.
 */

import type { BuscaItemIndice } from './buscaTipos';

/** Sem acento, minúsculo, espaços colapsados. */
export function normalizarBusca(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/** Palavras de pergunta/ligação que não são o assunto buscado. */
const PALAVRAS_VAZIAS = new Set([
  'a', 'o', 'as', 'os', 'um', 'uma', 'uns', 'umas', 'de', 'do', 'da',
  'dos', 'das', 'em', 'no', 'na', 'nos', 'nas', 'ao', 'aos', 'a', 'e',
  'ou', 'que', 'quem', 'foi', 'foram', 'era', 'eram', 'sao', 'é', 'ser',
  'qual', 'quais', 'onde', 'quando', 'como', 'porque', 'por', 'para',
  'com', 'sem', 'sobre', 'significa', 'significado', 'quer', 'dizer',
  'me', 'mostra', 'mostrar', 'busca', 'buscar', 'procura', 'procurar',
  'tem', 'na', 'biblia', 'biblico', 'biblica', 'versiculo', 'versiculos',
]);

/**
 * Sinônimos controlados (poucos, bíblicos e seguros): buscar um
 * também procura o outro no índice do acervo. Não inventa equivalência
 * teológica — são só formas de dizer a mesma coisa.
 */
const SINONIMOS: Record<string, string[]> = {
  oracao: ['prece', 'suplica', 'intercessao'],
  prece: ['oracao'],
  louvor: ['adoracao', 'canto', 'hino'],
  adoracao: ['louvor'],
  salvacao: ['redencao'],
  redencao: ['salvacao'],
  pecado: ['transgressao', 'iniquidade'],
  alianca: ['pacto', 'concerto'],
  pacto: ['alianca'],
  concerto: ['alianca'],
  templo: ['santuario'],
  santuario: ['templo', 'tabernaculo'],
  tabernaculo: ['tenda', 'santuario'],
  sacerdote: ['sacerdocio'],
  sacerdocio: ['sacerdote'],
  profecia: ['profeta'],
  milagre: ['sinal', 'maravilha'],
  ressurreicao: ['ressuscitou'],
  batismo: ['batizar'],
  ceia: ['eucaristia'],
  apocalipse: ['revelacao'],
  revelacao: ['apocalipse'],
  genesis: ['criacao'],
  exodo: ['saida do egito'],
  patriarca: ['patriarcas'],
  apostolo: ['apostolos'],
  discipulo: ['discipulos'],
  evangelho: ['boas novas'],
  lei: ['tora', 'mandamentos'],
  tora: ['lei', 'pentateuco'],
  pentateuco: ['tora', 'lei'],
  salmo: ['salmos'],
  salmos: ['salmo'],
  parabola: ['parabolas'],
  fariseu: ['fariseus'],
  saduceu: ['saduceus'],
  escriba: ['escribas'],
  gentio: ['gentios', 'nacoes'],
  nacoes: ['gentios'],
  jerusalem: ['siao'],
  siao: ['jerusalem'],
  egito: ['farao'],
  farao: ['egito'],
  diluvio: ['arca de noe'],
  arca: ['noe'],
  cruz: ['crucificacao'],
  crucificacao: ['cruz'],
  graca: ['favor'],
  fe: ['crer', 'confianca'],
  amor: ['caridade'],
  caridade: ['amor'],
  espirito: ['espirito santo'],
  santo: ['santidade'],
  santidade: ['santo'],
  igreja: ['assembleia', 'congregacao'],
  congregacao: ['igreja'],
  assembleia: ['igreja'],
  pastor: ['ovelha'],
  ovelha: ['pastor'],
  rei: ['reino'],
  reino: ['rei'],
  ceu: ['paraiso'],
  inferno: ['geena'],
  anjo: ['anjos', 'mensageiro'],
  demonio: ['diabo', 'satanas'],
  diabo: ['satanas', 'demonio'],
  satanas: ['diabo'],
  messias: ['cristo', 'ungido'],
  cristo: ['messias', 'ungido'],
  ungido: ['cristo', 'messias'],
};

/** Radical simples: plural comum do português (filisteus→filisteu). */
export function radicalBusca(palavra: string): string {
  if (palavra.length > 5 && palavra.endsWith('oes')) {
    return `${palavra.slice(0, -3)}ao`;
  }
  if (palavra.length > 5 && palavra.endsWith('aes')) {
    return `${palavra.slice(0, -3)}ao`;
  }
  if (palavra.length > 4 && palavra.endsWith('es')) {
    return palavra.slice(0, -2);
  }
  if (palavra.length > 3 && palavra.endsWith('s')) {
    return palavra.slice(0, -1);
  }
  return palavra;
}

/** Palavras de conteúdo da consulta, já normalizadas e sem vazias. */
export function palavrasConsulta(consulta: string): string[] {
  const normalizada = normalizarBusca(consulta).replace(/[?!.,;:"'()]/g, ' ');
  const palavras = normalizada.split(/\s+/).filter(Boolean);
  const conteudo = palavras.filter(
    (palavra) => palavra.length >= 2 && !PALAVRAS_VAZIAS.has(palavra),
  );
  // Consulta só de palavras vazias/curtas ("fé" tem 2, fica): usa tudo.
  return conteudo.length > 0 ? conteudo : palavras;
}

/** Expande cada palavra com sinônimos controlados (sem repetir). */
export function expandirSinonimos(palavras: string[]): string[] {
  const saida = new Set<string>();
  for (const palavra of palavras) {
    saida.add(palavra);
    for (const sinonimo of SINONIMOS[palavra] ?? []) {
      for (const parte of sinonimo.split(' ')) saida.add(parte);
    }
  }
  return [...saida];
}

/** Distância de edição até 1 (troca, falta ou sobra uma letra). */
export function erroSimples(a: string, b: string): boolean {
  if (a === b) return true;
  const diferenca = Math.abs(a.length - b.length);
  if (diferenca > 1) return false;
  if (diferenca === 0) {
    let trocas = 0;
    for (let i = 0; i < a.length; i += 1) {
      if (a[i] !== b[i]) trocas += 1;
      if (trocas > 1) return false;
    }
    return trocas === 1;
  }
  const [curta, longa] = a.length < b.length ? [a, b] : [b, a];
  let i = 0;
  let j = 0;
  let pulou = false;
  while (i < curta.length && j < longa.length) {
    if (curta[i] === longa[j]) {
      i += 1;
      j += 1;
    } else if (!pulou) {
      pulou = true;
      j += 1;
    } else {
      return false;
    }
  }
  return true;
}

export function palavrasDe(textoNorm: string): string[] {
  return textoNorm.split(/[^a-z0-9\u0590-\u05ff\u0370-\u03ff]+/).filter(Boolean);
}

/**
 * Quanto uma palavra da consulta casa num texto normalizado:
 * 4 = palavra exata · 3 = radical/plural · 2 = começo de palavra ·
 * 1 = erro simples de digitação (só palavras longas) · 0 = não casa.
 */
export function casaPalavra(
  palavra: string,
  textoNorm: string,
  conjunto?: Set<string>,
): number {
  if (!palavra || !textoNorm) return 0;
  if (conjunto?.has(palavra)) return 4;
  const radical = radicalBusca(palavra);
  let melhor = 0;
  for (const candidata of conjunto ?? palavrasDe(textoNorm)) {
    if (candidata === palavra) return 4;
    if (radicalBusca(candidata) === radical) melhor = Math.max(melhor, 3);
    else if (palavra.length >= 3 && candidata.startsWith(palavra)) {
      melhor = Math.max(melhor, 2);
    } else if (
      palavra.length >= 5 &&
      candidata.length >= 5 &&
      erroSimples(palavra, candidata)
    ) {
      melhor = Math.max(melhor, 1);
    }
  }
  return melhor;
}

/**
 * Pontua um item do índice contra a consulta. Zero = fora.
 * Título pesa muito mais que corpo; frase exata no título é o topo.
 * Consulta com várias palavras exige quase todas casando em algum
 * campo (pergunta longa não pode trazer o acervo inteiro).
 */
export function pontuarItem(
  item: BuscaItemIndice,
  consultaNorm: string,
  palavras: string[],
): number {
  if (palavras.length === 0) return 0;
  let pontos = 0;

  if (consultaNorm.length >= 3 && item.tituloNorm === consultaNorm) {
    pontos += 1000;
  } else if (consultaNorm.length >= 3 && item.tituloNorm.startsWith(consultaNorm)) {
    pontos += 600;
  } else if (consultaNorm.length >= 3 && item.tituloNorm.includes(consultaNorm)) {
    pontos += 450;
  } else if (consultaNorm.length >= 3 && item.apelidosNorm.includes(consultaNorm)) {
    pontos += 320;
  }

  const expandidas = expandirSinonimos(palavras);
  let casadas = 0;
  const pre = item.palavrasPreCalculadas;
  for (const palavra of palavras) {
    const noTitulo = casaPalavra(palavra, item.tituloNorm, pre?.titulo);
    const nosApelidos = casaPalavra(palavra, item.apelidosNorm, pre?.apelidos);
    const noCorpo = casaPalavra(palavra, item.corpoNorm, pre?.corpo);
    let melhor = Math.max(noTitulo * 40, nosApelidos * 28, noCorpo * 10);
    if (melhor === 0) {
      // Sinônimo só vale como apoio, nunca mais que a palavra pedida.
      for (const sinonimo of expandidas) {
        if (sinonimo === palavra) continue;
        melhor = Math.max(
          melhor,
          casaPalavra(sinonimo, item.tituloNorm, pre?.titulo) * 18,
          casaPalavra(sinonimo, item.apelidosNorm, pre?.apelidos) * 12,
          casaPalavra(sinonimo, item.corpoNorm, pre?.corpo) * 4,
        );
      }
    }
    if (melhor > 0) casadas += 1;
    pontos += melhor;
  }

  // Exige a maioria das palavras de conteúdo; uma só palavra exige ela.
  const minimo = palavras.length <= 2 ? palavras.length : palavras.length - 1;
  if (casadas < minimo) return 0;
  if (casadas === palavras.length) pontos += 60;
  return pontos;
}

/**
 * Variantes acentuadas seguras para a busca remota ARC/CVC, que hoje
 * é sensível a acento sem SQL novo: "coracao" também procura
 * "coração". Só palavras comuns com acento certo; o resto vai como
 * a pessoa digitou. Limite honesto registrado na tela e no plano.
 */
const ACENTOS_SEGUROS: Record<string, string> = {
  coracao: 'coração',
  coracoes: 'corações',
  fe: 'fé',
  oracao: 'oração',
  oracoes: 'orações',
  espirito: 'espírito',
  graca: 'graça',
  salvacao: 'salvação',
  ressurreicao: 'ressurreição',
  ceu: 'céu',
  ceus: 'céus',
  agua: 'água',
  aguas: 'águas',
  arvore: 'árvore',
  gloria: 'glória',
  vitoria: 'vitória',
  misericordia: 'misericórdia',
  justica: 'justiça',
  alianca: 'aliança',
  bencao: 'bênção',
  bencaos: 'bênçãos',
  nacao: 'nação',
  nacoes: 'nações',
  geracao: 'geração',
  criacao: 'criação',
  palavra: 'palavra',
  senhor: 'senhor',
  anjo: 'anjo',
  profeta: 'profeta',
  apostolo: 'apóstolo',
  apostolos: 'apóstolos',
  discipulo: 'discípulo',
  discipulos: 'discípulos',
  jerusalem: 'jerusalém',
  belem: 'belém',
  nazare: 'nazaré',
  galileia: 'galileia',
  samaria: 'samaria',
  egito: 'egito',
  farao: 'faraó',
  moisés: 'moisés',
  moises: 'moisés',
  abraao: 'abraão',
  isaque: 'isaque',
  jaco: 'jacó',
  jose: 'josé',
  davi: 'davi',
  salomao: 'salomão',
  isaias: 'isaías',
  jeremias: 'jeremias',
  ezequiel: 'ezequiel',
  daniel: 'daniel',
  joao: 'joão',
  mateus: 'mateus',
  lucas: 'lucas',
  paulo: 'paulo',
  pedro: 'pedro',
  maria: 'maria',
  eden: 'éden',
  paraiso: 'paraíso',
  sabado: 'sábado',
  pascoa: 'páscoa',
  pentecostes: 'pentecostes',
  tabernaculo: 'tabernáculo',
  santuario: 'santuário',
  sacrificio: 'sacrifício',
  expiacao: 'expiação',
  redencao: 'redenção',
  perdao: 'perdão',
  arrependimento: 'arrependimento',
  batismo: 'batismo',
  evangelho: 'evangelho',
  parabola: 'parábola',
  parabolas: ['parábolas'].join(''),
  milagre: 'milagre',
  cura: 'cura',
  doenca: 'doença',
  morte: 'morte',
  vida: 'vida',
  verdade: 'verdade',
  caminho: 'caminho',
  luz: 'luz',
  trevas: 'trevas',
  treva: 'treva',
  amor: 'amor',
  paz: 'paz',
  alegria: 'alegria',
  esperanca: 'esperança',
  paciencia: 'paciência',
  bondade: 'bondade',
  fidelidade: 'fidelidade',
  mansidao: 'mansidão',
  dominio: 'domínio',
  tentacao: 'tentação',
  provacao: 'provação',
  perseguicao: 'perseguição',
  aflicao: 'aflição',
  consolacao: 'consolação',
  exortacao: 'exortação',
  edificacao: 'edificação',
  santificacao: 'santificação',
  justificacao: 'justificação',
  glorificacao: 'glorificação',
  predestinacao: 'predestinação',
  eleicao: 'eleição',
  vocacao: 'vocação',
  ministerio: 'ministério',
  sacerdocio: 'sacerdócio',
  profecia: 'profecia',
  visao: 'visão',
  sonho: 'sonho',
  revelacao: 'revelação',
  apocalipse: 'apocalipse',
  juizo: 'juízo',
  condenacao: 'condenação',
  inferno: 'inferno',
  abismo: 'abismo',
  serpente: 'serpente',
  dragao: 'dragão',
  besta: 'besta',
  anticristo: 'anticristo',
  tribulação: 'tribulação',
  tribulacao: 'tribulação',
  arrebatamento: 'arrebatamento',
  milenio: 'milênio',
  eternidade: 'eternidade',
  imortalidade: 'imortalidade',
  incorruptivel: 'incorruptível',
};

/**
 * Termos para a busca remota na Bíblia: o digitado e, quando a
 * palavra tem acento seguro conhecido, a forma acentuada. No máximo
 * 2 termos, para não multiplicar requisições no celular.
 */
export function termosBibliaRemota(consulta: string): string[] {
  const limpa = consulta.trim().replace(/\s+/g, ' ');
  if (!limpa) return [];
  const palavras = limpa.split(' ');
  if (palavras.length === 1) {
    const acentuada = ACENTOS_SEGUROS[normalizarBusca(limpa)];
    if (acentuada && acentuada !== limpa.toLowerCase()) {
      return [acentuada, limpa];
    }
    return [limpa];
  }
  // Expressão: acentua palavra a palavra só onde é seguro.
  const acentuada = palavras
    .map((palavra) => ACENTOS_SEGUROS[normalizarBusca(palavra)] ?? palavra)
    .join(' ');
  return acentuada !== limpa ? [acentuada, limpa] : [limpa];
}

/** Trecho curto ao redor da primeira palavra encontrada no corpo. */
export function trechoAoRedor(
  texto: string,
  palavras: string[],
  maximo = 160,
): string {
  const plano = texto.replace(/\s+/g, ' ').trim();
  if (plano.length <= maximo) return plano;
  const norm = normalizarBusca(plano);
  let posicao = -1;
  for (const palavra of palavras) {
    const achada = norm.indexOf(radicalBusca(palavra));
    if (achada >= 0 && (posicao < 0 || achada < posicao)) posicao = achada;
  }
  if (posicao < 0) return `${plano.slice(0, maximo)}…`;
  const inicio = Math.max(0, posicao - Math.floor(maximo / 3));
  const fim = Math.min(plano.length, inicio + maximo);
  return `${inicio > 0 ? '…' : ''}${plano.slice(inicio, fim)}${fim < plano.length ? '…' : ''}`;
}
