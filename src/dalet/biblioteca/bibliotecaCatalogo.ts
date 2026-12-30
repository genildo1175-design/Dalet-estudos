/**
 * Catálogo da Biblioteca ilustrada: metadados das prateleiras
 * apontando para o acervo que já existe no Dalet, sem duplicar texto.
 *
 * Os dados pesados (personagens, povos) entram por import dinâmico
 * ao abrir a aba Ler — a aba Livros da Bíblia não paga esse peso.
 */

import type { BiblicalCharacterEntry } from '../characters/contracts';
import type { BiblicalCivilizationEntry } from '../civilizations/contracts';
import type { ClassicContentItem } from '../data/classicSermonsStudies';
import type { BibliotecaBookEntry } from '../data/bibliotecaBiblicaData';
import type { BookIntroduction } from '../data/bookIntroductions';
import type { SermaoSpurgeonMeta } from './sermoesSpurgeon';
import type { NotaMackintoshMeta } from './notasMackintosh';
import {
  minutosDeLeitura,
  normalizarBusca,
  type BibliotecaItem,
} from './bibliotecaTipos';
import {
  linhaFontePovo,
  minutosResumoPovo,
  minutosTextoCompletoPovo,
  temTextoCompletoPovo,
} from '../data/povosTextoCompleto';
import {
  metaTextoCompletoClassico,
  minutosTextoCompletoClassico,
} from './classicosTextoCompleto';
import {
  metaTextoCompletoPersonagem,
  minutosTextoCompletoPersonagem,
} from './personagensTextoCompleto';

export interface BibliotecaFontes {
  classicos: ClassicContentItem[];
  personagens: BiblicalCharacterEntry[];
  povos: BiblicalCivilizationEntry[];
  livros: BibliotecaBookEntry[];
  introducoes: Record<string, BookIntroduction>;
  sermoes: SermaoSpurgeonMeta[];
  mackintosh: NotaMackintoshMeta[];
}

let fontesCache: Promise<BibliotecaFontes> | null = null;
let catalogoCache: Promise<BibliotecaItem[]> | null = null;

export function carregarFontesBiblioteca(): Promise<BibliotecaFontes> {
  if (!fontesCache) {
    fontesCache = Promise.all([
      import('../data/classicSermonsStudies'),
      import('../characters/characterData').then(async (m) => ({ BIBLICAL_CHARACTERS: await m.carregarPersonagens() })),
      import('../civilizations/civilizationsData'),
      import('../data/bibliotecaBiblicaData'),
      import('../data/bookIntroductions'),
      import('./sermoesSpurgeon'),
      import('./notasMackintosh'),
    ])
      .then(([classicos, personagens, povos, livros, introducoes, sermoes, mackintosh]) => ({
        classicos: [
          ...classicos.CLASSIC_SERMON_OUTLINES,
          ...classicos.CLASSIC_STUDIES,
        ],
        personagens: personagens.BIBLICAL_CHARACTERS,
        povos: povos.BIBLICAL_CIVILIZATIONS,
        livros: livros.BIBLIOTECA_BOOKS,
        introducoes: introducoes.BOOK_INTRODUCTIONS,
        sermoes: sermoes.SERMOES_SPURGEON,
        mackintosh: mackintosh.NOTAS_MACKINTOSH,
      }))
      .catch((erro) => {
        // Falha passageira (rede ou chunk de versão anterior) não
        // pode envenenar a sessão: limpa o cache para a próxima
        // tentativa carregar de novo.
        fontesCache = null;
        throw erro;
      });
  }
  return fontesCache;
}

/** Livros com Resumo completo (Essencial/Aprofundado/Estudo). */
export const LIVROS_COM_RESUMO_COMPLETO = ['gen', 'joa', 'rom'];

/**
 * Livros da leva 1 (Gênesis a 1 Reis) têm arte própria por
 * livro desde 25 dez 2026; os demais seguem agrupados nas
 * 6 artes de capa por categoria até as próximas levas.
 * Exceção do Pentateuco: a arte da categoria é "A travessia do
 * Mar Vermelho" (tema de Êxodo 14); só a ficha de Êxodo a usa.
 * Gênesis, Levítico, Números e Deuteronômio usam a arte genérica
 * de livro, com legenda verdadeira, para a legenda não prometer
 * uma cena que não é a do livro.
 */
const LIVROS_COM_ARTE_PROPRIA = new Set([
  'gen', 'exo', 'lev', 'num', 'deu', 'jos', 'jui', 'rut',
  '1sa', '2sa', '1re', '2re', '1cr', '2cr', 'esd', 'nee',
  'est', 'jo', 'sal', 'pro', 'ecl', 'can', 'isa', 'jer',
  'lam', 'eze', 'dan', 'ose', 'joe', 'amo', 'oba', 'jon', 'miq',
  'nau', 'hab', 'sof', 'age', 'zac', 'mal', 'mat', 'mar',
  'luc', 'joa', 'ato', 'rom', '1co', '2co', 'gal', 'efe',
  'fil', 'col', '1te', '2te', '1ti', '2ti', 'tit', 'flm',
  'heb', 'tia', '1pe', '2pe', '1jo', '2jo', '3jo', 'jud', 'apo',
]);

export function chaveArteLivro(categoriaId: string, livroId?: string): string {
  if (livroId && LIVROS_COM_ARTE_PROPRIA.has(livroId)) {
    return `livros:${livroId}`;
  }
  switch (categoriaId) {
    case 'pentateuco':
      return livroId === 'exo' ? 'livros:pentateuco' : 'colecao:livros';
    case 'historicos':
      return 'livros:historicos';
    case 'poeticos':
      return 'livros:poeticos';
    case 'profetas-maiores':
    case 'profetas-menores':
      return 'livros:profetas';
    case 'evangelhos':
    case 'historia-igreja':
      return 'livros:evangelhos-atos';
    default:
      return 'livros:cartas-apocalipse';
  }
}

/**
 * Arte de capa por povo: uma arte própria por povo desde
 * 25 dez 2026 (caminho A aprovado por Genildo), a mesma da
 * tela dos Povos — sem repetição entre povos.
 */
export function chaveArtePovo(povoId: string): string {
  return `povos:${povoId}`;
}

function variacaoDe(id: string): number {
  let soma = 0;
  for (let i = 0; i < id.length; i += 1) soma += id.charCodeAt(i) * (i + 1);
  return soma % 6;
}

/**
 * Arte de capa por leitura do Mackintosh: item de autor conhecido
 * usa a arte gerada do próprio autor (22 dez 2026, padrão visual
 * da Biblioteca), a mesma do card de autores e do banner da
 * coleção — nenhuma leitura de Gênesis usa cena de outro tema
 * (antes: arte genérica de livro e, em Gênesis 28, o sonho de
 * Jacó de Doré). O parâmetro fica para a prova e para um futuro
 * lote por capítulo, se Genildo pedir.
 */
export function arteIdLeituraMackintosh(_notaId: string): string {
  return 'autor:C. H. Mackintosh';
}

function montarCatalogo(fontes: BibliotecaFontes): BibliotecaItem[] {
  const itens: BibliotecaItem[] = [];

  for (const item of fontes.classicos) {
    const completo = metaTextoCompletoClassico(item.id);
    itens.push({
      id: `classicos:${item.id}`,
      colecaoId: 'classicos',
      titulo: item.titlePt,
      etiqueta: completo
        ? `${item.author} · texto completo`
        : item.author,
      resumo: item.introPt,
      selo: completo
        ? `Resumo de 1 minuto e texto completo (${completo.cobertura.toLowerCase()}) em tradução por IA do original em domínio público · não revisada`
        : 'Resumo editorial do original em domínio público · não revisado',
      minutos: minutosDeLeitura([
        item.introPt,
        ...item.pointsPt,
        item.conclusionPt,
      ]),
      arteId: `autor:${item.author}`,
      variacao: variacaoDe(item.id),
      busca: normalizarBusca(
        `${item.titlePt} ${item.author} ${item.theme} ${item.reference} ${item.work} classicos da fe ${item.kind === 'esboco' ? 'esboco sermao' : 'estudo'}${completo ? ' texto completo' : ''}`,
      ),
      filtro: item.author,
      fonteId: item.id,
      textoCompleto: completo ? true : undefined,
      minutosTextoCompleto:
        minutosTextoCompletoClassico(item.id) ?? undefined,
    });
  }

  for (const sermao of fontes.sermoes) {
    itens.push({
      id: `sermoes:${sermao.id}`,
      colecaoId: 'sermoes',
      titulo: sermao.tituloPt,
      etiqueta: sermao.completoPalavras
        ? 'Charles H. Spurgeon · texto completo'
        : 'Charles H. Spurgeon',
      resumo: sermao.resumoPt,
      selo: sermao.completoPalavras
        ? 'Resumo e texto completo em tradução por IA do original em domínio público · não revisada'
        : 'Tradução/resumo por IA · não revisado',
      minutos: Math.max(1, Math.round(sermao.palavras / 180)),
      arteId: 'autor:Charles H. Spurgeon',
      variacao: variacaoDe(sermao.id),
      busca: normalizarBusca(
        `${sermao.tituloPt} ${sermao.tituloOriginal} Charles H. Spurgeon sermao sermoes de spurgeon ${sermao.tema} ${sermao.referencia} ${sermao.supportRefs.join(' ')}`,
      ),
      filtro: sermao.testamento,
      fonteId: sermao.id,
      textoCompleto: sermao.completoPalavras ? true : undefined,
      minutosTextoCompleto: sermao.completoPalavras
        ? Math.max(1, Math.round(sermao.completoPalavras / 180))
        : undefined,
    });
  }

  for (const nota of fontes.mackintosh) {
    itens.push({
      id: `mackintosh:${nota.id}`,
      colecaoId: 'mackintosh',
      titulo: nota.tituloPt,
      etiqueta: nota.textoCompleto
        ? 'C. H. Mackintosh · texto completo'
        : 'C. H. Mackintosh · resumo',
      resumo: nota.resumoPt,
      selo: nota.textoCompleto
        ? 'Tradução por IA · não revisada · perspectiva dos Irmãos (dispensacionalista)'
        : 'Tradução/resumo por IA · não revisado · perspectiva dos Irmãos (dispensacionalista)',
      minutos: Math.max(1, Math.round(nota.palavras / 180)),
      arteId: arteIdLeituraMackintosh(nota.id),
      variacao: variacaoDe(nota.id),
      busca: normalizarBusca(
        `${nota.tituloPt} C. H. Mackintosh notas sobre o pentateuco comentario genesis ${nota.tema} ${nota.referencia} ${nota.supportRefs.join(' ')}`,
      ),
      filtro: 'Gênesis 1–50',
      fonteId: nota.id,
    });
  }

  const rotulosCategoria: Record<string, string> = {
    patriarcas: 'Patriarcas',
    profetas: 'Profetas',
    reis: 'Reis',
    sacerdotes: 'Sacerdotes',
    juizes: 'Juízes',
    apostolos: 'Apóstolos',
    discipulos: 'Discípulos',
    mulheres: 'Mulheres da Bíblia',
    governantes_estrangeiros: 'Governantes estrangeiros',
    personagens_historicos: 'Personagens históricos',
  };

  for (const pessoa of fontes.personagens) {
    const categoria = pessoa.categories[0] ?? 'personagens_historicos';
    const completoPersonagem = metaTextoCompletoPersonagem(pessoa.id);
    itens.push({
      id: `personagens:${pessoa.id}`,
      colecaoId: 'personagens',
      titulo: pessoa.name,
      etiqueta: completoPersonagem
        ? `${rotulosCategoria[categoria] ?? 'Personagens'} · texto completo`
        : rotulosCategoria[categoria] ?? 'Personagens',
      resumo: pessoa.summary,
      selo: completoPersonagem
        ? 'Resumo e texto completo: estudo gerado por IA a partir das Escrituras · não revisado'
        : 'Estudo a partir das Escrituras e de referências históricas',
      minutos: minutosDeLeitura([
        pessoa.summary,
        pessoa.historicalContext,
        pessoa.genealogySummary,
        ...pessoa.lifeline.map((m) => `${m.title} ${m.description}`),
      ]),
      arteId: `personagens:${pessoa.id}`,
      variacao: variacaoDe(pessoa.id),
      busca: normalizarBusca(
        `${pessoa.name} ${pessoa.nameMeaning} ${pessoa.historicalPeriod} ${pessoa.locations.join(' ')} personagens da biblia ${rotulosCategoria[categoria] ?? ''}${completoPersonagem ? ' texto completo vida' : ''}`,
      ),
      filtro: rotulosCategoria[categoria] ?? 'Personagens',
      fonteId: pessoa.id,
      textoCompleto: completoPersonagem ? true : undefined,
      minutosTextoCompleto:
        minutosTextoCompletoPersonagem(pessoa.id) ?? undefined,
    });
  }

  for (const povo of fontes.povos) {
    // Povos em texto completo: etiqueta, selo e busca dizem a
    // verdade. A linha de procedência (selo) sai do metadado de
    // cada povo, com o ano da obra dele (linhaFontePovo) — nada
    // de ano fixo aqui: nem toda fonte é a ISBE de 1915. Povo
    // ainda sem texto completo mantém a ficha nossa.
    const comTextoCompleto = temTextoCompletoPovo(povo.id);
    itens.push({
      id: `povos:${povo.id}`,
      colecaoId: 'povos',
      titulo: povo.name,
      etiqueta: comTextoCompleto
        ? `${povo.regionLabel} · texto completo`
        : povo.regionLabel,
      resumo: povo.historicalOrigin,
      selo:
        linhaFontePovo(povo.id) ??
        'Estudo editorial · dado bíblico, registro histórico e hipótese distinguidos',
      // Tempo do Resumo na fonte única, igual ao da ficha do
      // módulo Povos (minutosResumoPovo).
      minutos: minutosResumoPovo(povo),
      arteId: chaveArtePovo(povo.id),
      variacao: variacaoDe(povo.id),
      busca: normalizarBusca(
        `${povo.name} ${povo.regionLabel} ${povo.keyCapitalsOrCenters.join(' ')} povos e mundos ${povo.existencePeriod}${comTextoCompleto ? ' texto completo' : ''}`,
      ),
      filtro: povo.regionLabel,
      fonteId: povo.id,
      textoCompleto: comTextoCompleto || undefined,
      minutosTextoCompleto: minutosTextoCompletoPovo(povo.id) ?? undefined,
    });
  }

  for (const livro of fontes.livros) {
    const intro = fontes.introducoes[livro.id];
    const temResumo = LIVROS_COM_RESUMO_COMPLETO.includes(livro.id);
    itens.push({
      id: `livros:${livro.id}`,
      colecaoId: 'livros',
      titulo: livro.name,
      etiqueta: livro.libraryCategoryLabel,
      resumo: intro ? intro.theme : livro.libraryCategoryLabel,
      selo: temResumo
        ? 'Introdução editorial · resumo com IA, não revisado'
        : 'Introdução ampla · estudo gerado por IA, não revisado',
      // Contexto amplo: cerca de 700 palavras por livro além da
      // ficha curta (≈4 min). Os três com Resumo completo seguem
      // contados pela ficha, como antes.
      minutos: temResumo
        ? intro
          ? minutosDeLeitura([intro.theme, intro.context, intro.author, intro.era])
          : 1
        : 4,
      arteId: chaveArteLivro(livro.libraryCategoryId, livro.id),
      variacao: variacaoDe(livro.id),
      busca: normalizarBusca(
        `${livro.name} ${livro.abbr} ${livro.libraryCategoryLabel} ${livro.testamentLabel} conheca cada livro ${intro?.theme ?? ''}`,
      ),
      filtro: livro.testamentLabel,
      fonteId: livro.id,
    });
  }

  return itens;
}

export function carregarCatalogoBiblioteca(): Promise<BibliotecaItem[]> {
  if (!catalogoCache) {
    catalogoCache = carregarFontesBiblioteca()
      .then(montarCatalogo)
      .catch((erro) => {
        catalogoCache = null;
        throw erro;
      });
  }
  return catalogoCache;
}
