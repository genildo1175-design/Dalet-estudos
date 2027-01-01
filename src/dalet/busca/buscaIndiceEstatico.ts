/**
 * Índice estático da busca universal (fase 1, 14 dez 2026).
 *
 * Junta tudo que já existe no acervo local do Dalet — livros e
 * subtítulos, Biblioteca, personagens, povos, Atlas, comentários
 * clássicos, assuntos, quiz e ferramentas — em itens pesquisáveis
 * com caminho visível e destino exato (convenções em buscaTipos.ts).
 *
 * Os dados pesados entram por import dinâmico dentro de
 * carregarIndiceEstatico: o chunk do índice só baixa na primeira
 * busca, nunca no carregamento inicial. No topo, só tipos e a
 * normalização de texto (leve). Nada aqui chama rede nem RPC: são
 * os arquivos de dados reais do aplicativo, lidos direto.
 */

import { abrirCidade, abrirComentario, abrirComentarios, abrirItemBiblioteca, abrirMes, abrirPorId, abrirQuiz, abrirVersiculo, type DaletDestino } from '../core/destinos';
import type { ArchaeologyArtifactRecord } from '../archaeology/contracts';
import type {
  AtlasEra,
  AtlasTimelineEvent,
  CityProfile,
} from '../atlas/atlasTimeline';
import type { BiblePlace } from '../atlas/biblePlacesData';
import type { JourneyMap } from '../atlas/journeyMaps';
import type { BibliotecaFontes } from '../biblioteca/bibliotecaCatalogo';
import type { BibliotecaItem } from '../biblioteca/bibliotecaTipos';
import type { BiblicalFeastEntry, BiblicalMonthEntry } from '../calendar/contracts';
import type { BiblicalCharacterEntry } from '../core/catalogoPessoas';
import type { ChronologyEventRecord } from '../chronology/contracts';
import type { BiblicalCivilizationEntry } from '../civilizations/contracts';
import type { BiblicalBook } from '../data/biblicalBooks';
import type { BookIntroduction } from '../data/bookIntroductions';
import type {
  ClassicCommentaryAuthor,
  ClassicCommentarySection,
} from '../data/classicCommentary';
import type {
  GenealogyComparisonEntry,
  GenealogyPersonNode,
} from '../genealogies/contracts';
import type { QuizPerguntaCurada } from '../services/quizService';
import type { BiblicalSymbolEntry } from '../symbolism/contracts';
import type { SanctuaryElementEntry } from '../tabernacle/contracts';
import type { DaletModuleDefinition } from '../types/navigation';
import { normalizarBusca } from './buscaTexto';
import type { BuscaGrupoId, BuscaItemIndice } from './buscaTipos';

export interface IndiceEstatico {
  itens: BuscaItemIndice[];
  /** Quantos itens entraram por fonte (livros, subtitulos, …). */
  contagens: Record<string, number>;
}

/* ------------------------------------------------------------------ */
/* Utilidades de montagem                                              */
/* ------------------------------------------------------------------ */

type ParteTexto = string | number | undefined | null | false;

/** Junta partes reais de texto, ignorando vazios. */
function juntar(...partes: ParteTexto[]): string {
  return partes
    .filter((parte): parte is string | number => parte !== undefined && parte !== null && parte !== false && parte !== '')
    .join(' · ');
}

/** Subtítulo curto de verdade: resumo/trecho com no máximo ~140. */
function curto(texto: string, maximo = 140): string {
  const plano = texto.replace(/\s+/g, ' ').trim();
  return plano.length <= maximo ? plano : `${plano.slice(0, maximo - 1).trimEnd()}…`;
}

interface ReferenciaTexto {
  bookName?: string;
  chapter: number;
  verse: number;
  note?: string;
}

/** Referências como texto pesquisável: "Gênesis 12:1 nota…". */
function referenciasTexto(referencias: ReferenciaTexto[]): string {
  return referencias
    .map((ref) => juntar(ref.bookName ? `${ref.bookName} ${ref.chapter}:${ref.verse}` : `${ref.chapter}:${ref.verse}`, ref.note))
    .join(' · ');
}

interface ItemBruto {
  id: string;
  grupo: BuscaGrupoId;
  titulo: string;
  subtitulo?: string;
  caminho: string[];
  moduleId: DaletModuleDefinition['id'];
  destino?: DaletDestino;
  selo?: string;
  apelidos?: string;
  corpo: string;
}

function montarItem(bruto: ItemBruto): BuscaItemIndice {
  return {
    resultado: {
      id: bruto.id,
      grupo: bruto.grupo,
      titulo: bruto.titulo,
      subtitulo: bruto.subtitulo ? curto(bruto.subtitulo) : undefined,
      caminho: bruto.caminho,
      destino: { moduleId: bruto.moduleId, destino: bruto.destino },
      selo: bruto.selo,
    },
    tituloNorm: normalizarBusca(bruto.titulo),
    apelidosNorm: normalizarBusca(bruto.apelidos ?? ''),
    corpoNorm: normalizarBusca(bruto.corpo),
  };
}

/* ------------------------------------------------------------------ */
/* Subtítulos de seção (JSON por livro, via glob do Vite)              */
/* ------------------------------------------------------------------ */

interface SubtituloSecao {
  chapter: number;
  verse: number;
  title: string;
}

/**
 * Os 1.921 subtítulos da ARC 1911 (domínio público), um JSON por
 * livro. O glob eager só existe no Vite: fora dele (teste isolado
 * com tsx, por exemplo) a chamada lança e a guarda devolve vazio —
 * o restante do índice continua de pé, sem fingir subtítulo.
 */
async function carregarSubtitulos(): Promise<Array<{ bookId: string; subtitulo: SubtituloSecao }>> {
  // Corte lote 1: glob preguiçoso — os 66 JSON só baixam na primeira
  // busca (complemento), nunca ao abrir a tela de busca.
  let carregadores: Record<string, () => Promise<unknown>>;
  try {
    carregadores = import.meta.glob('../data/sectionHeadings/*.json');
  } catch {
    return [];
  }
  const entradas = await Promise.all(
    Object.entries(carregadores).map(async ([caminho, carregar]) => {
      try { return [caminho, await carregar()] as const; } catch { return [caminho, null] as const; }
    }),
  );
  const saida: Array<{ bookId: string; subtitulo: SubtituloSecao }> = [];
  for (const [caminho, modulo] of entradas) {
    const bookId = caminho.match(/\/([^/]+)\.json$/)?.[1];
    if (!bookId) continue;
    const dados = (modulo as { default?: unknown })?.default ?? modulo;
    if (!Array.isArray(dados)) continue;
    for (const subtitulo of dados as SubtituloSecao[]) {
      if (subtitulo && typeof subtitulo.title === 'string') {
        saida.push({ bookId, subtitulo });
      }
    }
  }
  return saida;
}

/* ------------------------------------------------------------------ */
/* Corpos pesquisáveis compartilhados (Biblioteca × fichas)            */
/* ------------------------------------------------------------------ */

function corpoPersonagemBiblioteca(pessoa: BiblicalCharacterEntry): string {
  return juntar(
    pessoa.summary,
    pessoa.historicalContext,
    pessoa.genealogySummary,
    pessoa.historicalPeriod,
    pessoa.nameMeaning,
    pessoa.locations.join(', '),
    pessoa.lifeline.map((marco) => juntar(marco.orderLabel, marco.title, marco.description, marco.reference)).join(' · '),
    pessoa.relatedEvents.join(' · '),
  );
}

function corpoPersonagemFicha(pessoa: BiblicalCharacterEntry): string {
  const familia = [
    ...pessoa.family.parents,
    ...pessoa.family.spouses,
    ...pessoa.family.siblings,
    ...pessoa.family.children,
  ]
    .map((parente) => juntar(parente.name, parente.role))
    .join(' · ');
  return juntar(
    corpoPersonagemBiblioteca(pessoa),
    pessoa.originalName.script,
    pessoa.originalName.transliteration,
    pessoa.originalName.language,
    pessoa.originalName.strongCode,
    familia,
    pessoa.relatedCharacters.map((rel) => juntar(rel.name, rel.relationship)).join(' · '),
    pessoa.similarNames.map((semelhante) => juntar(semelhante.name, semelhante.distinction, semelhante.reference)).join(' · '),
    referenciasTexto(pessoa.references),
  );
}

function corpoPovo(povo: BiblicalCivilizationEntry): string {
  return juntar(
    povo.historicalOrigin,
    povo.geographicLocation,
    povo.politicalOrganization,
    povo.customs,
    povo.religion,
    povo.economy,
    povo.relationsWithIsrael,
    povo.existencePeriod,
    povo.regionLabel,
    povo.keyCapitalsOrCenters.join(', '),
    povo.knownRulers.join(', '),
    povo.biblicalEvents.join(' · '),
    povo.timeline.map((passo) => juntar(passo.periodLabel, passo.title, passo.description, passo.sourceKind)).join(' · '),
    referenciasTexto(povo.biblicalReferences),
    povo.archaeologicalSources.join(' · '),
    povo.epistemicDistinction.biblicalData,
    povo.epistemicDistinction.historicalRecords,
    povo.epistemicDistinction.academicHypotheses,
    povo.imageCaption,
  );
}

/* ------------------------------------------------------------------ */
/* Montagem do índice                                                  */
/* ------------------------------------------------------------------ */

async function montarIndice(complemento = false): Promise<IndiceEstatico> {
  const [
    livrosMod,
    introducoesMod,
    catalogoMod,
    bibliotecaTiposMod,
    personagensMod,
    lugaresMod,
    rotasMod,
    atlasTimelineMod,
    comentariosMod,
    cronologiaMod,
    arqueologiaMod,
    calendarioMod,
    simbolismoMod,
    tabernaculoMod,
    genealogiasMod,
    nomesMod,
    quizMod,
    registroMod,
  ] = await Promise.all([
    import('../data/biblicalBooks'),
    import('../data/bookIntroductions'),
    import('../biblioteca/bibliotecaCatalogo'),
    import('../biblioteca/bibliotecaTipos'),
    import('../core/catalogoPessoas'),
    import('../atlas/biblePlacesData'),
    import('../atlas/journeyMaps'),
    import('../atlas/atlasTimeline'),
    import('../data/classicCommentary'),
    import('../chronology/chronologyData'),
    import('../archaeology/archaeologyData'),
    import('../calendar/calendarData'),
    import('../symbolism/symbolismData'),
    import('../tabernacle/tabernacleData'),
    import('../genealogies/genealogyData'),
    complemento ? import('../core/catalogoPessoas').then((m) => m.carregarNomes().catch(() => [])) : Promise.resolve(null),
    import('../services/quizService'),
    import('../registry/modulesRegistry'),
  ]);

  const [catalogo, fontes] = await Promise.all([
    catalogoMod.carregarCatalogoBiblioteca(),
    catalogoMod.carregarFontesBiblioteca(),
  ]);

  const livros: BiblicalBook[] = livrosMod.BIBLICAL_BOOKS;
  const introducoes: Record<string, BookIntroduction> = introducoesMod.BOOK_INTRODUCTIONS;
  const livroPorId = new Map(livros.map((livro) => [livro.id, livro]));
  const nomeLivro = (bookId: string): string => livroPorId.get(bookId)?.name ?? bookId;

  const itens: BuscaItemIndice[] = [];
  const contagens: Record<string, number> = {};
  const registrar = (fonte: string, novos: BuscaItemIndice[]): void => {
    itens.push(...novos);
    contagens[fonte] = (contagens[fonte] ?? 0) + novos.length;
  };

  /* 1. Livros e subtítulos de seção -------------------------------- */
  registrar(
    'livros',
    livros.map((livro) => {
      const intro = introducoes[livro.id];
      const testamento = livro.testament === 'AT' ? 'Antigo Testamento' : 'Novo Testamento';
      return montarItem({
        id: `biblia:livro:${livro.id}`,
        grupo: 'biblia',
        titulo: livro.name,
        subtitulo: intro?.theme ?? `${testamento} · ${livro.category}`,
        caminho: ['Leitor', livro.name],
        moduleId: 'leitura-biblica',
        destino: abrirVersiculo(livro.id, 1),
        apelidos: juntar(livro.abbr, livro.testament, testamento, livro.category),
        corpo: juntar(
          intro?.theme,
          intro?.context,
          intro?.author,
          intro?.era,
          livro.category,
          testamento,
          `${livro.chapters} capítulos`,
        ),
      });
    }),
  );

  registrar(
    'subtitulos',
    (complemento ? await carregarSubtitulos() : []).map(({ bookId, subtitulo }) => {
      const livro = livroPorId.get(bookId);
      const referencia = `${nomeLivro(bookId)} ${subtitulo.chapter}:${subtitulo.verse}`;
      return montarItem({
        id: `biblia:subtitulo:${bookId}:${subtitulo.chapter}:${subtitulo.verse}`,
        grupo: 'biblia',
        titulo: subtitulo.title,
        subtitulo: referencia,
        caminho: ['Leitor', referencia, subtitulo.title],
        moduleId: 'leitura-biblica',
        destino: abrirVersiculo(bookId, subtitulo.chapter, subtitulo.verse),
        apelidos: juntar(livro?.name, livro?.abbr, referencia),
        corpo: juntar(subtitulo.title, referencia),
      });
    }),
  );

  /* 2. Biblioteca (leitura real de cada item da prateleira) -------- */
  registrar('biblioteca', itensBiblioteca(catalogo, fontes, bibliotecaTiposMod.colecaoPorId));

  /* 3. Personagens e povos (ficha inteira) ------------------------- */
  registrar(
    'personagens',
    fontes.personagens.map((pessoa) =>
      montarItem({
        id: `pessoas:personagem:${pessoa.id}`,
        grupo: 'pessoas',
        titulo: pessoa.name,
        subtitulo: pessoa.summary,
        caminho: ['Personagens', pessoa.name],
        moduleId: 'enciclopedia-personagens',
        destino: abrirPorId('personagem', pessoa.id),
        apelidos: juntar(
          pessoa.originalName.transliteration,
          pessoa.originalName.script,
          pessoa.originalName.language,
          pessoa.originalName.strongCode,
          pessoa.nameMeaning,
          pessoa.locations.join(', '),
          pessoa.categories.map((categoria) => personagensMod.CHARACTER_CATEGORY_LABELS[categoria]).join(', '),
          pessoa.historicalPeriod,
        ),
        corpo: corpoPersonagemFicha(pessoa),
      }),
    ),
  );

  registrar(
    'povos',
    fontes.povos.map((povo) =>
      montarItem({
        id: `pessoas:povo:${povo.id}`,
        grupo: 'pessoas',
        titulo: povo.name,
        subtitulo: povo.historicalOrigin,
        caminho: ['Povos e mundos', povo.name],
        moduleId: 'povos-civilizacoes',
        destino: abrirPorId('povo', povo.id),
        apelidos: juntar(
          povo.keyCapitalsOrCenters.join(', '),
          povo.regionLabel,
          povo.existencePeriod,
          povo.knownRulers.join(', '),
        ),
        corpo: corpoPovo(povo),
      }),
    ),
  );

  /* 4. Atlas: lugares, cidades das rotas, épocas e eventos --------- */
  registrar(
    'lugares',
    lugaresMod.BIBLE_PLACES.map((lugar: BiblePlace) =>
      montarItem({
        id: `lugares:lugar:${lugar.id}`,
        grupo: 'lugares',
        titulo: lugar.name,
        subtitulo: lugar.modernName ? `${lugar.kind} · hoje: ${lugar.modernName}` : lugar.kind,
        caminho: ['Atlas', lugar.name],
        moduleId: 'atlas-biblico',
        destino: abrirPorId('lugar', lugar.id),
        selo: 'OpenBible.info · CC BY 4.0',
        apelidos: juntar(lugar.sourceName, lugar.modernName, lugar.kind),
        corpo: juntar(
          lugar.kind,
          lugar.modernName,
          lugar.sourceName,
          `confiança ${lugar.confidence}`,
          lugar.refs.map((ref) => `${nomeLivro(ref.bookId)} ${ref.chapter}:${ref.verse}`).join(' · '),
          `${lugar.refCount} referências`,
        ),
      }),
    ),
  );

  registrar(
    'cidades',
    itensCidades([...rotasMod.PAUL_JOURNEYS, ...rotasMod.OTHER_MAPS], atlasTimelineMod.CITY_PROFILES),
  );

  registrar(
    'atlasEras',
    atlasTimelineMod.ATLAS_ERAS.map((era: AtlasEra) =>
      montarItem({
        id: `lugares:era:${era.id}`,
        grupo: 'lugares',
        titulo: era.label,
        subtitulo: era.dateLabel,
        caminho: ['Atlas', 'Linha do tempo', era.label],
        moduleId: 'atlas-biblico',
        selo: undefined,
        apelidos: juntar(era.shortLabel, era.dateLabel),
        corpo: juntar(era.summary, era.dateLabel),
      }),
    ),
  );

  registrar(
    'atlasEventos',
    atlasTimelineMod.ATLAS_EVENTS.map((evento: AtlasTimelineEvent) =>
      montarItem({
        id: `lugares:evento-atlas:${evento.id}`,
        grupo: 'lugares',
        titulo: evento.title,
        subtitulo: `${evento.dateLabel} · ${evento.refLabel}`,
        caminho: ['Atlas', 'Linha do tempo', evento.title],
        moduleId: 'atlas-biblico',
        apelidos: juntar(evento.refLabel, `${nomeLivro(evento.bookId)} ${evento.chapter}:${evento.verse}`),
        corpo: juntar(evento.note, evento.dateLabel, evento.refLabel, nomeLivro(evento.bookId)),
      }),
    ),
  );

  /* 5. Comentários clássicos e autores ----------------------------- */
  const autorPorId = new Map<string, ClassicCommentaryAuthor>(
    comentariosMod.CLASSIC_COMMENTARY_AUTHORS.map((autor) => [autor.id, autor]),
  );
  registrar(
    'comentarios',
    comentariosMod.CLASSIC_COMMENTARY_SECTIONS.map((secao: ClassicCommentarySection) => {
      const autor = autorPorId.get(secao.authorId);
      const livro = livroPorId.get(secao.bookId);
      const faixa =
        secao.verseStart === secao.verseEnd
          ? `${secao.chapter}:${secao.verseStart}`
          : `${secao.chapter}:${secao.verseStart}–${secao.verseEnd}`;
      const referencia = `${nomeLivro(secao.bookId)} ${faixa}`;
      return montarItem({
        id: `comentarios:${secao.authorId}:${secao.bookId}:${secao.chapter}:${secao.verseStart}`,
        grupo: 'comentarios',
        titulo: `${autor?.name ?? secao.authorId} · ${referencia}`,
        subtitulo: secao.textPt,
        caminho: ['Comentários', autor?.name ?? secao.authorId, referencia],
        moduleId: 'leitura-biblica',
        destino: abrirComentario(secao.authorId, secao.bookId, secao.chapter, secao.verseStart),
        selo: autor?.seal ?? comentariosMod.CLASSIC_COMMENTARY_SEAL,
        apelidos: juntar(autor?.work, livro?.abbr, referencia),
        corpo: juntar(secao.textPt, autor?.name, autor?.work, referencia),
      });
    }),
  );

  registrar(
    'autores',
    comentariosMod.CLASSIC_COMMENTARY_AUTHORS.map((autor) =>
      montarItem({
        id: `comentarios:autor:${autor.id}`,
        grupo: 'comentarios',
        titulo: autor.name,
        subtitulo: autor.work,
        caminho: ['Comentários', autor.name],
        moduleId: 'biblioteca-biblica',
        destino: abrirComentarios(autor.id),
        apelidos: juntar(autor.years, autor.work),
        corpo: juntar(autor.work, autor.coverage, autor.credit, autor.years),
      }),
    ),
  );

  /* 6. Assuntos ----------------------------------------------------- */
  registrar(
    'cronologia',
    cronologiaMod.CHRONOLOGY_EVENTS.map((evento: ChronologyEventRecord) =>
      montarItem({
        id: `assuntos:cronologia:${evento.id}`,
        grupo: 'assuntos',
        titulo: evento.title,
        subtitulo: `${evento.estimatedDateDisplay} — ${evento.summary}`,
        caminho: ['Cronologia', evento.eraLabel, evento.title],
        moduleId: 'cronologia-biblica',
        destino: abrirPorId('evento', evento.id),
        apelidos: juntar(evento.code, evento.eraLabel, evento.keyCharacters.join(', '), evento.estimatedDateDisplay),
        corpo: juntar(
          evento.summary,
          evento.eraLabel,
          evento.estimatedDateDisplay,
          evento.historicalIntervalDisplay,
          evento.certaintyNote,
          evento.divergenceSummary,
          evento.proposals.map((proposta) => juntar(proposta.systemName, proposta.dateEstimate, proposta.basisNote)).join(' · '),
          evento.keyCharacters.join(', '),
          evento.externalSynchronism,
          referenciasTexto(evento.biblicalReferences),
        ),
      }),
    ),
  );

  registrar(
    'arqueologia',
    arqueologiaMod.ARCHAEOLOGY_CATALOG.map((artefato: ArchaeologyArtifactRecord) =>
      montarItem({
        id: `assuntos:arqueologia:${artefato.id}`,
        grupo: 'assuntos',
        titulo: artefato.title,
        subtitulo: `${artefato.datingLabel} · ${artefato.discoveryLocation}`,
        caminho: ['Arqueologia', artefato.categoryLabel, artefato.title],
        moduleId: 'arqueologia-biblica',
        destino: abrirPorId('artefato', artefato.id),
        apelidos: juntar(
          artefato.originalOrTechnicalName,
          artefato.catalogCode,
          artefato.categoryLabel,
          artefato.regions.join(', '),
          artefato.museumOrInstitution,
          artefato.discoveryLocation,
        ),
        corpo: juntar(
          artefato.description,
          artefato.periodLabel,
          artefato.datingLabel,
          artefato.materialAndDimensions,
          artefato.relationDegreeSummary,
          artefato.archaeologicalEvidence,
          artefato.academicHypothesis,
          artefato.religiousInterpretation,
          artefato.imageCaption,
          referenciasTexto(artefato.biblicalReferences),
          artefato.scientificReferences.join(' · '),
        ),
      }),
    ),
  );

  registrar(
    'arqueologia-geografia',
    arqueologiaMod.ARCHAEOLOGY_GEOGRAPHY.map((entidade) =>
      montarItem({
        id: `assuntos:arqueologia-geografia:${entidade.id}`,
        grupo: 'assuntos',
        titulo: entidade.nome,
        subtitulo: `${entidade.kindLabel} · ${entidade.nomeAtual}, ${entidade.paisAtual}`,
        caminho: ['Arqueologia', 'Geografia e cidades', entidade.nome],
        moduleId: 'arqueologia-biblica',
        destino: abrirPorId('entidade-arqueologica', entidade.id),
        apelidos: juntar(entidade.nomeHistorico, entidade.nomeAtual, entidade.regiaoHistorica, entidade.kindLabel),
        corpo: juntar(
          entidade.resumo, entidade.historia, entidade.arqueologia,
          entidade.relacaoBiblica, entidade.periodoLabel, entidade.evidenceLimits,
          referenciasTexto(entidade.biblicalReferences),
          entidade.scientificReferences.join(' · '),
        ),
      }),
    ),
  );

  registrar(
    'arqueologia-material',
    arqueologiaMod.ARCHAEOLOGY_MATERIAL.map((entidade) =>
      montarItem({
        id: `assuntos:arqueologia-material:${entidade.id}`,
        grupo: 'assuntos',
        titulo: entidade.nome,
        subtitulo: `${entidade.kindLabel} · ${entidade.datacaoLabel}`,
        caminho: ['Arqueologia', 'Cultura material', entidade.nome],
        moduleId: 'arqueologia-biblica',
        destino: abrirPorId('entidade-arqueologica', entidade.id),
        apelidos: juntar(entidade.nomeTecnico, entidade.kindLabel, entidade.localDescoberta, entidade.conservacao),
        corpo: juntar(
          entidade.resumo, entidade.evidencia, entidade.historia,
          entidade.relacaoBiblica, entidade.interpretacao, entidade.periodoLabel,
          entidade.material, entidade.evidenceLimits,
          referenciasTexto(entidade.biblicalReferences),
          entidade.scientificReferences.join(' · '),
        ),
      }),
    ),
  );

  registrar(
    'arqueologia-contexto',
    arqueologiaMod.ARCHAEOLOGY_CONTEXT.map((entidade) =>
      montarItem({
        id: `assuntos:arqueologia-contexto:${entidade.id}`,
        grupo: 'assuntos',
        titulo: entidade.nome,
        subtitulo: `${entidade.kindLabel} · ${entidade.datacaoLabel}`,
        caminho: ['Arqueologia', 'Contexto histórico', entidade.nome],
        moduleId: 'arqueologia-biblica',
        destino: abrirPorId('entidade-arqueologica', entidade.id),
        apelidos: juntar(entidade.nomeHistorico, entidade.kindLabel, entidade.territorio),
        corpo: juntar(
          entidade.resumo, entidade.evidencia, entidade.historia,
          entidade.relacaoBiblica, entidade.interpretacao, entidade.periodoLabel,
          entidade.evidenceLimits,
          referenciasTexto(entidade.biblicalReferences),
          entidade.scientificReferences.join(' · '),
        ),
      }),
    ),
  );

  registrar(
    'festas',
    calendarioMod.BIBLICAL_FEASTS.map((festa: BiblicalFeastEntry) =>
      montarItem({
        id: `assuntos:festa:${festa.id}`,
        grupo: 'assuntos',
        titulo: festa.name,
        subtitulo: `${festa.biblicalTiming} — ${festa.meaning}`,
        caminho: ['DALET | OS TEMPOS DE DEUS', 'As festas do Senhor', festa.name],
        moduleId: 'calendario-festas',
        destino: abrirPorId('festa', festa.id),
        apelidos: juntar(festa.hebrewName, festa.transliteration, festa.meaning, festa.categoryLabel),
        corpo: juntar(
          festa.meaning,
          festa.biblicalTiming,
          festa.seasonAndAgriculture,
          festa.historicalContext,
          festa.scripturalPractices.join(' · '),
          festa.relatedPassagesSummary,
          festa.jewishInterpretations,
          festa.christianInterpretations,
          festa.divergencesAndNotes,
          referenciasTexto(festa.references),
        ),
      }),
    ),
  );

  registrar(
    'meses',
    calendarioMod.BIBLICAL_MONTHS.map((mes: BiblicalMonthEntry) =>
      montarItem({
        // O mês não tem campo id na fonte: a ordem sagrada é a chave
        // que a própria tela do calendário usa para identificar o mês.
        id: `assuntos:mes:${mes.sacredOrder}`,
        grupo: 'assuntos',
        titulo: mes.postExilicName,
        subtitulo: `${mes.sacredOrder}º mês sagrado · ${mes.gregorianApprox}`,
        caminho: ['DALET | OS TEMPOS DE DEUS', 'Calendário anual', mes.postExilicName],
        moduleId: 'calendario-festas',
        destino: abrirMes(mes.sacredOrder),
        apelidos: juntar(
          mes.preExilicName,
          mes.hebrewScript,
          mes.gregorianApprox,
          mes.seasonLabel,
          `${mes.sacredOrder}º mês`,
          'mês bíblico calendário',
        ),
        corpo: juntar(
          mes.preExilicName,
          mes.hebrewScript,
          mes.gregorianApprox,
          mes.seasonLabel,
          mes.agriculturalCycle,
          mes.naturalCycleNote,
          mes.feastIds.join(', '),
          referenciasTexto(mes.references),
        ),
      }),
    ),
  );

  registrar(
    'simbolos',
    simbolismoMod.BIBLICAL_SYMBOLS.map((simbolo: BiblicalSymbolEntry) =>
      montarItem({
        id: `assuntos:simbolo:${simbolo.id}`,
        grupo: 'assuntos',
        titulo: simbolo.title,
        subtitulo: simbolo.summary,
        caminho: ['Simbolismo', simbolo.categoryLabel, simbolo.title],
        moduleId: 'simbolismo-tipologia',
        destino: abrirPorId('simbolo', simbolo.id),
        apelidos: juntar(simbolo.categoryLabel, simbolo.hebrewAndGreekTerms, simbolo.numericKeys?.join(', ')),
        corpo: juntar(
          simbolo.summary,
          simbolo.explicitTextualSymbolism,
          simbolo.interpretivePatterns,
          simbolo.speculationsAndLimits,
          simbolo.hebrewAndGreekTerms,
          simbolo.occurrences
            .map((ocorrencia) =>
              juntar(
                `${ocorrencia.bookName} ${ocorrencia.chapter}:${ocorrencia.verse}`,
                ocorrencia.stage,
                ocorrencia.contextSummary,
                ocorrencia.literalOrSymbolicNote,
              ),
            )
            .join(' · '),
          simbolo.bookParallels.join(' · '),
          simbolo.interpretations.map((leitura) => juntar(leitura.tradition, leitura.reading)).join(' · '),
        ),
      }),
    ),
  );

  registrar(
    'tabernaculo',
    tabernaculoMod.SANCTUARY_ELEMENTS.map((elemento: SanctuaryElementEntry) =>
      montarItem({
        id: `assuntos:tabernaculo:${elemento.id}`,
        grupo: 'assuntos',
        titulo: elemento.name,
        subtitulo: `${elemento.zoneLabel} · ${elemento.categoryLabel}`,
        caminho: ['Tabernáculo e Templo', elemento.categoryLabel, elemento.name],
        moduleId: 'tabernaculo-templo',
        destino: abrirPorId('elemento', elemento.id),
        apelidos: juntar(elemento.hebrewTerm, elemento.transliteration, elemento.categoryLabel, elemento.zoneLabel),
        corpo: juntar(
          elemento.liturgicalFunction,
          elemento.textualData,
          elemento.archaeologicalAndHistoricalContext,
          elemento.hypotheticalReconstructions,
          elemento.biblicalDimensions,
          elemento.metricApprox,
          elemento.materials.join(', '),
          elemento.zoneLabel,
          elemento.didacticImageCaption,
          referenciasTexto(elemento.references),
        ),
      }),
    ),
  );

  registrar(
    'genealogiaPessoas',
    genealogiasMod.GENEALOGY_PEOPLE.map((pessoa: GenealogyPersonNode) =>
      montarItem({
        id: `pessoas:genealogia:${pessoa.id}`,
        grupo: 'pessoas',
        titulo: pessoa.name,
        subtitulo: pessoa.summary,
        caminho: ['Genealogias', pessoa.name],
        moduleId: 'genealogias-biblicas',
        destino: abrirPorId('pessoa', pessoa.id),
        apelidos: juntar(
          pessoa.alternateNames?.join(', '),
          pessoa.spouseNames?.join(', '),
          pessoa.generationLabel,
        ),
        corpo: juntar(
          pessoa.summary,
          pessoa.generationLabel,
          pessoa.alternateNames?.join(', '),
          pessoa.spouseNames?.join(', '),
          pessoa.ages?.ageAtBirthOfNamedSon,
          pessoa.ages?.totalLifespan,
          pessoa.ages?.note,
          pessoa.textualOmissionsOrDivergences,
          referenciasTexto(pessoa.references),
        ),
      }),
    ),
  );

  registrar(
    'genealogiaComparacoes',
    genealogiasMod.GENEALOGY_COMPARISONS.map((comparacao: GenealogyComparisonEntry) =>
      montarItem({
        id: `assuntos:genealogia-comparacao:${comparacao.id}`,
        grupo: 'assuntos',
        titulo: comparacao.title,
        subtitulo: comparacao.scopeLabel,
        caminho: ['Genealogias', 'Comparações', comparacao.title],
        moduleId: 'genealogias-biblicas',
        destino: abrirPorId('comparacao', comparacao.id),
        apelidos: comparacao.scopeLabel,
        corpo: juntar(
          comparacao.scopeLabel,
          comparacao.leftSourceTitle,
          comparacao.leftSummary,
          comparacao.rightSourceTitle,
          comparacao.rightSummary,
          comparacao.omissionsAndVariants.join(' · '),
          comparacao.interpretiveApproaches.join(' · '),
          referenciasTexto(comparacao.references),
        ),
      }),
    ),
  );

  registrar(
    'nomesBiblicos',
    (nomesMod ?? []).map((verbete) =>
      montarItem({
        id: `assuntos:nome:${verbete.id}`,
        grupo: 'assuntos',
        titulo: verbete.nomePt,
        subtitulo: `Significado do nome: ${verbete.significadoPt}`,
        caminho: ['Nomes bíblicos', verbete.nomePt],
        moduleId: 'dicionario-nomes',
        destino: abrirPorId('nome', verbete.id),
        selo: 'Tradução por IA, não revisada',
        apelidos: juntar(verbete.nomeFonte, verbete.transliteracao, verbete.strong),
        corpo: juntar(
          verbete.significadoPt,
          verbete.significadoFonte,
          verbete.original,
          verbete.incerteza,
          referenciasTexto(verbete.referencias),
        ),
      }),
    ),
  );

  const rotuloNivel = new Map(quizMod.QUIZ_LEVELS.map((nivel) => [nivel.id, nivel.label]));
  const contadorQuiz = new Map<string, number>();
  registrar(
    'quiz',
    quizMod.QUIZ_PERGUNTAS_CURADAS.map((pergunta: QuizPerguntaCurada) => {
      const ordem = (contadorQuiz.get(pergunta.level) ?? 0) + 1;
      contadorQuiz.set(pergunta.level, ordem);
      const nivel = rotuloNivel.get(pergunta.level) ?? pergunta.level;
      return montarItem({
        id: `assuntos:quiz:${pergunta.level}:${ordem}`,
        grupo: 'assuntos',
        titulo: pergunta.prompt,
        subtitulo: pergunta.reference,
        caminho: ['Início', 'Quiz bíblico', nivel],
        moduleId: 'inicio',
        destino: abrirQuiz(),
        apelidos: juntar(pergunta.reference, `quiz bíblico pergunta nível ${nivel}`),
        // Sem a resposta correta: só a referência e a explicação.
        corpo: juntar(pergunta.reference, pergunta.explanation),
      });
    }),
  );

  /* 7. Ferramentas (módulos reais do registro) --------------------- */
  registrar(
    'ferramentas',
    registroMod.DALET_MODULES.filter((m) => !['sistema-visual', 'hebraico-biblico', 'grego-biblico', 'lexico-hebraico', 'lexico-grego', 'analise-morfologica', 'analise-sintatica'].includes(m.id)).map((modulo) =>
      montarItem({
        id: `ferramentas:${modulo.id}`,
        grupo: 'ferramentas',
        titulo: modulo.label,
        subtitulo: modulo.description,
        caminho: ['Ferramentas', modulo.label],
        moduleId: modulo.id,
        apelidos: juntar(modulo.shortLabel, modulo.defaultContextTitle),
        corpo: juntar(modulo.description, modulo.shortLabel, modulo.label),
      }),
    ),
  );

  if (complemento) {
    const complementares = itens.filter(
      (item) => item.resultado.id.startsWith('biblia:subtitulo:') || item.resultado.id.startsWith('assuntos:nome:'),
    );
    return {
      itens: complementares,
      contagens: {
        subtitulos: contagens.subtitulos ?? 0,
        nomesBiblicos: contagens.nomesBiblicos ?? 0,
        total: complementares.length,
      },
    };
  }
  contagens.total = itens.length;
  return { itens, contagens };
}

/** Itens da Biblioteca com o corpo real da fonte de cada coleção. */
function itensBiblioteca(
  catalogo: BibliotecaItem[],
  fontes: BibliotecaFontes,
  colecaoPorId: (id: BibliotecaItem['colecaoId']) => { titulo: string },
): BuscaItemIndice[] {
  const classicoPorId = new Map(fontes.classicos.map((item) => [item.id, item]));
  const personagemPorId = new Map(fontes.personagens.map((item) => [item.id, item]));
  const povoPorId = new Map(fontes.povos.map((item) => [item.id, item]));
  const livroPorId = new Map(fontes.livros.map((item) => [item.id, item]));
  const sermaoPorId = new Map(fontes.sermoes.map((item) => [item.id, item]));
  const mackintoshPorId = new Map(fontes.mackintosh.map((item) => [item.id, item]));

  return catalogo.map((item) => {
    let corpoFonte = '';
    if (item.colecaoId === 'classicos') {
      const classico = classicoPorId.get(item.fonteId);
      if (classico) {
        corpoFonte = juntar(
          classico.introPt,
          classico.pointsPt.join(' · '),
          classico.conclusionPt,
          classico.author,
          classico.authorYears,
          classico.work,
          classico.originalTitle,
          classico.reference,
          classico.theme,
          classico.kind === 'esboco' ? 'esboço de sermão' : 'estudo',
          classico.supportRefs.join(', '),
        );
      }
    } else if (item.colecaoId === 'sermoes') {
      const sermao = sermaoPorId.get(item.fonteId);
      if (sermao) {
        // Só metadados no índice: o texto do sermão baixa ao abrir.
        corpoFonte = juntar(
          sermao.resumoPt,
          'Charles H. Spurgeon',
          sermao.tituloOriginal,
          `sermão nº ${sermao.numero}`,
          sermao.tema,
          sermao.referencia,
          sermao.supportRefs.join(', '),
          'sermões de Spurgeon',
        );
      }
    } else if (item.colecaoId === 'mackintosh') {
      const nota = mackintoshPorId.get(item.fonteId);
      if (nota) {
        // Só metadados no índice: o texto da nota baixa ao abrir.
        corpoFonte = juntar(
          nota.resumoPt,
          'C. H. Mackintosh',
          'Notas sobre o Pentateuco',
          nota.divisaoOriginal,
          nota.tema,
          nota.referencia,
          nota.supportRefs.join(', '),
          'notas de Mackintosh comentário Gênesis',
          nota.textoCompleto ? 'texto completo' : 'resumo',
        );
      }
    } else if (item.colecaoId === 'personagens') {
      const pessoa = personagemPorId.get(item.fonteId);
      if (pessoa) corpoFonte = corpoPersonagemBiblioteca(pessoa);
    } else if (item.colecaoId === 'povos') {
      const povo = povoPorId.get(item.fonteId);
      if (povo) corpoFonte = corpoPovo(povo);
    } else {
      const livro = livroPorId.get(item.fonteId);
      const intro = fontes.introducoes[item.fonteId];
      corpoFonte = juntar(
        intro?.theme,
        intro?.context,
        intro?.author,
        intro?.era,
        livro?.libraryCategoryLabel,
        livro?.testamentLabel,
        livro?.abbr,
        livro ? `${livro.chapters} capítulos` : undefined,
      );
    }

    return montarItem({
      id: `biblioteca:${item.id}`,
      grupo: 'biblioteca',
      titulo: item.titulo,
      subtitulo: item.resumo,
      caminho: ['Biblioteca', colecaoPorId(item.colecaoId).titulo, item.titulo],
      moduleId: 'biblioteca-biblica',
      destino: abrirItemBiblioteca(item.id),
      selo: item.selo,
      // item.busca já traz título/autor/tema/coleção normalizados.
      apelidos: juntar(item.etiqueta, item.filtro, item.busca),
      corpo: juntar(item.titulo, item.etiqueta, item.resumo, corpoFonte),
    });
  });
}

/** Cidades das rotas, únicas por nome, com o raio-X quando existe. */
function itensCidades(
  mapas: JourneyMap[],
  perfis: Record<string, CityProfile>,
): BuscaItemIndice[] {
  const porNome = new Map<
    string,
    { notas: string[]; referencias: string[]; rotas: string[] }
  >();
  for (const mapa of mapas) {
    for (const parada of mapa.stops) {
      const atual = porNome.get(parada.name) ?? { notas: [], referencias: [], rotas: [] };
      if (!atual.notas.includes(parada.note)) atual.notas.push(parada.note);
      if (!atual.referencias.includes(parada.refLabel)) atual.referencias.push(parada.refLabel);
      if (!atual.rotas.includes(mapa.title)) atual.rotas.push(mapa.title);
      porNome.set(parada.name, atual);
    }
  }

  return [...porNome.entries()].map(([nome, dados]) => {
    const perfil = perfis[nome];
    return montarItem({
      id: `lugares:cidade:${encodeURIComponent(nome)}`,
      grupo: 'lugares',
      titulo: nome,
      subtitulo: perfil?.summary ?? dados.notas[0],
      caminho: ['Atlas', 'Raio-X', nome],
      moduleId: 'atlas-biblico',
      destino: abrirCidade(nome),
      apelidos: juntar(perfil?.modernName, dados.referencias.join(', ')),
      corpo: juntar(
        dados.notas.join(' · '),
        perfil?.summary,
        perfil?.modernName,
        perfil?.people.join(', '),
        dados.referencias.join(', '),
        dados.rotas.join(' · '),
      ),
    });
  });
}

/* ------------------------------------------------------------------ */
/* Porta de entrada (cache de promessa)                                */
/* ------------------------------------------------------------------ */

let cacheIndice: Promise<IndiceEstatico> | null = null;

/**
 * Carrega o índice estático uma única vez: a primeira busca paga o
 * chunk dos dados; as seguintes reusam a mesma promessa. Se a
 * montagem falhar, o cache limpa para a próxima tentativa poder
 * tentar de novo (nada de erro preso para sempre).
 */
export function carregarIndiceEstatico(): Promise<IndiceEstatico> {
  if (!cacheIndice) {
    cacheIndice = montarIndice().catch((erro: unknown) => {
      cacheIndice = null;
      throw erro;
    });
  }
  return cacheIndice;
}

let cacheComplemento: Promise<IndiceEstatico> | null = null;

/**
 * Complemento pesado do índice (subtítulos dos 66 livros + Dicionário
 * de Nomes): baixa depois do núcleo, na primeira busca, e entra nos
 * resultados de forma progressiva. Resultado final é o mesmo de antes;
 * abrir a tela de busca não baixa nada disto.
 */
export function carregarIndiceComplementar(): Promise<IndiceEstatico> {
  if (!cacheComplemento) {
    cacheComplemento = montarIndice(true).catch((erro: unknown) => {
      cacheComplemento = null;
      throw erro;
    });
  }
  return cacheComplemento;
}
