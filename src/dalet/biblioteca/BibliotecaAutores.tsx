import imgWesley from '../../assets/images/autores-biblioteca/autor-john-wesley.webp';
import imgSpurgeon from '../../assets/images/autores-biblioteca/autor-charles-spurgeon.webp';
import imgMoody from '../../assets/images/autores-biblioteca/autor-d-l-moody.webp';
import imgFinney from '../../assets/images/autores-biblioteca/autor-charles-finney.webp';
import imgTorrey from '../../assets/images/autores-biblioteca/autor-r-a-torrey.webp';
import imgMurray from '../../assets/images/autores-biblioteca/autor-andrew-murray.webp';
import imgNave from '../../assets/images/autores-biblioteca/autor-orville-nave.webp';
import imgEaston from '../../assets/images/autores-biblioteca/autor-m-g-easton.webp';
import imgMackintosh from '../../assets/images/autores-biblioteca/autor-c-h-mackintosh.webp';
import imgEdwards from '../../assets/images/autores-biblioteca/autor-jonathan-edwards.webp';
import type { BibliotecaColecaoId, BibliotecaItem } from './bibliotecaTipos';

/**
 * Autores da Biblioteca (22 dez 2026): cards no padrão de publicação
 * das revistas, depois do banner da estante. Imagens novas geradas
 * para o Dalet no estilo escuro/dourado, com rosto conferido contra
 * retratos em domínio público (Wesley: Romney; Spurgeon: Melville;
 * Moody, Finney, Torrey, Murray e Mackintosh: fotos/gravuras
 * antigas em domínio público); Edwards: retrato de Princeton
 * (Loop após Badger), também em domínio público. Nave e Easton não têm retrato livre
 * conhecido: cena de trabalho sem rosto definido, sem inventar.
 * Cada card leva às leituras reais do autor; contagem calculada dos
 * itens, nunca número fixo.
 */
interface AutorBiblioteca {
  nome: string;
  anos: string;
  chamada: string;
  imagem: string;
  /** Coleção de destino; filtro = autor dentro de Clássicos da fé. */
  colecaoId: BibliotecaColecaoId;
  filtro?: string;
  /** Autor de uma leitura só abre o item direto. */
  itemDireto?: boolean;
  /** Como contar as leituras do card nos itens reais. */
  contar: (itens: BibliotecaItem[]) => number;
}

const classicosDe = (autor: string) => (itens: BibliotecaItem[]) =>
  itens.filter((i) => i.colecaoId === 'classicos' && i.filtro === autor).length;

export const AUTORES_BIBLIOTECA: AutorBiblioteca[] = [
  {
    nome: 'John Wesley',
    anos: '1703–1791 · Inglaterra',
    chamada: 'O novo nascimento, a salvação pela fé e os meios da graça.',
    imagem: imgWesley,
    colecaoId: 'classicos',
    filtro: 'John Wesley',
    contar: classicosDe('John Wesley'),
  },
  {
    nome: 'Charles H. Spurgeon',
    anos: '1834–1892 · Londres',
    chamada: 'Sermões do Metropolitan Tabernacle, com as divisões do próprio pregador.',
    imagem: imgSpurgeon,
    colecaoId: 'sermoes',
    contar: (itens) => itens.filter((i) => i.colecaoId === 'sermoes').length,
  },
  {
    nome: 'D. L. Moody',
    anos: '1837–1899 · Chicago',
    chamada: 'Mensagens dos grandes avivamentos, diretas e pastorais.',
    imagem: imgMoody,
    colecaoId: 'classicos',
    filtro: 'D. L. Moody',
    contar: classicosDe('D. L. Moody'),
  },
  {
    nome: 'Charles G. Finney',
    anos: '1792–1875 · Oberlin',
    chamada: 'Avivamento, oração e vida cristã no Segundo Grande Despertamento.',
    imagem: imgFinney,
    colecaoId: 'classicos',
    filtro: 'Charles G. Finney',
    contar: classicosDe('Charles G. Finney'),
  },
  {
    nome: 'R. A. Torrey',
    anos: '1856–1928 · Chicago',
    chamada: 'Estudos bíblicos do instituto de Moody, pergunta e resposta.',
    imagem: imgTorrey,
    colecaoId: 'classicos',
    filtro: 'R. A. Torrey',
    contar: classicosDe('R. A. Torrey'),
  },
  {
    nome: 'Andrew Murray',
    anos: '1828–1917 · África do Sul',
    chamada: 'Permanecer em Cristo, em texto completo.',
    imagem: imgMurray,
    colecaoId: 'classicos',
    filtro: 'Andrew Murray',
    contar: classicosDe('Andrew Murray'),
  },
  {
    nome: 'C. H. Mackintosh',
    anos: '1820–1896 · Dublin',
    chamada: 'Notas sobre Gênesis capítulo a capítulo, em texto completo.',
    imagem: imgMackintosh,
    colecaoId: 'mackintosh',
    contar: (itens) => itens.filter((i) => i.colecaoId === 'mackintosh').length,
  },
  {
    nome: 'Jonathan Edwards',
    anos: '1703–1758 · Nova Inglaterra',
    chamada: 'Pecadores nas mãos de um Deus irado, em texto completo.',
    imagem: imgEdwards,
    colecaoId: 'classicos',
    filtro: 'Jonathan Edwards',
    itemDireto: true,
    contar: classicosDe('Jonathan Edwards'),
  },
  {
    nome: 'Orville J. Nave',
    anos: '1841–1917 · Estados Unidos',
    chamada: 'A fé, no estudo temático da Bíblia por assuntos.',
    imagem: imgNave,
    colecaoId: 'classicos',
    filtro: 'Orville J. Nave',
    itemDireto: true,
    contar: classicosDe('Orville J. Nave'),
  },
  {
    nome: 'M. G. Easton',
    anos: '1823–1894 · Escócia',
    chamada: 'A oração, no estudo do dicionário bíblico ilustrado.',
    imagem: imgEaston,
    colecaoId: 'classicos',
    filtro: 'M. G. Easton',
    itemDireto: true,
    contar: classicosDe('M. G. Easton'),
  },
];

interface BibliotecaAutoresProps {
  itens: BibliotecaItem[];
  onAbrirColecao: (colecaoId: BibliotecaColecaoId, filtroInicial?: string) => void;
  onAbrirItem: (item: BibliotecaItem) => void;
}

export function BibliotecaAutores({
  itens,
  onAbrirColecao,
  onAbrirItem,
}: BibliotecaAutoresProps) {
  return (
    <section aria-label="Autores da Biblioteca" className="min-w-0 space-y-4">
      <div className="space-y-1 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--dalet-gold-700,#8a6d2f)]">
          Autores
        </p>
        <h3 className="font-dalet-display text-3xl font-semibold text-[var(--dalet-olive-950)]">
          Vozes clássicas da fé
        </h3>
        <p className="mx-auto max-w-2xl text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
          Pregadores e mestres em domínio público, cada um no seu tempo —
          toque num autor para abrir as leituras dele.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {AUTORES_BIBLIOTECA.map((autor) => {
          const total = autor.contar(itens);
          if (total === 0) return null;
          const abrir = () => {
            if (autor.itemDireto) {
              const item = itens.find(
                (i) => i.colecaoId === 'classicos' && i.filtro === autor.filtro,
              );
              if (item) {
                onAbrirItem(item);
                return;
              }
            }
            onAbrirColecao(autor.colecaoId, autor.filtro);
          };
          return (
            <button
              key={autor.nome}
              type="button"
              onClick={abrir}
              aria-label={`Abrir leituras de ${autor.nome}`}
              className="group cursor-pointer overflow-hidden rounded-2xl bg-[var(--dalet-surface)] text-left shadow-sm ring-1 ring-[var(--dalet-border)] transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <span className="block aspect-[16/10] overflow-hidden">
                <img
                  src={autor.imagem}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  width={960}
                  height={600}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  style={{ objectPosition: '50% 28%' }}
                />
              </span>
              <span className="block space-y-1 p-4">
                <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--dalet-gold-700,#8a6d2f)]">
                  {autor.anos}
                </span>
                <span className="block font-dalet-display text-[21px] font-semibold leading-tight text-[var(--dalet-olive-950)]">
                  {autor.nome}
                </span>
                <span className="block text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
                  {autor.chamada}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <p className="text-center text-[11px] text-[var(--dalet-ink-muted)]">
Ilustrações a partir de retratos em domínio público; Nave e Easton sem retrato conhecido.
      </p>
    </section>
  );
}
