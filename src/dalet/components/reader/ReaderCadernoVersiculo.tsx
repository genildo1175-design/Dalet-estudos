/**
 * Editor da anotação do versículo (17 dez 2026, pedido das
 * 18:01): tocar no versículo e no lápis abre ESTE editor — o
 * editor completo do Caderno, já ligado à referência e com o
 * texto do versículo citado. Não é anotação separada: é a mesma
 * entrada da base única (`dalet_caderno_v1`) que aparece no
 * Caderno, na faixa do capítulo e no painel do Workspace.
 *
 * Modo Simples: editor enxuto. Modo Estudo: o avançado inteiro
 * (projeto, esboço, ficha Strong, ligações, quadro, linha do
 * tempo, citação, bibliografia, modelos, tarefas, tabelas,
 * desenho, lugares do Atlas, anexos, histórico, IA com selo,
 * exportações e slides), sem duplicar tela.
 *
 * Preguiçoso: só baixa quando o lápis é tocado; o pacote inicial
 * do Leitor não carrega o Caderno.
 */
import { useState } from 'react';
import {
  carregarCaderno,
  criarEntrada,
  entradaDoVersiculo,
  gravarEntradaNaBase,
  salvarCaderno,
  type CadernoBase,
  type CadernoEntrada,
  type CadernoLugarOpcao,
} from '../../core/cadernoBase';
import { useModoApp } from '../../core/modoApp';
import { DaletBottomSheet } from '../../ui/DaletBottomSheet';
import CadernoEditor from '../caderno/CadernoEditor';

export interface AlvoCadernoVersiculo {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  verseText: string;
  traducao: string;
}

interface Props {
  alvo: AlvoCadernoVersiculo;
  onFechar: () => void;
  /** Espelha o texto puro na nota antiga do Leitor (mesma anotação). */
  onSalvarTexto: (texto: string, referencia: string) => void;
  carregarLugares: () => Promise<CadernoLugarOpcao[]>;
  onAbrirLugar: (id: string) => void;
  onAbrirCaderno: () => void;
}

export function ReaderCadernoVersiculo({
  alvo, onFechar, onSalvarTexto,
  carregarLugares, onAbrirLugar, onAbrirCaderno,
}: Props) {
  // Modo da fonte única: título da folha e editor sempre no modo
  // certo (Simples enxuto, Estudo avançado), sem prop de superfície.
  const { modo } = useModoApp();
  const modoEstudo = modo === 'estudo';
  const referencia = `${alvo.bookName} ${alvo.chapter}:${alvo.verse}`;
  const [base, setBase] = useState<CadernoBase>(() => carregarCaderno());
  const [editando, setEditando] = useState<CadernoEntrada>(() =>
    entradaDoVersiculo(carregarCaderno(), {
      bookId: alvo.bookId,
      chapter: alvo.chapter,
      verse: alvo.verse,
      referencia,
      versiculoTexto: alvo.verseText,
      traducao: alvo.traducao,
    }));
  const [aviso, setAviso] = useState<string | null>(null);

  const projetos = base.entradas.filter(
    (e) => e.tipo === 'projeto' && !e.excluidoEm);
  const etiquetas = [...new Set([
    ...base.etiquetas,
    ...base.entradas.flatMap((e) => e.tags),
  ])].sort((a, b) => a.localeCompare(b, 'pt-BR'));

  function salvar(entrada: CadernoEntrada) {
    const nova = gravarEntradaNaBase(base, entrada);
    if (!salvarCaderno(nova)) {
      setAviso(
        'Não foi possível salvar no armazenamento deste aparelho. ' +
        'Nada foi gravado; exporte uma cópia do Caderno para liberar espaço.',
      );
      return;
    }
    setBase(nova);
    // Espelho só para a anotação deste versículo (ligação seguida
    // pode ter aberto outra entrada do Caderno nesta folha).
    if (entrada.bookId === alvo.bookId && entrada.chapter === alvo.chapter &&
        entrada.verse === alvo.verse) {
      onSalvarTexto(entrada.corpo.trim(), referencia);
    }
    onFechar();
  }

  function criarProjeto(titulo: string): string | null {
    const projeto = criarEntrada({ tipo: 'projeto', titulo });
    const nova = gravarEntradaNaBase(base, projeto);
    if (!salvarCaderno(nova)) return null;
    setBase(nova);
    return projeto.id;
  }

  return (
    <DaletBottomSheet
      isOpen
      onClose={onFechar}
      title={`Anotação · ${referencia}`}
      subtitle={modoEstudo
        ? 'Caderno de Anotações · Modo Estudo'
        : 'Caderno de Anotações · Modo Simples'}
      bodyScroll={false}
      contentClassName="p-4 sm:p-5"
      ariaLabel={`Anotar ${referencia} no Caderno`}
      panelColorId="caderno-versiculo"
      size="xl"
      layer="study"
    >
      <div className="flex min-h-0 flex-1 flex-col gap-3">
        {aviso && (
          <p role="status" className="text-sm text-[var(--dalet-ink-muted)]">
            {aviso}
          </p>
        )}
        <CadernoEditor
          key={editando.id}
          entrada={editando}
          projetos={projetos}
          outras={base.entradas.filter(
            (e) => !e.excluidoEm && e.id !== editando.id)}
          pastas={base.pastas}
          etiquetas={etiquetas}
          preencherAltura
          carregarLugares={carregarLugares}
          onAbrirLugar={onAbrirLugar}
          onCriarProjeto={criarProjeto}
          onAbrirCaderno={onAbrirCaderno}
          onSalvar={salvar}
          onCancelar={onFechar}
          onAbrirEntrada={(id) => {
            const outra = base.entradas.find((e) => e.id === id);
            if (outra) setEditando(outra);
          }}
        />
      </div>
    </DaletBottomSheet>
  );
}
