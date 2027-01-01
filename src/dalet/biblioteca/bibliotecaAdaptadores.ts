/**
 * Adaptadores de leitura da Biblioteca: convertem o acervo existente
 * em leitura em página, só reorganizando o que já existe — nenhum
 * texto novo inventado, nenhum texto duplicado no catálogo.
 */

import { parseBibleReference } from '../services/advancedSearchService';
import {
  BOOK_SUMMARY_SEAL,
  loadBookSummary,
  type BookSummaryBlock,
} from '../services/bookSummaryService';
import {
  carregarFontesBiblioteca,
  LIVROS_COM_RESUMO_COMPLETO,
} from './bibliotecaCatalogo';
import { carregarTextoSermao } from './sermoesSpurgeon';
import { carregarTextoMackintosh } from './notasMackintosh';
import {
  carregarTextoCompletoClassico,
  metaTextoCompletoClassico,
} from './classicosTextoCompleto';
import {
  carregarTextoCompletoPersonagem,
  metaTextoCompletoPersonagem,
} from './personagensTextoCompleto';
import type {
  BibliotecaItem,
  BibliotecaLeitura,
  BibliotecaParte,
  BibliotecaReferencia,
} from './bibliotecaTipos';
import {
  carregarContextoLivro,
  SELO_CONTEXTO_LIVRO,
} from './livrosContexto';

function referenciaDe(rotulo: string): BibliotecaReferencia | null {
  const parsed = parseBibleReference(rotulo);
  if (!parsed) return null;
  return {
    rotulo,
    bookId: parsed.bookId,
    chapter: parsed.chapter ?? 1,
    verse: parsed.verse ?? 1,
  };
}

function referenciasDe(rotulos: string[]): BibliotecaReferencia[] {
  const vistas = new Set<string>();
  const refs: BibliotecaReferencia[] = [];
  for (const rotulo of rotulos) {
    const ref = referenciaDe(rotulo);
    if (ref && !vistas.has(ref.rotulo)) {
      vistas.add(ref.rotulo);
      refs.push(ref);
    }
  }
  return refs;
}

/** Remove a marcação [[...]] do Resumo, guardando as referências. */
function limparMarcacao(
  texto: string,
  bookId: string,
  coletadas: BibliotecaReferencia[],
): string {
  return texto.replace(
    /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g,
    (_todo, alvo: string, rotulo?: string) => {
      const trecho = alvo.trim();
      const soCapVers = /^(\d+):(\d+)$/.exec(trecho);
      if (soCapVers) {
        coletadas.push({
          rotulo: rotulo?.trim() || trecho,
          bookId,
          chapter: Number(soCapVers[1]),
          verse: Number(soCapVers[2]),
        });
        return rotulo?.trim() || `(${trecho})`;
      }
      const ref = referenciaDe(rotulo?.trim() || trecho);
      if (ref) coletadas.push(ref);
      return rotulo?.trim() || trecho;
    },
  );
}

async function leituraClassico(item: BibliotecaItem): Promise<BibliotecaLeitura | null> {
  const fontes = await carregarFontesBiblioteca();
  const fonte = fontes.classicos.find((c) => c.id === item.fonteId);
  if (!fonte) return null;
  const refs = referenciasDe([fonte.reference, ...fonte.supportRefs]);
  // Texto completo ao lado do Resumo (Murray, lote 1): só baixa o
  // chunk da obra ao abrir esta leitura; falha de chunk não derruba
  // o Resumo — a aba completa mostra estado honesto na tela.
  const metaCompleto = metaTextoCompletoClassico(fonte.id);
  const completo = metaCompleto
    ? await carregarTextoCompletoClassico(fonte.id).catch(() => null)
    : null;
  return {
    abertura: `${fonte.kind === 'esboco' ? 'Esboço' : 'Estudo'} de ${fonte.author} (${fonte.authorYears}), a partir de “${fonte.work}”, sobre ${fonte.reference} — tema: ${fonte.theme.toLowerCase()}.`,
    partes: [
      { titulo: 'Abertura', paragrafos: [fonte.introPt] },
      ...fonte.pointsPt.map((ponto, indice) => {
        const [cabeca, ...resto] = ponto.split(' — ');
        const temCabeca = resto.length > 0 && cabeca.length < 90;
        return {
          titulo: temCabeca ? cabeca : `Parte ${indice + 1}`,
          paragrafos: [temCabeca ? resto.join(' — ') : ponto],
        };
      }),
    ],
    conclusao: fonte.conclusionPt,
    referencias: refs,
    textoCompleto:
      metaCompleto && completo
        ? {
            cobertura: metaCompleto.cobertura,
            selo: metaCompleto.selo,
            credito: metaCompleto.credito,
            abertura: completo.abertura,
            partes: completo.partes.map((parte) => ({
              titulo: parte.titulo,
              paragrafos: parte.paragrafos,
              citacao: parte.citacao,
            })),
            conclusao: completo.conclusao,
          }
        : undefined,
  };
}

async function carregarCompletoSpurgeon(id: string): Promise<{
  abertura: string;
  partes: Array<{ titulo: string; paragrafos: string[] }>;
  conclusao: string;
} | null> {
  switch (id) {
    case 'spurgeon-luz-natural-espiritual': {
      const m = await import('../data/pregacao/spurgeonLuz');
      return { abertura: '', partes: m.SPURGEON_LUZ_PARTES, conclusao: '' };
    }
    case 'spurgeon-senhor-meu-pastor':
      return (await import('./sermoes-completos/spurgeonSenhorMeuPastor')).default;
    case 'spurgeon-amor-imensuravel':
      return (await import('./sermoes-completos/spurgeonAmorImensuravel')).default;
    case 'spurgeon-nenhuma-condenacao':
      return (await import('./sermoes-completos/spurgeonNenhumaCondenacao')).default;
    case 'spurgeon-recepcao-prodigo':
      return (await import('./sermoes-completos/spurgeonRecepcaoProdigo')).default;
    case 'spurgeon-descanso-cansados':
      return (await import('./sermoes-completos/spurgeonDescansoCansados')).default;
    case 'spurgeon-coroa-de-espinhos':
      return (await import('./sermoes-completos/spurgeonCoroaDeEspinhos')).default;
    default:
      return null;
  }
}

async function leituraSermao(item: BibliotecaItem): Promise<BibliotecaLeitura | null> {
  const fontes = await carregarFontesBiblioteca();
  const meta = fontes.sermoes.find((s) => s.id === item.fonteId);
  if (!meta) return null;
  const texto = await carregarTextoSermao(meta.id);
  if (!texto) return null;
  // Texto completo ao lado do Resumo: "Luz" reaproveita o mesmo
  // arquivo da seção Pregação, sem duplicar; os outros cinco
  // sermões completos moram em sermoes-completos/ e só baixam
  // ao abrir a leitura.
  const completo = meta.completoPalavras
    ? await carregarCompletoSpurgeon(meta.id).catch(() => null)
    : null;
  return {
    abertura: texto.abertura,
    partes: texto.partes.map((parte) => ({
      titulo: parte.titulo,
      paragrafos: parte.paragrafos,
      citacao: parte.citacao,
      referencias: parte.referencias
        ? referenciasDe(parte.referencias)
        : undefined,
    })),
    conclusao: `${texto.conclusao}\n\nFonte: C. H. Spurgeon, “${meta.tituloOriginal}”, sermão nº ${meta.numero}, pregado em ${meta.pregadoEm}. Original em domínio público consultado em ${meta.fonteUrl}. ${meta.completoPalavras ? 'Resumo traduzido; o sermão integral está na aba Texto completo.' : 'Leitura em resumo traduzido; não é o sermão integral.'}`,
    referencias: referenciasDe([meta.referencia, ...meta.supportRefs]),
    textoCompleto: completo
      ? {
          cobertura: `Texto completo · sermão nº ${meta.numero}`,
          selo: 'Tradução por IA · não revisada',
          credito: `Charles H. Spurgeon (1834–1892), “${meta.tituloOriginal}”, sermão nº ${meta.numero}, pregado em ${meta.pregadoEm}, sobre ${meta.referencia}. Original em domínio público, conferido no CCEL: ${meta.fonteUrl}. Tradução nossa a partir do original inglês; nenhuma tradução portuguesa moderna foi consultada.${meta.id === 'spurgeon-luz-natural-espiritual' ? ' O mesmo texto está na seção Pregação, com narração.' : ''}`,
          abertura: completo.abertura,
          partes: completo.partes.map((parte) => ({
            titulo: parte.titulo,
            paragrafos: parte.paragrafos,
          })),
          conclusao: completo.conclusao,
        }
      : undefined,
  };
}

async function leituraMackintosh(item: BibliotecaItem): Promise<BibliotecaLeitura | null> {
  const fontes = await carregarFontesBiblioteca();
  const meta = fontes.mackintosh.find((n) => n.id === item.fonteId);
  if (!meta) return null;
  const texto = await carregarTextoMackintosh(meta.id);
  if (!texto) return null;
  return {
    abertura: texto.abertura,
    partes: texto.partes.map((parte) => ({
      titulo: parte.titulo,
      paragrafos: parte.paragrafos,
      citacao: parte.citacao,
      referencias: parte.referencias
        ? referenciasDe(parte.referencias)
        : undefined,
    })),
    conclusao: `${texto.conclusao}\n\nFonte: C. H. Mackintosh (1820–1896), “Notes on the Book of Genesis”, ${meta.divisaoOriginal} (primeira edição americana, Filadélfia, 1863). Original em domínio público, texto via Project Gutenberg nº 37915: ${meta.fonteUrl}. ${
      meta.textoCompleto
        ? 'Texto completo do capítulo, traduzido por IA a partir do original inglês e ainda não revisado; nenhuma tradução portuguesa moderna foi consultada. Polêmicas datadas do original de 1863 foram mantidas com fidelidade, sem ampliar.'
        : 'Resumo traduzido do original inglês. Nenhuma tradução portuguesa moderna foi consultada.'
    } Mackintosh escreve a partir da perspectiva dos Irmãos (dispensacionalista).`,
    referencias: referenciasDe([meta.referencia, ...meta.supportRefs]),
  };
}

async function leituraPersonagem(item: BibliotecaItem): Promise<BibliotecaLeitura | null> {
  const fontes = await carregarFontesBiblioteca();
  const pessoa = fontes.personagens.find((p) => p.id === item.fonteId);
  if (!pessoa) return null;
  const partes: BibliotecaParte[] = [
    { titulo: 'Quem foi', paragrafos: [pessoa.summary] },
  ];
  if (pessoa.lifeline.length > 0) {
    partes.push({
      titulo: 'Linha de vida',
      paragrafos: pessoa.lifeline.map(
        (marco) =>
          `${marco.orderLabel} — ${marco.title}: ${marco.description} (${marco.reference})`,
      ),
      referencias: referenciasDe(pessoa.lifeline.map((m) => m.reference)),
    });
  }
  if (pessoa.historicalContext) {
    partes.push({
      titulo: 'Contexto histórico',
      paragrafos: [pessoa.historicalContext],
    });
  }
  const familia: string[] = [];
  const listar = (rotulo: string, membros: Array<{ name: string; role: string }>) => {
    if (membros.length > 0) {
      familia.push(
        `${rotulo}: ${membros.map((m) => `${m.name} (${m.role})`).join('; ')}.`,
      );
    }
  };
  listar('Pais', pessoa.family.parents);
  listar('Cônjuge', pessoa.family.spouses);
  listar('Irmãos', pessoa.family.siblings);
  listar('Filhos', pessoa.family.children);
  if (pessoa.genealogySummary) familia.unshift(pessoa.genealogySummary);
  if (familia.length > 0) {
    partes.push({ titulo: 'Família', paragrafos: familia });
  }
  if (pessoa.relatedCharacters.length > 0) {
    partes.push({
      titulo: 'Pessoas relacionadas',
      paragrafos: pessoa.relatedCharacters.map(
        (rel) => `${rel.name} — ${rel.relationship}.`,
      ),
    });
  }
  if (pessoa.similarNames.length > 0) {
    partes.push({
      titulo: 'Não confundir',
      paragrafos: pessoa.similarNames.map(
        (s) => `${s.name}: ${s.distinction} (${s.reference})`,
      ),
      referencias: referenciasDe(pessoa.similarNames.map((s) => s.reference)),
    });
  }
  const metaCompletoPersonagem = metaTextoCompletoPersonagem(pessoa.id);
  const completoPersonagem = metaCompletoPersonagem
    ? await carregarTextoCompletoPersonagem(pessoa.id).catch(() => null)
    : null;
  const linhasOriginal = [
    { rotulo: 'Nome no original', valor: pessoa.originalName.script },
    { rotulo: 'Transliteração', valor: pessoa.originalName.transliteration },
    { rotulo: 'Língua', valor: pessoa.originalName.language },
    {
      rotulo: 'Significado',
      valor: pessoa.nameMeaningDocumented
        ? pessoa.nameMeaning
        : `${pessoa.nameMeaning} (significado não documentado com certeza)`,
    },
  ];
  if (pessoa.originalName.strongCode) {
    linhasOriginal.push({ rotulo: 'Strong', valor: pessoa.originalName.strongCode });
  }
  return {
    abertura: `${pessoa.name} · ${pessoa.historicalPeriod}${pessoa.locations.length > 0 ? ` · ${pessoa.locations.join(', ')}` : ''}.`,
    partes,
    caixaOriginal: { titulo: 'No original', linhas: linhasOriginal },
    referencias: pessoa.references.map((ref) => ({
      rotulo: `${ref.bookName} ${ref.chapter}:${ref.verse}`,
      bookId: ref.bookId,
      chapter: ref.chapter,
      verse: ref.verse,
    })),
    textoCompleto:
      metaCompletoPersonagem && completoPersonagem
        ? {
            cobertura: metaCompletoPersonagem.cobertura,
            selo: metaCompletoPersonagem.selo,
            credito: metaCompletoPersonagem.credito,
            abertura: completoPersonagem.abertura,
            partes: completoPersonagem.partes.map((parte) => ({
              titulo: parte.titulo,
              paragrafos: parte.paragrafos,
              referencias: parte.referencias
                ? referenciasDe(parte.referencias)
                : undefined,
            })),
            conclusao: completoPersonagem.conclusao,
          }
        : undefined,
  };
}

async function leituraPovo(item: BibliotecaItem): Promise<BibliotecaLeitura | null> {
  const fontes = await carregarFontesBiblioteca();
  const povo = fontes.povos.find((p) => p.id === item.fonteId);
  if (!povo) return null;
  const partes: BibliotecaParte[] = [
    { titulo: 'Origem', paragrafos: [povo.historicalOrigin] },
    { titulo: 'Terra e cidades', paragrafos: [povo.geographicLocation] },
    { titulo: 'Organização', paragrafos: [povo.politicalOrganization] },
    { titulo: 'Costumes', paragrafos: [povo.customs] },
    { titulo: 'Religião', paragrafos: [povo.religion] },
    { titulo: 'Economia', paragrafos: [povo.economy] },
    { titulo: 'Relação com Israel', paragrafos: [povo.relationsWithIsrael] },
  ];
  if (povo.biblicalEvents.length > 0) {
    partes.push({
      titulo: 'Encontros nas Escrituras',
      paragrafos: povo.biblicalEvents,
    });
  }
  if (povo.timeline.length > 0) {
    partes.push({
      titulo: 'Linha do tempo',
      paragrafos: povo.timeline.map(
        (passo) =>
          `${passo.periodLabel} — ${passo.title}: ${passo.description} [${passo.sourceKind.toLowerCase()}]`,
      ),
    });
  }
  partes.push({
    titulo: 'O que sabemos e como sabemos',
    paragrafos: [
      `Dado bíblico: ${povo.epistemicDistinction.biblicalData}`,
      `Registro histórico: ${povo.epistemicDistinction.historicalRecords}`,
      `Hipótese acadêmica: ${povo.epistemicDistinction.academicHypotheses}`,
    ],
  });
  if (povo.archaeologicalSources.length > 0) {
    partes.push({
      titulo: 'Fontes arqueológicas',
      paragrafos: povo.archaeologicalSources,
    });
  }
  return {
    abertura: `${povo.name} · ${povo.existencePeriod} · ${povo.regionLabel}. Centros: ${povo.keyCapitalsOrCenters.join(', ')}.`,
    partes,
    referencias: povo.biblicalReferences.map((ref) => ({
      rotulo: `${ref.bookName} ${ref.chapter}:${ref.verse}`,
      bookId: ref.bookId,
      chapter: ref.chapter,
      verse: ref.verse,
    })),
  };
}

function partesDeBlocos(
  blocos: BookSummaryBlock[],
  bookId: string,
  coletadas: BibliotecaReferencia[],
): BibliotecaParte[] {
  const partes: BibliotecaParte[] = [];
  let atual: BibliotecaParte = { titulo: 'Visão geral', paragrafos: [] };
  const fechar = () => {
    if (atual.paragrafos.length > 0) partes.push(atual);
  };
  for (const bloco of blocos) {
    if (bloco.type === 'heading') {
      fechar();
      atual = { titulo: bloco.title, paragrafos: [] };
    } else if (bloco.type === 'paragraph') {
      atual.paragrafos.push(limparMarcacao(bloco.text, bookId, coletadas));
    } else if (bloco.type === 'list') {
      for (const entrada of bloco.items) {
        atual.paragrafos.push(
          limparMarcacao(
            entrada.title ? `${entrada.title} — ${entrada.text}` : entrada.text,
            bookId,
            coletadas,
          ),
        );
      }
    } else if (bloco.type === 'keywords') {
      for (const palavra of bloco.items) {
        atual.paragrafos.push(
          `${palavra.original} (${palavra.transliteration}, ${palavra.code}) — ${palavra.meaning}. ${palavra.note}`,
        );
      }
    } else if (bloco.type === 'questions') {
      atual.paragrafos.push(...bloco.items);
    } else if (bloco.type === 'image') {
      atual.paragrafos.push(`${bloco.caption} (${bloco.credit})`);
    } else if (bloco.type === 'map') {
      atual.paragrafos.push(`${bloco.label} — ${bloco.caption}`);
    }
  }
  fechar();
  return partes;
}

async function leituraLivro(item: BibliotecaItem): Promise<BibliotecaLeitura | null> {
  const fontes = await carregarFontesBiblioteca();
  const livro = fontes.livros.find((l) => l.id === item.fonteId);
  const intro = fontes.introducoes[item.fonteId];
  if (!livro || !intro) return null;
  const partes: BibliotecaParte[] = [
    {
      titulo: 'Introdução',
      paragrafos: [
        intro.theme,
        intro.context,
        `Autor: ${intro.author}. Época: ${intro.era}.`,
      ],
    },
  ];
  const coletadas: BibliotecaReferencia[] = [];
  let abertura = `${livro.name} · ${livro.libraryCategoryLabel} · ${livro.chapters} ${livro.chapters === 1 ? 'capítulo' : 'capítulos'}.`;
  if (LIVROS_COM_RESUMO_COMPLETO.includes(livro.id)) {
    const resumo = await loadBookSummary(livro.id);
    if (resumo) {
      abertura = resumo.oneLine;
      partes.push({
        titulo: 'Resumo Essencial',
        paragrafos: [limparMarcacao(resumo.essencial.intro, livro.id, coletadas)],
      });
      for (const parte of resumo.essencial.parts) {
        partes.push({
          titulo: `${parte.title} (${parte.range})`,
          paragrafos: parte.sections.map((secao) =>
            limparMarcacao(secao.summary, livro.id, coletadas),
          ),
          referencias: parte.sections.slice(0, 4).map((secao) => ({
            rotulo: `${livro.name} ${secao.chapter}:${secao.verse}`,
            bookId: livro.id,
            chapter: secao.chapter,
            verse: secao.verse,
          })),
        });
      }
      partes.push({
        titulo: 'Resumo Aprofundado',
        paragrafos: [limparMarcacao(resumo.aprofundado.intro, livro.id, coletadas)],
      });
      partes.push(...partesDeBlocos(resumo.aprofundado.blocks, livro.id, coletadas));
      partes.push({
        titulo: 'Resumo de Estudo',
        paragrafos: [limparMarcacao(resumo.estudo.intro, livro.id, coletadas)],
      });
      partes.push(...partesDeBlocos(resumo.estudo.blocks, livro.id, coletadas));
      partes.push({
        titulo: 'Sobre este resumo',
        paragrafos: [BOOK_SUMMARY_SEAL],
      });
    }
  } else {
    // Contexto amplo dos demais livros (29 dez 2026): mesmo
    // espírito do Resumo de Gênesis — o que o livro trata, sua
    // estrutura e seus pontos principais — sem duplicar os três
    // livros que já têm o Resumo completo. O texto baixa do
    // servidor só ao abrir esta leitura; falha de rede declara
    // o estado na tela, sem inventar conteúdo.
    try {
      const contexto = await carregarContextoLivro(livro.id);
      if (contexto) {
        abertura = contexto.abertura;
        partes.push({
          titulo: 'O contexto do livro',
          paragrafos: contexto.contexto,
        });
        for (const parte of contexto.estrutura) {
          partes.push({
            titulo: `${parte.titulo} (${parte.faixa})`,
            paragrafos: [parte.texto],
          });
        }
        partes.push({
          titulo: 'Temas centrais',
          paragrafos: contexto.temas.map(
            (tema) => `${tema.titulo} — ${tema.texto}`,
          ),
        });
        partes.push({
          titulo: 'Pessoas e lugares',
          paragrafos: [contexto.pessoasLugares],
        });
        partes.push({
          titulo: 'Como este livro se liga ao restante da Bíblia',
          paragrafos: [contexto.ligacao],
        });
        partes.push({
          titulo: 'Sobre este contexto',
          paragrafos: [SELO_CONTEXTO_LIVRO],
        });
        coletadas.push(...referenciasDe(contexto.referencias));
      }
    } catch {
      partes.push({
        titulo: 'Contexto amplo',
        paragrafos: [
          'Não foi possível carregar o contexto amplo deste livro agora. Confira a internet e tente de novo.',
        ],
      });
    }
  }
  const vistas = new Set<string>();
  const referencias = coletadas.filter((ref) => {
    const chave = `${ref.bookId}-${ref.chapter}-${ref.verse}`;
    if (vistas.has(chave)) return false;
    vistas.add(chave);
    return true;
  });
  return { abertura, partes, referencias: referencias.slice(0, 24) };
}

export async function carregarLeituraBiblioteca(
  item: BibliotecaItem,
): Promise<BibliotecaLeitura | null> {
  switch (item.colecaoId) {
    case 'classicos':
      return leituraClassico(item);
    case 'sermoes':
      return leituraSermao(item);
    case 'mackintosh':
      return leituraMackintosh(item);
    case 'personagens':
      return leituraPersonagem(item);
    case 'povos':
      return leituraPovo(item);
    case 'livros':
      return leituraLivro(item);
    default:
      return null;
  }
}
