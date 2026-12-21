/**
 * Minha Biblioteca profissional — seletor único de nível
 * (lote 6, 20 dez 2026): o mesmo controle
 * Básico/Estudante/Professor nas quatro telas (Favoritos,
 * Anotações, Minha leitura e Histórico), valendo para todas.
 *
 * A fonte da verdade é `nivelMinhaBiblioteca.ts` (chave própria
 * neste aparelho, com migração reversível dos níveis por tela
 * dos lotes 2 a 5). Este arquivo só apresenta e escuta: trocar
 * aqui muda na hora em qualquer tela aberta e continua ao
 * fechar e reabrir, como a pessoa deixou. O modo global
 * Simples/Estudo não é tocado — ele só sugere o padrão quando
 * ainda não há escolha salva.
 *
 * Cada tela passa a própria lista de descrições (o que cada
 * nível abre nela, função real dos lotes 2 a 5); o seletor não
 * inventa função nem botão decorativo. Lateral verde e barra
 * superior da casca ficam intactas: isto vive só na Workspace.
 */

import { useCallback, useSyncExternalStore } from 'react';
import { useModoApp, type ModoApp } from '../core/modoApp';
import {
  armazenamentoNivelDoAparelho,
  CHAVES_PREFS_POR_TELA,
  lerNivelMinhaBiblioteca,
  nivelPadraoDoModo,
  NIVEL_MINHA_BIBLIOTECA_STORAGE_KEY,
  salvarNivelMinhaBiblioteca,
  type EstadoNivelMinhaBiblioteca,
  type NivelMinhaBiblioteca,
} from './nivelMinhaBiblioteca';
import { EVENTO_COPIA_IMPORTADA } from './copiaSeguranca';

export type { NivelMinhaBiblioteca };

/* ---------- estado compartilhado entre as quatro telas ---------- */

let estadoAtual: EstadoNivelMinhaBiblioteca | null = null;
const ouvintes = new Set<() => void>();

function avisarOuvintes(): void {
  ouvintes.forEach((ouvinte) => ouvinte());
}

function estadoVigente(modo: ModoApp): EstadoNivelMinhaBiblioteca {
  if (!estadoAtual) {
    estadoAtual = lerNivelMinhaBiblioteca(
      armazenamentoNivelDoAparelho(),
      modo,
    );
  } else if (
    estadoAtual.fonte === 'padrao-modo' &&
    estadoAtual.nivel !== nivelPadraoDoModo(modo)
  ) {
    // Sem escolha salva, o padrão acompanha o modo atual; com
    // escolha ou migração, o nível é o que a pessoa deixou.
    estadoAtual = {
      nivel: nivelPadraoDoModo(modo),
      fonte: 'padrao-modo',
      divergentes: false,
      legados: estadoAtual.legados,
    };
  }
  return estadoAtual;
}

function assinar(ouvinte: () => void): () => void {
  ouvintes.add(ouvinte);
  if (typeof window === 'undefined') {
    return () => {
      ouvintes.delete(ouvinte);
    };
  }
  const aoMudarArmazenamento = (evento: StorageEvent) => {
    const chaves = [
      NIVEL_MINHA_BIBLIOTECA_STORAGE_KEY,
      ...CHAVES_PREFS_POR_TELA.map(({ chave }) => chave),
    ];
    if (evento.key && chaves.includes(evento.key)) {
      // Outra aba mexeu: relê do aparelho na próxima leitura.
      estadoAtual = null;
      avisarOuvintes();
    }
  };
  window.addEventListener('storage', aoMudarArmazenamento);
  // Cópia de segurança importada (lote 7) pode trazer outro nível:
  // relê do aparelho e avisa as quatro telas na hora.
  const aoImportarCopia = () => {
    estadoAtual = null;
    avisarOuvintes();
  };
  window.addEventListener(EVENTO_COPIA_IMPORTADA, aoImportarCopia);
  return () => {
    ouvintes.delete(ouvinte);
    window.removeEventListener('storage', aoMudarArmazenamento);
    window.removeEventListener(EVENTO_COPIA_IMPORTADA, aoImportarCopia);
  };
}

const ESTADO_SERVIDOR: EstadoNivelMinhaBiblioteca = {
  nivel: 'basico',
  fonte: 'padrao-modo',
  divergentes: false,
  legados: {},
};

/**
 * Nível unificado da Minha Biblioteca e a troca que vale para
 * Favoritos, Anotações, Minha leitura e Histórico, guardada
 * neste aparelho.
 */
export function useNivelMinhaBiblioteca(): {
  nivel: NivelMinhaBiblioteca;
  fonte: EstadoNivelMinhaBiblioteca['fonte'];
  divergentes: boolean;
  mudarNivel: (novo: NivelMinhaBiblioteca) => void;
} {
  const { modo } = useModoApp();
  const estado = useSyncExternalStore(
    assinar,
    () => estadoVigente(modo),
    () => ESTADO_SERVIDOR,
  );
  const mudarNivel = useCallback((novo: NivelMinhaBiblioteca) => {
    estadoAtual = salvarNivelMinhaBiblioteca(
      armazenamentoNivelDoAparelho(),
      novo,
    );
    avisarOuvintes();
  }, []);
  return {
    nivel: estado.nivel,
    fonte: estado.fonte,
    divergentes: estado.divergentes,
    mudarNivel,
  };
}

/* ---------- seletor único ---------- */

export interface OpcaoNivelTela {
  id: NivelMinhaBiblioteca;
  rotulo: string;
  descricao: string;
}

const classeBotaoNivel =
  'min-h-[48px] min-w-[48px] cursor-pointer rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 text-sm font-semibold text-[var(--dalet-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]';

export function SeletorNivelMinhaBiblioteca({
  opcoes,
  nivel,
  fonte,
  divergentes,
  onMudarNivel,
}: {
  /** Descrições do que cada nível abre nesta tela (lotes 2 a 5). */
  opcoes: readonly OpcaoNivelTela[];
  nivel: NivelMinhaBiblioteca;
  fonte: EstadoNivelMinhaBiblioteca['fonte'];
  divergentes: boolean;
  onMudarNivel: (novo: NivelMinhaBiblioteca) => void;
}) {
  const descricaoAtual = opcoes.find((opcao) => opcao.id === nivel)?.descricao;
  return (
    <div className="min-w-0">
      <p className="mb-2 text-sm font-semibold text-[var(--dalet-ink)]">
        Nível da Minha Biblioteca
      </p>
      <div
        className="flex flex-wrap gap-2"
        role="group"
        aria-label="Nível da Minha Biblioteca: Favoritos, Anotações, Minha leitura e Histórico"
      >
        {opcoes.map((opcao) => (
          <button
            key={opcao.id}
            type="button"
            aria-pressed={nivel === opcao.id}
            onClick={() => onMudarNivel(opcao.id)}
            className={`${classeBotaoNivel} ${
              nivel === opcao.id
                ? 'bg-[var(--dalet-olive-900)] font-bold text-[var(--dalet-ivory)]'
                : ''
            }`}
          >
            {opcao.rotulo}
          </button>
        ))}
      </div>
      <p className="mt-1 max-w-2xl text-sm text-[var(--dalet-ink-muted)]">
        {descricaoAtual ? `${descricaoAtual} ` : ''}
        Este nível vale para Favoritos, Anotações, Minha leitura e
        Histórico. Fica guardado só neste aparelho, sem conta e sem
        sincronização, e continua ao reabrir.
      </p>
      {fonte === 'migracao' && divergentes ? (
        <p
          role="status"
          className="mt-1 max-w-2xl text-sm font-semibold text-[var(--dalet-olive-900)]"
        >
          Você tinha um nível diferente em cada tela; mantive o mais
          alto para não esconder função que você já usava. Se quiser
          outro, toque acima — vale para as quatro telas.
        </p>
      ) : null}
    </div>
  );
}
