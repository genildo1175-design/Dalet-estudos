/**
 * Editor do Caderno de Anotações (17 dez 2026): um editor só para
 * todos os tipos da base única — anotação, devocional, oração,
 * culto, gratidão, memorização, projeto, esboço, modelo, ficha de
 * palavra, citação, bibliografia, evento e quadro. Campos do tipo
 * aparecem conforme o tipo; voz, lembrete, anexos, tarefas,
 * ligações, histórico de versões e compartilhar como imagem moram
 * aqui, sempre com estado honesto quando o aparelho não suporta.
 */
import { useRef, useState } from 'react';
import { parseBibleReference } from '../core/bibleReference';
import {
  CADERNO_TIPO_LABELS,
  entradaParaMarkdown,
  novoId,
  type CadernoEntrada,
} from '../core/cadernoBase';
import { DaletButton } from '../ui';

const inputCls =
  'w-full rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-ivory)] px-3 py-2 text-sm text-[var(--dalet-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]';
const labelCls = 'text-xs font-medium text-[var(--dalet-ink-muted)]';

export function baixarArquivo(nome: string, conteudo: BlobPart, tipo: string) {
  const url = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
  const a = document.createElement('a');
  a.href = url;
  a.download = nome;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/** Compartilhar como imagem (S12): cartão desenhado no aparelho. */
export async function compartilharComoImagem(e: CadernoEntrada): Promise<string> {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  if (!ctx) return 'Não foi possível gerar a imagem neste aparelho.';
  ctx.fillStyle = '#f7f1e3';
  ctx.fillRect(0, 0, 1080, 1350);
  ctx.fillStyle = '#4a5320';
  ctx.fillRect(0, 0, 1080, 18);
  ctx.fillStyle = '#2e3316';
  ctx.font = 'bold 54px Georgia, serif';
  const quebrar = (texto: string, largura: number, fonte: string) => {
    ctx.font = fonte;
    const linhas: string[] = [];
    for (const paragrafo of texto.split('\n')) {
      let linha = '';
      for (const palavra of paragrafo.split(/\s+/)) {
        const teste = linha ? `${linha} ${palavra}` : palavra;
        if (ctx.measureText(teste).width > largura && linha) {
          linhas.push(linha);
          linha = palavra;
        } else linha = teste;
      }
      linhas.push(linha);
    }
    return linhas;
  };
  let y = 150;
  for (const linha of quebrar(e.titulo, 900, 'bold 54px Georgia, serif').slice(0, 3)) {
    ctx.font = 'bold 54px Georgia, serif';
    ctx.fillText(linha, 90, y);
    y += 68;
  }
  if (e.referencia) {
    ctx.fillStyle = '#8a6d1f';
    ctx.font = 'italic 40px Georgia, serif';
    ctx.fillText(e.referencia, 90, y + 10);
    y += 80;
  }
  ctx.fillStyle = '#33301f';
  const corpo = e.tipo === 'memorizacao'
    ? `${e.extra.frente ?? ''}\n\n${e.extra.verso ?? ''}`
    : e.corpo;
  for (const linha of quebrar(corpo, 900, '38px Georgia, serif').slice(0, 18)) {
    ctx.font = '38px Georgia, serif';
    ctx.fillText(linha, 90, y + 30);
    y += 52;
    if (y > 1180) break;
  }
  ctx.fillStyle = '#8a6d1f';
  ctx.font = '32px Georgia, serif';
  ctx.fillText('Dalet Estudos', 90, 1280);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) return 'Não foi possível gerar a imagem neste aparelho.';
  const arquivo = new File([blob], 'caderno-dalet.png', { type: 'image/png' });
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (nav.canShare?.({ files: [arquivo] })) {
    await navigator.share({ files: [arquivo], title: e.titulo });
    return 'Imagem compartilhada.';
  }
  baixarArquivo('caderno-dalet.png', blob, 'image/png');
  return 'Imagem baixada neste aparelho.';
}

/** Imprimir / salvar em PDF pela impressão do aparelho (S14/E15). */
export function imprimirEntrada(e: CadernoEntrada) {
  const janela = window.open('', '_blank');
  if (!janela) return;
  const escapar = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  janela.document.write(
    `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">` +
    `<title>${escapar(e.titulo)}</title><style>body{font-family:Georgia,serif;` +
    `max-width:720px;margin:40px auto;padding:0 20px;color:#222;line-height:1.6}` +
    `h1{font-size:26px}.ref{color:#8a6d1f;font-style:italic}pre{white-space:pre-wrap;` +
    `font-family:Georgia,serif}</style></head><body>` +
    `<h1>${escapar(e.titulo)}</h1>` +
    (e.referencia ? `<p class="ref">${escapar(e.referencia)}</p>` : '') +
    `<pre>${escapar(entradaParaMarkdown(e))}</pre>` +
    `<p>Dalet Estudos</p></body></html>`,
  );
  janela.document.close();
  janela.focus();
  janela.print();
}

interface Props {
  entrada: CadernoEntrada;
  projetos: CadernoEntrada[];
  outras: CadernoEntrada[];
  pastas: string[];
  modoEstudo: boolean;
  onSalvar: (e: CadernoEntrada) => void;
  onCancelar: () => void;
  onAbrirEntrada: (id: string) => void;
}

export default function CadernoEditor({
  entrada, projetos, outras, pastas, modoEstudo, onSalvar, onCancelar, onAbrirEntrada,
}: Props) {
  const [draft, setDraft] = useState<CadernoEntrada>(entrada);
  const [aviso, setAviso] = useState<string | null>(null);
  const [novaTarefa, setNovaTarefa] = useState('');
  const [novoNo, setNovoNo] = useState('');
  const [noPai, setNoPai] = useState<string>('');
  const [virado, setVirado] = useState(false);
  const arquivoRef = useRef<HTMLInputElement>(null);

  const set = (mudancas: Partial<CadernoEntrada>) =>
    setDraft((d) => ({ ...d, ...mudancas }));
  const setExtra = (chave: string, valor: string) =>
    setDraft((d) => ({ ...d, extra: { ...d.extra, [chave]: valor } }));

  function salvar() {
    if (!draft.titulo.trim()) {
      setAviso('Dê um título para guardar no caderno.');
      return;
    }
    const parsed = draft.referencia.trim()
      ? parseBibleReference(draft.referencia)
      : null;
    onSalvar({
      ...draft,
      bookId: parsed?.bookId ?? draft.bookId,
      chapter: parsed?.chapter ?? draft.chapter,
      verse: parsed?.verse ?? draft.verse,
    });
  }

  function anotarPorVoz() {
    const w = window as unknown as Record<string, unknown>;
    const Reconhecimento =
      (w.SpeechRecognition ?? w.webkitSpeechRecognition) as
        | (new () => {
            lang: string;
            onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
            onerror: (() => void) | null;
            start: () => void;
          })
        | undefined;
    if (!Reconhecimento) {
      setAviso('Anotar por voz não está disponível neste aparelho/navegador. Você pode ditar pelo teclado do celular.');
      return;
    }
    const rec = new Reconhecimento();
    rec.lang = 'pt-BR';
    rec.onresult = (ev) => {
      const textoFalado = ev.results[0]?.[0]?.transcript ?? '';
      if (textoFalado) {
        setDraft((d) => ({
          ...d,
          corpo: d.corpo ? `${d.corpo}\n${textoFalado}` : textoFalado,
        }));
        setAviso('Texto da voz acrescentado. Confira antes de salvar.');
      }
    };
    rec.onerror = () =>
      setAviso('Não foi possível ouvir agora. Confira a permissão do microfone.');
    setAviso('Ouvindo… fale agora.');
    rec.start();
  }

  async function definirLembrete(valor: string) {
    setExtra('lembreteEm', valor);
    if (!valor) return;
    if (!('Notification' in window)) {
      setAviso('Lembrete guardado no caderno. Este aparelho não mostra avisos do navegador; ele aparece aqui ao abrir o aplicativo.');
      return;
    }
    const permissao = await Notification.requestPermission().catch(() => 'denied');
    setAviso(
      permissao === 'granted'
        ? 'Lembrete guardado. O aviso aparece com o aplicativo aberto ou ao abri-lo depois da hora marcada.'
        : 'Lembrete guardado no caderno, sem aviso do aparelho (permissão não concedida). Ele aparece aqui ao abrir o aplicativo.',
    );
  }

  function anexar(arquivo: File) {
    if (arquivo.size > 700_000) {
      setAviso('Anexo grande demais para guardar neste aparelho (limite de 700 KB por arquivo). Reduza a foto ou o PDF e tente de novo.');
      return;
    }
    const leitor = new FileReader();
    leitor.onload = () => {
      setDraft((d) => ({
        ...d,
        anexos: [...d.anexos, {
          nome: arquivo.name, tipo: arquivo.type,
          tamanho: arquivo.size, dados: String(leitor.result ?? ''),
        }],
      }));
      setAviso('Anexo guardado junto da anotação, neste aparelho.');
    };
    leitor.readAsDataURL(arquivo);
  }

  const retro = outras.filter((o) => o.ligacoes.includes(draft.id));

  return (
    <section
      aria-label={`Editar ${CADERNO_TIPO_LABELS[draft.tipo]}`}
      className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-5 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-dalet-display text-xl font-semibold text-[var(--dalet-olive-950)]">
          {CADERNO_TIPO_LABELS[draft.tipo]}
          {draft.extra.modelo ? ` · ${draft.extra.modelo}` : ''}
        </h3>
        <label className="flex items-center gap-2 text-sm text-[var(--dalet-ink-muted)]">
          <input
            type="checkbox"
            checked={draft.fixado}
            onChange={(e) => set({ fixado: e.target.checked })}
          />
          Fixar no topo
        </label>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="caderno-titulo" className={labelCls}>Título</label>
        <input id="caderno-titulo" className={inputCls} value={draft.titulo}
          onChange={(e) => set({ titulo: e.target.value })} />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="caderno-ref" className={labelCls}>Referência bíblica</label>
          <input id="caderno-ref" className={inputCls} value={draft.referencia}
            placeholder="Ex.: Romanos 8:28"
            onChange={(e) => set({ referencia: e.target.value })} />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="caderno-pasta" className={labelCls}>Pasta</label>
          <input id="caderno-pasta" className={inputCls} value={draft.pasta}
            list="caderno-pastas" placeholder="Ex.: Cultos"
            onChange={(e) => set({ pasta: e.target.value })} />
          <datalist id="caderno-pastas">
            {pastas.map((p) => <option key={p} value={p} />)}
          </datalist>
        </div>
      </div>

      {draft.tipo === 'memorizacao' && (
        <div className="space-y-3">
          <div className="space-y-1.5">
            <label htmlFor="caderno-frente" className={labelCls}>Frente (referência ou pergunta)</label>
            <input id="caderno-frente" className={inputCls} value={draft.extra.frente ?? ''}
              onChange={(e) => setExtra('frente', e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="caderno-verso" className={labelCls}>Verso (o texto para decorar)</label>
            <textarea id="caderno-verso" className={inputCls} rows={3}
              value={draft.extra.verso ?? ''}
              onChange={(e) => setExtra('verso', e.target.value)} />
          </div>
          <button type="button" onClick={() => setVirado(!virado)}
            className="w-full rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-ivory)] px-4 py-6 text-center cursor-pointer">
            <span className="block text-xs text-[var(--dalet-ink-subtle)]">
              {virado ? 'Verso — toque para voltar' : 'Frente — toque para virar e conferir'}
            </span>
            <span className="mt-2 block text-base font-medium text-[var(--dalet-ink)]">
              {virado ? (draft.extra.verso || '—') : (draft.extra.frente || draft.referencia || '—')}
            </span>
          </button>
        </div>
      )}

      {(draft.tipo === 'palavra') && (
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="caderno-strong" className={labelCls}>Código Strong</label>
            <input id="caderno-strong" className={inputCls} value={draft.extra.strong ?? ''}
              placeholder="Ex.: H7225 ou G26"
              onChange={(e) => setExtra('strong', e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="caderno-original" className={labelCls}>Palavra no original</label>
            <input id="caderno-original" className={inputCls} value={draft.extra.original ?? ''}
              onChange={(e) => setExtra('original', e.target.value)} />
          </div>
        </div>
      )}

      {(draft.tipo === 'citacao' || draft.tipo === 'bibliografia') && (
        <div className="space-y-1.5">
          <label htmlFor="caderno-fonte" className={labelCls}>
            {draft.tipo === 'citacao' ? 'Fonte da citação (autor, obra, página)' : 'Referência completa (autor, título, editora, ano)'}
          </label>
          <input id="caderno-fonte" className={inputCls} value={draft.extra.fonte ?? ''}
            onChange={(e) => setExtra('fonte', e.target.value)} />
        </div>
      )}

      {draft.tipo === 'evento' && (
        <div className="space-y-1.5">
          <label htmlFor="caderno-data-evento" className={labelCls}>Data ou época (ex.: cerca de 1000 a.C.)</label>
          <input id="caderno-data-evento" className={inputCls} value={draft.extra.dataEvento ?? ''}
            onChange={(e) => setExtra('dataEvento', e.target.value)} />
        </div>
      )}

      {draft.tipo === 'oracao' && (
        <label className="flex items-center gap-2 text-sm text-[var(--dalet-ink)]">
          <input type="checkbox" checked={Boolean(draft.extra.respondidoEm)}
            onChange={(e) => setExtra('respondidoEm', e.target.checked ? new Date().toISOString() : '')} />
          Pedido respondido{draft.extra.respondidoEm
            ? ` em ${new Date(draft.extra.respondidoEm).toLocaleDateString('pt-BR')}` : ''}
        </label>
      )}

      <div className="space-y-1.5">
        <label htmlFor="caderno-corpo" className={labelCls}>
          {draft.tipo === 'culto' ? 'O que foi pregado e o que você guardou'
            : draft.tipo === 'gratidao' ? 'Pelo que você agradece'
            : 'Texto'}
        </label>
        <textarea id="caderno-corpo" className={inputCls} rows={8} value={draft.corpo}
          onChange={(e) => set({ corpo: e.target.value })} />
        <div className="flex flex-wrap gap-2">
          <DaletButton variant="subtle" size="sm" onClick={anotarPorVoz}>
            Anotar por voz
          </DaletButton>
          <DaletButton variant="subtle" size="sm" onClick={() => arquivoRef.current?.click()}>
            Anexar foto, imagem ou PDF
          </DaletButton>
          <input ref={arquivoRef} type="file" accept="image/*,application/pdf" className="hidden"
            aria-label="Anexar arquivo"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) anexar(f);
              e.target.value = '';
            }} />
        </div>
      </div>

      {draft.anexos.length > 0 && (
        <ul className="space-y-2">
          {draft.anexos.map((a, i) => (
            <li key={`${a.nome}-${i}`} className="flex items-center gap-3 text-sm">
              {a.tipo.startsWith('image/') ? (
                <img src={a.dados} alt={a.nome} className="h-14 w-14 rounded object-cover" />
              ) : (
                <span className="rounded border border-[var(--dalet-border)] px-2 py-1 text-xs">PDF</span>
              )}
              <a href={a.dados} download={a.nome} className="underline text-[var(--dalet-ink)]">
                {a.nome}
              </a>
              <button type="button" className="text-xs text-red-800 cursor-pointer"
                onClick={() => set({ anexos: draft.anexos.filter((_, j) => j !== i) })}>
                Remover
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="caderno-tags" className={labelCls}>
            Etiquetas (vírgula; árvore com barra: fé/promessas)
          </label>
          <input id="caderno-tags" className={inputCls} value={draft.tags.join(', ')}
            onChange={(e) => set({
              tags: e.target.value.split(',').map((t) => t.trim()).filter(Boolean),
            })} />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="caderno-lembrete" className={labelCls}>Lembrete (opcional)</label>
          <input id="caderno-lembrete" type="datetime-local" className={inputCls}
            value={(draft.extra.lembreteEm ?? '').slice(0, 16)}
            onChange={(e) => void definirLembrete(e.target.value)} />
        </div>
      </div>

      {modoEstudo && projetos.length > 0 && draft.tipo !== 'projeto' && (
        <div className="space-y-1.5">
          <label htmlFor="caderno-projeto" className={labelCls}>Projeto</label>
          <select id="caderno-projeto" className={inputCls} value={draft.projetoId ?? ''}
            onChange={(e) => set({ projetoId: e.target.value || null })}>
            <option value="">Sem projeto</option>
            {projetos.map((p) => <option key={p.id} value={p.id}>{p.titulo}</option>)}
          </select>
        </div>
      )}

      {modoEstudo && (
        <div className="space-y-2">
          <p className={labelCls}>Tarefas</p>
          <ul className="space-y-1">
            {draft.tarefas.map((t, i) => (
              <li key={i} className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={t.feita} aria-label={t.texto}
                  onChange={(e) => set({
                    tarefas: draft.tarefas.map((x, j) =>
                      j === i ? { ...x, feita: e.target.checked } : x),
                  })} />
                <span className={t.feita ? 'line-through text-[var(--dalet-ink-subtle)]' : ''}>
                  {t.texto}
                </span>
                <button type="button" className="text-xs text-red-800 cursor-pointer"
                  onClick={() => set({ tarefas: draft.tarefas.filter((_, j) => j !== i) })}>
                  Remover
                </button>
              </li>
            ))}
          </ul>
          <div className="flex gap-2">
            <input className={inputCls} value={novaTarefa} placeholder="Nova tarefa"
              aria-label="Nova tarefa" onChange={(e) => setNovaTarefa(e.target.value)} />
            <DaletButton variant="subtle" size="sm" onClick={() => {
              if (!novaTarefa.trim()) return;
              set({ tarefas: [...draft.tarefas, { texto: novaTarefa.trim(), feita: false }] });
              setNovaTarefa('');
            }}>Adicionar</DaletButton>
          </div>
        </div>
      )}

      {draft.tipo === 'quadro' && (
        <div className="space-y-2">
          <p className={labelCls}>Mapa mental (ideias ligadas em árvore)</p>
          <ul className="space-y-1 text-sm">
            {(() => {
              const linhas: { no: CadernoEntrada['nos'][number]; nivel: number }[] = [];
              const andar = (paiId: string | null, nivel: number) => {
                draft.nos.filter((n) => n.paiId === paiId).forEach((n) => {
                  linhas.push({ no: n, nivel });
                  andar(n.id, nivel + 1);
                });
              };
              andar(null, 0);
              return linhas.map(({ no, nivel }) => (
                <li key={no.id} style={{ paddingLeft: `${nivel * 20}px` }}
                  className="flex items-center gap-2">
                  <span>• {no.texto}</span>
                  <button type="button" className="text-xs text-red-800 cursor-pointer"
                    onClick={() => set({
                      nos: draft.nos.filter((n) => n.id !== no.id)
                        .map((n) => n.paiId === no.id ? { ...n, paiId: null } : n),
                    })}>
                    Remover
                  </button>
                </li>
              ));
            })()}
          </ul>
          <div className="flex flex-wrap gap-2">
            <input className={`${inputCls} flex-1 min-w-[160px]`} value={novoNo}
              placeholder="Nova ideia" aria-label="Nova ideia do quadro"
              onChange={(e) => setNovoNo(e.target.value)} />
            <select className="rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-ivory)] px-2 py-2 text-sm"
              value={noPai} aria-label="Ligar abaixo de"
              onChange={(e) => setNoPai(e.target.value)}>
              <option value="">Ideia principal</option>
              {draft.nos.map((n) => <option key={n.id} value={n.id}>Abaixo de: {n.texto}</option>)}
            </select>
            <DaletButton variant="subtle" size="sm" onClick={() => {
              if (!novoNo.trim()) return;
              set({ nos: [...draft.nos, { id: novoId('no'), texto: novoNo.trim(), paiId: noPai || null }] });
              setNovoNo('');
            }}>Adicionar</DaletButton>
          </div>
        </div>
      )}

      {modoEstudo && outras.length > 0 && (
        <div className="space-y-2">
          <p className={labelCls}>Ligações com outras anotações</p>
          <div className="flex flex-wrap gap-1.5">
            {outras.slice(0, 40).map((o) => {
              const ligada = draft.ligacoes.includes(o.id);
              return (
                <button key={o.id} type="button" aria-pressed={ligada}
                  onClick={() => set({
                    ligacoes: ligada
                      ? draft.ligacoes.filter((l) => l !== o.id)
                      : [...draft.ligacoes, o.id],
                  })}
                  className={`rounded-full border px-2.5 py-1 text-[11px] cursor-pointer ${
                    ligada
                      ? 'border-[var(--dalet-gold-600)] bg-[var(--dalet-ivory)] font-semibold'
                      : 'border-[var(--dalet-border)] text-[var(--dalet-ink-muted)]'
                  }`}>
                  {ligada ? '✓ ' : ''}{o.titulo}
                </button>
              );
            })}
          </div>
          {retro.length > 0 && (
            <p className="text-xs text-[var(--dalet-ink-muted)]">
              Ligado de volta por:{' '}
              {retro.map((r) => (
                <button key={r.id} type="button" className="underline cursor-pointer mr-2"
                  onClick={() => onAbrirEntrada(r.id)}>
                  {r.titulo}
                </button>
              ))}
            </p>
          )}
        </div>
      )}

      {draft.versoes.length > 0 && (
        <details className="text-sm">
          <summary className="cursor-pointer text-[var(--dalet-ink-muted)]">
            Histórico de versões ({draft.versoes.length})
          </summary>
          <ul className="mt-2 space-y-2">
            {draft.versoes.map((v, i) => (
              <li key={i} className="rounded border border-[var(--dalet-border)] p-3">
                <p className="text-xs text-[var(--dalet-ink-subtle)]">
                  {new Date(v.em).toLocaleString('pt-BR')} · {v.titulo}
                </p>
                <p className="mt-1 whitespace-pre-wrap text-[var(--dalet-ink)]">
                  {v.corpo.slice(0, 400)}
                </p>
                <button type="button" className="mt-1 text-xs underline cursor-pointer"
                  onClick={() => set({ titulo: v.titulo, corpo: v.corpo })}>
                  Restaurar esta versão no editor
                </button>
              </li>
            ))}
          </ul>
        </details>
      )}

      {aviso && <p role="status" className="text-sm text-[var(--dalet-ink-muted)]">{aviso}</p>}

      <div className="flex flex-wrap gap-2 pt-1">
        <DaletButton variant="primary" onClick={salvar}>Salvar no caderno</DaletButton>
        <DaletButton variant="ghost" onClick={onCancelar}>Cancelar</DaletButton>
        <DaletButton variant="subtle" size="sm"
          onClick={() => void compartilharComoImagem(draft).then(setAviso)}>
          Compartilhar como imagem
        </DaletButton>
        <DaletButton variant="subtle" size="sm" onClick={() => imprimirEntrada(draft)}>
          Imprimir / PDF
        </DaletButton>
        <DaletButton variant="subtle" size="sm" onClick={() =>
          baixarArquivo(`${draft.titulo || 'caderno'}.md`, entradaParaMarkdown(draft), 'text/markdown')}>
          Exportar texto
        </DaletButton>
        {modoEstudo && (
          <DaletButton variant="subtle" size="sm" onClick={() =>
            baixarArquivo(
              `${draft.titulo || 'caderno'}.doc`,
              `<html xmlns:o="urn:schemas-microsoft-com:office:office"><head><meta charset="utf-8"></head><body><pre>${entradaParaMarkdown(draft).replace(/</g, '&lt;')}</pre></body></html>`,
              'application/msword',
            )}>
            Exportar Word
          </DaletButton>
        )}
      </div>
    </section>
  );
}
