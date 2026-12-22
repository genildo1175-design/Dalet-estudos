import { useMemo } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { usePersistedState } from '../core/usePersistedState';
import { NOMES_AMOSTRA, nomesNoTexto } from './nomesData';

/**
 * Nomes do capítulo aberto (ligação do DALET | NOMES com o
 * módulo de Bíblia, 21 dez 2026): faixa compacta só no topo do
 * painel Nomes do Workspace, na mesma base do dicionário — sem
 * duplicar módulo nem verbete. No Leitor ela não aparece acima
 * do subtítulo nem do texto (pedido de Genildo, 21 dez 2026);
 * ali o nome reconhecido continua clicável no próprio texto.
 * Mostra só nomes com verbete real nesta edição, na ordem em
 * que aparecem no capítulo, com os versículos de cada um;
 * tocar no nome abre o verbete completo de sempre e tocar no
 * versículo leva a leitura até ele. Nome próprio ainda sem
 * verbete não aparece e o limite fica declarado na faixa.
 * Abrir/fechar é opção do usuário, salva neste aparelho na
 * mesma chave de sempre (regra de 17 dez 2026).
 */

export interface CapituloAtualNomes {
  bookId: string;
  bookName: string;
  chapter: number;
  /** Versículo em foco na leitura; null quando é só o capítulo. */
  verse: number | null;
  translationId: string;
}

const MAXIMO_VERSICULOS_NO_NOME = 6;

export function NomesNoCapitulo({
  rotuloCapitulo,
  versiculos,
  erro = false,
  versiculoFoco,
  onAbrirVerbete,
  onIrVersiculo,
}: {
  /** Ex.: "Gênesis 17". */
  rotuloCapitulo: string;
  /** Versículos já carregados; null enquanto o capítulo carrega. */
  versiculos: readonly { number: number; text: string }[] | null;
  erro?: boolean;
  versiculoFoco?: number | null;
  onAbrirVerbete: (nomeId: string) => void;
  onIrVersiculo?: (verse: number) => void;
}) {
  const [aberto, setAberto] = usePersistedState<boolean>(
    'dalet-nomes-capitulo-aberto-v1',
    true,
    (raw) => (typeof raw === 'boolean' ? raw : undefined),
  );
  const nomes = useMemo(
    () => (versiculos ? nomesNoTexto(versiculos) : []),
    [versiculos],
  );

  return (
    <section
      aria-label={`Nomes com verbete em ${rotuloCapitulo}`}
      className="rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3.5 py-2.5"
    >
      <button
        type="button"
        onClick={() => setAberto(!aberto)}
        aria-expanded={aberto}
        className="flex min-h-[44px] w-full items-center justify-between gap-3 text-left"
      >
        <span className="text-sm font-bold text-[var(--dalet-ink)]">
          Nomes neste capítulo
          <span className="ml-2 font-semibold text-[var(--dalet-ink-muted)]">
            {rotuloCapitulo}
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-1.5 text-xs font-bold text-[#8A6D2F] dark:text-[#DFB85C]">
          {versiculos
            ? `${nomes.length} com verbete`
            : erro
              ? 'não carregou'
              : 'procurando…'}
          {aberto ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
        </span>
      </button>

      {aberto ? (
        versiculos === null ? (
          <p className="pb-1.5 text-sm text-[var(--dalet-ink-muted)]">
            {erro
              ? 'Não foi possível carregar o capítulo para procurar os nomes. O dicionário abaixo continua valendo.'
              : 'Procurando os nomes do capítulo…'}
          </p>
        ) : nomes.length === 0 ? (
          <p className="pb-1.5 text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
            Nenhum nome com verbete nesta edição aparece neste capítulo.
            Esta edição traz {NOMES_AMOSTRA.length} verbetes, fechamento
            da fonte; nome sem verbete seguro fica fora — nada é inventado.
          </p>
        ) : (
          <>
            <div className="flex flex-wrap gap-1.5 pb-1">
              {nomes.map(({ verbete, versiculos: ondeAparece }) => {
                const noFoco =
                  versiculoFoco != null && ondeAparece.includes(versiculoFoco);
                return (
                  <span
                    key={verbete.id}
                    className={`inline-flex items-center gap-1 rounded-full border py-1 pl-3 pr-1.5 ${
                      noFoco
                        ? 'border-[#A6843E] bg-[#A6843E]/15'
                        : 'border-[var(--dalet-border)]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onAbrirVerbete(verbete.id)}
                      aria-label={`Abrir o verbete de ${verbete.nomePt}${noFoco ? ', no versículo em foco' : ''}`}
                      className="min-h-[36px] text-sm font-bold text-[var(--dalet-ink)]"
                    >
                      {verbete.nomePt}
                    </button>
                    {ondeAparece
                      .slice(0, MAXIMO_VERSICULOS_NO_NOME)
                      .map((verse) => (
                        <button
                          key={verse}
                          type="button"
                          disabled={!onIrVersiculo}
                          onClick={() => onIrVersiculo?.(verse)}
                          aria-label={`Ir ao versículo ${verse}, onde ${verbete.nomePt} aparece`}
                          className="min-h-[36px] rounded-full px-1.5 text-xs font-bold text-[#8A6D2F] disabled:opacity-70 dark:text-[#DFB85C]"
                        >
                          v.{verse}
                        </button>
                      ))}
                    {ondeAparece.length > MAXIMO_VERSICULOS_NO_NOME ? (
                      <span className="px-1 text-xs font-semibold text-[var(--dalet-ink-muted)]">
                        +{ondeAparece.length - MAXIMO_VERSICULOS_NO_NOME}
                      </span>
                    ) : null}
                  </span>
                );
              })}
            </div>
            <p className="pb-1 text-xs leading-relaxed text-[var(--dalet-ink-muted)]">
              Só nomes com verbete nesta edição ({NOMES_AMOSTRA.length});
              outros nomes do capítulo ainda sem verbete não aparecem aqui.
              Toque no nome para o significado; no versículo, para ir até
              ele.
            </p>
          </>
        )
      ) : null}
    </section>
  );
}
