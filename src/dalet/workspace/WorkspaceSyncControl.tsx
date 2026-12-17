/**
 * Controle de sincronização no cabeçalho de cada painel (Lote 3).
 *
 * Botão discreto com o estado atual — elo para quem acompanha o
 * principal, alfinete para independente, ponto colorido para
 * grupo — abrindo um menu compacto: acompanhar o principal,
 * tornar independente, vincular a grupo existente, criar grupo,
 * renomear/excluir o grupo atual e ir para uma referência (só
 * nos modos independente e grupo; sincronizado navega pelo
 * principal). Sem borrão, fecha ao clicar fora, Esc ou escolher.
 */
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useBalaoAncora } from '../ui/anchoredPopover';
import { DaletIcon } from '../ui/DaletIcons';
import {
  workspaceSyncColorHex,
} from './workspaceSync';
import type {
  PanelSyncMode,
  WorkspacePanelSync,
  WorkspaceSyncGroup,
} from './workspaceTipos';

export interface WorkspaceSyncControlProps {
  slot: number;
  sync: WorkspacePanelSync;
  groups: WorkspaceSyncGroup[];
  /** Referência que o painel está mostrando agora. */
  referenceLabel: string;
  onSetMode: (next: WorkspacePanelSync) => void;
  onCreateGroup: () => void;
  onRenameGroup: (groupId: string, name: string) => void;
  onDeleteGroup: (groupId: string) => void;
  /** Referência digitada; devolve false se não reconheceu. */
  onGoToReference: (input: string) => boolean;
}

const MODE_LABEL: Record<PanelSyncMode, string> = {
  sincronizado: 'Acompanha a Bíblia principal',
  independente: 'Independente',
  grupo: 'Grupo de sincronização',
};

export function WorkspaceSyncControl(props: WorkspaceSyncControlProps) {
  const { sync, groups } = props;
  const [open, setOpen] = useState(false);
  const [referenceInput, setReferenceInput] = useState('');
  const [referenceError, setReferenceError] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [renameInput, setRenameInput] = useState('');
  // Menu em portal preso à tela (mesma causa do seletor de cor
  // estourando no celular, 17 dez 2026).
  const balao = useBalaoAncora(open);
  const { contem } = balao;
  const currentGroup =
    sync.mode === 'grupo'
      ? (groups.find((group) => group.id === sync.groupId) ?? null)
      : null;

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!contem(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, contem]);

  const choose = (next: WorkspacePanelSync) => {
    props.onSetMode(next);
    setOpen(false);
    setRenaming(false);
  };

  const stateLabel =
    sync.mode === 'grupo' && currentGroup
      ? `Grupo ${currentGroup.name}`
      : MODE_LABEL[sync.mode];

  const itemClass =
    'flex min-h-[40px] w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-sm text-[var(--dalet-ink)] hover:bg-[var(--dalet-surface-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] cursor-pointer';

  return (
    <div ref={balao.anchorRef} className="shrink-0">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Sincronização do painel ${props.slot + 1}: ${stateLabel}, ${props.referenceLabel}`}
        title={`${stateLabel} · ${props.referenceLabel}`}
        onClick={() => setOpen((value) => !value)}
        className="flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-2 text-xs font-semibold text-[var(--dalet-ink)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
      >
        {sync.mode === 'grupo' && currentGroup ? (
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 shrink-0 rounded-full"
            style={{
              backgroundColor: workspaceSyncColorHex(currentGroup.color),
            }}
          />
        ) : (
          <DaletIcon
            name={sync.mode === 'sincronizado' ? 'link' : 'pin'}
            className="h-4 w-4 shrink-0"
          />
        )}
        <span className="max-w-[110px] truncate">
          {sync.mode === 'sincronizado'
            ? 'Principal'
            : sync.mode === 'independente'
              ? 'Independente'
              : (currentGroup?.name ?? 'Grupo')}
        </span>
      </button>
      {open &&
        createPortal(
          <div
            ref={balao.popoverRef}
            role="menu"
            aria-label={`Sincronização do painel ${props.slot + 1}`}
            style={balao.style}
            className="z-[110] w-[270px] max-w-[calc(100vw-16px)] rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-2 shadow-xl"
          >
          <p className="px-2.5 pb-1.5 pt-1 text-xs text-[var(--dalet-ink-muted)]">
            {stateLabel} · {props.referenceLabel}
          </p>
          <button
            type="button"
            role="menuitemradio"
            aria-checked={sync.mode === 'sincronizado'}
            className={itemClass}
            onClick={() => choose({ mode: 'sincronizado' })}
          >
            <DaletIcon name="link" className="h-4 w-4 shrink-0" />
            Acompanhar Bíblia principal
          </button>
          <button
            type="button"
            role="menuitemradio"
            aria-checked={sync.mode === 'independente'}
            className={itemClass}
            onClick={() => choose({ mode: 'independente' })}
          >
            <DaletIcon name="pin" className="h-4 w-4 shrink-0" />
            Independente
          </button>
          {groups.map((group) => (
            <button
              key={group.id}
              type="button"
              role="menuitemradio"
              aria-checked={
                sync.mode === 'grupo' && sync.groupId === group.id
              }
              className={itemClass}
              onClick={() =>
                choose({ mode: 'grupo', groupId: group.id })
              }
            >
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{
                  backgroundColor: workspaceSyncColorHex(group.color),
                }}
              />
              Grupo {group.name}
            </button>
          ))}
          <button
            type="button"
            role="menuitem"
            className={itemClass}
            onClick={() => {
              props.onCreateGroup();
              setOpen(false);
            }}
          >
            <DaletIcon name="plus" className="h-4 w-4 shrink-0" />
            Criar novo grupo
          </button>
          {currentGroup && (
            <div className="mt-1 border-t border-[var(--dalet-border)] pt-1">
              {renaming ? (
                <form
                  className="flex items-center gap-1.5 px-1 py-1"
                  onSubmit={(event) => {
                    event.preventDefault();
                    props.onRenameGroup(currentGroup.id, renameInput);
                    setRenaming(false);
                  }}
                >
                  <input
                    autoFocus
                    value={renameInput}
                    onChange={(event) =>
                      setRenameInput(event.target.value)
                    }
                    aria-label="Novo nome do grupo"
                    className="min-h-[40px] min-w-0 flex-1 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-2 text-sm text-[var(--dalet-ink)]"
                  />
                  <button
                    type="submit"
                    className="min-h-[40px] shrink-0 rounded-lg bg-[var(--dalet-olive-900)] px-3 text-sm font-semibold text-white cursor-pointer"
                  >
                    Salvar
                  </button>
                </form>
              ) : (
                <>
                  <button
                    type="button"
                    role="menuitem"
                    className={itemClass}
                    onClick={() => {
                      setRenameInput(currentGroup.name);
                      setRenaming(true);
                    }}
                  >
                    Renomear grupo
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className={itemClass}
                    onClick={() => {
                      props.onDeleteGroup(currentGroup.id);
                      setOpen(false);
                    }}
                  >
                    Excluir grupo
                  </button>
                </>
              )}
            </div>
          )}
          {sync.mode !== 'sincronizado' && (
            <form
              className="mt-1 border-t border-[var(--dalet-border)] px-1 pb-1 pt-2"
              onSubmit={(event) => {
                event.preventDefault();
                if (props.onGoToReference(referenceInput)) {
                  setReferenceInput('');
                  setReferenceError(false);
                  setOpen(false);
                } else {
                  setReferenceError(true);
                }
              }}
            >
              <label
                htmlFor={`dalet-sync-ref-${props.slot}`}
                className="text-xs font-semibold text-[var(--dalet-ink-muted)]"
              >
                Ir para referência
              </label>
              <div className="mt-1 flex items-center gap-1.5">
                <input
                  id={`dalet-sync-ref-${props.slot}`}
                  value={referenceInput}
                  onChange={(event) => {
                    setReferenceInput(event.target.value);
                    setReferenceError(false);
                  }}
                  placeholder="Ex.: Gênesis 3:15"
                  className="min-h-[40px] min-w-0 flex-1 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-2 text-sm text-[var(--dalet-ink)]"
                />
                <button
                  type="submit"
                  className="min-h-[40px] shrink-0 rounded-lg bg-[var(--dalet-olive-900)] px-3 text-sm font-semibold text-white cursor-pointer"
                >
                  Ir
                </button>
              </div>
              {referenceError && (
                <p role="alert" className="mt-1 text-xs text-red-700">
                  Não reconheci. Tente como Gênesis 3:15.
                </p>
              )}
            </form>
          )}
          </div>,
          document.body,
        )}
    </div>
  );
}
