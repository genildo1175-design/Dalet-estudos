import { useEffect, useRef, useState } from 'react';
import type { DaletModuleId, DaletToolItem } from '../types/navigation';
import { abrirVersiculo } from '../core/destinos';
import { usePersistedState } from '../core/usePersistedState';
import { DaletButton } from '../ui';
import {
  JanelaVersiculoFlutuante,
  type ReferenciaJanelaVersiculo,
} from '../components/JanelaVersiculoFlutuante';
import { NavegacaoEditorialRevista } from '../components/NavegacaoEditorialRevista';
import {
  consumirRetornoRevista,
  guardarRetornoRevista,
  rolarParaPontoExatoRevista,
} from '../components/retornoRevista';
import type { BibleTranslationId } from '../services/biblicalTextService';

/**
 * Revista Dalet — Línguas Bíblicas e Pesquisa, edição nº 1
 * (25 dez 2026, lote 6 do Centro de Estudos). Publicação curta
 * dentro do departamento 05, no padrão editorial das revistas
 * do Dalet: sumário, progresso, voltar/avançar, botão ↩ de
 * retorno ao ponto de leitura e referência bíblica clicável
 * abrindo a janela flutuante completa, sem perder o lugar.
 * Conteúdo gerado por IA, selado como não revisado, conferido
 * contra as obras clássicas livres já catalogadas na
 * Biblioteca acadêmica do Centro (Gesenius 1910, BDB 1906,
 * Robertson 1914). Nenhuma revista existente é duplicada:
 * Santuário, Genealogias e Tempos de Deus tratam de outros
 * assuntos; esta trata só das línguas originais.
 */

const SECOES = [
  { id: 'revista-linguas-artigo', titulo: 'Artigos e estudos' },
  { id: 'revista-linguas-palavra', titulo: 'Palavra em destaque' },
  { id: 'revista-linguas-gramatica', titulo: 'Gramática na prática' },
  { id: 'revista-linguas-texto', titulo: 'Texto em análise' },
  { id: 'revista-linguas-pesquisa', titulo: 'Pesquisa e descobertas' },
  { id: 'revista-linguas-caderno', titulo: 'Caderno do estudante' },
];

interface RefProps {
  rotulo: string;
  livro: string;
  nome: string;
  capitulo: number;
  versiculo: number;
  assunto: string;
  abrir: (r: ReferenciaJanelaVersiculo) => void;
}

function Ref({ rotulo, livro, nome, capitulo, versiculo, assunto, abrir }: RefProps) {
  return (
    <button
      type="button"
      onClick={() => abrir({ bookId: livro, bookName: nome, chapter: capitulo, verse: versiculo, elementName: assunto })}
      className="cursor-pointer font-semibold text-[var(--dalet-gold-700)] underline decoration-dotted underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
    >
      {rotulo}
    </button>
  );
}

function Secao({ id, etiqueta, titulo, children }: { id: string; etiqueta: string; titulo: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-label={titulo} className="scroll-mt-24 space-y-2">
      <p className="text-xs font-semibold tracking-[0.18em] text-[var(--dalet-gold-700)]">{etiqueta}</p>
      <h3 className="font-dalet-display text-lg leading-snug text-[var(--dalet-olive-950)] sm:text-xl">{titulo}</h3>
      <div className="max-w-3xl space-y-2 text-[15px] leading-relaxed text-[var(--dalet-ink)]">{children}</div>
    </section>
  );
}

export default function RevistaLinguas({
  onNavigateModule,
  onSelectTool,
}: {
  onNavigateModule: (moduleId: DaletModuleId, destino?: ReturnType<typeof abrirVersiculo>) => void;
  onSelectTool: (tool: DaletToolItem | null) => void;
}) {
  const [versiculoAberto, setVersiculoAberto] = useState<ReferenciaJanelaVersiculo | null>(null);
  const [resposta, setResposta] = usePersistedState<number | null>(
    'dalet-revista-linguas-exercicio-v1',
    null,
    (raw) => (typeof raw === 'number' || raw === null ? raw : undefined),
  );
  const retornoTratadoRef = useRef(false);

  // Retorno do Leitor: volta ao ponto exato da revista.
  useEffect(() => {
    if (retornoTratadoRef.current) return;
    retornoTratadoRef.current = true;
    const retorno = consumirRetornoRevista('centro-estudos');
    if (retorno) rolarParaPontoExatoRevista(retorno.scrollTop);
  }, []);

  const irAoTextoCompleto = (referencia: ReferenciaJanelaVersiculo, traducao: BibleTranslationId) => {
    guardarRetornoRevista('centro-estudos', 'REVISTA DALET — LÍNGUAS BÍBLICAS', { revistaAberta: true });
    onSelectTool({
      id: `revista-linguas-ref-${referencia.bookName}-${referencia.chapter}-${referencia.verse}`,
      code: 'REVISTA-LINGUAS-REF',
      title: `${referencia.bookName} ${referencia.chapter}:${referencia.verse}`,
      category: 'REVISTA DALET — LÍNGUAS BÍBLICAS',
      summary: `Passagem aberta a partir de "${referencia.elementName}" no Leitor Bíblico.`,
      availabilityLabel: 'Via Revista Dalet — Línguas Bíblicas',
      iconName: 'scroll',
      targetModuleId: 'leitura-biblica',
      contextNotes: [
        `Assunto: ${referencia.elementName}`,
        `Referência bíblica selecionada: ${referencia.bookName} ${referencia.chapter}:${referencia.verse}`,
      ],
    });
    onNavigateModule('leitura-biblica', abrirVersiculo(referencia.bookId, referencia.chapter, referencia.verse, traducao));
    setVersiculoAberto(null);
  };

  const abrir = (r: ReferenciaJanelaVersiculo) => setVersiculoAberto(r);
  const opcoes = ['Uma ação instantânea, que dura um instante', 'A ação vista como um todo, sem detalhar o desenrolar', 'Uma ação que se repete sempre'];

  return (
    <div className="space-y-5 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4 sm:p-5">
      <NavegacaoEditorialRevista
        rotulo="REVISTA DALET — LÍNGUAS BÍBLICAS E PESQUISA"
        sumarioId="revista-linguas-sumario"
        secoes={SECOES}
        moduleId="centro-estudos"
        capturarEstado={() => ({ revistaAberta: true })}
      />
      <header className="space-y-1 border-b border-[var(--dalet-border)] pb-3">
        <p className="text-xs font-semibold tracking-[0.18em] text-[var(--dalet-gold-700)]">
          EDIÇÃO Nº 1 · DEZEMBRO DE 2026 · ARQUIVO: PRIMEIRA EDIÇÃO
        </p>
        <h3 className="font-dalet-display text-2xl leading-snug text-[var(--dalet-olive-950)]">
          Revista Dalet — Línguas Bíblicas e Pesquisa
        </h3>
        <p className="max-w-3xl text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
          Hebraico, grego e aramaico bíblicos em leitura curta: um artigo, uma palavra, uma regra de gramática,
          um texto analisado, uma nota de pesquisa e um exercício. Toque numa referência para ler o versículo
          na janela sobre a página. Estudo gerado por IA · não revisado.
        </p>
      </header>

      <Secao id="revista-linguas-artigo" etiqueta="ARTIGOS E ESTUDOS" titulo="Ler no original sem cair no mito da palavra mágica">
        <p>
          Conhecer hebraico e grego ajuda de verdade: revela ligações que a tradução esconde, como o jogo entre
          אָדָם (<em>ʾādām</em>, o ser humano) e אֲדָמָה (<em>ʾădāmâ</em>, a terra) em{' '}
          <Ref rotulo="Gênesis 2:7" livro="gen" nome="Gênesis" capitulo={2} versiculo={7} assunto="Artigo: ler no original" abrir={abrir} />.
          Mas a língua original não é uma chave secreta que muda o sentido de qualquer versículo: o sentido de uma
          palavra nasce do uso dela na frase e no contexto, não da raiz isolada nem de cada letra do alfabeto.
        </p>
        <p>
          É o erro chamado de falácia da raiz: supor que a origem de uma palavra decide o que ela significa em
          todo lugar. O caminho seguro é o inverso — primeiro o contexto da passagem, depois o léxico, e a
          etimologia só como apoio. As aulas de hebraico e grego deste Centro seguem essa ordem.
        </p>
      </Secao>

      <Secao id="revista-linguas-palavra" etiqueta="PALAVRA EM DESTAQUE" titulo="חֶסֶד (ḥésed) — a lealdade que não desiste">
        <p>
          <span className="font-serif text-xl">חֶסֶד</span> (<em>ḥésed</em>, Strong H2617), da raiz חסד, aparece
          cerca de 240 vezes no Antigo Testamento. Nenhuma palavra portuguesa sozinha cobre o campo dela:
          misericórdia, bondade, lealdade e amor fiel aparecem nas traduções conforme o contexto.
        </p>
        <p>
          Em <Ref rotulo="Êxodo 34:6" livro="exo" nome="Êxodo" capitulo={34} versiculo={6} assunto="Palavra em destaque: ḥésed" abrir={abrir} />,
          Deus se apresenta como “grande em ḥésed e verdade” — é o caráter dele em aliança, não um sentimento
          passageiro. Entre pessoas, é a lealdade concreta de Rute em{' '}
          <Ref rotulo="Rute 1:8" livro="rut" nome="Rute" capitulo={1} versiculo={8} assunto="Palavra em destaque: ḥésed" abrir={abrir} /> e
          o que Deus deseja mais que sacrifício em{' '}
          <Ref rotulo="Oseias 6:6" livro="ose" nome="Oseias" capitulo={6} versiculo={6} assunto="Palavra em destaque: ḥésed" abrir={abrir} />.
          Exercício rápido: leia os três versículos e note quem age, em favor de quem, e o que a ação custa.
        </p>
      </Secao>

      <Secao id="revista-linguas-gramatica" etiqueta="GRAMÁTICA NA PRÁTICA" titulo="O aoristo grego não é um relâmpago">
        <p>
          Muita pregação afirma que o aoristo grego indica “ação instantânea, de uma vez por todas”. A gramática
          não diz isso: o aoristo apresenta a ação como um todo, sem detalhar o desenrolar — ela pode ter durado
          muito. Em <Ref rotulo="João 1:14" livro="joa" nome="João" capitulo={1} versiculo={14} assunto="Gramática na prática: o aoristo" abrir={abrir} />,
          ἐγένετο (<em>egéneto</em>, “fez-se, tornou-se”) está no aoristo, e ninguém conclui que a encarnação durou
          um instante; o contraste do capítulo é com ἦν (<em>ên</em>, “era”, imperfeito) de{' '}
          <Ref rotulo="João 1:1" livro="joa" nome="João" capitulo={1} versiculo={1} assunto="Gramática na prática: o aoristo" abrir={abrir} />:
          o Verbo já era, e em certo momento se fez carne.
        </p>
        <p>
          Regra prática: diante de um aoristo, pergunte “o autor está vendo o fato inteiro, de fora?” — e não
          “foi rápido?”. Duração e repetição se decidem pelo contexto e pelo sentido do verbo.
        </p>
      </Secao>

      <Secao id="revista-linguas-texto" etiqueta="TEXTO EM ANÁLISE" titulo="Salmo 23:1, palavra por palavra">
        <p>
          <span className="font-serif text-xl" dir="rtl">יְהוָה רֹעִי לֹא אֶחְסָר</span> —{' '}
          <Ref rotulo="Salmo 23:1" livro="sal" nome="Salmos" capitulo={23} versiculo={1} assunto="Texto em análise: Salmo 23:1" abrir={abrir} />.
          יְהוָה (<em>YHWH</em>) é o nome próprio de Deus, lido por reverência como “o SENHOR”. רֹעִי
          (<em>rōʿî</em>) é particípio de רעה, “pastorear”, com o sufixo “meu”: literalmente, “o que me pastoreia”
          — ação contínua, não título parado. לֹא (<em>lōʾ</em>) nega o fato; אֶחְסָר (<em>ʾeḥsār</em>), de חסר,
          “faltar, carecer”, está na forma que projeta a confiança para a frente: “não me faltará”.
        </p>
        <p>
          Repare: o versículo não diz que nada faltará em abstrato; diz que, sendo o SENHOR o pastor presente,
          ao salmista nada falta. A gramática sustenta a teologia — e não o contrário.
        </p>
      </Secao>

      <Secao id="revista-linguas-pesquisa" etiqueta="PESQUISA E DESCOBERTAS" titulo="Quem guardou as vogais do hebraico: os massoretas">
        <p>
          O texto hebraico antigo era escrito quase só com consoantes. Entre os séculos VI e X da era cristã,
          escribas judeus chamados massoretas — o grupo mais conhecido é o de Tiberíades — registraram a leitura
          tradicional acrescentando sinais de vogal e acentos (o niqqud estudado na aula 2 de hebraico) e notas
          de margem, a massorá. É esse texto, o massorético, que as nossas Bíblias traduzem.
        </p>
        <p>
          Os Manuscritos do Mar Morto, achados a partir de 1946–1947 nas cavernas de Qumran, mostraram cópias
          cerca de mil anos mais antigas que os manuscritos massoréticos medievais — e, no conjunto, confirmaram
          o cuidado da transmissão, com variantes reais que a crítica textual estuda caso a caso, sem exagero
          para nenhum dos lados. Tradição, hipótese e fato seguem separados nesta revista.
        </p>
      </Secao>

      <Secao id="revista-linguas-caderno" etiqueta="CADERNO DO ESTUDANTE" titulo="Revisão da edição">
        <p>Resumo de bolso: contexto antes da raiz; ḥésed é lealdade em aliança; aoristo é a ação vista como um todo; particípio com sufixo em רֹעִי mostra o pastor agindo; as vogais do hebraico foram registradas pelos massoretas.</p>
        <p className="font-semibold">Exercício: o aoristo grego apresenta a ação como…</p>
        <div className="flex flex-col gap-2">
          {opcoes.map((opcao, indice) => (
            <DaletButton
              key={opcao}
              variant={resposta === indice ? 'primary' : 'ghost'}
              size="sm"
              onClick={() => setResposta(indice)}
            >
              {opcao}
            </DaletButton>
          ))}
        </div>
        {resposta !== null && (
          <p role="status">
            {resposta === 1
              ? 'Certo. O aoristo vê o fato inteiro, de fora; duração se decide pelo contexto.'
              : 'Não é isso: volte à seção Gramática na prática e compare ἐγένετο com ἦν.'}
          </p>
        )}
        <p className="text-sm text-[var(--dalet-ink-muted)]">
          Fontes consultadas, já catalogadas na Biblioteca acadêmica do Centro: Gesenius, <em>Hebrew Grammar</em>{' '}
          (1910); Brown, Driver e Briggs, léxico hebraico (1906); Robertson, gramática do grego do Novo
          Testamento (1914) — obras em domínio público. A sua resposta fica guardada neste aparelho.
        </p>
      </Secao>

      {versiculoAberto ? (
        <JanelaVersiculoFlutuante
          referencia={versiculoAberto}
          onFechar={() => setVersiculoAberto(null)}
          onIrTextoCompleto={irAoTextoCompleto}
        />
      ) : null}
    </div>
  );
}
