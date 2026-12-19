import { useEffect, useState } from 'react';
import CAPA_TABERNACULO from '../../assets/images/tabernaculo/capa-tabernaculo-moises.webp';
import CAPA_SALOMAO from '../../assets/images/tabernaculo/capa-templo-salomao.webp';
import CAPA_POS_EXILICO from '../../assets/images/tabernaculo/capa-templo-pos-exilico.webp';
import CAPA_HERODES from '../../assets/images/tabernaculo/capa-templo-herodes.webp';

/**
 * DALET | SANTUÁRIO — estrutura da revista eletrônica (19 dez
 * 2026): estrutura editorial com capas das quatro publicações,
 * sumário navegável e capítulos. O que já existe entra como
 * seção sem duplicar — animação, planta interativa, fichas,
 * curiosidades, vestes, tipologia, escala, sacrifícios,
 * arqueologia, comparação e histórico continuam onde estão;
 * aqui só se navega até eles. Capítulo que ainda não entrou
 * aparece nomeado como “em breve”, sem fingir artigo pronto e
 * sem bastidores na tela. Sem tocar no core.
 */

export type SantuarioModo = 'planta' | 'comparacao' | 'historico';

interface Capitulo {
  titulo: string;
  descricao: string;
  /** Âncora na própria página, quando a seção já existe. */
  ancora?: string;
  /** Ficha de assunto já existente. */
  elementoId?: string;
  /** Vista já existente da página. */
  modo?: SantuarioModo;
}

interface Publicacao {
  id: string;
  numero: string;
  titulo: string;
  periodo: string;
  chamada: string;
  capa: string;
  capaAlt: string;
  legenda: string;
  capitulos: Capitulo[];
}

const PUBLICACOES: Publicacao[] = [
  {
    id: 'tabernaculo-moises',
    numero: 'Publicação I',
    titulo: 'Tabernáculo de Moisés',
    periodo: 'Deserto do Sinai · Êxodo 25–40',
    chamada:
      'A tenda portátil onde Deus habitou no meio do acampamento: arquitetura, sacerdócio, sacrifícios e a figura do verdadeiro.',
    capa: CAPA_TABERNACULO,
    capaAlt:
      'Tabernáculo no deserto ao entardecer: cortinas de linho do pátio, porta bordada, altar de bronze com fogo, pia e a tenda do santuário sob a coluna de fogo',
    legenda:
      'O pátio de linho, a porta bordada a leste, o altar de bronze e a tenda — reconstrução ilustrada a partir de Êxodo 25–40.',
    capitulos: [
      { titulo: 'A planta interativa', descricao: 'Peças nas posições do caminho do sacerdote, com nome clicável embaixo de cada uma.', ancora: 'santuario-planta' },
      { titulo: 'Ambientes e mobiliário', descricao: 'Fichas completas do pátio à arca: medidas, materiais, função e fontes separadas.', elementoId: 'patio-externo' },
      { titulo: 'Você sabia?', descricao: 'Curiosidades do serviço sagrado, com selo de texto bíblico, tradição ou interpretação.', ancora: 'santuario-curiosidades' },
      { titulo: 'As vestes do sumo sacerdote', descricao: 'Peitoral, éfode, manto azul e as doze pedras das tribos, peça por peça.', ancora: 'santuario-vestes' },
      { titulo: 'Uma figura do verdadeiro', descricao: 'Tipologia sombra e cumprimento, declarando o que é texto e o que é interpretação.', ancora: 'santuario-tipologia' },
      { titulo: 'Qual era o tamanho disso?', descricao: 'Escala humana das peças e conversor de côvados para metros.', ancora: 'santuario-escala' },
      { titulo: 'Sacrifícios e festas', descricao: 'Cada sacrifício e festa no lugar onde acontecia no santuário.', ancora: 'santuario-sacrificios' },
      { titulo: 'O que se sabe de verdade', descricao: 'Evidência e arqueologia com grau de certeza declarado.', ancora: 'santuario-arqueologia' },
      { titulo: 'O sacerdócio', descricao: 'Origem, Arão e seus filhos, levitas e famílias, consagração, Urim e Tumim e limites de acesso.', ancora: 'santuario-sacerdocio' },
      { titulo: 'Enciclopédia dos Sacrifícios', descricao: 'Os cinco sacrifícios de Levítico: hebraico, procedimento, sangue, carne e cinzas.', ancora: 'santuario-enciclopedia-sacrificios' },
      { titulo: 'Rituais e cerimônias', descricao: 'Dia da Expiação, purificação, ofertas contínuas, pureza, votos e Jubileu.', ancora: 'santuario-rituais' },
      { titulo: 'Atlas dos materiais', descricao: 'Azul, púrpura, carmesim, linho, ouro, bronze, acácia, peles, óleos e incenso.', ancora: 'santuario-materiais' },
      { titulo: 'Um dia de serviço do sacerdote', descricao: 'A rotina visual: lavagem, vestes, lâmpadas, pães, incenso e cinzas.', ancora: 'santuario-rotina' },
    ],
  },
  {
    id: 'templo-salomao',
    numero: 'Publicação II',
    titulo: 'Templo de Salomão',
    periodo: 'Jerusalém · cerca de 966–586 a.C.',
    chamada:
      'A casa de pedra e cedro no monte Moriá: Jaquim e Boaz, o mar de bronze, a dedicação e a glória que encheu o templo.',
    capa: CAPA_SALOMAO,
    capaAlt: 'Templo de Salomão em pedra e ouro sobre Jerusalém, com pórtico, colunas e pátios ao entardecer',
    legenda:
      'O primeiro templo em Jerusalém — reconstrução ilustrada a partir de 1 Reis 5–8 e 2 Crônicas 2–7.',
    capitulos: [
      { titulo: 'Ficha do templo', descricao: 'Arquitetura, medidas, materiais, história e reconstrução hipotética separados.', elementoId: 'templo-salomao' },
      { titulo: 'A planta interativa', descricao: 'Imagem frontal de pedra com as peças nas mesmas posições do Tabernáculo.', ancora: 'santuario-planta' },
      { titulo: 'Comparação dos santuários', descricao: 'Tabernáculo e os três templos lado a lado, critério por critério.', modo: 'comparacao' },
      { titulo: 'Histórico das construções', descricao: 'Do Sinai à destruição romana, marco por marco.', modo: 'historico' },
      { titulo: 'Davi e a preparação', descricao: 'A eira de Araúna, os materiais reunidos e o projeto entregue a Salomão.', ancora: 'santuario-salomo-davi' },
      { titulo: 'Construção e artesãos', descricao: 'Cedro do Líbano, pedras lavradas, Hiram e os trabalhadores da obra.', ancora: 'santuario-salomo-construcao' },
      { titulo: 'Utensílios de bronze e ouro', descricao: 'Mar de fundição, dez pias, dez bases e os móveis do Lugar Santo.', ancora: 'santuario-salomo-utensilios' },
      { titulo: 'Dedicação e oração de Salomão', descricao: 'A arca instalada, a glória que enche a casa e a oração de dedicação.', ancora: 'santuario-salomo-dedicacao' },
      { titulo: 'A destruição pelos babilônios', descricao: 'O cerco de Jerusalém e o fim do primeiro templo em 586 a.C.', ancora: 'santuario-salomo-destruicao' },
    ],
  },
  {
    id: 'templo-pos-exilico',
    numero: 'Publicação III',
    titulo: 'Templo Pós-Exílico',
    periodo: 'Jerusalém · 538–515 a.C. e depois',
    chamada:
      'O templo reconstruído por Zorobabel depois do exílio: altar antes dos muros, oposição, Ageu e Zacarias chamando à obra.',
    capa: CAPA_POS_EXILICO,
    capaAlt: 'Templo pós-exílico reconstruído em Jerusalém, mais simples que o de Salomão, ao entardecer',
    legenda:
      'O segundo templo depois do retorno do exílio — reconstrução ilustrada a partir de Esdras 1–6.',
    capitulos: [
      { titulo: 'Ficha do templo', descricao: 'O que se sabe da reconstrução, com fontes e limites declarados.', elementoId: 'templo-pos-exilico' },
      { titulo: 'A planta interativa', descricao: 'O santuário pós-exílico na mesma disposição das peças.', ancora: 'santuario-planta' },
      { titulo: 'Histórico das construções', descricao: 'Exílio, retorno e reconstrução na linha das construções.', modo: 'historico' },
      { titulo: 'Comparação dos santuários', descricao: 'O que mudou do primeiro para o segundo templo.', modo: 'comparacao' },
      { titulo: 'Decreto de Ciro e o retorno', descricao: 'Os utensílios devolvidos e as famílias que voltaram a Jerusalém.', ancora: 'santuario-posexilico-retorno' },
      { titulo: 'Oposição e interrupção da obra', descricao: 'As cartas, a parada da construção e os anos de desânimo.', ancora: 'santuario-posexilico-oposicao' },
      { titulo: 'Ageu e Zacarias', descricao: 'Os profetas que chamaram o povo de volta à obra.', ancora: 'santuario-posexilico-profetas' },
      { titulo: 'Diferenças do primeiro templo', descricao: 'Sem arca, sem a mesma glória — e a promessa de Ageu 2.', ancora: 'santuario-posexilico-diferencas' },
      { titulo: 'Continuidade até Herodes', descricao: 'Como o templo de Zorobabel virou o complexo ampliado por Herodes, com a cronologia dos marcos.', ancora: 'santuario-posexilico-cronologia' },
    ],
  },
  {
    id: 'templo-herodes',
    numero: 'Publicação IV',
    titulo: 'Templo de Herodes',
    periodo: 'Jerusalém · 20 a.C.–70 d.C.',
    chamada:
      'O complexo monumental do tempo de Jesus: átrios, portas, pórticos, pedras magníficas e a destruição anunciada.',
    capa: CAPA_HERODES,
    capaAlt: 'Complexo do templo de Herodes sobre a esplanada de Jerusalém, com muros, pórticos e o santuário dourado ao entardecer',
    legenda:
      'A esplanada herodiana vista de fora — reconstrução ilustrada a partir dos evangelhos e de Josefo.',
    capitulos: [
      { titulo: 'Ficha do templo', descricao: 'Arquitetura, história e arqueologia do complexo herodiano.', elementoId: 'templo-herodes' },
      { titulo: 'A planta interativa', descricao: 'Átrios e santuário na disposição das peças.', ancora: 'santuario-planta' },
      { titulo: 'O que se sabe de verdade', descricao: 'Pedra de aviso, muros e escavações com grau de certeza.', ancora: 'santuario-arqueologia' },
      { titulo: 'Histórico das construções', descricao: 'Da ampliação de Herodes à demolição romana em 70 d.C.', modo: 'historico' },
      { titulo: 'Arquitetura geral e complexo com etiquetas', descricao: 'Plataforma, muros, pórticos e a imagem aérea com nome clicável em cada parte.', ancora: 'santuario-herodes-arquitetura' },
      { titulo: 'Átrios e quem podia entrar', ancora: 'santuario-herodes-acessos', descricao: 'Gentios, mulheres, Israel e sacerdotes: limites de acesso de cada área.' },
      { titulo: 'Portas históricas', ancora: 'santuario-herodes-portas', descricao: 'Porta Formosa de Atos 3, portas do complexo e a Porta Dourada, com tradição separada de fato.' },
      { titulo: 'Pedras e construção', ancora: 'santuario-herodes-pedras', descricao: 'Blocos gigantes, técnicas, ouro e mármore — as “pedras magníficas” de Lucas 21.' },
      { titulo: 'Vista do Monte das Oliveiras', ancora: 'santuario-herodes-oliveiras', descricao: 'Jerusalém e a fachada oriental do templo no tempo de Jesus.' },
      { titulo: 'Jesus e o templo', ancora: 'santuario-herodes-jesus', descricao: 'Apresentação, purificação, ensino, oferta da viúva e o discurso da destruição.' },
    ],
  },
];

const CHAVE_PUBLICACAO = 'dalet-santuario-publicacao-v1';

interface SantuarioRevistaProps {
  onSelectElementById: (id: string) => void;
  onViewMode: (modo: SantuarioModo) => void;
}

export function SantuarioRevista({ onSelectElementById, onViewMode }: SantuarioRevistaProps) {
  const [publicacaoId, setPublicacaoId] = useState<string>(() => {
    try {
      const salva = window.localStorage.getItem(CHAVE_PUBLICACAO);
      return PUBLICACOES.some((p) => p.id === salva) ? (salva as string) : PUBLICACOES[0].id;
    } catch {
      return PUBLICACOES[0].id;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(CHAVE_PUBLICACAO, publicacaoId);
    } catch {
      /* escolha continua na tela mesmo sem guardar */
    }
  }, [publicacaoId]);

  // Retorno ao ponto de leitura: restaura a publicação guardada
  // antes do salto, sem rolar por conta própria.
  useEffect(() => {
    const restaurar = (evento: Event) => {
      const id = (evento as CustomEvent<string>).detail;
      if (PUBLICACOES.some((p) => p.id === id)) setPublicacaoId(id);
    };
    window.addEventListener('dalet-santuario-restaurar-publicacao', restaurar);
    return () =>
      window.removeEventListener(
        'dalet-santuario-restaurar-publicacao',
        restaurar,
      );
  }, []);

  const publicacao = PUBLICACOES.find((p) => p.id === publicacaoId) ?? PUBLICACOES[0];

  const irParaAncora = (ancora: string) => {
    onViewMode('planta');
    requestAnimationFrame(() =>
      document.getElementById(ancora)?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
    );
  };

  const abrirCapitulo = (capitulo: Capitulo) => {
    if (capitulo.elementoId) {
      onViewMode('planta');
      onSelectElementById(capitulo.elementoId);
    } else if (capitulo.modo) {
      onViewMode(capitulo.modo);
      requestAnimationFrame(() =>
        document.getElementById('santuario-conteudo')?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
      );
    } else if (capitulo.ancora) {
      irParaAncora(capitulo.ancora);
    }
  };

  const escolherPublicacao = (id: string) => {
    setPublicacaoId(id);
    requestAnimationFrame(() =>
      document.getElementById('santuario-sumario')?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
    );
  };

  return (
    <section aria-labelledby="santuario-revista-heading" className="space-y-5">
      <div className="border-y-2 border-[#1E241C] py-4 text-center dark:border-[#F0EDE4]">
        <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#A6843E] dark:text-[#DFB85C]">
          Revista eletrônica de estudos bíblicos
        </p>
        <h2
          id="santuario-revista-heading"
          className="mt-1 font-serif text-[32px] font-semibold leading-tight tracking-tight text-[#1E241C] dark:text-[#F0EDE4] sm:text-[44px]"
        >
          DALET <span className="text-[#A6843E] dark:text-[#DFB85C]">|</span> SANTUÁRIO
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">
          Arquitetura, Sacerdócio, Sacrifícios e História dos Templos Bíblicos — quatro
          publicações, do Tabernáculo no deserto ao templo de Herodes, distinguindo texto
          bíblico, evidência arqueológica, fonte histórica e interpretação.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" role="group" aria-label="Publicações da revista">
        {PUBLICACOES.map((p) => {
          const ativa = p.id === publicacao.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => escolherPublicacao(p.id)}
              aria-pressed={ativa}
              className={`group min-w-0 overflow-hidden rounded-2xl border text-left transition-colors cursor-pointer ${
                ativa
                  ? 'border-[#C69B3A] bg-[#14100A]'
                  : 'border-[#E5E3DC] bg-white hover:border-[#A6843E] dark:border-[#323B36] dark:bg-[#1D2320] dark:hover:border-[#DFB85C]'
              }`}
            >
              <img
                src={p.capa}
                alt={p.capaAlt}
                width={960}
                height={540}
                loading="lazy"
                decoding="async"
                className="aspect-[16/10] w-full object-cover"
              />
              <span className="block p-4">
                <span className={`block text-[10px] font-bold uppercase tracking-[0.2em] ${ativa ? 'text-[#DFB85C]' : 'text-[#A6843E] dark:text-[#DFB85C]'}`}>
                  {p.numero} · {p.periodo}
                </span>
                <span className={`mt-1 block font-serif text-[21px] font-semibold leading-snug ${ativa ? 'text-[#F5EBD0]' : 'text-[#1E241C] dark:text-[#F0EDE4]'}`}>
                  {p.titulo}
                </span>
                <span className={`mt-1.5 block text-sm leading-relaxed ${ativa ? 'text-[#E8DFC8]' : 'text-[#52564E] dark:text-[#C2C7C0]'}`}>
                  {p.chamada}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div id="santuario-sumario" className="scroll-mt-4 overflow-hidden rounded-2xl border border-[#3A2E18] bg-[#14100A]">
        <div className="p-5 sm:p-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#DFB85C]">
            {publicacao.numero} · sumário
          </p>
          <h3 className="mt-1 font-serif text-[26px] font-semibold leading-tight text-[#F5EBD0] sm:text-[32px]">
            {publicacao.titulo}
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-[#C9B98F]">{publicacao.legenda}</p>
          <ol className="mt-4 divide-y divide-white/10">
            {publicacao.capitulos.map((capitulo, indice) => {
              const disponivel = Boolean(capitulo.ancora || capitulo.elementoId || capitulo.modo);
              return (
                <li key={capitulo.titulo}>
                  {disponivel ? (
                    <button
                      type="button"
                      onClick={() => abrirCapitulo(capitulo)}
                      className="grid w-full grid-cols-[44px_1fr_auto] items-baseline gap-3 py-3 text-left cursor-pointer"
                    >
                      <span className="font-serif text-[19px] font-semibold tabular-nums text-[#DFB85C]">
                        {String(indice + 1).padStart(2, '0')}
                      </span>
                      <span className="min-w-0">
                        <span className="block font-serif text-[17px] font-semibold leading-snug text-[#F5EBD0]">
                          {capitulo.titulo}
                        </span>
                        <span className="mt-0.5 block text-sm leading-relaxed text-[#C9B98F]">
                          {capitulo.descricao}
                        </span>
                      </span>
                      <span aria-hidden="true" className="text-[#DFB85C]">→</span>
                    </button>
                  ) : (
                    <div className="grid grid-cols-[44px_1fr_auto] items-baseline gap-3 py-3">
                      <span className="font-serif text-[19px] font-semibold tabular-nums text-[#8A7A55]">
                        {String(indice + 1).padStart(2, '0')}
                      </span>
                      <span className="min-w-0">
                        <span className="block font-serif text-[17px] font-semibold leading-snug text-[#C9B98F]">
                          {capitulo.titulo}
                        </span>
                        <span className="mt-0.5 block text-sm leading-relaxed text-[#8A7A55]">
                          {capitulo.descricao}
                        </span>
                      </span>
                      <span className="rounded-full border border-[#C69B3A]/50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-[#DFB85C]">
                        Em breve
                      </span>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      {/* Fechamento editorial: vale para as quatro
          publicações, sem repetir capítulo em cada sumário. */}
      <nav aria-label="Fechamento editorial" className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#A6843E] dark:text-[#DFB85C]">
          Fechamento editorial
        </span>
        {[
          ['santuario-marcadores', 'Marcadores de leitura'],
          ['santuario-glossario', 'Glossário hebraico'],
          ['santuario-bibliografia', 'Bibliografia'],
          ['santuario-notas', 'Notas de pesquisa'],
        ].map(([ancora, rotulo]) => (
          <button
            key={ancora}
            type="button"
            onClick={() => irParaAncora(ancora)}
            className="rounded-full border border-[#A6843E]/70 px-3.5 py-1.5 text-xs font-bold text-[#8A6D2F] transition-colors hover:bg-[#A6843E]/10 cursor-pointer dark:text-[#DFB85C]"
          >
            {rotulo}
          </button>
        ))}
      </nav>
    </section>
  );
}
