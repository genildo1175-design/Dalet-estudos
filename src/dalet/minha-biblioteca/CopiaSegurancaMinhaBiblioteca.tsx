/**
 * Minha Biblioteca profissional — tela da cópia de segurança
 * local (lote 7, 20 dez 2026): exportar e importar Favoritos,
 * Anotações, Minha leitura e Histórico num arquivo único, com
 * nível e preferências, sem conta e sem sincronização.
 *
 * A mesma cópia aparece nas quatro telas e em TODOS os níveis
 * (Básico, Estudante e Professor): guardar o próprio estudo não
 * é recurso avançado. O que muda por nível é só o detalhe da
 * explicação — a função é a mesma, sem botão decorativo.
 *
 * Importar confere o arquivo antes de gravar e mostra o resumo
 * por submódulo; juntar não duplica nem apaga, substituir apaga
 * o que não estiver no arquivo e pede confirmação expressa.
 * Depois de importar, as quatro telas relêem na hora pelo aviso
 * interno, sem recarregar na mão. Lateral verde e barra
 * superior da casca ficam intactas: isto vive só na Workspace.
 */

import { useRef, useState } from 'react';
import {
  armazenamentoCopiaDoAparelho,
  avisarCopiaImportada,
  conferirArquivoCopiaSeguranca,
  importarCopiaSeguranca,
  montarArquivoCopiaSeguranca,
  nomeArquivoCopiaSeguranca,
  resumirDadosCopiaSeguranca,
  type ArquivoCopiaSeguranca,
  type ModoImportacaoCopia,
  type ResumoCopiaSeguranca,
} from './copiaSeguranca';
import type { NivelMinhaBiblioteca } from './nivelMinhaBiblioteca';

const classeBotao =
  'min-h-[48px] min-w-[48px] cursor-pointer rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 text-sm font-semibold text-[var(--dalet-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]';
const classeBotaoPrincipal =
  'min-h-[48px] min-w-[48px] cursor-pointer rounded-full border border-[var(--dalet-olive-900)] bg-[var(--dalet-olive-900)] px-4 text-sm font-bold text-[var(--dalet-ivory)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]';
const classeBotaoPerigo =
  'min-h-[48px] min-w-[48px] cursor-pointer rounded-full border border-[var(--dalet-gold-700)] bg-[var(--dalet-surface)] px-4 text-sm font-bold text-[var(--dalet-gold-700)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]';

const ROTULO_NIVEL: Record<NivelMinhaBiblioteca, string> = {
  basico: 'Básico',
  estudante: 'Estudante',
  professor: 'Professor',
};

function linhasResumo(resumo: ResumoCopiaSeguranca): string[] {
  const linhas = [
    `Favoritos: ${resumo.favoritos}`,
    `Anotações: ${resumo.anotacoes}`,
    `Minha leitura: ${resumo.capitulosMarcados} capítulo(s) marcado(s), ${resumo.planos} plano(s), ${resumo.metas} meta(s), ${resumo.leiturasBiblioteca} leitura(s) da Biblioteca${resumo.temPosicaoLeitura ? ', com a posição onde você parou' : ''}`,
    `Histórico: ${resumo.historico} registro(s)`,
  ];
  if (resumo.nivel) {
    linhas.push(`Nível da Minha Biblioteca: ${ROTULO_NIVEL[resumo.nivel]}`);
  }
  if (resumo.temPreferencias) {
    linhas.push('Preferências das telas (ordenação e retenção do Histórico)');
  }
  return linhas;
}

function dataLegivel(iso: string): string {
  const data = new Date(iso);
  if (!iso || Number.isNaN(data.getTime())) return 'data não informada';
  return data.toLocaleString('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function CopiaSegurancaMinhaBiblioteca({
  nivel,
}: {
  nivel: NivelMinhaBiblioteca;
}) {
  const [aviso, setAviso] = useState('');
  const [erro, setErro] = useState('');
  const [pendente, setPendente] = useState<{
    arquivo: ArquivoCopiaSeguranca;
    resumo: ResumoCopiaSeguranca;
    nomeArquivo: string;
  } | null>(null);
  const [confirmandoSubstituir, setConfirmandoSubstituir] = useState(false);
  const arquivoRef = useRef<HTMLInputElement>(null);

  const exportar = () => {
    setErro('');
    const storage = armazenamentoCopiaDoAparelho();
    if (!storage) {
      setErro(
        'Não consegui ler o armazenamento deste aparelho agora. Nada foi exportado.',
      );
      return;
    }
    const agora = new Date();
    const { arquivo, corrompidas } = montarArquivoCopiaSeguranca(
      storage,
      agora,
    );
    const resumo = resumirDadosCopiaSeguranca(
      arquivo.dados,
      arquivo.exportadoEm,
    );
    const blob = new Blob([JSON.stringify(arquivo, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = nomeArquivoCopiaSeguranca(agora);
    link.click();
    URL.revokeObjectURL(url);
    setAviso(
      `Cópia baixada (${nomeArquivoCopiaSeguranca(agora)}): ${linhasResumo(resumo).join(' · ')}. Guarde o arquivo onde você quiser; ele não fica na nuvem por aqui.` +
        (corrompidas.length > 0
          ? ` Atenção: ${corrompidas.length} parte(s) guardada(s) neste aparelho estava(m) ilegível(is) e não entrou(aram) na cópia.`
          : ''),
    );
  };

  const aoEscolherArquivo = (arquivoEscolhido: File | undefined) => {
    setErro('');
    setAviso('');
    setPendente(null);
    setConfirmandoSubstituir(false);
    if (!arquivoEscolhido) return;
    void arquivoEscolhido
      .text()
      .then((texto) => {
        const conferencia = conferirArquivoCopiaSeguranca(texto);
        if (!conferencia.ok) {
          setErro(conferencia.erro);
          return;
        }
        setPendente({
          arquivo: conferencia.arquivo,
          resumo: conferencia.resumo,
          nomeArquivo: arquivoEscolhido.name,
        });
      })
      .catch(() => {
        setErro(
          'Não consegui ler este arquivo neste aparelho. Nada foi gravado.',
        );
      });
  };

  const importar = (modo: ModoImportacaoCopia) => {
    if (!pendente) return;
    const storage = armazenamentoCopiaDoAparelho();
    if (!storage) {
      setErro(
        'Não consegui gravar no armazenamento deste aparelho agora. Nada foi importado.',
      );
      return;
    }
    const resultado = importarCopiaSeguranca(storage, pendente.arquivo, modo);
    if (!resultado.ok) {
      setErro(resultado.erro ?? 'Não foi possível importar. Nada foi gravado.');
      return;
    }
    setPendente(null);
    setConfirmandoSubstituir(false);
    setErro('');
    setAviso(
      modo === 'juntar'
        ? `Cópia juntada sem duplicar e sem apagar o que já estava aqui. Agora neste aparelho: ${resultado.resumo ? linhasResumo(resultado.resumo).join(' · ') : ''}.`
        : `Minha Biblioteca substituída pela cópia. Agora neste aparelho: ${resultado.resumo ? linhasResumo(resultado.resumo).join(' · ') : ''}.`,
    );
    // As quatro telas relêem na hora, sem recarregar na mão.
    avisarCopiaImportada();
  };

  return (
    <section
      aria-label="Cópia de segurança da Minha Biblioteca"
      className="min-w-0 space-y-3 rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 py-4"
    >
      <div className="min-w-0 space-y-1">
        <h3 className="font-dalet-display text-lg font-semibold text-[var(--dalet-olive-950)]">
          Cópia de segurança da Minha Biblioteca
        </h3>
        <p className="max-w-2xl text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
          Um arquivo só com Favoritos, Anotações, Minha leitura e
          Histórico, com o nível e as preferências das telas. Serve
          para não perder seu estudo ao trocar de aparelho ou limpar
          o navegador: você guarda o arquivo onde quiser e traz de
          volta aqui. Não é sincronização nem nuvem — sem conta, tudo
          continua só neste aparelho. O arquivo não tem senha:
          guarde em lugar seguro.
        </p>
        {nivel !== 'basico' ? (
          <p className="max-w-2xl text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
            Entra só o que é da Minha Biblioteca; tema, modo e o
            resto do Dalet ficam de fora. Ao juntar, registro repetido
            não duplica: fica o mais recente e, sem data para decidir,
            fica o deste aparelho — nível e preferências daqui também
            mandam, e o arquivo completa o que falta. Histórico,
            buscas e módulos recentes têm os tetos que já têm hoje.
          </p>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={exportar} className={classeBotaoPrincipal}>
          Exportar cópia
        </button>
        <button
          type="button"
          onClick={() => arquivoRef.current?.click()}
          className={classeBotao}
        >
          Importar cópia…
        </button>
        <input
          ref={arquivoRef}
          type="file"
          accept=".json,application/json"
          aria-label="Escolher arquivo de cópia de segurança da Minha Biblioteca"
          className="hidden"
          onChange={(evento) => {
            aoEscolherArquivo(evento.target.files?.[0]);
            evento.target.value = '';
          }}
        />
      </div>

      {pendente ? (
        <div className="min-w-0 space-y-3 rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-ivory)] px-4 py-3">
          <p className="text-sm font-semibold text-[var(--dalet-ink)]">
            Confira antes de gravar — {pendente.nomeArquivo}, cópia de{' '}
            {dataLegivel(pendente.resumo.exportadoEm)}:
          </p>
          <ul className="list-disc space-y-1 pl-5 text-sm text-[var(--dalet-ink)]">
            {linhasResumo(pendente.resumo).map((linha) => (
              <li key={linha}>{linha}</li>
            ))}
          </ul>
          {!confirmandoSubstituir ? (
            <>
              <p className="max-w-2xl text-sm text-[var(--dalet-ink-muted)]">
                <strong>Juntar</strong> soma a cópia ao que já está
                aqui, sem duplicar e sem apagar nada.{' '}
                <strong>Substituir</strong> troca Favoritos, Anotações,
                Minha leitura e Histórico pelo que está no arquivo e
                apaga o que não estiver nele.
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => importar('juntar')}
                  className={classeBotaoPrincipal}
                >
                  Juntar sem duplicar
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmandoSubstituir(true)}
                  className={classeBotaoPerigo}
                >
                  Substituir tudo…
                </button>
                <button
                  type="button"
                  onClick={() => setPendente(null)}
                  className={classeBotao}
                >
                  Cancelar
                </button>
              </div>
            </>
          ) : (
            <>
              <p role="alert" className="max-w-2xl text-sm font-semibold text-[var(--dalet-ink)]">
                Substituir apaga, neste aparelho, os Favoritos,
                Anotações, Minha leitura e Histórico que não estiverem
                nesta cópia. Isso não tem volta por aqui. Se quiser
                guardar o que está aqui antes, cancele e exporte uma
                cópia primeiro.
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => importar('substituir')}
                  className={classeBotaoPerigo}
                >
                  Sim, substituir tudo
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmandoSubstituir(false)}
                  className={classeBotao}
                >
                  Voltar
                </button>
              </div>
            </>
          )}
        </div>
      ) : null}

      {erro ? (
        <p role="alert" className="max-w-2xl text-sm font-semibold text-[var(--dalet-gold-700)]">
          {erro}
        </p>
      ) : null}
      {aviso ? (
        <p role="status" aria-live="polite" className="max-w-2xl text-sm font-semibold text-[var(--dalet-olive-900)]">
          {aviso}
        </p>
      ) : null}
    </section>
  );
}
