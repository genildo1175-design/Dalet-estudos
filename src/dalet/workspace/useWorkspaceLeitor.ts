/**
 * Estado do Workspace dentro do Leitor: arranjo atual salvo neste
 * aparelho (volta igual ao reiniciar) e interceptação da
 * ferramenta pedida.
 *
 * Com o Modo Estudo ligado, ferramenta pedida pela fileira de
 * ferramentas ou pelos cartões do capítulo aparece num painel do
 * ambiente em vez de abrir a janela de estudo — mesma ferramenta, um
 * lugar só, sem duplicar. Se a ferramenta já está num lugar visível,
 * nada muda; se está num lugar fora do modelo atual, ela troca de
 * lugar com o painel 2; em tela única, o ambiente abre a divisão
 * dupla para mostrá-la. Desligado, nada disto interfere: a janela de
 * estudo abre como sempre.
 */
import {
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from 'react';
import type { ReaderStudyToolRequest } from '../components/reader/readerShared';
import { BIBLICAL_BOOKS } from '../data/biblicalBooks';
import { WORKSPACE_ALL_MODULES } from './workspaceRegistro';
import {
  ambienteDeAtivacao,
  loadAmbientesStore,
  loadArranjoAtual,
  saveArranjoAtual,
  setActiveAmbiente,
} from './workspaceAmbientes';
import { colocarFerramentaNoAmbiente } from './workspaceSync';
import {
  WORKSPACE_CONFIG_PADRAO,
  type WorkspaceConfig,
  type WorkspaceLayoutId,
} from './workspaceTipos';

/**
 * Lugares visíveis por modelo, espelho leve das árvores de
 * `workspaceLayouts.ts` — fica aqui para o Leitor não carregar as
 * árvores nem o seletor com o Modo Estudo desligado.
 */
const VISIBLE_SLOTS: Record<WorkspaceLayoutId, number[]> = {
  'tela-unica': [0],
  'dupla-vertical': [0, 1],
  'dupla-horizontal': [0, 1],
  'tres-principal-esquerda': [0, 1, 2],
  'tres-principal-direita': [1, 2, 0],
  quatro: [0, 1, 2, 3],
  'avancado-quatro-esquerda': [1, 2, 3, 4, 0],
  'avancado-quatro-direita': [0, 1, 2, 3, 4],
  'avancado-central': [1, 2, 0, 3, 4],
};

export function useWorkspaceLeitor(input: {
  studyMode: boolean;
  studyToolRequest: ReaderStudyToolRequest | null;
  clearStudyToolRequest: () => void;
  /** Ferramenta pedida de fora do Leitor (Livros e capítulos). */
  ambienteToolRequest?: { moduleId: string; nonce: number } | null;
  clearAmbienteToolRequest?: () => void;
  /** Versículo de contexto, para restaurar a posição ao alternar. */
  contextVerseNumber: number | null;
}) {
  const [config, setConfigState] = useState<WorkspaceConfig>(
    WORKSPACE_CONFIG_PADRAO,
  );
  // Toda mudança de arranjo (modelo, painéis, proporções, janelas
  // flutuantes, sincronização, pintura) fica salva na hora.
  const setConfig: Dispatch<SetStateAction<WorkspaceConfig>> = (action) => {
    setConfigState((prev) => {
      const next =
        typeof action === 'function'
          ? (action as (value: WorkspaceConfig) => WorkspaceConfig)(prev)
          : action;
      saveArranjoAtual(next);
      return next;
    });
  };
  const { studyMode, studyToolRequest, clearStudyToolRequest } = input;
  const ambienteToolRequest = input.ambienteToolRequest ?? null;
  const clearAmbienteToolRequest = input.clearAmbienteToolRequest;
  // Lote 5: na primeira ativação da sessão, abre o ambiente da
  // política salva (padrão, último usado ou composição inicial).
  // Só a organização é restaurada aqui — a posição global de
  // leitura não se move sozinha; abrir pelo gerenciador é que leva
  // a Bíblia principal à referência salva. Desligar/religar na
  // mesma sessão mantém o arranjo atual.
  const ativacaoAplicadaRef = useRef(false);
  useEffect(() => {
    if (!studyMode || ativacaoAplicadaRef.current) return;
    ativacaoAplicadaRef.current = true;
    const { store, erro } = loadAmbientesStore({
      moduleIds: WORKSPACE_ALL_MODULES.map((entry) => entry.id),
      bookIds: BIBLICAL_BOOKS.map((book) => book.id),
    });
    if (erro) return;
    // "Último usado" (padrão): o arranjo atual salvo é o mais
    // recente e volta igual. "Padrão"/"inicial" são escolhas
    // explícitas de como abrir e continuam mandando.
    if (store.ativacao === 'ultimo') {
      const arranjo = loadArranjoAtual({
        moduleIds: WORKSPACE_ALL_MODULES.map((entry) => entry.id),
        bookIds: BIBLICAL_BOOKS.map((book) => book.id),
      });
      if (arranjo) {
        setConfigState(arranjo);
        return;
      }
    }
    const ambiente = ambienteDeAtivacao(store);
    if (ambiente) {
      setConfig(structuredClone(ambiente.config));
      setActiveAmbiente(ambiente);
    }
  }, [studyMode]);
  useEffect(() => {
    if (!studyMode || !studyToolRequest) return;
    const moduleId = `ferramenta:${studyToolRequest.id}`;
    setConfig((prev) =>
      colocarFerramentaNoAmbiente(prev, moduleId, VISIBLE_SLOTS[prev.layout]),
    );
    clearStudyToolRequest();
  }, [studyMode, studyToolRequest, clearStudyToolRequest]);

  // Pedido vindo de Livros e capítulos (Lote 4): mesma colocação,
  // só no painel que acompanha o principal; independente e grupo
  // não são arrastados.
  const ambienteNonceRef = useRef(0);
  useEffect(() => {
    if (!studyMode || !ambienteToolRequest) return;
    if (ambienteNonceRef.current === ambienteToolRequest.nonce) return;
    ambienteNonceRef.current = ambienteToolRequest.nonce;
    setConfig((prev) =>
      colocarFerramentaNoAmbiente(
        prev,
        ambienteToolRequest.moduleId,
        VISIBLE_SLOTS[prev.layout],
      ),
    );
    clearAmbienteToolRequest?.();
  }, [studyMode, ambienteToolRequest, clearAmbienteToolRequest]);

  // Ligar/desligar troca a casca ao redor da coluna e a rolagem
  // recomeça: traz o versículo de contexto de volta à vista para a
  // posição de leitura não se perder na troca.
  const firstRenderRef = useRef(true);
  const verseRef = useRef(input.contextVerseNumber);
  verseRef.current = input.contextVerseNumber;
  useEffect(() => {
    if (firstRenderRef.current) {
      firstRenderRef.current = false;
      return;
    }
    const verse = verseRef.current;
    if (!verse) return;
    const frame = requestAnimationFrame(() => {
      document
        .getElementById(`dalet-verse-${verse}`)
        ?.scrollIntoView({ block: 'center' });
    });
    return () => cancelAnimationFrame(frame);
  }, [studyMode]);

  return { config, setConfig };
}
