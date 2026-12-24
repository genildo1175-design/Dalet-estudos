/**
 * Clássicos da fé em texto completo (22 dez 2026, LOCAL).
 *
 * Registro leve: metadados das leituras de Clássicos da fé que já
 * têm texto completo traduzido além do resumo de 1 minuto. O texto
 * de cada obra mora em arquivo próprio (./classicos/*.ts) e só
 * baixa ao abrir a leitura — mesmo desenho de notasMackintosh.ts.
 * Importar este registro NÃO baixa texto nenhum.
 *
 * Cobertura honesta: Andrew Murray, "Abide in Christ" (1882),
 * obra completa, as 31 meditações; D. L. Moody, os quatro
 * textos da prateleira completos — os dois de "Short Talks"
 * (1900), "Stones to Be Rolled Away" (1877) e "What Must
 * I Do?" (1877); Jonathan Edwards, "Pecadores nas mãos de um
 * Deus irado" (1741), reaproveitando o texto da Pregação sem
 * duplicar; John Wesley, os quatro sermões da prateleira
 * completos — "Salvation by Faith" (Sermão 1, 1738), "The
 * Almost Christian" (Sermão 2, 1741), "The Means of Grace"
 * (Sermão 16) e "The New Birth" (Sermão 45). O resumo
 * atual fica como aba Resumo; o texto completo entra ao lado,
 * na aba Texto completo.
 *
 * Fontes: edições Fleming H. Revell, originais em domínio
 * público, texto via Internet Archive; Wesley, "Sermons on
 * Several Occasions", texto da edição de 1872 via CCEL
 * (Christian Classics Ethereal Library). Andrew Murray
 * (1828–1917), D. L. Moody (1837–1899) e John Wesley
 * (1703–1791) morreram há mais de 70 anos: originais livres
 * também no Brasil. Tradução nossa por IA, não revisada;
 * nenhuma tradução portuguesa moderna foi consultada. Murray
 * escreve na tradição devocional reformada de santidade (vida
 * de permanência e entrega total a Cristo); Moody, no
 * evangelismo prático e direto das suas campanhas; Wesley, na
 * tradição metodista, com a santidade de coração e vida como
 * fruto da fé.
 */

export interface ClassicoTextoCompletoMeta {
  /** Id do item em classicSermonsStudies.ts. */
  fonteId: string;
  /** Cobertura declarada na tela, ex.: "Obra completa · 31 meditações". */
  cobertura: string;
  /** Palavras reais do texto completo (abertura + partes + fecho). */
  palavras: number;
  /** Selo visível na aba completa, uma vez só. */
  selo: string;
  /** Crédito com obra/autor/fonte, uma vez só. */
  credito: string;
}

export interface ClassicoTextoCompletoParte {
  titulo: string;
  paragrafos: string[];
  citacao?: string;
}

export interface ClassicoTextoCompleto {
  abertura: string;
  partes: ClassicoTextoCompletoParte[];
  conclusao: string;
}

export const CLASSICOS_TEXTO_COMPLETO_METAS: ClassicoTextoCompletoMeta[] = [
  {
    fonteId: 'murray-permanecer-cristo',
    cobertura: 'Obra completa · 31 meditações',
    palavras: 52661,
    selo: 'Tradução por IA · não revisada',
    credito:
      'Andrew Murray (1828–1917), “Abide in Christ: Thoughts on the Blessed Life of Fellowship with the Son of God” (1882), edição Fleming H. Revell, 1895. Original em domínio público, texto via Internet Archive. Tradução nossa a partir do original inglês; nenhuma tradução portuguesa moderna foi consultada. Murray escreve na tradição devocional reformada de santidade: a vida cristã como permanência e entrega total a Cristo.',
  },
  {
    fonteId: 'moody-bencao-perdao',
    cobertura: 'Texto completo · Short Talks (1900)',
    palavras: 1462,
    selo: 'Tradução por IA · não revisada',
    credito:
      'D. L. Moody (1837–1899), “The Blessing of Sins Forgiven”, em “Short Talks”, edição Fleming H. Revell, 1900. Original em domínio público, texto via Internet Archive. Tradução nossa a partir do original inglês; nenhuma tradução portuguesa moderna foi consultada.',
  },
  {
    fonteId: 'moody-sete-andares',
    cobertura: 'Texto completo · Short Talks (1900)',
    palavras: 3219,
    selo: 'Tradução por IA · não revisada',
    credito:
      'D. L. Moody (1837–1899), “The Seven Walks of Ephesians”, em “Short Talks”, edição Fleming H. Revell, 1900. Original em domínio público, texto via Internet Archive. Tradução nossa a partir do original inglês; nenhuma tradução portuguesa moderna foi consultada.',
  },
  {
    fonteId: 'moody-pedra-removida',
    cobertura: 'Texto completo · New Sermons (1877)',
    palavras: 2799,
    selo: 'Tradução por IA · não revisada',
    credito:
      'D. L. Moody (1837–1899), “Stones to Be Rolled Away”, em “New Sermons, Addresses and Prayers”, 1877, páginas 9–15, incluindo a oração final. Original em domínio público, texto via Internet Archive. Tradução nossa a partir do original inglês; nenhuma tradução portuguesa moderna foi consultada.',
  },
  {
    fonteId: 'moody-que-farei',
    cobertura: 'Texto completo · The Gospel Awakening (1877)',
    palavras: 2483,
    selo: 'Tradução por IA · não revisada',
    credito:
      'D. L. Moody (1837–1899), “What Must I Do?”, em “The Gospel Awakening”, 1877. Original em domínio público, texto via Internet Archive. Tradução nossa a partir do original inglês; nenhuma tradução portuguesa moderna foi consultada.',
  },
  {
    fonteId: 'edwards-pecadores-maos',
    cobertura: 'Texto completo · Enfield, 1741',
    palavras: 6913,
    selo: 'Tradução por IA · não revisada',
    credito:
      'Jonathan Edwards (1703–1758), “Sinners in the Hands of an Angry God”, pregado em Enfield, Connecticut, em 8 de julho de 1741, sobre Deuteronômio 32:35. Original em domínio público, transcrição conferida em jonathan-edwards.org. Tradução nossa a partir do original inglês; nenhuma tradução portuguesa moderna foi consultada. O mesmo texto está na seção Pregação, com narração.',
  },
  {
    fonteId: 'wesley-novo-nascimento',
    cobertura: 'Texto completo · Sermão 45',
    palavras: 5149,
    selo: 'Tradução por IA · não revisada',
    credito:
      'John Wesley (1703–1791), “The New Birth”, Sermão 45 em “Sermons on Several Occasions”, sobre João 3:7. Original em domínio público, texto da edição de 1872 via CCEL (Christian Classics Ethereal Library). Tradução nossa a partir do original inglês; nenhuma tradução portuguesa moderna foi consultada.',
  },
  {
    fonteId: 'wesley-quase-cristao',
    cobertura: 'Texto completo · Sermão 2 (1741)',
    palavras: 3510,
    selo: 'Tradução por IA · não revisada',
    credito:
      'John Wesley (1703–1791), “The Almost Christian”, Sermão 2 em “Sermons on Several Occasions”, pregado em Oxford em 25 de julho de 1741, sobre Atos 26:28. Original em domínio público, texto da edição de 1872 via CCEL (Christian Classics Ethereal Library). Tradução nossa a partir do original inglês; nenhuma tradução portuguesa moderna foi consultada.',
  },
  {
    fonteId: 'wesley-salvacao-fe',
    cobertura: 'Texto completo · Sermão 1 (1738)',
    palavras: 4025,
    selo: 'Tradução por IA · não revisada',
    credito:
      'John Wesley (1703–1791), “Salvation by Faith”, Sermão 1 em “Sermons on Several Occasions”, pregado em Oxford em 18 de junho de 1738, sobre Efésios 2:8. Original em domínio público, texto da edição de 1872 via CCEL (Christian Classics Ethereal Library). Tradução nossa a partir do original inglês; nenhuma tradução portuguesa moderna foi consultada.',
  },
  {
    fonteId: 'wesley-meios-graca',
    cobertura: 'Texto completo · Sermão 16',
    palavras: 6895,
    selo: 'Tradução por IA · não revisada',
    credito:
      'John Wesley (1703–1791), “The Means of Grace”, Sermão 16 em “Sermons on Several Occasions”, sobre Malaquias 3:7. Original em domínio público, texto da edição de 1872 via CCEL (Christian Classics Ethereal Library). Tradução nossa a partir do original inglês; nenhuma tradução portuguesa moderna foi consultada.',
  },
];

const CARREGADORES: Record<
  string,
  () => Promise<{ default: ClassicoTextoCompleto }>
> = {
  'murray-permanecer-cristo': () => import('./classicos/murrayPermanecer'),
  'moody-bencao-perdao': () => import('./classicos/moodyBencaoPerdao'),
  'moody-sete-andares': () => import('./classicos/moodySeteAndares'),
  'moody-pedra-removida': () => import('./classicos/moodyPedrasRemovidas'),
  'moody-que-farei': () => import('./classicos/moodyQueFarei'),
  'edwards-pecadores-maos': () =>
    import('./classicos/edwardsPecadoresClassico'),
  'wesley-novo-nascimento': () =>
    import('./classicos/wesleyNovoNascimento'),
  'wesley-quase-cristao': () => import('./classicos/wesleyQuaseCristao'),
  'wesley-salvacao-fe': () => import('./classicos/wesleySalvacaoFe'),
  'wesley-meios-graca': () => import('./classicos/wesleyMeiosGraca'),
};

export function metaTextoCompletoClassico(
  fonteId: string,
): ClassicoTextoCompletoMeta | null {
  return (
    CLASSICOS_TEXTO_COMPLETO_METAS.find((m) => m.fonteId === fonteId) ?? null
  );
}

export function temTextoCompletoClassico(fonteId: string): boolean {
  return metaTextoCompletoClassico(fonteId) !== null;
}

/** Minutos do texto completo (≈180 palavras/min), ou null. */
export function minutosTextoCompletoClassico(
  fonteId: string,
): number | null {
  const meta = metaTextoCompletoClassico(fonteId);
  if (!meta || meta.palavras <= 0) return null;
  return Math.max(1, Math.round(meta.palavras / 180));
}

export async function carregarTextoCompletoClassico(
  fonteId: string,
): Promise<ClassicoTextoCompleto | null> {
  const carregar = CARREGADORES[fonteId];
  if (!carregar) return null;
  const modulo = await carregar();
  return modulo.default;
}
