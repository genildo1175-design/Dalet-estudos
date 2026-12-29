/**
 * Editor do Caderno de Anotações (17 dez 2026): um editor só para
 * todos os tipos da base única — anotação, devocional, oração,
 * culto, gratidão, memorização, projeto, esboço, modelo, ficha de
 * palavra, citação, bibliografia, evento e quadro. É o MESMO
 * editor no Caderno, no lápis do versículo, na faixa do capítulo
 * e no painel do Workspace: a anotação é uma só.
 *
 * Modo Simples: editor enxuto — título, referência, texto
 * formatado e salvar na frente; pasta, etiquetas, lembrete,
 * anexo e exportações ficam em "Mais opções". Modo Estudo: o
 * avançado de professor aberto — projeto, modelos e esboço,
 * ficha Strong, ligações, quadro, linha do tempo, citação e
 * bibliografia, tarefas, tabelas, desenho, lugares do Atlas,
 * anexos, histórico, IA com selo e exportações com slides.
 * Formatação completa nos dois modos (barra em
 * CadernoTextoEditor.tsx), guardada em blocos na mesma base.
 *
 * O modo NÃO vem por prop de cada superfície (correção de 17 dez
 * 2026: no Simples o editor abriu como Estudo): o editor lê o modo
 * do aplicativo direto da fonte única (`useModoApp`), então
 * versículo, faixa do capítulo e painel do Workspace abrem sempre
 * no modo certo — Simples enxuto, Estudo avançado, sem inverso.
 * Única exceção (lote 3 da Minha Biblioteca, 20 dez 2026): a tela
 * de Anotações passa `completo` conforme o nível que o usuário
 * escolheu e que persiste (Básico enxuto; Estudante/Professor
 * completo). Sem a prop, vale o modo do aplicativo. Salvar/cancelar no topo e ao fim da rolagem,
 * sem barra fixa na frente da área de escrever (print de
 * Genildo em 18 dez 2026: o rodapé fixo tapava a anotação).
 */
import { useRef, useState } from 'react';
import { parseBibleReference } from '../../core/bibleReference';
import { useModoApp } from '../../core/modoApp';
import {
  CADERNO_DESENHOS_MAX,
  CADERNO_LUGARES_MAX,
  CADERNO_MODELOS,
  CADERNO_TABELAS_MAX,
  CADERNO_TIPO_LABELS,
  blocosDaEntrada,
  blocosDoTextoPuro,
  blocosParaHtml,
  desenhoCabe,
  entradaParaMarkdown,
  novaTabela,
  novoId,
  rotuloModelo,
  tabelaAdicionarColuna,
  tabelaAdicionarLinha,
  tabelaDefinirCelula,
  tabelaRemoverColuna,
  tabelaRemoverLinha,
  textoPuroDosBlocos,
  type CadernoBloco,
  type CadernoEntrada,
  type CadernoLugarOpcao,
  type CadernoTabela,
} from '../../core/cadernoBase';
import { exportarSlidesPptx } from '../../core/cadernoSlides';
import { DaletButton } from '../../ui';
import { CadernoTextoEditor } from './CadernoTextoEditor';
import { CadernoLugaresLista } from './CadernoTextoFormatado';

const inputCls =
  'w-full min-w-0 rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-ivory)] px-3 py-2 text-sm text-[var(--dalet-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]';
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

const escaparHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/**
 * HTML de papel da entrada (Word e imprimir/PDF): a formatação
 * acompanha — título, citação, listas, alinhamento, tamanho, cor
 * da fonte e marca-texto — junto de tabelas, lugares e desenhos.
 */
export function entradaParaHtml(e: CadernoEntrada): string {
  const tabelas = e.tabelas.map((t) =>
    (t.titulo ? `<p><strong>${escaparHtml(t.titulo)}</strong></p>` : '') +
    '<table border="1" cellspacing="0" cellpadding="6" style="border-collapse:collapse;width:100%">' +
    t.linhas.map((linha, i) =>
      '<tr>' + linha.map((celula) =>
        i === 0
          ? `<th style="text-align:left;background:#f4ebd0">${escaparHtml(celula)}</th>`
          : `<td>${escaparHtml(celula)}</td>`).join('') + '</tr>').join('') +
    '</table>').join('\n');
  const lugares = e.lugares.length
    ? '<h3>Lugares do Atlas</h3><ul>' + e.lugares.map((l) =>
        `<li>${escaparHtml(l.nome)}${l.nomeModerno ? ` — hoje: ${escaparHtml(l.nomeModerno)}` : ''}</li>`).join('') + '</ul>'
    : '';
  const desenhos = e.desenhos
    .map((d, i) => `<p><img alt="Desenho ${i + 1}" src="${d.dados}" style="max-width:100%"></p>`)
    .join('');
  const citacao = e.extra.versiculoTexto
    ? `<blockquote style="border-left:4px solid #a6843e;padding-left:12px;font-style:italic">` +
      `${escaparHtml(e.extra.versiculoTexto)}` +
      (e.referencia ? `<br>— ${escaparHtml(e.referencia)}` : '') + '</blockquote>'
    : '';
  const memoria = e.tipo === 'memorizacao'
    ? `<p><strong>Frente:</strong> ${escaparHtml(e.extra.frente ?? '')}</p>` +
      `<p><strong>Verso:</strong> ${escaparHtml(e.extra.verso ?? '')}</p>`
    : '';
  return `<h1>${escaparHtml(e.titulo)}</h1>` +
    (e.referencia ? `<p style="color:#8a6d1f;font-style:italic">${escaparHtml(e.referencia)}</p>` : '') +
    citacao + memoria + blocosParaHtml(blocosDaEntrada(e)) +
    tabelas + lugares + desenhos + '<p>Dalet Estudos</p>';
}

/** Imprimir / salvar em PDF pela impressão do aparelho (S14/E15). */
export function imprimirEntrada(e: CadernoEntrada) {
  const janela = window.open('', '_blank');
  if (!janela) return;
  janela.document.write(
    `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">` +
    `<title>${escaparHtml(e.titulo)}</title><style>body{font-family:Georgia,serif;` +
    `max-width:720px;margin:40px auto;padding:0 20px;color:#222;line-height:1.6}` +
    `h1{font-size:26px}table{margin:12px 0}</style></head><body>` +
    entradaParaHtml(e) + '</body></html>',
  );
  janela.document.close();
  janela.focus();
  janela.print();
}

/** Paleta do desenho: cores da cara do aplicativo. */
const CORES_DESENHO = [
  { nome: 'Verde oliva', valor: '#465A3B' },
  { nome: 'Dourado', valor: '#A6843E' },
  { nome: 'Tinta', valor: '#1C2119' },
  { nome: 'Vinho', valor: '#7A2434' },
  { nome: 'Azul petróleo', valor: '#2F5D62' },
  { nome: 'Roxo', valor: '#6D3BB3' },
];

/**
 * Desenho livre (Modo Estudo): dedo ou mouse sobre a tela de
 * desenho, cores da paleta, borracha, desfazer e limpar. A largura
 * exibida é limitada pela altura da tela (75dvh; a proporção
 * 900×540 mantém a altura em até 45% da tela), sem distorcer o
 * traço nem criar rolagem horizontal. Guardar
 * gera imagem leve (JPEG sobre o fundo marfim); o limite é do
 * pai, que recusa avisando quando não cabe.
 */
function DesenhoLivre({ onGuardar }: {
  onGuardar: (dados: string) => 'guardado' | 'grande' | 'recusado';
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const desenhandoRef = useRef(false);
  const ultimoRef = useRef<{ x: number; y: number } | null>(null);
  const historicoRef = useRef<string[]>([]);
  const [cor, setCor] = useState(CORES_DESENHO[0].valor);
  const [borracha, setBorracha] = useState(false);
  const [grossura, setGrossura] = useState(5);
  const [avisoLocal, setAvisoLocal] = useState<string | null>(null);

  function contexto() {
    return canvasRef.current?.getContext('2d') ?? null;
  }
  function guardarSnapshot() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    historicoRef.current = [...historicoRef.current.slice(-14), canvas.toDataURL('image/png')];
  }
  function ponto(ev: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current!;
    const caixa = canvas.getBoundingClientRect();
    return {
      x: ((ev.clientX - caixa.left) / caixa.width) * canvas.width,
      y: ((ev.clientY - caixa.top) / caixa.height) * canvas.height,
    };
  }
  function tracar(de: { x: number; y: number }, para: { x: number; y: number }) {
    const ctx = contexto();
    if (!ctx) return;
    ctx.globalCompositeOperation = borracha ? 'destination-out' : 'source-over';
    ctx.strokeStyle = cor;
    ctx.lineWidth = borracha ? grossura * 4 : grossura;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(de.x, de.y);
    ctx.lineTo(para.x, para.y);
    ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
  }
  function desfazer() {
    const anterior = historicoRef.current.pop();
    const ctx = contexto();
    const canvas = canvasRef.current;
    if (!ctx || !canvas) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!anterior) return;
    const img = new Image();
    img.onload = () => ctx.drawImage(img, 0, 0);
    img.src = anterior;
  }
  function limpar() {
    const ctx = contexto();
    const canvas = canvasRef.current;
    if (!ctx || !canvas) return;
    guardarSnapshot();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  function guardar() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // Imagem leve: fundo marfim + JPEG; se ainda ficar grande,
    // tenta menor antes de recusar.
    for (const [largura, qualidade] of [[900, 0.85], [600, 0.8]] as const) {
      const saida = document.createElement('canvas');
      saida.width = largura;
      saida.height = Math.round((largura * canvas.height) / canvas.width);
      const ctx = saida.getContext('2d');
      if (!ctx) break;
      ctx.fillStyle = '#F5F5F0';
      ctx.fillRect(0, 0, saida.width, saida.height);
      ctx.drawImage(canvas, 0, 0, saida.width, saida.height);
      const resultado = onGuardar(saida.toDataURL('image/jpeg', qualidade));
      if (resultado === 'guardado') {
        limpar();
        historicoRef.current = [];
        setAvisoLocal(null);
        return;
      }
      if (resultado === 'recusado') {
        // Recusa já avisada pelo pai; o traço fica na tela.
        setAvisoLocal(null);
        return;
      }
    }
    setAvisoLocal(
      'Este desenho ficou grande demais para guardar leve neste aparelho ' +
      '(limite de cerca de 260 KB por desenho). Apague um desenho guardado ' +
      'ou desenhe com menos traços e tente de novo. Nada foi gravado.',
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2" aria-label="Cores do desenho">
        {CORES_DESENHO.map((c) => (
          <button key={c.valor} type="button" aria-label={`Cor ${c.nome}`}
            aria-pressed={!borracha && cor === c.valor}
            onClick={() => { setCor(c.valor); setBorracha(false); }}
            className={`h-9 w-9 rounded-full border-2 cursor-pointer ${
              !borracha && cor === c.valor
                ? 'border-[var(--dalet-gold-600)]'
                : 'border-[var(--dalet-border)]'
            }`}
            style={{ backgroundColor: c.valor }} />
        ))}
        <button type="button" aria-pressed={borracha}
          onClick={() => setBorracha(!borracha)}
          className={`rounded-full border px-3 py-1.5 text-sm cursor-pointer ${
            borracha
              ? 'border-[var(--dalet-gold-600)] bg-[var(--dalet-ivory)] font-semibold'
              : 'border-[var(--dalet-border)]'
          }`}>
          Borracha
        </button>
        <label className="flex items-center gap-1.5 text-sm text-[var(--dalet-ink-muted)]">
          Traço
          <input type="range" min={2} max={14} value={grossura}
            aria-label="Grossura do traço"
            onChange={(e) => setGrossura(Number(e.target.value))} />
        </label>
      </div>
      <canvas ref={canvasRef} width={900} height={540}
        aria-label="Tela de desenho livre: desenhe com o dedo ou o mouse"
        style={{ width: 'min(100%, 75dvh)' }}
        className="block max-w-full h-auto touch-none rounded-lg border border-[var(--dalet-border-strong)] bg-[#F5F5F0] cursor-crosshair"
        onPointerDown={(ev) => {
          ev.preventDefault();
          canvasRef.current?.setPointerCapture(ev.pointerId);
          guardarSnapshot();
          desenhandoRef.current = true;
          const p = ponto(ev);
          ultimoRef.current = p;
          tracar(p, p);
        }}
        onPointerMove={(ev) => {
          if (!desenhandoRef.current || !ultimoRef.current) return;
          const p = ponto(ev);
          tracar(ultimoRef.current, p);
          ultimoRef.current = p;
        }}
        onPointerUp={() => { desenhandoRef.current = false; ultimoRef.current = null; }}
        onPointerCancel={() => { desenhandoRef.current = false; ultimoRef.current = null; }}
      />
      <div className="flex flex-wrap gap-2">
        <DaletButton variant="subtle" size="sm" onClick={guardar}>
          Guardar desenho na anotação
        </DaletButton>
        <DaletButton variant="ghost" size="sm" onClick={desfazer}>Desfazer</DaletButton>
        <DaletButton variant="ghost" size="sm" onClick={limpar}>Limpar tela</DaletButton>
      </div>
      {avisoLocal && <p role="status" className="text-sm text-[var(--dalet-ink-muted)]">{avisoLocal}</p>}
    </div>
  );
}

interface Props {
  entrada: CadernoEntrada;
  projetos: CadernoEntrada[];
  outras: CadernoEntrada[];
  pastas: string[];
  etiquetas: string[];
  /**
   * Preenche a altura da folha que envolve o editor (versículo):
   * o meio rola dentro da folha. Fora da folha, o editor cresce
   * com o conteúdo e a página rola — nada fixo na frente.
   */
  preencherAltura?: boolean;
  /**
   * Só a tela de Anotações passa: nível Básico = enxuto,
   * Estudante/Professor = completo. Ausente = modo do aplicativo.
   */
  completo?: boolean;
  onSalvar: (e: CadernoEntrada) => void;
  onCancelar: () => void;
  onAbrirEntrada: (id: string) => void;
  /** Lugares do Atlas para inserir (só baixa ao buscar). */
  carregarLugares?: () => Promise<CadernoLugarOpcao[]>;
  /** Abre o Atlas no lugar do cartão. */
  onAbrirLugar?: (id: string) => void;
  /** Cria projeto novo e devolve o id (Estudo). */
  onCriarProjeto?: (titulo: string) => string | null;
  /** Abre a tela do Caderno (busca avançada, estatísticas…). */
  onAbrirCaderno?: () => void;
}

export default function CadernoEditor({
  entrada, projetos, outras, pastas, etiquetas, preencherAltura = false,
  completo,
  onSalvar, onCancelar, onAbrirEntrada,
  carregarLugares, onAbrirLugar, onCriarProjeto, onAbrirCaderno,
}: Props) {
  // Modo certo em toda superfície, da fonte única do aplicativo.
  const { modo } = useModoApp();
  const modoEstudo = completo ?? modo === 'estudo';
  const rotuloEditor =
    completo !== undefined
      ? completo
        ? 'Editor completo'
        : 'Editor enxuto'
      : modoEstudo
        ? 'Modo Estudo'
        : 'Modo Simples';
  const [draft, setDraft] = useState<CadernoEntrada>(entrada);
  const [aviso, setAviso] = useState<string | null>(null);
  const [novaTarefa, setNovaTarefa] = useState('');
  const [novoNo, setNovoNo] = useState('');
  const [noPai, setNoPai] = useState<string>('');
  const [virado, setVirado] = useState(false);
  const arquivoRef = useRef<HTMLInputElement>(null);
  const [sugestaoIa, setSugestaoIa] = useState<{
    acao: string; texto: string; observacao: string; selo: string;
  } | null>(null);
  const [iaCarregando, setIaCarregando] = useState(false);
  // Texto vindo de fora (voz, IA aceita, modelo, restaurar versão)
  // redesenha a área formatada; digitar não.
  const [resetTexto, setResetTexto] = useState(0);
  const [buscaLugar, setBuscaLugar] = useState('');
  const [lugaresOpcoes, setLugaresOpcoes] =
    useState<CadernoLugarOpcao[] | null>(null);
  const [lugaresCarregando, setLugaresCarregando] = useState(false);
  const [novoProjeto, setNovoProjeto] = useState('');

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
      corpo: draft.corpoFormatado.length > 0
        ? textoPuroDosBlocos(draft.corpoFormatado) : draft.corpo,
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
        setDraft((d) => {
          const blocos = [
            ...blocosDaEntrada(d),
            { tipo: 'paragrafo' as const, alinhamento: 'esquerda' as const,
              trechos: [{ texto: textoFalado }] },
          ];
          return {
            ...d,
            corpoFormatado: blocos,
            corpo: textoPuroDosBlocos(blocos),
          };
        });
        setResetTexto((n) => n + 1);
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

  async function pedirIa(acao: 'resumir' | 'organizar') {
    if (!draft.corpo.trim()) {
      setAviso('Escreva o texto da anotação primeiro; a IA resume ou organiza o que você escreveu.');
      return;
    }
    setIaCarregando(true);
    setSugestaoIa(null);
    try {
      const resposta = await fetch('/api/caderno/ia', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          acao,
          titulo: draft.titulo,
          referencia: draft.referencia,
          texto: draft.corpo.slice(0, 8000),
        }),
      });
      const dados = await resposta.json().catch(() => null) as
        { sugestao?: string; observacao?: string; seal?: string; error?: string } | null;
      if (!resposta.ok || !dados?.sugestao) {
        setAviso(dados?.error ??
          'A IA não respondeu agora. Seu texto continua intacto; tente de novo em instantes.');
        return;
      }
      setSugestaoIa({
        acao: acao === 'resumir' ? 'Resumo' : 'Texto organizado',
        texto: dados.sugestao,
        observacao: dados.observacao ?? '',
        selo: dados.seal ?? 'Sugestão gerada por IA · não revisada — confira antes de usar',
      });
    } catch {
      setAviso('Sem conexão com a IA agora. Seu texto continua intacto.');
    } finally {
      setIaCarregando(false);
    }
  }

  function exportarSlides() {
    const filhas = draft.tipo === 'projeto'
      ? outras.filter((o) => o.projetoId === draft.id)
      : [];
    const bytes = exportarSlidesPptx(draft, filhas);
    baixarArquivo(
      `${draft.titulo || 'apresentacao'}.pptx`,
      bytes as BlobPart,
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    );
    setAviso(
      'Slides baixados em .pptx (abre no PowerPoint, no Google Slides e no ' +
      'LibreOffice Impress): capa, uma seção por bloco do texto, tabelas e ' +
      'desenhos. Apresentação simples de texto, sem animação — enfeite no ' +
      'programa de slides, se quiser.',
    );
  }

  function mudarTabela(id: string, nova: CadernoTabela) {
    set({ tabelas: draft.tabelas.map((t) => (t.id === id ? nova : t)) });
  }

  const retro = outras.filter((o) => o.ligacoes.includes(draft.id));

  function aplicarModelo(nome: string) {
    const modelo = CADERNO_MODELOS[nome];
    if (!modelo) return;
    const blocos: CadernoBloco[] = [
      ...blocosDaEntrada(draft),
      { tipo: 'subtitulo', alinhamento: 'esquerda',
        trechos: [{ texto: modelo.titulo }] },
      ...blocosDoTextoPuro(modelo.corpo),
    ];
    set({ corpoFormatado: blocos, corpo: textoPuroDosBlocos(blocos) });
    setResetTexto((n) => n + 1);
    setAviso(`Modelo de ${rotuloModelo(nome)} acrescentado ao fim do texto. Apague o que não usar.`);
  }

  async function buscarLugares() {
    if (!carregarLugares) return;
    setLugaresCarregando(true);
    try {
      setLugaresOpcoes(await carregarLugares());
    } catch {
      setAviso('Não foi possível carregar os lugares do Atlas agora. A anotação continua intacta.');
    } finally {
      setLugaresCarregando(false);
    }
  }

  const normalizar = (t: string) =>
    t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const lugaresSugeridos = (lugaresOpcoes ?? []).filter((l) =>
    draft.bookId && draft.chapter &&
    l.referencias.some((r) => r.bookId === draft.bookId &&
      r.chapter === draft.chapter &&
      (draft.verse === null || r.verse === draft.verse)));
  const lugaresFiltrados = (lugaresOpcoes ?? [])
    .filter((l) => !draft.lugares.some((x) => x.id === l.id))
    .filter((l) => {
      const termo = normalizar(buscaLugar.trim());
      if (!termo) return lugaresSugeridos.some((x) => x.id === l.id);
      return normalizar(`${l.nome} ${l.nomeModerno ?? ''} ${l.tipo}`)
        .includes(termo);
    })
    .slice(0, 12);

  function inserirLugar(opcao: CadernoLugarOpcao) {
    if (draft.lugares.length >= CADERNO_LUGARES_MAX) {
      setAviso(`Limite de ${CADERNO_LUGARES_MAX} lugares por anotação. Remova um cartão para inserir outro.`);
      return;
    }
    const { referencias: _refs, ...lugar } = opcao;
    set({ lugares: [...draft.lugares, lugar] });
    setAviso(`${opcao.nome} ligado à anotação. Salve o caderno para manter neste aparelho.`);
  }

  const acoesSalvar = (
    <div className="flex flex-wrap gap-2">
      <DaletButton variant="primary" onClick={salvar}>Salvar no caderno</DaletButton>
      <DaletButton variant="ghost" onClick={onCancelar}>Cancelar</DaletButton>
    </div>
  );

  return (
    <section
      aria-label={`Editar ${CADERNO_TIPO_LABELS[draft.tipo]} · ${rotuloEditor}`}
      onFocusCapture={(e) => {
        const alvo = e.target as HTMLElement;
        if (alvo.matches('input, textarea, select, [contenteditable="true"]')) {
          window.setTimeout(() => alvo.scrollIntoView({ block: 'center', behavior: 'smooth' }), 250);
        }
      }}
      className={`flex min-h-0 w-full min-w-0 max-w-full flex-col overflow-hidden rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] ${
        preencherAltura ? 'flex-1' : ''
      }`}
    >
      <div className={`min-w-0 space-y-4 overflow-x-hidden p-4 pb-10 sm:p-5 sm:pb-10 ${
        preencherAltura ? 'min-h-0 flex-1 overflow-y-auto overscroll-contain' : ''
      }`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-dalet-display text-xl font-semibold text-[var(--dalet-olive-950)]">
          {`${CADERNO_TIPO_LABELS[draft.tipo]}${draft.extra.modelo ? ` · ${rotuloModelo(draft.extra.modelo)}` : ''}`}
          <span className="ml-2 align-middle text-xs font-medium text-[var(--dalet-ink-muted)]">
            {rotuloEditor}
          </span>
        </h3>
        {modoEstudo && (
        <label className="flex items-center gap-2 text-sm text-[var(--dalet-ink-muted)]">
          <input
            type="checkbox"
            checked={draft.fixado}
            onChange={(e) => set({ fixado: e.target.checked })}
          />
          Fixar no topo
        </label>
        )}
      </div>

      {acoesSalvar}
      {aviso && <p role="status" className="text-sm text-[var(--dalet-ink-muted)]">{aviso}</p>}

      <div className="space-y-1.5">
        <label htmlFor="caderno-titulo" className={labelCls}>Título</label>
        <input id="caderno-titulo" className={inputCls} value={draft.titulo}
          onChange={(e) => set({ titulo: e.target.value })} />
      </div>

      {draft.extra.versiculoTexto && (
        <blockquote className="rounded-lg border-l-4 border-[var(--dalet-gold-600)] bg-[var(--dalet-ivory)] px-4 py-3">
          <p className="text-[15px] italic leading-relaxed text-[var(--dalet-ink)]">
            “{draft.extra.versiculoTexto}”
          </p>
          <cite className="mt-1 block text-xs not-italic text-[var(--dalet-ink-muted)]">
            {draft.referencia}
            {draft.extra.traducao ? ` · ${draft.extra.traducao}` : ''}
          </cite>
        </blockquote>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="caderno-ref" className={labelCls}>Referência bíblica</label>
          <input id="caderno-ref" className={inputCls} value={draft.referencia}
            placeholder="Ex.: Romanos 8:28"
            onChange={(e) => set({ referencia: e.target.value })} />
        </div>
        {modoEstudo && (
        <div className="space-y-1.5">
          <label htmlFor="caderno-pasta" className={labelCls}>Pasta</label>
          <input id="caderno-pasta" className={inputCls} value={draft.pasta}
            list="caderno-pastas" placeholder="Ex.: Cultos"
            onChange={(e) => set({ pasta: e.target.value })} />
          <datalist id="caderno-pastas">
            {pastas.map((p) => <option key={p} value={p} />)}
          </datalist>
        </div>
        )}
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

      {modoEstudo && draft.tipo === 'palavra' && (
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

      {modoEstudo && (draft.tipo === 'citacao' || draft.tipo === 'bibliografia') && (
        <div className="space-y-1.5">
          <label htmlFor="caderno-fonte" className={labelCls}>
            {draft.tipo === 'citacao' ? 'Fonte da citação (autor, obra, página)' : 'Referência completa (autor, título, editora, ano)'}
          </label>
          <input id="caderno-fonte" className={inputCls} value={draft.extra.fonte ?? ''}
            onChange={(e) => setExtra('fonte', e.target.value)} />
        </div>
      )}

      {modoEstudo && draft.tipo === 'evento' && (
        <div className="space-y-1.5">
          <label htmlFor="caderno-data-evento" className={labelCls}>Data ou época (ex.: cerca de 1000 a.C.)</label>
          <input id="caderno-data-evento" className={inputCls} value={draft.extra.dataEvento ?? ''}
            onChange={(e) => setExtra('dataEvento', e.target.value)} />
        </div>
      )}

      {(draft.tipo === 'oracao' || draft.tipo === 'testemunho') && (
        <label className="flex items-center gap-2 text-sm text-[var(--dalet-ink)]">
          <input type="checkbox" checked={Boolean(draft.extra.respondidoEm)}
            onChange={(e) => setExtra('respondidoEm', e.target.checked ? new Date().toISOString() : '')} />
          {draft.tipo === 'testemunho' ? 'Oração respondida' : 'Pedido respondido'}{draft.extra.respondidoEm
            ? ` em ${new Date(draft.extra.respondidoEm).toLocaleDateString('pt-BR')}` : ''}
        </label>
      )}

      <div className="space-y-1.5">
        <p className={labelCls}>
          {draft.tipo === 'culto' ? 'O que foi pregado e o que você guardou'
            : draft.tipo === 'gratidao' ? 'Pelo que você agradece'
            : 'Texto'}
        </p>
        <CadernoTextoEditor
          blocosIniciais={blocosDaEntrada(draft)}
          chaveReset={`${draft.id}:${resetTexto}`}
          modoEstudo={modoEstudo}
          rotulo="Texto da anotação"
          onChange={(blocos) => set({
            corpoFormatado: blocos,
            corpo: textoPuroDosBlocos(blocos),
          })}
          onAviso={setAviso}
        />
        <div className="flex flex-wrap gap-2">
          <DaletButton variant="subtle" size="sm" onClick={anotarPorVoz}>
            Anotar por voz
          </DaletButton>
          {modoEstudo && (
          <DaletButton variant="subtle" size="sm" onClick={() => arquivoRef.current?.click()}>
            Anexar foto, imagem ou PDF
          </DaletButton>
          )}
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
            <li key={`${a.nome}-${i}`} className="flex min-w-0 flex-col items-stretch gap-2 text-sm">
              {a.tipo.startsWith('image/') ? (
                <img src={a.dados} alt={a.nome} className="block max-h-64 w-full min-w-0 max-w-full rounded-lg object-contain" />
              ) : (
                <span className="self-start rounded border border-[var(--dalet-border)] px-2 py-1 text-xs">PDF</span>
              )}
              <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
                <a href={a.dados} download={a.nome} className="min-w-0 break-all underline text-[var(--dalet-ink)]">
                  {a.nome}
                </a>
                <button type="button" className="shrink-0 text-xs text-red-800 cursor-pointer"
                  onClick={() => set({ anexos: draft.anexos.filter((_, j) => j !== i) })}>
                  Remover
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {modoEstudo && (
        <div className="space-y-3 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-ivory)] p-4">
          <p className={labelCls}>Mapas e lugares do Atlas</p>
          <p className="text-xs leading-relaxed text-[var(--dalet-ink-subtle)]">
            Ligue um lugar da Bíblia a esta anotação: o cartão guarda o
            nome e o ponto e abre o Atlas naquele lugar. O mapa em si
            continua no Atlas — aqui não se copia imagem de mapa.
          </p>
          <CadernoLugaresLista
            lugares={draft.lugares}
            onAbrir={onAbrirLugar}
            onRemover={(id) => set({
              lugares: draft.lugares.filter((l) => l.id !== id),
            })}
          />
          {carregarLugares && lugaresOpcoes === null && (
            <DaletButton variant="subtle" size="sm" disabled={lugaresCarregando}
              onClick={() => void buscarLugares()}>
              {lugaresCarregando ? 'Carregando lugares…' : 'Inserir lugar do Atlas'}
            </DaletButton>
          )}
          {lugaresOpcoes !== null && (
            <div className="space-y-2">
              <input className={inputCls} value={buscaLugar}
                placeholder="Buscar lugar (ex.: Jerusalém, Belém, Monte Carmelo)"
                aria-label="Buscar lugar do Atlas"
                onChange={(e) => setBuscaLugar(e.target.value)} />
              {!buscaLugar.trim() && lugaresSugeridos.length > 0 && (
                <p className="text-xs text-[var(--dalet-ink-muted)]">
                  Lugares ligados a {draft.referencia || 'esta referência'} no Atlas:
                </p>
              )}
              {!buscaLugar.trim() && lugaresSugeridos.length === 0 && (
                <p className="text-xs text-[var(--dalet-ink-muted)]">
                  Nenhum lugar do Atlas ligado a esta referência.
                  Busque pelo nome para inserir outro lugar.
                </p>
              )}
              <div className="flex flex-wrap gap-1.5">
                {lugaresFiltrados.map((opcao) => (
                  <button key={opcao.id} type="button"
                    onClick={() => inserirLugar(opcao)}
                    className="min-h-[40px] rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3 py-1.5 text-sm cursor-pointer touch-manipulation">
                    + {opcao.nome}
                    {opcao.nomeModerno ? ` · ${opcao.nomeModerno}` : ''}
                  </button>
                ))}
              </div>
              {buscaLugar.trim() && lugaresFiltrados.length === 0 && (
                <p className="text-xs text-[var(--dalet-ink-muted)]">
                  Nenhum lugar com esse nome no Atlas.
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {modoEstudo && (
        <div className="space-y-3">
          <p className={labelCls}>Modelos e esboço (acrescenta ao fim do texto)</p>
          <div className="flex flex-wrap gap-1.5">
            {['esboco', 'sermao', 'aula', 'celula', 'artigo'].map((nome) => (
              <DaletButton key={nome} variant="ghost" size="sm"
                onClick={() => aplicarModelo(nome)}>
                {`+ ${rotuloModelo(nome)}`}
              </DaletButton>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {draft.tipo !== 'palavra' && (
              <>
                <div className="space-y-1.5">
                  <label htmlFor="caderno-strong-estudo" className={labelCls}>
                    Ficha de palavra — código Strong
                  </label>
                  <input id="caderno-strong-estudo" className={inputCls}
                    value={draft.extra.strong ?? ''} placeholder="Ex.: H7225 ou G26"
                    onChange={(e) => setExtra('strong', e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="caderno-original-estudo" className={labelCls}>
                    Palavra no original
                  </label>
                  <input id="caderno-original-estudo" className={inputCls}
                    value={draft.extra.original ?? ''}
                    onChange={(e) => setExtra('original', e.target.value)} />
                </div>
              </>
            )}
            {draft.tipo !== 'citacao' && draft.tipo !== 'bibliografia' && (
              <div className="space-y-1.5">
                <label htmlFor="caderno-fonte-estudo" className={labelCls}>
                  Citação / bibliografia (autor, obra, página)
                </label>
                <input id="caderno-fonte-estudo" className={inputCls}
                  value={draft.extra.fonte ?? ''}
                  onChange={(e) => setExtra('fonte', e.target.value)} />
              </div>
            )}
            {draft.tipo !== 'evento' && (
              <div className="space-y-1.5">
                <label htmlFor="caderno-data-estudo" className={labelCls}>
                  Linha do tempo — data ou época
                </label>
                <input id="caderno-data-estudo" className={inputCls}
                  value={draft.extra.dataEvento ?? ''}
                  placeholder="Ex.: cerca de 1000 a.C."
                  onChange={(e) => setExtra('dataEvento', e.target.value)} />
              </div>
            )}
          </div>
        </div>
      )}

      {modoEstudo && (
        <div className="space-y-2 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-ivory)] p-4">
          <p className={labelCls}>IA para resumir ou organizar</p>
          <p className="text-xs font-semibold text-[var(--dalet-gold-700)]">
            Sugestão gerada por IA · não revisada — confira antes de usar.
          </p>
          <p className="text-xs leading-relaxed text-[var(--dalet-ink-subtle)]">
            Só quando você toca no botão, o texto desta anotação é enviado
            para a IA do Dalet (a mesma do Assistente). Ela devolve uma
            sugestão para você aceitar ou recusar — nunca muda seu texto sozinha.
          </p>
          <div className="flex flex-wrap gap-2">
            <DaletButton variant="subtle" size="sm" disabled={iaCarregando}
              onClick={() => void pedirIa('resumir')}>
              {iaCarregando ? 'A IA está trabalhando…' : 'IA: resumir meu texto'}
            </DaletButton>
            <DaletButton variant="subtle" size="sm" disabled={iaCarregando}
              onClick={() => void pedirIa('organizar')}>
              IA: organizar em tópicos
            </DaletButton>
          </div>
          {sugestaoIa && (
            <div className="space-y-2 rounded-md border border-[var(--dalet-gold-600)] bg-[var(--dalet-surface)] p-3">
              <p className="text-xs font-semibold text-[var(--dalet-gold-700)]">
                {sugestaoIa.selo}
              </p>
              <p className="text-sm font-medium text-[var(--dalet-ink)]">{sugestaoIa.acao}</p>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--dalet-ink)]">
                {sugestaoIa.texto}
              </p>
              {sugestaoIa.observacao && (
                <p className="text-xs text-[var(--dalet-ink-muted)]">{sugestaoIa.observacao}</p>
              )}
              <div className="flex flex-wrap gap-2">
                <DaletButton variant="primary" size="sm" onClick={() => {
                  set({
                    corpo: sugestaoIa.texto,
                    corpoFormatado: blocosDoTextoPuro(sugestaoIa.texto),
                  });
                  setResetTexto((n) => n + 1);
                  setSugestaoIa(null);
                  setAviso('Sugestão aceita no editor (a formatação recomeça do texto puro; formate de novo se quiser). Ao salvar, seu texto original fica no histórico de versões.');
                }}>
                  Aceitar e usar este texto
                </DaletButton>
                <DaletButton variant="ghost" size="sm" onClick={() => {
                  setSugestaoIa(null);
                  setAviso('Sugestão recusada. Seu texto continua como estava.');
                }}>
                  Recusar
                </DaletButton>
              </div>
            </div>
          )}
        </div>
      )}

      {modoEstudo && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className={labelCls}>Tabelas dentro da anotação</p>
            <DaletButton variant="subtle" size="sm"
              disabled={draft.tabelas.length >= CADERNO_TABELAS_MAX}
              onClick={() => set({ tabelas: [...draft.tabelas, novaTabela()] })}>
              Inserir tabela
            </DaletButton>
          </div>
          {draft.tabelas.length === 0 && (
            <p className="text-sm text-[var(--dalet-ink-subtle)]">
              Nenhuma tabela ainda. Insira uma para comparar textos, montar
              quadros de estudo ou organizar referências.
            </p>
          )}
          {draft.tabelas.map((tabela) => (
            <div key={tabela.id} className="space-y-2 rounded-lg border border-[var(--dalet-border)] p-3">
              <input className={inputCls} value={tabela.titulo}
                placeholder="Título da tabela (opcional)"
                aria-label="Título da tabela"
                onChange={(e) => mudarTabela(tabela.id, { ...tabela, titulo: e.target.value })} />
              <div className="max-w-full overflow-x-auto">
                <table className="w-full table-fixed border-collapse text-sm">
                  <tbody>
                    {tabela.linhas.map((linha, i) => (
                      <tr key={i}>
                        {linha.map((celula, j) => (
                          <td key={j} className="border border-[var(--dalet-border)] p-0">
                            <input
                              className={`w-full min-w-0 px-2 py-1.5 text-sm text-[var(--dalet-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                                i === 0
                                  ? 'bg-[var(--dalet-ivory)] font-semibold'
                                  : 'bg-[var(--dalet-surface)]'
                              }`}
                              value={celula}
                              aria-label={`Tabela, linha ${i + 1}, coluna ${j + 1}`}
                              onChange={(e) => mudarTabela(
                                tabela.id,
                                tabelaDefinirCelula(tabela, i, j, e.target.value),
                              )} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex flex-wrap gap-2">
                <DaletButton variant="ghost" size="sm"
                  onClick={() => mudarTabela(tabela.id, tabelaAdicionarLinha(tabela))}>
                  + Linha
                </DaletButton>
                <DaletButton variant="ghost" size="sm"
                  disabled={tabela.linhas.length <= 1}
                  onClick={() => mudarTabela(
                    tabela.id, tabelaRemoverLinha(tabela, tabela.linhas.length - 1))}>
                  − Última linha
                </DaletButton>
                <DaletButton variant="ghost" size="sm"
                  onClick={() => mudarTabela(tabela.id, tabelaAdicionarColuna(tabela))}>
                  + Coluna
                </DaletButton>
                <DaletButton variant="ghost" size="sm"
                  disabled={(tabela.linhas[0]?.length ?? 0) <= 1}
                  onClick={() => mudarTabela(
                    tabela.id,
                    tabelaRemoverColuna(tabela, (tabela.linhas[0]?.length ?? 1) - 1))}>
                  − Última coluna
                </DaletButton>
                <button type="button" className="text-xs text-red-800 cursor-pointer"
                  onClick={() => set({
                    tabelas: draft.tabelas.filter((t) => t.id !== tabela.id),
                  })}>
                  Remover tabela
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modoEstudo && (
        <div className="space-y-3">
          <p className={labelCls}>Desenho livre</p>
          <p className="text-xs leading-relaxed text-[var(--dalet-ink-subtle)]">
            {`Desenhe com o dedo ou o mouse (mapa, esquema, marcação). Limite declarado: até ${CADERNO_DESENHOS_MAX} desenhos por anotação, cada um até cerca de 260 KB guardado leve neste aparelho; acima disso o desenho é recusado com aviso, sem gravar nada.`}
          </p>
          {draft.desenhos.length > 0 && (
            <ul className="space-y-3">
              {draft.desenhos.map((d, i) => (
                <li key={d.id} className="space-y-1">
                  <img src={d.dados} alt={`Desenho ${i + 1} da anotação`}
                    className="w-full max-w-md rounded-lg border border-[var(--dalet-border)]" />
                  <div className="flex flex-wrap gap-3 text-xs">
                    <a href={d.dados} download={`desenho-${i + 1}.jpg`}
                      className="underline text-[var(--dalet-ink)]">
                      Baixar imagem do desenho {i + 1}
                    </a>
                    <button type="button" className="text-red-800 cursor-pointer"
                      onClick={() => set({
                        desenhos: draft.desenhos.filter((x) => x.id !== d.id),
                      })}>
                      Remover desenho {i + 1}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <DesenhoLivre onGuardar={(dados) => {
            if (!desenhoCabe(draft, dados)) {
              if (draft.desenhos.length >= CADERNO_DESENHOS_MAX) {
                setAviso(
                  `Limite de ${CADERNO_DESENHOS_MAX} desenhos por anotação atingido. ` +
                  'Remova um desenho guardado para guardar outro. Nada foi gravado; ' +
                  'seu traço continua na tela de desenho.',
                );
                return 'recusado';
              }
              return 'grande';
            }
            set({
              desenhos: [...draft.desenhos, {
                id: novoId('desenho'), dados, criadoEm: new Date().toISOString(),
              }],
            });
            setAviso('Desenho guardado na anotação. Salve o caderno para manter neste aparelho.');
            return 'guardado';
          }} />
        </div>
      )}

      {modoEstudo && (
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="caderno-tags" className={labelCls}>
            Etiquetas (vírgula; árvore com barra: fé/promessas)
          </label>
          <input id="caderno-tags" className={inputCls} value={draft.tags.join(', ')}
            list="caderno-etiquetas"
            onChange={(e) => set({
              tags: e.target.value.split(',').map((t) => t.trim()).filter(Boolean),
            })} />
          <datalist id="caderno-etiquetas">
            {etiquetas.map((t) => <option key={t} value={t} />)}
          </datalist>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="caderno-lembrete" className={labelCls}>Lembrete (opcional)</label>
          <input id="caderno-lembrete" type="datetime-local" className={inputCls}
            value={(draft.extra.lembreteEm ?? '').slice(0, 16)}
            onChange={(e) => void definirLembrete(e.target.value)} />
        </div>
      </div>
      )}

      {!modoEstudo && (
        <details className="rounded-lg border border-[var(--dalet-border)] p-3">
          <summary className="min-h-[40px] cursor-pointer text-sm font-medium text-[var(--dalet-ink)]">
            Mais opções: pasta, etiquetas, lembrete e anexo
          </summary>
          <div className="mt-3 space-y-3">
            <div className="space-y-1.5">
              <label htmlFor="caderno-pasta-simples" className={labelCls}>Pasta</label>
              <input id="caderno-pasta-simples" className={inputCls} value={draft.pasta}
                list="caderno-pastas-simples" placeholder="Ex.: Cultos"
                onChange={(e) => set({ pasta: e.target.value })} />
              <datalist id="caderno-pastas-simples">
                {pastas.map((p) => <option key={p} value={p} />)}
              </datalist>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="caderno-tags-simples" className={labelCls}>
                Etiquetas (vírgula; árvore com barra: fé/promessas)
              </label>
              <input id="caderno-tags-simples" className={inputCls}
                value={draft.tags.join(', ')} list="caderno-etiquetas-simples"
                onChange={(e) => set({
                  tags: e.target.value.split(',').map((t) => t.trim()).filter(Boolean),
                })} />
              <datalist id="caderno-etiquetas-simples">
                {etiquetas.map((t) => <option key={t} value={t} />)}
              </datalist>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="caderno-lembrete-simples" className={labelCls}>
                Lembrete (opcional)
              </label>
              <input id="caderno-lembrete-simples" type="datetime-local"
                className={inputCls}
                value={(draft.extra.lembreteEm ?? '').slice(0, 16)}
                onChange={(e) => void definirLembrete(e.target.value)} />
            </div>
            <DaletButton variant="subtle" size="sm"
              onClick={() => arquivoRef.current?.click()}>
              Anexar foto, imagem ou PDF
            </DaletButton>
            <label className="flex items-center gap-2 text-sm text-[var(--dalet-ink-muted)]">
              <input
                type="checkbox"
                checked={draft.fixado}
                onChange={(e) => set({ fixado: e.target.checked })}
              />
              Fixar no topo
            </label>
          </div>
        </details>
      )}

      {modoEstudo && draft.tipo !== 'projeto' && (
        <div className="space-y-1.5">
          <label htmlFor="caderno-projeto" className={labelCls}>Projeto</label>
          <select id="caderno-projeto" className={inputCls} value={draft.projetoId ?? ''}
            onChange={(e) => set({ projetoId: e.target.value || null })}>
            <option value="">Sem projeto</option>
            {projetos.map((p) => <option key={p.id} value={p.id}>{p.titulo}</option>)}
          </select>
          {onCriarProjeto && (
            <div className="flex flex-wrap gap-2">
              <input className={`${inputCls} min-w-0 flex-1 basis-40`} value={novoProjeto}
                placeholder="Nome de um projeto novo"
                aria-label="Nome de um projeto novo"
                onChange={(e) => setNovoProjeto(e.target.value)} />
              <DaletButton variant="subtle" size="sm" onClick={() => {
                const titulo = novoProjeto.trim();
                if (!titulo) return;
                const id = onCriarProjeto(titulo);
                if (id) {
                  set({ projetoId: id });
                  setNovoProjeto('');
                  setAviso(`Projeto "${titulo}" criado e ligado a esta anotação.`);
                } else {
                  setAviso('Não foi possível criar o projeto neste aparelho.');
                }
              }}>Criar projeto</DaletButton>
            </div>
          )}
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

      {modoEstudo && (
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
            <input className={`${inputCls} min-w-0 flex-1 basis-36`} value={novoNo}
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

      {modoEstudo && draft.versoes.length > 0 && (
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
                  onClick={() => {
                    set({
                      titulo: v.titulo,
                      corpo: v.corpo,
                      corpoFormatado: v.corpoFormatado?.length
                        ? v.corpoFormatado : blocosDoTextoPuro(v.corpo),
                    });
                    setResetTexto((n) => n + 1);
                  }}>
                  Restaurar esta versão no editor
                </button>
              </li>
            ))}
          </ul>
        </details>
      )}

      <div className="space-y-2 border-t border-[var(--dalet-border)] pt-4">
        {aviso && <p role="status" className="text-sm text-[var(--dalet-ink-muted)]">{aviso}</p>}
        {acoesSalvar}
        <div className="flex flex-wrap gap-2">
        {modoEstudo && (
        <>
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
        </>
        )}
        {modoEstudo && (
          <DaletButton variant="subtle" size="sm" onClick={() =>
            baixarArquivo(
              `${draft.titulo || 'caderno'}.doc`,
              `<html xmlns:o="urn:schemas-microsoft-com:office:office"><head><meta charset="utf-8"></head><body>${entradaParaHtml(draft)}</body></html>`,
              'application/msword',
            )}>
            Exportar Word
          </DaletButton>
        )}
        {modoEstudo && (
          <DaletButton variant="subtle" size="sm" onClick={exportarSlides}>
            Exportar slides (.pptx)
          </DaletButton>
        )}
        {modoEstudo && onAbrirCaderno && (
          <DaletButton variant="ghost" size="sm" onClick={onAbrirCaderno}>
            Abrir o Caderno
          </DaletButton>
        )}
        </div>
      </div>
      </div>
    </section>
  );
}
