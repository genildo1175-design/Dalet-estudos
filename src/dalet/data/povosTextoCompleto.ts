/**
 * Povos em texto completo (piloto Persas + lotes 1 a 9,
 * 17 dez 2026).
 *
 * Registro leve e compartilhado: mora em data/ (core) porque as
 * duas telas que o usam são features distintas — Biblioteca
 * (biblioteca/) e Povos e Civilizações (civilizations/) — e
 * feature não importa feature (scripts/check-fronteiras.mjs).
 * O componente das abas mora em components/PovoLeituraAbas.tsx,
 * pelo mesmo motivo.
 *
 * Aqui só metadados (povo, palavras reais, selo, crédito): importar
 * este registro NÃO baixa texto nenhum. O texto de cada povo mora
 * em arquivo próprio (./povos/*.ts, chunk separado) e só entra por
 * import() preguiçoso quando a aba "Texto completo" abre — mesmo
 * desenho de notasMackintosh.ts.
 *
 * Cobertura honesta: Persas (piloto) + Cananeus, Filisteus e
 * Amorreus (lote 1) + Assírios e Babilônios (lote 2) +
 * Egípcios (lote 3), Hititas (lote 4), Fenícios (lote 5) e
 * Moabitas e Edomitas (lote 6), Amonitas e Midianitas
 * (lote 7, versões maiores: Jewish Encyclopedia e Hastings),
 * Gregos (lote 8, três artigos de Heidel numa leitura só) e
 * Romanos (lote 9, artigo longo de Allen) têm texto
 * completo (15 de 15, Povos fechado).
 */

/** Aba escolhida nos Povos, salva no aparelho (vale nos dois lugares). */
export const CHAVE_ABA_POVOS = 'dalet-povos-aba-v1';

export type PovoAba = 'resumo' | 'completo';

export interface PovoTextoCompletoMeta {
  povoId: string;
  /**
   * Ano (ou período) da obra-fonte deste povo, como ele entra na
   * linha itálica de procedência (linhaFontePovo). É por povo
   * porque nem toda fonte é a ISBE de 1915: Amonitas são de 1901
   * (The Jewish Encyclopedia) e Midianitas de 1898–1904 (Hastings).
   * Povo novo declara o ano da obra dele aqui; nenhum componente
   * fixa ano.
   */
  anoFonte: string;
  /**
   * Palavras reais do texto que entra no aplicativo: abertura +
   * títulos das partes + parágrafos + conclusão + fontes, contadas
   * por espaço (conferido em scripts/check-biblioteca.ts).
   */
  palavras: number;
  /** Selo visível na aba completa, uma vez só. */
  selo: string;
  /** Crédito com obra/autor/ano e aviso de fonte antiga, uma vez só. */
  credito: string;
}

export interface PovoTextoCompletoParte {
  titulo: string;
  paragrafos: string[];
  citacao?: string;
}

/** Texto completo na mesma forma da leitura da Biblioteca. */
export interface PovoTextoCompleto {
  abertura: string;
  partes: PovoTextoCompletoParte[];
  conclusao: string;
  fontes: string[];
}

export const POVOS_TEXTO_COMPLETO_METAS: PovoTextoCompletoMeta[] = [
  {
    povoId: 'persas',
    anoFonte: '1915',
    palavras: 1932,
    selo: 'Tradução por IA · não revisada',
    credito:
      'W. St. Clair Tisdall (1859–1928), artigo “PERSIANS”, The International Standard Bible Encyclopaedia, edição de 1915, vol. IV, pp. 2335–2337. Fonte antiga, de 1915: datas e juízos são os do autor na época, sem atualização. Original em domínio público; tradução nossa.',
  },
  {
    povoId: 'cananeus',
    anoFonte: '1915',
    palavras: 3492,
    selo: 'Tradução por IA · não revisada',
    credito:
      'A. H. Sayce (1845–1933), artigo “CANAAN, CANAANITES”, The International Standard Bible Encyclopaedia, edição de 1915, vol. I, pp. 549–552. Fonte antiga, de 1915: datas e juízos são os do autor na época, sem atualização. Original em domínio público; tradução nossa.',
  },
  {
    povoId: 'filisteus',
    anoFonte: '1915',
    palavras: 4179,
    selo: 'Tradução por IA · não revisada',
    credito:
      'C. R. Conder (1848–1910), artigo “PHILISTINES”, The International Standard Bible Encyclopaedia, edição de 1915, vol. IV, pp. 2376–2380. Fonte antiga, de 1915: a tese do autor sobre a origem dos filisteus é datada e contestada hoje, mantida como ele a escreveu, sem atualização. Original em domínio público; tradução nossa.',
  },
  {
    povoId: 'amorreus',
    anoFonte: '1915',
    palavras: 1641,
    selo: 'Tradução por IA · não revisada',
    credito:
      'A. H. Sayce (1845–1933), artigo “AMORITES”, The International Standard Bible Encyclopaedia, edição de 1915, vol. I. Fonte antiga, de 1915: datas e juízos são os do autor na época, sem atualização. Original em domínio público; tradução nossa.',
  },
  {
    povoId: 'assirios',
    anoFonte: '1915',
    palavras: 5262,
    selo: 'Tradução por IA · não revisada',
    credito:
      'A. H. Sayce (1845–1933), artigo “ASSYRIA”, The International Standard Bible Encyclopaedia, edição de 1915, vol. I, pp. 290–295. Fonte antiga, de 1915: datas e juízos são os do autor na época, sem atualização. Original em domínio público; tradução nossa.',
  },
  {
    povoId: 'babilonios',
    anoFonte: '1915',
    palavras: 1945,
    selo: 'Tradução por IA · não revisada',
    credito:
      'T. G. Pinches (1856–1934), artigo “CHALDEA; CHALDEANS”, The International Standard Bible Encyclopaedia, edição de 1915, vol. I, pp. 589–591. Fonte antiga, de 1915: datas e juízos são os do autor na época, sem atualização. Original em domínio público; tradução nossa.',
  },
  {
    povoId: 'egipcios',
    anoFonte: '1915',
    palavras: 10981,
    selo: 'Tradução por IA · não revisada',
    credito:
      'W. M. Flinders Petrie (1853–1942), artigo “EGYPT”, The International Standard Bible Encyclopaedia, edição de 1915, vol. II, pp. 906–915. Fonte antiga, de 1915: datas, cronologias e juízos são os do autor na época, sem atualização. Original em domínio público; tradução nossa.',
  },
  {
    povoId: 'hititas',
    anoFonte: '1915',
    palavras: 6475,
    selo: 'Tradução por IA · não revisada',
    credito:
      'C. R. Conder (1848–1910), artigo “HITTITES”, The International Standard Bible Encyclopaedia, edição de 1915, vol. III, pp. 1395–1402. Fonte antiga, de 1915, anterior à decifração plena do hitita: a tese do autor sobre origem e língua dos hititas está superada hoje, mantida como ele a escreveu, sem atualização. Original em domínio público; tradução nossa.',
  },
  {
    povoId: 'fenicios',
    anoFonte: '1915',
    palavras: 6900,
    selo: 'Tradução por IA · não revisada',
    credito:
      'Harvey Porter (1844/45–1923), artigo “PHOENICIA; PHOENICIANS”, The International Standard Bible Encyclopaedia, edição de 1915, vol. IV, pp. 2386–2391. Fonte antiga, de 1915: datas e juízos são os do autor na época, sem atualização. Original em domínio público; tradução nossa.',
  },
  {
    povoId: 'moabitas',
    anoFonte: '1915',
    palavras: 1890,
    selo: 'Tradução por IA · não revisada',
    credito:
      'Harvey Porter (1844/45–1923), artigo “MOAB, MOABITES”, The International Standard Bible Encyclopaedia, edição de 1915, vol. III, pp. 2069–2071. Fonte antiga, de 1915: datas e juízos são os do autor na época, sem atualização. Original em domínio público; tradução nossa.',
  },
  {
    povoId: 'edomitas',
    anoFonte: '1915',
    palavras: 1445,
    selo: 'Tradução por IA · não revisada',
    credito:
      'William Ewing (1857–1932), artigo “EDOM, EDOMITES”, The International Standard Bible Encyclopaedia, edição de 1915, vol. II, pp. 899–900. Fonte antiga, de 1915: datas e juízos são os do autor na época, sem atualização. Original em domínio público; tradução nossa.',
  },
  {
    povoId: 'amonitas',
    anoFonte: '1901',
    palavras: 1795,
    selo: 'Tradução por IA · não revisada',
    credito:
      'W. Max Müller (1862–1919) e Kaufmann Kohler (1843–1926), artigo “AMMON, AMMONITES”, The Jewish Encyclopedia, edição original de 1901–1906, vol. I, 1901, pp. 523–525. Fonte antiga, de 1901: datas, grafias e juízos são os dos autores na época, sem atualização. Original em domínio público; tradução nossa.',
  },
  {
    povoId: 'midianitas',
    anoFonte: '1898–1904',
    palavras: 2061,
    selo: 'Tradução por IA · não revisada',
    credito:
      'Arthur Thomas Chapman (1840–1913), artigo “MIDIAN, MIDIANITES”, A Dictionary of the Bible, editado por James Hastings, primeira edição de 1898–1904, vol. III, pp. 365–366. Fonte antiga, do início do século XX: o tom analítico/crítico do autor e as teses da época foram mantidos, sem atualização. Original em domínio público; tradução nossa.',
  },
  {
    povoId: 'gregos',
    anoFonte: '1915',
    palavras: 6502,
    selo: 'Tradução por IA · não revisada',
    credito:
      'William Arthur Heidel (1868–1941), três artigos numa leitura só, na ordem: “GRECIANS; GREEKS” (pp. 1294–1295), “GREECE; GRAECIA” (pp. 1295–1297) e “HELLENISM; HELLENIST” (pp. 1371–1373), The International Standard Bible Encyclopaedia, edição de 1915, vol. II. Fonte antiga, de 1915: datas, teses e juízos são os do autor na época, sem atualização. Original em domínio público; tradução nossa.',
  },
  {
    povoId: 'romanos',
    anoFonte: '1915',
    palavras: 6270,
    selo: 'Tradução por IA · não revisada',
    credito:
      'George Henry Allen (1876–1950; a data da morte consta só de catálogos, sem obituário localizado), artigo “ROME”, The International Standard Bible Encyclopaedia, edição de 1915, vol. IV, pp. 2618–2623. Fonte antiga, de 1915: datas, teses e juízos são os do autor na época, sem atualização. Original em domínio público; tradução nossa.',
  },
];

const CARREGADORES: Record<
  string,
  () => Promise<{ default: PovoTextoCompleto }>
> = {
  persas: () => import('./povos/persas'),
  cananeus: () => import('./povos/cananeus'),
  filisteus: () => import('./povos/filisteus'),
  amorreus: () => import('./povos/amorreus'),
  assirios: () => import('./povos/assirios'),
  babilonios: () => import('./povos/babilonios'),
  egipcios: () => import('./povos/egipcios'),
  hititas: () => import('./povos/hititas'),
  fenicios: () => import('./povos/fenicios'),
  moabitas: () => import('./povos/moabitas'),
  edomitas: () => import('./povos/edomitas'),
  amonitas: () => import('./povos/amonitas'),
  midianitas: () => import('./povos/midianitas'),
  gregos: () => import('./povos/gregos'),
  romanos: () => import('./povos/romanos'),
};

export function metaTextoCompletoPovo(
  povoId: string,
): PovoTextoCompletoMeta | null {
  return (
    POVOS_TEXTO_COMPLETO_METAS.find((meta) => meta.povoId === povoId) ?? null
  );
}

export function temTextoCompletoPovo(povoId: string): boolean {
  return metaTextoCompletoPovo(povoId) !== null;
}

/**
 * Linha itálica de procedência de um povo com texto completo —
 * a correção de 17 dez 2026: a linha dizia "fonte de 1915" para
 * todos, inclusive Amonitas (1901) e Midianitas (1898–1904),
 * porque o ano estava fixo no catálogo da Biblioteca. Agora o
 * ano sai do metadado de cada povo (anoFonte); povo novo ganha
 * a linha certa só de declarar o ano da obra dele. Sem
 * metadado devolve null: povo sem texto completo não ganha
 * linha de tradução.
 */
export function linhaFontePovo(povoId: string): string | null {
  const meta = metaTextoCompletoPovo(povoId);
  if (!meta) return null;
  return `Resumo editorial · texto completo: tradução por IA de fonte de ${meta.anoFonte}, não revisada`;
}

/** Minutos do texto completo (≈180 palavras/min, como na Biblioteca). */
export function minutosTextoCompletoPovo(povoId: string): number | null {
  const meta = metaTextoCompletoPovo(povoId);
  if (!meta) return null;
  return Math.max(1, Math.round(meta.palavras / 180));
}

/**
 * Campos da ficha nossa que formam o Resumo de um povo. Estrutural
 * de propósito: este registro é core (data/) e não importa o
 * contrato da feature Civilizações; quem chama passa o povo inteiro
 * e só estes campos são lidos.
 */
export interface PovoResumoCampos {
  historicalOrigin: string;
  geographicLocation: string;
  politicalOrganization: string;
  customs: string;
  religion: string;
  economy: string;
  relationsWithIsrael: string;
  biblicalEvents: string[];
}

/**
 * Minutos do Resumo de um povo, das palavras reais da ficha nossa
 * (≈180 palavras/min). Fonte única: o catálogo da Biblioteca e a
 * ficha do módulo Povos calculam o tempo do Resumo por aqui, para
 * os dois lugares nunca divergirem.
 */
export function minutosResumoPovo(povo: PovoResumoCampos): number {
  const palavras = [
    povo.historicalOrigin,
    povo.geographicLocation,
    povo.politicalOrganization,
    povo.customs,
    povo.religion,
    povo.economy,
    povo.relationsWithIsrael,
    ...povo.biblicalEvents,
  ]
    .join(' ')
    .split(/\s+/)
    .filter((palavra) => palavra.length > 0).length;
  return Math.max(1, Math.round(palavras / 180));
}

/**
 * Minutos da aba aberta de um povo — a correção do cabeçalho que
 * ficava no tempo do Resumo com o Texto completo aberto (achado na
 * verificação do piloto Persas, 17 dez 2026). Resumo: o tempo da
 * ficha nossa, calculado por quem chama (minutosResumoPovo ou o
 * catálogo). Texto completo: o tempo das palavras reais do texto
 * completo; povo ainda sem texto completo mantém o tempo do
 * Resumo, junto do estado honesto. Nenhum número fixo: lote novo
 * entra pelo metadado e o tempo acompanha sozinho.
 */
/**
 * Rótulo de tempos de um cartão de povo — a correção do cartão
 * que mostrava só "1 min de leitura" (o Resumo) mesmo com texto
 * completo de 19/23/9/11 min (achado na verificação do lote 1,
 * 17 dez 2026). Com texto completo, os dois tempos com verdade;
 * sem texto, só o tempo do Resumo, nomeado como resumo para não
 * prometer o que ainda não há. Fonte única do formato: cartão da
 * prateleira, capa, busca, continuar lendo e cartão do módulo
 * Povos leem daqui; lote novo entra pelo metadado e o rótulo
 * acompanha sozinho, sem número fixo.
 */
export function rotuloTemposPovo(
  povoId: string,
  minutosResumo: number,
): string {
  const minutosCompleto = minutosTextoCompletoPovo(povoId);
  return minutosCompleto
    ? `Resumo ${minutosResumo} min · Texto completo ${minutosCompleto} min`
    : `Resumo ${minutosResumo} min`;
}

export function minutosAbaPovo(
  povoId: string,
  aba: PovoAba,
  minutosResumo: number,
): number {
  if (aba !== 'completo') return minutosResumo;
  return minutosTextoCompletoPovo(povoId) ?? minutosResumo;
}

/**
 * Cobertura calculada do registro: quantos povos têm texto
 * completo, sobre o total que quem chama conhece (a coleção da
 * Biblioteca ou o catálogo do módulo). Nenhum número fixo na tela.
 */
export function coberturaTextoCompletoPovos(totalPovos: number): {
  comTexto: number;
  total: number;
} {
  return { comTexto: POVOS_TEXTO_COMPLETO_METAS.length, total: totalPovos };
}

/**
 * Carrega o texto completo do povo (chunk próprio). Povo sem
 * metadado devolve null sem baixar nada; falha de chunk sobe como
 * erro para a tela mostrar "Tentar de novo" (falha nunca vira
 * ausência).
 */
export async function carregarTextoCompletoPovo(
  povoId: string,
): Promise<PovoTextoCompleto | null> {
  const carregar = CARREGADORES[povoId];
  if (!carregar || !temTextoCompletoPovo(povoId)) return null;
  const modulo = await carregar();
  return modulo.default;
}
