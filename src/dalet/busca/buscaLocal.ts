/**
 * Índice do que mora só no aparelho: Caderno, anotações do Leitor,
 * favoritos, destaques, estudos salvos da IA e favoritos da
 * Biblioteca. Nada disso sai do aparelho — a busca lê as mesmas
 * chaves que as telas já usam e devolve resultados com caminho.
 */

import { abrirEstudoSalvo, abrirItemBiblioteca, abrirNota, abrirVersiculo } from '../core/destinos';
import { BIBLICAL_BOOKS } from '../data/biblicalBooks';
import { loadStudyNotes } from '../notes/studyNotesStore';
import { loadSavedStudies } from '../assistant/savedStudiesStore';
import { carregarProgressoBiblioteca } from '../biblioteca/bibliotecaProgresso';
import {
  loadReaderFavorites,
  loadReaderHighlights,
  loadReaderNotes,
} from '../services/readerPersistenceService';
import { normalizarBusca } from './buscaTexto';
import type { BuscaItemIndice } from './buscaTipos';

function item(
  parcial: Omit<BuscaItemIndice['resultado'], 'grupo'> & {
    apelidos?: string;
    corpo?: string;
  },
): BuscaItemIndice {
  const { apelidos = '', corpo = '', ...resultado } = parcial;
  return {
    resultado: { ...resultado, grupo: 'notas' },
    tituloNorm: normalizarBusca(resultado.titulo),
    apelidosNorm: normalizarBusca(apelidos),
    corpoNorm: normalizarBusca(corpo),
  };
}

function referenciaDeChave(chave: string): {
  bookId: string;
  chapter: number;
  verse: number;
  rotulo: string;
} | null {
  const [bookId, chapterRaw, verseRaw] = chave.split(':');
  const book = BIBLICAL_BOOKS.find((b) => b.id === bookId);
  const chapter = Number(chapterRaw);
  const verse = Number(verseRaw);
  if (!book || !Number.isInteger(chapter) || !Number.isInteger(verse)) {
    return null;
  }
  return {
    bookId: book.id,
    chapter,
    verse,
    rotulo: `${book.name} ${chapter}:${verse}`,
  };
}

/** Monta o índice local na hora (leitura leve, sem rede). */
export function carregarIndiceLocal(): BuscaItemIndice[] {
  const itens: BuscaItemIndice[] = [];

  for (const nota of loadStudyNotes()) {
    itens.push(
      item({
        id: `notas:caderno:${nota.id}`,
        titulo: nota.title,
        subtitulo: nota.reference
          ? `${nota.reference} · ${nota.body.replace(/\s+/g, ' ').slice(0, 110)}`
          : nota.body.replace(/\s+/g, ' ').slice(0, 130),
        caminho: ['Suas notas', 'Caderno de estudos', nota.title],
        destino: { moduleId: 'notas-estudo', destino: abrirNota(nota.id) },
        apelidos: `${nota.reference} ${nota.tags.join(' ')} caderno esboco sermao`,
        corpo: nota.body,
      }),
    );
  }

  for (const anotacao of Object.values(loadReaderNotes())) {
    const ref = referenciaDeChave(anotacao.key);
    itens.push(
      item({
        id: `notas:anotacao:${anotacao.key}`,
        titulo: anotacao.reference || ref?.rotulo || 'Anotação',
        subtitulo: anotacao.text.replace(/\s+/g, ' ').slice(0, 130),
        caminho: [
          'Suas notas',
          'Anotações do Leitor',
          anotacao.reference || ref?.rotulo || 'Anotação',
        ],
        destino: ref
          ? {
              moduleId: 'leitura-biblica',
              destino: abrirVersiculo(ref.bookId, ref.chapter, ref.verse),
            }
          : { moduleId: 'leitura-biblica' },
        apelidos: 'anotacao nota leitor',
        corpo: anotacao.text,
      }),
    );
  }

  for (const favorito of Object.values(loadReaderFavorites())) {
    const book = BIBLICAL_BOOKS.find((b) => b.id === favorito.bookId);
    const rotulo =
      favorito.reference ||
      (book ? `${book.name} ${favorito.chapter}:${favorito.verse}` : 'Favorito');
    itens.push(
      item({
        id: `notas:favorito:${favorito.bookId}:${favorito.chapter}:${favorito.verse}`,
        titulo: rotulo,
        subtitulo: 'Versículo favorito neste aparelho',
        caminho: ['Suas notas', 'Favoritos', rotulo],
        destino: {
          moduleId: 'leitura-biblica',
          destino: abrirVersiculo(favorito.bookId, favorito.chapter, favorito.verse),
        },
        apelidos: 'favorito salvo estrela',
        corpo: rotulo,
      }),
    );
  }

  for (const chave of Object.keys(loadReaderHighlights())) {
    const ref = referenciaDeChave(chave);
    if (!ref) continue;
    itens.push(
      item({
        id: `notas:destaque:${chave}`,
        titulo: ref.rotulo,
        subtitulo: 'Versículo destacado neste aparelho',
        caminho: ['Suas notas', 'Destaques', ref.rotulo],
        destino: {
          moduleId: 'leitura-biblica',
          destino: abrirVersiculo(ref.bookId, ref.chapter, ref.verse),
        },
        apelidos: 'destaque marcado grifado',
        corpo: ref.rotulo,
      }),
    );
  }

  for (const estudo of loadSavedStudies()) {
    const corpoResultado = [
      estudo.result?.summaryTitle ?? '',
      estudo.result?.directSynthesis ?? '',
      ...(estudo.result?.textualAndHistoricalFacts ?? []),
      ...(estudo.result?.studyOutline ?? []).map(
        (secao) => `${secao.sectionTitle} ${secao.keyPoints.join(' ')}`,
      ),
    ].join(' ');
    itens.push(
      item({
        id: `notas:estudo:${estudo.id}`,
        titulo: estudo.title,
        subtitulo: estudo.reference
          ? `${estudo.reference} · estudo salvo da IA`
          : 'Estudo salvo da IA neste aparelho',
        caminho: ['Suas notas', 'Estudos salvos', estudo.title],
        destino: {
          moduleId: 'assistente-investigacao',
          destino: abrirEstudoSalvo(estudo.id),
        },
        selo: 'Resposta de IA salva · não revisada',
        apelidos: `${estudo.reference} ${estudo.strongCode} ${estudo.modeLabel} estudo salvo assistente`,
        corpo: `${estudo.query} ${estudo.researcherNotes} ${corpoResultado}`,
      }),
    );
  }

  const progresso = carregarProgressoBiblioteca();
  for (const [itemId, dados] of Object.entries(progresso)) {
    if (!dados.favorito && dados.progresso <= 0) continue;
    const nome = itemId.split(':').slice(1).join(' ').replace(/-/g, ' ');
    itens.push(
      item({
        id: `notas:biblioteca:${itemId}`,
        titulo: nome || itemId,
        subtitulo: dados.favorito
          ? 'Favorito da Biblioteca neste aparelho'
          : 'Leitura começada na Biblioteca',
        caminho: ['Suas notas', 'Minha leitura', nome || itemId],
        destino: {
          moduleId: 'biblioteca-biblica',
          destino: abrirItemBiblioteca(itemId),
        },
        apelidos: 'biblioteca favorito leitura continuar',
        corpo: itemId.replace(/[:_-]/g, ' '),
      }),
    );
  }

  return itens;
}
