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
 * obra completa, as 31 meditações, e a Lição XXI de "With
 * Christ in the School of Prayer" (1885) completa; D. L. Moody, os quatro
 * textos da prateleira completos — os dois de "Short Talks"
 * (1900), "Stones to Be Rolled Away" (1877) e "What Must
 * I Do?" (1877); Jonathan Edwards, "Pecadores nas mãos de um
 * Deus irado" (1741), reaproveitando o texto da Pregação sem
 * duplicar; John Wesley, os quatro sermões da prateleira
 * completos — "Salvation by Faith" (Sermão 1, 1738), "The
 * Almost Christian" (Sermão 2, 1741), "The Means of Grace"
 * (Sermão 16) e "The New Birth" (Sermão 45); Charles H.
 * Spurgeon, os seis textos da prateleira completos — cinco
 * sermões do "Metropolitan Tabernacle Pulpit" (nºs 848, 850,
 * 703, 856 e 669) e a leitura de 1º de janeiro, manhã, de
 * "Morning and Evening" sobre Josué 5:12; Charles G. Finney,
 * as três palestras da prateleira completas — Palestras I, IV
 * e XXII de "Lectures on Revivals of Religion" (1835; texto
 * conforme a edição revista reproduzida pela CCEL); R. A.
 * Torrey, os três estudos da prateleira completos — Livro I,
 * capítulo I, "God as Spirit", e Livro IV, capítulos V e VI,
 * "Justification" e "The New Birth", de "What the Bible
 * Teaches" (1898); Orville J. Nave, o verbete "Faith" de
 * "Nave's Topical Bible" (1896) completo, índice temático de
 * referências com divisões, exemplos e remissões; M. G.
 * Easton, o verbete "Prayer" do "Illustrated Bible
 * Dictionary" (1897) completo. Com isso os 25 textos dos
 * Clássicos da fé ficam completos. O resumo atual
 * fica como aba Resumo; o texto completo entra ao lado, na
 * aba Texto completo, e o cartão mostra os dois tempos.
 *
 * Fontes: edições Fleming H. Revell, originais em domínio
 * público, texto via Internet Archive; Wesley, "Sermons on
 * Several Occasions", texto da edição de 1872 via CCEL
 * (Christian Classics Ethereal Library). Andrew Murray
 * (1828–1917), D. L. Moody (1837–1899), John Wesley
 * (1703–1791), Charles H. Spurgeon (1834–1892), Charles G.
 * Finney (1792–1875), R. A. Torrey (1856–1928), Orville J.
 * Nave (1841–1917) e M. G. Easton (1823–1894) morreram
 * há mais de 70 anos: originais livres também no Brasil.
 * Tradução nossa por IA, não revisada; nenhuma tradução
 * portuguesa moderna foi consultada. Murray
 * escreve na tradição devocional reformada de santidade (vida
 * de permanência e entrega total a Cristo); Moody, no
 * evangelismo prático e direto das suas campanhas; Wesley, na
 * tradição metodista, com a santidade de coração e vida como
 * fruto da fé.
 */
import { carregarDadosServidor } from '../core/dadosServidor';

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
    fonteId: 'murray-escola-oracao',
    cobertura: 'Texto completo · Lição XXI (1885)',
    palavras: 2616,
    selo: 'Tradução por IA · não revisada',
    credito:
      'Andrew Murray (1828–1917), “If ye abide in me; or, The All-Inclusive Condition”, Lição XXI de “With Christ in the School of Prayer” (1885), edição Fleming H. Revell, sobre João 15:7, incluindo a oração final e a nota da lição. Original em domínio público, texto via CCEL (Christian Classics Ethereal Library). Tradução nossa a partir do original inglês; nenhuma tradução portuguesa moderna foi consultada.',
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
  },  {
    fonteId: 'spurgeon-cristo-imutavel',
    cobertura: 'Texto completo · sermão nº 848 (1869)',
    palavras: 7026,
    selo: 'Tradução por IA · não revisada',
    credito:
      'Charles H. Spurgeon (1834–1892), “Jesus Christ Immutable”, sermão nº 848, pregado em 3 de janeiro de 1869 no Metropolitan Tabernacle, sobre Hebreus 13:8. Original em domínio público, texto via CCEL (Christian Classics Ethereal Library). Tradução nossa a partir do original inglês; nenhuma tradução portuguesa moderna foi consultada.',
  },
  {
    fonteId: 'spurgeon-ganhar-almas',
    cobertura: 'Texto completo · sermão nº 850 (1869)',
    palavras: 6547,
    selo: 'Tradução por IA · não revisada',
    credito:
      'Charles H. Spurgeon (1834–1892), “Soul-Winning”, sermão nº 850, pregado em 1869 no Metropolitan Tabernacle, sobre Provérbios 11:30. Original em domínio público, texto via CCEL (Christian Classics Ethereal Library). Tradução nossa a partir do original inglês; nenhuma tradução portuguesa moderna foi consultada.',
  },
  {
    fonteId: 'spurgeon-salvacao-graca',
    cobertura: 'Texto completo · sermão nº 703 (1866)',
    palavras: 6990,
    selo: 'Tradução por IA · não revisada',
    credito:
      'Charles H. Spurgeon (1834–1892), “Salvation Altogether by Grace”, sermão nº 703, pregado em 29 de julho de 1866 no Metropolitan Tabernacle, sobre 2 Timóteo 1:9. Original em domínio público, texto via CCEL (Christian Classics Ethereal Library). Tradução nossa a partir do original inglês; nenhuma tradução portuguesa moderna foi consultada.',
  },
  {
    fonteId: 'spurgeon-viuva-importuna',
    cobertura: 'Texto completo · sermão nº 856 (1869)',
    palavras: 6617,
    selo: 'Tradução por IA · não revisada',
    credito:
      'Charles H. Spurgeon (1834–1892), “The Importunate Widow”, sermão nº 856, pregado em 21 de fevereiro de 1869 no Metropolitan Tabernacle, sobre Lucas 18:1. Original em domínio público, texto via CCEL (Christian Classics Ethereal Library). Tradução nossa a partir do original inglês; nenhuma tradução portuguesa moderna foi consultada.',
  },
  {
    fonteId: 'spurgeon-coracao-aberto',
    cobertura: 'Texto completo · sermão nº 669 (1865)',
    palavras: 6979,
    selo: 'Tradução por IA · não revisada',
    credito:
      'Charles H. Spurgeon (1834–1892), “Open Heart for the Great Savior”, sermão nº 669, pregado em 17 de dezembro de 1865 no Metropolitan Tabernacle, sobre João 1:12. Original em domínio público, texto via CCEL (Christian Classics Ethereal Library). Tradução nossa a partir do original inglês; nenhuma tradução portuguesa moderna foi consultada.',
  },
  {
    fonteId: 'spurgeon-devocional-descanso',
    cobertura: 'Texto completo · Manhã e Noite, 1º de janeiro (manhã)',
    palavras: 364,
    selo: 'Tradução por IA · não revisada',
    credito:
      'Charles H. Spurgeon (1834–1892), “Morning and Evening”, leitura de 1º de janeiro, manhã, sobre Josué 5:12. Original em domínio público, texto via CCEL (Christian Classics Ethereal Library). Tradução nossa a partir do original inglês; nenhuma tradução portuguesa moderna foi consultada.',
  },
  {
    fonteId: 'finney-avivamento',
    cobertura: 'Texto completo · Palestra I (1835)',
    palavras: 5286,
    selo: 'Tradução por IA · não revisada',
    credito:
      'Charles G. Finney (1792–1875), “What a Revival of Religion Is”, Palestra I de “Lectures on Revivals of Religion” (1835), sobre Habacuque 3:2. Original em domínio público, texto via CCEL (Christian Classics Ethereal Library). Tradução nossa a partir do original inglês; nenhuma tradução portuguesa moderna foi consultada. Finney escreve na tradição do avivamento do século XIX: o avivamento como resultado do uso correto dos meios ordenados por Deus.',
  },
  {
    fonteId: 'finney-oracao-prevalecente',
    cobertura: 'Texto completo · Palestra IV (1835)',
    palavras: 8171,
    selo: 'Tradução por IA · não revisada',
    credito:
      'Charles G. Finney (1792–1875), “Prevailing Prayer”, Palestra IV de “Lectures on Revivals of Religion” (1835), sobre Tiago 5:16. Original em domínio público, texto via CCEL (Christian Classics Ethereal Library). Tradução nossa a partir do original inglês; nenhuma tradução portuguesa moderna foi consultada.',
  },
  {
    fonteId: 'finney-crescer-graca',
    cobertura: 'Texto completo · Palestra XXII (1835)',
    palavras: 7869,
    selo: 'Tradução por IA · não revisada',
    credito:
      'Charles G. Finney (1792–1875), “Growth in Grace”, Palestra XXII de “Lectures on Revivals of Religion” (1835; texto conforme a edição revista reproduzida pela CCEL), sobre 2 Pedro 3:18. Original em domínio público, texto via CCEL (Christian Classics Ethereal Library). Tradução nossa a partir do original inglês; nenhuma tradução portuguesa moderna foi consultada.',
  },
  {
    fonteId: 'torrey-deus-espirito',
    cobertura: 'Texto completo · Livro I, capítulo I (1898)',
    palavras: 1724,
    selo: 'Tradução por IA · não revisada',
    credito:
      'R. A. Torrey (1856–1928), “God as Spirit”, Livro I, capítulo I de “What the Bible Teaches” (1898), sobre João 4:24. Original em domínio público, texto da edição de 1898 via Internet Archive. Tradução nossa a partir do original inglês; nenhuma tradução portuguesa moderna foi consultada. Torrey escreve no método indutivo: primeiro as declarações da Escritura, depois a proposição que as resume, com comentários.',
  },
  {
    fonteId: 'torrey-justificacao',
    cobertura: 'Texto completo · Livro IV, capítulo V (1898)',
    palavras: 3493,
    selo: 'Tradução por IA · não revisada',
    credito:
      'R. A. Torrey (1856–1928), “Justification”, Livro IV, capítulo V de “What the Bible Teaches” (1898). Original em domínio público, texto da edição de 1898 via Internet Archive. Tradução nossa a partir do original inglês; nenhuma tradução portuguesa moderna foi consultada.',
  },
  {
    fonteId: 'torrey-novo-nascimento',
    cobertura: 'Texto completo · Livro IV, capítulo VI (1898)',
    palavras: 4756,
    selo: 'Tradução por IA · não revisada',
    credito:
      'R. A. Torrey (1856–1928), “The New Birth”, Livro IV, capítulo VI de “What the Bible Teaches” (1898). Original em domínio público, texto da edição de 1898 via Internet Archive. Tradução nossa a partir do original inglês; nenhuma tradução portuguesa moderna foi consultada.',
  },
  {
    fonteId: 'nave-estudo-fe',
    cobertura: 'Texto completo · verbete “Fé” (1896)',
    palavras: 1978,
    selo: 'Tradução por IA · não revisada',
    credito:
      'Orville J. Nave (1841–1917), verbete “Faith” de “Nave’s Topical Bible” (1896), índice temático de referências bíblicas com divisões, exemplos e remissões. Original em domínio público, texto via CCEL (Christian Classics Ethereal Library). Tradução nossa a partir do original inglês, com os nomes dos livros bíblicos em português; nenhuma tradução portuguesa moderna foi consultada.',
  },
  {
    fonteId: 'easton-estudo-oracao',
    cobertura: 'Texto completo · verbete “Oração” (1897)',
    palavras: 847,
    selo: 'Tradução por IA · não revisada',
    credito:
      'M. G. Easton (1823–1894), verbete “Prayer” do “Illustrated Bible Dictionary”, terceira edição (Thomas Nelson, 1897). Original em domínio público, texto via CCEL (Christian Classics Ethereal Library). Tradução nossa a partir do original inglês; nenhuma tradução portuguesa moderna foi consultada.',
  },
];

const CARREGADORES: Record<
  string,
  () => Promise<{ default: ClassicoTextoCompleto }>
> = {
  'murray-permanecer-cristo': async () => ({
    default: await carregarDadosServidor<ClassicoTextoCompleto>(
      'murray-permanecer-v1.json',
      (dados): dados is ClassicoTextoCompleto =>
        Boolean(
          dados &&
            typeof dados === 'object' &&
            typeof (dados as ClassicoTextoCompleto).abertura === 'string' &&
            Array.isArray((dados as ClassicoTextoCompleto).partes) &&
            typeof (dados as ClassicoTextoCompleto).conclusao === 'string',
        ),
    ),
  }),
  'murray-escola-oracao': () => import('./classicos/murrayEscolaOracao'),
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
  'spurgeon-cristo-imutavel': () =>
    import('./classicos/spurgeonCristoImutavel'),
  'spurgeon-ganhar-almas': () => import('./classicos/spurgeonGanharAlmas'),
  'spurgeon-salvacao-graca': () =>
    import('./classicos/spurgeonSalvacaoGraca'),
  'spurgeon-viuva-importuna': () =>
    import('./classicos/spurgeonViuvaImportuna'),
  'spurgeon-coracao-aberto': () =>
    import('./classicos/spurgeonCoracaoAberto'),
  'spurgeon-devocional-descanso': () =>
    import('./classicos/spurgeonDevocionalDescanso'),
  'finney-avivamento': () => import('./classicos/finneyAvivamento'),
  'finney-oracao-prevalecente': () =>
    import('./classicos/finneyOracaoPrevalecente'),
  'finney-crescer-graca': () => import('./classicos/finneyCrescerGraca'),
  'torrey-deus-espirito': () => import('./classicos/torreyDeusEspirito'),
  'torrey-justificacao': () => import('./classicos/torreyJustificacao'),
  'torrey-novo-nascimento': () =>
    import('./classicos/torreyNovoNascimento'),
  'nave-estudo-fe': () => import('./classicos/naveEstudoFe'),
  'easton-estudo-oracao': () => import('./classicos/eastonEstudoOracao'),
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
