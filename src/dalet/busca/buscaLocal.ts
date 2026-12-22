/**
 * Índice do que mora só no aparelho: Caderno novo
 * (`dalet_caderno_v1`), notas antigas, anotações do Leitor,
 * favoritos, destaques, estudos salvos da IA e favoritos da
 * Biblioteca. Nada disso sai do aparelho — a busca lê as mesmas
 * chaves que as telas já usam e devolve resultados com caminho.
 *
 * Correção do lote 1 da Minha Biblioteca (20 dez 2026): até aqui a
 * busca só indexava as notas legadas e NÃO achava anotação criada
 * no Caderno novo. Agora a base única entra no índice, lida crua e
 * saneada, sem gravar nem disparar a migração (buscar não pode
 * escrever no aparelho). Entrada migrada e não editada não duplica
 * o resultado legado correspondente; entrada migrada e editada no
 * Caderno substitui o legado, porque é a versão que vale. Entrada
 * na lixeira não aparece.
 */

import {
  CADERNO_STORAGE_KEY,
  CADERNO_TIPO_LABELS,
  sanearBase,
  type CadernoEntrada,
} from '../core/cadernoBase';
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

/**
 * Entradas do Caderno novo, somente leitura: lê a chave crua e
 * saneia, sem `carregarCaderno()` (que gravaria a migração).
 * Sem a chave (Caderno nunca aberto), devolve vazio e os legados
 * abaixo continuam cobrindo o que existe.
 */
function lerEntradasCaderno(): CadernoEntrada[] {
  try {
    if (typeof window === 'undefined') return [];
    const bruto = window.localStorage.getItem(CADERNO_STORAGE_KEY);
    if (!bruto) return [];
    return sanearBase(JSON.parse(bruto) as unknown).entradas.filter(
      (entrada) => !entrada.excluidoEm,
    );
  } catch {
    return [];
  }
}

/** Entrada migrada e depois editada no Caderno: a versão nova vale. */
function editadaNoCaderno(entrada: CadernoEntrada): boolean {
  return (
    entrada.atualizadoEm !==
    (entrada.extra.legadoAtualizadoEm ?? entrada.atualizadoEm)
  );
}

/** Monta o índice local na hora (leitura leve, sem rede). */
export function carregarIndiceLocal(): BuscaItemIndice[] {
  const itens: BuscaItemIndice[] = [];
  const entradasCaderno = lerEntradasCaderno();
  const editadas = new Set(
    entradasCaderno.filter(editadaNoCaderno).map((entrada) => entrada.id),
  );
  // Ids migrados já representados por um resultado legado abaixo:
  // a entrada correspondente do Caderno não entra de novo.
  const representadas = new Set<string>();

  for (const nota of loadStudyNotes()) {
    if (editadas.has(`legado:nota:${nota.id}`)) continue;
    representadas.add(`legado:nota:${nota.id}`);
    itens.push(
      item({
        id: `notas:caderno:${nota.id}`,
        titulo: nota.title,
        subtitulo: nota.reference
          ? `${nota.reference} · ${nota.body.replace(/\s+/g, ' ').slice(0, 110)}`
          : nota.body.replace(/\s+/g, ' ').slice(0, 130),
        caminho: ['Suas notas', 'Anotações', nota.title],
        destino: { moduleId: 'notas-estudo', destino: abrirNota(nota.id) },
        apelidos: `${nota.reference} ${nota.tags.join(' ')} caderno esboco sermao`,
        corpo: nota.body,
      }),
    );
  }

  for (const anotacao of Object.values(loadReaderNotes())) {
    if (editadas.has(`legado:versiculo:${anotacao.key}`)) continue;
    representadas.add(`legado:versiculo:${anotacao.key}`);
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
    const legadoId = `legado:favorito:${favorito.bookId}:${favorito.chapter}:${favorito.verse}`;
    if (editadas.has(legadoId)) continue;
    representadas.add(legadoId);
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
    if (editadas.has(`legado:destaque:${chave}`)) continue;
    representadas.add(`legado:destaque:${chave}`);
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
    if (editadas.has(`legado:estudo:${estudo.id}`)) continue;
    representadas.add(`legado:estudo:${estudo.id}`);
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
    if (dados.favorito) {
      representadas.add(`legado:biblioteca-favorito:${itemId}`);
    }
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

  // Caderno novo: toda entrada fora da lixeira que ainda não foi
  // representada por um resultado legado acima (ou cuja versão
  // editada no Caderno substituiu o legado).
  for (const entrada of entradasCaderno) {
    if (representadas.has(entrada.id) && !editadas.has(entrada.id)) continue;
    const rotuloTipo = CADERNO_TIPO_LABELS[entrada.tipo];
    const trechoCorpo = entrada.corpo.replace(/\s+/g, ' ').trim().slice(0, 110);
    itens.push(
      item({
        id: `notas:caderno-novo:${entrada.id}`,
        titulo: entrada.titulo,
        subtitulo: entrada.referencia
          ? `${entrada.referencia} · ${trechoCorpo || rotuloTipo}`
          : trechoCorpo || rotuloTipo,
        caminho:
          entrada.tipo === 'favorito'
            ? ['Biblioteca', 'Favoritos', entrada.titulo]
            : ['Suas notas', 'Anotações', entrada.titulo],
        destino: { moduleId: 'notas-estudo', destino: abrirNota(entrada.id) },
        ...(entrada.origem === 'dalet_assistant_saved_studies_v1'
          ? { selo: 'Resposta de IA salva · não revisada' }
          : {}),
        apelidos: `${rotuloTipo} ${entrada.referencia} ${entrada.tags.join(' ')} ${entrada.pasta} caderno anotacao`,
        corpo: [
          entrada.corpo,
          entrada.referencia,
          entrada.pasta,
          ...entrada.tags,
          ...Object.values(entrada.extra),
          ...entrada.tarefas.map((tarefa) => tarefa.texto),
          ...entrada.nos.map((no) => no.texto),
          ...entrada.tabelas.flatMap((tabela) => [
            tabela.titulo,
            ...tabela.linhas.flat(),
          ]),
          ...entrada.lugares.flatMap((lugar) => [
            lugar.nome,
            lugar.nomeModerno ?? '',
            lugar.tipo,
          ]),
        ].join('\n'),
      }),
    );
  }

  return itens;
}
