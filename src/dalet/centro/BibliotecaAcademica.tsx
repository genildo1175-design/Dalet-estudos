import { usePersistedState } from '../core/usePersistedState';

/**
 * Biblioteca acadêmica do Centro de Estudos (departamento 04).
 * Catálogo pequeno e prioritário de obras clássicas das línguas
 * bíblicas, conferidas obra a obra, edição a edição, para o
 * Brasil: só domínio público, com autor, ano, idioma, fonte e
 * fundamento registrados. O Dalet não hospeda os arquivos: o
 * link abre a fonte externa consultada. Nenhuma tradução para
 * o português foi verificada; as obras estão no idioma original
 * da edição indicada. Distinta da Biblioteca geral do aplicativo.
 */

interface ObraAcademica {
  id: string;
  titulo: string;
  autor: string;
  edicao: string;
  idioma: string;
  categoria: string;
  descricao: string;
  situacao: string;
  fonte: string;
  url: string;
}

export const OBRAS_ACADEMICAS: ObraAcademica[] = [
  {
    id: 'gesenius-gramatica',
    titulo: "Gesenius' Hebrew Grammar",
    autor: 'Wilhelm Gesenius, edição de Emil Kautzsch, tradução de Arthur Ernest Cowley',
    edicao: '2ª edição inglesa, Oxford, 1910',
    idioma: 'Inglês, exemplos em hebraico',
    categoria: 'Gramática hebraica',
    descricao: 'A gramática de referência do hebraico bíblico: sons, formas, sintaxe e o sistema verbal, com os parágrafos citados nas aulas do Centro.',
    situacao: 'Domínio público no Brasil: tradutor falecido em 1931, prazo encerrado em 2002.',
    fonte: 'Internet Archive',
    url: 'https://archive.org/details/geseniushebrewgr00geseuoft',
  },
  {
    id: 'bdb-lexico',
    titulo: 'A Hebrew and English Lexicon of the Old Testament',
    autor: 'Francis Brown, S. R. Driver e Charles A. Briggs',
    edicao: '1ª edição completa, 1906, com apêndice do aramaico bíblico',
    idioma: 'Inglês, verbetes em hebraico e aramaico',
    categoria: 'Léxico hebraico',
    descricao: 'O léxico clássico conhecido como BDB: cada raiz com sentidos, usos e referências, incluindo o vocabulário aramaico de Daniel e Esdras.',
    situacao: 'Domínio público no Brasil: último coautor falecido em 1916, prazo encerrado em 1987.',
    fonte: 'HathiTrust',
    url: 'https://catalog.hathitrust.org/Record/000982210',
  },
  {
    id: 'driver-tempos',
    titulo: 'A Treatise on the Use of the Tenses in Hebrew',
    autor: 'Samuel Rolles Driver',
    edicao: '3ª edição revista, Oxford, 1892',
    idioma: 'Inglês',
    categoria: 'Sintaxe hebraica',
    descricao: 'O estudo clássico das formas verbais hebraicas e de questões de sintaxe. Clássico histórico: a teoria é anterior aos estudos modernos de aspecto.',
    situacao: 'Domínio público no Brasil: autor falecido em 1914, prazo encerrado em 1985.',
    fonte: 'Internet Archive',
    url: 'http://archive.org/details/treatiseonuseof00driv',
  },
  {
    id: 'strack-aramaico',
    titulo: 'Abriss des biblischen Aramäisch',
    autor: 'Hermann Leberecht Strack',
    edicao: 'Leipzig, 1896: gramática, textos corrigidos e dicionário',
    idioma: 'Alemão',
    categoria: 'Aramaico bíblico',
    descricao: 'Gramática curta do aramaico de Daniel e Esdras, com os textos aramaicos do Antigo Testamento e glossário. Não é edição crítica moderna.',
    situacao: 'Domínio público no Brasil: autor falecido em 1922, prazo encerrado em 1993.',
    fonte: 'Internet Archive',
    url: 'https://archive.org/details/abrissdesbiblis01stragoog',
  },
  {
    id: 'wright-semitico',
    titulo: 'Lectures on the Comparative Grammar of the Semitic Languages',
    autor: 'William Wright, edição póstuma de William Robertson Smith',
    edicao: 'Cambridge, 1890',
    idioma: 'Inglês, exemplos em várias línguas semíticas',
    categoria: 'Linguística semítica',
    descricao: 'O hebraico e o aramaico ao lado do siríaco, do árabe e do etiópico: o parentesco das línguas semíticas explicado por comparação.',
    situacao: 'Domínio público no Brasil: editor falecido em 1894, prazo encerrado em 1965.',
    fonte: 'HathiTrust',
    url: 'https://catalog.hathitrust.org/Record/001854131',
  },
  {
    id: 'robertson-gramatica',
    titulo: 'A Grammar of the Greek New Testament in the Light of Historical Research',
    autor: 'Archibald Thomas Robertson',
    edicao: '2ª edição revista e ampliada, 1915',
    idioma: 'Inglês, exemplos em grego',
    categoria: 'Gramática grega',
    descricao: 'A gramática histórica mais extensa do grego do Novo Testamento, fonte citada nas aulas de grego do Centro. Obra longa, para consulta.',
    situacao: 'Domínio público no Brasil: autor falecido em 1934, prazo encerrado em 2005.',
    fonte: 'Internet Archive',
    url: 'https://archive.org/stream/cu31924021607217/cu31924021607217_djvu.txt',
  },
  {
    id: 'thayer-lexico',
    titulo: 'A Greek-English Lexicon of the New Testament',
    autor: 'Grimm e Wilke, traduzido e ampliado por Joseph Henry Thayer',
    edicao: 'Edição corrigida, 1889',
    idioma: 'Inglês, verbetes em grego',
    categoria: 'Léxico grego',
    descricao: 'O léxico clássico do Novo Testamento conhecido como Thayer. Anterior ao impacto pleno dos papiros: clássico histórico, não autoridade única.',
    situacao: 'Domínio público no Brasil: tradutor falecido em 1901, prazo encerrado em 1972.',
    fonte: 'Internet Archive',
    url: 'https://archive.org/stream/bwb_P9-ELJ-771/bwb_P9-ELJ-771_djvu.txt',
  },
  {
    id: 'moulton-prolegomena',
    titulo: 'A Grammar of New Testament Greek, Vol. I: Prolegomena',
    autor: 'James Hope Moulton',
    edicao: '2ª edição, Edimburgo, 1906',
    idioma: 'Inglês, exemplos em grego',
    categoria: 'Gramática grega',
    descricao: 'A abertura da gramática de Moulton: a koiné à luz dos papiros e a sintaxe em formação. Só este volume está catalogado.',
    situacao: 'Domínio público no Brasil: autor falecido em 1917, prazo encerrado em 1988.',
    fonte: 'Internet Archive',
    url: 'https://dn790000.ca.archive.org/0/items/grammarofnewtest01mouluoft/grammarofnewtest01mouluoft_djvu.txt',
  },
  {
    id: 'burton-sintaxe',
    titulo: 'Syntax of the Moods and Tenses in New Testament Greek',
    autor: 'Ernest DeWitt Burton',
    edicao: '3ª edição, 1898, impressão posterior',
    idioma: 'Inglês, exemplos em grego',
    categoria: 'Sintaxe grega',
    descricao: 'Modos e tempos do verbo grego com exemplos do Novo Testamento, seguindo o texto de Westcott e Hort. Categorias da época, clássico de consulta.',
    situacao: 'Domínio público no Brasil: autor falecido em 1925, prazo encerrado em 1996.',
    fonte: 'Internet Archive',
    url: 'https://archive.org/download/syntaxofmoodsten0000erne_h7a6/syntaxofmoodsten0000erne_h7a6.pdf',
  },
  {
    id: 'westcott-hort',
    titulo: 'The New Testament in the Original Greek',
    autor: 'Edição de Brooke Foss Westcott e Fenton John Anthony Hort',
    edicao: 'Edição americana, 1881',
    idioma: 'Grego antigo',
    categoria: 'Crítica textual',
    descricao: 'A edição crítica que mudou o estudo do texto grego do Novo Testamento, base de muitas traduções modernas. O volume de introdução é item separado.',
    situacao: 'Domínio público no Brasil: último editor falecido em 1901, prazo encerrado em 1972.',
    fonte: 'Internet Archive',
    url: 'https://archive.org/details/newtestamentinor00west',
  },
];

const CATEGORIAS = ['Todas', ...Array.from(new Set(OBRAS_ACADEMICAS.map((o) => o.categoria)))];

export default function BibliotecaAcademica() {
  const [categoria, setCategoria] = usePersistedState<string>(
    'dalet-centro-biblioteca-categoria-v1',
    'Todas',
    (raw) => (typeof raw === 'string' && CATEGORIAS.includes(raw) ? raw : undefined),
  );
  const obras = categoria === 'Todas' ? OBRAS_ACADEMICAS : OBRAS_ACADEMICAS.filter((o) => o.categoria === categoria);
  return (
    <div className="space-y-3 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4">
      <p className="text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
        Obras clássicas das línguas bíblicas em domínio público, conferidas edição a edição.
        Estão no idioma original da edição indicada, sem tradução para o português verificada.
        O link abre a fonte externa; nada fica guardado no seu aparelho.
      </p>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por categoria">
        {CATEGORIAS.map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={categoria === c}
            onClick={() => setCategoria(c)}
            className={`min-h-[40px] cursor-pointer rounded-full border px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${categoria === c ? 'border-[var(--dalet-gold-600)] bg-[var(--dalet-gold-100)] font-semibold text-[var(--dalet-olive-950)]' : 'border-[var(--dalet-border)] text-[var(--dalet-ink-muted)]'}`}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        {obras.map((obra) => (
          <article key={obra.id} className="space-y-1 rounded-lg border border-[var(--dalet-border)] p-4">
            <p className="text-xs font-semibold tracking-[0.14em] text-[var(--dalet-gold-700)]">{obra.categoria.toUpperCase()}</p>
            <h3 className="font-serif text-base font-semibold leading-snug text-[var(--dalet-olive-950)]">{obra.titulo}</h3>
            <p className="text-sm text-[var(--dalet-ink-muted)]">{obra.autor}</p>
            <p className="text-sm text-[var(--dalet-ink-muted)]">{obra.edicao} · {obra.idioma}</p>
            <p className="text-sm leading-relaxed">{obra.descricao}</p>
            <p className="text-xs leading-relaxed text-[var(--dalet-ink-muted)]">{obra.situacao}</p>
            <p className="pt-1 text-sm">
              <a href={obra.url} target="_blank" rel="noreferrer" className="font-semibold text-[var(--dalet-gold-700)] underline">
                Ler na fonte: {obra.fonte} ↗
              </a>
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
