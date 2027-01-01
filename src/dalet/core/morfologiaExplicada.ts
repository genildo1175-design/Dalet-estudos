/**
 * Morfologia explicada em português simples (Interlinear Fase 1,
 * 1 jan 2027): traduz o código morfológico já existente no token
 * (OSHB/MorphHB no hebraico, MorphGNT no grego) para linguagem de
 * estudo, sem criar base nova nem duplicar a camada Morfologia.
 * Código desconhecido volta vazio: a tela mostra só o código,
 * nunca uma explicação inventada.
 */

const HEB_TRONCO: Record<string, string> = {
  q: 'Qal (forma simples, ativa)',
  N: 'Nifal (passiva/reflexiva do Qal)',
  p: 'Piel (ativa intensiva)',
  P: 'Pual (passiva do Piel)',
  h: 'Hifil (causativa: fazer alguém fazer)',
  H: 'Hofal (passiva do Hifil)',
  t: 'Hitpael (reflexiva)',
  o: 'Polel/Polel-like (ativa)',
  O: 'Polal (passiva)',
  r: 'Hitpolel (reflexiva)',
  m: 'Poel (ativa)',
  M: 'Poal (passiva)',
  k: 'Pilpel (ativa)',
  K: 'Pulpal (passiva)',
  Q: 'Qal passivo',
  l: 'Pilpel-like',
  L: 'Polpal',
  f: 'Hitpalpel',
  D: 'Nitpael',
  j: 'Pealal',
  i: 'Pilel',
  u: 'Hotpaal',
  c: 'Tifil',
  v: 'Hishtafel',
  w: 'Nitpalel',
  y: 'Nithpael',
  z: 'Hithpael',
};

const HEB_FORMA: Record<string, string> = {
  p: 'perfeito (ação apresentada como completa)',
  q: 'perfeito com vav consecutivo (sequência narrativa)',
  i: 'imperfeito (ação aberta, futura ou habitual)',
  w: 'imperfeito com vav consecutivo (narrativa: “e então…”)',
  h: 'coortativo (desejo/resolução: “deixe-me…”)',
  j: 'jussivo (ordem indireta: “que ele…”)',
  v: 'imperativo (ordem direta)',
  r: 'particípio ativo',
  s: 'particípio passivo',
  a: 'infinitivo absoluto',
  c: 'infinitivo construto',
};

const HEB_PESSOA: Record<string, string> = {
  '1': '1ª pessoa',
  '2': '2ª pessoa',
  '3': '3ª pessoa',
};
const HEB_GENERO: Record<string, string> = {
  m: 'masculino',
  f: 'feminino',
  c: 'comum (masculino ou feminino)',
  b: 'ambos os gêneros',
};
const HEB_NUMERO: Record<string, string> = {
  s: 'singular',
  p: 'plural',
  d: 'dual (par)',
};
const HEB_ESTADO: Record<string, string> = {
  a: 'estado absoluto',
  c: 'estado construto (ligado ao nome seguinte: “de…”)',
  d: 'com artigo definido',
};

function explicarParteHebraica(parte: string): string | null {
  if (!parte) return null;
  const p = parte.startsWith('H') ? parte.slice(1) : parte;
  if (p === 'C') return 'conjunção prefixada (e/mas/então)';
  if (p === 'R') return 'preposição';
  if (p === 'Rd') return 'preposição com artigo';
  if (p === 'D') return 'advérbio';
  if (p === 'To') return 'marca do objeto direto definido (não se traduz)';
  if (p === 'Td') return 'artigo definido (o/a/os/as)';
  if (p === 'Tr') return 'partícula relativa';
  if (p === 'Ti') return 'partícula interrogativa';
  if (p === 'Tm') return 'partícula demonstrativa';
  if (p === 'Tn') return 'partícula negativa';
  if (p === 'Ta') return 'partícula de afirmação';
  if (p === 'Te') return 'partícula de exortação';
  if (p === 'Tj') return 'interjeição';
  if (p === 'Sh') return 'sufixo direcional (movimento para)';
  if (p === 'Sn') return 'sufixo paragogico (ênfase)';
  if (p.startsWith('Sp')) {
    const resto = p.slice(2);
    const pessoa = HEB_PESSOA[resto[0]] ?? '';
    const genero = HEB_GENERO[resto[1]] ?? '';
    const numero = HEB_NUMERO[resto[2]] ?? '';
    return ['sufixo pronominal', pessoa, genero, numero].filter(Boolean).join(', ');
  }
  if (p.startsWith('V')) {
    const tronco = HEB_TRONCO[p[1]];
    const forma = HEB_FORMA[p[2]];
    if (!tronco && !forma) return null;
    const resto = p.slice(3);
    const pessoa = HEB_PESSOA[resto[0]] ?? '';
    const genero = HEB_GENERO[resto[1]] ?? '';
    const numero = HEB_NUMERO[resto[2]] ?? '';
    const estado = HEB_ESTADO[resto[2]] && !numero ? HEB_ESTADO[resto[2]] : '';
    return ['verbo', tronco, forma, pessoa, genero, numero || estado]
      .filter(Boolean)
      .join(', ');
  }
  if (p.startsWith('N') || p.startsWith('A')) {
    const tipo = p[0] === 'N' ? 'substantivo' : 'adjetivo';
    const genero = HEB_GENERO[p[2]] ?? '';
    const numero = HEB_NUMERO[p[3]] ?? '';
    const estado = HEB_ESTADO[p[4]] ?? '';
    const proprio = p[1] === 'p' ? 'nome próprio' : '';
    return [proprio || tipo, genero, numero, estado].filter(Boolean).join(', ');
  }
  if (p.startsWith('P')) return 'pronome';
  return null;
}

const GRE_CASO: Record<string, string> = {
  N: 'nominativo (sujeito)',
  G: 'genitivo (posse/origem: “de”)',
  D: 'dativo (objeto indireto/meio: “a/para/com”)',
  A: 'acusativo (objeto direto)',
  V: 'vocativo (chamado direto)',
};
const GRE_NUMERO: Record<string, string> = { S: 'singular', P: 'plural' };
const GRE_GENERO: Record<string, string> = {
  M: 'masculino',
  F: 'feminino',
  N: 'neutro',
};
const GRE_TEMPO: Record<string, string> = {
  P: 'presente (ação em curso)',
  I: 'imperfeito (ação em curso no passado)',
  F: 'futuro',
  A: 'aoristo (ação vista como um todo)',
  X: 'perfeito (resultado presente de ação passada)',
  Y: 'mais-que-perfeito',
};
const GRE_VOZ: Record<string, string> = {
  A: 'voz ativa',
  M: 'voz média (sujeito envolvido na ação)',
  P: 'voz passiva',
  D: 'voz média/passiva deponente',
  O: 'voz passiva deponente',
  N: 'voz média deponente',
  E: 'voz média ou passiva',
  Q: 'voz média deponente',
  R: 'voz passiva deponente',
};
const GRE_MODO: Record<string, string> = {
  I: 'indicativo (fato)',
  S: 'subjuntivo (possibilidade/propósito)',
  O: 'optativo (desejo)',
  M: 'imperativo (ordem)',
  N: 'infinitivo',
  P: 'particípio',
};

function explicarGrego(codigo: string): string | null {
  const c = codigo.trim().toUpperCase();
  const simples: Record<string, string> = {
    PREP: 'preposição (o caso seguinte mostra o sentido)',
    CONJ: 'conjunção',
    ADV: 'advérbio',
    PRT: 'partícula',
    COND: 'partícula condicional (se)',
    INJ: 'interjeição',
    ARAM: 'palavra aramaica transliterada',
    HEB: 'palavra hebraica transliterada',
  };
  if (simples[c]) return simples[c];
  const m = /^([A-Z]+)-([A-Z]{2,3})(?:-([123][SP]|[A-Z]{3}|[123]))?$/.exec(c);
  if (!m) return null;
  const [, classe, meio, fim] = m;
  if (classe === 'V') {
    const tempo = GRE_TEMPO[meio[0]];
    const voz = GRE_VOZ[meio[1]];
    const modo = GRE_MODO[meio[2]];
    if (!tempo && !voz && !modo) return null;
    const partes = ['verbo', tempo, voz, modo];
    if (fim && /^[123][SP]$/.test(fim)) {
      partes.push(`${fim[0]}ª pessoa`, GRE_NUMERO[fim[1]]);
    } else if (fim && fim.length === 3) {
      partes.push(GRE_CASO[fim[0]], GRE_NUMERO[fim[1]], GRE_GENERO[fim[2]]);
    }
    return partes.filter(Boolean).join(', ');
  }
  const nomes: Record<string, string> = {
    N: 'substantivo',
    A: 'adjetivo',
    T: 'artigo definido',
    P: 'pronome',
    R: 'pronome relativo',
    D: 'pronome demonstrativo',
    I: 'pronome interrogativo/indefinido',
    X: 'pronome indefinido',
    F: 'pronome reflexivo',
    S: 'pronome possessivo',
    C: 'pronome recíproco',
    Q: 'pronome correlativo',
    K: 'pronome correlativo',
  };
  const nome = nomes[classe];
  if (!nome) return null;
  // P-NS, P-DP: pessoa sem gênero.
  if (/^[123][SP]$/.test(meio.slice(0, 2)) && meio.length === 3 && !GRE_CASO[meio[0]]) {
    return [nome, `${meio[0]}ª pessoa`, GRE_NUMERO[meio[1]]].filter(Boolean).join(', ');
  }
  return [nome, GRE_CASO[meio[0]], GRE_NUMERO[meio[1]], GRE_GENERO[meio[2]]]
    .filter(Boolean)
    .join(', ');
}

/**
 * Explica o código morfológico do token em português simples.
 * `testament`: 'AT' hebraico (código OSHB, partes separadas por /),
 * 'NT' grego (código MorphGNT). Vazio quando não sabe explicar.
 */
export function explicarMorfologia(
  codigo: string,
  testament: 'AT' | 'NT',
): string {
  const c = (codigo ?? '').trim();
  if (!c) return '';
  if (testament === 'NT') return explicarGrego(c) ?? '';
  const partes = c.split('/').map(explicarParteHebraica).filter(Boolean);
  return partes.join(' + ');
}
