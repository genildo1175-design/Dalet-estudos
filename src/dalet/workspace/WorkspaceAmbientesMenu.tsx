/**
 * Gerenciador de ambientes personalizados (Lote 5).
 *
 * Abre a partir do ícone do Ambiente de Estudo na top bar, só com
 * o Modo Estudo ligado, e carrega sob demanda. Ambientes ficam só
 * neste aparelho (sem conta, sem servidor, sem sincronização
 * entre aparelhos) — o aviso fica visível na tela. Abrir um
 * ambiente restaura a estação completa e leva a Bíblia principal
 * à referência salva; alterações não salvas pedem confirmação
 * antes de serem abandonadas.
 */
import { useMemo, useRef, useState } from 'react';
import { BIBLICAL_BOOKS } from '../data/biblicalBooks';
import { WORKSPACE_ALL_MODULES } from './workspaceRegistro';
import {
  ambienteDeAtivacao,
  ambienteTemAlteracoesPendentes,
  emptyAmbientesStore,
  exportAmbienteJson,
  getActiveAmbienteId,
  importAmbienteJson,
  loadAmbientesStore,
  marcarAmbienteSalvo,
  newAmbienteId,
  resetAmbientesStore,
  saveAmbientesStore,
  setActiveAmbiente,
  uniqueAmbienteName,
  type WorkspaceAmbientesStore,
  type WorkspaceAtivacao,
  type WorkspaceEnvironment,
} from './workspaceAmbientes';
import {
  WORKSPACE_CONFIG_PADRAO,
  type WorkspaceConfig,
  type WorkspaceSyncReference,
} from './workspaceTipos';

export interface WorkspaceAmbientesMenuProps {
  config: WorkspaceConfig;
  onConfigChange: (config: WorkspaceConfig) => void;
  primaryReference: WorkspaceSyncReference;
  onJumpPrimary: (reference: WorkspaceSyncReference) => void;
  onClose: () => void;
}

const SANITIZE_OPTIONS = {
  moduleIds: WORKSPACE_ALL_MODULES.map((entry) => entry.id),
  bookIds: BIBLICAL_BOOKS.map((book) => book.id),
};

const ATIVACAO_LABELS: Record<WorkspaceAtivacao, string> = {
  ultimo: 'Recuperar o último ambiente usado',
  padrao: 'Abrir o ambiente padrão',
  inicial: 'Sempre a composição inicial',
};

export function WorkspaceAmbientesMenu(props: WorkspaceAmbientesMenuProps) {
  const [loaded, setLoaded] = useState(() =>
    loadAmbientesStore(SANITIZE_OPTIONS),
  );
  const [nomeNovo, setNomeNovo] = useState('');
  const [renomeando, setRenomeando] = useState<string | null>(null);
  const [nomeEdicao, setNomeEdicao] = useState('');
  const [confirmandoExclusao, setConfirmandoExclusao] = useState<
    string | null
  >(null);
  const [confirmandoAbandono, setConfirmandoAbandono] = useState<
    (() => void) | null
  >(null);
  const [mensagem, setMensagem] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const store = loaded.store;
  const activeId = getActiveAmbienteId();
  const pendentes = ambienteTemAlteracoesPendentes(
    props.config,
    props.primaryReference,
  );
  const ativo = useMemo(
    () => store.ambientes.find((ambiente) => ambiente.id === activeId),
    [store.ambientes, activeId],
  );

  const persist = (next: WorkspaceAmbientesStore): boolean => {
    if (!saveAmbientesStore(next, SANITIZE_OPTIONS)) {
      setMensagem(
        'Não consegui gravar neste aparelho (espaço ou permissão). Nada foi alterado.',
      );
      return false;
    }
    setLoaded({ store: next, descartados: 0, avisos: [], erro: null });
    return true;
  };

  const comConfirmacaoDeAbandono = (acao: () => void) => {
    if (pendentes && ativo) {
      setConfirmandoAbandono(() => acao);
    } else {
      acao();
    }
  };

  const abrirAmbiente = (ambiente: WorkspaceEnvironment) => {
    comConfirmacaoDeAbandono(() => {
      props.onConfigChange(structuredClone(ambiente.config));
      if (ambiente.primaryReference) {
        props.onJumpPrimary(ambiente.primaryReference);
      }
      setActiveAmbiente(ambiente);
      persist({ ...store, ultimoId: ambiente.id });
      setMensagem(`Ambiente "${ambiente.name}" aberto.`);
    });
  };

  const salvarComoNovo = (emBranco: boolean) => {
    const nome = nomeNovo.trim();
    if (!nome) {
      setMensagem('Dê um nome ao ambiente antes de salvar.');
      return;
    }
    const now = Date.now();
    const ambiente: WorkspaceEnvironment = {
      id: newAmbienteId(),
      name: uniqueAmbienteName(store, nome),
      createdAt: now,
      updatedAt: now,
      config: structuredClone(
        emBranco ? WORKSPACE_CONFIG_PADRAO : props.config,
      ),
      primaryReference: emBranco ? undefined : props.primaryReference,
    };
    if (
      persist({
        ...store,
        ambientes: [...store.ambientes, ambiente],
        ultimoId: ambiente.id,
      })
    ) {
      if (!emBranco) setActiveAmbiente(ambiente);
      setNomeNovo('');
      setMensagem(
        emBranco
          ? `Ambiente em branco "${ambiente.name}" criado.`
          : `Ambiente "${ambiente.name}" salvo neste aparelho.`,
      );
    }
  };

  const salvarAlteracoes = () => {
    if (!ativo) return;
    const atualizado: WorkspaceEnvironment = {
      ...ativo,
      updatedAt: Date.now(),
      config: structuredClone(props.config),
      primaryReference: props.primaryReference,
    };
    if (
      persist({
        ...store,
        ambientes: store.ambientes.map((ambiente) =>
          ambiente.id === ativo.id ? atualizado : ambiente,
        ),
        ultimoId: ativo.id,
      })
    ) {
      marcarAmbienteSalvo(props.config, props.primaryReference);
      setMensagem(`Alterações de "${ativo.name}" salvas.`);
    }
  };

  /** Descarta as alterações pendentes e volta à estação salva. */
  const descartarAlteracoes = () => {
    if (!ativo) return;
    props.onConfigChange(structuredClone(ativo.config));
    if (ativo.primaryReference) {
      props.onJumpPrimary(ativo.primaryReference);
    }
    setActiveAmbiente(ativo);
    setMensagem(
      `Alterações descartadas; "${ativo.name}" voltou ao que estava salvo.`,
    );
  };

  const duplicar = (ambiente: WorkspaceEnvironment) => {
    const now = Date.now();
    const copia: WorkspaceEnvironment = {
      ...structuredClone(ambiente),
      id: newAmbienteId(),
      name: uniqueAmbienteName(store, `${ambiente.name} (cópia)`),
      createdAt: now,
      updatedAt: now,
    };
    if (persist({ ...store, ambientes: [...store.ambientes, copia] })) {
      setMensagem(`Ambiente duplicado como "${copia.name}".`);
    }
  };

  const excluir = (ambiente: WorkspaceEnvironment) => {
    const next: WorkspaceAmbientesStore = {
      ...store,
      ambientes: store.ambientes.filter((entry) => entry.id !== ambiente.id),
      padraoId: store.padraoId === ambiente.id ? null : store.padraoId,
      ultimoId: store.ultimoId === ambiente.id ? null : store.ultimoId,
    };
    if (persist(next)) {
      if (activeId === ambiente.id) setActiveAmbiente(null);
      setConfirmandoExclusao(null);
      setMensagem(`Ambiente "${ambiente.name}" excluído deste aparelho.`);
    }
  };

  const renomear = (ambiente: WorkspaceEnvironment) => {
    const nome = nomeEdicao.trim();
    if (!nome) {
      setMensagem('O nome não pode ficar vazio.');
      return;
    }
    if (
      persist({
        ...store,
        ambientes: store.ambientes.map((entry) =>
          entry.id === ambiente.id
            ? {
                ...entry,
                name: uniqueAmbienteName(store, nome, ambiente.id),
                updatedAt: Date.now(),
              }
            : entry,
        ),
      })
    ) {
      setRenomeando(null);
      setMensagem('Ambiente renomeado.');
    }
  };

  const exportar = (ambiente: WorkspaceEnvironment) => {
    const blob = new Blob([exportAmbienteJson(ambiente)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `dalet-ambiente-${ambiente.name
      .toLocaleLowerCase('pt-BR')
      .replace(/[^a-z0-9]+/gi, '-')
      .replace(/^-|-$/g, '')}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setMensagem(
      `Ambiente "${ambiente.name}" exportado em arquivo JSON, sem texto bíblico.`,
    );
  };

  const importar = async (file: File) => {
    const text = await file.text();
    const result = importAmbienteJson(text, store, SANITIZE_OPTIONS);
    if ('erro' in result) {
      setMensagem(result.erro);
      return;
    }
    if (
      persist({
        ...store,
        ambientes: [...store.ambientes, result.ambiente],
      })
    ) {
      setMensagem(
        `Ambiente "${result.ambiente.name}" importado como novo.` +
          (result.avisos.length > 0
            ? ` Avisos: ${result.avisos.join(' ')}`
            : ''),
      );
    }
  };

  const botao =
    'min-h-[40px] rounded-lg border border-[var(--dalet-border)] px-2.5 text-sm font-medium text-[var(--dalet-ink)] cursor-pointer hover:bg-[var(--dalet-ivory)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]';
  const botaoPrincipal =
    'min-h-[40px] rounded-lg bg-[var(--dalet-olive-900)] px-3 text-sm font-semibold text-[var(--dalet-ivory)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]';

  return (
    <div
      role="group"
      aria-label="Ambientes personalizados de estudo"
      className="w-[min(94vw,560px)] space-y-3 p-1 text-left"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-[var(--dalet-ink)]">
            Ambientes de estudo
          </h3>
          <p className="text-xs text-[var(--dalet-ink-muted)]">
            Salvos só neste aparelho, sem conta e sem sincronização
            automática entre aparelhos. Use exportar/importar para
            levar um ambiente a outro aparelho.
          </p>
        </div>
        <button type="button" className={botao} onClick={props.onClose}>
          Fechar
        </button>
      </div>

      {loaded.erro && (
        <div role="alert" className="space-y-2 text-sm text-[var(--dalet-ink)]">
          <p>{loaded.erro}</p>
          <button
            type="button"
            className={botao}
            onClick={() => {
              if (resetAmbientesStore()) {
                setLoaded({
                  store: emptyAmbientesStore(),
                  descartados: 0,
                  avisos: [],
                  erro: null,
                });
                setMensagem('Ambientes antigos apagados a seu pedido.');
              }
            }}
          >
            Começar do zero (apaga os ambientes salvos)
          </button>
        </div>
      )}
      {loaded.descartados > 0 && (
        <p role="status" className="text-sm text-[var(--dalet-ink-muted)]">
          {loaded.descartados} ambiente(s) corrompido(s) foram
          ignorados; os demais estão intactos.
        </p>
      )}

      {ativo && (
        <p className="text-sm text-[var(--dalet-ink)]" role="status">
          Ambiente ativo: <strong>{ativo.name}</strong>
          {pendentes
            ? ' — com alterações não salvas.'
            : ' — sem alterações pendentes.'}
        </p>
      )}
      {ativo && pendentes && (
        <div className="flex flex-wrap gap-2">
          <button type="button" className={botaoPrincipal} onClick={salvarAlteracoes}>
            Salvar alterações em “{ativo.name}”
          </button>
          <button type="button" className={botao} onClick={descartarAlteracoes}>
            Descartar alterações
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <label className="sr-only" htmlFor="dalet-ambiente-nome">
          Nome do novo ambiente
        </label>
        <input
          id="dalet-ambiente-nome"
          value={nomeNovo}
          onChange={(event) => setNomeNovo(event.target.value)}
          placeholder="Nome do ambiente (ex.: Preparação de sermões)"
          className="min-h-[40px] min-w-0 flex-1 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3 text-sm text-[var(--dalet-ink)]"
        />
        <button
          type="button"
          className={botaoPrincipal}
          onClick={() => salvarComoNovo(false)}
        >
          Salvar ambiente atual
        </button>
        <button
          type="button"
          className={botao}
          onClick={() => salvarComoNovo(true)}
        >
          Criar em branco
        </button>
        <button
          type="button"
          className={botao}
          onClick={() => fileRef.current?.click()}
        >
          Importar JSON
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          aria-label="Selecionar arquivo JSON de ambiente"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = '';
            if (file) void importar(file);
          }}
        />
      </div>

      <label className="flex flex-wrap items-center gap-2 text-sm text-[var(--dalet-ink)]">
        Ao ligar o Modo Estudo:
        <select
          value={store.ativacao}
          onChange={(event) =>
            persist({
              ...store,
              ativacao: event.target.value as WorkspaceAtivacao,
            })
          }
          className="min-h-[40px] rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-2 text-sm text-[var(--dalet-ink)] cursor-pointer"
        >
          {(Object.keys(ATIVACAO_LABELS) as WorkspaceAtivacao[]).map(
            (valor) => (
              <option key={valor} value={valor}>
                {ATIVACAO_LABELS[valor]}
              </option>
            ),
          )}
        </select>
      </label>

      {store.ambientes.length === 0 ? (
        <p className="text-sm text-[var(--dalet-ink-muted)]">
          Nenhum ambiente salvo ainda. Monte sua estação, dê um nome
          e toque em “Salvar ambiente atual”.
        </p>
      ) : (
        <ul className="max-h-[46vh] space-y-2 overflow-y-auto pr-1">
          {store.ambientes.map((ambiente) => (
            <li
              key={ambiente.id}
              className="rounded-xl border border-[var(--dalet-border)] p-2.5"
            >
              <div className="flex flex-wrap items-center gap-2">
                <strong className="min-w-0 flex-1 truncate text-sm text-[var(--dalet-ink)]">
                  {ambiente.name}
                </strong>
                {ambiente.id === activeId && (
                  <span className="rounded-full bg-[var(--dalet-olive-900)] px-2 py-0.5 text-xs font-semibold text-[var(--dalet-ivory)]">
                    Ativo{pendentes ? ' · alterado' : ''}
                  </span>
                )}
                {ambiente.id === store.padraoId && (
                  <span className="rounded-full border border-[var(--dalet-border)] px-2 py-0.5 text-xs text-[var(--dalet-ink-muted)]">
                    Padrão
                  </span>
                )}
              </div>
              <p className="text-xs text-[var(--dalet-ink-muted)]">
                Atualizado em{' '}
                {new Date(ambiente.updatedAt).toLocaleString('pt-BR')}
              </p>
              {renomeando === ambiente.id ? (
                <div className="mt-2 flex flex-wrap gap-2">
                  <input
                    value={nomeEdicao}
                    onChange={(event) => setNomeEdicao(event.target.value)}
                    aria-label={`Novo nome de ${ambiente.name}`}
                    className="min-h-[40px] min-w-0 flex-1 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3 text-sm text-[var(--dalet-ink)]"
                  />
                  <button
                    type="button"
                    className={botaoPrincipal}
                    onClick={() => renomear(ambiente)}
                  >
                    Salvar nome
                  </button>
                  <button
                    type="button"
                    className={botao}
                    onClick={() => setRenomeando(null)}
                  >
                    Cancelar
                  </button>
                </div>
              ) : confirmandoExclusao === ambiente.id ? (
                <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-[var(--dalet-ink)]">
                  <span>Excluir “{ambiente.name}” deste aparelho?</span>
                  <button
                    type="button"
                    className={botaoPrincipal}
                    onClick={() => excluir(ambiente)}
                  >
                    Sim, excluir
                  </button>
                  <button
                    type="button"
                    className={botao}
                    onClick={() => setConfirmandoExclusao(null)}
                  >
                    Cancelar
                  </button>
                </div>
              ) : (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    className={botaoPrincipal}
                    onClick={() => abrirAmbiente(ambiente)}
                  >
                    Abrir
                  </button>
                  <button
                    type="button"
                    className={botao}
                    onClick={() => {
                      setRenomeando(ambiente.id);
                      setNomeEdicao(ambiente.name);
                    }}
                  >
                    Renomear
                  </button>
                  <button
                    type="button"
                    className={botao}
                    onClick={() => duplicar(ambiente)}
                  >
                    Duplicar
                  </button>
                  <button
                    type="button"
                    className={botao}
                    aria-pressed={ambiente.id === store.padraoId}
                    onClick={() =>
                      persist({
                        ...store,
                        padraoId:
                          store.padraoId === ambiente.id
                            ? null
                            : ambiente.id,
                      })
                    }
                  >
                    {ambiente.id === store.padraoId
                      ? 'Remover padrão'
                      : 'Definir padrão'}
                  </button>
                  <button
                    type="button"
                    className={botao}
                    onClick={() => exportar(ambiente)}
                  >
                    Exportar
                  </button>
                  <button
                    type="button"
                    className={botao}
                    onClick={() => setConfirmandoExclusao(ambiente.id)}
                  >
                    Excluir
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {confirmandoAbandono && (
        <div
          role="alertdialog"
          aria-label="Alterações não salvas"
          className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--dalet-border)] p-2.5 text-sm text-[var(--dalet-ink)]"
        >
          <span>
            “{ativo?.name}” tem alterações não salvas. Abandonar e
            continuar?
          </span>
          <button
            type="button"
            className={botaoPrincipal}
            onClick={() => {
              const acao = confirmandoAbandono;
              setConfirmandoAbandono(null);
              acao();
            }}
          >
            Sim, abandonar
          </button>
          <button
            type="button"
            className={botao}
            onClick={() => {
              const acao = confirmandoAbandono;
              setConfirmandoAbandono(null);
              descartarAlteracoes();
              acao();
            }}
          >
            Descartar e continuar
          </button>
          <button
            type="button"
            className={botao}
            onClick={() => setConfirmandoAbandono(null)}
          >
            Voltar
          </button>
        </div>
      )}

      {mensagem && (
        <p role="status" className="text-sm text-[var(--dalet-ink)]">
          {mensagem}
        </p>
      )}
      <p className="sr-only">
        Ambiente de ativação atual:{' '}
        {ambienteDeAtivacao(store)?.name ?? 'composição inicial'}.
      </p>
    </div>
  );
}
